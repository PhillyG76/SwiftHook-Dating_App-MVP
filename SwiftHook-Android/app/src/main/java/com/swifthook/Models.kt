package com.swifthook

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class User(
    val id: Int,
    val email: String? = null,
    val phone: String? = null
)

@Serializable
data class Profile(
    val id: Int,
    @SerialName("user_id") val userId: Int,
    @SerialName("first_name") val firstName: String? = null,
    val age: Int,
    val gender: String,
    val orientation: String,
    @SerialName("selfie_url") val selfieUrl: String? = null,
    @SerialName("video_url") val videoUrl: String? = null,
    val city: String? = null,
    val lat: Double,
    val lng: Double,
    @SerialName("online_now") val onlineNow: Boolean = false,
    val interests: List<Int> = emptyList(),
    @SerialName("created_at") val createdAt: String,
    @SerialName("updated_at") val updatedAt: String
)

@Serializable
data class Interest(
    val id: Int,
    val label: String,
    val emoji: String
)

@Serializable
data class ExploreCard(
    val id: Int,
    val firstName: String,
    val selfieUrl: String? = null,
    val city: String,
    val distanceMi: Int,
    val onlineNow: Boolean
)

@Serializable
data class ExploreResponse(
    val items: List<ExploreCard>,
    val note: String? = null
)

@Serializable
data class Match(
    val matchId: Int,
    val peer: Peer
)

@Serializable
data class Peer(
    val id: Int,
    val firstName: String,
    val selfieUrl: String? = null,
    val city: String
)

@Serializable
data class Message(
    val id: Int,
    val senderProfileId: Int,
    val text: String,
    val createdAt: String
)

@Serializable
data class ChatHistory(
    val items: List<Message>
)

@Serializable
data class MatchesResponse(
    val items: List<Match>
)

@Serializable
data class InterestsResponse(
    val items: List<Interest>
)

@Serializable
data class AuthResponse(
    val token: String
)

@Serializable
data class GenericResponse(
    val ok: Boolean,
    val error: String? = null,
    val matchCreated: Boolean? = null,
    val matchId: Int? = null,
    val messageId: Int? = null,
    val profileId: Int? = null
)

@Serializable
data class UploadResponse(
    val url: String
)

data class Filters(
    var distanceMi: Float = 25f,
    var ageMin: Int = 21,
    var ageMax: Int = 35,
    var onlineOnly: Boolean = false
)