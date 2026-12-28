"""Convert downloaded 二下 AI assets (temp dir) into project webp files.

- bg-*.png  -> public/scenes/bg-g2b-<id>.webp  (1280x720)
- cut-*.png -> public/sprites/building-g2b-<id>.webp (512x512, trimmed, transparent)
"""

from __future__ import annotations

import os
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(os.environ.get("TEMP", "/tmp")) / "g2b-assets"
SCENES = ROOT / "public" / "scenes"
SPRITES = ROOT / "public" / "sprites"

IDS = ["goaround", "jobs", "farm", "inclass", "funtime", "happyweek", "wrapup2", "beijing"]


def fit_cover(img: Image.Image, w: int, h: int) -> Image.Image:
    ratio = max(w / img.width, h / img.height)
    resized = img.resize((round(img.width * ratio), round(img.height * ratio)), Image.LANCZOS)
    left = (resized.width - w) // 2
    top = (resized.height - h) // 2
    return resized.crop((left, top, left + w, top + h))


def trim_alpha(img: Image.Image, pad_ratio: float = 0.03) -> Image.Image:
    bbox = img.getbbox()
    if not bbox:
        return img
    img = img.crop(bbox)
    side = max(img.width, img.height)
    pad = round(side * pad_ratio)
    canvas = Image.new("RGBA", (side + pad * 2, side + pad * 2), (0, 0, 0, 0))
    canvas.paste(img, ((canvas.width - img.width) // 2, (canvas.height - img.height) // 2), img)
    return canvas


def main() -> None:
    for name in IDS:
        bg_src = SRC / f"bg-{name}.png"
        if bg_src.exists():
            bg = Image.open(bg_src).convert("RGB")
            out = fit_cover(bg, 1280, 720)
            dest = SCENES / f"bg-g2b-{name}.webp"
            out.save(dest, "WEBP", quality=82, method=6)
            print("bg", dest.name, round(dest.stat().st_size / 1024), "KB")

        cut_src = SRC / f"cut-{name}.png"
        if cut_src.exists():
            cut = Image.open(cut_src).convert("RGBA")
            cut = trim_alpha(cut)
            cut = cut.resize((512, 512), Image.LANCZOS)
            dest = SPRITES / f"building-g2b-{name}.webp"
            cut.save(dest, "WEBP", quality=88, method=6)
            print("bld", dest.name, round(dest.stat().st_size / 1024), "KB", cut.getpixel((2, 2)))


if __name__ == "__main__":
    main()