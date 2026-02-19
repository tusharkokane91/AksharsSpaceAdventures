#!/usr/bin/env python3
"""
Akshar's Space Adventure — ComfyUI Batch Image Generator

Reads prompts.toml and generates all 13 scene illustrations via the
ComfyUI local API using FLUX.1-dev.

Usage:
    1. Start ComfyUI (the desktop app or `python main.py`)
    2. Run:  python generate.py

Options:
    --scene NAME    Generate only one scene (e.g. --scene cover)
    --host  URL     ComfyUI server (default: http://127.0.0.1:8188)
    --steps N       Override inference steps (default: 25)
    --guidance N    Override guidance/CFG scale (default: 3.5)
    --seed  N       Base seed (default: from TOML or 42)
    --lora  FILE    LoRA filename (must be in ComfyUI/models/loras/)
    --lora-strength FLOAT  LoRA strength (default: 0.9)
    --face-image PATH      Face reference image for character consistency (uses PuLID)
    --face-strength FLOAT  Face identity strength 0.0-1.0 (default: 0.85)
    --reference-image PATH  Reference image for style consistency (uses FLUX Redux)
    --redux-strength FLOAT  Redux style strength 0.0-1.0 (default: 0.75)
    --list          Just list scenes without generating

Face Consistency (PuLID):
    PuLID injects face identity into the model's attention layers, keeping
    the character's face consistent across scenes WITHOUT polluting backgrounds,
    colors, or composition.  Only the face is conditioned — the text prompt
    drives everything else.

    Requires:
      - models/pulid/pulid_flux_v0.9.1.safetensors
      - models/eva_clip/EVA02_CLIP_L_336_psz14_s6B.pt
      - custom_nodes/ComfyUI-PuLID-Flux

    Example:
      python generate.py --face-image images/reference/akshar-face.png
"""

import argparse
import base64
import json
import io
import os
import signal
import sys
import time
import urllib.request
import urllib.error
import uuid
import random
import struct

# ── TOML parser (stdlib in 3.11+, fallback for older) ──
try:
    import tomllib
except ModuleNotFoundError:
    try:
        import tomli as tomllib
    except ModuleNotFoundError:
        print("Python 3.11+ required (for tomllib), or install tomli: pip install tomli")
        sys.exit(1)


# ═══════════════════════════════════════════════════════════════
#  FLUX.1-dev Workflow Template (API format)
#
#  Core Nodes:
#    6  — Load Diffusion Model  (flux1-dev.safetensors)
#   11  — DualCLIPLoader        (clip_l + t5xxl_fp16)
#   10  — Load VAE              (ae.safetensors)
#    7  — CLIP Text Encode      (positive prompt)
#    3  — Empty Latent Image     (width × height)
#   17  — KSampler              (generation)
#    8  — VAE Decode
#    9  — Save Image
#
#  Optional — PuLID Face Identity (patches MODEL, not conditioning):
#   30  — LoadImage             (face reference photo)
#   31  — PulidFluxModelLoader  (pulid_flux_v0.9.1.safetensors)
#   32  — PulidFluxEvaClipLoader (EVA02 CLIP for face encoding)
#   33  — PulidFluxInsightFaceLoader (face detection via antelopev2)
#   34  — ApplyPulidFlux        (inject face into model attention)
#
#  Optional — Redux Style (patches CONDITIONING — global style):
#   40  — LoadImage             (style reference)
#   41  — CLIPVisionLoader      (sigclip_vision)
#   42  — CLIPVisionEncode
#   43  — StyleModelLoader      (flux1-redux-dev)
#   44  — StyleModelApply       (conditions entire output)
# ═══════════════════════════════════════════════════════════════

