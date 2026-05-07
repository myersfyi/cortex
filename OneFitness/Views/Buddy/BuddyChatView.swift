import SwiftUI

struct BuddyChatView: View {
    @EnvironmentObject var appState: AppState

    @State private var draft = ""
    @State private var messages: [BuddyMessage] = []
    @State private var sending = false
    @State private var errorMessage: String?

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                buddyHeader

                ScrollViewReader { proxy in
                    ScrollView {
                        VStack(spacing: 8) {
                            if messages.isEmpty { emptyState }
                            ForEach(messages) { msg in
                                MessageBubble(message: msg).id(msg.id)
                            }
                        }
                        .padding()
                    }
                    .onChange(of: messages.count) { _, _ in
                        if let last = messages.last {
                            withAnimation { proxy.scrollTo(last.id, anchor: .bottom) }
                        }
                    }
                }

                if let errorMessage {
                    Text(errorMessage)
                        .foregroundStyle(.red)
                        .font(.caption)
                        .padding(.horizontal)
                }

                HStack {
                    TextField("Ask your buddy…", text: $draft)
                        .textFieldStyle(.roundedBorder)
                        .submitLabel(.send)
                        .onSubmit { Task { await send() } }
                    Button {
                        Task { await send() }
                    } label: {
                        Image(systemName: "paperplane.fill")
                    }
                    .disabled(draft.isEmpty || sending)
                }
                .padding()
            }
            .navigationTitle("Buddy")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Menu {
                        ForEach(Buddy.allCases) { buddy in
                            Button {
                                appState.selectedBuddy = buddy
                                messages = []
                            } label: {
                                Text("\(buddy.emoji)  \(buddy.displayName)")
                            }
                        }
                    } label: {
                        Text(appState.selectedBuddy.emoji).font(.title2)
                    }
                }
            }
        }
    }

    private var buddyHeader: some View {
        HStack(spacing: 12) {
            Text(appState.selectedBuddy.emoji)
                .font(.system(size: 36))
            VStack(alignment: .leading, spacing: 2) {
                Text(appState.selectedBuddy.displayName).font(.headline)
                Text(appState.selectedBuddy.personality)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(2)
            }
            Spacer()
        }
        .padding(.horizontal)
        .padding(.top, 8)
    }

    private var emptyState: some View {
        VStack(spacing: 6) {
            Text("Say hi to \(appState.selectedBuddy.displayName).")
                .font(.headline)
            Text("Ask about today's training, food choices, or how to start.")
                .font(.caption)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
        }
        .padding(.top, 40)
    }

    private func send() async {
        let text = draft.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }
        draft = ""
        let outgoingHistory = messages
        messages.append(BuddyMessage(role: .user, text: text))
        sending = true
        errorMessage = nil
        appState.streaks.checkIn(.buddyChat)

        do {
            let reply = try await BuddyChatService().send(
                buddy: appState.selectedBuddy,
                history: outgoingHistory,
                userText: text
            )
            messages.append(BuddyMessage(role: .assistant, text: reply))
        } catch {
            errorMessage = (error as? LocalizedError)?.errorDescription ?? "Couldn't reach your buddy."
        }
        sending = false
    }
}

private struct MessageBubble: View {
    let message: BuddyMessage

    var body: some View {
        HStack {
            if message.role == .user { Spacer(minLength: 40) }
            Text(message.text)
                .padding(10)
                .background(message.role == .user
                            ? Color.accentColor.opacity(0.85)
                            : Color(.secondarySystemBackground))
                .foregroundStyle(message.role == .user ? .white : .primary)
                .clipShape(RoundedRectangle(cornerRadius: 14))
            if message.role == .assistant { Spacer(minLength: 40) }
        }
    }
}
