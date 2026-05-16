'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Navigation from '@/components/ui/Navigation';

type ChallengeType = 'photo' | 'video' | 'audio' | 'gps' | 'qr' | 'time' | 'step' | 'weather' | 'ar';

interface Challenge {
  id: string;
  title: string;
  description: string;
  hint: string;
  type: ChallengeType;
  difficulty: 'easy' | 'medium' | 'hard';
  hiddenMessage: string;
  reward: string;
}

const CHALLENGE_TYPES: { type: ChallengeType; icon: string; label: string }[] = [
  { type: 'photo', icon: '📸', label: 'Photo' },
  { type: 'video', icon: '🎥', label: 'Video' },
  { type: 'audio', icon: '🎙️', label: 'Audio' },
  { type: 'gps', icon: '📍', label: 'GPS' },
  { type: 'qr', icon: '📱', label: 'QR Code' },
  { type: 'time', icon: '⏰', label: 'Time' },
  { type: 'step', icon: '👣', label: 'Steps' },
  { type: 'weather', icon: '🌤️', label: 'Weather' },
  { type: 'ar', icon: '🔮', label: 'AR' },
];

const DIFFICULTIES = [
  { value: 'easy' as const, label: 'Easy', color: 'text-green-400 bg-green-500/10' },
  { value: 'medium' as const, label: 'Medium', color: 'text-yellow-400 bg-yellow-500/10' },
  { value: 'hard' as const, label: 'Hard', color: 'text-red-400 bg-red-500/10' },
];

const EXAMPLE_CHALLENGES = [
  'Find a mural of a cat and take a photo',
  'Find the best coffee in town',
  'Take a photo of something that reminds you of me',
  'Record the sound of rain',
  'Find the calmest place in your city',
  'Take a sunset photo at exactly 7 PM',
  'Find the weirdest snack in a store',
];