def build_workflow(
    prompt: str,
    width: int = 1024,
    height: int = 1360,
    steps: int = 25,
    guidance: float = 3.5,
    seed: int = 42,
    filename_prefix: str = "akshar",
    # Model filenames — update these if yours differ
    diffusion_model: str = "flux1-dev.safetensors",
    clip_name1: str = "clip_l.safetensors",
    clip_name2: str = "t5xxl_fp16.safetensors",
    vae_name: str = "ae.safetensors",
    # Optional LoRA
    lora_name: str | None = None,
    lora_strength: float = 0.9,
    # Optional PuLID (face reference — patches model, face-only)
    face_image: str | None = None,
    face_strength: float = 0.95,
    # Optional Redux (style reference — patches conditioning, global)
    reference_image: str | None = None,
    redux_strength: float = 0.75,
) -> dict:
    """Build a ComfyUI API-format workflow dict for FLUX.1-dev.

    Face consistency (PuLID) and style consistency (Redux) can be used
    independently or together.  PuLID patches the model's attention layers
    with face identity — only the face is affected.  Redux patches the
    conditioning — the entire output is affected (colors, composition, etc.).
    """

    workflow = {
        "6": {
            "class_type": "UNETLoader",
            "inputs": {
                "unet_name": diffusion_model,
                "weight_dtype": "default",
            },
        },
        "11": {
            "class_type": "DualCLIPLoader",
            "inputs": {
                "clip_name1": clip_name1,
                "clip_name2": clip_name2,
                "type": "flux",
            },
        },
        "10": {
            "class_type": "VAELoader",
            "inputs": {
                "vae_name": vae_name,
            },
        },
        "7": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "text": prompt,
                "clip": ["11", 0],
            },
        },
        "3": {
            "class_type": "EmptySD3LatentImage",
            "inputs": {
                "width": width,
                "height": height,
                "batch_size": 1,
            },
        },
        "17": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["6", 0],  # patched below if LoRA
                "positive": ["7", 0],
                "negative": ["7", 0],  # FLUX doesn't use negative prompts
                "latent_image": ["3", 0],
                "seed": seed,
                "steps": steps,
                "cfg": guidance,
                "sampler_name": "euler",
                "scheduler": "simple",
                "denoise": 1.0,
            },
        },
        "8": {
            "class_type": "VAEDecode",
            "inputs": {
                "samples": ["17", 0],
                "vae": ["10", 0],
            },
        },
        "9": {
            "class_type": "SaveImage",
            "inputs": {
                "images": ["8", 0],
                "filename_prefix": filename_prefix,
            },
        },
    }

    # ── LoRA: insert between UNETLoader and KSampler ──
    if lora_name:
        workflow["20"] = {
            "class_type": "LoraLoaderModelOnly",
            "inputs": {
                "model": ["6", 0],
                "lora_name": lora_name,
                "strength_model": lora_strength,
            },
        }
        # Rewire KSampler to use LoRA-patched model
        workflow["17"]["inputs"]["model"] = ["20", 0]

    # ── PuLID: face-only identity conditioning ──
    # Patches the MODEL (not conditioning), so only the character's face
    # is influenced — backgrounds, colors, composition stay text-driven.
    # Uses lldacing/ComfyUI_PuLID_Flux_ll node pack.
    # Nodes: LoadImage → PulidFluxModelLoader → PulidFluxEvaClipLoader →
    #         PulidFluxInsightFaceLoader → ApplyPulidFlux → KSampler.model
    if face_image:
        # The model input for PuLID is whatever we've built so far
        # (base model, or LoRA-patched model)
        model_source = workflow["17"]["inputs"]["model"]

        workflow["30"] = {
            "class_type": "LoadImage",
            "inputs": {
                "image": face_image,  # filename uploaded to ComfyUI input/
            },
        }
        workflow["31"] = {
            "class_type": "PulidFluxModelLoader",
            "inputs": {
                "pulid_file": "pulid_flux_v0.9.1.safetensors",
            },
        }
        workflow["32"] = {
            "class_type": "PulidFluxEvaClipLoader",
            "inputs": {},
        }
        workflow["33"] = {
            "class_type": "PulidFluxInsightFaceLoader",
            "inputs": {
                "provider": "CPU",  # Use "CUDA" on Linux/Nvidia
            },
        }
        workflow["34"] = {
            "class_type": "ApplyPulidFlux",
            "inputs": {
                "model": model_source,      # base or LoRA-patched model
                "pulid_flux": ["31", 0],
                "eva_clip": ["32", 0],
                "face_analysis": ["33", 0],
                "image": ["30", 0],
                "weight": face_strength,
                "start_at": 0.0,
                "end_at": 1.0,
            },
        }
        # Rewire KSampler to use face-patched model
        workflow["17"]["inputs"]["model"] = ["34", 0]

    # ── Redux: global style conditioning (optional, use with caution) ──
    # Patches CONDITIONING — affects the entire output (colors, composition,
    # backgrounds).  Useful for art style consistency but will "pollute"
    # scene variety if strength is too high.  Prefer PuLID for face-only.
    if reference_image:
        workflow["40"] = {
            "class_type": "LoadImage",
            "inputs": {
                "image": reference_image,  # filename uploaded to ComfyUI input/
            },
        }
        workflow["41"] = {
            "class_type": "CLIPVisionLoader",
            "inputs": {
                "clip_name": "sigclip_vision_patch14_384.safetensors",
            },
        }
        workflow["42"] = {
            "class_type": "CLIPVisionEncode",
            "inputs": {
                "clip_vision": ["41", 0],
                "image": ["40", 0],
                "crop": "center",
            },
        }
        workflow["43"] = {
            "class_type": "StyleModelLoader",
            "inputs": {
                "style_model_name": "flux1-redux-dev.safetensors",
            },
        }
        workflow["44"] = {
            "class_type": "StyleModelApply",
            "inputs": {
                "conditioning": ["7", 0],   # text conditioning
                "style_model": ["43", 0],
                "clip_vision_output": ["42", 0],
                "strength": redux_strength,
                "strength_type": "multiply",
            },
        }
        # Rewire KSampler to use Redux-conditioned positive
        workflow["17"]["inputs"]["positive"] = ["44", 0]

    return workflow


