import SwiftUI

struct MatchesView: View {
    @EnvironmentObject var viewModel: AppViewModel
    
    var body: some View {
        NavigationView {
            List(viewModel.matches) { match in
                NavigationLink(destination: ChatView(match: match)) {
                    MatchRowView(match: match)
                }
            }
            .navigationTitle("Matches")
            .onAppear {
                viewModel.loadMatches()
            }
            .refreshable {
                viewModel.loadMatches()
            }
            .overlay {
                if viewModel.matches.isEmpty {
                    emptyStateView
                }
            }
        }
    }
    
    private var emptyStateView: some View {
        VStack(spacing: 20) {
            Image(systemName: "heart.slash")
                .font(.system(size: 60))
                .foregroundColor(.gray)
            
            Text("No Matches Yet")
                .font(.title2)
                .fontWeight(.semibold)
            
            Text("Keep exploring and liking profiles to find your matches!")
                .font(.body)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal)
        }
    }
}

struct MatchRowView: View {
    let match: Match
    
    var body: some View {
        HStack(spacing: 15) {
            AsyncImage(url: URL(string: "http://localhost:4000\(match.peer.selfieUrl ?? "")")) { image in
                image
                    .resizable()
                    .aspectRatio(contentMode: .fill)
            } placeholder: {
                Circle()
                    .fill(Color.gray.opacity(0.3))
                    .overlay(
                        Image(systemName: "person.fill")
                            .foregroundColor(.gray)
                    )
            }
            .frame(width: 60, height: 60)
            .clipShape(Circle())
            
            VStack(alignment: .leading, spacing: 4) {
                Text(match.peer.firstName)
                    .font(.headline)
                    .fontWeight(.semibold)
                
                Text(match.peer.city)
                    .font(.subheadline)
                    .foregroundColor(.secondary)
                
                Text("Tap to chat")
                    .font(.caption)
                    .foregroundColor(.accentColor)
            }
            
            Spacer()
            
            Image(systemName: "chevron.right")
                .foregroundColor(.gray)
                .font(.caption)
        }
        .padding(.vertical, 5)
    }
}

#Preview {
    MatchesView()
        .environmentObject(AppViewModel())
}