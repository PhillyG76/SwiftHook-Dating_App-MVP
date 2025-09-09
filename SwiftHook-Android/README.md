# SwiftHook Android App

Native Android application built with Jetpack Compose for the SwiftHook dating platform.

## Requirements

- Android API 24+ (Android 7.0)
- Android Studio 2024.1+
- Kotlin 1.9+
- Gradle 8.0+

## Dependencies

### Core Libraries
```gradle
// Compose BOM
implementation platform('androidx.compose:compose-bom:2023.10.01')
implementation 'androidx.compose.ui:ui'
implementation 'androidx.compose.material3:material3'

// Navigation
implementation 'androidx.navigation:navigation-compose:2.7.6'

// Network
implementation 'com.squareup.retrofit2:retrofit:2.9.0'
implementation 'com.squareup.retrofit2:converter-gson:2.9.0'
implementation 'com.squareup.okhttp3:okhttp:4.12.0'

// Image Loading
implementation 'io.coil-kt:coil-compose:2.5.0'

// Camera
implementation 'androidx.camera:camera-core:1.3.1'
implementation 'androidx.camera:camera-camera2:1.3.1'
```

## Setup

1. Open project in Android Studio
2. Sync Gradle dependencies
3. Update API base URL in `AppViewModel.kt` (line 30)
4. Build and run on emulator or device

## Project Structure

```
app/src/main/java/com/swifthook/
├── MainActivity.kt              # Main activity
├── AppViewModel.kt             # Main view model  
├── ApiService.kt               # Retrofit API interface
├── Models.kt                   # Data classes
├── screens/
│   ├── AuthScreen.kt           # Authentication
│   ├── MainScreen.kt           # Bottom navigation
│   ├── ExploreScreen.kt        # Profile browsing
│   ├── CreateProfileScreen.kt  # Profile creation
│   ├── MatchesScreen.kt        # Matches list
│   ├── ChatScreen.kt           # Chat interface
│   └── ProfileScreen.kt        # User profile
└── ui/theme/
    ├── Theme.kt                # Material theme
    └── Type.kt                 # Typography
```

## Features

- **Modern UI**: Material Design 3 with Jetpack Compose
- **Authentication**: OTP verification flow
- **Profile System**: Comprehensive profile creation
- **Explore**: Card-based browsing with filters
- **Real-time Chat**: WebSocket messaging
- **Media Upload**: Image and video support
- **Geofencing**: Location-based restrictions
- **Offline Support**: Local data persistence

## Key Components

### AppViewModel
State management using Android ViewModel:
- Repository pattern for data access
- Coroutines for async operations
- State management with MutableState
- API integration with error handling

### Navigation
Single-activity architecture with Navigation Compose:
```kotlin
NavHost(
    navController = navController,
    startDestination = "auth"
) {
    composable("auth") { AuthScreen() }
    composable("main") { MainScreen() }
    // ... other destinations
}
```

### Screens
- **AuthScreen**: Material forms with validation
- **ExploreScreen**: LazyVerticalGrid for profiles
- **CreateProfileScreen**: Multi-step form with chips
- **ChatScreen**: LazyColumn with message bubbles

## API Configuration

Base URL for Android Emulator:
```kotlin
private val baseUrl = "http://10.0.2.2:4000" // Maps to localhost:4000
```

For physical device, use actual IP:
```kotlin
private val baseUrl = "http://192.168.1.100:4000"
```

### Retrofit Setup
```kotlin
private val api = Retrofit.Builder()
    .baseUrl(baseUrl)
    .addConverterFactory(GsonConverterFactory.create())
    .build()
    .create(ApiService::class.java)
```

## Permissions

Required permissions in `AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
```

## Location Services

Google Play Services integration:
```kotlin
implementation 'com.google.android.gms:play-services-location:21.0.1'
```

Location updates handled in ViewModel:
```kotlin
fun updateLocation(newLocation: Location) {
    location = newLocation
}
```

## Media Handling

### Image Upload
- File picker integration
- Multipart form upload
- Progress indication
- Error handling

### Video Recording
- CameraX integration
- Duration validation (10s max)
- Real-time preview
- Format conversion

```kotlin
@Multipart
@POST("upload/selfie")
suspend fun uploadSelfie(
    @Header("Authorization") token: String,
    @Part file: MultipartBody.Part
): Response<UploadResponse>
```

## Theme & Styling

Material Design 3 theming:
```kotlin
@Composable
fun SwiftHookTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = true,
    content: @Composable () -> Unit
)
```

Custom colors:
```kotlin
private val LightColorScheme = lightColorScheme(
    primary = Color(0xFFE91E63),
    secondary = Color(0xFF03DAC5),
    tertiary = Color(0xFF3700B3)
)
```

## Build Variants

### Debug
- Local API endpoints
- Verbose logging
- Debug certificates

### Release
- Production endpoints  
- Proguard obfuscation
- Release signing

## Testing

### Unit Tests
```bash
./gradlew test
```

### Instrumentation Tests
```bash
./gradlew connectedAndroidTest
```

### Manual Testing
1. Start API server
2. Launch emulator/device
3. Grant permissions when prompted
4. Test authentication flow
5. Create profile and explore
6. Verify geofencing behavior

## Deployment

### Google Play Store
1. Configure signing key
2. Update version code/name
3. Generate signed APK/AAB
4. Upload via Play Console

### Enterprise Distribution
1. Configure enterprise certificates
2. Build signed APK
3. Distribute via MDM or direct download

## Performance Optimization

### Compose Performance
- Remember expensive calculations
- Avoid recomposition triggers
- Lazy loading for lists
- Image memory management

### Network Performance
- Request caching with OkHttp
- Connection pooling
- Retry mechanisms
- Background sync

### Memory Management
- ViewModel lifecycle awareness
- Image cache limits
- Proper coroutine scoping

## Troubleshooting

### Common Issues

**Network requests fail**
- Check API server is running
- Verify emulator can reach host (10.0.2.2)
- Update base URL for device testing

**Location not available**
- Enable location services in device settings
- Grant location permission to app
- Check GPS availability

**Camera crashes**
- Verify camera permissions
- Check device camera availability
- Handle camera initialization errors

**Build failures**
- Clean and rebuild project
- Invalidate caches and restart
- Check Gradle sync status

### Debug Tools

**Network Inspection**
```kotlin
val logging = HttpLoggingInterceptor()
logging.setLevel(HttpLoggingInterceptor.Level.BODY)

val client = OkHttpClient.Builder()
    .addInterceptor(logging)
    .build()
```

**Compose Inspector**
Enable in Android Studio for UI debugging

## Architecture

### MVVM Pattern
- View: Composable functions
- ViewModel: Business logic and state
- Model: Data classes and repositories

### State Management
- Unidirectional data flow
- Compose state management
- ViewModel persistence

### Error Handling
- Try-catch blocks for network calls
- User-friendly error messages
- Retry mechanisms

---

This Android app delivers a modern, performant experience for the SwiftHook dating platform using the latest Android development best practices.