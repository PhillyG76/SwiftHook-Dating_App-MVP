-- SwiftHook Interests Seed Data (Idempotent)

INSERT INTO interests (id, label, emoji) VALUES
  (1,  'Music & Concerts',      '🎵'),
  (2,  'Fitness & Sports',      '🏋️'),
  (3,  'Outdoors & Adventure',  '🏕️'),
  (4,  'Foodie / Cooking',      '🍣'),
  (5,  'Nightlife & Bars',      '🍸'),
  (6,  'Travel & Road Trips',   '✈️'),
  (7,  'Movies & TV',           '🎬'),
  (8,  'Gaming & Esports',      '🎮'),
  (9,  'Pets & Animals',        '🐶'),
  (10, 'Wellness & Yoga',       '🧘'),
  (11, 'Art & Photography',     '🎨'),
  (12, 'Technology / A.I.',     '🤖'),
  (13, 'Finance & Economics',   '💵'),
  (14, 'Reading / Writing',     '📚'),
  (15, 'Exploration / Kink',    '🔥')
ON CONFLICT (id) DO UPDATE
  SET label = EXCLUDED.label,
      emoji = EXCLUDED.emoji;