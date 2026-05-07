import Foundation

struct BuddyMessage: Identifiable, Hashable {
    enum Role: String, Codable { case user, assistant }

    let id = UUID()
    let role: Role
    let text: String
}
