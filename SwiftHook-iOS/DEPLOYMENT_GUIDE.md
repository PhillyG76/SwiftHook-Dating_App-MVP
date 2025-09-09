# SwiftHook iOS App Deployment Guide

## Overview
This guide provides complete instructions for deploying the SwiftHook iOS dating application to the App Store. The project is configured with modern best practices for iOS 17+ deployment.

## Project Structure
```
SwiftHook-iOS/
├── SwiftHook/                      # Main app source code
│   ├── SwiftHookApp.swift         # App entry point
│   ├── ContentView.swift          # Main content view
│   ├── AppViewModel.swift         # Core app logic and API integration
│   ├── Models.swift               # Data models
│   ├── CLLocationManagerDelegate.swift  # Location services
│   ├── Info.plist                 # App configuration and permissions
│   ├── Assets.xcassets/           # App icons and assets
│   │   ├── AppIcon.appiconset/
│   │   └── AccentColor.colorset/
│   ├── Views/                     # UI Views
│   │   ├── AuthView.swift
│   │   ├── ExploreView.swift
│   │   ├── CreateProfileView.swift
│   │   ├── MatchesView.swift
│   │   ├── ChatView.swift
│   │   ├── ProfileView.swift
│   │   └── FiltersView.swift
│   └── Components/                # Reusable components
│       ├── ImagePicker.swift
│       └── VideoRecorderView.swift
├── SwiftHook.xcodeproj/           # Xcode project configuration
├── fastlane/                      # Deployment automation
│   ├── Fastfile                   # Build and deployment scripts
│   ├── Appfile                    # App configuration
│   └── metadata/en-US/            # App Store metadata
└── DEPLOYMENT_GUIDE.md            # This file
```

## Prerequisites

### 1. Development Environment
- macOS with Xcode 15.4 or later
- iOS 17.0+ deployment target
- Valid Apple Developer account
- Fastlane installed (`gem install fastlane`)

### 2. Code Signing Setup
- Development and Distribution certificates
- App Store provisioning profile for `com.swifthook.app`
- Keychain access configured

### 3. App Store Connect
- App created in App Store Connect
- Bundle ID: `com.swifthook.app`
- App Store metadata configured

## Dependencies
The app uses Swift Package Manager with the following dependencies:
- **Alamofire** (~> 5.8): HTTP networking
- **Starscream** (~> 4.0): WebSocket connections
- **JWTDecode** (~> 3.0): JWT token handling

## Configuration

### API Endpoints
Production API endpoints are configured in `AppViewModel.swift`:
- HTTP API: `https://api.swifthook.com`
- WebSocket: `wss://api.swifthook.com`

### App Permissions (Info.plist)
- **NSLocationWhenInUseUsageDescription**: Location services for nearby matches
- **NSCameraUsageDescription**: Camera access for profile photos and videos
- **NSMicrophoneUsageDescription**: Microphone access for video recording
- **NSPhotoLibraryUsageDescription**: Photo library access for profile pictures

## Build Configuration

### Debug Build
- Optimizations disabled for development
- Debug symbols included
- Testability enabled

### Release Build
- Full compiler optimizations enabled
- Dead code stripping enabled
- Bitcode ready
- Optimized for App Store distribution

## Deployment Process

### Option 1: Fastlane Automated Deployment

#### 1. Initial Setup
```bash
cd SwiftHook-iOS
fastlane certificates  # Download certificates and provisioning profiles
```

#### 2. TestFlight Beta Deployment
```bash
fastlane beta
```
This will:
- Increment build number
- Build the app for App Store distribution
- Upload to TestFlight
- Skip metadata and screenshot upload

#### 3. App Store Release
```bash
fastlane release
```
This will:
- Increment build number
- Build the app for App Store distribution
- Upload to App Store Connect
- Submit for review with metadata

### Option 2: Manual Xcode Deployment

#### 1. Open Project
```bash
open SwiftHook.xcodeproj
```

#### 2. Configure Signing
- Select your Development Team
- Verify Bundle Identifier: `com.swifthook.app`
- Ensure proper provisioning profile is selected

#### 3. Build and Archive
- Select "Any iOS Device" as destination
- Product → Archive
- Follow Organizer prompts for distribution

