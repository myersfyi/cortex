# The Hollow Throne — Manwha

Korean dark-fantasy manwha in the tonal space of *Jujutsu Kaisen* and
*Solo Leveling*. Modern Seoul, a buried throne, a janitor's son who sits in
the seat no one was supposed to sit in.

## Files in this folder

| File | What it is |
|------|------------|
| `HOLLOW_THRONE_BIBLE.md` | World, magic system, factions, 5-volume arc. |
| `CHARACTERS.md` | Character sheets with locked visual descriptions reused in every panel prompt. |
| `CHAPTER_01_SCRIPT.md` | Full Chapter 1 script — 30 panels with dialogue, captions, and SFX. |
| `panels/chapter_01_prompts.json` | Machine-readable panel prompts for the image generator. |
| `panels/ch01/*.png` | Generated panel PNGs (created when you run the script). |

## Generating panels with OpenAI (gpt-image-1)

The image model behind "ChatGPT image generator 2" is `gpt-image-1`.
A helper script at `scripts/generate_panels.py` reads
`chapter_01_prompts.json`, expands the character locks into each prompt,
and calls the API.

### 1. Set your API key

Add `OPENAI_API_KEY` to your Cortex environment variables, or for a quick
local test:

```bash
export OPENAI_API_KEY=sk-...
```

### 2. Generate everything

```bash
python3 scripts/generate_panels.py
```

PNGs land in `docs/manwha/panels/ch01/01.png` ... `30.png`.

### Common options

```bash
# Preview the first three panels at low quality (cheap)
python3 scripts/generate_panels.py --quality low --limit 3

# Regenerate only the cliffhanger and the System window
python3 scripts/generate_panels.py --only 29,30 --force --quality high

# Re-render every panel as a square (e.g. for social previews)
python3 scripts/generate_panels.py --size 1024x1024 --force
```

| Flag | Purpose |
|------|---------|
| `--prompts PATH` | Use a different chapter's JSON. |
| `--out DIR` | Where PNGs are written. |
| `--quality low\|medium\|high\|auto` | Trades cost for fidelity. |
| `--size 1024x1024\|1024x1536\|1536x1024` | Override aspect ratio. |
| `--only IDS` | Comma-separated panel IDs to (re)generate. |
| `--limit N` | Stop after N new panels. |
| `--force` | Overwrite existing PNGs. |
| `--sleep SECONDS` | Delay between API calls (default 1.0). |
| `--dry-run` | Print fully-expanded prompts, do not call the API. |

Tip: run `python3 scripts/generate_panels.py --dry-run --only 01,30` first
to inspect what the model will actually receive before spending any credit.

### Cost notes

`gpt-image-1` is billed per image and varies by quality and size. As a
rough planning anchor at the time of writing: `low` ≈ a few cents,
`medium` ≈ ~$0.04, `high` ≈ ~$0.17 per panel. Always check the current
OpenAI pricing page before a full chapter run. Chapter 1 has 30 panels.

## Character-lock tokens

Panel prompts use uppercase tokens like `JOON-WOO_LOCK`, `MIN_AH_LOCK`,
`RYU_LOCK`, `HERALD_LOCK`. The script substitutes each token with the
detailed character description from `character_locks` in the JSON before
sending the prompt. To tweak a character's look globally — e.g. change
Min-ah's hair tip color — edit the `character_locks` entry once and
re-run the script with `--force`.

## Iterating

If a panel doesn't land:

1. Open `chapter_01_prompts.json` and edit that panel's `prompt`.
   Keep the character-lock tokens.
2. Run `python3 scripts/generate_panels.py --only <id> --force`.
3. If the same issue keeps recurring across panels (e.g. Joon-woo's
   pendant going missing), strengthen the `character_locks.joon_woo`
   description instead of editing every panel.

## Caveats with diffusion-style image generation

- **Character identity drifts** between generations. The lock blocks help,
  but expect small variations in face shape and proportions panel to panel.
  For broadcast-grade consistency you'd train a LoRA on a reference set or
  use a model with character-reference inputs.
- The model will sometimes ignore parts of a prompt under load. Re-running
  with `--force` usually resolves it.
- The model occasionally renders unwanted text. The style anchor asks for
  no text/watermarks; if it sneaks in, regenerate.

## Next chapters

When you're ready for Chapter 2, copy `chapter_01_prompts.json` to
`chapter_02_prompts.json`, rewrite the `panels` array, and run:

```bash
python3 scripts/generate_panels.py \
    --prompts docs/manwha/panels/chapter_02_prompts.json \
    --out     docs/manwha/panels/ch02
```
