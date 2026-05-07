import SwiftUI

struct ActivityView: View {
    @EnvironmentObject var appState: AppState

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    if !appState.healthKit.authorized {
                        connectPrompt
                    } else {
                        MetricCard(label: "Steps",
                                   value: "\(appState.healthKit.steps)",
                                   icon: "figure.walk")
                        MetricCard(label: "Active calories",
                                   value: "\(appState.healthKit.activeKcal) kcal",
                                   icon: "flame.fill")
                        MetricCard(label: "Exercise minutes",
                                   value: "\(appState.healthKit.exerciseMinutes) min",
                                   icon: "stopwatch")
                    }
                }
                .padding()
            }
            .navigationTitle("Activity")
            .refreshable {
                await appState.healthKit.refreshToday()
                appState.creditStepStreakIfDeserved()
            }
        }
    }

    private var connectPrompt: some View {
        VStack(spacing: 8) {
            Image(systemName: "heart.text.square")
                .font(.system(size: 44))
            Text("Connect Apple Fitness").font(.headline)
            Text("OneFitness reads your steps, active calories, and exercise minutes from Apple Health.")
                .multilineTextAlignment(.center)
                .foregroundStyle(.secondary)
            Button("Connect") {
                Task { await appState.healthKit.requestAuthorization() }
            }
            .buttonStyle(.borderedProminent)
        }
        .padding()
    }
}

private struct MetricCard: View {
    let label: String
    let value: String
    let icon: String

    var body: some View {
        HStack {
            Image(systemName: icon)
                .font(.title)
                .frame(width: 44)
            VStack(alignment: .leading, spacing: 2) {
                Text(label).foregroundStyle(.secondary).font(.subheadline)
                Text(value).font(.title2.bold())
            }
            Spacer()
        }
        .padding()
        .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 14))
    }
}
