export interface UserState {
  name: string;
  level: number;
  xp: number;
  maxXp: number;
  coins: number;
  gems: number;
  unlockedSkins: string[];
  activeSkin: string;
  avatarUrl: string;
  knowledge: {
    history: number;
    geography: number;
    civics: number;
    economy: number;
    culture: number;
  };
  dailyMissions: {
    visits: { current: number; total: number; checked: boolean };
    challenges: { current: number; total: number; checked: boolean };
    events: { current: number; total: number; checked: boolean };
  };
  achievements: {
    id: string;
    title: string;
    description: string;
    icon: string;
    unlocked: boolean;
    reward: string;
  }[];
  coffeeCount?: number;
  hasAmuletoLuperon?: boolean;
  unlockedHeroes?: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  xpReward: number;
  coinReward: number;
  knowledgeCategory: 'history' | 'geography' | 'civics' | 'economy' | 'culture';
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  xp: number;
  avatarColor: string;
  isCurrentUser?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  isSystem?: boolean;
  avatarColor: string;
}

export type LocationId = 'zona_colonial' | 'fortaleza' | 'parque_nacional' | 'congreso_nacional';

export interface LocationData {
  id: LocationId;
  name: string;
  tagline: string;
  type: string;
  status: 'available' | 'completed' | 'locked';
  description: string;
}
