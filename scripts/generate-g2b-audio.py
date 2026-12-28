"""Generate MP3s for 新交际英语二下 lines (scripts/g2b-lines.json) into public/audio
and merge them into src/audio-manifest.json. Skips files that already exist.
"""

from __future__ import annotations

import asyncio
import json
import re
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "public" / "audio"
MANIFEST = ROOT / "src" / "audio-manifest.json"
LINES_FILE = ROOT / "scripts" / "g2b-lines.json"
VOICE = "en-US-JennyNeural"
RATE = "-8%"
CONCURRENCY = 6


def slug(text: str) -> str:
    value = text.strip().lower().replace("'", "")
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")


async def synthesize(text: str, dest: Path, sem: asyncio.Semaphore) -> bool:
    async with sem:
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
                await communicate.save(str(dest))
                if dest.exists() and dest.stat().st_size > 0:
                    return True
            except Exception as exc:  # noqa: BLE001
                print("retry", text, type(exc).__name__, exc)
                await asyncio.sleep(1 + attempt)
        print("FAILED", text)
        return False


async def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    lines = json.loads(LINES_FILE.read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {}
    sem = asyncio.Semaphore(CONCURRENCY)
    jobs = []
    for text in lines:
        name = f"{slug(text)}.mp3"
        dest = OUT_DIR / name
        manifest[text] = f"/audio/{name}"
        if dest.exists() and dest.stat().st_size > 0:
            continue
        jobs.append((text, dest))
    print(f"to generate: {len(jobs)} / {len(lines)}")
    results = await asyncio.gather(*(synthesize(text, dest, sem) for text, dest in jobs))
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"done: ok={sum(1 for r in results if r)} fail={sum(1 for r in results if not r)} manifest={len(manifest)}")


if __name__ == "__main__":
    asyncio.run(main())