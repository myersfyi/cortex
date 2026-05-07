import Foundation

struct BuddyChatService {
    enum ChatError: Error, LocalizedError {
        case missingKey
        case http(Int, String)
        case malformed

        var errorDescription: String? {
            switch self {
            case .missingKey:        return "Set ANTHROPIC_API_KEY in Info.plist to chat."
            case .http(let c, let m): return "Buddy is offline (\(c)). \(m)"
            case .malformed:         return "Buddy sent something I couldn't read."
            }
        }
    }

    private let model = "claude-haiku-4-5-20251001"
    private let endpoint = URL(string: "https://api.anthropic.com/v1/messages")!

    private var apiKey: String? {
        if let v = Bundle.main.object(forInfoDictionaryKey: "ANTHROPIC_API_KEY") as? String,
           !v.isEmpty { return v }
        return ProcessInfo.processInfo.environment["ANTHROPIC_API_KEY"]
    }

    func send(buddy: Buddy, history: [BuddyMessage], userText: String) async throws -> String {
        guard let key = apiKey, !key.isEmpty else { throw ChatError.missingKey }

        var messages: [[String: String]] = history.map {
            ["role": $0.role.rawValue, "content": $0.text]
        }
        messages.append(["role": "user", "content": userText])

        let body: [String: Any] = [
            "model": model,
            "max_tokens": 400,
            "system": buddy.systemPrompt,
            "messages": messages
        ]

        var req = URLRequest(url: endpoint)
        req.httpMethod = "POST"
        req.setValue(key, forHTTPHeaderField: "x-api-key")
        req.setValue("2023-06-01", forHTTPHeaderField: "anthropic-version")
        req.setValue("application/json", forHTTPHeaderField: "content-type")
        req.httpBody = try JSONSerialization.data(withJSONObject: body)

        let (data, response) = try await URLSession.shared.data(for: req)
        if let http = response as? HTTPURLResponse, !(200..<300).contains(http.statusCode) {
            let detail = String(data: data, encoding: .utf8) ?? ""
            throw ChatError.http(http.statusCode, detail)
        }

        struct Reply: Decodable {
            struct Block: Decodable { let type: String; let text: String? }
            let content: [Block]
        }
        let reply = try JSONDecoder().decode(Reply.self, from: data)
        guard let text = reply.content.first(where: { $0.type == "text" })?.text else {
            throw ChatError.malformed
        }
        return text
    }
}