# ═══════════════════════════════════════════════════════════════
#  ComfyUI API Client
# ═══════════════════════════════════════════════════════════════

class ComfyClient:
    """Minimal ComfyUI API client using only stdlib."""

    def __init__(self, host: str = "http://127.0.0.1:8188"):
        self.host = host.rstrip("/")
        self.client_id = str(uuid.uuid4())

    def is_running(self) -> bool:
        """Check if ComfyUI is reachable."""
        try:
            req = urllib.request.Request(f"{self.host}/system_stats")
            urllib.request.urlopen(req, timeout=3)
            return True
        except Exception:
            return False

    def upload_image(self, image_path: str) -> str:
        """Upload an image to ComfyUI's input directory. Returns the filename."""
        filename = os.path.basename(image_path)
        with open(image_path, "rb") as f:
            image_data = f.read()

        # Build multipart/form-data manually (stdlib only)
        boundary = f"----WebKitFormBoundary{uuid.uuid4().hex[:16]}"
        body = b""
        # image field
        body += f"--{boundary}\r\n".encode()
        body += f'Content-Disposition: form-data; name="image"; filename="{filename}"\r\n'.encode()
        body += b"Content-Type: image/png\r\n\r\n"
        body += image_data
        body += b"\r\n"
        # overwrite field
        body += f"--{boundary}\r\n".encode()
        body += b'Content-Disposition: form-data; name="overwrite"\r\n\r\n'
        body += b"true\r\n"
        body += f"--{boundary}--\r\n".encode()

        req = urllib.request.Request(
            f"{self.host}/upload/image",
            data=body,
            headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        )
        resp = urllib.request.urlopen(req)
        result = json.loads(resp.read())
        return result.get("name", filename)

    def queue_prompt(self, workflow: dict) -> str:
        """Submit a workflow and return the prompt_id."""
        payload = json.dumps({
            "prompt": workflow,
            "client_id": self.client_id,
        }).encode()
        req = urllib.request.Request(
            f"{self.host}/prompt",
            data=payload,
            headers={"Content-Type": "application/json"},
        )
        resp = urllib.request.urlopen(req)
        data = json.loads(resp.read())
        return data["prompt_id"]

    def poll_until_done(self, prompt_id: str, timeout: int = 2700) -> dict:
        """Wait for prompt completion using a raw stdlib WebSocket for real-time progress.

        Connects to ComfyUI's WebSocket to get live step-by-step progress
        (e.g., "Step 5/20 (25%)"), then fetches the result from /history.

        Uses only stdlib (socket + struct + hashlib) — no pip packages needed.

        Default timeout is 45 minutes — PuLID + FLUX on Apple Silicon can take
        ~30 min per image due to memory pressure.
        """
        import socket as sock

        start = time.time()
        last_phase = ""  # track phase changes (not elapsed time) to avoid flicker
        ws = None

        # Parse host/port from self.host
        try:
            from urllib.parse import urlparse
            parsed = urlparse(self.host)
            ws_host = parsed.hostname or "127.0.0.1"
            ws_port = parsed.port or 8000
            ws_path = f"/ws?clientId={self.client_id}"

            # WebSocket handshake (RFC 6455)
            ws_key = base64.b64encode(os.urandom(16)).decode()
            ws = sock.create_connection((ws_host, ws_port), timeout=10)
            handshake = (
                f"GET {ws_path} HTTP/1.1\r\n"
                f"Host: {ws_host}:{ws_port}\r\n"
                f"Upgrade: websocket\r\n"
                f"Connection: Upgrade\r\n"
                f"Sec-WebSocket-Key: {ws_key}\r\n"
                f"Sec-WebSocket-Version: 13\r\n"
                f"\r\n"
            )
            ws.sendall(handshake.encode())
            # Read handshake response (just consume headers)
            resp_data = b""
            while b"\r\n\r\n" not in resp_data:
                chunk = ws.recv(4096)
                if not chunk:
                    raise ConnectionError("WebSocket handshake failed")
                resp_data += chunk
            if b"101" not in resp_data.split(b"\r\n")[0]:
                raise ConnectionError("WebSocket upgrade rejected")

        except Exception:
            if ws:
                ws.close()
            # Fallback to HTTP polling
            return self._poll_http(prompt_id, timeout)

        def _ws_recv_frame(s):
            """Read one WebSocket frame. Returns (opcode, payload_bytes)."""
            hdr = b""
            while len(hdr) < 2:
                hdr += s.recv(2 - len(hdr))
            opcode = hdr[0] & 0x0F
            masked = (hdr[1] & 0x80) != 0
            length = hdr[1] & 0x7F
            if length == 126:
                ext = b""
                while len(ext) < 2:
                    ext += s.recv(2 - len(ext))
                length = struct.unpack("!H", ext)[0]
            elif length == 127:
                ext = b""
                while len(ext) < 8:
                    ext += s.recv(8 - len(ext))
                length = struct.unpack("!Q", ext)[0]
            if masked:
                mask = b""
                while len(mask) < 4:
                    mask += s.recv(4 - len(mask))
            payload = b""
            while len(payload) < length:
                payload += s.recv(length - len(payload))
            if masked:
                payload = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
            return opcode, payload

        try:
            ws.settimeout(5)
            while time.time() - start < timeout:
                elapsed = time.time() - start
                try:
                    opcode, payload = _ws_recv_frame(ws)
                    if opcode == 0x1:  # text frame
                        msg = json.loads(payload.decode("utf-8", errors="replace"))
                        msg_type = msg.get("type", "")
                        data = msg.get("data", {})

                        if msg_type == "progress":
                            value = data.get("value", 0)
                            pmax = data.get("max", 0)
                            if pmax > 0:
                                pct = int(value / pmax * 100)
                                phase = f"step-{value}/{pmax}"
                                if phase != last_phase:
                                    print(f"\r      ⏳ Step {value}/{pmax} ({pct}%) [{elapsed:.0f}s]          ", end="", flush=True)
                                    last_phase = phase

                        elif msg_type == "executing":
                            node = data.get("node")
                            if node is None and data.get("prompt_id") == prompt_id:
                                print()  # newline after progress
                                break  # execution finished
                            elif node:
                                # Show which node is executing during model loading
                                phase = f"node-{node}"
                                if phase != last_phase:
                                    print(f"\r      ⏳ Running node {node}... [{elapsed:.0f}s]          ", end="", flush=True)
                                    last_phase = phase

                        elif msg_type == "execution_error":
                            if data.get("prompt_id") == prompt_id:
                                node_type = data.get("node_type", "unknown")
                                exc_type = data.get("exception_type", "Error")
                                exc_msg = data.get("exception_message", "").strip()
                                print(f"\n      ❌ Failed at {node_type} ({elapsed:.0f}s)")
                                print(f"      {exc_type}: {exc_msg[:200]}")
                                break

                    elif opcode == 0x8:  # close frame
                        print()
                        break
                    elif opcode == 0x9:  # ping → send pong
                        pong = bytearray([0x8A, len(payload)]) + payload
                        ws.sendall(bytes(pong))
                    # opcode 0x2 = binary (preview images) → skip

                except sock.timeout:
                    phase = "loading"
                    if phase != last_phase:
                        print(f"\r      ⏳ Loading models... [{elapsed:.0f}s]          ", end="", flush=True)
                        last_phase = phase
                    else:
                        # Same phase, just update the time
                        print(f"\r      ⏳ Loading models... [{elapsed:.0f}s]          ", end="", flush=True)
                except Exception:
                    time.sleep(1)
        finally:
            try:
                ws.close()
            except Exception:
                pass

        # Fetch result from /history
        return self._fetch_history_result(prompt_id, start, timeout)

    def _fetch_history_result(self, prompt_id: str, start: float, timeout: int) -> dict:
        """Fetch completed prompt result from /history with retries."""
        for _ in range(15):
            elapsed = time.time() - start
            try:
                req = urllib.request.Request(f"{self.host}/history/{prompt_id}")
                resp = urllib.request.urlopen(req, timeout=5)
                history = json.loads(resp.read())
                if prompt_id in history:
                    result = history[prompt_id]
                    status_str = result.get("status", {}).get("status_str", "")
                    if status_str == "error":
                        messages = result.get("status", {}).get("messages", [])
                        for msg_type, msg_data in messages:
                            if "error" in msg_type:
                                node_type = msg_data.get("node_type", "unknown")
                                exc_type = msg_data.get("exception_type", "Error")
                                exc_msg = msg_data.get("exception_message", "").strip()
                                print(f"      ❌ Failed at {node_type} ({elapsed:.0f}s)")
                                print(f"      {exc_type}: {exc_msg[:200]}")
                                return result
                        print(f"      ❌ Failed ({elapsed:.0f}s)")
                        return result
                    print(f"      ✅ Complete ({elapsed:.0f}s)")
                    return result
            except Exception:
                pass
            time.sleep(2)

        if time.time() - start >= timeout:
            mins = timeout / 60
            raise TimeoutError(f"Generation did not complete within {mins:.0f} minutes")
        return {}

    def _poll_http(self, prompt_id: str, timeout: int) -> dict:
        """Fallback HTTP polling when WebSocket connection fails."""
        start = time.time()
        last_status = ""
        print("\n      (WebSocket unavailable, using HTTP polling — progress updates will be limited)")
        while time.time() - start < timeout:
            elapsed = time.time() - start

            try:
                req = urllib.request.Request(f"{self.host}/queue")
                resp = urllib.request.urlopen(req, timeout=5)
                queue_data = json.loads(resp.read())
                running = queue_data.get("queue_running", [])
                pending = queue_data.get("queue_pending", [])
                if running:
                    status = f"\r      ⏳ Running... [{elapsed:.0f}s]       "
                elif pending:
                    status = f"\r      ⏳ Queued (pending)... [{elapsed:.0f}s]       "
                else:
                    status = f"\r      ⏳ Waiting... [{elapsed:.0f}s]       "
                if status != last_status:
                    print(status, end="", flush=True)
                    last_status = status
            except Exception:
                pass

            try:
                req = urllib.request.Request(f"{self.host}/history/{prompt_id}")
                resp = urllib.request.urlopen(req, timeout=5)
                history = json.loads(resp.read())
                if prompt_id in history:
                    result = history[prompt_id]
                    status_str = result.get("status", {}).get("status_str", "")
                    if status_str == "error":
                        messages = result.get("status", {}).get("messages", [])
                        for msg_type, msg_data in messages:
                            if "error" in msg_type:
                                node_type = msg_data.get("node_type", "unknown")
                                exc_type = msg_data.get("exception_type", "Error")
                                exc_msg = msg_data.get("exception_message", "").strip()
                                print(f"\r      ❌ Failed at {node_type} ({elapsed:.0f}s)          ", flush=True)
                                print(f"      {exc_type}: {exc_msg[:200]}")
                                return result
                        print(f"\r      ❌ Failed ({elapsed:.0f}s)                    ", flush=True)
                        return result
                    print(f"\r      ✅ Complete ({elapsed:.0f}s)                    ", flush=True)
                    return result
            except Exception:
                pass

            time.sleep(3)

        mins = timeout / 60
        raise TimeoutError(f"Generation did not complete within {mins:.0f} minutes")

    def interrupt(self):
        """Interrupt the currently running generation."""
        try:
            req = urllib.request.Request(
                f"{self.host}/interrupt",
                data=b"",
                method="POST",
            )
            urllib.request.urlopen(req, timeout=3)
        except Exception:
            pass

    def clear_queue(self):
        """Clear all pending jobs from the queue."""
        try:
            payload = json.dumps({"clear": True}).encode()
            req = urllib.request.Request(
                f"{self.host}/queue",
                data=payload,
                headers={"Content-Type": "application/json"},
            )
            urllib.request.urlopen(req, timeout=3)
        except Exception:
            pass

    def download_image(self, filename: str, subfolder: str = "", folder_type: str = "output") -> bytes:
        """Download a generated image from ComfyUI's output."""
        params = urllib.parse.urlencode({
            "filename": filename,
            "subfolder": subfolder,
            "type": folder_type,
        })
        req = urllib.request.Request(f"{self.host}/view?{params}")
        resp = urllib.request.urlopen(req)
        return resp.read()


