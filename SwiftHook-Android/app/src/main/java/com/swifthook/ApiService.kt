package com.swifthook

import okhttp3.MultipartBody
import okhttp3.RequestBody
import retrofit2.Response
import retrofit2.http.*

interface ApiService {
    @GET("health")
    suspend fun health(): Response<GenericResponse>
    
    @GET("interests")
    suspend fun getInterests(): Response<InterestsResponse>
    
    @POST("auth/request-otp")
    suspend fun requestOtp(@Body request: Map<String, String>): Response<GenericResponse>
    
    @POST("auth/verify-otp")
    suspend fun verifyOtp(@Body request: Map<String, String>): Response<AuthResponse>
    
    @POST("profiles")
    suspend fun createProfile(
        @Header("Authorization") token: String,
        @Body profile: Map<String, Any>
    ): Response<GenericResponse>
    
    @GET("profiles/me")
    suspend fun getMyProfile(@Header("Authorization") token: String): Response<Profile?>
    
    @GET("explore")
    suspend fun explore(@QueryMap params: Map<String, String>): Response<ExploreResponse>
    
    @POST("likes")
    suspend fun likeProfile(
        @Header("Authorization") token: String,
        @Body request: Map<String, Any>
    ): Response<GenericResponse>
    
    @POST("unlike")
    suspend fun unlikeProfile(
        @Header("Authorization") token: String,
        @Body request: Map<String, Int>
    ): Response<GenericResponse>
    
    @GET("matches")
    suspend fun getMatches(@Header("Authorization") token: String): Response<MatchesResponse>
    
    @POST("block")
    suspend fun blockProfile(
        @Header("Authorization") token: String,
        @Body request: Map<String, Int>
    ): Response<GenericResponse>
    
    @POST("chat/send")
    suspend fun sendMessage(
        @Header("Authorization") token: String,
        @Body message: Map<String, Any>
    ): Response<GenericResponse>
    
    @GET("chat/history")
    suspend fun getChatHistory(
        @Header("Authorization") token: String,
        @Query("matchId") matchId: Int
    ): Response<ChatHistory>
    
    @Multipart
    @POST("upload/selfie")
    suspend fun uploadSelfie(
        @Header("Authorization") token: String,
        @Part file: MultipartBody.Part
    ): Response<UploadResponse>
    
    @Multipart
    @POST("upload/video")
    suspend fun uploadVideo(
        @Header("Authorization") token: String,
        @Part file: MultipartBody.Part
    ): Response<UploadResponse>
}