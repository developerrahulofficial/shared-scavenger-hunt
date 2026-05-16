'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Challenge {
  id: string;
  title: string;
  description: string;
  hint?: string;
  type: string;
  difficulty: string;
  completed: boolean;
  unlocked?: boolean;
}

const CHALLENGES_DATA: Challenge[] = [
  {
    id: '1',
    title: 'Find a cozy coffee spot',
    description: 'Find the most aesthetic café in your area and send a photo of their best latte art.',
    hint: 'Look for places with plants and warm lighting 🌿',
    type: 'photo',
    difficulty: 'easy',
    completed: false,
  },
  {
    id: '2',
    title: 'Record the sound of rain',
    description: 'Find a quiet spot and record 15 seconds of rain falling. Close your eyes and just listen.',
    hint: 'Check the weather app first 🌧️',
    type: 'audio',
    difficulty: 'medium',
    completed: false,
  },
  {
    id: '3',
    title: 'Sunset at golden hour',
    description: 'Take a photo of the sunset at exactly 7 PM. Don\'t be late.',
    hint: 'Find a high spot with a clear view of the horizon 🌅',
    type: 'time',
    difficulty: 'hard',
    completed: false,
  },
];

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
  const [challenges, setChallenges] = useState(CHALLENGES_DATA);
  const [activeChallenge, setActiveChallenge] = useState<string | null>(null);
  const [showUnlock, setShowUnlock] = useState(false);
  const [currentUnlock, setCurrentUnlock] = useState<Challenge | null>(null);

  const completeChallenge = (id: string) => {
    setChallenges(challenges.map((c) =>
      c.id === id ? { ...c, completed: true, unlocked: true } : c
    ));
    const challenge = challenges.find((c) => c.id === id);
    if (challenge) {
      setCurrentUnlock(challenge);
      setShowUnlock(true);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Ambient glows */}
      <div className="fixed top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[200px]" />
      <div className="fixed bottom-0 left-0 w-80 h-80 bg-pink-500/10 rounded-full blur-[200px]" />

      <div className="relative z-10 max-w-2xl mx-auto px-6 py-8">
        {/* Hunt Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center mx-auto mb-4 text-2xl">
            🗺️
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">A Secret Adventure Awaits</h1>
          <p className="text-white/50 text-sm">
            Someone created this just for you. Complete each challenge to unlock hidden messages.
          </p>
        </motion.div>

        {/* Progress */}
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
              animate={{ width: `${(challenges.filter((c) => c.completed).length / challenges.length) * 100}%` }}
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full"
            />
          </div>
        </motion.div>

        {/* Challenges */}
        <div className="space-y-4">
          {challenges.map((challenge, i) => (
            <motion.div
              key={challenge.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className={`glass rounded-3xl overflow-hidden transition-all duration-500 ${
                challenge.completed ? 'opacity-60' : ''
              }`}
            >
              <button
                onClick={() => setActiveChallenge(activeChallenge === challenge.id ? null : challenge.id)}
                className="w-full p-6 text-left flex items-center gap-4"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                  challenge.completed
                    ? 'bg-emerald-500/20'
                    : 'bg-indigo-500/20'
                }`}>
                  {challenge.completed ? '✅' : DETECTED_TYPES[challenge.type] || '🎯'}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`font-semibold ${
                    challenge.completed ? 'text-white/50 line-through' : 'text-white'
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
                    <p className="text-sm text-white/60 leading-relaxed">
                      {challenge.description}
                    </p>
                    {challenge.hint && (
                      <div className="glass rounded-xl p-4 bg-gradient-to-r from-amber-500/5 to-orange-500/5">
                        <p className="text-xs text-amber-400/80 font-medium mb-1">💡 Hint</p>
                        <p className="text-sm text-amber-200/70">{challenge.hint}</p>
                      </div>
                    )}
                    {!challenge.completed && (
                      <div className="flex gap-3">
                        <button
                          onClick={() => completeChallenge(challenge.id)}
                          className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all"
                        >
                          Upload Proof
                        </button>
                        <button className="px-4 py-3 rounded-xl border border-white/10 text-white/50 text-sm hover:bg-white/5 transition-all">
                          Skip
                        </button>
                      </div>
                    )}
                    {challenge.completed && (
                      <div className="glass rounded-xl p-4 bg-gradient-to-r from-emerald-500/5 to-teal-500/5 text-center">
                        <p className="text-sm text-emerald-400 font-medium">✓ Challenge Complete</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Final Reward CTA */}
        {challenges.every((c) => c.completed) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="mt-8 glass rounded-3xl p-8 text-center bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10"
          >
            <motion.div
              animate={{ rotate: [0, -10, 10, -10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-5xl mb-4"
            >
              🏆
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-2">All Challenges Complete!</h2>
            <p className="text-white/50 mb-6">You&apos;ve unlocked every secret. Claim your reward.</p>
            <button className="px-8 py-4 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 text-white font-bold text-lg hover:shadow-[0_0_40px_rgba(219,39,119,0.4)] transition-all duration-300">
              Claim Your Reward 😋
            </button>
          </motion.div>
        )}
      </div>

      {/* Unlock Modal */}
      <AnimatePresence>
        {showUnlock && currentUnlock && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="glass rounded-3xl p-8 max-w-sm w-full text-center"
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
                className="text-xl font-bold text-white mb-2"
              >
                Message Unlocked!
              </motion.h3>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-white/60 text-sm leading-relaxed mb-6"
              >
                &ldquo;{currentUnlock.description}&rdquo;
              </motion.p>
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                onClick={() => setShowUnlock(false)}
                className="px-6 py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition-all"
              >
                Continue →
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
