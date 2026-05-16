'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo } from 'react';

interface RewardProps {
  isOpen: boolean;
  onAccept: () => void;
  onSuggest: () => void;
  onSchedule: () => void;
}

const REWARDS = [
  { emoji: '☕', title: 'Unlocked: One Cold Coffee Date ☕', desc: 'The perfect excuse to finally meet.' },
  { emoji: '🍦', title: 'Mission Complete → Claim Your Ice Cream', desc: 'Sweet treats for sweet people.' },
  { emoji: '🌅', title: 'Reward: Momos + Sunset Walk', desc: 'Good food, better company.' },
  { emoji: '🎮', title: 'Final Boss Battle: Survive One Awkward Date With Me', desc: 'I promise it won\'t be that awkward.' },
  { emoji: '☕', title: 'Find the café with the worst playlist. I\'ll join you there.', desc: 'Bad music, great company.' },
];

export default function RewardCinematic({ isOpen, onAccept, onSuggest, onSchedule }: RewardProps) {
  const [showCountdown, setShowCountdown] = useState(true);
  const [showMontage, setShowMontage] = useState(false);
  const [showReward, setShowReward] = useState(false);
  const reward = useMemo(() => REWARDS[Math.floor(Math.random() * REWARDS.length)], []);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black"
        >
          {/* Cinematic countdown */}
          <AnimatePresence>
            {showCountdown && (
              <motion.div
                exit={{ opacity: 0, scale: 2 }}
                className="text-center"
              >
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-lg text-white/60 mb-4"
                >
                  FINAL LEVEL COMPLETED
                </motion.p>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 100 }}
                  className="text-8xl font-bold gradient-text mb-4"
                >
                  🏆
                </motion.div>
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.5 }}
                  onClick={() => { setShowCountdown(false); setShowMontage(true); }}
                  className="px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold"
                >
                  Reveal Reward →
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Memory montage */}
          <AnimatePresence>
            {showMontage && !showReward && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center space-y-6 px-6"
              >
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-2xl font-bold text-white"
                >
                  Your Adventure
                </motion.h2>
                <div className="flex flex-wrap justify-center gap-3">
                  {['📍 3 cities', '🔍 17 clues', '💫 42 memories', '🚶 11.4km'].map((stat, i) => (
                    <motion.div
                      key={stat}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.2 }}
                      className="glass rounded-2xl px-4 py-3"
                    >
                      <p className="text-sm text-white font-medium">{stat}</p>
                    </motion.div>
                  ))}
                </div>
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.5 }}
                  onClick={() => { setShowMontage(false); setShowReward(true); }}
                  className="px-8 py-4 rounded-2xl glass text-white font-semibold"
                >
                  See What You Unlocked →
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Final reward reveal */}
          <AnimatePresence>
            {showReward && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center px-6 max-w-sm"
              >
                {/* Floating polaroids background */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  {[...Array(6)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-16 h-20 bg-white/5 rounded-lg"
                      style={{
                        left: `${10 + i * 15}%`,
                        top: `${5 + (i % 3) * 25}%`,
                        rotate: `${(i % 2 === 0 ? -10 : 10) + i * 3}deg`,
                      }}
                      animate={{
                        y: [0, -10, 0],
                        rotate: [`${(i % 2 === 0 ? -10 : 10) + i * 3}deg`, `${(i % 2 === 0 ? -5 : 15) + i * 3}deg`, `${(i % 2 === 0 ? -10 : 10) + i * 3}deg`],
                      }}
                      transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.5 }}
                    />
                  ))}
                </div>

                <motion.div className="relative z-10">
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 150, delay: 0.3 }}
                    className="text-7xl mb-6"
                  >
                    {reward.emoji}
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="text-sm text-white/50 mb-2"
                  >
                    You completed every challenge...
                  </motion.p>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                    className="text-lg text-pink-400 font-medium mb-6"
                  >
                    Now it&apos;s my turn 😋
                  </motion.p>

                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.2 }}
                    className="text-2xl font-bold text-white mb-2"
                  >
                    {reward.title}
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5 }}
                    className="text-white/40 text-sm mb-8"
                  >
                    {reward.desc}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.8 }}
                    className="space-y-3"
                  >
                    <button
                      onClick={onAccept}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 text-white font-bold text-lg hover:shadow-[0_0_40px_rgba(219,39,119,0.4)] transition-all duration-300"
                    >
                      Accept Mission
                    </button>
                    <div className="flex gap-3">
                      <button
                        onClick={onSuggest}
                        className="flex-1 py-3 rounded-2xl glass text-white/70 text-sm font-medium hover:bg-white/10 transition-all"
                      >
                        Suggest Another Place
                      </button>
                      <button
                        onClick={onSchedule}
                        className="flex-1 py-3 rounded-2xl glass text-white/70 text-sm font-medium hover:bg-white/10 transition-all"
                      >
                        Schedule Adventure
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
