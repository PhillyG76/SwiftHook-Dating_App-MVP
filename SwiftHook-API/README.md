# SwiftHook Dating App API

Enterprise-ready Node.js API for the SwiftHook dating app with PostgreSQL database, real-time chat, and media processing.

## Features

- **Authentication**: JWT-based auth with OTP verification
- **Profile Management**: Create/update profiles with media uploads
- **Geofencing**: US contiguous states only for interactions
- **Real-time Chat**: WebSocket support with typing indicators
- **Media Processing**: Image optimization (Sharp) and video transcoding (FFmpeg)
- **Rate Limiting**: Prevents abuse with configurable limits
- **Content Moderation**: Basic profanity filtering and text sanitization
- **File Cleanup**: Automated cleanup of orphaned media files

## Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL 14+
- FFmpeg (for video processing)

### Installation

```bash
# Clone and install dependencies
cd SwiftHook-API
npm install

# Create uploads directory
mkdir -p uploads
chmod 755 uploads

# Set environment variables
export DATABASE_URL="postgresql://username:password@localhost:5432/swifthook"
export JWT_SECRET="your-super-secret-jwt-key-change-in-production"
export PORT=4000
```

### Database Setup

```bash
# Create database
createdb swifthook

# Apply schema
psql "$DATABASE_URL" -f db/schema.sql

# Seed interests data
psql "$DATABASE_URL" -f db/seed_interests.sql
```

### Start Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:4000`

## API Endpoints

### Public Endpoints

- `GET /health` - Health check
- `GET /interests` - Get all 15 fixed interests
- `POST /auth/request-otp` - Request OTP (stub implementation)
- `POST /auth/verify-otp` - Verify OTP and get JWT token
- `GET /explore` - Browse profiles (no auth required)

### Protected Endpoints (Require JWT Bearer Token)

- `POST /profiles` - Create/update profile
- `GET /profiles/me` - Get own profile
- `POST /likes` - Like a profile (rate limited: 120/min)
- `POST /unlike` - Remove like and any match
- `GET /matches` - Get all matches
- `POST /block` - Block a profile (rate limited: 30/min)
- `POST /chat/send` - Send message (rate limited: 300/min)
- `GET /chat/history` - Get chat history
- `POST /upload/selfie` - Upload selfie image
- `POST /upload/video` - Upload intro video

## WebSocket API

Connect to same origin with WebSocket protocol:

```javascript
const ws = new WebSocket('ws://localhost:4000');

// Authenticate
ws.send(JSON.stringify({
  type: 'hello',
  token: 'your-jwt-token'
}));

// Send typing indicator
ws.send(JSON.stringify({
  type: 'typing',
  matchId: 123,
  isTyping: true
}));
```

## Geofencing

All interactions (likes, matches, chat) are restricted to users within the contiguous United States:
- Latitude: 24.396308 to 49.384358
- Longitude: -124.848974 to -66.885444

Users outside this area can still browse profiles but cannot interact.

## Media Processing

### Images (Selfies)
- Max size: 10MB
- Formats: JPEG, PNG, WebP
- Automatically resized to max 1440px (long edge)
- Metadata stripped for privacy
- Old images automatically deleted

### Videos (Intro)
- Max size: 25MB
- Max duration: 10 seconds
- Formats: MP4, MOV
- Transcoded to H.264/AAC, 720p, 30fps
- Frame rate validated (24-30 FPS)
- Old videos automatically deleted

## Content Moderation

- Basic profanity filtering on text inputs
- HTML tag stripping
- URL filtering
- Control character removal
- Length limits enforced

## Rate Limiting

- Likes: 120 requests per minute per user
- Blocks: 30 requests per minute per user
- Chat: 300 requests per minute per user

## Automated Cleanup

Daily cleanup job (midnight UTC) removes orphaned media files not referenced in the database.

## Security Features

- Helmet.js for security headers
- CORS protection
- JWT token validation
- SQL injection protection via parameterized queries
- File upload validation
- Geolocation verification

## Environment Variables

```bash
# Required
DATABASE_URL=postgresql://username:password@localhost:5432/swifthook
JWT_SECRET=your-super-secret-key-minimum-32-characters

# Optional
PORT=4000
NODE_ENV=production
```

## Production Deployment

1. Set strong JWT secret (minimum 32 characters)
2. Use SSL/HTTPS in production
3. Configure PostgreSQL with proper indexes
4. Set up file storage (S3/CloudFront for scalability)
5. Configure rate limiting based on usage patterns
6. Set up monitoring and logging
7. Use PM2 or similar for process management

## Database Schema

The app uses 7 main tables:
- `users` - Basic user authentication
- `profiles` - User profiles with location data
- `interests` - Fixed list of 15 interests
- `profile_interests` - Many-to-many relationship
- `likes` - User likes (one-way)
- `matches` - Mutual likes (bidirectional)
- `messages` - Chat messages
- `blocks` - User blocks

## Testing

```bash
# Health check
curl http://localhost:4000/health

# Get interests
curl http://localhost:4000/interests

# Test authentication
curl -X POST http://localhost:4000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","otp":"123456"}'
```

## Architecture Notes

- RESTful API design with consistent error responses
- WebSocket for real-time features (typing indicators, online status)
- Optimized database queries with proper indexing
- Horizontal scaling ready (stateless design)
- Media processing offloaded to background where possible
- Comprehensive input validation and sanitization

For mobile app integration, see the iOS and Android projects that consume this API.