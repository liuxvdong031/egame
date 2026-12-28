# -*- coding: utf-8 -*-
"""下载并处理二下（二年级下）新版 3D 卡通单词图标。

来源：文生图（seedream 5.5，透明底 PNG），下载后统一裁剪透明边界、补成正方形、缩放为 512px，
输出到 public/sprites/g2b-prop-<id>.webp（RGBA 透明 WebP），覆盖旧的 emoji 圆贴纸。
"""
import io
import os
import sys
import time
import urllib.request

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "sprites")
CACHE_DIR = os.path.join(os.environ.get("TEMP", "."), "g2b-icons")
os.makedirs(CACHE_DIR, exist_ok=True)

ICONS = {
    "bus": "RCWhnhAprP",
    "car": "Wh9iFtFTmi",
    "train": "kYOTKNvtig",
    "plane": "0a7JN53uvc",
    "zoo": "ql75RWGPVl",
    "park": "9fDlju19VE",
    "school": "koNAtfiCUW",
    "farm": "b5uMxmAFnv",
    "subway": "8ELps9D3vk",
    "doctor": "pUrNYQwtOm",
    "nurse": "VZ6dT9JJuv",
    "driver": "oU2Q2oRfBf",
    "farmer": "HFs9aTsao7",
    "worker": "KMUvRGDh7m",
    "teacher": "U5B5VVTynm",
    "tree": "ZMAUlUXf8B",
    "sheep": "st2p6lak71",
    "cow": "GEUFeVVJqN",
    "flower": "H6XAiRYHu5",
    "chicken": "U2VIpmhlgv",
    "grass": "vF6dNhmgKW",
    "chinese": "Jp28LzdhDJ",
    "maths": "TVPRmfhRpp",
    "english": "tf3j5lVdcc",
    "art": "QVQddqHUjr",
    "pe": "oIjcPenrAj",
    "music": "6gU3OWIJpL",
    "draw": "pqJXnLU4hp",
    "swim": "tcwhe9GePT",
    "sing": "ZsUsvaJ5Np",
    "football": "Dto1U4E1VU",
    "dance": "a0RmnFTFOA",
    "jump": "9Sh8Sp2qqt",
    "kick": "A3GrbEPBOg",
    "palace": "reMAt42I7k",
    "watercube": "wVVmBSGj9B",
    "lordrabbit": "X6e4yumJ6N",
    "library": "tqJIEmrn3E",
    "science": "MGeX2Y13gA",
    "garden": "Mw8V211oW5",
    "drum": "vRJq6J1Z2v",
    "cutpaper": "AEsSw2SFS9",
    "monday": "9CmaKbX3Jj",
    "tuesday": "cd8StNJSbg",
    "wednesday": "kVYEFESHyq",
    "thursday": "B3TUgBVfUV",
    "friday": "6fhNkGBo01",
    "saturday": "smacGtqeFk",
    "sunday": "qzjZnFvSBg",
}

SIZE = 512
PADDING = 0.04  # 裁剪后四周留一点安全边


def download(key, token):
    path = os.path.join(CACHE_DIR, f"{key}.png")
    if os.path.exists(path) and os.path.getsize(path) > 20000:
        return path
    url = f"https://aka.doubaocdn.com/s/{token}"
    last_err = None
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = resp.read()
            if len(data) < 5000:
                raise RuntimeError(f"too small: {len(data)}")
            with open(path, "wb") as f:
                f.write(data)
            return path
        except Exception as e:  # noqa: BLE001
            last_err = e
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"download failed for {key}: {last_err}")


def process(key, src_path):
    img = Image.open(src_path).convert("RGBA")
    alpha = img.getchannel("A")
    bbox = alpha.getbbox()
    if bbox:
        img = img.crop(bbox)
    w, h = img.size
    side = max(w, h)
    pad = int(side * PADDING)
    canvas_side = side + pad * 2
    canvas = Image.new("RGBA", (canvas_side, canvas_side), (0, 0, 0, 0))
    canvas.paste(img, ((canvas_side - w) // 2, (canvas_side - h) // 2), img)
    canvas = canvas.resize((SIZE, SIZE), Image.LANCZOS)
    out = os.path.join(OUT_DIR, f"g2b-prop-{key}.webp")
    canvas.save(out, "WEBP", quality=90, method=6)
    return out, img.size


def main():
    ok = 0
    for key, token in ICONS.items():
        try:
            src = download(key, token)
            out, size = process(key, src)
            print(f"[ok] {key:10s} {size[0]}x{size[1]} -> {os.path.basename(out)}")
            ok += 1
        except Exception as e:  # noqa: BLE001
            print(f"[fail] {key}: {e}", file=sys.stderr)
    print(f"done: {ok}/{len(ICONS)}")


if __name__ == "__main__":
    main()
