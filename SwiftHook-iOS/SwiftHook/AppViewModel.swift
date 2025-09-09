import SwiftUI
import Foundation
import CoreLocation
import Alamofire
import Starscream

class AppViewModel: ObservableObject {
    @Published var isAuthenticated = false
    @Published var hasProfile = false
    @Published var currentProfile: Profile?
    @Published var location: CLLocationCoordinate2D?
    @Published var interests: [Interest] = []
    @Published var exploreCards: [ExploreCard] = []
    @Published var exploreNote: String?
    @Published var matches: [Match] = []
    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var filters = Filters()
    
    private let locationManager = CLLocationManager()
    private let baseURL = "https://api.swifthook.com" // Production API endpoint
    private var authToken: String?
    private var socket: WebSocket?
    
    init() {
        locationManager.delegate = self
        loadAuthToken()
        loadInterests()
    }
    
    // MARK: - Authentication
    
    private func loadAuthToken() {
        authToken = UserDefaults.standard.string(forKey: "auth_token")
        isAuthenticated = authToken != nil
    }
    
    private func saveAuthToken(_ token: String) {
        authToken = token
        UserDefaults.standard.set(token, forKey: "auth_token")
        isAuthenticated = true
        connectWebSocket()
        loadProfile()
    }
    
    func logout() {
        authToken = nil
        UserDefaults.standard.removeObject(forKey: "auth_token")
        isAuthenticated = false
        hasProfile = false
        currentProfile = nil
        socket?.disconnect()
    }
    
    func checkAuthStatus() {
        if isAuthenticated {
            loadProfile()
            connectWebSocket()
        }
    }
    
    func requestOTP(email: String, phone: String) {
        let parameters: [String: Any] = [
            "email": email,
            "phone": phone
        ]
        
        AF.request("\(baseURL)/auth/request-otp", method: .post, parameters: parameters, encoding: JSONEncoding.default)
            .response { response in
                // Stub implementation always succeeds
                DispatchQueue.main.async {
                    // Show success message or navigate to OTP verification
                }
            }
    }
    
    func verifyOTP(email: String, phone: String, otp: String) {
        let parameters: [String: Any] = [
            "email": email,
            "phone": phone,
            "otp": otp
        ]
        
        isLoading = true
        AF.request("\(baseURL)/auth/verify-otp", method: .post, parameters: parameters, encoding: JSONEncoding.default)
            .responseDecodable(of: AuthResponse.self) { response in
                DispatchQueue.main.async {
                    self.isLoading = false
                    switch response.result {
                    case .success(let authResponse):
                        self.saveAuthToken(authResponse.token)
                    case .failure(let error):
                        self.errorMessage = error.localizedDescription
                    }
                }
            }
    }
    
    // MARK: - Location
    
    func requestLocationPermission() {
        locationManager.requestWhenInUseAuthorization()
        locationManager.startUpdatingLocation()
    }
    
    // MARK: - Profile
    
    func loadProfile() {
        guard let token = authToken else { return }
        
        let headers: HTTPHeaders = ["Authorization": "Bearer \(token)"]
        
        AF.request("\(baseURL)/profiles/me", headers: headers)
            .responseDecodable(of: Profile?.self) { response in
                DispatchQueue.main.async {
                    switch response.result {
                    case .success(let profile):
                        self.currentProfile = profile
                        self.hasProfile = profile != nil
                    case .failure:
                        self.hasProfile = false
                    }
                }
            }
    }
    
    func createProfile(firstName: String, age: Int, gender: String, orientation: String, 
                      selfieUrl: String?, videoUrl: String?, city: String, selectedInterests: [Int]) {
        guard let token = authToken, let location = location else { return }
        
        let parameters: [String: Any] = [
            "firstName": firstName,
            "age": age,
            "gender": gender,
            "orientation": orientation,
            "selfieUrl": selfieUrl ?? "",
            "videoUrl": videoUrl ?? "",
            "city": city,
            "lat": location.latitude,
            "lng": location.longitude,
            "interests": selectedInterests
        ]
        
        let headers: HTTPHeaders = ["Authorization": "Bearer \(token)"]
        
        isLoading = true
        AF.request("\(baseURL)/profiles", method: .post, parameters: parameters, encoding: JSONEncoding.default, headers: headers)
            .responseDecodable(of: GenericResponse.self) { response in
                DispatchQueue.main.async {
                    self.isLoading = false
                    switch response.result {
                    case .success(let result):
                        if result.ok {
                            self.loadProfile()
                        } else {
                            self.errorMessage = result.error
                        }
                    case .failure(let error):
                        self.errorMessage = error.localizedDescription
                    }
                }
            }
    }
    
    // MARK: - Interests
    
    func loadInterests() {
        AF.request("\(baseURL)/interests")
            .responseDecodable(of: InterestsResponse.self) { response in
                DispatchQueue.main.async {
                    switch response.result {
                    case .success(let interestsResponse):
                        self.interests = interestsResponse.items
                    case .failure:
                        break
                    }
                }
            }
    }
    
    // MARK: - Explore
    
