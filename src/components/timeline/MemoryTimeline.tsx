'use client';

import { motion } from 'framer-motion';

const MEMORIES = [
  {
    id: '1',
    title: 'First challenge completed',
    description: 'Found the cozy coffee spot',
    icon: '☕',
    time: '2 hours ago',
  },
  {
    id: '2',
    title: 'Message unlocked',
    description: 'A sweet surprise awaits',
    icon: '💌',
    time: '1 hour ago',
  },
  {
    id: '3',
    title: 'New location explored',
    description: 'Sunset point discovered',
    icon: '📍',
    time: '30 mins ago',
  },
  {
    id: '4',
    title: 'Photo added',
    description: 'Golden hour captured',
    icon: '📸',
    time: 'Just now',
  },
];

export default function MemoryTimeline() {
  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-indigo-500/50 via-purple-500/50 to-pink-500/50" />

      <div className="space-y-6">
        {MEMORIES.map((memory, i) => (
          <motion.div
            key={memory.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 }}
            className="relative flex items-start gap-4 pl-0"
          >
            {/* Dot */}
            <div className="relative z-10 flex-shrink-0">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-indigo-500 to-pink-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
            </div>

            {/* Card spacer */}
            <div className="flex-1 min-w-0">
              <div className="glass rounded-2xl p-4 ml-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{memory.icon}</span>
                  <h4 className="text-sm font-semibold text-white">{memory.title}</h4>
                </div>
                <p className="text-xs text-white/50">{memory.description}</p>
                <p className="text-[10px] text-white/30 mt-1">{memory.time}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
