import SwiftUI

struct ExploreView: View {
    @EnvironmentObject var viewModel: AppViewModel
    @State private var showingFilters = false
    @State private var showingCreateProfile = false
    
    var body: some View {
        NavigationView {
            VStack {
                if !viewModel.hasProfile {
                    exploreOnlyView
                } else {
                    profiledExploreView
                }
            }
            .navigationTitle("Explore")
            .toolbar {
                if viewModel.hasProfile {
                    ToolbarItem(placement: .navigationBarTrailing) {
                        Button("Filters") {
                            showingFilters = true
                        }
                    }
                }
            }
            .onAppear {
                viewModel.explore()
            }
            .sheet(isPresented: $showingFilters) {
                FiltersView()
            }
            .sheet(isPresented: $showingCreateProfile) {
                CreateProfileView()
            }
        }
    }
    
    private var exploreOnlyView: some View {
        VStack(spacing: 30) {
            headerView
            
            if let note = viewModel.exploreNote {
                Text(note)
                    .foregroundColor(.orange)
                    .multilineTextAlignment(.center)
                    .padding()
                    .background(Color.orange.opacity(0.1))
                    .cornerRadius(10)
                    .padding(.horizontal)
            }
            
            exploreCardsView
            
            lockedOverlay
        }
    }
    
    private var profiledExploreView: some View {
        VStack {
            if let note = viewModel.exploreNote {
                Text(note)
                    .foregroundColor(.orange)
                    .multilineTextAlignment(.center)
                    .padding()
                    .background(Color.orange.opacity(0.1))
                    .cornerRadius(10)
                    .padding(.horizontal)
            }
            
            exploreCardsView
        }
    }
    
    private var headerView: some View {
        VStack(spacing: 15) {
            Text("Jump in and Explore.")
                .font(.largeTitle)
                .fontWeight(.bold)
                .multilineTextAlignment(.center)
            
            Text("Browse real people nearby, see their vibes, and get a feel for the community—no profile needed yet.")
                .font(.body)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal)
            
            HStack(spacing: 20) {
                Button("Start Exploring") {
                    viewModel.explore()
                }
                .buttonStyle(.bordered)
                
                Button("Create Free Profile") {
                    showingCreateProfile = true
                }
                .buttonStyle(.borderedProminent)
            }
        }
        .padding()
    }
    
    private var exploreCardsView: some View {
        ScrollView {
            LazyVGrid(columns: [
                GridItem(.flexible()),
                GridItem(.flexible())
            ], spacing: 15) {
                ForEach(viewModel.exploreCards) { card in
                    ExploreCardView(card: card)
                        .onTapGesture {
                            if viewModel.hasProfile {
                                viewModel.likeProfile(card.id)
                            }
                        }
                }
            }
            .padding(.horizontal)
        }
        .refreshable {
            viewModel.explore()
        }
    }
    
    private var lockedOverlay: some View {
        VStack(spacing: 20) {
            Text("Want to connect? Create your profile to unlock likes, messages, and matches.")
                .font(.headline)
                .multilineTextAlignment(.center)
                .padding(.horizontal)
            
            Button("Create Free Profile") {
                showingCreateProfile = true
            }
            .buttonStyle(.borderedProminent)
            .controlSize(.large)
        }
        .padding()
        .background(.ultraThinMaterial)
        .cornerRadius(15)
        .padding(.horizontal)
    }
}

struct ExploreCardView: View {
    let card: ExploreCard
    
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            AsyncImage(url: URL(string: "http://localhost:4000\(card.selfieUrl ?? "")")) { image in
                image
                    .resizable()
                    .aspectRatio(contentMode: .fill)
            } placeholder: {
                Rectangle()
                    .fill(Color.gray.opacity(0.3))
                    .overlay(
                        Image(systemName: "person.fill")
                            .foregroundColor(.gray)
                    )
            }
            .frame(height: 200)
            .clipped()
            .cornerRadius(10)
            
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text(card.firstName)
                        .font(.headline)
                        .fontWeight(.semibold)
                    
                    if card.onlineNow {
                        Circle()
                            .fill(.green)
                            .frame(width: 8, height: 8)
                    }
                }
                
                Text("\(card.city) • \(card.distanceMi) mi away")
                    .font(.caption)
                    .foregroundColor(.secondary)
            }
            .padding(.horizontal, 8)
            .padding(.bottom, 8)
        }
        .background(Color(UIColor.systemBackground))
        .cornerRadius(15)
        .shadow(color: .black.opacity(0.1), radius: 5, x: 0, y: 2)
    }
}

#Preview {
    ExploreView()
        .environmentObject(AppViewModel())
}