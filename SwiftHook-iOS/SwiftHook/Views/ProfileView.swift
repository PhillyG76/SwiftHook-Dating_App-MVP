import SwiftUI

struct ProfileView: View {
    @EnvironmentObject var viewModel: AppViewModel
    @State private var showingEditProfile = false
    
    var body: some View {
        NavigationView {
            ScrollView {
                VStack(spacing: 20) {
                    if let profile = viewModel.currentProfile {
                        profileHeaderView(profile)
                        profileDetailsView(profile)
                        interestsView(profile)
                    } else {
                        emptyProfileView
                    }
                    
                    logoutButton
                }
                .padding()
            }
            .navigationTitle("Profile")
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Edit") {
                        showingEditProfile = true
                    }
                }
            }
            .sheet(isPresented: $showingEditProfile) {
                CreateProfileView()
            }
        }
    }
    
    @ViewBuilder
    private func profileHeaderView(_ profile: Profile) -> some View {
        VStack(spacing: 15) {
            AsyncImage(url: URL(string: "http://localhost:4000\(profile.selfieUrl ?? "")")) { image in
                image
                    .resizable()
                    .aspectRatio(contentMode: .fill)
            } placeholder: {
                Circle()
                    .fill(Color.gray.opacity(0.3))
                    .overlay(
                        Image(systemName: "person.fill")
                            .font(.system(size: 40))
                            .foregroundColor(.gray)
                    )
            }
            .frame(width: 120, height: 120)
            .clipShape(Circle())
            .overlay(
                Circle()
                    .stroke(Color.accentColor, lineWidth: 3)
            )
            
            VStack(spacing: 5) {
                Text(profile.firstName ?? "Anonymous")
                    .font(.title)
                    .fontWeight(.bold)
                
                Text("\(profile.age) • \(profile.city ?? "Unknown")")
                    .font(.headline)
                    .foregroundColor(.secondary)
            }
        }
    }
    
    @ViewBuilder
    private func profileDetailsView(_ profile: Profile) -> some View {
        VStack(alignment: .leading, spacing: 15) {
            ProfileDetailRow(title: "Gender", value: profile.gender)
            ProfileDetailRow(title: "Orientation", value: profile.orientation)
            
            if let videoUrl = profile.videoUrl {
                HStack {
                    Text("Intro Video")
                        .font(.headline)
                        .foregroundColor(.secondary)
                    
                    Spacer()
                    
                    Button("Play Video") {
                        // Play video implementation
                    }
                    .buttonStyle(.bordered)
                }
            }
        }
        .padding()
        .background(Color(UIColor.secondarySystemBackground))
        .cornerRadius(15)
    }
    
    @ViewBuilder
    private func interestsView(_ profile: Profile) -> some View {
        if !profile.interests.isEmpty {
            VStack(alignment: .leading, spacing: 15) {
                Text("Interests")
                    .font(.headline)
                    .foregroundColor(.secondary)
                
                LazyVGrid(columns: [
                    GridItem(.flexible()),
                    GridItem(.flexible())
                ], spacing: 10) {
                    ForEach(profile.interests, id: \.self) { interestId in
                        if let interest = viewModel.interests.first(where: { $0.id == interestId }) {
                            HStack {
                                Text(interest.emoji)
                                Text(interest.label)
                                    .font(.caption)
                                Spacer()
                            }
                            .padding(.horizontal, 12)
                            .padding(.vertical, 8)
                            .background(Color.accentColor.opacity(0.2))
                            .cornerRadius(20)
                        }
                    }
                }
            }
            .padding()
            .background(Color(UIColor.secondarySystemBackground))
            .cornerRadius(15)
        }
    }
    
    private var emptyProfileView: some View {
        VStack(spacing: 20) {
            Image(systemName: "person.badge.plus")
                .font(.system(size: 60))
                .foregroundColor(.gray)
            
            Text("No Profile Yet")
                .font(.title2)
                .fontWeight(.semibold)
            
            Text("Create your profile to start connecting with people nearby!")
                .font(.body)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
            
            Button("Create Free Profile") {
                showingEditProfile = true
            }
            .buttonStyle(.borderedProminent)
        }
        .padding()
    }
    
    private var logoutButton: some View {
        Button("Sign Out") {
            viewModel.logout()
        }
        .foregroundColor(.red)
        .padding()
    }
}

struct ProfileDetailRow: View {
    let title: String
    let value: String
    
    var body: some View {
        HStack {
            Text(title)
                .font(.headline)
                .foregroundColor(.secondary)
            
            Spacer()
            
            Text(value)
                .font(.body)
                .fontWeight(.medium)
        }
    }
}

#Preview {
    ProfileView()
        .environmentObject(AppViewModel())
}