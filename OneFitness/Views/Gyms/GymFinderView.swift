import SwiftUI

struct GymFinderView: View {
    @State private var query = ""
    @State private var gyms: [Gym] = []
    @State private var loading = false
    @State private var errorMessage: String?

    var body: some View {
        NavigationStack {
            VStack(spacing: 12) {
                HStack {
                    TextField("ZIP, city, or address…", text: $query)
                        .textFieldStyle(.roundedBorder)
                        .submitLabel(.search)
                        .onSubmit { Task { await search() } }
                    Button("Find") { Task { await search() } }
                        .disabled(query.isEmpty || loading)
                }
                .padding(.horizontal)

                if loading { ProgressView() }
                if let errorMessage {
                    Text(errorMessage)
                        .foregroundStyle(.red)
                        .font(.callout)
                }

                List(gyms) { gym in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(gym.name).font(.headline)
                        if !gym.address.isEmpty {
                            Text(gym.address)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                        if let phone = gym.phone {
                            Text(phone)
                                .font(.caption)
                                .foregroundStyle(.blue)
                        }
                    }
                }
                .listStyle(.plain)
            }
            .navigationTitle("Find a Gym")
        }
    }

    private func search() async {
        loading = true
        errorMessage = nil
        do {
            gyms = try await GymFinderService().search(near: query)
            if gyms.isEmpty { errorMessage = "No gyms found near that location." }
        } catch {
            errorMessage = "Couldn't search there."
        }
        loading = false
    }
}
