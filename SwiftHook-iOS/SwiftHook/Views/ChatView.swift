import SwiftUI

struct ChatView: View {
    @EnvironmentObject var viewModel: AppViewModel
    let match: Match
    
    @State private var messages: [Message] = []
    @State private var newMessageText = ""
    @State private var isTyping = false
    
    var body: some View {
        VStack {
            ScrollView {
                LazyVStack(spacing: 10) {
                    ForEach(messages) { message in
                        MessageBubble(
                            message: message,
                            isFromCurrentUser: message.senderProfileId == viewModel.currentProfile?.id
                        )
                    }
                }
                .padding()
            }
            .onAppear {
                loadChatHistory()
            }
            
            // Typing indicator
            if isTyping {
                HStack {
                    Text("\(match.peer.firstName) is typing...")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    Spacer()
                }
                .padding(.horizontal)
            }
            
            // Message input
            HStack {
                TextField("Type a message...", text: $newMessageText)
                    .textFieldStyle(RoundedBorderTextFieldStyle())
                    .onChange(of: newMessageText) { _, newValue in
                        // Send typing indicator
                        let isCurrentlyTyping = !newValue.isEmpty
                        if isCurrentlyTyping != isTyping {
                            viewModel.sendTypingIndicator(matchId: match.matchId, isTyping: isCurrentlyTyping)
                        }
                    }
                
                Button("Send") {
                    sendMessage()
                }
                .disabled(newMessageText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            }
            .padding()
        }
        .navigationTitle(match.peer.firstName)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .navigationBarTrailing) {
                Button("Block") {
                    viewModel.blockProfile(match.peer.id)
                }
                .foregroundColor(.red)
            }
        }
    }
    
    private func loadChatHistory() {
        // This would load chat history from the API
        // For now, we'll use a placeholder implementation
    }
    
    private func sendMessage() {
        let messageText = newMessageText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !messageText.isEmpty else { return }
        
        // Send message via API
        guard let location = viewModel.location else { return }
        
        let parameters: [String: Any] = [
            "matchId": match.matchId,
            "text": messageText,
            "lat": location.latitude,
            "lng": location.longitude
        ]
        
        // Clear input immediately for better UX
        newMessageText = ""
        
        // Send API request (implementation would be in viewModel)
        // viewModel.sendMessage(parameters) { success in ... }
    }
}

struct MessageBubble: View {
    let message: Message
    let isFromCurrentUser: Bool
    
    var body: some View {
        HStack {
            if isFromCurrentUser {
                Spacer()
            }
            
            VStack(alignment: isFromCurrentUser ? .trailing : .leading, spacing: 4) {
                Text(message.text)
                    .padding(12)
                    .background(
                        isFromCurrentUser ? Color.accentColor : Color.gray.opacity(0.2)
                    )
                    .foregroundColor(
                        isFromCurrentUser ? .white : .primary
                    )
                    .cornerRadius(18)
                
                Text(formatDate(message.createdAt))
                    .font(.caption2)
                    .foregroundColor(.secondary)
            }
            
            if !isFromCurrentUser {
                Spacer()
            }
        }
    }
    
    private func formatDate(_ dateString: String) -> String {
        // Format the date string appropriately
        return "now" // Placeholder
    }
}

#Preview {
    ChatView(match: Match(
        matchId: 1,
        peer: Peer(
            id: 1,
            firstName: "Alice",
            selfieUrl: nil,
            city: "New York"
        )
    ))
    .environmentObject(AppViewModel())
}