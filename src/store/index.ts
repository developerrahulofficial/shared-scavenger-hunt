import { create } from 'zustand';

export type User = {
  id: string;
  email?: string;
  phone?: string;
  username?: string;
  avatar_url?: string;
  is_guest?: boolean;
};

export type ChallengeType =
  | 'photo'
  | 'video'
  | 'audio'
  | 'gps'
  | 'qr'
  | 'time'
  | 'step'
  | 'weather'
  | 'ar';

export type ChallengeDifficulty = 'easy' | 'medium' | 'hard';

export type Challenge = {
  id: string;
  hunt_id: string;
  title: string;
  description: string;
  hint?: string;
  type: ChallengeType;
  difficulty: ChallengeDifficulty;
  order: number;
  hidden_message?: string;
  hidden_media_url?: string;
  hidden_media_type?: 'image' | 'video' | 'audio';
  reward_clue?: string;
};

export type Hunt = {
  id: string;
  creator_id: string;
  receiver_id?: string;
  title: string;
  description?: string;
  invite_code: string;
  status: 'draft' | 'active' | 'completed';
  created_at: string;
  completed_at?: string;
  crush_mode?: boolean;
  anonymous?: boolean;
};

export type HuntProgress = {
  id: string;
  hunt_id: string;
  challenge_id: string;
  user_id: string;
  completed: boolean;
  proof_url?: string;
  proof_type?: 'photo' | 'video' | 'audio';
  completed_at?: string;
  location_data?: string;
};

export type Memory = {
  id: string;
  hunt_id: string;
  user_id: string;
  type: 'challenge_complete' | 'message_unlock' | 'milestone' | 'photo' | 'location';
  title: string;
  description?: string;
  media_url?: string;
  created_at: string;
};

export type CompatibilityInsight = {
  id: string;
  hunt_id: string;
  metric: string;
  value: number;
  label: string;
  created_at: string;
};

interface AppState {
  user: User | null;
  setUser: (user: User | null) => void;
  hunts: Hunt[];
  setHunts: (hunts: Hunt[]) => void;
  currentHunt: Hunt | null;
  setCurrentHunt: (hunt: Hunt | null) => void;
  challenges: Challenge[];
  setChallenges: (challenges: Challenge[]) => void;
  progress: HuntProgress[];
  setProgress: (progress: HuntProgress[]) => void;
  memories: Memory[];
  setMemories: (memories: Memory[]) => void;
  compatibility: number;
  setCompatibility: (value: number) => void;
  isCrushMode: boolean;
  setIsCrushMode: (value: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  hunts: [],
  setHunts: (hunts) => set({ hunts }),
  currentHunt: null,
  setCurrentHunt: (hunt) => set({ currentHunt: hunt }),
  challenges: [],
  setChallenges: (challenges) => set({ challenges }),
  progress: [],
  setProgress: (progress) => set({ progress }),
  memories: [],
  setMemories: (memories) => set({ memories }),
  compatibility: 0,
  setCompatibility: (value) => set({ compatibility: value }),
  isCrushMode: false,
  setIsCrushMode: (value) => set({ isCrushMode: value }),
}));
