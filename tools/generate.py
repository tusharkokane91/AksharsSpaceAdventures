"""
Akshar's Space Adventure — AI Image Generator
Runs Stable Diffusion XL locally on Apple Silicon (MPS)
Generates all 13 storybook illustrations.

Usage:
    source tools-venv/bin/activate
    python3 tools/generate.py            # generate all
    python3 tools/generate.py cover      # generate single scene
    python3 tools/generate.py --list     # list all scenes
"""

import sys
import os
import time
from pathlib import Path

# -----------------------------------------------
#  Constants
# -----------------------------------------------
OUTPUT_DIR = Path(__file__).parent.parent / "images" / "generated"
MODEL_ID = "stabilityai/stable-diffusion-xl-base-1.0"
WIDTH = 1024
HEIGHT = 1360  # portrait ratio for storybook pages
STEPS = 30
GUIDANCE = 7.5
SEED = 42  # fixed seed for reproducibility

# -----------------------------------------------
#  Style prefix (applied to every prompt)
# -----------------------------------------------
STYLE = (
    "Pixar-style 3D animated children's book illustration, "
    "warm cinematic lighting, soft shadows, vibrant saturated colors, "
    "depth of field, volumetric light rays, "
    "highly detailed, professional digital painting, "
    "storybook page, 8k quality, "
)

# Character descriptions for consistency
AKSHAR = (
    "a cute 5-year-old Indian boy with warm brown skin, big expressive "
    "dark brown eyes, thick dark wavy hair with a little tuft sticking up, "
    "rosy cheeks, wearing an orange NASA spacesuit"
)
AKSHAR_CASUAL = (
    "a cute 5-year-old Indian boy with warm brown skin, big expressive "
    "dark brown eyes, thick dark wavy hair with a little tuft sticking up, "
    "rosy cheeks, wearing star-patterned pajamas"
)
ZYRO = (
    "a small friendly white robot companion with rounded body, "
    "glowing blue LED eyes, sleek futuristic design, cute and expressive"
)
ELLIE = (
    "a cute small baby elephant with gray skin, big kind eyes, "
    "wearing a transparent space helmet, friendly and gentle"
)
GIGI = (
    "a tall friendly cartoon giraffe with golden-yellow fur and brown spots, "
    "big sparkling eyes, long eyelashes, warm smile, wearing a tiny space cap"
)

