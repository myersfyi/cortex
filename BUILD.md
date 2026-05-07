# Building OneFitness

OneFitness is a SwiftUI iOS 17+ app. The repo ships Swift sources and a `project.yml`; you generate an Xcode project on a Mac.

## One-time setup

1. Install [XcodeGen](https://github.com/yonaskolb/XcodeGen): `brew install xcodegen`.
2. From the repo root: `xcodegen generate`. This produces `OneFitness.xcodeproj` (gitignored).
3. Open `OneFitness.xcodeproj` in Xcode.
4. In **Signing & Capabilities** for the `OneFitness` target, set your team and confirm the **HealthKit** capability is on (XcodeGen wires this from `project.yml`).

## Provide your Anthropic API key

The buddy chat reads `ANTHROPIC_API_KEY` from `Info.plist` at runtime. The committed `Info.plist` ships an empty value. Two safe options:

**Option A — local-only Info.plist override (quickest)**: in Xcode, set the value of `ANTHROPIC_API_KEY` directly in `Info.plist`. Do **not** commit that change.

**Option B — xcconfig (recommended)**: create `OneFitness/Secrets.xcconfig` (already gitignored):

```
ANTHROPIC_API_KEY = sk-ant-...
```

Reference it from your build configuration in Xcode (`Project ▸ Info ▸ Configurations`) and add `$(ANTHROPIC_API_KEY)` as the value of `ANTHROPIC_API_KEY` in `Info.plist`.

## Run

- Pick an iPhone simulator (iOS 17+) and ⌘R.
- Barcode scanning needs a real device (the simulator camera doesn't decode barcodes). Manual barcode entry works in the simulator; try `737628064502` (Thai instant noodles) or `3017624010701` (Nutella).
- HealthKit also requires a real device for live data; the simulator can fake it via the **Health** app.

## Tests

⌘U in Xcode runs the unit tests in `tests/`:
- `HealthScorerTests` — the healthy/okay/unhealthy rule
- `StreakStoreTests` — streak increment / reset / idempotency
- `BuddyTests` — buddy persona prompts

These are pure-logic tests; no simulator state required.
