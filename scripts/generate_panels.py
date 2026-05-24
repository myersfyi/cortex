#!/usr/bin/env python3
"""Generate manwha panel images from a chapter prompt JSON via OpenAI's
gpt-image-1 model.

Usage:
    OPENAI_API_KEY=sk-... python3 scripts/generate_panels.py \
        --prompts docs/manwha/panels/chapter_01_prompts.json \
        --out     docs/manwha/panels/ch01 \
        --quality medium

The script is idempotent: existing panel PNGs are skipped unless --force
is passed. Use --only to regenerate a subset (e.g. --only 14,27,30).
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

API_URL = "https://api.openai.com/v1/images/generations"
MODEL = "gpt-image-1"

LOCK_TOKENS = {
    "JOON-WOO_THRONE_ACTIVE_LOCK": "joon_woo_throne_active",
    "JOON-WOO_LOCK": "joon_woo",
    "MIN_AH_LOCK": "min_ah",
    "RYU_LOCK": "ryu",
    "TAE_WOO_LOCK": "tae_woo",
    "JOON_HO_LOCK": "joon_ho",
    "HERALD_LOCK": "herald",
}


def expand_prompt(raw: str, locks: dict[str, str], style_anchor: str) -> str:
    out = raw
    for token, key in LOCK_TOKENS.items():
        if token in out and key in locks:
            out = out.replace(token, locks[key])
    return f"{out}\n\nStyle: {style_anchor}"


def call_api(api_key: str, prompt: str, size: str, quality: str) -> bytes:
    body = json.dumps(
        {
            "model": MODEL,
            "prompt": prompt,
            "size": size,
            "quality": quality,
            "n": 1,
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        API_URL,
        data=body,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=180) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    b64 = payload["data"][0]["b64_json"]
    return base64.b64decode(b64)


def parse_only(s: str | None) -> set[str] | None:
    if not s:
        return None
    return {p.strip() for p in re.split(r"[,\s]+", s) if p.strip()}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "--prompts",
        default="docs/manwha/panels/chapter_01_prompts.json",
        help="Path to the chapter prompts JSON.",
    )
    ap.add_argument(
        "--out",
        default="docs/manwha/panels/ch01",
        help="Output directory for PNGs.",
    )
    ap.add_argument(
        "--quality",
        default=None,
        choices=["low", "medium", "high", "auto"],
        help="Image quality (overrides JSON default_quality).",
    )
    ap.add_argument(
        "--size",
        default=None,
        help="Override panel size (e.g. 1024x1536). Otherwise uses per-panel.",
    )
    ap.add_argument(
        "--only",
        default=None,
        help="Comma-separated panel IDs to (re)generate (e.g. 01,14,30).",
    )
    ap.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Stop after generating N panels (useful for previews).",
    )
    ap.add_argument(
        "--force",
        action="store_true",
        help="Regenerate panels even if the PNG already exists.",
    )
    ap.add_argument(
        "--sleep",
        type=float,
        default=1.0,
        help="Seconds to sleep between API calls.",
    )
    ap.add_argument(
        "--dry-run",
        action="store_true",
        help="Print the fully-expanded prompts and exit without calling the API.",
    )
    args = ap.parse_args()

    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key and not args.dry_run:
        print(
            "ERROR: OPENAI_API_KEY is not set. Add it to your Cortex env vars "
            "(Settings -> Environment variables) and restart the session, "
            "or `export OPENAI_API_KEY=sk-...` before running.",
            file=sys.stderr,
        )
        return 2

    prompts_path = Path(args.prompts)
    if not prompts_path.exists():
        print(f"ERROR: prompts file not found: {prompts_path}", file=sys.stderr)
        return 2

    spec = json.loads(prompts_path.read_text())
    locks: dict[str, str] = spec.get("character_locks", {})
    style_anchor: str = spec.get("style_anchor", "")
    default_quality: str = args.quality or spec.get("default_quality", "medium")
    default_size: str = args.size or spec.get("default_size", "1024x1536")
    panels = spec.get("panels", [])

    only = parse_only(args.only)
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    generated = 0
    skipped = 0
    failed: list[str] = []

    for i, panel in enumerate(panels, start=1):
        pid = panel["id"]
        if only is not None and pid not in only:
            continue
        size = args.size or panel.get("size", default_size)
        out_path = out_dir / f"{pid}.png"
        if out_path.exists() and not args.force:
            skipped += 1
            print(f"[skip] {pid} -> {out_path} (exists)")
            continue
        prompt = expand_prompt(panel["prompt"], locks, style_anchor)
        caption = panel.get("caption", "")
        if args.dry_run:
            print(f"\n[dry ] {pid} ({size}, {default_quality}) — {caption}")
            print(prompt)
            generated += 1
            if args.limit is not None and generated >= args.limit:
                break
            continue
        print(f"[gen ] {pid} ({size}, {default_quality}) — {caption}")
        try:
            png = call_api(api_key, prompt, size, default_quality)
            out_path.write_bytes(png)
            generated += 1
            print(f"       wrote {out_path} ({len(png) // 1024} KB)")
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", errors="replace")
            print(f"  HTTP {e.code} on {pid}: {body}", file=sys.stderr)
            failed.append(pid)
        except Exception as e:
            print(f"  ERROR on {pid}: {e}", file=sys.stderr)
            failed.append(pid)

        if args.limit is not None and generated >= args.limit:
            print(f"[stop] reached --limit {args.limit}")
            break

        if args.sleep > 0 and i < len(panels):
            time.sleep(args.sleep)

    print(
        f"\nDone. generated={generated} skipped={skipped} failed={len(failed)}"
        + (f" ({','.join(failed)})" if failed else "")
    )
    return 0 if not failed else 1


if __name__ == "__main__":
    raise SystemExit(main())
