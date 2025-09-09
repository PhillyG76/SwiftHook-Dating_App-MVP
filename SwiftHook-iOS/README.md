# SwiftHook iOS App

Native iOS application built with SwiftUI for the SwiftHook dating platform.

## Requirements

- iOS 17.0+
- Xcode 15.0+
- Swift 5.9+

## Dependencies

Add via Swift Package Manager:

- [Alamofire](https://github.com/Alamofire/Alamofire) `~> 5.8`
- [Starscream](https://github.com/daltoniam/Starscream) `~> 4.0`
- [JWTDecode](https://github.com/auth0/JWTDecode.swift) `~> 3.0`

## Setup

1. Open `SwiftHook.xcodeproj` in Xcode
2. Add Swift Package Manager dependencies
3. Update API base URL in `AppViewModel.swift` (line 27)
4. Build and run on simulator or device

## Project Structure

```
SwiftHook/
├── SwiftHookApp.swift          # App entry point
├── ContentView.swift           # Main content view
├── Models.swift               # Data models
├── AppViewModel.swift         # Main view model
├── CLLocationManagerDelegate.swift # Location handling
├── AuthView.swift             # Authentication screen
├── ExploreView.swift          # Explore/browse screen
├── CreateProfileView.swift    # Profile creation
├── FiltersView.swift          # Search filters
├── MatchesView.swift          # Matches list
├── ChatView.swift             # Chat interface
├── ProfileView.swift          # User profile
├── ImagePicker.swift          # Image selection
├── VideoRecorderView.swift    # Video recording
└── Info.plist                 # App configuration
```

## Features

- **Authentication**: OTP-based login with JWT tokens
- **Profile Management**: Create/edit profile with media upload
- **Explore**: Browse nearby users with filters
- **Geofencing**: US-only interaction restrictions
- **Matching**: Like/unlike system with mutual matching
- **Real-time Chat**: WebSocket-based messaging
- **Media Upload**: Image and 10-second video support
- **Location Services**: GPS-based distance calculations

## Key Components

### AppViewModel
Central state management handling:
- Authentication flow
- API communication
- Location tracking
- WebSocket connections
- Media uploads

### Views
- **AuthView**: Login with email/phone + OTP
- **ExploreView**: Card-based profile browsing
- **CreateProfileView**: Form with interest selection
- **ChatView**: Real-time messaging interface
- **MatchesView**: List of mutual matches

## API Integration

Base URL configured in `AppViewModel`:
```swift
private let baseURL = "http://localhost:4000" // Update for production
```

### Headers
```swift
private func headers() -> HTTPHeaders {
    guard let token = authToken else { return [:] }
    return ["Authorization": "Bearer \(token)"]
}
```

## Location Services

Requires location permission for:
- Distance calculations
- Geofencing validation
- Explore filtering

Configured in `Info.plist`:
```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>SwiftHook uses your location to show you people nearby and verify you're in the supported region.</string>
```

## Media Handling

### Image Upload
- Maximum 10MB file size
- JPEG/PNG formats supported
- Automatic compression and resizing

### Video Recording  
- 10-second maximum duration
- Client-side validation with AVAsset
- H.264 encoding for compatibility

## WebSocket Integration

Real-time features:
- Online status updates
- Typing indicators
- Match notifications

Connection management in `AppViewModel`:
```swift
private func connectWebSocket() {
    let url = URL(string: "ws://localhost:4000")!
    socket = WebSocket(request: URLRequest(url: url))
    // ... connection handling
}
```

## Build Configuration

### Debug
- Local API endpoint
- Verbose logging
- Simulator support

### Release
- Production API endpoint
- Optimized builds
- App Store distribution

## Testing

Run on iOS Simulator:
1. Ensure API server is running
2. Grant location permissions
3. Test authentication flow
4. Create test profile
5. Verify geofencing behavior

## Deployment

### App Store
1. Update bundle identifier
2. Configure signing certificates
3. Set production API URL
4. Archive and upload via Xcode

### Enterprise
1. Configure enterprise certificates
2. Update provisioning profiles
3. Distribute via MDM or direct install

## Troubleshooting

### Common Issues

**Location not working**
- Check permissions in Settings > Privacy & Security > Location Services
- Ensure app has "While Using App" permission

**API connection failed**
- Verify server is running on correct port
- Check network connectivity
- Update base URL in AppViewModel

**Video upload failed**
- Check file size (max 25MB)
- Ensure duration ≤ 10 seconds
- Verify camera permissions

**WebSocket disconnected**
- Check authentication token validity
- Verify server WebSocket endpoint
- Monitor network connectivity

## Performance Optimization

### Image Loading
- Async image loading with caching
- Lazy loading in scroll views
- Memory management for large images

### Network Requests
- Request cancellation on view dismissal
- Retry logic for failed requests
- Background thread processing

### Memory Management
- Weak references in closures
- Proper view model lifecycle
- Image cache limits

---

This iOS app provides a native, high-performance experience for the SwiftHook dating platform with all enterprise features included.