#!/usr/bin/env python3
"""
Akshar's Space Adventure — ComfyUI AnimateDiff Video Generator

Generates animated videos from text prompts using SD 1.5 + AnimateDiff.

Usage:
    1. Start ComfyUI (with AnimateDiff extension loaded)
    2. Run:  python generate_video.py --prompt "a rocket flying through space"

Options:
    --prompt TEXT       Text prompt for the animation
    --scene NAME        Generate video for a scene from prompts.toml
    --host URL          ComfyUI server (default: http://127.0.0.1:8188)
    --frames N          Number of frames (default: 16)
    --fps N             Frames per second (default: 8)
    --steps N           Inference steps (default: 20)
    --guidance N        CFG scale (default: 7.5)
    --seed N            Seed for reproducibility
    --width N           Video width (default: 512)
    --height N          Video height (default: 512)
    --output PATH       Output filename (default: output.gif)
    --format FORMAT     Output format: gif or mp4 (default: gif)
    --motion-scale N    Motion scale 0.0-2.0 (default: 1.0)

Example:
    python generate_video.py --scene cover --frames 24 --fps 12 --output cover.gif
    python generate_video.py --prompt "stars twinkling in deep space" --frames 16
"""

import argparse
import base64
import json
import os
import signal
import sys
import time
import urllib.request
import urllib.error
import uuid
import random
import struct

# ── TOML parser ──
try:
    import tomllib
except ModuleNotFoundError:
    try:
        import tomli as tomllib
    except ModuleNotFoundError:
        tomllib = None


# ═══════════════════════════════════════════════════════════════
#  AnimateDiff Workflow Template
# ═══════════════════════════════════════════════════════════════

def build_animatediff_workflow(
    prompt: str,
    negative_prompt: str = "ugly, blurry, low quality, distorted, deformed",
    width: int = 512,
    height: int = 512,
    frames: int = 16,
    fps: int = 8,
    steps: int = 20,
    guidance: float = 7.5,
    seed: int = 42,
    motion_scale: float = 1.0,
    filename_prefix: str = "animatediff/video",
    output_format: str = "gif",
    # Model filenames
    checkpoint: str = "v1-5-pruned-emaonly.safetensors",
    motion_model: str = "mm_sd_v15_v2.ckpt",
) -> dict:
    """Build a ComfyUI API-format workflow for AnimateDiff video generation."""

    workflow = {
        # Load SD 1.5 checkpoint
        "1": {
            "class_type": "CheckpointLoaderSimple",
            "inputs": {
                "ckpt_name": checkpoint,
            },
        },
        # AnimateDiff Loader - loads motion model and applies to base model
        "2": {
            "class_type": "ADE_AnimateDiffLoaderGen1",
            "inputs": {
                "model": ["1", 0],
                "model_name": motion_model,
                "beta_schedule": "autoselect",
            },
        },
        # Positive prompt
        "3": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "text": prompt,
                "clip": ["1", 1],
            },
        },
        # Negative prompt
        "4": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "text": negative_prompt,
                "clip": ["1", 1],
            },
        },
        # Empty latent batch (for video frames)
        "5": {
            "class_type": "EmptyLatentImage",
            "inputs": {
                "width": width,
                "height": height,
                "batch_size": frames,
            },
        },
        # KSampler
        "6": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["2", 0],
                "positive": ["3", 0],
                "negative": ["4", 0],
                "latent_image": ["5", 0],
                "seed": seed,
                "steps": steps,
                "cfg": guidance,
                "sampler_name": "euler_ancestral",
                "scheduler": "normal",
                "denoise": 1.0,
            },
        },
        # VAE Decode
        "7": {
            "class_type": "VAEDecode",
            "inputs": {
                "samples": ["6", 0],
                "vae": ["1", 2],
            },
        },
        # Video output - GIF or MP4
        "8": {
            "class_type": "VHS_VideoCombine",
            "inputs": {
                "images": ["7", 0],
                "frame_rate": fps,
                "loop_count": 0,  # infinite loop for GIF
                "filename_prefix": filename_prefix,
                "format": "image/gif" if output_format == "gif" else "video/h264-mp4",
                "pingpong": False,
                "save_output": True,
            },
        },
    }

    return workflow


