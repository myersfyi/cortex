import Foundation

final class StreakStore: ObservableObject {
    @Published private(set) var streaks: [Streak] = StreakKind.allCases.map {
        Streak(kind: $0, current: 0, best: 0, lastCheckedIn: nil)
    }

    private let fileURL: URL = {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return dir.appendingPathComponent("streaks.json")
    }()

    /// Increment today's streak. Idempotent for same day; resets to 1 if a day was missed.
    func checkIn(_ kind: StreakKind, on date: Date = Date(), calendar: Calendar = .current) {
        guard let idx = streaks.firstIndex(where: { $0.kind == kind }) else { return }
        var s = streaks[idx]

        if let last = s.lastCheckedIn {
            if calendar.isDate(last, inSameDayAs: date) { return }
            let yesterday = calendar.date(byAdding: .day, value: -1, to: calendar.startOfDay(for: date))!
            if calendar.isDate(last, inSameDayAs: yesterday) {
                s.current += 1
            } else {
                s.current = 1
            }
        } else {
            s.current = 1
        }

        s.lastCheckedIn = date
        s.best = max(s.best, s.current)
        streaks[idx] = s
        save()
    }

    func loadFromDisk() {
        guard let data = try? Data(contentsOf: fileURL),
              let decoded = try? JSONDecoder().decode([Streak].self, from: data)
        else { return }

        let map = Dictionary(uniqueKeysWithValues: decoded.map { ($0.kind, $0) })
        streaks = StreakKind.allCases.map {
            map[$0] ?? Streak(kind: $0, current: 0, best: 0, lastCheckedIn: nil)
        }
    }

    private func save() {
        let dir = fileURL.deletingLastPathComponent()
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        if let data = try? JSONEncoder().encode(streaks) {
            try? data.write(to: fileURL, options: .atomic)
        }
    }
}