    func explore() {
        guard let location = location else { return }
        
        let parameters: [String: Any] = [
            "lat": location.latitude,
            "lng": location.longitude,
            "radiusMi": filters.distanceMi,
            "ageMin": filters.ageMin,
            "ageMax": filters.ageMax,
            "onlineOnly": filters.onlineOnly
        ]
        
        AF.request("\(baseURL)/explore", parameters: parameters)
            .responseDecodable(of: ExploreResponse.self) { response in
                DispatchQueue.main.async {
                    switch response.result {
                    case .success(let exploreResponse):
                        self.exploreCards = exploreResponse.items
                        self.exploreNote = exploreResponse.note
                    case .failure(let error):
                        self.errorMessage = error.localizedDescription
                    }
                }
            }
    }
    
    // MARK: - Likes & Matches
    
    func likeProfile(_ profileId: Int) {
        guard let token = authToken, let location = location else { return }
        
        let parameters: [String: Any] = [
            "targetProfileId": profileId,
            "lat": location.latitude,
            "lng": location.longitude
        ]
        
        let headers: HTTPHeaders = ["Authorization": "Bearer \(token)"]
        
        AF.request("\(baseURL)/likes", method: .post, parameters: parameters, encoding: JSONEncoding.default, headers: headers)
            .responseDecodable(of: GenericResponse.self) { response in
                DispatchQueue.main.async {
                    switch response.result {
                    case .success(let result):
                        if result.matchCreated == true {
                            // Show match celebration
                            self.loadMatches()
                        }
                    case .failure(let error):
                        self.errorMessage = error.localizedDescription
                    }
                }
            }
    }
    
    func loadMatches() {
        guard let token = authToken else { return }
        
        let headers: HTTPHeaders = ["Authorization": "Bearer \(token)"]
        
        AF.request("\(baseURL)/matches", headers: headers)
            .responseDecodable(of: MatchesResponse.self) { response in
                DispatchQueue.main.async {
                    switch response.result {
                    case .success(let matchesResponse):
                        self.matches = matchesResponse.items
                    case .failure(let error):
                        self.errorMessage = error.localizedDescription
                    }
                }
            }
    }
    
    func blockProfile(_ profileId: Int) {
        guard let token = authToken else { return }
        
        let parameters: [String: Any] = [
            "targetProfileId": profileId
        ]
        
        let headers: HTTPHeaders = ["Authorization": "Bearer \(token)"]
        
        AF.request("\(baseURL)/block", method: .post, parameters: parameters, encoding: JSONEncoding.default, headers: headers)
            .responseDecodable(of: GenericResponse.self) { response in
                DispatchQueue.main.async {
                    switch response.result {
                    case .success:
                        self.explore() // Refresh explore
                        self.loadMatches() // Refresh matches
                    case .failure(let error):
                        self.errorMessage = error.localizedDescription
                    }
                }
            }
    }
    
    // MARK: - File Upload
    
    func uploadSelfie(url: URL, completion: @escaping (String?) -> Void) {
        guard let token = authToken else {
            completion(nil)
            return
        }
        
        let headers: HTTPHeaders = ["Authorization": "Bearer \(token)"]
        
        AF.upload(multipartFormData: { multipartFormData in
            multipartFormData.append(url, withName: "file")
        }, to: "\(baseURL)/upload/selfie", headers: headers)
        .responseDecodable(of: UploadResponse.self) { response in
            DispatchQueue.main.async {
                switch response.result {
                case .success(let uploadResponse):
                    completion(uploadResponse.url)
                case .failure:
                    completion(nil)
                }
            }
        }
    }
    
    func uploadVideo(url: URL, completion: @escaping (String?) -> Void) {
        guard let token = authToken else {
            completion(nil)
            return
        }
        
        let headers: HTTPHeaders = ["Authorization": "Bearer \(token)"]
        
        AF.upload(multipartFormData: { multipartFormData in
            multipartFormData.append(url, withName: "file")
        }, to: "\(baseURL)/upload/video", headers: headers)
        .responseDecodable(of: UploadResponse.self) { response in
            DispatchQueue.main.async {
                switch response.result {
                case .success(let uploadResponse):
                    completion(uploadResponse.url)
                case .failure:
                    completion(nil)
                }
            }
        }
    }
    
    // MARK: - WebSocket
    
    private func connectWebSocket() {
        guard let token = authToken else { return }
        
        let url = URL(string: "wss://api.swifthook.com")!
        var request = URLRequest(url: url)
        socket = WebSocket(request: request)
        
        socket?.onEvent = { [weak self] event in
            switch event {
            case .connected:
                // Send hello message
                let helloMessage = ["type": "hello", "token": token]
                if let data = try? JSONSerialization.data(withJSONObject: helloMessage) {
                    self?.socket?.write(data: data)
                }
            case .disconnected(let reason, let code):
                print("WebSocket disconnected: \(reason) with code: \(code)")
            case .text(let string):
                // Handle incoming messages
                break
            case .binary(let data):
                break
            case .error(let error):
                print("WebSocket error: \(error?.localizedDescription ?? "Unknown error")")
            case .cancelled:
                break
            case .ping, .pong:
                break
            }
        }
        
        socket?.connect()
    }
    
    func sendTypingIndicator(matchId: Int, isTyping: Bool) {
        let typingMessage = [
            "type": "typing",
            "matchId": matchId,
            "isTyping": isTyping
        ] as [String : Any]
        
        if let data = try? JSONSerialization.data(withJSONObject: typingMessage) {
            socket?.write(data: data)
        }
    }
}