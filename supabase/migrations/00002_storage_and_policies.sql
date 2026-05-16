-- ============================================
-- Add Storage and Update Policies for Anonymous Access
-- ============================================

-- 1. Create the storage bucket for hunt proofs
INSERT INTO storage.buckets (id, name, public)
VALUES ('hunt_proofs', 'hunt_proofs', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Storage Policies for hunt_proofs
-- Allow anonymous users to upload
CREATE POLICY "Allow public uploads to hunt_proofs"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'hunt_proofs');

-- Allow public to read proofs
CREATE POLICY "Allow public read access to hunt_proofs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'hunt_proofs');

-- Allow users to update/delete their own uploads (if they are the uploader)
CREATE POLICY "Allow users to delete their own uploads"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'hunt_proofs' AND auth.uid() = owner);

-- 3. Update hunts and challenges policies to allow anonymous reads
-- Drop old policies
DROP POLICY IF EXISTS "Creators can view their hunts" ON hunts;
DROP POLICY IF EXISTS "Challenge access via hunt" ON challenges;

-- Create new policies allowing public read (since UUID acts as secret)
CREATE POLICY "Anyone can view hunts"
  ON hunts FOR SELECT
  USING (true);

CREATE POLICY "Anyone can view challenges"
  ON challenges FOR SELECT
  USING (true);

-- 4. Update hunt_progress policy to allow public reads
-- This allows the dashboard to fetch progress
DROP POLICY IF EXISTS "Users can view hunt progress" ON hunt_progress;
CREATE POLICY "Anyone can view hunt progress"
  ON hunt_progress FOR SELECT
  USING (true);
