package com.swifthook

import android.content.Context
import android.content.SharedPreferences
import android.location.Location
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.launch
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.asRequestBody
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.io.File

class AppViewModel(private val context: Context) : ViewModel() {
    private val baseUrl = "http://10.0.2.2:4000" // Android emulator localhost
    private val prefs: SharedPreferences = context.getSharedPreferences("swifthook", Context.MODE_PRIVATE)
    
    private val api = Retrofit.Builder()
        .baseUrl(baseUrl)
        .addConverterFactory(GsonConverterFactory.create())
        .build()
        .create(ApiService::class.java)
    
    // State
    var isAuthenticated by mutableStateOf(false)
    var hasProfile by mutableStateOf(false)
    var currentProfile by mutableStateOf<Profile?>(null)
    var location by mutableStateOf<Location?>(null)
    var interests by mutableStateOf<List<Interest>>(emptyList())
    var exploreCards by mutableStateOf<List<ExploreCard>>(emptyList())
    var exploreNote by mutableStateOf<String?>(null)
    var matches by mutableStateOf<List<Match>>(emptyList())
    var isLoading by mutableStateOf(false)
    var errorMessage by mutableStateOf<String?>(null)
    var filters by mutableStateOf(Filters())
    
    private var authToken: String?
        get() = prefs.getString("auth_token", null)
        set(value) {
            if (value != null) {
                prefs.edit().putString("auth_token", value).apply()
            } else {
                prefs.edit().remove("auth_token").apply()
            }
        }
    
    init {
        checkAuthStatus()
        loadInterests()
    }
    
    // Authentication
    fun checkAuthStatus() {
        isAuthenticated = authToken != null
        if (isAuthenticated) {
            loadProfile()
        }
    }
    
    fun requestOtp(email: String, phone: String) {
        viewModelScope.launch {
            try {
                val response = api.requestOtp(mapOf("email" to email, "phone" to phone))
                // Stub implementation always succeeds
            } catch (e: Exception) {
                errorMessage = e.message
            }
        }
    }
    
    fun verifyOtp(email: String, phone: String, otp: String) {
        isLoading = true
        viewModelScope.launch {
            try {
                val response = api.verifyOtp(mapOf(
                    "email" to email,
                    "phone" to phone,
                    "otp" to otp
                ))
                
                if (response.isSuccessful) {
                    response.body()?.let { authResponse ->
                        authToken = authResponse.token
                        isAuthenticated = true
                        loadProfile()
                    }
                } else {
                    errorMessage = "Authentication failed"
                }
            } catch (e: Exception) {
                errorMessage = e.message
            } finally {
                isLoading = false
            }
        }
    }
    
    fun logout() {
        authToken = null
        isAuthenticated = false
        hasProfile = false
        currentProfile = null
    }
    
    // Profile
    fun loadProfile() {
        val token = authToken ?: return
        
        viewModelScope.launch {
            try {
                val response = api.getMyProfile("Bearer $token")
                if (response.isSuccessful) {
                    currentProfile = response.body()
                    hasProfile = currentProfile != null
                } else {
                    hasProfile = false
                }
            } catch (e: Exception) {
                hasProfile = false
            }
        }
    }
    
    fun createProfile(
        firstName: String,
        age: Int,
        gender: String,
        orientation: String,
        selfieUrl: String?,
        videoUrl: String?,
        city: String,
        selectedInterests: List<Int>
    ) {
        val token = authToken ?: return
        val currentLocation = location ?: return
        
        val profileData = mapOf(
            "firstName" to firstName,
            "age" to age,
            "gender" to gender,
            "orientation" to orientation,
            "selfieUrl" to (selfieUrl ?: ""),
            "videoUrl" to (videoUrl ?: ""),
            "city" to city,
            "lat" to currentLocation.latitude,
            "lng" to currentLocation.longitude,
            "interests" to selectedInterests
        )
        
        isLoading = true
        viewModelScope.launch {
            try {
                val response = api.createProfile("Bearer $token", profileData)
                if (response.isSuccessful && response.body()?.ok == true) {
                    loadProfile()
                } else {
                    errorMessage = response.body()?.error ?: "Profile creation failed"
                }
            } catch (e: Exception) {
                errorMessage = e.message
            } finally {
                isLoading = false
            }
        }
    }
    
