# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with the SwiftHook-iOS dating app project.

## Project Overview

SwiftHook is a modern iOS dating application built with SwiftUI. The app focuses on creating meaningful connections through an intuitive and engaging user interface.

## Architecture

**iOS App (SwiftUI)**
- Native iOS application built with SwiftUI framework
- Modern declarative UI patterns
- MVVM architecture for clean separation of concerns
- Core Data for local data persistence

## Project Structure

```
SwiftHook-iOS/
├── SwiftHook/                 # Main app source code
│   ├── Views/                 # SwiftUI views and UI components
│   ├── Models/                # Data models and business logic
│   ├── ViewModels/           # View models for MVVM pattern
│   ├── Services/             # API services and networking
│   ├── Utilities/            # Helper functions and extensions
│   └── Resources/            # Assets, colors, fonts
├── SwiftHook.xcodeproj/      # Xcode project file
├── fastlane/                 # iOS deployment automation
├── .github/                  # GitHub Actions CI/CD
├── deploy.sh                 # Deployment script
├── DEPLOYMENT_GUIDE.md       # Deployment instructions
├── ExportOptions.plist       # App Store export configuration
└── README.md                 # Project documentation
```

## Development Commands

### Setup and Installation
```bash
# Open project in Xcode
open SwiftHook.xcodeproj

# Install dependencies (if using CocoaPods)
pod install

# Install fastlane (for deployment)
sudo gem install fastlane
```

### Building and Running
```bash
# Build the project
xcodebuild -project SwiftHook.xcodeproj -scheme SwiftHook -configuration Debug build

# Run tests
xcodebuild test -project SwiftHook.xcodeproj -scheme SwiftHook -destination 'platform=iOS Simulator,name=iPhone 15'

# Clean build folder
xcodebuild clean -project SwiftHook.xcodeproj
```

### Deployment

#### Using Fastlane
```bash
# Navigate to project directory
cd SwiftHook-iOS

# Deploy to TestFlight
fastlane beta

# Deploy to App Store
fastlane release

# Build for distribution
fastlane build_for_release
```

#### Manual Deployment
```bash
# Run deployment script
./deploy.sh

# Build archive for App Store
xcodebuild archive -project SwiftHook.xcodeproj -scheme SwiftHook -archivePath SwiftHook.xcarchive

# Export IPA for App Store
xcodebuild -exportArchive -archivePath SwiftHook.xcarchive -exportPath . -exportOptionsPlist ExportOptions.plist
```

## Key Features

**Core Dating Features**
- User profiles with photos and preferences
- Swipe-based matching system
- Real-time messaging
- Location-based discovery
- User verification system

**Technical Features**
- SwiftUI declarative UI
- Core Data persistence
- Push notifications
- Image caching and optimization
- Network layer with API integration

## Configuration Files

### ExportOptions.plist
Contains App Store export configuration including:
- Distribution method
- Team ID and provisioning profiles
- App thinning options
- Bitcode settings

### fastlane/Fastfile
Automated deployment lanes:
- `beta`: Deploy to TestFlight
- `release`: Deploy to App Store
- `build_for_release`: Create distribution build

## Testing Strategy

### Unit Tests
- Model validation tests
- Business logic tests
- API service tests

### UI Tests
- User flow automation
- Critical path testing
- Accessibility testing

### Manual Testing
```bash
# Run specific test suite
xcodebuild test -project SwiftHook.xcodeproj -scheme SwiftHook -only-testing:SwiftHookTests

# Run UI tests
xcodebuild test -project SwiftHook.xcodeproj -scheme SwiftHook -only-testing:SwiftHookUITests
```

## Deployment Checklist

**Pre-Release**
- [ ] Update version number in project settings
- [ ] Update build number for App Store submission
- [ ] Test on physical devices
- [ ] Verify all features work offline/online
- [ ] Check app permissions and privacy settings
- [ ] Validate App Store metadata and screenshots

**Release Process**
- [ ] Archive build with release configuration
- [ ] Upload to App Store Connect
- [ ] Submit for App Review
- [ ] Monitor crash reports and user feedback

## Development Guidelines

**Code Style**
- Follow Swift API Design Guidelines
- Use SwiftUI best practices
- Implement proper error handling
- Write clear, documented code

**Architecture**
- Maintain MVVM separation
- Use dependency injection
- Keep views lightweight
- Implement proper data flow

## Security Considerations

- Implement proper authentication
- Secure API communications (HTTPS)
- Protect user privacy and data
- Follow App Store security requirements
- Implement proper session management

## Performance Optimization

- Optimize image loading and caching
- Implement lazy loading for large data sets
- Monitor memory usage and CPU performance
- Use appropriate data structures
- Implement efficient networking patterns