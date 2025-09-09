const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const sharp = require('sharp');
const ffmpeg = require('fluent-ffmpeg');
const cron = require('node-cron');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');
const WebSocket = require('ws');
const http = require('http');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/swifthook'
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static('uploads'));

// Rate limiting
const likeLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 120, // 120 requests per minute
  keyGenerator: (req) => req.userId || req.ip,
  standardHeaders: true,
  legacyHeaders: false,
});

const blockLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute
  keyGenerator: (req) => req.userId || req.ip,
});

const chatLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 300, // 300 requests per minute
  keyGenerator: (req) => req.userId || req.ip,
});

// File upload configuration
const upload = multer({
  dest: 'temp/',
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB max
  },
});

// Profanity filter
const badWords = [
  'fuck', 'shit', 'asshole', 'bitch', 'cunt', 'dick', 'piss', 'pussy', 'bastard',
  'damn', 'hell', 'crap', 'fag', 'whore', 'slut', 'retard', 'nigger', 'spic'
];
const badWordsRegex = new RegExp(badWords.join('|'), 'gi');

// Utility functions
function sanitizeText(text) {
  if (!text) return null;
  text = text.trim().replace(/\s+/g, ' ');
  if (text.length < 1 || text.length > 32) return null;
  if (/[\x00-\x1F\x7F]/.test(text) || /<[^>]*>/.test(text) || /https?:\/\/\S+/.test(text) || badWordsRegex.test(text)) {
    return null;
  }
  return text;
}

function isInUSContiguous(lat, lng) {
  return lat >= 24.396308 && lat <= 49.384358 && lng >= -124.848974 && lng <= -66.885444;
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 3958.8; // Earth radius in miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Auth middleware
const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default-secret-change-in-production');
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Public endpoints
app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.get('/interests', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, label, emoji FROM interests ORDER BY id');
    res.json({ items: rows });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/auth/request-otp', async (req, res) => {
  const { email, phone } = req.body;
  
  if (!email && !phone) {
    return res.status(400).json({ error: 'Email or phone required' });
  }
  
  // Stub implementation - in production, would send actual OTP
  res.json({ ok: true });
});

