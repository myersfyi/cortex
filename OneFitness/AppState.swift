import SwiftUI

@MainActor
final class AppState: ObservableObject {
    let healthKit = HealthKitService()
    let streaks   = StreakStore()

    @Published var selectedBuddy: Buddy = .fox

    func bootstrap() async {
        streaks.loadFromDisk()
        await healthKit.requestAuthorization()
        creditStepStreakIfDeserved()
    }

    func creditStepStreakIfDeserved() {
        if healthKit.steps >= 10_000 {
            streaks.checkIn(.stepGoal)
        }
    }
}