    // Interests
    fun loadInterests() {
        viewModelScope.launch {
            try {
                val response = api.getInterests()
                if (response.isSuccessful) {
                    response.body()?.let { interestsResponse ->
                        interests = interestsResponse.items
                    }
                }
            } catch (e: Exception) {
                // Silently fail for interests
            }
        }
    }
    
    // Explore
    fun explore() {
        val currentLocation = location ?: return
        
        val params = mapOf(
            "lat" to currentLocation.latitude.toString(),
            "lng" to currentLocation.longitude.toString(),
            "radiusMi" to filters.distanceMi.toString(),
            "ageMin" to filters.ageMin.toString(),
            "ageMax" to filters.ageMax.toString(),
            "onlineOnly" to filters.onlineOnly.toString()
        )
        
        viewModelScope.launch {
            try {
                val response = api.explore(params)
                if (response.isSuccessful) {
                    response.body()?.let { exploreResponse ->
                        exploreCards = exploreResponse.items
                        exploreNote = exploreResponse.note
                    }
                }
            } catch (e: Exception) {
                errorMessage = e.message
            }
        }
    }
    
    // Likes & Matches
    fun likeProfile(profileId: Int) {
        val token = authToken ?: return
        val currentLocation = location ?: return
        
        val likeData = mapOf(
            "targetProfileId" to profileId,
            "lat" to currentLocation.latitude,
            "lng" to currentLocation.longitude
        )
        
        viewModelScope.launch {
            try {
                val response = api.likeProfile("Bearer $token", likeData)
                if (response.isSuccessful) {
                    response.body()?.let { result ->
                        if (result.matchCreated == true) {
                            // Show match celebration
                            loadMatches()
                        }
                    }
                }
            } catch (e: Exception) {
                errorMessage = e.message
            }
        }
    }
    
    fun loadMatches() {
        val token = authToken ?: return
        
        viewModelScope.launch {
            try {
                val response = api.getMatches("Bearer $token")
                if (response.isSuccessful) {
                    response.body()?.let { matchesResponse ->
                        matches = matchesResponse.items
                    }
                }
            } catch (e: Exception) {
                errorMessage = e.message
            }
        }
    }
    
    fun blockProfile(profileId: Int) {
        val token = authToken ?: return
        
        viewModelScope.launch {
            try {
                val response = api.blockProfile("Bearer $token", mapOf("targetProfileId" to profileId))
                if (response.isSuccessful) {
                    explore() // Refresh explore
                    loadMatches() // Refresh matches
                }
            } catch (e: Exception) {
                errorMessage = e.message
            }
        }
    }
    
    // File Upload
    fun uploadSelfie(file: File, onResult: (String?) -> Unit) {
        val token = authToken ?: return
        
        val requestFile = file.asRequestBody("image/*".toMediaTypeOrNull())
        val multipartBody = MultipartBody.Part.createFormData("file", file.name, requestFile)
        
        viewModelScope.launch {
            try {
                val response = api.uploadSelfie("Bearer $token", multipartBody)
                if (response.isSuccessful) {
                    onResult(response.body()?.url)
                } else {
                    onResult(null)
                }
            } catch (e: Exception) {
                onResult(null)
            }
        }
    }
    
    fun uploadVideo(file: File, onResult: (String?) -> Unit) {
        val token = authToken ?: return
        
        val requestFile = file.asRequestBody("video/*".toMediaTypeOrNull())
        val multipartBody = MultipartBody.Part.createFormData("file", file.name, requestFile)
        
        viewModelScope.launch {
            try {
                val response = api.uploadVideo("Bearer $token", multipartBody)
                if (response.isSuccessful) {
                    onResult(response.body()?.url)
                } else {
                    onResult(null)
                }
            } catch (e: Exception) {
                onResult(null)
            }
        }
    }
    
    // Location
    fun updateLocation(newLocation: Location) {
        location = newLocation
    }
}