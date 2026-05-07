import Foundation

enum StreakKind: String, Codable, CaseIterable, Identifiable {
    case dailyScan      = "Daily Scan"
    case healthyChoice  = "Healthy Pick"
    case workout        = "Workout"
    case gymVisit       = "Gym Visit"
    case buddyChat      = "Buddy Talk"
    case stepGoal       = "10k Steps"

    var id: String { rawValue }

    var emoji: String {
        switch self {
        case .dailyScan:     return "📷"
        case .healthyChoice: return "🥗"
        case .workout:       return "💪"
        case .gymVisit:      return "🏋️"
        case .buddyChat:     return "💬"
        case .stepGoal:      return "🚶"
        }
    }

    var blurb: String {
        switch self {
        case .dailyScan:     return "Scan a food item every day."
        case .healthyChoice: return "Make at least one healthy pick a day."
        case .workout:       return "Log a workout each day."
        case .gymVisit:      return "Visit the gym."
        case .buddyChat:     return "Check in with your buddy."
        case .stepGoal:      return "Hit 10,000 steps."
        }
    }
}

struct Streak: Codable, Identifiable, Hashable {
    var id: String { kind.rawValue }
    let kind: StreakKind
    var current: Int
    var best: Int
    var lastCheckedIn: Date?
}