# ═══════════════════════════════════════════════════════════════
#  TOML Prompt Loader
# ═══════════════════════════════════════════════════════════════

FLUX_STYLE_PREFIX = (
    "3D rendered Pixar-style cartoon, cute rounded shapes, "
    "big expressive eyes, "
    "warm cinematic lighting, rich colors, soft shadows, "
)

# Consistent character description injected when --face-image is used.
# Reinforces PuLID's face embedding with text guidance so the model
# "agrees" on the same face across all scenes.
CHARACTER_DESC = (
    "4-year-old Indian boy with brown eyes, dark brown wavy hair, "
    "round face, light brown skin, cute button nose, "
)

def load_prompts(toml_path: str, use_character_desc: bool = False) -> tuple[dict, list[tuple[str, str]]]:
    """Load prompts.toml, return (meta, [(scene_name, prompt), ...]).

    If use_character_desc is True, injects a consistent character description
    after the style prefix to reinforce PuLID face identity with text guidance.
    """
    with open(toml_path, "rb") as f:
        data = tomllib.load(f)

    meta = data.get("meta", {})
    char_desc = CHARACTER_DESC if use_character_desc else ""
    scenes = []
    for name, scene_data in data.get("scenes", {}).items():
        raw_prompt = scene_data.get("prompt", "").strip()
        # Prepend style + optional character description for FLUX
        # (FLUX handles long prompts natively — no CLIP truncation)
        full_prompt = FLUX_STYLE_PREFIX + char_desc + raw_prompt
        scenes.append((name, full_prompt))

    return meta, scenes


