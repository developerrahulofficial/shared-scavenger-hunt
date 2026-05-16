'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Navigation from '@/components/ui/Navigation';
import { supabase } from '@/lib/supabase';

export default function DashboardPage() {
  const [hunts, setHunts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    const fetchHunts = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        
        // Fetch hunts where user is creator
        const { data } = await supabase
          .from('hunts')
          .select(`
            id, title, status, crush_mode, invite_code, created_at,
            challenges(id)
          `)
          .eq('creator_id', user.id)
          .order('created_at', { ascending: false });
          
        if (data) {
          // Fetch progress counts
          const huntIds = data.map(h => h.id);
          const { data: progressData } = await supabase
            .from('hunt_progress')
            .select('hunt_id, completed')
            .in('hunt_id', huntIds)
            .eq('completed', true);
            
          const progressMap: Record<string, number> = {};
          progressData?.forEach(p => {
            progressMap[p.hunt_id] = (progressMap[p.hunt_id] || 0) + 1;
          });

          setHunts(data.map(h => ({
            id: h.id,
            title: h.title,
            status: h.status,
            progress: progressMap[h.id] || 0,
            total: h.challenges.length || 0,
            partner: h.crush_mode ? 'Crush Mode 💕' : 'Standard',
            inviteCode: h.invite_code
          })));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    
    fetchHunts();
  }, []);

  return (
    <div className="min-h-screen bg-black">
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 via-black to-black" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8 md:py-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-10"
        >
          <div>
            <h1 className="text-2xl font-bold text-white">Your Hunts</h1>
            <p className="text-white/40 text-sm">Create adventures, unlock memories</p>
          </div>
          <Link
            href="/create"
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-sm hover:shadow-[0_0_30px_rgba(99,102,241,0.3)] transition-all duration-300"
          >
            + New Hunt
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4 mb-10 md:mb-16 md:gap-8"
        >
          {[
            { label: 'Active Hunts', value: hunts.length.toString() },
            { label: 'Challenges Done', value: hunts.reduce((acc, h) => acc + h.progress, 0).toString() },
            { label: 'Memories', value: hunts.reduce((acc, h) => acc + h.progress, 0).toString() },
          ].map((stat) => (
            <div key={stat.label} className="glass rounded-2xl p-4 text-center">
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-white/40 mt-1">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Hunt List */}
        {loading ? (
          <div className="text-white/50 text-center py-10">Loading hunts...</div>
        ) : hunts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {hunts.map((hunt, i) => (
              <motion.div
                key={hunt.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="glass rounded-3xl p-6 hover:bg-white/[0.08] transition-all duration-300 group flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white group-hover:text-indigo-300 transition-colors">
                      {hunt.title}
                    </h3>
                    <p className="text-sm text-white/40">{hunt.partner}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    hunt.status === 'active'
                      ? 'bg-green-500/10 text-green-400'
                      : 'bg-blue-500/10 text-blue-400'
                  }`}>
                    {hunt.status === 'active' ? '● Live' : '✓ Done'}
                  </span>
                </div>
                
                <div className="mb-4">
                  <p className="text-xs text-white/30 mb-1">Invite Code: {hunt.inviteCode}</p>
                  <p className="text-xs text-white/30">Link: <span className="text-indigo-400">{origin ? `${origin}/hunt/${hunt.id}` : `/hunt/${hunt.id}`}</span></p>
                </div>

                <div className="flex items-center gap-4 mt-auto mb-4">
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(hunt.progress / Math.max(hunt.total, 1)) * 100}%` }}
                      transition={{ duration: 1, delay: 0.5 + i * 0.2 }}
                      className={`h-full rounded-full ${
                        hunt.progress >= hunt.total
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                          : 'bg-gradient-to-r from-indigo-500 to-pink-500'
                      }`}
                    />
                  </div>
                  <span className="text-xs text-white/40 whitespace-nowrap">
                    {hunt.progress}/{hunt.total}
                  </span>
                </div>
                
                <Link
                  href={`/dashboard/${hunt.id}`}
                  className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-center text-sm font-medium transition-colors"
                >
                  View Submissions Thread →
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="glass rounded-3xl p-10 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500/20 to-pink-500/20 flex items-center justify-center mx-auto mb-4 text-2xl">
              🗺️
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Start your first hunt</h3>
            <p className="text-white/40 text-sm mb-6">
              Create a scavenger hunt for someone special and turn awkward texting into real adventures.
            </p>
            <Link
              href="/create"
              className="inline-flex px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-sm hover:shadow-[0_0_30px_rgba(99,102,241,0.3)] transition-all duration-300"
            >
              Create Your First Hunt
            </Link>
          </motion.div>
        )}
      </div>
      <Navigation />
    </div>
  );
}
