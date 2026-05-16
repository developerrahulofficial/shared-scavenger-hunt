-- ============================================
-- Seed data for Shared Scavenger Hunt
-- Run after the migration to test the app
-- ============================================

-- Insert sample hunts (requires a real user ID - replace with your actual auth user ID)
-- First, get your user ID from Supabase Auth > Users

-- Example hunt data (uncomment and replace user_id with your actual UUID):
/*
INSERT INTO hunts (creator_id, title, description, invite_code, status, crush_mode)
VALUES 
  ('<YOUR_USER_ID>', 'Coffee Shop Quest', 'Find the best coffee spots in town together', 'COFFEE-001', 'active', true),
  ('<YOUR_USER_ID>', 'Sunset Chase', 'A romantic evening adventure', 'SUNSET-002', 'active', false);

-- Add challenges to the first hunt
INSERT INTO challenges (hunt_id, title, description, hint, type, difficulty, "order", hidden_message, reward_clue)
VALUES
  (
    (SELECT id FROM hunts WHERE invite_code = 'COFFEE-001'),
    'Find a cozy coffee spot',
    'Find the most aesthetic café in your area and send a photo of their best latte art.',
    'Look for places with plants and warm lighting 🌿',
    'photo',
    'easy',
    1,
    'This café reminds me of you - warm, cozy, and full of character. ☕',
    'This is just the beginning... your next clue awaits!'
  ),
  (
    (SELECT id FROM hunts WHERE invite_code = 'COFFEE-001'),
    'Rate the vibes',
    'Rate the café vibes from 1-10 and tell me why you chose that number.',
    'Trust your gut feeling ✨',
    'photo',
    'easy',
    2,
    'I knew you had good taste. Bet the vibes match your energy. 💫',
    'One more challenge and your reward awaits...'
  ),
  (
    (SELECT id FROM hunts WHERE invite_code = 'COFFEE-001'),
    'Order for two',
    'Order two drinks - one for you, one for me. Describe what you picked and why.',
    'Something warm, something sweet 🍵',
    'photo',
    'medium',
    3,
    'You picked the perfect drinks. I can already picture our first coffee date. ☕💕',
    '🏆 REWARD: One Cold Coffee Date awaits! Claim it!'
  );

-- Add challenges to the sunset hunt
INSERT INTO challenges (hunt_id, title, description, hint, type, difficulty, "order", hidden_message, reward_clue)
VALUES
  (
    (SELECT id FROM hunts WHERE invite_code = 'SUNSET-002'),
    'Find the perfect sunset spot',
    'Find a spot with the best sunset view in your area. Bonus points if it has a bench.',
    'High ground, clear horizon 🌅',
    'gps',
    'medium',
    1,
    'Great view, but I bet the real view is standing next to me. 😏',
    'You are getting warmer... literally.'
  ),
  (
    (SELECT id FROM hunts WHERE invite_code = 'SUNSET-002'),
    'Capture golden hour',
    'Take a photo of the sunset at exactly the golden hour. Time it perfectly.',
    'Check sunset time for your location ⏰',
    'time',
    'hard',
    2,
    'You caught the perfect moment. Shows patience. I like that. 🌅',
    'Final challenge loading...'
  ),
  (
    (SELECT id FROM hunts WHERE invite_code = 'SUNSET-002'),
    'Make a sunset wish',
    'Make a wish at sunset and record a 10-second voice note describing it (without revealing the wish).',
    'The best time to dream is when the sky is on fire 🔥',
    'audio',
    'hard',
    3,
    'Your voice sounds different during sunset. More honest. I like it. 🎙️💫',
    '🏆 REWARD: Sunset Walk + Momos! You earned this.'
  );

-- Sample compatibility insights
INSERT INTO compatibility_insights (hunt_id, metric, value, label)
VALUES
  ((SELECT id FROM hunts WHERE invite_code = 'COFFEE-001'), 'romanticize_rain', 87, '87% chance you both romanticize rain.'),
  ((SELECT id FROM hunts WHERE invite_code = 'COFFEE-001'), 'night_walks', 92, 'You both choose late-night walks.'),
  ((SELECT id FROM hunts WHERE invite_code = 'COFFEE-001'), 'duo_energy', 78, 'Your duo energy: Chaos + Calm.'),
  ((SELECT id FROM hunts WHERE invite_code = 'SUNSET-002'), 'compatibility', 95, 'Scientifically proven: You should probably hang out.');
*/
