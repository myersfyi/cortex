import Foundation

struct FoodScan: Identifiable, Codable, Hashable {
    let id: UUID
    let scannedAt: Date
    let barcode: String
    let productName: String
    let brand: String?
    let calories: Int
    let sugarG: Double
    let sodiumMg: Double
    let fiberG: Double
    let proteinG: Double
    let satFatG: Double
    let healthScore: HealthScore
}

enum HealthScore: String, Codable {
    case healthy, okay, unhealthy

    var label: String {
        switch self {
        case .healthy:   return "Healthy"
        case .okay:      return "Okay"
        case .unhealthy: return "Not healthy"
        }
    }

    var emoji: String {
        switch self {
        case .healthy:   return "✅"
        case .okay:      return "🟡"
        case .unhealthy: return "❌"
        }
    }
}
