import Foundation

enum HealthScorer {
    /// Score a serving by penalising sugar/sodium/saturated fat and rewarding fibre.
    /// Penalty net <= 0 → healthy, 1–2 → okay, 3+ → unhealthy.
    static func score(sugarG: Double, sodiumMg: Double, fiberG: Double, satFatG: Double) -> HealthScore {
        var penalty = 0
        if sugarG    > 15  { penalty += 2 } else if sugarG    > 8   { penalty += 1 }
        if sodiumMg  > 600 { penalty += 2 } else if sodiumMg  > 300 { penalty += 1 }
        if satFatG   > 5   { penalty += 1 }

        var bonus = 0
        if fiberG >= 3 { bonus += 1 }

        let net = penalty - bonus
        if net <= 0 { return .healthy }
        if net <= 2 { return .okay }
        return .unhealthy
    }
}