## App Store Connect Configuration

### Required Metadata
- **App Name**: SwiftHook
- **Subtitle**: Modern Dating Redefined
- **Category**: Social Networking
- **Age Rating**: 17+ (Unrestricted Web Access)
- **Keywords**: dating, relationships, singles, match, chat, video, authentic, location, interests, social

### Privacy Information
- **Location**: Used for showing nearby matches
- **Camera**: Used for profile photos and videos
- **Microphone**: Used for video recording
- **Photo Library**: Used for selecting profile pictures

### App Review Information
- **Demo Account**: Provide test credentials for review
- **Review Notes**: Explain video profile and location features
- **Contact Information**: Support email and phone

## Pre-Submission Checklist

### Technical Requirements
- [ ] App builds successfully for iOS 17.0+
- [ ] All dependencies resolved via Swift Package Manager
- [ ] Production API endpoints configured
- [ ] Code signing certificates valid
- [ ] Provisioning profiles up to date

### App Store Guidelines Compliance
- [ ] Privacy policy implemented and linked
- [ ] Location services usage clearly explained
- [ ] Camera/microphone permissions properly requested
- [ ] User-generated content moderation considered
- [ ] Age verification for dating app compliance

### Quality Assurance
- [ ] Tested on multiple device sizes (iPhone, iPad)
- [ ] Performance testing completed
- [ ] Memory leak testing performed
- [ ] Network error handling verified
- [ ] Location services tested

## Common Issues and Solutions

### Build Failures
- **Missing Dependencies**: Run `xcodebuild -resolvePackageDependencies`
- **Signing Issues**: Verify certificates in Keychain Access
- **Provisioning Problems**: Check App Store Connect for profile status

### App Store Rejection Prevention
- **Age Rating**: Ensure 17+ rating for dating app
- **Privacy Policy**: Must be accessible and comprehensive
- **User Safety**: Implement reporting and blocking features
- **Content Guidelines**: No inappropriate content in demo data

## Monitoring and Analytics

### Recommended Integrations
- **Firebase Crashlytics**: Crash reporting
- **Firebase Analytics**: User behavior tracking
- **App Store Connect Analytics**: Download and usage metrics

### Performance Monitoring
- Monitor app startup time
- Track API response times
- Monitor memory usage patterns
- Watch for location service battery impact

## Post-Launch Considerations

### Continuous Integration
- Set up automated testing with Xcode Cloud
- Implement automated builds for pull requests
- Configure automatic TestFlight uploads

### Version Management
- Use semantic versioning (1.0.0)
- Maintain changelog for releases
- Plan regular update cycles

### User Feedback
- Monitor App Store reviews
- Implement in-app feedback collection
- Track user engagement metrics

## Support Information

### Documentation
- **API Documentation**: Available at https://api.swifthook.com/docs
- **Privacy Policy**: https://www.swifthook.com/privacy
- **Terms of Service**: https://www.swifthook.com/terms

### Contact
- **Developer Support**: developer@swifthook.com
- **User Support**: support@swifthook.com
- **Marketing**: https://www.swifthook.com

---

## Deployment Summary

The SwiftHook iOS application is now fully configured for App Store deployment with:

✅ **Complete Xcode Project Setup**
- iOS 17.0+ deployment target
- Swift Package Manager dependencies configured
- Optimized build settings for release

✅ **Production-Ready Configuration**
- API endpoints updated to production URLs
- Proper app permissions and privacy descriptions
- Code signing and provisioning profile support

✅ **Automated Deployment Pipeline**
- Fastlane configuration for TestFlight and App Store
- Comprehensive App Store metadata
- Automated build and upload processes

✅ **App Store Compliance**
- Privacy policy and terms of service links
- Age-appropriate content rating
- Required permissions clearly described

The application is ready for immediate deployment to TestFlight for beta testing or direct submission to the App Store for review.

**Next Steps:**
1. Configure your Apple Developer certificates
2. Run `fastlane beta` for TestFlight deployment
3. Test thoroughly with beta users
4. Run `fastlane release` for App Store submission

**Estimated Timeline:**
- TestFlight Beta: Same day
- App Store Review: 1-3 business days
- Public Release: Upon approval