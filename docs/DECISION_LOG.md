# Decision Log

Architecture and engineering decisions with rationale. AI reads this before proposing changes to ensure it doesn't contradict prior decisions. AI also adds new entries here automatically after making decisions.

**Format**: Each entry has an ID, date, title, context, decision, and rationale.

---

## DEC-001: iOS only, SwiftUI, iOS 17+

**Date**: 2026-05-06

**Context**: User asked for an Apple Fitness integration as a core feature. That's HealthKit, which is iOS-native. Cross-platform options would either skip Apple Fitness or duplicate work.

**Decision**: iOS only, SwiftUI, deployment target iOS 17.

**Rationale**: HealthKit is the only real source of "Apple Fitness" data. SwiftUI cuts boilerplate vs UIKit and gets us a five-tab app fast. iOS 17 unlocks the modern `HKHealthStore.requestAuthorization(toShare:read:)` async API, `MKLocalSearch.start()` async, and `.refreshable`/`ScrollViewReader` patterns we lean on.

---

## DEC-002: Build an MVP vertical slice, not a full feature

**Date**: 2026-05-06

**Context**: Six features in the original ask, each potentially deep. Risk of spending all time on one feature and never seeing the app work end-to-end.

**Decision**: Ship a thin vertical slice of all six features first; deepen later.

**Rationale**: A working slice surfaces integration issues (HealthKit permissions, camera permissions, API key wiring) early. PRD lists deeper follow-ups (photo recognition, workout plans, geofencing) under v1.1+.

---

## DEC-003: Open Food Facts for the food scanner

**Date**: 2026-05-06

**Context**: Need a barcode → nutrition data source.

**Decision**: Use Open Food Facts (`world.openfoodfacts.org/api/v2/product/<barcode>.json`). No API key. Barcode-only for v1; photo recognition deferred.

**Rationale**: Free, no auth, broad packaged-food coverage. Trade-off: coverage is weaker for restaurant/whole foods, which is fine for v1 (we explicitly target packaged products). Photo recognition adds per-scan vision-model cost and accuracy risk for packaged goods; defer.

---

## DEC-004: Healthy/okay/unhealthy verdict from a simple rule, not Nutri-Score

**Date**: 2026-05-06

**Context**: Open Food Facts ships its own `nutriscore_grade`, but it isn't always present and the rule is opaque to users.

**Decision**: Compute our own three-tier score in `HealthScorer` from sugar, sodium, saturated fat (penalties) and fiber (bonus), per serving.

**Rationale**: Simple, unit-testable, easy to tune. We can switch to or blend in Nutri-Score later without changing the surface API (`HealthScore`).

---

## DEC-005: Anthropic Claude (Haiku 4.5) for buddy chat

**Date**: 2026-05-06

**Context**: Buddies need real conversational ability with consistent personalities. Decision-tree responses felt stiff.

**Decision**: Use the Anthropic Messages API with model `claude-haiku-4-5-20251001`. Each buddy supplies a `systemPrompt`; chat history is passed as `messages`. Key is read from `Info.plist` at runtime.

**Rationale**: Haiku 4.5 is the fastest current Claude model and cheapest for short-turn chat. The system-prompt-per-character pattern keeps personalities crisp without fine-tuning. Storing the key in `Info.plist` (left empty in the committed plist; user supplies via xcconfig) keeps real keys out of git while letting the bundle look it up cheaply.

---

## DEC-006: MapKit for gym search, no third-party

**Date**: 2026-05-06

**Context**: Need to map a user-entered ZIP/city to nearby gyms.

**Decision**: `CLGeocoder` to resolve the query, then `MKLocalSearch` with the natural-language query "gym fitness" inside a ~10 km region.

**Rationale**: Bundled, free, no key management. Trade-off: results are Apple's, which can be sparse outside the US/EU. Acceptable for v1; can layer in a Yelp/Google Places fallback later if needed.

---

## DEC-007: Local JSON for streaks; no SwiftData yet

**Date**: 2026-05-06

**Context**: Need to persist six streak counters across launches.

**Decision**: Encode `[Streak]` as JSON to `Application Support/streaks.json` via `FileManager`.

**Rationale**: Tiny, structured data; SwiftData/Core Data is overkill for six rows. Easy to migrate later if we add per-day history.

---

## DEC-008: XcodeGen for project file

**Date**: 2026-05-06

**Context**: Hand-editing `project.pbxproj` is fragile, but we want the repo to be useful immediately on a Mac.

**Decision**: Commit a `project.yml` and tell users to run `xcodegen generate` to produce `OneFitness.xcodeproj`. The xcodeproj is gitignored.

**Rationale**: Source-of-truth in YAML, stable diffs, no merge conflicts on `pbxproj`.
