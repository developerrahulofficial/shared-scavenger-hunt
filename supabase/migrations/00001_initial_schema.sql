-- ============================================
-- Shared Scavenger Hunt - Database Migration
-- Run this in your Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- HUNTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS hunts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  creator_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  invite_code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed')),
  crush_mode BOOLEAN DEFAULT false,
  anonymous BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

ALTER TABLE hunts ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can create hunts"
  ON hunts FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can view their hunts"
  ON hunts FOR SELECT
  USING (auth.uid() = creator_id OR auth.uid() = receiver_id);

CREATE POLICY "Creators can update their hunts"
  ON hunts FOR UPDATE
  USING (auth.uid() = creator_id);

-- ============================================
-- CHALLENGES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hunt_id UUID NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  hint TEXT,
  type TEXT NOT NULL CHECK (type IN ('photo', 'video', 'audio', 'gps', 'qr', 'time', 'step', 'weather', 'ar')),
  difficulty TEXT NOT NULL DEFAULT 'easy' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  "order" INTEGER NOT NULL DEFAULT 0,
  hidden_message TEXT,
  hidden_media_url TEXT,
  hidden_media_type TEXT CHECK (hidden_media_type IN ('image', 'video', 'audio')),
  reward_clue TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Challenge access via hunt"
  ON challenges FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM hunts
      WHERE hunts.id = challenges.hunt_id
      AND (hunts.creator_id = auth.uid() OR hunts.receiver_id = auth.uid())
    )
  );

CREATE POLICY "Creators can add challenges"
  ON challenges FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM hunts
      WHERE hunts.id = challenges.hunt_id
      AND hunts.creator_id = auth.uid()
    )
  );

CREATE POLICY "Creators can update challenges"
  ON challenges FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM hunts
      WHERE hunts.id = challenges.hunt_id
      AND hunts.creator_id = auth.uid()
    )
  );

-- ============================================
-- HUNT PROGRESS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS hunt_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hunt_id UUID NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT false,
  proof_url TEXT,
  proof_type TEXT CHECK (proof_type IN ('photo', 'video', 'audio')),
  completed_at TIMESTAMPTZ,
  location_data JSONB,
  UNIQUE(challenge_id, user_id)
);

ALTER TABLE hunt_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can add their progress"
  ON hunt_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view hunt progress"
  ON hunt_progress FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM hunts
      WHERE hunts.id = hunt_progress.hunt_id
      AND (hunts.creator_id = auth.uid() OR hunts.receiver_id = auth.uid())
    )
  );

CREATE POLICY "Users can update their progress"
  ON hunt_progress FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================
-- MEMORIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS memories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hunt_id UUID NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('challenge_complete', 'message_unlock', 'milestone', 'photo', 'location')),
  title TEXT NOT NULL,
  description TEXT,
  media_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE memories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create memories"
  ON memories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view hunt memories"
  ON memories FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM hunts
      WHERE hunts.id = memories.hunt_id
      AND (hunts.creator_id = auth.uid() OR hunts.receiver_id = auth.uid())
    )
  );

-- ============================================
-- COMPATIBILITY INSIGHTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS compatibility_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hunt_id UUID NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,
  metric TEXT NOT NULL,
  value INTEGER DEFAULT 0,
  label TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE compatibility_insights ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view compatibility insights"
  ON compatibility_insights FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM hunts
      WHERE hunts.id = compatibility_insights.hunt_id
      AND (hunts.creator_id = auth.uid() OR hunts.receiver_id = auth.uid())
    )
  );

-- ============================================
-- PROFILES TABLE (extends auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  is_guest BOOLEAN DEFAULT false,
  xp_points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  adventure_streak INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- ============================================
-- AUTO-CREATE PROFILE ON USER SIGNUP
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name, is_guest)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || substr(NEW.id::text, 1, 8)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Adventurer'),
    NEW.email IS NULL
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- ENABLE ANONYMOUS SIGN-INS
-- Run this in Supabase Dashboard > Authentication > Providers > Anonymous
-- ============================================
-- To enable anonymous sign-ins, go to:
-- https://supabase.com/dashboard/project/uvjlkdqlyfrwsktbvbnc/auth/providers
-- Toggle "Allow anonymous sign-ins" to ON

-- ============================================
-- INDICES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_hunts_creator ON hunts(creator_id);
CREATE INDEX IF NOT EXISTS idx_hunts_receiver ON hunts(receiver_id);
CREATE INDEX IF NOT EXISTS idx_hunts_invite ON hunts(invite_code);
CREATE INDEX IF NOT EXISTS idx_challenges_hunt ON challenges(hunt_id);
CREATE INDEX IF NOT EXISTS idx_challenges_order ON challenges(hunt_id, "order");
CREATE INDEX IF NOT EXISTS idx_progress_hunt ON hunt_progress(hunt_id);
CREATE INDEX IF NOT EXISTS idx_progress_user ON hunt_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_memories_hunt ON memories(hunt_id);
CREATE INDEX IF NOT EXISTS idx_insights_hunt ON compatibility_insights(hunt_id);
