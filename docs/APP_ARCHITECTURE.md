# App Architecture

All source lives in `OneFitness/`, plus tests in `tests/`.

```
OneFitness/
├── OneFitnessApp.swift  (app entry, injects AppState)
├── AppState.swift       (root @MainActor ObservableObject)
├── Info.plist           (privacy strings + Anthropic key slot)
├── Models/      (5 files — data models)
├── Views/       (10 files — screens grouped by feature)
├── Services/    (6 files — networking, HealthKit, persistence)
└── Utils/       (helpers; currently empty)
```

## Entry Points

| File | Lines | Role |
|------|-------|------|
| `OneFitnessApp.swift` | ~20 | `@main` SwiftUI App. Creates `AppState` and presents `RootTabView`. |
| `AppState.swift` | ~30 | `@MainActor` ObservableObject. Holds long-lived services (HealthKit, streaks) and the currently-selected buddy. Bootstrapped on first appear. |

## Models/

| File | Lines | Role |
|------|-------|------|
| `Buddy.swift` | ~50 | `Buddy` enum (fox, bunny, hedgehog, shark, cheetah, lion). Each case carries an emoji, personality blurb, and `systemPrompt` used by `BuddyChatService`. |
| `BuddyMessage.swift` | ~10 | `BuddyMessage { role, text }` for chat history. |
| `FoodScan.swift` | ~40 | `FoodScan` (per-scan record) + `HealthScore` enum (`healthy`/`okay`/`unhealthy`). |
| `Streak.swift` | ~50 | `StreakKind` enum (six kinds) + `Streak` struct (current/best/lastCheckedIn). |
| `Gym.swift` | ~20 | `Gym` value type with name, address, phone, coordinate. |

## Views/

| File | Lines | Role |
|------|-------|------|
| `RootTabView.swift` | ~30 | Five-tab `TabView`: Scan, Activity, Streaks, Gyms, Buddy. |
| `Scanner/ScannerView.swift` | ~70 | Live barcode camera + manual barcode entry. Triggers Open Food Facts lookup, increments Daily Scan + Healthy Pick streaks. |
| `Scanner/BarcodeScannerView.swift` | ~60 | `UIViewControllerRepresentable` wrapping `AVCaptureSession` for barcode capture. |
| `Scanner/ScanResultView.swift` | ~50 | Shows verdict emoji, name/brand, calorie + macro stats. |
| `Activity/ActivityView.swift` | ~60 | Shows steps, active calories, exercise minutes from HealthKit. Pull-to-refresh; permission prompt when not authorized. |
| `Streaks/StreaksView.swift` | ~30 | Lists all six streaks with current and best. |
| `Gyms/GymFinderView.swift` | ~50 | Search by ZIP/city/address; lists results with name + address + phone. |
| `Buddy/BuddyChatView.swift` | ~90 | Chat interface for the selected buddy. Toolbar menu switches buddies. Increments Buddy Talk streak on send. |

## Services/

| File | Lines | Role |
|------|-------|------|
| `OpenFoodFactsService.swift` | ~70 | Async barcode → product lookup against `world.openfoodfacts.org`. Maps response to `FoodScan` via `HealthScorer`. |
| `HealthScorer.swift` | ~25 | Pure function: sugar/sodium/fiber/sat-fat → `HealthScore`. Easy unit-test target. |
| `HealthKitService.swift` | ~60 | `@MainActor` ObservableObject. Requests authorization, queries today's steps / active calories / exercise minutes via `HKStatisticsQuery`. |
| `BuddyChatService.swift` | ~50 | Sends messages to the Anthropic Messages API (`claude-haiku-4-5-20251001`). Reads `ANTHROPIC_API_KEY` from `Info.plist` or env. |
| `GymFinderService.swift` | ~30 | `CLGeocoder` to resolve query → coordinate, then `MKLocalSearch` for "gym fitness" within ~10km. |
| `StreakStore.swift` | ~50 | ObservableObject. Loads/saves streaks JSON to Application Support. `checkIn(kind:)` increments today (no-op if already checked in today, resets to 1 if a day was missed). |

## Utils/

(empty — add helpers here as needed)

## Data Flow

```
Camera (AVCaptureSession)
    └─► BarcodeScannerView ─► ScannerView
                                   │
                                   ▼
                          OpenFoodFactsService ──► HealthScorer ──► FoodScan
                                                                       │
                                                                       ▼
                                                       ScanResultView (verdict + macros)
                                                                       │
                                                                       ▼
                                                               StreakStore.checkIn(.dailyScan / .healthyChoice)

HealthKit ──► HealthKitService ──► ActivityView

User text ──► BuddyChatView ──► BuddyChatService ──► Anthropic API ──► reply ──► BuddyChatView

Address ──► GymFinderService (CLGeocoder ─► MKLocalSearch) ──► [Gym] ──► GymFinderView

Local storage:
  Application Support/streaks.json   (StreakStore — small JSON, rewritten on each check-in)
  Info.plist                         (read-only: ANTHROPIC_API_KEY slot, privacy strings)
```
