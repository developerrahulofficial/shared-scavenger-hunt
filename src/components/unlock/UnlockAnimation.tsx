'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

interface UnlockAnimationProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'message' | 'photo' | 'audio' | 'video' | 'reward';
  title: string;
  content: string;
  emoji?: string;
  mediaUrl?: string;
}

export default function UnlockAnimation({
  isOpen,
  onClose,
  type,
  title,
  content,
  emoji = '💌',
  mediaUrl,
}: UnlockAnimationProps) {
  const [showContent, setShowContent] = useState(false);
  const [showTypewriter, setShowTypewriter] = useState(false);
  const [particles] = useState(() =>
    [...Array(12)].map(() => ({
      x: Math.random() * 200 - 100,
      y: Math.random() * 200 - 100,
      duration: 2 + Math.random() * 2,
      delay: Math.random() * 2,
      left: Math.random() * 40 - 20,
      top: Math.random() * 40 - 20,
    }))
  );

  useEffect(() => {
    if (isOpen) {
      const t1 = setTimeout(() => setShowContent(true), 800);
      const t2 = setTimeout(() => setShowTypewriter(true), 1400);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    } else {
      setShowContent(false);
      setShowTypewriter(false);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/90 backdrop-blur-md"
        >
          {/* Particles */}
          {particles.map((p, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-gradient-to-r from-indigo-500 to-pink-500"
              initial={{ opacity: 0, x: 0, y: 0 }}
              animate={{
                opacity: [0, 1, 0],
                x: p.x,
                y: p.y,
                scale: [0, 1.5, 0],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                delay: p.delay,
              }}
              style={{
                left: `calc(50% + ${p.left}px)`,
                top: `calc(50% + ${p.top}px)`,
              }}
            />
          ))}

          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
            className="glass rounded-3xl p-8 max-w-sm w-full text-center relative overflow-hidden"
          >
            {/* Glow border */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10" />

            {/* Envelope opening animation */}
            <motion.div className="relative z-10">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{
                  scale: 1,
                  rotate: 0,
                  y: [0, -10, 0],
                }}
                transition={{
                  type: 'spring',
                  stiffness: 200,
                  delay: 0.2,
                }}
                className="text-6xl mb-6"
              >
                {emoji}
              </motion.div>

              <AnimatePresence>
                {showContent && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <h3 className="text-xl font-bold text-white">{title}</h3>

                    {type === 'message' && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-white/70 text-sm leading-relaxed"
                      >
                        {showTypewriter ? (
                          content.split('').map((char, i) => (
                            <motion.span
                              key={i}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: i * 0.03 }}
                            >
                              {char}
                            </motion.span>
                          ))
                        ) : (
                          <span className="opacity-0">{content}</span>
                        )}
                      </motion.p>
                    )}

                    {type === 'photo' && mediaUrl && (
                      <div className="glass rounded-2xl p-2">
                        <div className="w-full aspect-video rounded-xl bg-gradient-to-br from-indigo-500/20 to-pink-500/20 flex items-center justify-center text-4xl">
                          🖼️
                        </div>
                      </div>
                    )}

                    {type === 'audio' && (
                      <div className="glass rounded-2xl p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-pink-500/20 flex items-center justify-center text-lg">🎵</div>
                        <div className="flex-1">
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-gradient-to-r from-pink-500 to-rose-500 rounded-full"
                              animate={{ width: ['0%', '100%', '0%'] }}
                              transition={{ duration: 3, repeat: Infinity }}
                            />
                          </div>
                        </div>
                        <span className="text-xs text-white/40">0:15</span>
                      </div>
                    )}

                    {type === 'reward' && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                        className="glass rounded-2xl p-6 bg-gradient-to-br from-amber-500/10 to-orange-500/10"
                      >
                        <p className="text-2xl font-bold gradient-text">{content}</p>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2 }}
              onClick={onClose}
              className="mt-6 px-6 py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition-all relative z-10"
            >
              {type === 'reward' ? 'Claim It →' : 'Continue →'}
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
