export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  emotionLabel?: string;
  emotionScore?: number;
  createdAt: string;
}

export interface EmotionLog {
  id: string;
  userId: string;
  emotionLabel: string;
  emotionScore: number;
  note?: string;
  logDate: string;
  createdAt: string;
}

export interface TreeHoleLetter {
  id: string;
  userId: string;
  content: string;
  aiReply?: string;
  emotionLabel?: string;
  isRead: boolean;
  createdAt: string;
  repliedAt?: string;
}

export interface CareSetting {
  id: string;
  userId: string;
  morningGreetingEnabled: boolean;
  morningGreetingTime: string;
  eveningGreetingEnabled: boolean;
  eveningGreetingTime: string;
  voiceStyle: 'neighbor_sister' | 'wise_grandpa' | 'energetic_girl';
  medicationReminder: boolean;
  medicationTime?: string;
  lowMoodIntervention: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export type AppView = 'landing' | 'chat' | 'emotions' | 'treehole' | 'healing' | 'settings';

export type EmotionLabel = '焦虑' | '平静' | '低落' | '好转' | '愉悦' | '疲惫' | '孤独' | '愤怒' | '悲伤' | '希望';

export const EMOTION_COLORS: Record<string, string> = {
  '焦虑': '#E05C7A',
  '平静': '#7C6FCD',
  '低落': '#C084A8',
  '好转': '#5BBFA3',
  '愉悦': '#F4A261',
  '疲惫': '#9B93C4',
  '孤独': '#C084A8',
  '愤怒': '#E05C7A',
  '悲伤': '#7C6FCD',
  '希望': '#5BBFA3',
};

export const VOICE_STYLES = [
  { value: 'neighbor_sister', label: '邻家姐姐', desc: '温柔亲切，像身边的大姐姐' },
  { value: 'wise_grandpa', label: '知心爷爷', desc: '慢慢道来，像老朋友一样自然' },
  { value: 'energetic_girl', label: '元气少女', desc: '活泼开朗，带给你满满活力' },
];