# ═══════════════════════════════════════════════════════════════
#  Main
# ═══════════════════════════════════════════════════════════════

def main():
    parser = argparse.ArgumentParser(description="Generate storybook images via ComfyUI + FLUX")
    parser.add_argument("--scene", help="Generate only this scene")
    parser.add_argument("--host", default="http://127.0.0.1:8188", help="ComfyUI server URL")
    parser.add_argument("--steps", type=int, default=20, help="Inference steps (default: 20)")
    parser.add_argument("--guidance", type=float, default=3.5, help="Guidance/CFG scale (default: 3.5)")
    parser.add_argument("--seed", type=int, default=None, help="Base seed (default: random — pass explicit seed for reproducibility)")
    parser.add_argument("--width", type=int, default=None, help="Image width")
    parser.add_argument("--height", type=int, default=None, help="Image height")
    parser.add_argument("--lora", default=None, help="LoRA filename (in ComfyUI/models/loras/)")
    parser.add_argument("--lora-strength", type=float, default=0.9, help="LoRA strength (default: 0.9)")
    parser.add_argument("--face-image", default=None, help="Face reference image for character consistency (uses PuLID — face only)")
    parser.add_argument("--face-strength", type=float, default=0.95, help="PuLID face identity strength 0.0-1.0 (default: 0.95)")
    parser.add_argument("--reference-image", default=None, help="Style reference image (uses FLUX Redux — affects entire output)")
    parser.add_argument("--redux-strength", type=float, default=0.75, help="Redux style strength 0.0-1.0 (default: 0.75)")
    parser.add_argument("--timeout", type=int, default=2700, help="Per-image timeout in seconds (default: 2700 = 45 min)")
    parser.add_argument("--list", action="store_true", dest="list_scenes", help="List scenes and exit")
    parser.add_argument("--skip-existing", action="store_true", help="Skip scenes that already have images")
    parser.add_argument("--prompts", default="prompts.toml", help="Path to prompts TOML file")
    args = parser.parse_args()

    # Resolve paths relative to script location
    script_dir = os.path.dirname(os.path.abspath(__file__))
    toml_path = os.path.join(script_dir, args.prompts)
    output_dir = os.path.join(script_dir, "images", "generated")
    os.makedirs(output_dir, exist_ok=True)

    # Load prompts
    if not os.path.exists(toml_path):
        print(f"❌ Prompts file not found: {toml_path}")
        sys.exit(1)

    meta, scenes = load_prompts(toml_path, use_character_desc=bool(args.face_image))
    if args.seed is not None:
        base_seed = args.seed
    else:
        # Random seed each run — ensures ComfyUI doesn't serve cached results.
        # Pass --seed N explicitly for reproducibility.
        base_seed = random.randint(1, 999999)
    width = args.width if args.width else 768
    height = args.height if args.height else 1024

    if args.list_scenes:
        print(f"\n📖 Akshar's Space Adventure — {len(scenes)} scenes\n")
        for i, (name, prompt) in enumerate(scenes, 1):
            existing = "✅" if os.path.exists(os.path.join(output_dir, f"{name}.png")) else "  "
            print(f"  {existing} {i:2d}. {name:<12s}  {prompt[:70]}...")
        print()
        return

    # Filter to single scene if requested
    if args.scene:
        scenes = [(n, p) for n, p in scenes if n == args.scene]
        if not scenes:
            print(f"❌ Scene '{args.scene}' not found in {toml_path}")
            sys.exit(1)

    # Connect to ComfyUI
    client = ComfyClient(args.host)
    print(f"\n🔌 Connecting to ComfyUI at {args.host}...")
    if not client.is_running():
        print("❌ ComfyUI is not running! Start it first:")
        print("   • Open ComfyUI.app, or")
        print("   • Run: python main.py --listen")
        sys.exit(1)
    print("✅ ComfyUI connected\n")

    # Upload face reference image if provided (PuLID — face only)
    face_image_name = None
    if args.face_image:
        face_path = os.path.abspath(args.face_image)
        if not os.path.exists(face_path):
            print(f"❌ Face image not found: {face_path}")
            sys.exit(1)
        print(f"👤 Uploading face reference: {face_path}")
        face_image_name = client.upload_image(face_path)
        print(f"   ✅ Uploaded as: {face_image_name}")

    # Upload style reference image if provided (Redux — global style)
    ref_image_name = None
    if args.reference_image:
        ref_path = os.path.abspath(args.reference_image)
        if not os.path.exists(ref_path):
            print(f"❌ Reference image not found: {ref_path}")
            sys.exit(1)
        print(f"🎨 Uploading style reference: {ref_path}")
        ref_image_name = client.upload_image(ref_path)
        print(f"   ✅ Uploaded as: {ref_image_name}")

    if face_image_name or ref_image_name:
        print()

    # Ctrl+C handler: interrupt ComfyUI + clear queue before exiting
    def on_interrupt(sig, frame):
        print("\n\n🛑 Ctrl+C — interrupting ComfyUI and clearing queue...")
        client.interrupt()
        client.clear_queue()
        print("   ✅ ComfyUI queue cleared. Exiting.")
        sys.exit(1)

    signal.signal(signal.SIGINT, on_interrupt)

    print(f"🎨 Generating {len(scenes)} scene(s)")
    print(f"   Model: FLUX.1-dev (FP16) | {width}×{height} | {args.steps} steps | guidance {args.guidance} | base seed {base_seed}")
    if args.lora:
        print(f"   LoRA:   {args.lora} (strength={args.lora_strength})")
    if face_image_name:
        print(f"   PuLID:  {face_image_name} (face strength={args.face_strength})")
    if ref_image_name:
        print(f"   Redux:  {ref_image_name} (style strength={args.redux_strength})")
    print(f"   Output: {output_dir}\n")

    total_start = time.time()
    generated = 0
    skipped = 0

    for i, (scene_name, prompt) in enumerate(scenes, 1):
        out_path = os.path.join(output_dir, f"{scene_name}.png")

        if args.skip_existing and os.path.exists(out_path):
            print(f"  ⏭️  [{i}/{len(scenes)}] {scene_name} — already exists, skipping")
            skipped += 1
            continue

        scene_seed = base_seed + i  # Unique but deterministic per scene
        print(f"  🖌️  [{i}/{len(scenes)}] {scene_name} (seed={scene_seed})")
        print(f"      Prompt: {prompt}")

        workflow = build_workflow(
            prompt=prompt,
            width=width,
            height=height,
            steps=args.steps,
            guidance=args.guidance,
            seed=scene_seed,
            filename_prefix=f"akshar/{scene_name}",
            lora_name=args.lora,
            lora_strength=args.lora_strength,
            face_image=face_image_name,
            face_strength=args.face_strength,
            reference_image=ref_image_name,
            redux_strength=args.redux_strength,
        )

        try:
            t0 = time.time()
            prompt_id = client.queue_prompt(workflow)
            print(f"      Queued → {prompt_id[:8]}...")

            result = client.poll_until_done(prompt_id, timeout=args.timeout)
            elapsed = time.time() - t0

            # Extract output image info
            outputs = result.get("outputs", {})
            image_info = None
            for node_id, node_output in outputs.items():
                if "images" in node_output:
                    image_info = node_output["images"][0]
                    break

            if image_info:
                # Download from ComfyUI and save to our output dir
                img_data = client.download_image(
                    image_info["filename"],
                    image_info.get("subfolder", ""),
                    image_info.get("type", "output"),
                )
                with open(out_path, "wb") as f:
                    f.write(img_data)
                print(f"✅ {elapsed:.0f}s → {out_path}")
                generated += 1
            else:
                print(f"⚠️  No output image found in result")

        except TimeoutError:
            print(f"⏰ Timed out after {args.timeout // 60} minutes")
        except Exception as e:
            print(f"❌ Error: {e}")

    total_elapsed = time.time() - total_start
    print(f"\n{'═'*50}")
    print(f"✨ Done! {generated} generated, {skipped} skipped")
    print(f"⏱️  Total time: {total_elapsed/60:.1f} minutes")
    if generated > 0:
        print(f"📁 Output: {output_dir}/")
    print()


if __name__ == "__main__":
    main()
