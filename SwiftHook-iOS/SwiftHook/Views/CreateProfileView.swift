import SwiftUI
import AVFoundation

struct CreateProfileView: View {
    @EnvironmentObject var viewModel: AppViewModel
    @Environment(\.dismiss) private var dismiss
    
    @State private var firstName = ""
    @State private var age = 25
    @State private var gender = ""
    @State private var orientation = ""
    @State private var city = ""
    @State private var selectedInterests: Set<Int> = []
    @State private var selfieURL: String?
    @State private var videoURL: String?
    @State private var errorMessage: String?
    
    @State private var showingImagePicker = false
    @State private var showingVideoPicker = false
    @State private var showingVideoRecorder = false
    
    private let genderSuggestions = [
        "Man", "Woman", "Nonbinary", "Trans man", "Trans woman", 
        "Genderqueer", "Agender", "Prefer not to say"
    ]
    
    private let orientationSuggestions = [
        "Straight", "Gay", "Lesbian", "Bi", "Pansexual", 
        "Asexual", "Queer", "Prefer not to say"
    ]
    
    var body: some View {
        NavigationView {
            Form {
                Section(header: Text("Basic Info")) {
                    TextField("First Name (optional)", text: $firstName)
                    
                    Picker("Age", selection: $age) {
                        ForEach(18...99, id: \.self) { age in
                            Text("\(age)").tag(age)
                        }
                    }
                    .pickerStyle(.wheel)
                    .frame(height: 120)
                }
                
                Section(header: Text("Gender Identity")) {
                    TextField("Gender", text: $gender)
                    
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 10) {
                            ForEach(genderSuggestions, id: \.self) { suggestion in
                                Button(suggestion) {
                                    gender = suggestion
                                }
                                .padding(.horizontal, 12)
                                .padding(.vertical, 6)
                                .background(
                                    gender == suggestion ? Color.accentColor : Color.gray.opacity(0.2)
                                )
                                .foregroundColor(
                                    gender == suggestion ? .white : .primary
                                )
                                .cornerRadius(15)
                                .font(.caption)
                            }
                        }
                        .padding(.horizontal)
                    }
                }
                
                Section(header: Text("Sexual Orientation")) {
                    TextField("Sexual Orientation", text: $orientation)
                    
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 10) {
                            ForEach(orientationSuggestions, id: \.self) { suggestion in
                                Button(suggestion) {
                                    orientation = suggestion
                                }
                                .padding(.horizontal, 12)
                                .padding(.vertical, 6)
                                .background(
                                    orientation == suggestion ? Color.accentColor : Color.gray.opacity(0.2)
                                )
                                .foregroundColor(
                                    orientation == suggestion ? .white : .primary
                                )
                                .cornerRadius(15)
                                .font(.caption)
                            }
                        }
                        .padding(.horizontal)
                    }
                }
                
                Section(header: Text("Location")) {
                    TextField("City", text: $city)
                }
                
                Section(header: Text("Photos & Videos")) {
                    Button("Upload Selfie (optional)") {
                        showingImagePicker = true
                    }
                    .foregroundColor(.accentColor)
                    
                    if let selfieURL = selfieURL {
                        AsyncImage(url: URL(string: "http://localhost:4000\(selfieURL)")) { image in
                            image
                                .resizable()
                                .aspectRatio(contentMode: .fit)
                        } placeholder: {
                            ProgressView()
                        }
                        .frame(height: 200)
                        .cornerRadius(10)
                    }
                    
                    Button("Add a quick 10-second vibe check. Profiles with videos get noticed more.") {
                        showingVideoPicker = true
                    }
                    .foregroundColor(.accentColor)
                    
                    if let videoURL = videoURL {
                        Text("Video uploaded successfully")
                            .foregroundColor(.green)
                    }
                }
                
                Section(header: Text("Interests (up to 5)")) {
                    LazyVGrid(columns: [
                        GridItem(.flexible()),
                        GridItem(.flexible())
                    ], spacing: 10) {
                        ForEach(viewModel.interests) { interest in
                            Button(action: {
                                toggleInterest(interest.id)
                            }) {
                                HStack {
                                    Text(interest.emoji)
                                    Text(interest.label)
                                        .font(.caption)
                                    Spacer()
                                }
                                .padding(.horizontal, 10)
                                .padding(.vertical, 8)
                                .background(
                                    selectedInterests.contains(interest.id) ? 
                                    Color.accentColor : Color.gray.opacity(0.2)
                                )
                                .foregroundColor(
                                    selectedInterests.contains(interest.id) ? .white : .primary
                                )
                                .cornerRadius(20)
                            }
                        }
                    }
                }
                
                if let errorMessage = errorMessage {
                    Section {
                        Text(errorMessage)
                            .foregroundColor(.red)
                    }
                }
            }
            .navigationTitle("Create Profile")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarLeading) {
                    if viewModel.hasProfile {
                        Button("Cancel") {
                            dismiss()
                        }
                    }
                }
                
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Save") {
                        saveProfile()
                    }
                    .disabled(!isFormValid)
                }
            }
            .sheet(isPresented: $showingImagePicker) {
                ImagePicker { url in
                    guard let url = url else { return }
                    viewModel.uploadSelfie(url: url) { uploadedURL in
                        self.selfieURL = uploadedURL
                    }
                }
            }
            .actionSheet(isPresented: $showingVideoPicker) {
                ActionSheet(
                    title: Text("Add Video"),
                    buttons: [
                        .default(Text("Record Video")) {
                            showingVideoRecorder = true
                        },
                        .default(Text("Choose from Library")) {
                            // Implement video picker from library
                        },
                        .cancel()
                    ]
                )
            }
            .sheet(isPresented: $showingVideoRecorder) {
                VideoRecorderView { url in
                    guard let url = url else { return }
                    
                    // Check duration client-side
                    let asset = AVAsset(url: url)
                    let duration = asset.duration.seconds
                    
                    if duration > 10 {
                        errorMessage = "Videos must be 10 seconds or less. Try again."
                        return
                    }
                    
                    viewModel.uploadVideo(url: url) { uploadedURL in
                        if let uploadedURL = uploadedURL {
                            self.videoURL = uploadedURL
                            self.errorMessage = nil
                        } else {
                            self.errorMessage = "Couldn't upload. Check your connection and retry."
                        }
                    }
                }
            }
        }
    }
    
    private var isFormValid: Bool {
        age >= 18 && age <= 99 && !gender.isEmpty && !orientation.isEmpty
    }
    
    private func toggleInterest(_ interestId: Int) {
        if selectedInterests.contains(interestId) {
            selectedInterests.remove(interestId)
        } else if selectedInterests.count < 5 {
            selectedInterests.insert(interestId)
        }
    }
    
    private func saveProfile() {
        viewModel.createProfile(
            firstName: firstName.isEmpty ? "Anonymous" : firstName,
            age: age,
            gender: gender,
            orientation: orientation,
            selfieUrl: selfieURL,
            videoUrl: videoURL,
            city: city.isEmpty ? "Unknown" : city,
            selectedInterests: Array(selectedInterests)
        )
    }
}

#Preview {
    CreateProfileView()
        .environmentObject(AppViewModel())
}