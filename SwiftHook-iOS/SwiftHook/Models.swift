import Foundation

struct User: Codable {
    let id: Int
    let email: String?
    let phone: String?
}

struct Profile: Codable, Identifiable {
    let id: Int
    let userId: Int
    let firstName: String?
    let age: Int
    let gender: String
    let orientation: String
    let selfieUrl: String?
    let videoUrl: String?
    let city: String?
    let lat: Double
    let lng: Double
    let onlineNow: Bool
    let interests: [Int]
    let createdAt: String
    let updatedAt: String
    
    enum CodingKeys: String, CodingKey {
        case id, age, gender, orientation, city, lat, lng, interests
        case userId = "user_id"
        case firstName = "first_name"
        case selfieUrl = "selfie_url"
        case videoUrl = "video_url"
        case onlineNow = "online_now"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
    }
}

struct Interest: Codable, Identifiable {
    let id: Int
    let label: String
    let emoji: String
}

struct ExploreCard: Codable, Identifiable {
    let id: Int
    let firstName: String
    let selfieUrl: String?
    let city: String
    let distanceMi: Int
    let onlineNow: Bool
    
    enum CodingKeys: String, CodingKey {
        case id, city
        case firstName = "firstName"
        case selfieUrl = "selfieUrl"
        case distanceMi = "distanceMi"
        case onlineNow = "onlineNow"
    }
}

struct ExploreResponse: Codable {
    let items: [ExploreCard]
    let note: String?
}

struct Match: Codable, Identifiable {
    let matchId: Int
    let peer: Peer
}

struct Peer: Codable {
    let id: Int
    let firstName: String
    let selfieUrl: String?
    let city: String
}

struct Message: Codable, Identifiable {
    let id: Int
    let senderProfileId: Int
    let text: String
    let createdAt: String
    
    enum CodingKeys: String, CodingKey {
        case id, text
        case senderProfileId = "senderProfileId"
        case createdAt = "createdAt"
    }
}

struct ChatHistory: Codable {
    let items: [Message]
}

struct MatchesResponse: Codable {
    let items: [Match]
}

struct InterestsResponse: Codable {
    let items: [Interest]
}

struct AuthResponse: Codable {
    let token: String
}

struct GenericResponse: Codable {
    let ok: Bool
    let error: String?
    let matchCreated: Bool?
    let matchId: Int?
    let messageId: Int?
    let profileId: Int?
}

struct UploadResponse: Codable {
    let url: String
}

struct Filters {
    var distanceMi: Double = 25
    var ageMin: Int = 21
    var ageMax: Int = 35
    var onlineOnly: Bool = false
}