export default function CreateHuntPage() {
  const router = useRouter();
  const [huntTitle, setHuntTitle] = useState('');
  const [huntDescription, setHuntDescription] = useState('');
  const [isCrushMode, setIsCrushMode] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [currentStep, setCurrentStep] = useState<'details' | 'challenges' | 'review' | 'success'>('details');
  const [launching, setLaunching] = useState(false);
  const [createdHuntId, setCreatedHuntId] = useState<string | null>(null);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const addChallenge = () => {
    const newChallenge: Challenge = {
      id: Date.now().toString(),
      title: '',
      description: '',
      hint: '',
      type: 'photo',
      difficulty: 'easy',
      hiddenMessage: '',
      reward: '',
    };
    setChallenges([...challenges, newChallenge]);
  };

  const updateChallenge = (id: string, updates: Partial<Challenge>) => {
    setChallenges(challenges.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const removeChallenge = (id: string) => {
    setChallenges(challenges.filter((c) => c.id !== id));
  };

  const EXAMPLE_MAP: { [key: string]: Partial<Challenge> } = {
    'Find a mural of a cat and take a photo': { title: 'Find a cat mural', type: 'photo', difficulty: 'easy', hint: 'Look in alleyways and art districts 🐱' },
    'Find the best coffee in town': { title: 'Find the best coffee spot', type: 'photo', difficulty: 'easy', hint: 'Check Google Maps reviews ☕' },
    'Take a photo of something that reminds you of me': { title: 'Something that reminds you of me', type: 'photo', difficulty: 'medium', hint: 'Trust your gut 💭' },
    'Record the sound of rain': { title: 'Record the sound of rain', type: 'audio', difficulty: 'medium', hint: 'Check the weather app first 🌧️' },
    'Find the calmest place in your city': { title: 'Find a calm spot', type: 'gps', difficulty: 'medium', hint: 'Somewhere you can hear yourself think 🧘' },
    'Take a sunset photo at exactly 7 PM': { title: 'Sunset at golden hour', type: 'time', difficulty: 'hard', hint: 'Find a high spot with a clear view 🌅' },
    'Find the weirdest snack in a store': { title: 'Find a weird snack', type: 'photo', difficulty: 'easy', hint: 'Look for the strangest flavor combination 🍜' },
  };

  const handleExampleClick = (example: string) => {
    const prefill = EXAMPLE_MAP[example];
    const newChallenge: Challenge = {
      id: Date.now().toString(),
      title: prefill?.title || '',
      description: example,
      hint: prefill?.hint || '',
      type: (prefill?.type as ChallengeType) || 'photo',
      difficulty: (prefill?.difficulty as 'easy' | 'medium' | 'hard') || 'easy',
      hiddenMessage: '',
      reward: '',
    };
    setChallenges([...challenges, newChallenge]);
  };

  const loadCrushTemplate = () => {
    setHuntTitle('A Little Adventure For You ✨');
    setHuntDescription('I made a little scavenger hunt for you. Play along? 😋');
    setIsCrushMode(true);
    setChallenges([
      {
        id: Date.now().toString() + '-1',
        title: 'Take a cute selfie ✨',
        description: 'Take a cute selfie right now!',
        hint: 'Lighting is everything 📸',
        type: 'photo',
        difficulty: 'easy',
        hiddenMessage: 'You look amazing as always. ❤️',
        reward: '',
      },
      {
        id: Date.now().toString() + '-2',
        title: 'Find a cat 🐈',
        description: 'Find a cat and take a picture of it!',
        hint: 'Pspspsps...',
        type: 'photo',
        difficulty: 'medium',
        hiddenMessage: 'Meow! 🐾',
        reward: '',
      },
      {
        id: Date.now().toString() + '-3',
        title: 'Find aesthetic coffee ☕',
        description: 'Find an aesthetic coffee or café and take a picture.',
        hint: 'Latte art gets bonus points.',
        type: 'photo',
        difficulty: 'medium',
        hiddenMessage: 'Hope it tastes as good as it looks! ☕',
        reward: '',
      },
      {
        id: Date.now().toString() + '-4',
        title: 'Reminds you of me...',
        description: 'Take a picture of something that reminds you of me.',
        hint: 'Trust your gut. 💭',
        type: 'photo',
        difficulty: 'hard',
        hiddenMessage: 'One free coffee date sponsored by me 😋',
        reward: 'One free coffee date sponsored by me 😋',
      }
    ]);
    setCurrentStep('challenges');
  };

  const handleLaunchHunt = async () => {
    setLaunching(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

      const { data: hunt, error: huntError } = await supabase
        .from('hunts')
        .insert({
          creator_id: user.id,
          title: huntTitle || 'Untitled Hunt',
          description: huntDescription,
          invite_code: inviteCode,
          status: 'active',
          crush_mode: isCrushMode,
          anonymous: isAnonymous,
        })
        .select()
        .single();

      if (huntError) throw huntError;

      const challengesToInsert = challenges.map((c, i) => ({
        hunt_id: hunt.id,
        title: c.title || 'Untitled Challenge',
        description: c.description,
        hint: c.hint || null,
        type: c.type,
        difficulty: c.difficulty,
        order: i + 1,
        hidden_message: c.hiddenMessage || null,
        reward_clue: c.reward || null,
      }));

      const { error: challengesError } = await supabase
        .from('challenges')
        .insert(challengesToInsert);

      if (challengesError) throw challengesError;

      setCreatedHuntId(hunt.id);
      setCurrentStep('success');
    } catch (e: any) {
      console.error('Failed to launch hunt:', e);
    } finally {
      setLaunching(false);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 via-black to-black" />

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-8 md:py-24">
        {/* Back button */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-white/40 hover:text-white/80 transition-colors mb-8 text-sm"
        >
          ← Back to dashboard
        </Link>

        {/* Progress Steps */}
        {currentStep !== 'success' && (
          <div className="flex items-center gap-2 mb-10">
            {['details', 'challenges', 'review'].map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <button
                onClick={() => setCurrentStep(step as typeof currentStep)}
                className={`w-8 h-8 rounded-full text-xs font-medium transition-all ${
                  currentStep === step
                    ? 'bg-gradient-to-r from-indigo-500 to-pink-500 text-white scale-110'
                    : challenges.length > 0 || currentStep === 'review'
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : 'bg-white/5 text-white/30'
                }`}
              >
                {i + 1}
              </button>
              {i < 2 && <div className="w-12 h-0.5 bg-white/10 rounded" />}
            </div>
          ))}
        </div>
        )}

        {/* Step 1: Hunt Details */}
        {currentStep === 'details' && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="glass rounded-3xl p-8 space-y-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold text-white">Hunt Details</h2>
                <button
                  onClick={loadCrushTemplate}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500/20 to-rose-500/20 text-pink-300 text-sm font-medium hover:bg-pink-500/30 transition-all border border-pink-500/30"
                >
                  💕 Use Crush Template
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/60 mb-2">Hunt Title</label>
                <input
                  value={huntTitle}
                  onChange={(e) => setHuntTitle(e.target.value)}
                  placeholder="e.g., Coffee Shop Adventure"
                  className="w-full py-3.5 px-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white/60 mb-2">Description</label>
                <textarea
                  value={huntDescription}
                  onChange={(e) => setHuntDescription(e.target.value)}
                  placeholder="Set the mood for your adventure..."
                  rows={4}
                  className="w-full py-3.5 px-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all resize-none"
                />
              </div>

              {/* Crush Mode */}
              <div className="glass rounded-2xl p-5 space-y-4 bg-gradient-to-r from-pink-500/5 to-rose-500/5">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  💕 Crush Mode
                </h3>
                <label className="flex items-center justify-between">
                  <span className="text-sm text-white/60">Enable Crush Mode</span>
                  <button
                    onClick={() => setIsCrushMode(!isCrushMode)}
                    className={`w-12 h-6 rounded-full transition-all ${
                      isCrushMode ? 'bg-gradient-to-r from-indigo-500 to-pink-500' : 'bg-white/10'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      isCrushMode ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </label>
                {isCrushMode && (
                  <label className="flex items-center justify-between">
                    <span className="text-sm text-white/60">Anonymous Mode</span>
                    <button
                      onClick={() => setIsAnonymous(!isAnonymous)}
                      className={`w-12 h-6 rounded-full transition-all ${
                        isAnonymous ? 'bg-gradient-to-r from-pink-500 to-rose-500' : 'bg-white/10'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        isAnonymous ? 'translate-x-6' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </label>
                )}
                {isCrushMode && (
                  <p className="text-xs text-white/40 leading-relaxed">
                    Your identity stays hidden until all challenges are completed. 
                    Mystery builds anticipation. 😋
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => setCurrentStep('challenges')}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium hover:shadow-[0_0_30px_rgba(99,102,241,0.3)] transition-all duration-300"
            >
              Add Challenges →
            </button>
          </motion.div>
        )}

        {/* Step 2: Challenge Builder */}
        {currentStep === 'challenges' && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Challenges ({challenges.length})</h2>
              <button
                onClick={addChallenge}
                className="px-5 py-2.5 rounded-2xl glass text-white text-sm font-medium hover:bg-white/20 transition-all"
              >
                + Add Challenge
              </button>
            </div>

            {/* Example challenges */}
            {challenges.length === 0 && (
              <div className="glass rounded-3xl p-6">
                <h3 className="text-sm font-semibold text-white/60 mb-4">✨ Ideas to start:</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EXAMPLE_CHALLENGES.map((example) => (
                    <button
                      key={example}
                      onClick={() => handleExampleClick(example)}
                      className="text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white text-xs transition-all"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <AnimatePresence>
              {challenges.map((challenge, i) => (
                <motion.div
                  key={challenge.id}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  className="glass rounded-3xl p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-indigo-400 font-medium">Challenge #{i + 1}</span>
                    <button
                      onClick={() => removeChallenge(challenge.id)}
                      className="text-red-400/60 hover:text-red-400 text-sm"
                    >
                      Remove
                    </button>
                  </div>

                  {/* Challenge Title */}
                  <div>
                    <label className="block text-xs text-white/40 mb-1.5">Title</label>
                    <input
                      value={challenge.title}
                      onChange={(e) => updateChallenge(challenge.id, { title: e.target.value })}
                      placeholder="What should they do?"
                      className="w-full py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/50 text-sm transition-all"
                    />
                  </div>

                  {/* Challenge Description */}
                  <div>
                    <label className="block text-xs text-white/40 mb-1.5">Description</label>
                    <textarea
                      value={challenge.description}
                      onChange={(e) => updateChallenge(challenge.id, { description: e.target.value })}
                      placeholder="Add details to make it exciting..."
                      rows={2}
                      className="w-full py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/50 text-sm transition-all resize-none"
                    />
                  </div>

                  {/* Challenge Type */}
                  <div>
                    <label className="block text-xs text-white/40 mb-1.5">Type</label>
                    <div className="flex flex-wrap gap-2">
                      {CHALLENGE_TYPES.map((ct) => (
                        <button
                          key={ct.type}
                          onClick={() => updateChallenge(challenge.id, { type: ct.type })}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                            challenge.type === ct.type
                              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                              : 'bg-white/5 text-white/40 hover:bg-white/10 border border-transparent'
                          }`}
                        >
                          {ct.icon} {ct.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Difficulty */}
                  <div>
                    <label className="block text-xs text-white/40 mb-1.5">Difficulty</label>
                    <div className="flex gap-2">
                      {DIFFICULTIES.map((d) => (
                        <button
                          key={d.value}
                          onClick={() => updateChallenge(challenge.id, { difficulty: d.value })}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                            challenge.difficulty === d.value
                              ? d.color + ' border border-white/10'
                              : 'bg-white/5 text-white/40 hover:bg-white/10'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Hint */}
                  <div>
                    <label className="block text-xs text-white/40 mb-1.5">Hint (optional)</label>
                    <input
                      value={challenge.hint}
                      onChange={(e) => updateChallenge(challenge.id, { hint: e.target.value })}
                      placeholder="Give them a little clue..."
                      className="w-full py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/50 text-sm transition-all"
                    />
                  </div>

                  {/* Hidden Message (unlock reward) */}
                  <div className="glass rounded-xl p-4 bg-gradient-to-r from-pink-500/5 to-purple-500/5">
                    <label className="block text-xs text-pink-400/80 mb-1.5 font-medium">
                      💌 Hidden Message (unlocks on completion)
                    </label>
                    <textarea
                      value={challenge.hiddenMessage}
                      onChange={(e) => updateChallenge(challenge.id, { hiddenMessage: e.target.value })}
                      placeholder="What do you want to reveal when they complete this?"
                      rows={2}
                      className="w-full py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-pink-500/50 text-sm transition-all resize-none"
                    />
                  </div>

                  {/* Reward Clue */}
                  <div>
                    <label className="block text-xs text-white/40 mb-1.5">🎁 Reward Clue</label>
                    <input
                      value={challenge.reward}
                      onChange={(e) => updateChallenge(challenge.id, { reward: e.target.value })}
                      placeholder="e.g., This leads to your coffee date..."
                      className="w-full py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500/50 text-sm transition-all"
                    />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <div className="flex gap-4">
              <button
                onClick={() => setCurrentStep('details')}
                className="flex-1 py-4 rounded-2xl border border-white/10 text-white/70 font-medium hover:bg-white/5 transition-all"
              >
                ← Back
              </button>
              <button
                onClick={() => setCurrentStep('review')}
                disabled={challenges.length === 0}
                className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium hover:shadow-[0_0_30px_rgba(99,102,241,0.3)] transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Review Hunt →
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Review */}
        {currentStep === 'review' && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="glass rounded-3xl p-8 space-y-6">
              <h2 className="text-xl font-bold text-white">Ready to Launch</h2>

              <div className="space-y-4">
                <div className="glass rounded-2xl p-5">
                  <p className="text-xs text-white/40 mb-1">Hunt Title</p>
                  <p className="text-white font-medium">{huntTitle || 'Untitled Hunt'}</p>
                </div>

                {huntDescription && (
                  <div className="glass rounded-2xl p-5">
                    <p className="text-xs text-white/40 mb-1">Description</p>
                    <p className="text-white/70 text-sm">{huntDescription}</p>
                  </div>
                )}

                <div className="glass rounded-2xl p-5 space-y-3">
                  <p className="text-xs text-white/40">Challenges ({challenges.length})</p>
                  {challenges.map((c, i) => (
                    <div key={c.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                      <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 text-xs flex items-center justify-center font-medium">
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{c.title || 'Untitled Challenge'}</p>
                        <p className="text-xs text-white/40">{c.type} · {c.difficulty}</p>
                      </div>
                      {c.hiddenMessage && <span className="text-xs text-pink-400">💌</span>}
                    </div>
                  ))}
                </div>

                {(isCrushMode || isAnonymous) && (
                  <div className="glass rounded-2xl p-5 bg-gradient-to-r from-pink-500/5 to-rose-500/5">
                    <p className="text-xs text-white/40 mb-2">Special Mode</p>
                    {isCrushMode && <p className="text-sm text-pink-300">💕 Crush Mode enabled</p>}
                    {isAnonymous && <p className="text-sm text-rose-300">👤 Anonymous mode enabled</p>}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setCurrentStep('challenges')}
                className="flex-1 py-4 rounded-2xl border border-white/10 text-white/70 font-medium hover:bg-white/5 transition-all"
              >
                ← Edit
              </button>
              <button
                onClick={handleLaunchHunt}
                disabled={launching}
                className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-medium hover:shadow-[0_0_30px_rgba(52,211,153,0.3)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {launching ? 'Launching...' : '✨ Launch Hunt'}
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 4: Success */}
        {currentStep === 'success' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="glass rounded-3xl p-10 text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto mb-6 text-4xl shadow-[0_0_40px_rgba(52,211,153,0.4)]">
                ✨
              </div>
              <h2 className="text-3xl font-bold text-white">Hunt Created!</h2>
              <p className="text-white/60">Your adventure is ready to begin. Send this link to your crush.</p>

              <div className="glass bg-black/40 rounded-2xl p-6 border border-white/10 mt-8 text-left">
                <p className="text-xs text-white/40 mb-2">Invite Link</p>
                <div className="flex gap-3">
                  <input
                    readOnly
                    value={`${origin}/hunt/${createdHuntId}`}
                    className="flex-1 bg-transparent text-indigo-300 font-medium text-sm outline-none cursor-text"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${origin}/hunt/${createdHuntId}`);
                      alert('Copied to clipboard!');
                    }}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <Link
                href="/dashboard"
                className="flex-1 py-4 text-center rounded-2xl border border-white/10 text-white/70 font-medium hover:bg-white/5 transition-all"
              >
                Go to Dashboard
              </Link>
              <Link
                href={`/hunt/${createdHuntId}`}
                className="flex-1 py-4 text-center rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium hover:shadow-[0_0_30px_rgba(99,102,241,0.3)] transition-all duration-300"
              >
                View Hunt
              </Link>
            </div>
          </motion.div>
        )}
      </div>
      <Navigation />
    </div>
  );
}
