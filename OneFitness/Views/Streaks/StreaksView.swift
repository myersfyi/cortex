import SwiftUI

struct StreaksView: View {
    @EnvironmentObject var appState: AppState

    var body: some View {
        NavigationStack {
            List(appState.streaks.streaks) { streak in
                HStack(spacing: 12) {
                    Text(streak.kind.emoji)
                        .font(.system(size: 36))
                    VStack(alignment: .leading, spacing: 2) {
                        Text(streak.kind.rawValue).font(.headline)
                        Text(streak.kind.blurb)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                    VStack(alignment: .trailing, spacing: 2) {
                        Text("🔥 \(streak.current)").font(.title3.bold())
                        Text("Best \(streak.best)")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
                .padding(.vertical, 4)
            }
            .navigationTitle("Streaks")
        }
    }
}
