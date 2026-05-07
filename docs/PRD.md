# Product Requirements

## Vision

OneFitness is an iOS app for healthy, active gym-goers. It packs the small daily moments of a fitness lifestyle — picking better food, training, finding a gym, staying motivated — into a single app with a soft, character-driven personality. A choice of cute animal "buddies" gives the app warmth and turns generic fitness advice into a conversation, while streaks and Apple Fitness integration keep day-to-day momentum.

## Features

| Feature | Description | Status | Priority |
|---------|------------|--------|----------|
| Healthy-or-not food scanner | Scan a barcode (or type one in), look up the product on Open Food Facts, score it via a sugar/sodium/fiber/fat rule, and show calories + macros. | building | must-have |
| Activity tracker (Apple Fitness) | Read steps, active calories, and exercise minutes from HealthKit and display today's totals. Pull-to-refresh. | building | must-have |
| Streaks | Six trackable streaks (Daily Scan, Healthy Pick, Workout, Gym Visit, Buddy Talk, 10k Steps). Persisted on disk. | building | must-have |
| Find a Gym | Enter a ZIP/city/address; we geocode it and run an MKLocalSearch for "gym fitness" within ~10km. | building | must-have |
| Buddy chat (animal coach) | Pick one of six animal buddies (fox, bunny, hedgehog, shark, cheetah, lion). Each has a distinct personality. Powered by the Claude API (Haiku 4.5). | building | must-have |
| Profile / settings | Display current buddy, lifetime stats, manual streak check-in. | planned | nice-to-have |
| Photo-based meal recognition | Use a vision model to identify a plate of food when no barcode is available. | planned | nice-to-have |
| Friends + leaderboards | Social streak comparison, weekly leaderboards. | planned | future |
| Achievement badges | Unlocks for streak milestones (7, 30, 100 days). | planned | nice-to-have |
| Workout plans | Buddy generates a personalized weekly plan; check workouts off to feed the workout streak. | planned | nice-to-have |
| Auto gym check-in | Detect arrival at a saved gym via geofencing; auto-credit the gym streak. | planned | future |
| Water + macro logging | Quick taps to log water and macros from scans. | planned | future |
| Sleep & recovery panel | Pull HealthKit sleep + HRV; buddy adapts tone on poor-recovery days. | planned | future |
| Recipe suggestions | Based on the last few healthy scans, buddy suggests a recipe. | planned | future |
| Apple Watch companion | Quick streak glance + start workout. | planned | future |
| Onboarding flow | Buddy picker as first launch experience, HealthKit permission walkthrough. | planned | nice-to-have |

## User Flows

### Primary flow — daily check-in
User opens app → sees Activity tab with today's steps/calories/minutes from Apple Fitness → taps Scan, scans a snack barcode → sees "Healthy ✅ — 180 kcal, 4g sugar" → Streaks tab now shows "Daily Scan 🔥 1" → opens Buddy → fox asks "How'd training go today?" → user replies → fox responds in character.

### Secondary flow — find a gym while traveling
User opens Gyms → enters a ZIP or city → sees a list of nearby gyms with name, address, phone.

### Secondary flow — switch buddy
User taps the buddy emoji in the Buddy tab toolbar → picks a different animal → chat resets with the new buddy's personality.

## Technical Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Platform | iOS 17+ | User asked for Apple Fitness integration; iOS-only keeps HealthKit native. |
| Framework | SwiftUI | Modern, declarative, best AI codegen support, less boilerplate. |
| Activity data | HealthKit | Native source for Apple Fitness data. |
| Food database | Open Food Facts API | Free, no key, comprehensive packaged-food coverage. |
| Buddy AI | Anthropic Claude API (`claude-haiku-4-5-20251001`) | Fast, low-cost chat with strong character/persona adherence. |
| Gym search | `CLGeocoder` + `MKLocalSearch` | Bundled with iOS, no API key required. |
| Local storage | `FileManager` JSON in Application Support | Streaks data is tiny; no need for SwiftData/Core Data yet. |
| Project generator | XcodeGen (`project.yml`) | Keeps the repo readable and avoids committing a generated `.xcodeproj`. |
| Monetization | TBD | Out of scope for v1; deferred until after MVP. |

## Out of Scope (v1)

- Android / web port.
- User accounts and cloud sync (data is local only).
- In-app purchases or subscriptions.
- Admin dashboard.
- Apple Watch app.
- Push notifications.

## Milestones

### v1.0 (MVP) — vertical slice
- [x] Scaffold project, docs, navigation
- [ ] Food scanner (barcode + manual entry → Open Food Facts → health score)
- [ ] Activity (HealthKit today totals)
- [ ] Streaks (six kinds, on-disk persistence)
- [ ] Gym finder (geocode + local search)
- [ ] Buddy chat (six animals, Claude API)

### v1.1
- [ ] Onboarding flow (buddy picker as first launch)
- [ ] Profile / settings tab
- [ ] Achievement badges for streak milestones

### v1.2+
- [ ] Photo-based meal recognition
- [ ] Workout plans authored by buddy
- [ ] Auto gym check-in via geofence
- [ ] Recipe suggestions
