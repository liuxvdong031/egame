"""Generate sticker-style prop sprites for 新交际英语二下 units (emoji in soft circle).

[已废弃] 二下图标已改用 3D 卡通透明贴纸（见 scripts/process-g2b-icons.py），
运行本脚本会把新版图标覆盖回旧的 emoji 圆贴纸，请勿再执行。
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "sprites"
EMOJI_FONT = r"C:\Windows\Fonts\seguiemj.ttf"
TEXT_FONT = r"C:\Windows\Fonts\segoeuib.ttf"
SIZE = 256

# id: (emoji, circle tint)
EMOJI_ITEMS = {
    # Unit 1 Go around
    "bus": ("🚌", "#FFF1CC"),
    "car": ("🚗", "#FFE3E3"),
    "train": ("🚄", "#DCEBFF"),
    "plane": ("✈️", "#E3F4FF"),
    "zoo": ("🦁", "#FFF0D6"),
    "park": ("⛲", "#DFF5E4"),
    "school": ("🏫", "#FFE9D6"),
    "farm": ("🏡", "#E4F5D8"),
    "subway": ("🚇", "#E4E8FF"),
    # Unit 2 Jobs
    "doctor": ("🩺", "#E3F4FF"),
    "nurse": ("💉", "#FFE6F1"),
    "driver": ("🚕", "#FFF1CC"),
    "farmer": ("🌾", "#E4F5D8"),
    "worker": ("👷", "#FFEFD6"),
    "teacher": ("🎓", "#E8F0FF"),
    # Unit 3 On the farm
    "tree": ("🌳", "#E1F4DC"),
    "sheep": ("🐑", "#F3F3F3"),
    "cow": ("🐄", "#EAF3FF"),
    "flower": ("🌸", "#FFE8F2"),
    "chicken": ("🐔", "#FFF3D6"),
    "grass": ("🌿", "#E2F5DE"),
    # Unit 4 In class
    "chinese": ("📕", "#FFE3E3"),
    "maths": ("🔢", "#E3F4FF"),
    "english": ("🔤", "#E8E9FF"),
    "art": ("🎨", "#FFECDD"),
    "pe": ("🏀", "#FFF0D6"),
    "music": ("🎵", "#F1E4FF"),
    # Unit 5 Fun time
    "draw": ("🖌️", "#FFE9D6"),
    "swim": ("🏊", "#DCEBFF"),
    "sing": ("🎤", "#FFE3EA"),
    "football": ("⚽", "#EAF3FF"),
    "dance": ("💃", "#FFE6F1"),
    "jump": ("🤸", "#E4F5D8"),
    "kick": ("🦵", "#FFF1CC"),
    # Wrap up / Beijing
    "palace": ("🏛️", "#FFE3DC"),
    "watercube": ("🏊", "#D9EEFF"),
    "lordrabbit": ("🐰", "#FFE8F2"),
    "library": ("📚", "#FFF0D6"),
    "science": ("🔭", "#E4E8FF"),
    "garden": ("🌷", "#FFE6EE"),
    "drum": ("🥁", "#FFE3DC"),
    "cutpaper": ("✂️", "#FFE8F2"),
}

DAYS = [
    ("monday", "Mon", "#4a90e2", "#E3F1FF"),
    ("tuesday", "Tue", "#e05555", "#FFE5E5"),
    ("wednesday", "Wed", "#3fae6a", "#E2F6E9"),
    ("thursday", "Thu", "#d9772b", "#FFECDD"),
    ("friday", "Fri", "#8a63d2", "#EFE7FF"),
    ("saturday", "Sat", "#e05a9a", "#FFE4F0"),
    ("sunday", "Sun", "#2aa7b8", "#DFF5F8"),
]


def canvas(tint: str) -> tuple[Image.Image, ImageDraw.ImageDraw]:
    img = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.ellipse((6, 6, SIZE - 6, SIZE - 6), fill=tint, outline=(255, 255, 255, 255), width=10)
    d.ellipse((22, 22, SIZE - 22, SIZE - 22), outline=(255, 255, 255, 120), width=3)
    return img, d


def save(img: Image.Image, name: str) -> None:
    dest = OUT / f"g2b-prop-{name}.webp"
    img.save(dest, "WEBP", quality=90, method=6)
    print("wrote", dest.name, dest.stat().st_size // 1024, "KB")


def emoji_sprite(em: str, tint: str) -> Image.Image:
    img, d = canvas(tint)
    font = ImageFont.truetype(EMOJI_FONT, 132)
    d.text((SIZE // 2, SIZE // 2 + 4), em, font=font, embedded_color=True, anchor="mm")
    return img


def day_sprite(abbr: str, color: str, tint: str) -> Image.Image:
    img, d = canvas(tint)
    # calendar page
    x0, y0, x1, y1 = 62, 58, 194, 198
    d.rounded_rectangle((x0, y0 + 10, x1, y1), radius=18, fill=(255, 255, 255, 255), outline=(230, 232, 240, 255), width=3)
    d.rounded_rectangle((x0, y0, x1, y0 + 44), radius=18, fill=color)
    d.rectangle((x0, y0 + 24, x1, y0 + 44), fill=color)
    for rx in (92, 164):
        d.rounded_rectangle((rx - 7, y0 - 12, rx + 7, y0 + 12), radius=6, fill=color, outline=(255, 255, 255, 255), width=3)
    font = ImageFont.truetype(TEXT_FONT, 44)
    d.text((SIZE // 2, 142), abbr, font=font, fill=color, anchor="mm")
    return img


def main() -> None:
    for name, (em, tint) in EMOJI_ITEMS.items():
        save(emoji_sprite(em, tint), name)
    for name, abbr, color, tint in DAYS:
        save(day_sprite(abbr, color, tint), name)


if __name__ == "__main__":
    main()