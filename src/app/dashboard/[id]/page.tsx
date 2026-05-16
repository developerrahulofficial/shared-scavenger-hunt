'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navigation from '@/components/ui/Navigation';
import { supabase } from '@/lib/supabase';

export default function SubmissionsThreadPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [hunt, setHunt] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }

        // Fetch Hunt and verify ownership
        const { data: huntData, error: huntError } = await supabase
          .from('hunts')
          .select('*')
          .eq('id', id)
          .single();

        if (huntError || !huntData) throw new Error("Hunt not found");
        if (huntData.creator_id !== user.id) {
          throw new Error("Unauthorized");
        }
        setHunt(huntData);

        // Fetch Progress and Challenges
        const { data: progressData } = await supabase
          .from('hunt_progress')
          .select(`
            *,
            challenges(title, type, difficulty)
          `)
          .eq('hunt_id', id)
          .eq('completed', true)
          .order('completed_at', { ascending: true });

        if (progressData) {
          setSubmissions(progressData);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [id, router]);

  if (loading) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading thread...</div>;
  }

  if (!hunt) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center">
        <p>Hunt not found or unauthorized.</p>
        <Link href="/dashboard" className="mt-4 text-indigo-400 hover:text-indigo-300">Return to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pb-24">
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 via-black to-black" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-8 md:py-24">
        {/* Header */}
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-white/40 hover:text-white/80 transition-colors mb-8 text-sm">
          ← Back to Dashboard
        </Link>
        
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-pink-500/20 border border-white/10 flex items-center justify-center text-2xl">
              📸
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{hunt.title} Submissions</h1>
              <p className="text-white/40 text-sm">
                Invite Link: <span className="text-indigo-400 select-all">{origin ? `${origin}/hunt/${hunt.id}` : ''}</span>
              </p>
            </div>
          </div>
        </motion.div>

        {/* Thread View */}
        <div className="relative">
          {submissions.length === 0 ? (
            <div className="glass rounded-3xl p-10 text-center border border-white/10">
              <p className="text-white/40 mb-2">No submissions yet.</p>
              <p className="text-white/30 text-sm">Send the invite link to the participant!</p>
            </div>
          ) : (
            <div className="space-y-8 pl-4 md:pl-8 border-l-2 border-indigo-500/30 relative">
              {submissions.map((sub, i) => (
                <motion.div
                  key={sub.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="relative"
                >
                  {/* Timeline Dot */}
                  <div className="absolute -left-[25px] md:-left-[41px] top-6 w-4 h-4 rounded-full bg-black border-2 border-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.5)] z-10" />
                  
                  <div className="glass rounded-3xl p-6 border border-white/10 hover:border-indigo-500/30 transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{sub.challenges?.title || 'Unknown Challenge'}</h3>
                        <p className="text-xs text-white/40">
                          {new Date(sub.completed_at).toLocaleString()}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full text-[10px] font-medium bg-indigo-500/10 text-indigo-300">
                        Mission {i + 1} Complete
                      </span>
                    </div>

                    {sub.proof_url ? (
                      <div className="rounded-2xl overflow-hidden border border-white/10 bg-black/50">
                        {sub.proof_type === 'photo' ? (
                          <img src={sub.proof_url} alt="Proof" className="w-full max-h-96 object-contain" />
                        ) : (
                          <div className="p-4 text-white/50 text-sm text-center">Unsupported proof type: {sub.proof_type}</div>
                        )}
                      </div>
                    ) : (
                      <div className="p-4 rounded-xl bg-white/5 text-white/40 text-sm text-center border border-white/10">
                        No proof image uploaded.
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* End of Thread marker */}
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                transition={{ delay: submissions.length * 0.1 }}
                className="relative mt-8"
              >
                <div className="absolute -left-[25px] md:-left-[41px] top-2 w-4 h-4 rounded-full bg-black border-2 border-pink-500 shadow-[0_0_10px_rgba(236,72,153,0.5)] z-10" />
                <div className="pl-4">
                  <p className="text-sm font-medium text-pink-400">Waiting for next mission...</p>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </div>
      <Navigation />
    </div>
  );
}