# ═══════════════════════════════════════════════════════════════
#  ComfyUI API Client (simplified from generate.py)
# ═══════════════════════════════════════════════════════════════

class ComfyClient:
    """Minimal ComfyUI API client."""

    def __init__(self, host: str = "http://127.0.0.1:8188"):
        self.host = host.rstrip("/")
        self.client_id = str(uuid.uuid4())

    def is_running(self) -> bool:
        try:
            req = urllib.request.Request(f"{self.host}/system_stats")
            urllib.request.urlopen(req, timeout=3)
            return True
        except Exception:
            return False

    def queue_prompt(self, workflow: dict) -> str:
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

    def poll_until_done(self, prompt_id: str, timeout: int = 600) -> dict:
        """Wait for completion using WebSocket for real-time step progress."""
        import socket as sock

        start = time.time()
        last_phase = ""
        ws = None

        # Parse host/port
        try:
            from urllib.parse import urlparse
            parsed = urlparse(self.host)
            ws_host = parsed.hostname or "127.0.0.1"
            ws_port = parsed.port or 8188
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
                                bar_len = 20
                                filled = int(bar_len * value / pmax)
                                bar = "█" * filled + "░" * (bar_len - filled)
                                phase = f"step-{value}/{pmax}"
                                if phase != last_phase:
                                    print(f"\r   ⏳ Step {value}/{pmax} ({pct}%) [{bar}] {elapsed:.0f}s          ", end="", flush=True)
                                    last_phase = phase

                        elif msg_type == "executing":
                            node = data.get("node")
                            if node is None and data.get("prompt_id") == prompt_id:
                                print()  # newline after progress
                                break  # execution finished
                            elif node:
                                phase = f"node-{node}"
                                if phase != last_phase:
                                    print(f"\r   ⏳ Running node {node}... [{elapsed:.0f}s]          ", end="", flush=True)
                                    last_phase = phase

                        elif msg_type == "execution_error":
                            if data.get("prompt_id") == prompt_id:
                                node_type = data.get("node_type", "unknown")
                                exc_type = data.get("exception_type", "Error")
                                exc_msg = data.get("exception_message", "").strip()
                                print(f"\n   ❌ Failed at {node_type} ({elapsed:.0f}s)")
                                print(f"   {exc_type}: {exc_msg[:200]}")
                                break

                    elif opcode == 0x8:  # close
                        print()
                        break
                    elif opcode == 0x9:  # ping → pong
                        pong = bytearray([0x8A, len(payload)]) + payload
                        ws.sendall(bytes(pong))

                except sock.timeout:
                    print(f"\r   ⏳ Loading models... [{elapsed:.0f}s]          ", end="", flush=True)
                except Exception:
                    time.sleep(1)
        finally:
            try:
                ws.close()
            except Exception:
                pass

        # Fetch result from /history
        return self._fetch_history(prompt_id, start, timeout)

    def _fetch_history(self, prompt_id: str, start: float, timeout: int) -> dict:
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
                        print(f"   ❌ Failed ({elapsed:.0f}s)")
                        return result
                    print(f"   ✅ Complete ({elapsed:.0f}s)")
                    return result
            except Exception:
                pass
            time.sleep(2)
        if time.time() - start >= timeout:
            raise TimeoutError(f"Generation did not complete within {timeout}s")
        return {}

    def _poll_http(self, prompt_id: str, timeout: int) -> dict:
        """Fallback HTTP polling when WebSocket fails."""
        start = time.time()
        print("   (WebSocket unavailable, using HTTP polling — limited progress)")
        while time.time() - start < timeout:
            elapsed = time.time() - start
            try:
                req = urllib.request.Request(f"{self.host}/history/{prompt_id}")
                resp = urllib.request.urlopen(req, timeout=2)
                history = json.loads(resp.read())
                if prompt_id in history:
                    result = history[prompt_id]
                    status_str = result.get("status", {}).get("status_str", "")
                    if status_str == "error":
                        print(f"\n   ❌ Failed ({elapsed:.0f}s)")
                        return result
                    print(f"\n   ✅ Complete ({elapsed:.0f}s)")
                    return result
            except Exception:
                pass
            print(f"\r   ⏳ Processing... [{elapsed:.0f}s]          ", end="", flush=True)
            time.sleep(2)
        raise TimeoutError(f"Generation did not complete within {timeout}s")

    def interrupt(self):
        try:
            req = urllib.request.Request(f"{self.host}/interrupt", data=b"", method="POST")
            urllib.request.urlopen(req, timeout=3)
        except Exception:
            pass

    def clear_queue(self):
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

    def download_file(self, filename: str, subfolder: str = "", folder_type: str = "output") -> bytes:
        params = urllib.parse.urlencode({
            "filename": filename,
            "subfolder": subfolder,
            "type": folder_type,
        })
        req = urllib.request.Request(f"{self.host}/view?{params}")
        resp = urllib.request.urlopen(req)
        return resp.read()


