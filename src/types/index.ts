import type React from 'react';

// Prayer Types
export type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerStatus {
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  timestamp: Record<string, number>;
}

export interface PrayerTime {
  name: PrayerName;
  time: string;
  label: string;
  arabicName: string;
}

// User Stats
export interface UserStats {
  streak: number;
  totalDhikr: number;
  quranPagesRead: number;
  lastReadSurah: number;
  lastReadAyah: number;
  prayerHistory: PrayerHistoryEntry[];
  dailyDhikr: {
    subhanAllah: number;
    alhamdulillah: number;
    allahuAkbar: number;
  };
  badges: string[];
  waterIntake: number;
  namesViewed: number[];
  quranReadingGoal: {
    target: number;
    current: number;
  };
  bookmarks: number[];
  fastingDays: string[];
  completedJuz?: number[]; // Track completed Juz for progress
}

export interface PrayerHistoryEntry {
  date: string;
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
}

// App Settings
export type ThemeType = 'makkah' | 'madinah' | 'aqsa' | 'auto';
export type FontSize = 'small' | 'medium' | 'large';
export type ArabicScript = 'uthmani' | 'indopak';
export type AdhanType = 'makkah' | 'madinah' | 'aqsa';
export type LanguageType = 'en' | 'ar' | 'ur';

export interface NotificationSettings {
  enabled: boolean;
  prayerReminders: boolean;
  adhanEnabled: boolean;
  dailyMulk: boolean;
  fridayKahf: boolean;
  quranReminder: boolean;
  jummahReminder: boolean;
  tahajjudReminder: boolean;
  witrReminder: boolean;
  sunnahFasting: boolean;
  reminderMinutes: number; // minutes before prayer
}

export interface AppSettings {
  theme: ThemeType;
  fontSize: FontSize;
  arabicScript: ArabicScript;
  notifications: boolean;
  notificationSettings: NotificationSettings;
  adhanType: AdhanType;
  hapticFeedback: boolean;
  kidsMode: boolean;
  language: LanguageType;
  showTransliteration: boolean;
  showTranslation: boolean;
  offlineMode: boolean;
}

// Quran Types
export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  audio: string;
}

export interface QuranData {
  surahs: Surah[];
}

// Dhikr Types
export interface DhikrPreset {
  id: string;
  name: string;
  arabic: string;
  target: number;
  category: string;
  description?: string;
}

// Dua Types
export interface Dua {
  id: string;
  category: string;
  title: string;
  titleAr?: string;
  arabic: string;
  transliteration: string;
  translation: string;
  reference?: string;
  audio?: string;
  count?: number;
  virtue?: string;
}

// Badge Types
export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: string;
}

// Heatmap Types
export interface HeatmapData {
  date: string;
  prayersCompleted: number;
}

// Analytics Types
export interface PrayerConsistency {
  prayer: PrayerName;
  percentage: number;
  totalDays: number;
  completedDays: number;
}

// Hijri Date
export interface HijriDate {
  day: string;
  month: {
    en: string;
    ar: string;
  };
  year: string;
  fullDate: string;
}

// API Response Types
export interface AladhanResponse {
  code: number;
  status: string;
  data: {
    timings: {
      Fajr: string;
      Sunrise: string;
      Dhuhr: string;
      Asr: string;
      Sunset: string;
      Maghrib: string;
      Isha: string;
      Imsak: string;
      Midnight: string;
    };
    date: {
      readable: string;
      timestamp: string;
      hijri: {
        date: string;
        day: string;
        month: {
          en: string;
          ar: string;
        };
        year: string;
      };
      gregorian: {
        date: string;
        day: string;
        month: {
          en: string;
        };
        year: string;
      };
    };
    meta: {
      latitude: number;
      longitude: number;
      timezone: string;
      method: {
        name: string;
      };
    };
  };
}

export interface QuranApiResponse {
  code: number;
  status: string;
  data: {
    surahs: Surah[];
    edition: {
      identifier: string;
      language: string;
      name: string;
      englishName: string;
    };
  };
}

export interface SurahDetailResponse {
  code: number;
  status: string;
  data: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    revelationType: string;
    numberOfAyahs: number;
    ayahs: Ayah[];
  };
}

// Mood Types
export type MoodType = 'anxious' | 'grateful' | 'sad' | 'confused' | 'happy';

export interface MoodAyah {
  mood: MoodType;
  ayahs: number[];
  theme: string;
}

// Travel Mode
export interface TravelMode {
  enabled: boolean;
  distance: number;
  homeLocation?: {
    lat: number;
    lng: number;
  };
}

// Zakat Types
export interface ZakatCalculation {
  cash: number;
  gold: number;
  silver: number;
  investments: number;
  debts: number;
  totalWealth: number;
  nisabThreshold: number;
  zakatDue: number;
}

