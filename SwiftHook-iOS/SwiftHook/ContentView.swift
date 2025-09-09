import SwiftUI

struct ContentView: View {
    @EnvironmentObject var viewModel: AppViewModel
    
    var body: some View {
        NavigationView {
            if viewModel.isAuthenticated {
                if viewModel.hasProfile {
                    MainTabView()
                } else {
                    CreateProfileView()
                }
            } else {
                AuthView()
            }
        }
        .onAppear {
            viewModel.checkAuthStatus()
        }
    }
}

struct MainTabView: View {
    @EnvironmentObject var viewModel: AppViewModel
    
    var body: some View {
        TabView {
            ExploreView()
                .tabItem {
                    Image(systemName: "heart")
                    Text("Explore")
                }
            
            MatchesView()
                .tabItem {
                    Image(systemName: "message")
                    Text("Matches")
                }
            
            ProfileView()
                .tabItem {
                    Image(systemName: "person")
                    Text("Profile")
                }
        }
    }
}

#Preview {
    ContentView()
        .environmentObject(AppViewModel())
}