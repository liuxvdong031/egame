"""Draw sticker-style props for ABC, Food, and Weather units."""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / "public" / "sprites"
SIZE = 256


def canvas() -> tuple[Image.Image, ImageDraw.ImageDraw]:
    img = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    return img, ImageDraw.Draw(img)


def save(img: Image.Image, name: str) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    img.save(OUT / name)
    print("wrote", name)


def apple() -> None:
    img, d = canvas()
    d.ellipse((48, 62, 208, 222), fill=(232, 64, 64, 255), outline=(168, 32, 40, 255), width=6)
    d.ellipse((78, 88, 118, 128), fill=(255, 170, 170, 180))
    d.rectangle((122, 36, 136, 78), fill=(110, 70, 36, 255))
    d.ellipse((132, 28, 188, 78), fill=(72, 168, 72, 255))
    save(img, "prop-apple.png")


def banana() -> None:
    img, d = canvas()
    d.pieslice((24, 28, 232, 236), 210, 10, fill=(255, 214, 64, 255), outline=(214, 160, 28, 255), width=6)
    d.pieslice((62, 58, 206, 214), 210, 10, fill=(0, 0, 0, 0))
    d.ellipse((188, 42, 224, 82), fill=(120, 78, 36, 255))
    save(img, "prop-banana.png")


def noodles() -> None:
    img, d = canvas()
    d.ellipse((36, 118, 220, 214), fill=(236, 120, 72, 255), outline=(176, 72, 40, 255), width=6)
    d.ellipse((52, 108, 204, 168), fill=(255, 236, 196, 255))
    for i, y in enumerate((128, 140, 152)):
        d.arc((64, y - 18, 192, y + 18), 200, 340, fill=(255, 196, 72, 255), width=6)
    d.line((168, 36, 188, 132), fill=(168, 112, 56, 255), width=8)
    d.line((186, 34, 206, 130), fill=(168, 112, 56, 255), width=8)
    save(img, "prop-noodles.png")


def bread() -> None:
    img, d = canvas()
    d.rounded_rectangle((40, 78, 216, 196), radius=36, fill=(232, 176, 92, 255), outline=(176, 112, 48, 255), width=6)
    d.arc((58, 92, 198, 168), 200, 340, fill=(196, 128, 56, 255), width=6)
    d.ellipse((78, 108, 108, 132), fill=(255, 220, 160, 180))
    save(img, "prop-bread.png")


def rice() -> None:
    img, d = canvas()
    d.ellipse((40, 128, 216, 214), fill=(92, 164, 214, 255), outline=(48, 112, 168, 255), width=6)
    d.ellipse((52, 108, 204, 168), fill=(248, 248, 252, 255))
    for x, y in ((86, 128), (112, 118), (138, 130), (160, 122), (100, 142), (128, 146), (150, 140)):
        d.ellipse((x, y, x + 16, y + 10), fill=(255, 255, 255, 255), outline=(220, 220, 228, 255))
    save(img, "prop-rice.png")


def milk() -> None:
    img, d = canvas()
    d.polygon([(78, 48), (178, 48), (196, 78), (196, 214), (60, 214), (60, 78)], fill=(236, 246, 255, 255), outline=(72, 132, 196, 255))
    d.polygon([(78, 48), (128, 28), (178, 48)], fill=(92, 168, 230, 255))
    d.rectangle((60, 118, 196, 168), fill=(72, 148, 220, 255))
    d.rectangle((92, 132, 164, 154), fill=(255, 255, 255, 255))
    save(img, "prop-milk.png")


def sunny() -> None:
    img, d = canvas()
    cx, cy, r = 128, 128, 52
    for i in range(12):
        ang = math.radians(i * 30)
        x1 = cx + math.cos(ang) * 70
        y1 = cy + math.sin(ang) * 70
        x2 = cx + math.cos(ang) * 108
        y2 = cy + math.sin(ang) * 108
        d.line((x1, y1, x2, y2), fill=(255, 196, 48, 255), width=10)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 214, 64, 255), outline=(232, 156, 28, 255), width=6)
    d.ellipse((108, 118, 120, 130), fill=(92, 64, 28, 255))
    d.ellipse((136, 118, 148, 130), fill=(92, 64, 28, 255))
    d.arc((108, 128, 148, 156), 20, 160, fill=(92, 64, 28, 255), width=4)
    save(img, "prop-sunny.png")