# -----------------------------------------------
#  Scene prompts
# -----------------------------------------------
SCENES: dict[str, dict] = {
    "cover": {
        "prompt": (
            f"{STYLE}"
            f"Book cover illustration. {AKSHAR} sitting excitedly inside a "
            f"bright red rocket ship flying through deep space. {ZYRO} visible "
            f"through a second window. The rocket has a golden trail of fire "
            f"behind it. A large luminous moon and blue Earth visible in the "
            f"background. Stars and colorful nebulae everywhere. "
            f"{GIGI} peeking from behind a planet in the corner. "
            f"Title area at top. Magical, adventurous, wonder-filled."
        ),
        "negative": "text, words, letters, title, watermark, ugly, deformed",
    },
    "bedroom": {
        "prompt": (
            f"{STYLE}"
            f"{AKSHAR_CASUAL} sitting on a cozy purple bed with star-patterned "
            f"blankets, gazing through a large bedroom window at a brilliant "
            f"starry night sky. Warm bedside lamp casting golden light. "
            f"A small red toy rocket on the shelf. Moonlight streaming through "
            f"the window creating silver beams across the floor. Cozy, warm, "
            f"dreamy atmosphere. Bedroom has space-themed decorations, "
            f"glow-in-the-dark stars on ceiling."
        ),
        "negative": "scary, dark, cold, ugly, deformed",
    },
    "star": {
        "prompt": (
            f"{STYLE}"
            f"{AKSHAR_CASUAL} standing on his bed reaching up in amazement as "
            f"a brilliant magical golden star floats through his bedroom window, "
            f"filling the entire room with warm golden light rays. Sparkles and "
            f"magic particles swirling everywhere. The star is large, luminous, "
            f"and has a friendly magical quality. Light beams radiating outward. "
            f"Bedroom items softly lit by the golden glow. Pure wonder and magic."
        ),
        "negative": "scary, dark, ugly, deformed",
    },
    "jet": {
        "prompt": (
            f"{STYLE}"
            f"A small red toy rocket on the bedroom floor transforming into "
            f"a real full-sized gleaming red space rocket in a burst of "
            f"golden magical energy. {AKSHAR_CASUAL} watching with mouth open "
            f"in amazement, hands on cheeks. Energy rings and golden sparkles "
            f"radiating from the transforming rocket. The room is filled with "
            f"magical golden light. Dramatic transformation scene."
        ),
        "negative": "ugly, deformed, blurry",
    },
    "cockpit": {
        "prompt": (
            f"{STYLE}"
            f"{AKSHAR} sitting in the pilot seat of a futuristic spaceship "
            f"cockpit, looking excited and determined. {ZYRO} standing next to "
            f"him at a control panel. Large curved windshield showing deep space "
            f"with Earth and Moon visible. Multiple glowing holographic screens "
            f"showing altitude, fuel, oxygen readings with blue and green displays. "
            f"Sci-fi control panels with colorful buttons. Warm interior lighting "
            f"mixed with cool screen glow. Speech bubbles area at top."
        ),
        "negative": "ugly, deformed, blurry, dark",
    },
    "liftoff": {
        "prompt": (
            f"{STYLE}"
            f"Dramatic liftoff scene. A bright red rocket blasting off from "
            f"a launchpad into the sky, massive orange and yellow exhaust flames "
            f"and white smoke billowing below. The sky transitions from deep "
            f"space black at the top with stars to blue atmosphere to warm "
            f"sunset orange near the horizon. Fluffy volumetric clouds being "
            f"pierced by the rocket. Speed lines and motion blur. "
            f"Cinematic, exciting, powerful moment. View from below looking up."
        ),
        "negative": "ugly, deformed, blurry",
    },
    "space": {
        "prompt": (
            f"{STYLE}"
            f"The red rocket ship cruising through beautiful deep space. "
            f"Colorful nebulae in purple, blue, and pink swirling in the "
            f"background. A ringed planet like Saturn nearby with beautiful "
            f"ice rings reflecting light. Dense field of twinkling stars. "
            f"The rocket has a glowing golden trail. Distant galaxies visible. "
            f"Sense of vast cosmic wonder and beauty. Serene and majestic."
        ),
        "negative": "ugly, deformed, blurry",
    },
    "moon": {
        "prompt": (
            f"{STYLE}"
            f"{AKSHAR} in full spacesuit bouncing joyfully on the Moon's "
            f"surface, arms raised in excitement, floating slightly above "
            f"the gray lunar ground. Footprints visible in moon dust. "
            f"Earth visible as a beautiful blue marble in the black sky. "
            f"The red rocket parked in the background. Craters and rocky "
            f"terrain. Dust particles floating. {ZYRO} hovering nearby. "
            f"Joyful, triumphant, wondrous."
        ),
        "negative": "ugly, deformed, blurry",
    },
    "ellie": {
        "prompt": (
            f"{STYLE}"
            f"{AKSHAR} meeting {ELLIE} on the surface of a rocky asteroid "
            f"floating in space. They face each other with friendly expressions. "
            f"The asteroid has an interesting rocky texture with some crystals. "
            f"Colorful teal and purple nebula in the background. Stars everywhere. "
            f"Ellie is extending her trunk in a friendly greeting. "
            f"Moment of friendship and discovery. Heartwarming."
        ),
        "negative": "scary, ugly, deformed, blurry",
    },
    "gigi": {
        "prompt": (
            f"{STYLE}"
            f"{AKSHAR}, {ELLIE}, and {GIGI} together on a beautiful alien planet "
            f"with a gorgeous sunset sky in warm oranges, pinks, and purples. "
            f"Cotton candy clouds floating above. The planet surface is "
            f"reddish-orange with interesting rock formations. {GIGI} is very "
            f"tall and looking down at Akshar with a warm smile. "
            f"All three characters happy and friendly. Magical sunset lighting."
        ),
        "negative": "scary, ugly, deformed, blurry",
    },
    "nebula": {
        "prompt": (
            f"{STYLE}"
            f"{AKSHAR}, {ELLIE}, and {GIGI} floating together through a "
            f"spectacular rainbow-colored nebula in space. Swirling clouds of "
            f"pink, blue, green, gold, and purple gas. Thousands of twinkling "
            f"stars. The three friends holding hands/trunk, silhouetted against "
            f"the brilliant colors. Rainbow sparkles everywhere. "
            f"Magical, ethereal, breathtaking cosmic beauty. Peak wonder moment."
        ),
        "negative": "ugly, deformed, blurry",
    },
    "goodnight": {
        "prompt": (
            f"{STYLE}"
            f"{AKSHAR_CASUAL} peacefully sleeping in his cozy bed, hugging "
            f"the small red toy rocket to his chest. Soft moonlight streaming "
            f"through the bedroom window. Warm purple blanket with stars pattern. "
            f"Small dreamy smile on his face. Zzz letters floating above. "
            f"The room is warmly lit by soft moonbeams. Gentle, peaceful, tender. "
            f"A bedside photo of his space friends. Warm and cozy."
        ),
        "negative": "scary, ugly, deformed, cold",
    },
    "back": {
        "prompt": (
            f"{STYLE}"
            f"Back cover of a children's book. Deep space background with "
            f"beautiful purple and blue nebulae. {AKSHAR}, {ZYRO}, {ELLIE}, "
            f"and {GIGI} all together in a group, waving goodbye with big "
            f"smiles. A trail of golden stardust swirling around them. "
            f"A large twinkling star above them. Warm, joyful, "
            f"nostalgic feeling. Perfect ending."
        ),
        "negative": "text, words, ugly, deformed, blurry",
    },
}