// Qibla Types
export interface QiblaDirection {
  direction: number;
  latitude: number;
  longitude: number;
}

// 99 Names Types
export interface NameOfAllah {
  id: number;
  arabic: string;
  transliteration: string;
  meaning: string;
  explanation: string;
  reference?: string;
}

// Translation Types
export interface Translations {
  [key: string]: string | Translations;
}

// ============================================
// NEW FEATURE TYPES
// ============================================

// I. Faith-Based Time Management
export interface PrayerBlock {
  id: string;
  prayer: PrayerName;
  task: string;
  duration: number; // minutes
  days: number[]; // 0-6 for days of week
  createdAt: number;
}

export interface Task {
  id: string;
  title: string;
  duration: number; // minutes
  completed: boolean;
  createdAt: number;
}

export interface BarakahHour {
  hour: number;
  label: string;
  capturedAt?: number;
  date?: string;
  productivityScore: number;
  prayersCompleted: number;
  tasksCompleted: number;
}

// II. Advanced Gamification (XP System)
export interface XPSystem {
  totalXP: number;
  level: number;
  traits: {
    patience: number;
    generosity: number;
    knowledge: number;
    discipline: number;
    gratitude: number;
  };
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  xpReward: number;
  unlockedAt?: number;
  icon: string;
}

export interface HifzRevision {
  surahNumber: number;
  ayahStart: number;
  ayahEnd: number;
  memorizedAt: number;
  lastReviewed: number;
  reviewCount: number;
  nextReview: number;
  interval: number; // days
}

// III. AI & Smart Assistance
export interface IntentionEntry {
  id: string;
  originalTask: string;
  spiritualIntention: string;
  category: string;
  createdAt: number;
}

export interface MoodDua {
  mood: MoodType;
  duas: string[];
  ayahs: number[];
}

// IV. Social & Community
export interface Halaqah {
  id: string;
  name: string;
  description: string;
  topic: string;
  goal: string;
  schedule: string;
  participants: number;
  maxParticipants: number;
  target: number;
  current: number;
  isActive: boolean;
  isPrivate: boolean;
  hostName: string;
}

export interface CommunityGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  reward: string;
  deadline: number;
}

// V. Technical Pro Features
export interface WeeklyAudit {
  weekStart: number;
  prayersOnTime: number;
  tasksCompleted: number;
  productivityScore: number;
  correlation: number; // Pearson correlation
  insights: string[];
}

// Digital Mujahid Focus Mode
export interface FocusSession {
  id: string;
  type: 'quran' | 'work' | 'study' | 'prayer';
  duration: number;
  startTime: number;
  endTime?: number;
  soundscape: string;
  distractionsBlocked: number;
  completed: boolean;
}

export interface Soundscape {
  id: string;
  name: string;
  url: string;
  category: 'nature' | 'masjid' | 'ambient';
  icon: React.ElementType;
}

// Physical Productivity
export interface StretchReminder {
  id: string;
  type: string;
  title: string;
  description: string;
  duration: number;
  hadithReference: string;
  completedAt?: number;
}

export interface FastingEnergy {
  hour: number;
  energyLevel: number; // 0-100
  suggestion: string;
}

// Financial & Ethical
export interface Expense {
  id: string;
  amount: number;
  category: string; // 'need' | 'want' | 'sadaqah' | 'investment' | 'charity' | 'food' | 'education' etc
  description: string;
  date: number;
  isHalal: boolean;
}

export interface BarakahRatio {
  needs: number;
  wants: number;
  sadaqah: number;
  investment: number;
  ratio: number;
}

export interface TimeValueCalculation {
  id: string;
  activity: string;
  hours: number;
  hourlyRate: number;
  baseValue: number;
  spiritualValue: number;
  timestamp: number;
}

// Spiritual Correlation Engine
export interface CorrelationData {
  prayerPunctuality: number[]; // 0-1 scores
  productivity: number[]; // task completion rates
  correlation: number; // Pearson coefficient
  insight: string;
  dateRange: {
    start: number;
    end: number;
  };
}

// First-time User Tutorial
export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  targetElement?: string;
  position: 'top' | 'bottom' | 'left' | 'right';
}

// Enhanced User Stats
export interface EnhancedUserStats extends UserStats {
  xp: XPSystem;
  prayerBlocks: PrayerBlock[];
  hifzRevisions: HifzRevision[];
  intentions: IntentionEntry[];
  focusSessions: FocusSession[];
  expenses: Expense[];
  weeklyAudits: WeeklyAudit[];
  correlations: CorrelationData[];
  lastStretchReminder: number;
  barakahHours: BarakahHour[];
}