def rainy() -> None:
    img, d = canvas()
    d.ellipse((48, 48, 128, 120), fill=(168, 184, 204, 255))
    d.ellipse((92, 36, 188, 124), fill=(148, 168, 192, 255))
    d.ellipse((140, 56, 214, 128), fill=(168, 184, 204, 255))
    d.rounded_rectangle((52, 84, 208, 132), radius=24, fill=(156, 176, 200, 255))
    for x in (84, 128, 172):
        d.polygon([(x, 148), (x - 10, 196), (x + 10, 196)], fill=(72, 148, 230, 255))
    save(img, "prop-rainy.png")


def windy() -> None:
    img, d = canvas()
    d.arc((28, 56, 196, 132), 200, 20, fill=(88, 168, 214, 255), width=12)
    d.arc((48, 104, 220, 180), 200, 30, fill=(72, 148, 196, 255), width=12)
    d.arc((36, 152, 188, 220), 200, 20, fill=(104, 184, 220, 255), width=12)
    d.polygon([(188, 72), (228, 88), (188, 104)], fill=(88, 168, 214, 255))
    save(img, "prop-windy.png")


def snowy() -> None:
    img, d = canvas()
    cx, cy = 128, 128
    for i in range(6):
        ang = math.radians(i * 60)
        x2 = cx + math.cos(ang) * 92
        y2 = cy + math.sin(ang) * 92
        d.line((cx, cy, x2, y2), fill=(120, 188, 230, 255), width=10)
        bx = cx + math.cos(ang) * 58
        by = cy + math.sin(ang) * 58
        d.line((bx, by, bx + math.cos(ang + 0.7) * 28, by + math.sin(ang + 0.7) * 28), fill=(120, 188, 230, 255), width=7)
        d.line((bx, by, bx + math.cos(ang - 0.7) * 28, by + math.sin(ang - 0.7) * 28), fill=(120, 188, 230, 255), width=7)
    d.ellipse((112, 112, 144, 144), fill=(232, 246, 255, 255), outline=(120, 188, 230, 255), width=4)
    save(img, "prop-snowy.png")


def cloudy() -> None:
    img, d = canvas()
    d.ellipse((40, 78, 128, 156), fill=(186, 198, 214, 255))
    d.ellipse((88, 52, 188, 156), fill=(168, 184, 204, 255))
    d.ellipse((140, 86, 220, 164), fill=(186, 198, 214, 255))
    d.rounded_rectangle((48, 112, 212, 176), radius=28, fill=(176, 190, 208, 255))
    save(img, "prop-cloudy.png")


def cat() -> None:
    img, d = canvas()
    d.polygon([(64, 92), (84, 36), (112, 92)], fill=(244, 168, 72, 255))
    d.polygon([(144, 92), (172, 36), (192, 92)], fill=(244, 168, 72, 255))
    d.ellipse((52, 72, 204, 214), fill=(244, 176, 84, 255), outline=(196, 120, 48, 255), width=6)
    d.ellipse((88, 118, 108, 138), fill=(48, 48, 56, 255))
    d.ellipse((148, 118, 168, 138), fill=(48, 48, 56, 255))
    d.polygon([(128, 142), (118, 158), (138, 158)], fill=(232, 112, 112, 255))
    save(img, "prop-cat.png")


def dog() -> None:
    img, d = canvas()
    d.ellipse((36, 88, 92, 168), fill=(196, 140, 84, 255))
    d.ellipse((164, 88, 220, 168), fill=(196, 140, 84, 255))
    d.ellipse((56, 64, 200, 214), fill=(220, 168, 104, 255), outline=(168, 112, 64, 255), width=6)
    d.ellipse((92, 118, 112, 138), fill=(48, 48, 56, 255))
    d.ellipse((144, 118, 164, 138), fill=(48, 48, 56, 255))
    d.ellipse((112, 148, 144, 176), fill=(72, 52, 40, 255))
    save(img, "prop-dog.png")


def egg() -> None:
    img, d = canvas()
    d.ellipse((72, 40, 184, 220), fill=(255, 244, 220, 255), outline=(214, 176, 120, 255), width=6)
    d.ellipse((96, 72, 128, 112), fill=(255, 255, 255, 180))
    save(img, "prop-egg.png")


def fish() -> None:
    img, d = canvas()
    d.ellipse((36, 78, 188, 178), fill=(255, 148, 64, 255), outline=(214, 96, 36, 255), width=6)
    d.polygon([(176, 128), (228, 84), (228, 172)], fill=(255, 168, 84, 255))
    d.ellipse((72, 108, 92, 128), fill=(48, 48, 56, 255))
    d.arc((96, 128, 148, 164), 20, 160, fill=(214, 96, 36, 255), width=4)
    save(img, "prop-fish.png")


if __name__ == "__main__":
    apple()
    banana()
    noodles()
    bread()
    rice()
    milk()
    sunny()
    rainy()
    windy()
    snowy()
    cloudy()
    cat()
    dog()
    egg()
    fish()
