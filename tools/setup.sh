#!/bin/bash
# ═══════════════════════════════════════════
# Akshar's Space Adventure — Image Gen Setup
# Run this once to install dependencies
# ═══════════════════════════════════════════
set -e

cd "$(dirname "$0")/.."
echo "🐶 Setting up image generation tools..."
echo ""

# Create venv if it doesn't exist
if [ ! -d "tools-venv" ]; then
    echo "📦 Creating virtual environment..."
    uv venv tools-venv --python 3.13
else
    echo "✅ Virtual environment already exists"
fi

source tools-venv/bin/activate

echo "📥 Installing PyTorch + Diffusers (this downloads ~2GB of packages)..."
echo "   (Model download ~6.5GB happens on first run of generate.py)"
echo ""

uv pip install \
    torch torchvision \
    diffusers transformers accelerate \
    safetensors pillow \
    --index-url https://pypi.ci.artifacts.walmart.com/artifactory/api/pypi/external-pypi/simple \
    --allow-insecure-host pypi.ci.artifacts.walmart.com

echo ""
echo "✅ Setup complete!"
echo ""
python3 -c "import torch; print('PyTorch:', torch.__version__, '| MPS:', torch.backends.mps.is_available())"
python3 -c "import diffusers; print('Diffusers:', diffusers.__version__)"
echo ""
echo "🎨 Now run:  source tools-venv/bin/activate && python3 tools/generate.py"
