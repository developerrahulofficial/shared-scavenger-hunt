'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface Challenge {
  id: string;
  title: string;
  description: string;
  hint?: string;
  type: string;
  difficulty: string;
  completed: boolean;
  unlocked?: boolean;
  hiddenMessage?: string;
  reward?: string;
  proofUrl?: string;
}

const DETECTED_TYPES: Record<string, string> = {
  photo: '📸',
  audio: '🎙️',
  video: '🎥',
  time: '⏰',
  gps: '📍',
  qr: '📱',
  weather: '🌤️',
};

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: 'bg-green-500/10 text-green-400',
  medium: 'bg-yellow-500/10 text-yellow-400',
  hard: 'bg-red-500/10 text-red-400',
};

export default function HuntPage() {
  const params = useParams();
  const id = params.id as string;

  const [hunt, setHunt] = useState<any>(null);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [activeChallenge, setActiveChallenge] = useState<string | null>(null);
  
  const [showUnlock, setShowUnlock] = useState(false);
  const [currentUnlock, setCurrentUnlock] = useState<Challenge | null>(null);
  const [showReward, setShowReward] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedChallengeForUpload, setSelectedChallengeForUpload] = useState<string | null>(null);

  // 1. Anonymous Auth
  useEffect(() => {
    const signInAnon = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        await supabase.auth.signInAnonymously();
      }
    };
    signInAnon();
  }, []);

  // 2. Fetch Data
  useEffect(() => {
    const fetchHunt = async () => {
      setLoading(true);
      try {
        const { data: huntData } = await supabase.from('hunts').select('*').eq('id', id).single();
        setHunt(huntData);
        
        const { data: chalData } = await supabase.from('challenges').select('*').eq('hunt_id', id).order('order');
        
        const { data: { user } } = await supabase.auth.getUser();
        let progressMap: Record<string, any> = {};
        if (user) {
           const { data: progData } = await supabase.from('hunt_progress').select('*').eq('hunt_id', id).eq('user_id', user.id);
           progData?.forEach(p => progressMap[p.challenge_id] = p);
        }

        const formatted = chalData?.map(c => ({
           id: c.id,
           title: c.title,
           description: c.description,
           hint: c.hint,
           type: c.type,
           difficulty: c.difficulty,
           completed: progressMap[c.id]?.completed || false,
           proofUrl: progressMap[c.id]?.proof_url,
           hiddenMessage: c.hidden_message,
           reward: c.reward_clue
        })) || [];
        
        setChallenges(formatted);
      } catch (e) {
        console.error('Failed to load hunt', e);
      } finally {
        setLoading(false);
      }
    };
    
    if (id) fetchHunt();
  }, [id]);

  // 3. Upload Photo
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedChallengeForUpload) return;
    
    setUploadingId(selectedChallengeForUpload);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      
      const fileExt = file.name.split('.').pop();
      const fileName = `${hunt.id}/${user.id}/${selectedChallengeForUpload}_${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage.from('hunt_proofs').upload(fileName, file);
      if (uploadError) throw uploadError;
      
      const { data: { publicUrl } } = supabase.storage.from('hunt_proofs').getPublicUrl(fileName);
      
      await supabase.from('hunt_progress').upsert({
         hunt_id: hunt.id,
         challenge_id: selectedChallengeForUpload,
         user_id: user.id,
         completed: true,
         proof_url: publicUrl,
         proof_type: 'photo',
         completed_at: new Date().toISOString()
      }, { onConflict: 'challenge_id,user_id' }); // wait, UNIQUE is challenge_id, user_id
      
      // Update local state
      setChallenges(prev => prev.map(c => 
        c.id === selectedChallengeForUpload ? { ...c, completed: true, unlocked: true, proofUrl: publicUrl } : c
      ));
      
      const challenge = challenges.find((c) => c.id === selectedChallengeForUpload);
      if (challenge && challenge.hiddenMessage) {
        setCurrentUnlock(challenge);
        setShowUnlock(true);
      }

    } catch (err) {
      console.error("Upload failed", err);
      alert("Failed to upload photo. Please try again.");
    } finally {
      setUploadingId(null);
      setSelectedChallengeForUpload(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerUpload = (challengeId: string) => {
    setSelectedChallengeForUpload(challengeId);
    fileInputRef.current?.click();
  };

  if (loading) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-white">Loading your adventure...</div>;
  }

  if (!hunt) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-white">Adventure not found.</div>;
  }

  const allCompleted = challenges.every((c) => c.completed) && challenges.length > 0;
  // Get the reward from the last challenge, or default
  const finalRewardText = challenges.length > 0 ? challenges[challenges.length - 1].reward || "A Secret Reward" : "A Secret Reward";

  return (
    <div className="min-h-screen bg-black">
      <div className="fixed top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[200px]" />
      <div className="fixed bottom-0 left-0 w-80 h-80 bg-pink-500/10 rounded-full blur-[200px]" />

      <input 
        type="file" 
        accept="image/*" 
        capture="environment" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileSelect} 
      />

      <div className="relative z-10 max-w-2xl mx-auto px-6 py-8 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center mx-auto mb-4 text-2xl">
            🗺️
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">{hunt.title}</h1>
          <p className="text-white/50 text-sm">
            {hunt.description || 'Complete each challenge to unlock hidden messages.'}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-3xl p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/60">Progress</span>
            <span className="text-sm text-white font-medium">
              {challenges.filter((c) => c.completed).length}/{challenges.length}
            </span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(challenges.filter((c) => c.completed).length / Math.max(challenges.length, 1)) * 100}%` }}
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full"
            />
          </div>
        </motion.div>

        <div className="space-y-4">
          {challenges.map((challenge, i) => (
            <motion.div
              key={challenge.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className={`glass rounded-3xl overflow-hidden transition-all duration-500 ${
                challenge.completed ? 'opacity-80 border border-emerald-500/30' : ''
              }`}
            >
              <button
                onClick={() => setActiveChallenge(activeChallenge === challenge.id ? null : challenge.id)}
                className="w-full p-6 text-left flex items-center gap-4"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                  challenge.completed
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-indigo-500/20'
                }`}>
                  {challenge.completed ? '✓' : DETECTED_TYPES[challenge.type] || '🎯'}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`font-semibold ${
                    challenge.completed ? 'text-emerald-400' : 'text-white'
                  }`}>
                    {challenge.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${DIFFICULTY_COLORS[challenge.difficulty]}`}>
                      {challenge.difficulty}
                    </span>
                    <span className="text-xs text-white/30">{challenge.type}</span>
                  </div>
                </div>
                <div className={`text-white/30 transition-transform ${
                  activeChallenge === challenge.id ? 'rotate-180' : ''
                }`}>
                  ▼
                </div>
              </button>

              <AnimatePresence>
                {activeChallenge === challenge.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-6 pb-6 space-y-4"
                  >
                    <p className="text-sm text-white/80 leading-relaxed">
                      {challenge.description}
                    </p>
                    {challenge.hint && (
                      <div className="glass rounded-xl p-4 bg-gradient-to-r from-amber-500/5 to-orange-500/5 border border-amber-500/20">
                        <p className="text-xs text-amber-400/80 font-medium mb-1">💡 Hint</p>
                        <p className="text-sm text-amber-200/90">{challenge.hint}</p>
                      </div>
                    )}
                    
                    {!challenge.completed && (
                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={() => triggerUpload(challenge.id)}
                          disabled={uploadingId === challenge.id}
                          className="flex-1 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all flex justify-center items-center gap-2 disabled:opacity-50"
                        >
                          {uploadingId === challenge.id ? (
                            <span className="animate-pulse">Uploading...</span>
                          ) : (
                            <><span>📸</span> Take Photo</>
                          )}
                        </button>
                      </div>
                    )}
                    
                    {challenge.completed && challenge.proofUrl && (
                      <div className="mt-4 rounded-2xl overflow-hidden border border-white/10">
                        <img src={challenge.proofUrl} alt="Proof" className="w-full h-auto object-cover" />
                      </div>
                    )}

                    {challenge.completed && (
                      <div className="glass rounded-xl p-4 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-center border border-emerald-500/20">
                        <p className="text-sm text-emerald-400 font-medium">✓ Challenge Complete</p>
                        {challenge.hiddenMessage && (
                          <p className="mt-2 text-xs text-emerald-200/80 italic">"{challenge.hiddenMessage}"</p>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {allCompleted && !showReward && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="mt-12 glass rounded-3xl p-8 text-center bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 border border-pink-500/30"
          >
            <motion.div
              animate={{ rotate: [0, -10, 10, -10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-5xl mb-4"
            >
              💌
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-2">All Challenges Complete!</h2>
            <p className="text-white/70 mb-6">You've unlocked every secret. Claim your reward.</p>
            <button
              onClick={() => setShowReward(true)}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 text-white font-bold text-lg hover:shadow-[0_0_40px_rgba(219,39,119,0.5)] transition-all duration-300"
            >
              Reveal Reward 😋
            </button>
          </motion.div>
        )}

        {showReward && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-12 glass rounded-3xl p-8 text-center bg-gradient-to-br from-pink-500/20 via-rose-500/20 to-amber-500/20 border border-rose-500/30"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
              className="text-6xl mb-4"
            >
              ☕
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold text-white mb-4"
            >
              Reward Unlocked!
            </motion.h2>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="glass p-6 rounded-2xl border border-white/20 mb-6 bg-black/40"
            >
              <p className="text-rose-300 text-xl font-bold">
                "{finalRewardText}"
              </p>
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-white/60 text-sm mb-8 leading-relaxed"
            >
              You completed every challenge...<br />
              Now it's my turn 😋
            </motion.p>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showUnlock && currentUnlock && !showReward && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="glass border border-white/20 rounded-3xl p-8 max-w-sm w-full text-center bg-gradient-to-b from-indigo-950/50 to-black"
            >
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                className="text-6xl mb-6"
              >
                💌
              </motion.div>
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-2xl font-bold text-white mb-4"
              >
                Message Unlocked!
              </motion.h3>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="p-4 rounded-xl bg-white/5 border border-white/10 mb-8"
              >
                <p className="text-white/90 text-lg italic">
                  "{currentUnlock.hiddenMessage}"
                </p>
              </motion.div>
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                onClick={() => setShowUnlock(false)}
                className="w-full py-4 rounded-xl bg-white text-black font-bold hover:bg-white/90 transition-all"
              >
                Continue Adventure →
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