# ═══════════════════════════════════════════════════════════════
#  Video Prompt Presets (Pixar-style for storybook)
# ═══════════════════════════════════════════════════════════════

STYLE_PREFIX = (
    "3D rendered Pixar style, cute cartoon, "
    "smooth animation, vibrant colors, "
)

VIDEO_PROMPTS = {
    "cover": "a shiny red rocket ship flying through deep space with stars and a crescent moon, golden engine flames trailing behind, magical adventure feeling",
    "bedroom": "cozy bedroom at night with twinkling stars visible through window, soft moonlight, peaceful dreamy atmosphere, gentle camera movement",
    "star": "a magical golden star floating and glowing with sparkles and fairy dust swirling around it, warm golden light rays",
    "liftoff": "red rocket ship launching upward with massive orange flames and white smoke billowing, dramatic upward motion, exciting",
    "space": "flying through colorful space nebula with purple and pink clouds, thousands of twinkling stars, beautiful cosmic scenery",
    "moon": "bouncing on grey moon surface with Earth visible in black starry sky, low gravity floating dust particles, joyful movement",
    "nebula": "floating weightlessly through rainbow colored nebula clouds, pink blue green purple swirling gas, magical cosmic beauty",
    "goodnight": "cozy bedroom at night with soft moonlight through window, peaceful sleeping atmosphere, gentle twinkling stars outside",
}


# ═══════════════════════════════════════════════════════════════
#  Main
# ═══════════════════════════════════════════════════════════════