app.post('/auth/verify-otp', async (req, res) => {
  const { email, phone, otp } = req.body;
  
  if (!otp || otp !== '123456') { // Stub validation
    return res.status(400).json({ error: 'Invalid OTP' });
  }
  
  try {
    let user;
    const identifier = email || phone;
    
    // Check if user exists
    const { rows } = await pool.query(
      'SELECT id FROM users WHERE email = $1 OR phone = $1', 
      [identifier]
    );
    
    if (rows.length > 0) {
      user = rows[0];
    } else {
      // Create new user
      const result = await pool.query(
        'INSERT INTO users (email, phone) VALUES ($1, $2) RETURNING id',
        [email, phone]
      );
      user = result.rows[0];
    }
    
    const token = jwt.sign(
      { userId: user.id }, 
      process.env.JWT_SECRET || 'default-secret-change-in-production',
      { expiresIn: '7d' }
    );
    
    res.json({ token });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Explore endpoint (no auth required)
app.get('/explore', async (req, res) => {
  const { lat, lng, radiusMi = 25, ageMin = 21, ageMax = 35, onlineOnly = false } = req.query;
  
  if (!lat || !lng) {
    return res.status(400).json({ error: 'Location required' });
  }
  
  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);
  
  if (!isInUSContiguous(latitude, longitude)) {
    return res.json({ 
      items: [], 
      note: 'Your location is outside the contiguous U.S. Explore only.' 
    });
  }
  
  try {
    let query = `
      SELECT p.id, p.first_name, p.selfie_url, p.city, p.online_now,
             p.lat_int, p.lng_int
      FROM profiles p
      WHERE p.age >= $1 AND p.age <= $2
    `;
    const params = [parseInt(ageMin), parseInt(ageMax)];
    
    if (onlineOnly === 'true') {
      query += ' AND p.online_now = true';
    }
    
    query += ' ORDER BY p.created_at DESC LIMIT 50';
    
    const { rows } = await pool.query(query, params);
    
    const cards = rows
      .map(row => {
        const profileLat = row.lat_int / 1e6;
        const profileLng = row.lng_int / 1e6;
        const distance = calculateDistance(latitude, longitude, profileLat, profileLng);
        
        if (distance <= parseFloat(radiusMi)) {
          return {
            id: row.id,
            firstName: row.first_name || 'Anonymous',
            selfieUrl: row.selfie_url,
            city: row.city || 'Unknown',
            distanceMi: Math.round(distance),
            onlineNow: row.online_now
          };
        }
        return null;
      })
      .filter(card => card !== null);
    
    res.json({ items: cards });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Protected endpoints
app.post('/profiles', auth, async (req, res) => {
  const { firstName, age, gender, orientation, selfieUrl, videoUrl, city, lat, lng, interests = [] } = req.body;
  
  if (!age || age < 18 || age > 99) {
    return res.status(400).json({ error: 'Age must be between 18-99' });
  }
  
  if (!lat || !lng) {
    return res.status(400).json({ error: 'Location required' });
  }
  
  if (!isInUSContiguous(parseFloat(lat), parseFloat(lng))) {
    return res.status(403).json({ error: 'Location outside contiguous U.S.' });
  }
  
  const sanitizedGender = sanitizeText(gender);
  const sanitizedOrientation = sanitizeText(orientation);
  const sanitizedFirstName = firstName ? sanitizeText(firstName) : null;
  const sanitizedCity = city ? sanitizeText(city) : null;
  
  if (!sanitizedGender || !sanitizedOrientation) {
    return res.status(400).json({ error: 'Invalid gender or orientation' });
  }
  
  if (interests.length > 5) {
    return res.status(400).json({ error: 'Maximum 5 interests allowed' });
  }
  
  try {
    const latInt = Math.round(parseFloat(lat) * 1e6);
    const lngInt = Math.round(parseFloat(lng) * 1e6);
    
    // Upsert profile
    const { rows } = await pool.query(`
      INSERT INTO profiles (user_id, first_name, age, gender, orientation, selfie_url, video_url, city, lat_int, lng_int)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (user_id) DO UPDATE SET
        first_name = EXCLUDED.first_name,
        age = EXCLUDED.age,
        gender = EXCLUDED.gender,
        orientation = EXCLUDED.orientation,
        selfie_url = EXCLUDED.selfie_url,
        video_url = EXCLUDED.video_url,
        city = EXCLUDED.city,
        lat_int = EXCLUDED.lat_int,
        lng_int = EXCLUDED.lng_int,
        updated_at = NOW()
      RETURNING id
    `, [req.userId, sanitizedFirstName, age, sanitizedGender, sanitizedOrientation, selfieUrl, videoUrl, sanitizedCity, latInt, lngInt]);
    
    const profileId = rows[0].id;
    
    // Update interests
    await pool.query('DELETE FROM profile_interests WHERE profile_id = $1', [profileId]);
    
    if (interests.length > 0) {
      const interestValues = interests.map((interestId, index) => 
        `($1, $${index + 2})`
      ).join(',');
      
      await pool.query(
        `INSERT INTO profile_interests (profile_id, interest_id) VALUES ${interestValues}`,
        [profileId, ...interests]
      );
    }
    
    res.json({ ok: true, profileId });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/profiles/me', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT p.*, array_agg(pi.interest_id) as interests
      FROM profiles p
      LEFT JOIN profile_interests pi ON p.id = pi.profile_id
      WHERE p.user_id = $1
      GROUP BY p.id
    `, [req.userId]);
    
    if (rows.length === 0) {
      return res.json(null);
    }
    
    const profile = rows[0];
    profile.lat = profile.lat_int / 1e6;
    profile.lng = profile.lng_int / 1e6;
    profile.interests = profile.interests.filter(id => id !== null);
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/likes', [auth, likeLimit], async (req, res) => {
  const { targetProfileId, lat, lng } = req.body;
  
  if (!lat || !lng) {
    return res.status(400).json({ error: 'Location required' });
  }
  
  if (!isInUSContiguous(parseFloat(lat), parseFloat(lng))) {
    return res.status(403).json({ error: 'Location outside contiguous U.S.' });
  }
  
  try {
    // Get liker's profile
    const { rows: likerRows } = await pool.query('SELECT id FROM profiles WHERE user_id = $1', [req.userId]);
    if (likerRows.length === 0) {
      return res.status(400).json({ error: 'Profile not found' });
    }
    
    const likerProfileId = likerRows[0].id;
    
    if (likerProfileId === parseInt(targetProfileId)) {
      return res.status(400).json({ error: 'Cannot like yourself' });
    }
    
    // Check if already liked
    const { rows: existingLike } = await pool.query(
      'SELECT id FROM likes WHERE liker_profile_id = $1 AND liked_profile_id = $2',
      [likerProfileId, targetProfileId]
    );
    
    if (existingLike.length > 0) {
      return res.json({ ok: true, matchCreated: false });
    }
    
    // Check if blocked
    const { rows: blocked } = await pool.query(`
      SELECT 1 FROM blocks 
      WHERE (blocker_profile_id = $1 AND blocked_profile_id = $2)
         OR (blocker_profile_id = $2 AND blocked_profile_id = $1)
    `, [likerProfileId, targetProfileId]);
    
    if (blocked.length > 0) {
      return res.status(403).json({ error: 'Cannot like this profile' });
    }
    
    // Insert like
    await pool.query(
      'INSERT INTO likes (liker_profile_id, liked_profile_id) VALUES ($1, $2)',
      [likerProfileId, targetProfileId]
    );
    
    // Check for mutual like
    const { rows: mutualLike } = await pool.query(
      'SELECT id FROM likes WHERE liker_profile_id = $1 AND liked_profile_id = $2',
      [targetProfileId, likerProfileId]
    );
    
    if (mutualLike.length > 0) {
      // Create match (ordered pair: smaller id first)
      const aProfileId = Math.min(likerProfileId, parseInt(targetProfileId));
      const bProfileId = Math.max(likerProfileId, parseInt(targetProfileId));
      
      const { rows: matchRows } = await pool.query(
        'INSERT INTO matches (a_profile_id, b_profile_id) VALUES ($1, $2) RETURNING id',
        [aProfileId, bProfileId]
      );
      
      return res.json({ ok: true, matchCreated: true, matchId: matchRows[0].id });
    }
    
    res.json({ ok: true, matchCreated: false });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/unlike', auth, async (req, res) => {
  const { targetProfileId } = req.body;
  
  try {
    const { rows: likerRows } = await pool.query('SELECT id FROM profiles WHERE user_id = $1', [req.userId]);
    if (likerRows.length === 0) {
      return res.status(400).json({ error: 'Profile not found' });
    }
    
    const likerProfileId = likerRows[0].id;
    
    // Remove like
    await pool.query(
      'DELETE FROM likes WHERE liker_profile_id = $1 AND liked_profile_id = $2',
      [likerProfileId, targetProfileId]
    );
    
    // Delete match and messages if exists
    const aProfileId = Math.min(likerProfileId, parseInt(targetProfileId));
    const bProfileId = Math.max(likerProfileId, parseInt(targetProfileId));
    
    const { rows: matchRows } = await pool.query(
      'DELETE FROM matches WHERE a_profile_id = $1 AND b_profile_id = $2 RETURNING id',
      [aProfileId, bProfileId]
    );
    
    if (matchRows.length > 0) {
      await pool.query('DELETE FROM messages WHERE match_id = $1', [matchRows[0].id]);
    }
    
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/matches', auth, async (req, res) => {
  try {
    const { rows: profileRows } = await pool.query('SELECT id FROM profiles WHERE user_id = $1', [req.userId]);
    if (profileRows.length === 0) {
      return res.json({ items: [] });
    }
    
    const profileId = profileRows[0].id;
    
    const { rows } = await pool.query(`
      SELECT m.id as match_id,
             CASE 
               WHEN m.a_profile_id = $1 THEN p2.id
               ELSE p1.id
             END as peer_id,
             CASE 
               WHEN m.a_profile_id = $1 THEN p2.first_name
               ELSE p1.first_name
             END as peer_first_name,
             CASE 
               WHEN m.a_profile_id = $1 THEN p2.selfie_url
               ELSE p1.selfie_url
             END as peer_selfie_url,
             CASE 
               WHEN m.a_profile_id = $1 THEN p2.city
               ELSE p1.city
             END as peer_city
      FROM matches m
      JOIN profiles p1 ON m.a_profile_id = p1.id
      JOIN profiles p2 ON m.b_profile_id = p2.id
      WHERE m.a_profile_id = $1 OR m.b_profile_id = $1
      ORDER BY m.created_at DESC
    `, [profileId]);
    
    const items = rows.map(row => ({
      matchId: row.match_id,
      peer: {
        id: row.peer_id,
        firstName: row.peer_first_name || 'Anonymous',
        selfieUrl: row.peer_selfie_url,
        city: row.peer_city || 'Unknown'
      }
    }));
    
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/block', [auth, blockLimit], async (req, res) => {
  const { targetProfileId } = req.body;
  
  try {
    const { rows: blockerRows } = await pool.query('SELECT id FROM profiles WHERE user_id = $1', [req.userId]);
    if (blockerRows.length === 0) {
      return res.status(400).json({ error: 'Profile not found' });
    }
    
    const blockerProfileId = blockerRows[0].id;
    
    // Insert block (idempotent)
    await pool.query(`
      INSERT INTO blocks (blocker_profile_id, blocked_profile_id) 
      VALUES ($1, $2) 
      ON CONFLICT (blocker_profile_id, blocked_profile_id) DO NOTHING
    `, [blockerProfileId, targetProfileId]);
    
    // Remove mutual likes
    await pool.query(`
      DELETE FROM likes 
      WHERE (liker_profile_id = $1 AND liked_profile_id = $2)
         OR (liker_profile_id = $2 AND liked_profile_id = $1)
    `, [blockerProfileId, targetProfileId]);
    
    // Delete match and messages
    const aProfileId = Math.min(blockerProfileId, parseInt(targetProfileId));
    const bProfileId = Math.max(blockerProfileId, parseInt(targetProfileId));
    
    const { rows: matchRows } = await pool.query(
      'DELETE FROM matches WHERE a_profile_id = $1 AND b_profile_id = $2 RETURNING id',
      [aProfileId, bProfileId]
    );
    
    if (matchRows.length > 0) {
      await pool.query('DELETE FROM messages WHERE match_id = $1', [matchRows[0].id]);
    }
    
    res.json({ ok: true, blocked: true });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/chat/send', [auth, chatLimit], async (req, res) => {
  const { matchId, text, lat, lng } = req.body;
  
  if (!text || text.trim().length === 0) {
    return res.status(400).json({ error: 'Message text required' });
  }
  
  if (!lat || !lng) {
    return res.status(400).json({ error: 'Location required' });
  }
  
  if (!isInUSContiguous(parseFloat(lat), parseFloat(lng))) {
    return res.status(403).json({ error: 'Location outside contiguous U.S.' });
  }
  
  const sanitizedText = text.trim();
  if (sanitizedText.length > 500) {
    return res.status(400).json({ error: 'Message too long' });
  }
  
  if (badWordsRegex.test(sanitizedText)) {
    return res.status(400).json({ error: 'Message contains inappropriate content' });
  }
  
  try {
    const { rows: profileRows } = await pool.query('SELECT id FROM profiles WHERE user_id = $1', [req.userId]);
    if (profileRows.length === 0) {
      return res.status(400).json({ error: 'Profile not found' });
    }
    
    const senderProfileId = profileRows[0].id;
    
    // Verify match exists and sender is participant
    const { rows: matchRows } = await pool.query(
      'SELECT id FROM matches WHERE id = $1 AND (a_profile_id = $2 OR b_profile_id = $2)',
      [matchId, senderProfileId]
    );
    
    if (matchRows.length === 0) {
      return res.status(403).json({ error: 'Not authorized for this match' });
    }
    
    // Insert message
    const { rows: messageRows } = await pool.query(
      'INSERT INTO messages (match_id, sender_profile_id, text) VALUES ($1, $2, $3) RETURNING id',
      [matchId, senderProfileId, sanitizedText]
    );
    
    res.json({ ok: true, messageId: messageRows[0].id });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/chat/history', auth, async (req, res) => {
  const { matchId } = req.query;
  
  if (!matchId) {
    return res.status(400).json({ error: 'Match ID required' });
  }
  
  try {
    const { rows: profileRows } = await pool.query('SELECT id FROM profiles WHERE user_id = $1', [req.userId]);
    if (profileRows.length === 0) {
      return res.status(400).json({ error: 'Profile not found' });
    }
    
    const profileId = profileRows[0].id;
    
    // Verify user is participant in match
    const { rows: matchRows } = await pool.query(
      'SELECT id FROM matches WHERE id = $1 AND (a_profile_id = $2 OR b_profile_id = $2)',
      [matchId, profileId]
    );
    
    if (matchRows.length === 0) {
      return res.status(403).json({ error: 'Not authorized for this match' });
    }
    
    const { rows } = await pool.query(
      'SELECT id, sender_profile_id, text, created_at FROM messages WHERE match_id = $1 ORDER BY id ASC',
      [matchId]
    );
    
    res.json({ items: rows });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// File upload endpoints
app.post('/upload/selfie', auth, upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  
  if (req.file.size > 10 * 1024 * 1024) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ error: 'File too large (max 10MB)' });
  }
  
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedMimes.includes(req.file.mimetype)) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ error: 'Invalid file type. Only JPEG, PNG, WEBP allowed.' });
  }
  
  const randomName = crypto.randomBytes(16).toString('hex') + path.extname(req.file.originalname);
  const outputPath = path.join('uploads', randomName);
  
  try {
    const image = sharp(req.file.path);
    const metadata = await image.metadata();
    
    // Resize and optimize
    await image
      .resize({ fit: 'inside', width: 1440, height: 1440 })
      .withMetadata(false)
      .jpeg({ quality: 85 })
      .toFile(outputPath);
    
    fs.unlinkSync(req.file.path);
    
    // Delete old selfie if exists
    const { rows } = await pool.query('SELECT selfie_url FROM profiles WHERE user_id = $1', [req.userId]);
    if (rows[0]?.selfie_url) {
      const oldPath = path.join(__dirname, rows[0].selfie_url);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }
    
    const url = `/uploads/${randomName}`;
    res.json({ url });
  } catch (error) {
    fs.unlinkSync(req.file.path);
    res.status(500).json({ error: error.message });
  }
});

app.post('/upload/video', auth, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  
  if (req.file.size > 25 * 1024 * 1024) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ error: 'File too large (max 25MB)' });
  }
  
  const allowedMimes = ['video/mp4', 'video/quicktime', 'video/mov'];
  if (!allowedMimes.includes(req.file.mimetype)) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ error: 'Invalid file type. Only MP4, MOV allowed.' });
  }
  
  const randomName = crypto.randomBytes(16).toString('hex') + '.mp4';
  const outputPath = path.join('uploads', randomName);
  
  // Probe video first
  ffmpeg.ffprobe(req.file.path, (err, metadata) => {
    if (err) {
      fs.unlinkSync(req.file.path);
      return res.status(500).json({ error: err.message });
    }
    
    if (metadata.format.duration > 10) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Video must be 10 seconds or less' });
    }
    
    const videoStream = metadata.streams.find(s => s.codec_type === 'video');
    if (!videoStream) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Audio-only files not allowed' });
    }
    
    const fps = eval(videoStream.r_frame_rate || '30/1');
    if (fps < 24 || fps > 30) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'FPS must be between 24-30' });
    }
    
    // Transcode video
    ffmpeg(req.file.path)
      .videoCodec('libx264')
      .audioCodec('aac')
      .size('?x720')
      .fps(30)
      .outputOptions(['-movflags', 'faststart'])
      .on('end', async () => {
        fs.unlinkSync(req.file.path);
        
        // Delete old video if exists
        try {
          const { rows } = await pool.query('SELECT video_url FROM profiles WHERE user_id = $1', [req.userId]);
          if (rows[0]?.video_url) {
            const oldPath = path.join(__dirname, rows[0].video_url);
            if (fs.existsSync(oldPath)) {
              fs.unlinkSync(oldPath);
            }
          }
        } catch (dbError) {
          console.error('Error deleting old video:', dbError);
        }
        
        res.json({ url: `/uploads/${randomName}` });
      })
      .on('error', (err) => {
        fs.unlinkSync(req.file.path);
        res.status(500).json({ error: err.message });
      })
      .save(outputPath);
  });
});

// Cleanup job - runs daily at midnight
cron.schedule('0 0 * * *', async () => {
  try {
    const files = fs.readdirSync('uploads');
    for (const file of files) {
      const url = `/uploads/${file}`;
      const { rows } = await pool.query(
        'SELECT 1 FROM profiles WHERE selfie_url = $1 OR video_url = $1 LIMIT 1',
        [url]
      );
      
      if (rows.length === 0) {
        fs.unlinkSync(path.join('uploads', file));
        console.log(`Deleted orphaned file: ${file}`);
      }
    }
  } catch (error) {
    console.error('Cleanup job error:', error);
  }
});

// WebSocket handling
const connectedUsers = new Map();

wss.on('connection', (ws) => {
  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data);
      
      if (message.type === 'hello') {
        // Authenticate user
        const decoded = jwt.verify(message.token, process.env.JWT_SECRET || 'default-secret-change-in-production');
        ws.userId = decoded.userId;
        
        // Get profile ID
        const { rows } = await pool.query('SELECT id FROM profiles WHERE user_id = $1', [ws.userId]);
        if (rows.length > 0) {
          ws.profileId = rows[0].id;
          connectedUsers.set(ws.profileId, ws);
          
          // Set online status
          await pool.query('UPDATE profiles SET online_now = true WHERE id = $1', [ws.profileId]);
          
          ws.send(JSON.stringify({ type: 'hello_ok' }));
        } else {
          ws.close();
        }
      } else if (message.type === 'typing' && ws.profileId) {
        const { matchId, isTyping } = message;
        
        // Verify user is participant in match
        const { rows: matchRows } = await pool.query(
          'SELECT a_profile_id, b_profile_id FROM matches WHERE id = $1',
          [matchId]
        );
        
        if (matchRows.length > 0) {
          const match = matchRows[0];
          let peerProfileId;
          
          if (match.a_profile_id === ws.profileId) {
            peerProfileId = match.b_profile_id;
          } else if (match.b_profile_id === ws.profileId) {
            peerProfileId = match.a_profile_id;
          }
          
          if (peerProfileId && connectedUsers.has(peerProfileId)) {
            const peerWs = connectedUsers.get(peerProfileId);
            peerWs.send(JSON.stringify({
              type: 'typing',
              matchId: parseInt(matchId),
              isTyping
            }));
          }
        }
      }
    } catch (error) {
      console.error('WebSocket message error:', error);
    }
  });
  
  ws.on('close', async () => {
    if (ws.profileId) {
      connectedUsers.delete(ws.profileId);
      
      // Set offline status
      try {
        await pool.query('UPDATE profiles SET online_now = false WHERE id = $1', [ws.profileId]);
      } catch (error) {
        console.error('Error updating online status:', error);
      }
    }
  });
});

// Add missing unique constraint to fix potential duplicate blocks
pool.query(`
  ALTER TABLE blocks 
  ADD CONSTRAINT uniq_block_pair UNIQUE (blocker_profile_id, blocked_profile_id)
`).catch(() => {
  // Constraint may already exist
});

// Add missing user_id unique constraint to profiles
pool.query(`
  ALTER TABLE profiles 
  ADD CONSTRAINT uniq_profile_user UNIQUE (user_id)
`).catch(() => {
  // Constraint may already exist
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`SwiftHook API server running on port ${PORT}`);
});

module.exports = app;