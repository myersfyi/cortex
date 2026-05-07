# OneFitness

iOS app (SwiftUI, iOS 17+) for healthy, active gym-goers. Scans food barcodes for a "healthy or not" verdict, tracks Apple Fitness activity via HealthKit, runs daily streaks, finds local gyms, and lets the user chat with an animal-buddy AI for fitness advice.

## Folder Map

```
cortex/
├── CLAUDE.md                  (you are here -- AI reads this first every session)
├── docs/
│   ├── PRD.md                 (product spec: features, priorities, what's done vs planned)
│   ├── APP_ARCHITECTURE.md    (file map: every file and what it does)
│   ├── DECISION_LOG.md        (why things are the way they are)
│   └── INDEX.md               (quick reference to all docs)
├── OneFitness/                (Swift sources)
│   ├── OneFitnessApp.swift    (app entry)
│   ├── AppState.swift         (root observable state, services container)
│   ├── Info.plist             (camera/HealthKit/location strings, Anthropic key slot)
│   ├── Models/                (data models)
│   ├── Views/                 (screens grouped by feature)
│   ├── Services/              (HealthKit, OpenFoodFacts, Claude API, MapKit, streaks)
│   └── Utils/                 (small helpers)
├── tests/                     (XCTest)
└── project.yml                (XcodeGen spec — run `xcodegen generate` to produce OneFitness.xcodeproj)
```

## Task Routing

| If you are asked to... | Read these first | Skip these |
|------------------------|------------------|------------|
| Plan what to build next | `docs/PRD.md` | Source code |
| Fix a bug in scanner | `OneFitness/Views/Scanner/`, `OneFitness/Services/OpenFoodFactsService.swift`, `OneFitness/Services/HealthScorer.swift` | Other features |
| Fix a bug in activity | `OneFitness/Views/Activity/`, `OneFitness/Services/HealthKitService.swift` | Other features |
| Fix a bug in streaks | `OneFitness/Models/Streak.swift`, `OneFitness/Services/StreakStore.swift`, `OneFitness/Views/Streaks/` | Other features |
| Fix a bug in gyms | `OneFitness/Views/Gyms/`, `OneFitness/Services/GymFinderService.swift` | Other features |
| Fix a bug in buddy chat | `OneFitness/Views/Buddy/`, `OneFitness/Services/BuddyChatService.swift`, `OneFitness/Models/Buddy.swift` | Other features |
| Add a new feature | `docs/PRD.md`, `docs/APP_ARCHITECTURE.md`, `docs/DECISION_LOG.md` | Generated files |
| Tweak permissions / Info.plist | `OneFitness/Info.plist`, `project.yml` | Source code |

## Do NOT Load

| File | Lines | Why to skip |
|------|-------|-------------|
| `OneFitness.xcodeproj/**` | generated | Built by XcodeGen — don't hand-edit |
| `DerivedData/**`, `build/**` | generated | Build output |

## Session Rituals

### When the user says "setup"
- Read `SETUP.md` and follow the onboarding instructions there.

### When a session starts
- Read this file and `docs/PRD.md`.
- If the user asks "what should I work on next?", suggest the highest-priority unbuilt feature from the PRD.
- If picking up from a previous session, check the last entry in `docs/DECISION_LOG.md` for context.

### When the user says "wrap up" or "done for today"
- Update `docs/APP_ARCHITECTURE.md` if any files were created, renamed, or deleted.
- Add entries to `docs/DECISION_LOG.md` for any decisions made this session.
- Update feature statuses in `docs/PRD.md` (building → done, or add new planned features).
- Suggest committing any uncommitted changes.

### When the user says "sync my docs" or "update everything"
- Rescan the entire codebase and update all docs to reflect the current state.

## Auto-Maintain Rules

After completing any task, automatically:
- Created/renamed files → update `docs/APP_ARCHITECTURE.md`.
- Architectural/product decision → add to `docs/DECISION_LOG.md`.
- Feature complete → mark "done" in `docs/PRD.md`.
- Behavior changed → suggest tests.

## Conventions

### Project rules
- **Check decisions first**: Read `docs/DECISION_LOG.md` before changing core behavior.
- **PRD is source of truth**: If a feature isn't in `docs/PRD.md`, discuss it before building.
- **Propose before building** for structural changes; small fixes proceed directly.

### Swift / SwiftUI
- Target iOS 17+. SwiftUI for all UI.
- One root `AppState: ObservableObject` (`@MainActor`) holds long-lived services and is injected via `.environmentObject`. Per-screen ephemeral state stays in `@State` / `@StateObject`.
- Stateless services are `struct`s; services that publish changes to the UI are `final class` `@MainActor`.
- Networking via `URLSession`'s async API. No third-party dependencies in v1.
- Errors surface as a short user-visible string + Console log. Never crash on bad network input.

### Secrets
- `ANTHROPIC_API_KEY` is read from `Info.plist` at runtime; the committed plist has an empty value. Supply it via an xcconfig or local override before chat works. Never commit a real key.
- Open Food Facts requires no key.

### Testing
- Tests live in `tests/`. Pure logic (`HealthScorer`, `StreakStore`) is the priority for unit tests.

### Git workflow
- All work for this branch lands on `claude/onefitness-app-D6l71`.
- Commit after each completed feature with a descriptive message.
