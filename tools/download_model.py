"""
Akshar's Space Adventure — SDXL Model Downloader
Downloads the Stable Diffusion XL model (~6.5GB) to local cache.

Usage:
    source tools-venv/bin/activate
    python3 tools/download_model.py
"""

import time
import sys

MODEL_ID = "stabilityai/stable-diffusion-xl-base-1.0"


def main():
    print("\n🚀 Akshar's Space Adventure — Model Downloader")
    print(f"   Model: {MODEL_ID}")
    print(f"   Size:  ~6.5 GB (one-time download)")
    print(f"   Cache: ~/.cache/huggingface/hub/\n")

    try:
        import torch
        from diffusers import StableDiffusionXLPipeline
    except ImportError:
        print("❌ PyTorch/Diffusers not installed!")
        print("   Run: bash tools/setup.sh")
        sys.exit(1)

    print(f"📶 MPS (Apple Silicon GPU): {torch.backends.mps.is_available()}")
    print("")
    print("⏬ Downloading model files... (this will take a while)")
    print("   Progress bars should appear below.")
    print("   If it stalls, try setting proxies:")
    print("     HTTP_PROXY=http://sysproxy.wal-mart.com:8080 \\")
    print("     HTTPS_PROXY=http://sysproxy.wal-mart.com:8080 \\")
    print("     python3 tools/download_model.py")
    print("")

    start = time.time()

    # Download to cache only — don't load onto GPU
    pipe = StableDiffusionXLPipeline.from_pretrained(
        MODEL_ID,
        torch_dtype=torch.float16,
        variant="fp16",
        use_safetensors=True,
    )

    # Free memory immediately — we just wanted to cache the files
    del pipe
    if torch.backends.mps.is_available():
        torch.mps.empty_cache()

    elapsed = time.time() - start
    print(f"\n✅ Model downloaded and cached! ({elapsed:.0f}s)")
    print(f"   Cached at: ~/.cache/huggingface/hub/")
    print(f"\n🎨 Ready to generate! Run:")
    print(f"   python3 tools/generate.py")


if __name__ == "__main__":
    main()
