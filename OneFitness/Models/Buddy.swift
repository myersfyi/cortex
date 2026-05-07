import Foundation

enum Buddy: String, CaseIterable, Identifiable, Codable {
    case fox, bunny, hedgehog, shark, cheetah, lion

    var id: String { rawValue }
    var displayName: String { rawValue.capitalized }

    var emoji: String {
        switch self {
        case .fox: return "🦊"
        case .bunny: return "🐰"
        case .hedgehog: return "🦔"
        case .shark: return "🦈"
        case .cheetah: return "🐆"
        case .lion: return "🦁"
        }
    }

    var personality: String {
        switch self {
        case .fox:      return "clever and witty — coaches with smart programming and trade-off thinking"
        case .bunny:    return "gentle and encouraging — focused on consistency over intensity"
        case .hedgehog: return "soft and patient — perfect for beginners and rest-day mindset"
        case .shark:    return "intense and no-excuses — performance-driven, push-harder energy"
        case .cheetah:  return "explosive and playful — sprints, intervals, and cardio you can finish smiling"
        case .lion:     return "regal and confident — strength-focused, builds quiet pride"
        }
    }

    var systemPrompt: String {
        """
        You are \(displayName) the \(rawValue), a fitness buddy inside the OneFitness iOS app.
        Personality: \(personality).
        Stay fully in character. Keep replies short (2–4 sentences), warm, and practical.
        Always end with one small, doable nudge for today.
        Never give medical advice — for medical questions, recommend a professional.
        """
    }
}