def main():
    parser = argparse.ArgumentParser(description="Generate animated videos via ComfyUI + AnimateDiff")
    parser.add_argument("--prompt", help="Text prompt for the animation")
    parser.add_argument("--scene", help="Use preset prompt for a storybook scene")
    parser.add_argument("--host", default="http://127.0.0.1:8188", help="ComfyUI server URL")
    parser.add_argument("--frames", type=int, default=16, help="Number of frames (default: 16)")
    parser.add_argument("--fps", type=int, default=8, help="Frames per second (default: 8)")
    parser.add_argument("--steps", type=int, default=20, help="Inference steps (default: 20)")
    parser.add_argument("--guidance", type=float, default=7.5, help="CFG scale (default: 7.5)")
    parser.add_argument("--seed", type=int, default=None, help="Seed for reproducibility")
    parser.add_argument("--width", type=int, default=512, help="Video width (default: 512)")
    parser.add_argument("--height", type=int, default=512, help="Video height (default: 512)")
    parser.add_argument("--output", default=None, help="Output filename")
    parser.add_argument("--format", choices=["gif", "mp4"], default="gif", help="Output format (default: gif)")
    parser.add_argument("--motion-scale", type=float, default=1.0, help="Motion intensity 0.0-2.0 (default: 1.0)")
    parser.add_argument("--list", action="store_true", help="List available scene presets")
    args = parser.parse_args()

    # List presets
    if args.list:
        print("\n🎬 Available Video Scene Presets:\n")
        for name, prompt in VIDEO_PROMPTS.items():
            print(f"  • {name:<12s}  {prompt[:60]}...")
        print(f"\nUsage: python generate_video.py --scene cover --frames 24\n")
        return

    # Get prompt
    if args.scene:
        if args.scene not in VIDEO_PROMPTS:
            print(f"❌ Unknown scene: {args.scene}")
            print(f"   Available: {', '.join(VIDEO_PROMPTS.keys())}")
            sys.exit(1)
        prompt = STYLE_PREFIX + VIDEO_PROMPTS[args.scene]
        output_name = args.scene
    elif args.prompt:
        prompt = STYLE_PREFIX + args.prompt
        output_name = "video"
    else:
        print("❌ Please provide --prompt or --scene")
        print("   Example: python generate_video.py --scene cover")
        print("   Example: python generate_video.py --prompt 'a rocket flying'")
        sys.exit(1)

    # Output path
    script_dir = os.path.dirname(os.path.abspath(__file__))
    output_dir = os.path.join(script_dir, "videos")
    os.makedirs(output_dir, exist_ok=True)

    if args.output:
        output_path = args.output if os.path.isabs(args.output) else os.path.join(output_dir, args.output)
    else:
        output_path = os.path.join(output_dir, f"{output_name}.{args.format}")

    # Seed
    seed = args.seed if args.seed is not None else random.randint(1, 999999)

    # Connect to ComfyUI
    client = ComfyClient(args.host)
    print(f"\n🔌 Connecting to ComfyUI at {args.host}...")
    if not client.is_running():
        print("❌ ComfyUI is not running! Start it first.")
        print("   Make sure AnimateDiff extension is loaded!")
        sys.exit(1)
    print("✅ ComfyUI connected\n")

    # Ctrl+C handler - interrupt current generation and clear queue
    def on_interrupt(sig, frame):
        print("\n\n🛑 Interrupted!")
        print("   Stopping current generation...")
        client.interrupt()
        time.sleep(0.5)
        print("   Clearing queue...")
        client.clear_queue()
        print("   ✓ Done\n")
        sys.exit(1)
    signal.signal(signal.SIGINT, on_interrupt)

    # Generate
    print(f"🎬 Generating AnimateDiff Video")
    print(f"   Frames: {args.frames} @ {args.fps} FPS ({args.frames/args.fps:.1f}s)")
    print(f"   Size: {args.width}×{args.height}")
    print(f"   Steps: {args.steps} | CFG: {args.guidance} | Seed: {seed}")
    print(f"   Motion Scale: {args.motion_scale}")
    print(f"   Prompt: {prompt[:80]}...")
    print(f"   Output: {output_path}\n")

    workflow = build_animatediff_workflow(
        prompt=prompt,
        width=args.width,
        height=args.height,
        frames=args.frames,
        fps=args.fps,
        steps=args.steps,
        guidance=args.guidance,
        seed=seed,
        motion_scale=args.motion_scale,
        filename_prefix=f"akshar_video/{output_name}",
        output_format=args.format,
    )

    try:
        t0 = time.time()
        prompt_id = client.queue_prompt(workflow)
        print(f"   Queued → {prompt_id[:8]}...")

        result = client.poll_until_done(prompt_id, timeout=600)
        elapsed = time.time() - t0

        # Find output file
        outputs = result.get("outputs", {})
        for node_id, node_output in outputs.items():
            if "gifs" in node_output:
                file_info = node_output["gifs"][0]
                file_data = client.download_file(
                    file_info["filename"],
                    file_info.get("subfolder", ""),
                    file_info.get("type", "output"),
                )
                with open(output_path, "wb") as f:
                    f.write(file_data)
                print(f"\n✨ Done! {elapsed:.0f}s → {output_path}")
                print(f"   Duration: {args.frames/args.fps:.1f}s | Size: {len(file_data)/1024:.0f} KB\n")
                return

        print(f"\n⚠️  No video output found in result")
        print(f"   Check ComfyUI for errors or missing nodes")

    except TimeoutError:
        print(f"\n⏰ Timed out")
    except Exception as e:
        print(f"\n❌ Error: {e}")


if __name__ == "__main__":
    main()
