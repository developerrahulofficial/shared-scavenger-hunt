'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CrushMode() {
  const [compatibility, setCompatibility] = useState(34);
  const [insights] = useState([
    '87% chance you both romanticize rain.',
    'You both choose late-night walks.',
    'Your duo energy: Chaos + Calm.',
    'Scientifically proven: You should probably hang out.',
  ]);

  const increaseCompatibility = () => {
    setCompatibility(Math.min(100, compatibility + 11));
  };

  return (
    <div className="space-y-6">
      {/* Compatibility Meter */}
      <div className="glass rounded-3xl p-6 bg-gradient-to-br from-pink-500/5 via-rose-500/5 to-purple-500/5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">💕 Compatibility</h3>
          <span className="text-2xl font-bold gradient-text">{compatibility}%</span>
        </div>
        <div className="h-3 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${compatibility}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500"
          />
        </div>

        {/* Insights */}
        <div className="mt-6 space-y-2">
          <AnimatePresence>
            {insights.map((insight, i) => (
              <motion.div
                key={insight}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="flex items-center gap-2"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                <p className="text-sm text-white/50">{insight}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="glass rounded-3xl p-6"
      >
        <h3 className="text-sm font-semibold text-white mb-4">💫 Mystery Actions</h3>
        <div className="space-y-3">
          <button
            onClick={increaseCompatibility}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 text-white text-sm font-medium hover:shadow-[0_0_20px_rgba(219,39,119,0.3)] transition-all"
          >
            Send a mystery clue
          </button>
          <button className="w-full py-3 rounded-xl glass text-white/70 text-sm font-medium hover:bg-white/10 transition-all">
            Unlock anonymous message
          </button>
        </div>
      </motion.div>

      {/* 100% Celebration */}
      <AnimatePresence>
        {compatibility >= 100 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-3xl p-8 text-center bg-gradient-to-br from-yellow-500/10 via-amber-500/10 to-orange-500/10"
          >
            <div className="text-5xl mb-4">🎉</div>
            <h3 className="text-xl font-bold text-white mb-2">You officially survived each other&apos;s chaos 😋</h3>
            <p className="text-sm text-white/50">100% compatibility achieved!</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
