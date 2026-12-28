"""把 public 下的 PNG/JPG 素材压成 WebP，原图移到项目根 _originals 备份。

用法: python scripts/optimize-images.py
- sprites: 最长边压到 512px，质量 88（带透明通道）
- scenes : 最长边压到 1280px，质量 82
"""

from __future__ import annotations

import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
BACKUP = ROOT / "_originals"

RULES = {
    "sprites": {"max_side": 512, "quality": 88},
    "scenes": {"max_side": 1280, "quality": 82},
}


def convert(src: Path, rule: dict) -> Path:
    img = Image.open(src)
    keep_alpha = img.mode in ("RGBA", "LA", "P")
    img = img.convert("RGBA" if keep_alpha else "RGB")
    longest = max(img.size)
    if longest > rule["max_side"]:
        scale = rule["max_side"] / longest
        img = img.resize(
            (max(1, round(img.width * scale)), max(1, round(img.height * scale))),
            Image.LANCZOS,
        )
    out = src.with_suffix(".webp")
    img.save(out, "WEBP", quality=rule["quality"], method=6)
    return out


def main() -> None:
    before = after = 0
    for folder, rule in RULES.items():
        src_dir = PUBLIC / folder
        backup_dir = BACKUP / folder
        backup_dir.mkdir(parents=True, exist_ok=True)
        for src in sorted(src_dir.iterdir()):
            if src.suffix.lower() not in (".png", ".jpg", ".jpeg"):
                continue
            if (src_dir / f"{src.stem}.webp").exists():
                print("skip(exists)", src.name)
                continue
            before += src.stat().st_size
            out = convert(src, rule)
            after += out.stat().st_size
            shutil.move(str(src), str(backup_dir / src.name))
            print(f"{src.name} -> {out.name}  {src.stat().st_size if src.exists() else ''}")
    print(f"总计: {before / 1e6:.1f} MB -> {after / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