def load_pipeline():
    """Load SDXL pipeline with MPS (Apple Silicon) backend."""
    import torch
    from diffusers import StableDiffusionXLPipeline, DPMSolverMultistepScheduler
    from huggingface_hub import scan_cache_dir

    # Check if model is cached
    try:
        cached = any(
            repo.repo_id == MODEL_ID
            for repo in scan_cache_dir().repos
        )
    except Exception:
        cached = False

    if not cached:
        print(f"\n❌ Model not downloaded yet!")
        print(f"   Run: python3 tools/download_model.py")
        print(f"   (one-time ~6.5GB download)")
        sys.exit(1)

    print(f"\n📥 Loading model from cache: {MODEL_ID}")

    pipe = StableDiffusionXLPipeline.from_pretrained(
        MODEL_ID,
        torch_dtype=torch.float16,
        variant="fp16",
        use_safetensors=True,
    )

    # Use DPM++ 2M Karras scheduler for quality
    pipe.scheduler = DPMSolverMultistepScheduler.from_config(
        pipe.scheduler.config,
        algorithm_type="dpmsolver++",
        use_karras_sigmas=True,
    )

    # Move to Apple Silicon GPU
    pipe = pipe.to("mps")

    # Enable memory optimizations
    pipe.enable_attention_slicing()

    print("✅ Model loaded and ready on MPS (Apple Silicon GPU)\n")
    return pipe


def generate_scene(pipe, name: str, scene: dict, seed: int = SEED):
    """Generate a single scene illustration."""
    import torch

    output_path = OUTPUT_DIR / f"{name}.png"
    if output_path.exists():
        print(f"  ⏩ {name}.png already exists, skipping (delete to regenerate)")
        return

    print(f"  🎨 Generating: {name} ...")
    start = time.time()

    generator = torch.Generator("mps").manual_seed(seed)

    result = pipe(
        prompt=scene["prompt"],
        negative_prompt=scene.get("negative", "ugly, deformed, blurry"),
        width=WIDTH,
        height=HEIGHT,
        num_inference_steps=STEPS,
        guidance_scale=GUIDANCE,
        generator=generator,
    )

    result.images[0].save(output_path, "PNG", optimize=True)
    elapsed = time.time() - start
    print(f"  ✅ Saved {output_path.name} ({elapsed:.1f}s)")


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    # Parse args
    if len(sys.argv) > 1:
        if sys.argv[1] == "--list":
            print("\n📚 Available scenes:")
            for name in SCENES:
                print(f"  • {name}")
            print(f"\nTotal: {len(SCENES)} scenes")
            print("Run: python3 tools/generate.py <scene_name>")
            return

        requested = sys.argv[1:]
        for name in requested:
            if name not in SCENES:
                print(f"❌ Unknown scene: {name}")
                print(f"   Available: {', '.join(SCENES.keys())}")
                return
        scenes_to_gen = {n: SCENES[n] for n in requested}
    else:
        scenes_to_gen = SCENES

    print("\n🚀 Akshar's Space Adventure — Image Generator")
    print(f"   Generating {len(scenes_to_gen)} illustration(s)")
    print(f"   Resolution: {WIDTH}x{HEIGHT}")
    print(f"   Steps: {STEPS} | Guidance: {GUIDANCE}")
    print(f"   Output: {OUTPUT_DIR}/\n")

    pipe = load_pipeline()

    total_start = time.time()
    for i, (name, scene) in enumerate(scenes_to_gen.items(), 1):
        print(f"\n[{i}/{len(scenes_to_gen)}] {name}")
        generate_scene(pipe, name, scene)

    total = time.time() - total_start
    print(f"\n🌟 Done! Generated {len(scenes_to_gen)} images in {total:.0f}s")
    print(f"   Images saved to: {OUTPUT_DIR}/")
    print(f"   Next: open the storybook to see them in action!")


if __name__ == "__main__":
    main()
