-- SwiftHook Dating App Database Schema

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255),
  phone VARCHAR(32),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE profiles (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id),
  first_name VARCHAR(64),
  age INT NOT NULL,
  gender VARCHAR(32) NOT NULL,
  orientation VARCHAR(32) NOT NULL,
  selfie_url TEXT,
  video_url TEXT,
  city VARCHAR(128),
  lat_int INT NOT NULL,   -- lat * 1e6
  lng_int INT NOT NULL,   -- lng * 1e6
  online_now BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT uniq_profile_user UNIQUE (user_id)
);

CREATE TABLE interests (
  id INT PRIMARY KEY,
  label VARCHAR(64) NOT NULL,
  emoji VARCHAR(8) NOT NULL
);

CREATE TABLE profile_interests (
  profile_id INT REFERENCES profiles(id),
  interest_id INT REFERENCES interests(id),
  PRIMARY KEY (profile_id, interest_id)
);

CREATE TABLE likes (
  id SERIAL PRIMARY KEY,
  liker_profile_id INT NOT NULL REFERENCES profiles(id),
  liked_profile_id INT NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT uniq_like_pair UNIQUE (liker_profile_id, liked_profile_id)
);

CREATE TABLE matches (
  id SERIAL PRIMARY KEY,
  a_profile_id INT NOT NULL REFERENCES profiles(id),
  b_profile_id INT NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT uniq_match_pair UNIQUE (a_profile_id, b_profile_id),
  CONSTRAINT check_match_order CHECK (a_profile_id < b_profile_id)
);

CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  match_id INT NOT NULL REFERENCES matches(id),
  sender_profile_id INT NOT NULL REFERENCES profiles(id),
  text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE blocks (
  id SERIAL PRIMARY KEY,
  blocker_profile_id INT NOT NULL REFERENCES profiles(id),
  blocked_profile_id INT NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT uniq_block_pair UNIQUE (blocker_profile_id, blocked_profile_id)
);

-- Indexes for performance
CREATE INDEX idx_profiles_user ON profiles(user_id);
CREATE INDEX idx_profiles_age ON profiles(age);
CREATE INDEX idx_profiles_online ON profiles(online_now);
CREATE INDEX idx_profiles_location ON profiles(lat_int, lng_int);
CREATE INDEX idx_likes_pair ON likes(liker_profile_id, liked_profile_id);
CREATE INDEX idx_messages_match ON messages(match_id, id);
CREATE INDEX idx_blocks_pair ON blocks(blocker_profile_id, blocked_profile_id);