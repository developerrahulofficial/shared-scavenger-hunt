'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';

const FloatingPolaroid = ({ x, y, rotation, delay, emoji, label }: { x: number; y: number; rotation: number; delay: number; emoji: string; label: string }) => (
  <motion.div
    className="absolute w-24 h-28 md:w-32 md:h-36 bg-white/5 backdrop-blur-md rounded-lg p-2 shadow-2xl border border-white/10"
    style={{ left: `${x}%`, top: `${y}%`, rotate: `${rotation}deg` }}
    animate={{
      y: [0, -15, 0],
      rotate: [`${rotation}deg`, `${rotation + 3}deg`, `${rotation}deg`],
    }}
    transition={{
      duration: 6 + delay,
      repeat: Infinity,
      ease: 'easeInOut',
      delay,
    }}
  >
    <div className="w-full h-3/4 rounded mb-1 flex items-center justify-center text-3xl bg-gradient-to-br from-indigo-500/20 to-pink-500/20">
      {emoji}
    </div>
    <div className="h-1/4 flex items-center justify-center">
      <p className="text-[8px] text-white/60 truncate">{label}</p>
    </div>
  </motion.div>
);

const FloatingCard = ({ children, x, y, delay }: { children: React.ReactNode; x: number; y: number; delay: number }) => (
  <motion.div
    className="absolute glass rounded-2xl p-4 shadow-2xl hidden md:block"
    style={{ left: `${x}%`, top: `${y}%` }}
    animate={{
      y: [0, -10, 0],
      x: [0, 5, 0],
    }}
    transition={{
      duration: 5 + delay,
      repeat: Infinity,
      ease: 'easeInOut',
      delay,
    }}
  >
    {children}
  </motion.div>
);

function AnimatedDemo() {
  return (
    <div className="relative w-full max-w-4xl mx-auto mt-16">
      <div className="glass rounded-3xl p-6 md:p-10 border border-white/10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {[
            { emoji: '🎯', title: 'Send Challenge', desc: 'Find the best coffee in town', color: 'from-indigo-500 to-violet-500' },
            { emoji: '📸', title: 'Upload Proof', desc: 'Photo uploaded ✓', color: 'from-purple-500 to-pink-500' },
            { emoji: '💌', title: 'Unlock Message', desc: 'Secret revealed ✨', color: 'from-pink-500 to-rose-500' },
            { emoji: '🏆', title: 'Claim Reward', desc: '☕ Coffee date!', color: 'from-amber-500 to-orange-500' },
          ].map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1 + i * 0.3 }}
              className="glass rounded-2xl p-4 text-center hover:bg-white/[0.08] transition-all"
            >
              <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${step.color} bg-opacity-20 flex items-center justify-center mx-auto mb-3 text-xl`}>
                {step.emoji}
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">{step.title}</h3>
              <p className="text-xs text-white/40">{step.desc}</p>
              <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full bg-gradient-to-r ${step.color} rounded-full`}
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 2, delay: 1.2 + i * 0.3, ease: 'easeInOut' }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Step labels */}
        <div className="hidden md:flex items-center justify-center gap-2 mt-6">
          {['Send', 'Snap', 'Unlock', 'Reward'].map((label, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 + i * 0.3 }}
              className="flex items-center gap-2"
            >
              <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] text-white/60">{i + 1}</div>
              <span className="text-xs text-white/40">{label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { scrollYProgress } = useScroll();
  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      {/* Background gradients */}
      <motion.div className="fixed inset-0 bg-gradient-to-b from-indigo-950/50 via-black to-black z-0" style={{ y: backgroundY }} />

      {/* Ambient glows */}
      <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-[128px] animate-pulse" />
      <div className="fixed bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-[128px] animate-pulse" style={{ animationDelay: '2s' }} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-500/10 rounded-full blur-[200px] animate-pulse" style={{ animationDelay: '4s' }} />

      {/* Grid overlay */}
      <div className="fixed inset-0 opacity-[0.03]">
        <div className="w-full h-full" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* Floating elements */}
      <FloatingPolaroid x={5} y={15} rotation={-8} delay={0} emoji="☕" label="Coffee date" />
      <FloatingPolaroid x={78} y={10} rotation={6} delay={1} emoji="🌅" label="Sunset walk" />
      <FloatingPolaroid x={82} y={55} rotation={-12} delay={2} emoji="🎵" label="Late night" />
      <FloatingPolaroid x={8} y={60} rotation={10} delay={0.5} emoji="💫" label="Memories" />
      <FloatingPolaroid x={50} y={3} rotation={-4} delay={1.5} emoji="✨" label="Adventure" />
      <FloatingPolaroid x={45} y={72} rotation={7} delay={2.5} emoji="🎯" label="Mission" />

      <FloatingCard x={3} y={40} delay={0}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-indigo-500/30 flex items-center justify-center">📍</div>
          <div>
            <p className="text-xs text-white/80 font-medium">Find a mural</p>
            <p className="text-[10px] text-white/40">Challenge #1</p>
          </div>
        </div>
      </FloatingCard>

      <FloatingCard x={72} y={28} delay={1.5}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-500/30 flex items-center justify-center">📸</div>
          <div>
            <p className="text-xs text-white/80 font-medium">Photo uploaded!</p>
            <p className="text-[10px] text-white/40">Challenge complete</p>
          </div>
        </div>
      </FloatingCard>

      <FloatingCard x={60} y={65} delay={3}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-pink-500/30 flex items-center justify-center">💝</div>
          <div>
            <p className="text-xs text-white/80 font-medium">Message unlocked!</p>
            <p className="text-[10px] text-white/40">New clue revealed</p>
          </div>
        </div>
      </FloatingCard>

      {/* Main hero */}
      <div className="relative z-10 min-h-screen max-w-7xl mx-auto flex flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6"
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-xs font-medium text-white/80">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            New adventure experience
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-5xl md:text-7xl lg:text-8xl font-bold leading-tight mb-6 tracking-tight"
        >
          Turn <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">awkward texting</span>
          <br />
          into real{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-400 via-rose-400 to-amber-400">adventures</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-lg md:text-2xl text-white/60 max-w-3xl mb-12 leading-relaxed"
        >
          Create scavenger hunts, unlock memories, and turn your crush into your favorite adventure partner.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 mb-20"
        >
          <Link
            href="/signup"
            className="group relative px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-lg overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(99,102,241,0.4)]"
          >
            <span className="relative z-10">Start a Hunt</span>
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </Link>
          <Link
            href="/login"
            className="px-8 py-4 rounded-2xl glass text-white/80 font-semibold text-lg transition-all duration-300 hover:bg-white/20 hover:text-white border border-white/10"
          >
            Watch Demo
          </Link>
        </motion.div>

        {/* Live Demo */}
        <AnimatedDemo />
      </div>

      <footer className="relative z-10 text-center py-8 text-white/20 text-xs">
        Shared Scavenger Hunt © 2026
      </footer>
    </div>
  );
}
