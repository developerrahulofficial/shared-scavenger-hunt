'use client';

import { motion } from 'framer-motion';
import Navigation from '@/components/ui/Navigation';

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-black">
      <div className="fixed inset-0 bg-gradient-to-b from-indigo-950/20 via-black to-black" />
      <div className="fixed top-1/3 right-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-[150px]" />

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-8 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center mx-auto mb-4 text-3xl shadow-[0_0_40px_rgba(99,102,241,0.3)]">
            👤
          </div>
          <h1 className="text-2xl font-bold text-white">Adventurer</h1>
          <p className="text-white/40 text-sm">Level 3 Explorer</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4 mb-8"
        >
          {[
            { label: 'Hunts Created', value: '3' },
            { label: 'Challenges Done', value: '17' },
            { label: 'Memories', value: '42' },
          ].map((stat) => (
            <div key={stat.label} className="glass rounded-2xl p-4 text-center">
              <p className="text-2xl font-bold gradient-text">{stat.value}</p>
              <p className="text-xs text-white/40 mt-1">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-3xl p-6 mb-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4">🏆 Badges</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { icon: '🌍', label: 'Certified Explorer' },
              { icon: '💕', label: 'Hopeless Romantic' },
              { icon: '🌙', label: 'Midnight Walker' },
            ].map((badge) => (
              <div
                key={badge.label}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10"
              >
                <span>{badge.icon}</span>
                <span className="text-xs text-white/70">{badge.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-3xl p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4">📊 Adventure Stats</h2>
          <div className="space-y-3">
            {[
              { label: 'Total XP', value: '2,847' },
              { label: 'Adventure Streak', value: '5 days' },
              { label: 'Cities Explored', value: '3' },
              { label: 'Distance Walked', value: '11.4 km' },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <span className="text-sm text-white/50">{stat.label}</span>
                <span className="text-sm text-white font-medium">{stat.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
      <Navigation />
    </div>
  );
}
