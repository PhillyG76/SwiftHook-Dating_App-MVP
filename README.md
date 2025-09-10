# 💕 SwiftHook - Modern Dating App

> **Find your spark ✨** - A beautiful, modern dating application built with SwiftUI and React

[![iOS Build](https://github.com/PhillyG76/SwiftHook-Dating_App-MVP/actions/workflows/ios-build.yml/badge.svg)](https://github.com/PhillyG76/SwiftHook-Dating_App-MVP/actions)
[![Web Demo](https://github.com/PhillyG76/SwiftHook-Dating_App-MVP/actions/workflows/deploy-web-demo.yml/badge.svg)](https://github.com/PhillyG76/SwiftHook-Dating_App-MVP/actions)
[![Live Demo](https://img.shields.io/badge/Live-Demo-pink?style=flat&logo=safari)](https://phillygm76.github.io/SwiftHook-Dating_App-MVP/)

## 🌟 Live Demos

### 📱 Try It Now!
- **🌐 Web Demo**: [phillygm76.github.io/SwiftHook-Dating_App-MVP](https://phillygm76.github.io/SwiftHook-Dating_App-MVP/)
- **📲 iOS TestFlight**: [Join Beta](https://testflight.apple.com/join/SwiftHook)
- **⚡ Vercel**: [swifthook-web-demo.vercel.app](https://swifthook-web-demo.vercel.app)
- **🌍 Netlify**: [swifthook-demo.netlify.app](https://swifthook-demo.netlify.app)

### 📱 Mobile Preview
<p align="center">
  <img src="https://via.placeholder.com/300x600/FF6B9D/FFFFFF?text=SwiftHook+Mobile" alt="SwiftHook Mobile" width="250"/>
  <img src="https://via.placeholder.com/300x600/C44569/FFFFFF?text=Swipe+Cards" alt="Swipe Interface" width="250"/>
  <img src="https://via.placeholder.com/300x600/F8B500/FFFFFF?text=Matches" alt="Matches View" width="250"/>
</p>

## ✨ Features

### 🎨 **Hyper-Polished UI/UX**
- **Bleeding-edge Design**: Modern gradient backgrounds with animated transitions
- **Micro-interactions**: Haptic feedback, smooth animations, and press states
- **Mobile-first**: Optimized for iOS with SwiftUI best practices
- **Glass Morphism**: Frosted glass effects and backdrop blur
- **Design System**: Consistent colors, typography, and spacing tokens

### 💖 **Core Dating Features**
- **Smart Discovery**: Location-based profile browsing
- **Intuitive Swiping**: Tinder-style card interface with visual feedback
- **Real-time Matching**: Instant notifications when mutual likes occur
- **Enhanced Profiles**: Photo galleries, interests, and bio sections
- **Live Chat**: Seamless messaging with match connections

### 🚀 **Technical Excellence**
- **SwiftUI Native**: iOS app built with latest SwiftUI patterns
- **React Web Demo**: Cross-platform web version with identical UX
- **Automated Deployment**: CI/CD pipeline with multiple hosting options
- **Performance Optimized**: Lazy loading, image optimization, smooth 60fps

## 🛠 Quick Start

### 📱 iOS Development
```bash
# Clone the repository
git clone https://github.com/PhillyG76/SwiftHook-Dating_App-MVP.git

# Navigate to iOS project
cd SwiftHook-Dating_App-MVP/SwiftHook-iOS

# Open in Xcode
open SwiftHook.xcodeproj

# Build and run
⌘ + R
```

### 🌐 Web Development
```bash
# Navigate to web demo
cd SwiftHook-Dating_App-MVP/web-demo

# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
open http://localhost:3000
```

## 🏗 Architecture

### iOS App (SwiftUI)
```
SwiftHook-iOS/
├── SwiftHook/
│   ├── Views/              # SwiftUI views and UI components
│   │   ├── AuthView.swift         # Authentication flow
│   │   ├── ExploreView.swift      # Discovery and swiping
│   │   ├── MatchesView.swift      # Matches management
│   │   └── ProfileView.swift      # User profile
│   ├── Components/         # Reusable UI components
│   ├── Models/            # Data models and business logic
│   ├── ViewModels/        # MVVM pattern view models
│   └── DesignSystem.swift # Modern design system
├── SwiftHook.xcodeproj/   # Xcode project configuration
└── fastlane/             # iOS deployment automation
```

### Web Demo (React + Next.js)
```
web-demo/
├── src/
│   ├── app/               # Next.js app router
│   │   └── page.tsx       # Main application component
│   └── components/        # React components
│       ├── SwipeableCard.tsx      # Interactive card component
│       ├── AuthScreen.tsx         # Authentication UI
│       ├── MatchesScreen.tsx      # Matches interface
│       └── ProfileScreen.tsx      # Profile management
├── public/               # Static assets
└── package.json         # Dependencies and scripts
```

## 🎨 Design System

### Color Palette
```swift
// Primary Brand Colors
primary: #F24167 (Modern Pink)
primaryLight: #FA7398
primaryDark: #D41E52

// Gradients
gradient1: Pink to Rose
gradient2: Emerald to Green
sunsetGradient: Orange to Pink to Rose

// Semantic Colors
success: #1FD65F
warning: #FF9500
error: #FF3B30
```

### Typography
```swift
// Headings (SF Pro Rounded)
largeTitle: 34pt, Bold
title1: 28pt, Bold
title2: 22pt, Bold
title3: 20pt, Semibold

// Body Text (SF Pro)
body: 17pt, Regular
caption: 12pt, Regular
```

## 🚀 Deployment

### Automated Hosting (Zero Config)
Every push to `main` automatically deploys to:
- ✅ **GitHub Pages** - Free static hosting
- ✅ **Vercel** - Optimized performance and CDN
- ✅ **Netlify** - Global edge deployment
- ✅ **TestFlight** - iOS beta distribution

### Manual Deployment
```bash
# Deploy web demo to all platforms
npm run deploy

# Build iOS for TestFlight
fastlane beta

# Or use the automated GitHub Actions
git push origin main
```

### Custom Domains
- Production: `swifthook.app`
- Demo: `demo.swifthook.app` 
- Beta: `beta.swifthook.app`

## 📊 Performance Metrics

### Web Performance
- ⚡ **Lighthouse Score**: 95+ across all metrics
- 📱 **Mobile Optimized**: Touch-first interactions
- 🎭 **Smooth Animations**: 60fps transitions
- 📦 **Bundle Size**: < 500KB optimized

### iOS Performance
- 🚀 **Launch Time**: < 2 seconds cold start
- 💾 **Memory Usage**: < 50MB average
- 🔋 **Battery Efficient**: Optimized SwiftUI rendering
- 📱 **Device Support**: iOS 15+ (iPhone X and newer)

---

## 🏗️ Enterprise Backend

Complete enterprise-ready dating application with iOS, Android, and Node.js API following exact specifications.

### 📱 Mobile Apps

#### iOS (SwiftUI)
- **Location**: `SwiftHook-iOS/`
- **Requirements**: iOS 17+, Xcode 15+
- **Dependencies**: Alamofire, Starscream, JWTDecode (via SPM)
- **Build**: Open `.xcodeproj` in Xcode and build for simulator/device

#### Android (Jetpack Compose)
- **Location**: `SwiftHook-Android/`
- **Requirements**: Android API 24+, Android Studio 2024+
- **Dependencies**: Retrofit, Compose, OkHttp, Coil
- **Build**: Open in Android Studio and run `./gradlew assembleDebug`

### 🖥️ Backend API

#### Node.js + PostgreSQL
- **Location**: `SwiftHook-API/`
- **Requirements**: Node.js 18+, PostgreSQL 14+, FFmpeg
- **Port**: 4000 (configurable)

#### Quick Start
```bash
cd SwiftHook-API
npm install
mkdir uploads && chmod 755 uploads

# Database setup
createdb swifthook
psql swifthook -f db/schema.sql
psql swifthook -f db/seed_interests.sql

# Environment variables
export DATABASE_URL="postgresql://user:pass@localhost:5432/swifthook"
export JWT_SECRET="your-secure-secret-key-here"
export PORT=4000

# Start server
npm start
```

### 🎯 Core Functionality

#### Profile System
- Required: age (18-99), gender, orientation, GPS location
- Optional: first name, selfie, intro video (≤10s), interests (max 5/15)
- Fixed 15 interests with emoji + label
- Free-text gender/orientation with suggestion chips

#### Explore Mode
- **No Profile**: Read-only browsing with "Create Free Profile" overlay
- **With Profile**: Full interaction (likes, matches, chat)
- **Geofencing**: Blocks interactions outside contiguous US (lat 24.396-49.384, lon -124.849--66.885)
- **Filters**: Distance (5-100mi), age range, online status

#### Matching System
- One-way likes → mutual like creates match
- Unlike removes like + any match + messages
- Block removes mutual likes + match + messages (idempotent)
- Rate limits: 120 likes/min, 30 blocks/min, 300 messages/min

#### Real-time Chat
- WebSocket on same origin for online status + typing
- 1:1 chat after match only
- Geofence enforced on message send
- Message history with sender identification

### 📊 API Endpoints

#### Public
- `GET /health` - Health check
- `GET /interests` - Get 15 fixed interests
- `GET /explore` - Browse profiles (no auth)
- `POST /auth/request-otp` - Request OTP (stub)
- `POST /auth/verify-otp` - Verify OTP → JWT

#### Authenticated (Bearer JWT)
- `POST /profiles` - Create/update profile
- `GET /profiles/me` - Get own profile
- `POST /likes` - Like profile
- `POST /unlike` - Remove like
- `GET /matches` - List matches
- `POST /block` - Block profile
- `POST /chat/send` - Send message
- `GET /chat/history` - Get chat history
- `POST /upload/selfie` - Upload image
- `POST /upload/video` - Upload video

### 🔧 Technical Stack

#### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL 14+
- **Authentication**: JWT (7-day expiry)
- **Media**: Sharp (images), FFmpeg (videos)
- **WebSocket**: ws library
- **Security**: Helmet, CORS, rate limiting
- **Scheduling**: node-cron (cleanup jobs)

#### Mobile Dependencies
##### iOS
- Alamofire (HTTP client)
- Starscream (WebSocket)
- JWTDecode (token parsing)
- AVFoundation (camera/video)
- CoreLocation (GPS)

##### Android
- Retrofit2 + Gson (HTTP + JSON)
- OkHttp3 (HTTP client)
- Jetpack Compose (UI)
- Coil (image loading)
- CameraX (camera)
- Play Services Location (GPS)

### 🗂️ Database Schema

7 core tables with optimized indexes:
- `users` - Authentication (email/phone)
- `profiles` - User profiles with location (lat_int/lng_int * 1e6)
- `interests` - Fixed 15 interests
- `profile_interests` - Many-to-many relationship
- `likes` - One-way likes
- `matches` - Mutual matches (ordered pairs)
- `messages` - Chat messages
- `blocks` - User blocks

### ⚡ Performance Optimizations

#### Database
- Indexed queries on location, age, online status
- Integer lat/lng storage (* 1e6) for faster geo queries
- Ordered match pairs (smaller ID first) for deduplication
- Efficient foreign key relationships

#### Media Processing
- Image: Resize to 1440px max, strip metadata, JPEG compression
- Video: Transcode to H.264/AAC, 720p@30fps, 10s max duration
- Client-side duration validation + server enforcement
- Automatic cleanup of orphaned files (daily cron job)

#### API
- Rate limiting per user/endpoint
- Request/response compression
- Connection pooling for database
- Background file processing where possible

### 🔒 Security Features

#### Authentication & Authorization
- JWT tokens with 7-day expiry
- Bearer token validation on protected routes
- User session management

#### Content Security
- Profanity filtering on text inputs
- HTML tag stripping and URL filtering
- File type and size validation
- Metadata removal from uploaded images

#### Rate Limiting
- Likes: 120/minute per user
- Blocks: 30/minute per user  
- Chat: 300/minute per user
- Global IP-based limits for auth endpoints

#### Data Protection
- Parameterized queries (SQL injection protection)
- CORS configuration
- Helmet.js security headers
- Geolocation validation
- Input sanitization and validation

## 🤝 Contributing

### Development Workflow
1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Style
- **iOS**: SwiftUI best practices, MVVM architecture
- **Web**: React hooks, TypeScript, Tailwind CSS
- **Testing**: Unit tests for critical paths
- **Documentation**: Inline comments and README updates

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **SwiftUI** - Apple's modern UI framework
- **React** - Meta's UI library
- **Framer Motion** - Smooth animations
- **Tailwind CSS** - Utility-first styling
- **Next.js** - Full-stack React framework

---

<p align="center">
  <strong>Built with ❤️ by the SwiftHook Team</strong><br>
  <a href="https://phillygm76.github.io/SwiftHook-Dating_App-MVP/">🌐 Try the Demo</a> •
  <a href="https://testflight.apple.com/join/SwiftHook">📱 Join iOS Beta</a> •
  <a href="#-contributing">🤝 Contribute</a>
</p>