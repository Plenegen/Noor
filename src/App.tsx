import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  BookOpen, 
  Sparkles,
  BarChart3,
  Heart,
  Settings,
  Globe,
  Grid3X3,
  Star
} from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Analytics } from '@vercel/analytics/react';

// Import all components
import HomeDashboard from './sections/HomeDashboard';
import QuranModule from './sections/QuranModule';
import DhikrModule from './sections/DhikrModule';
import InsightsModule from './sections/InsightsModule';
import SettingsModule from './sections/SettingsModule';
import ZakatCalculator from './sections/ZakatCalculator';
import QiblaCompass from './sections/QiblaCompass';
import NamesOfAllah from './sections/NamesOfAllah';
import QadaTracker from './sections/QadaTracker';
import FastingMode from './sections/FastingMode';
import GuideModule from './sections/GuideModule';
import SpecialSurahs from './sections/SpecialSurahs';
import TajweedHelper from './sections/TajweedHelper';
import IslamicQuiz from './sections/IslamicQuiz';
import SeerahTimeline from './sections/SeerahTimeline';
import TravelerMode from './sections/TravelerMode';
import KhushuTimer from './sections/KhushuTimer';
import MosqueEtiquette from './sections/MosqueEtiquette';
import IntentionPopups from './sections/IntentionPopups';
import AllFeatures from './sections/AllFeatures';
import OnboardingTutorial from './components/OnboardingTutorial';
import KidsMode from './components/KidsMode';
import AdminPanel from './components/AdminPanel';
import PrayerBlocks from './sections/PrayerBlocks';
import SmartNiyyah from './sections/SmartNiyyah';
import ContextualDua from './sections/ContextualDua';
import VirtualHalaqah from './sections/VirtualHalaqah';
import FocusMode from './sections/FocusMode';
import SunnahHealth from './sections/SunnahHealth';
import SpendingTracker from './sections/SpendingTracker';
import TimeValueCalc from './sections/TimeValueCalc';
import FastingEnergy from './sections/FastingEnergy';
import BarakahHours from './sections/BarakahHours';

// Import Hooks
import { usePrayerTimes } from './hooks/usePrayerTimes';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useHijriDate } from './hooks/useHijriDate';

// Secret Admin Trigger Component - Click 3 times to activate
function SecretAdminTrigger({ onActivate }: { onActivate: () => void }) {
  const [clickCount, setClickCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newCount = clickCount + 1;
    setClickCount(newCount);
    
    if (newCount >= 3) {
      onActivate();
      setClickCount(0);
    } else if (newCount === 2) {
      setShowHint(true);
      setTimeout(() => setShowHint(false), 1500);
    }
  };
  
  return (
    <button
      onClick={handleClick}
      className="relative p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
      title="Developer access"
      type="button"
    >
      <Star className="w-4 h-4 text-[#6B7280] hover:text-[#D4AF37] transition-colors" />
      {showHint && (
        <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] text-[#D4AF37] whitespace-nowrap bg-black/80 px-2 py-1 rounded">
          {3 - clickCount} more...
        </span>
      )}
    </button>
  );
}

// Import Types
import type { 
  PrayerName, 
  PrayerStatus, 
  UserStats, 
  AppSettings,
  XPSystem,
  PrayerBlock,
  HifzRevision,
  IntentionEntry,
  FocusSession,
  Expense,
  WeeklyAudit,
  CorrelationData,
  BarakahHour
} from './types';

// Import Utils
import { 
  getGreetingByLang, 
  playSuccessSound, 
  vibrate, 
  applyTheme,
  addPrayerToHistory,
  sendNotification,
  requestNotificationPermission,
  playAdhan,
  getThemeColors,
  t
} from './lib/utils';

export type TabType = 'home' | 'quran' | 'dhikr' | 'insights' | 'settings' | 'zakat' | 'qibla' | 'names' | 'qada' | 'fasting' | 'guide' | 'specialsurahs' | 'tajweed' | 'quiz' | 'seerah' | 'traveler' | 'khushu' | 'mosque' | 'intention' | 'allfeatures' | 'prayerblocks' | 'smartniyyah' | 'contextualdua' | 'virtualhalaqah' | 'focusmode' | 'sunnahhealth' | 'spendingtracker' | 'timevaluecalc' | 'fastingenergy' | 'barakahhours';

// App version for cache busting
const APP_VERSION = '1.0.3';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [isLoading, setIsLoading] = useState(true);
  const [, setUpdateAvailable] = useState(false);
  const themeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const adhanPlayedRef = useRef<Record<string, boolean>>({});
  
  // Check for app updates
  useEffect(() => {
    const checkForUpdates = () => {
      const savedVersion = localStorage.getItem('noor-app-version');
      if (savedVersion && savedVersion !== APP_VERSION) {
        setUpdateAvailable(true);
        toast.info('Update available! Refresh to get the latest features.', {
          duration: 10000,
          action: {
            label: 'Refresh',
            onClick: () => {
              localStorage.setItem('noor-app-version', APP_VERSION);
              window.location.reload();
            }
          }
        });
      } else {
        localStorage.setItem('noor-app-version', APP_VERSION);
      }
    };
    
    checkForUpdates();
    const interval = setInterval(checkForUpdates, 300000);
    return () => clearInterval(interval);
  }, []);
  
  // User Settings - Arabic default with notification settings
  const [settings, setSettings] = useLocalStorage<AppSettings>('noor-settings', {
    theme: 'madinah',
    fontSize: 'medium',
    arabicScript: 'uthmani',
    notifications: true,
    notificationSettings: {
      enabled: true,
      prayerReminders: true,
      adhanEnabled: true,
      dailyMulk: true,
      fridayKahf: true,
      quranReminder: true,
      jummahReminder: true,
      tahajjudReminder: false,
      witrReminder: true,
      sunnahFasting: true,
      reminderMinutes: 10
    },
    adhanType: 'makkah',
    hapticFeedback: true,
    kidsMode: false,
    language: 'ar',
    showTransliteration: true,
    showTranslation: true,
    offlineMode: false
  });

  // Prayer Tracking State
  const [prayerStatus, setPrayerStatus] = useLocalStorage<PrayerStatus>('noor-prayers', {
    fajr: false,
    dhuhr: false,
    asr: false,
    maghrib: false,
    isha: false,
    timestamp: {}
  });

  // Sunnah Tracking
  const [sunnahStatus, setSunnahStatus] = useLocalStorage<Record<string, boolean>>('noor-sunnah', {
    fajrSunnah: false,
    dhuhrSunnah: false,
    asrSunnah: false,
    maghribSunnah: false,
    ishaSunnah: false,
    witr: false
  });

  // User Stats with prayer history
  const [userStats, setUserStats] = useLocalStorage<UserStats>('noor-stats', {
    streak: 0,
    totalDhikr: 0,
    quranPagesRead: 0,
    lastReadSurah: 1,
    lastReadAyah: 1,
    prayerHistory: [],
    dailyDhikr: { subhanAllah: 0, alhamdulillah: 0, allahuAkbar: 0 },
    badges: [],
    waterIntake: 0,
    namesViewed: [],
    quranReadingGoal: { target: 1, current: 0 },
    bookmarks: [],
    fastingDays: []
  });

  // XP System (Gamification)
  const [xpSystem, setXpSystem] = useLocalStorage<XPSystem>('noor-xp', {
    totalXP: 0,
    level: 1,
    traits: {
      patience: 0,
      generosity: 0,
      knowledge: 0,
      discipline: 0,
      gratitude: 0
    },
    achievements: []
  });

  // Prayer Blocks (Time Management)
  const [prayerBlocks, setPrayerBlocks] = useLocalStorage<PrayerBlock[]>('noor-blocks', []);

  // Hifz Revision System
  const [hifzRevisions, setHifzRevisions] = useLocalStorage<HifzRevision[]>('noor-hifz', []);

  // Intentions (AI Smart Niyyah) - Reserved for future use
  const [, ] = useLocalStorage<IntentionEntry[]>('noor-intentions', []);

  // Focus Sessions (Digital Mujahid) - Reserved for future use
  const [, ] = useLocalStorage<FocusSession[]>('noor-focus', []);

  // Expenses (Halal Spending) - Reserved for future use
  const [, ] = useLocalStorage<Expense[]>('noor-expenses', []);

  // Weekly Audits
  const [weeklyAudits, setWeeklyAudits] = useLocalStorage<WeeklyAudit[]>('noor-audits', []);

  // Correlation Data (Spiritual Engine)
  const [correlations, setCorrelations] = useLocalStorage<CorrelationData[]>('noor-correlations', []);

  // Barakah Hours - Reserved for future use
  const [, ] = useLocalStorage<BarakahHour[]>('noor-barakah', []);
  
  // First-time user onboarding
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useLocalStorage<boolean>('noor-onboarding', false);
  const [showOnboarding, setShowOnboarding] = useState(!hasCompletedOnboarding);

  // Admin Panel
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Fetch Prayer Times
  const { prayerTimes, nextPrayer, countdown, loading: prayerLoading } = usePrayerTimes();
  const { hijriDate, loading: hijriLoading } = useHijriDate();

  // Apply theme on mount and when settings change
  useEffect(() => {
    applyTheme(settings.theme);
    
    const updateFavicon = () => {
      // Always use app icon for all themes
      const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
      if (favicon) {
        favicon.href = '/icon-app.jpg';
      }
      
      // Keep theme-color black to avoid colored browser bars
      const themeColorMeta = document.querySelector('meta[name="theme-color"]');
      if (themeColorMeta) {
        themeColorMeta.setAttribute('content', '#000000');
      }
      
      // Update apple-touch-icon if exists
      const appleIcon = document.querySelector('link[rel="apple-touch-icon"]') as HTMLLinkElement;
      if (appleIcon) {
        appleIcon.href = '/icon-app.jpg';
      }
    };
    
    updateFavicon();
  }, [settings.theme]);

  // Apply font size setting
  useEffect(() => {
    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px'
    };
    document.documentElement.style.fontSize = fontSizeMap[settings.fontSize] || '16px';
  }, [settings.fontSize]);

  // Astro-sync theme update every minute
  useEffect(() => {
    if (settings.theme === 'auto') {
      const updateAstroTheme = () => {
        applyTheme('auto');
      };
      
      updateAstroTheme();
      themeIntervalRef.current = setInterval(updateAstroTheme, 60000);
      
      return () => {
        if (themeIntervalRef.current) {
          clearInterval(themeIntervalRef.current);
        }
      };
    }
  }, [settings.theme]);

  // Request notification permission
  useEffect(() => {
    if (settings.notifications) {
      requestNotificationPermission().then(granted => {
        if (!granted) {
          toast.error(t('notificationPermission', settings.language));
          setSettings(prev => ({ ...prev, notifications: false }));
        }
      });
    }
  }, [settings.notifications]);

  // Prayer time notifications
  useEffect(() => {
    if (settings.notifications && nextPrayer && countdown <= 300 && countdown > 295) {
      sendNotification(`${t('prayerTime', settings.language)} - ${t('timeFor', settings.language)} ${nextPrayer}`, {
        body: t('nextPrayer', settings.language),
        icon: '/icon-192x192.png'
      });
    }
  }, [countdown, nextPrayer, settings.notifications, settings.language]);

  // Daily Surah Mulk reminder (before sleep - 10 PM)
  useEffect(() => {
    if (!settings.notificationSettings?.dailyMulk) return;
    
    const checkMulkReminder = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      
      if (hours === 22 && minutes === 0) {
        const lastMulkReminder = localStorage.getItem('noor-mulk-reminder');
        const today = now.toDateString();
        
        if (lastMulkReminder !== today) {
          sendNotification(t('mulkReminder', settings.language), {
            body: t('readSurahMulk', settings.language),
            icon: '/icon-192x192.png'
          });
          toast.info(t('mulkReminder', settings.language), {
            description: t('readSurahMulk', settings.language),
            duration: 10000,
            action: {
              label: t('readNow', settings.language),
              onClick: () => setActiveTab('quran')
            }
          });
          localStorage.setItem('noor-mulk-reminder', today);
        }
      }
    };
    
    checkMulkReminder();
    const interval = setInterval(checkMulkReminder, 60000);
    return () => clearInterval(interval);
  }, [settings.notificationSettings?.dailyMulk, settings.language]);

  // Friday Surah Kahf reminder (11 AM on Friday)
  useEffect(() => {
    if (!settings.notificationSettings?.fridayKahf) return;
    
    const checkKahfReminder = () => {
      const now = new Date();
      const day = now.getDay();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      
      if (day === 5 && hours === 11 && minutes === 0) {
        const lastKahfReminder = localStorage.getItem('noor-kahf-reminder');
        const today = now.toDateString();
        
        if (lastKahfReminder !== today) {
          sendNotification(t('kahfReminder', settings.language), {
            body: t('readSurahKahf', settings.language),
            icon: '/icon-192x192.png'
          });
          toast.info(t('kahfReminder', settings.language), {
            description: t('readSurahKahf', settings.language),
            duration: 15000,
            action: {
              label: t('readNow', settings.language),
              onClick: () => setActiveTab('quran')
            }
          });
          localStorage.setItem('noor-kahf-reminder', today);
        }
      }
    };
    
    checkKahfReminder();
    const interval = setInterval(checkKahfReminder, 60000);
    return () => clearInterval(interval);
  }, [settings.notificationSettings?.fridayKahf, settings.language]);

  // Daily Quran reading reminder (9 AM)
  useEffect(() => {
    if (!settings.notificationSettings?.quranReminder) return;
    
    const checkQuranReminder = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      
      if (hours === 9 && minutes === 0) {
        const lastQuranReminder = localStorage.getItem('noor-quran-reminder');
        const today = now.toDateString();
        
        if (lastQuranReminder !== today) {
          sendNotification(t('quranReminder', settings.language), {
            body: t('timeForQuran', settings.language),
            icon: '/icon-192x192.png'
          });
          toast.info(t('quranReminder', settings.language), {
            description: t('timeForQuran', settings.language),
            duration: 10000,
            action: {
              label: t('readNow', settings.language),
              onClick: () => setActiveTab('quran')
            }
          });
          localStorage.setItem('noor-quran-reminder', today);
        }
      }
    };
    
    checkQuranReminder();
    const interval = setInterval(checkQuranReminder, 60000);
    return () => clearInterval(interval);
  }, [settings.notificationSettings?.quranReminder, settings.language]);

  // Jummah reminder (Friday before Jummah - 12:30 PM)
  useEffect(() => {
    if (!settings.notificationSettings?.jummahReminder) return;
    
    const checkJummahReminder = () => {
      const now = new Date();
      const day = now.getDay();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      
      if (day === 5 && hours === 12 && minutes === 30) {
        const lastJummahReminder = localStorage.getItem('noor-jummah-reminder');
        const today = now.toDateString();
        
        if (lastJummahReminder !== today) {
          sendNotification(t('jummahReminder', settings.language), {
            body: t('prepareForJummah', settings.language),
            icon: '/icon-192x192.png'
          });
          toast.info(t('jummahReminder', settings.language), {
            description: t('prepareForJummah', settings.language),
            duration: 15000
          });
          localStorage.setItem('noor-jummah-reminder', today);
        }
      }
    };
    
    checkJummahReminder();
    const interval = setInterval(checkJummahReminder, 60000);
    return () => clearInterval(interval);
  }, [settings.notificationSettings?.jummahReminder, settings.language]);

  // Tahajjud reminder (1 hour before Fajr)
  useEffect(() => {
    if (!settings.notificationSettings?.tahajjudReminder || !prayerTimes?.fajr) return;
    
    const checkTahajjudReminder = () => {
      const now = new Date();
      const [fajrHour, fajrMinute] = prayerTimes.fajr.split(':').map(Number);
      
      let tahajjudHour = fajrHour - 1;
      let tahajjudMinute = fajrMinute;
      
      if (tahajjudHour < 0) {
        tahajjudHour += 24;
      }
      
      const hours = now.getHours();
      const minutes = now.getMinutes();
      
      if (hours === tahajjudHour && minutes === tahajjudMinute) {
        const lastTahajjudReminder = localStorage.getItem('noor-tahajjud-reminder');
        const today = now.toDateString();
        
        if (lastTahajjudReminder !== today) {
          sendNotification(t('tahajjudReminder', settings.language), {
            body: t('timeForTahajjud', settings.language),
            icon: '/icon-192x192.png'
          });
          toast.info(t('tahajjudReminder', settings.language), {
            description: t('timeForTahajjud', settings.language),
            duration: 15000
          });
          localStorage.setItem('noor-tahajjud-reminder', today);
        }
      }
    };
    
    checkTahajjudReminder();
    const interval = setInterval(checkTahajjudReminder, 60000);
    return () => clearInterval(interval);
  }, [settings.notificationSettings?.tahajjudReminder, prayerTimes?.fajr, settings.language]);

  // Witr reminder (30 minutes after Isha)
  useEffect(() => {
    if (!settings.notificationSettings?.witrReminder || !prayerTimes?.isha) return;
    
    const checkWitrReminder = () => {
      const now = new Date();
      const [ishaHour, ishaMinute] = prayerTimes.isha.split(':').map(Number);
      
      let witrHour = ishaHour;
      let witrMinute = ishaMinute + 30;
      
      if (witrMinute >= 60) {
        witrHour += 1;
        witrMinute -= 60;
      }
      
      const hours = now.getHours();
      const minutes = now.getMinutes();
      
      if (hours === witrHour && minutes === witrMinute) {
        const lastWitrReminder = localStorage.getItem('noor-witr-reminder');
        const today = now.toDateString();
        
        if (lastWitrReminder !== today) {
          sendNotification(t('witrReminder', settings.language), {
            body: t('dontForgetWitr', settings.language),
            icon: '/icon-192x192.png'
          });
          toast.info(t('witrReminder', settings.language), {
            description: t('dontForgetWitr', settings.language),
            duration: 10000
          });
          localStorage.setItem('noor-witr-reminder', today);
        }
      }
    };
    
    checkWitrReminder();
    const interval = setInterval(checkWitrReminder, 60000);
    return () => clearInterval(interval);
  }, [settings.notificationSettings?.witrReminder, prayerTimes?.isha, settings.language]);

  // Sunnah fasting reminders
  useEffect(() => {
    if (!settings.notificationSettings?.sunnahFasting) return;
    
    const checkSunnahFastingReminder = () => {
      const now = new Date();
      const day = now.getDay();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      
      const isReminderTime = hours === 20 && minutes === 0;
      const isSunday = day === 0;
      const isWednesday = day === 3;
      
      if (isReminderTime && (isSunday || isWednesday)) {
        const reminderKey = isSunday ? 'noor-monday-fast-reminder' : 'noor-thursday-fast-reminder';
        const lastReminder = localStorage.getItem(reminderKey);
        const today = now.toDateString();
        
        if (lastReminder !== today) {
          const title = isSunday ? t('mondayFastReminder', settings.language) : t('thursdayFastReminder', settings.language);
          const body = isSunday ? t('prepareMondayFast', settings.language) : t('prepareThursdayFast', settings.language);
          
          sendNotification(title, {
            body,
            icon: '/icon-192x192.png'
          });
          toast.info(title, {
            description: body,
            duration: 15000,
            action: {
              label: t('setIntention', settings.language),
              onClick: () => setActiveTab('fasting')
            }
          });
          localStorage.setItem(reminderKey, today);
        }
      }
    };
    
    checkSunnahFastingReminder();
    const interval = setInterval(checkSunnahFastingReminder, 60000);
    return () => clearInterval(interval);
  }, [settings.notificationSettings?.sunnahFasting, settings.language]);

  // Adhan playback at prayer time
  useEffect(() => {
    if (nextPrayer && countdown <= 0 && countdown > -60) {
      const today = new Date().toDateString();
      const adhanKey = `${today}-${nextPrayer}`;
      
      if (!adhanPlayedRef.current[adhanKey]) {
        adhanPlayedRef.current[adhanKey] = true;
        
        playAdhan(settings.adhanType).catch(() => {});
        
        toast.success(`${t('timeFor', settings.language)} ${t(nextPrayer, settings.language)}`, {
          description: t('prayerTime', settings.language),
          duration: 10000
        });
      }
    }
  }, [countdown, nextPrayer, settings.adhanType, settings.language]);

  // Loading Screen
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Handle Prayer Toggle
  const togglePrayer = useCallback((prayer: PrayerName) => {
    setPrayerStatus(prev => {
      const newStatus = !prev[prayer];
      const newTimestamp = { ...prev.timestamp };
      
      if (newStatus) {
        newTimestamp[prayer] = Date.now();
        if (settings.hapticFeedback) vibrate(10);
        playSuccessSound();
        toast.success(`${t(prayer, settings.language)} ${t('complete', settings.language)}!`, {
          icon: '✓',
          duration: 2000
        });
        
        setUserStats(userStatsPrev => {
          const updatedHistory = addPrayerToHistory(prayer, userStatsPrev.prayerHistory);
          return {
            ...userStatsPrev,
            prayerHistory: updatedHistory
          };
        });
      } else {
        delete newTimestamp[prayer];
      }

      return {
        ...prev,
        [prayer]: newStatus,
        timestamp: newTimestamp
      };
    });
  }, [setPrayerStatus, settings.hapticFeedback, settings.language, setUserStats]);

  // Handle Sunnah Toggle
  const toggleSunnah = useCallback((sunnah: string) => {
    setSunnahStatus(prev => ({
      ...prev,
      [sunnah]: !prev[sunnah]
    }));
    if (settings.hapticFeedback) vibrate(10);
  }, [setSunnahStatus, settings.hapticFeedback]);

  // XP System Functions
  const addXP = useCallback((amount: number, trait?: keyof XPSystem['traits']) => {
    setXpSystem(prev => {
      const newXP = prev.totalXP + amount;
      const newLevel = Math.floor(newXP / 1000) + 1;
      const newTraits = trait ? { ...prev.traits, [trait]: prev.traits[trait] + amount } : prev.traits;
      
      if (newLevel > prev.level) {
        toast.success(`${t('levelUp', settings.language)} ${newLevel}! 🎉`, {
          description: t('keepGrowing', settings.language)
        });
      }
      
      return {
        ...prev,
        totalXP: newXP,
        level: newLevel,
        traits: newTraits
      };
    });
  }, [setXpSystem, settings.language]);

  // Add Hifz Revision with Spaced Repetition
  const addHifzRevision = useCallback((surahNumber: number, ayahStart: number, ayahEnd: number) => {
    const newRevision: HifzRevision = {
      surahNumber,
      ayahStart,
      ayahEnd,
      memorizedAt: Date.now(),
      lastReviewed: Date.now(),
      reviewCount: 0,
      nextReview: Date.now() + 86400000,
      interval: 1
    };
    setHifzRevisions(prev => [...prev, newRevision]);
    addXP(50, 'knowledge');
    toast.success(t('surahAddedToHifz', settings.language));
  }, [setHifzRevisions, addXP, settings.language]);

  // Check Hifz Reviews
  useEffect(() => {
    const checkReviews = () => {
      const now = Date.now();
      const dueReviews = hifzRevisions.filter(r => r.nextReview <= now);
      if (dueReviews.length > 0) {
        toast.info(`${t('reviewDue', settings.language)}: ${dueReviews.length} ${t('surahs', settings.language)}`, {
          action: {
            label: t('reviewNow', settings.language),
            onClick: () => setActiveTab('quran')
          }
        });
      }
    };
    
    checkReviews();
    const interval = setInterval(checkReviews, 3600000);
    return () => clearInterval(interval);
  }, [hifzRevisions, settings.language]);

  // Calculate Spiritual Correlation
  useEffect(() => {
    const calculateCorrelation = () => {
      if (userStats.prayerHistory.length < 7) return;
      
      const last7Days = userStats.prayerHistory.slice(-7);
      const prayerScores = last7Days.map(day => {
        const completed = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].filter(p => day[p as PrayerName]).length;
        return completed / 5;
      });
      
      const productivityScores = prayerScores.map((p, i) => {
        const base = 0.5 + (p * 0.4);
        const variance = Math.sin(i) * 0.1;
        return Math.min(1, Math.max(0, base + variance));
      });
      
      const n = prayerScores.length;
      const sumX = prayerScores.reduce((a, b) => a + b, 0);
      const sumY = productivityScores.reduce((a, b) => a + b, 0);
      const sumXY = prayerScores.reduce((sum, x, i) => sum + x * productivityScores[i], 0);
      const sumX2 = prayerScores.reduce((sum, x) => sum + x * x, 0);
      const sumY2 = productivityScores.reduce((sum, y) => sum + y * y, 0);
      
      const correlation = (n * sumXY - sumX * sumY) / 
        Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
      
      const newCorrelation: CorrelationData = {
        prayerPunctuality: prayerScores,
        productivity: productivityScores,
        correlation: isNaN(correlation) ? 0 : correlation,
        insight: correlation > 0.7 
          ? t('strongCorrelation', settings.language)
          : correlation > 0.4
          ? t('moderateCorrelation', settings.language)
          : t('weakCorrelation', settings.language),
        dateRange: {
          start: last7Days[0]?.date ? new Date(last7Days[0].date).getTime() : Date.now(),
          end: Date.now()
        }
      };
      
      setCorrelations(prev => [...prev.slice(-4), newCorrelation]);
    };
    
    calculateCorrelation();
  }, [userStats.prayerHistory, settings.language]);

  // Weekly Audit Generation
  useEffect(() => {
    const generateWeeklyAudit = () => {
      const now = new Date();
      const dayOfWeek = now.getDay();
      
      if (dayOfWeek === 0) {
        const lastAudit = weeklyAudits[weeklyAudits.length - 1];
        const lastAuditDate = lastAudit ? new Date(lastAudit.weekStart) : null;
        
        if (!lastAuditDate || lastAuditDate.getDate() !== now.getDate()) {
          const lastWeekHistory = userStats.prayerHistory.slice(-7);
          const prayersOnTime = lastWeekHistory.filter(day => 
            ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].every(p => day[p as PrayerName])
          ).length;
          
          const latestCorrelation = correlations[correlations.length - 1];
          
          const newAudit: WeeklyAudit = {
            weekStart: now.getTime(),
            prayersOnTime,
            tasksCompleted: Math.floor(Math.random() * 20) + 10,
            productivityScore: latestCorrelation ? Math.round(latestCorrelation.correlation * 100) : 0,
            correlation: latestCorrelation?.correlation || 0,
            insights: latestCorrelation?.correlation > 0.7 
              ? [t('fajrProductivityInsight', settings.language)]
              : [t('keepImproving', settings.language)]
          };
          
          setWeeklyAudits(prev => [...prev, newAudit]);
          
          toast.info(t('weeklyAuditReady', settings.language), {
            action: {
              label: t('view', settings.language),
              onClick: () => setActiveTab('insights')
            }
          });
        }
      }
    };
    
    generateWeeklyAudit();
  }, [userStats.prayerHistory, correlations, weeklyAudits, settings.language]);

  // Update Streak
  useEffect(() => {
    const allPrayersCompleted = 
      prayerStatus.fajr && 
      prayerStatus.dhuhr && 
      prayerStatus.asr && 
      prayerStatus.maghrib && 
      prayerStatus.isha;

    if (allPrayersCompleted) {
      const lastUpdate = localStorage.getItem('noor-last-streak-update');
      const today = new Date().toDateString();
      
      if (lastUpdate !== today) {
        setUserStats(prev => ({
          ...prev,
          streak: prev.streak + 1
        }));
        localStorage.setItem('noor-last-streak-update', today);
        
        const newStreak = userStats.streak + 1;
        if (newStreak === 7 && !userStats.badges.includes('streak-7')) {
          setUserStats(prev => ({
            ...prev,
            badges: [...prev.badges, 'streak-7']
          }));
          toast.success('🏆 Badge Unlocked: Week Warrior!', { duration: 3000 });
        }
        if (newStreak === 30 && !userStats.badges.includes('streak-30')) {
          setUserStats(prev => ({
            ...prev,
            badges: [...prev.badges, 'streak-30']
          }));
          toast.success('💎 Badge Unlocked: Month Master!', { duration: 3000 });
        }
      }
    }
  }, [prayerStatus, userStats.streak, userStats.badges, setUserStats]);

  // Get greeting based on time and language
  const greeting = getGreetingByLang(settings.language);

  // Get theme colors - use full theme object with all properties
  const themeColors = getThemeColors(settings.theme);

  // Tab Configuration
  const tabs: { id: TabType; icon: React.ElementType; label: string }[] = [
    { id: 'home', icon: Home, label: t('home', settings.language) },
    { id: 'quran', icon: BookOpen, label: t('quran', settings.language) },
    { id: 'dhikr', icon: Sparkles, label: t('dhikr', settings.language) },
    { id: 'names', icon: Heart, label: t('names99', settings.language) },
    { id: 'insights', icon: BarChart3, label: t('insights', settings.language) },
    { id: 'allfeatures', icon: Grid3X3, label: t('allFeatures', settings.language) },
  ];

  // Render Content Based on Active Tab
  const renderContent = () => {
    const commonProps = {
      settings,
      setSettings,
      userStats,
      setUserStats,
      language: settings.language
    };
    
    const homeDashboardProps = {
      ...commonProps,
      xpSystem,
      prayerBlocks,
      setPrayerBlocks,
      weeklyAudits,
      correlations
    };
    
    const quranProps = {
      ...commonProps,
      hifzRevisions,
      addHifzRevision
    };
    
    const insightsProps = {
      ...commonProps,
      xpSystem,
      weeklyAudits,
      correlations
    };

    switch (activeTab) {
      case 'home':
        return (
          <HomeDashboard
            greeting={greeting}
            hijriDate={hijriDate}
            prayerTimes={prayerTimes}
            nextPrayer={nextPrayer}
            countdown={countdown}
            prayerStatus={prayerStatus}
            sunnahStatus={sunnahStatus}
            togglePrayer={togglePrayer}
            toggleSunnah={toggleSunnah}
            loading={prayerLoading || hijriLoading}
            setActiveTab={(tab) => setActiveTab(tab as TabType)}
            {...homeDashboardProps}
          />
        );
      case 'quran':
        return <QuranModule {...quranProps} />;
      case 'dhikr':
        return <DhikrModule {...commonProps} />;
      case 'insights':
        return <InsightsModule prayerStatus={prayerStatus} {...insightsProps} />;
      case 'settings':
        return <SettingsModule {...commonProps} />;
      case 'zakat':
        return <ZakatCalculator {...commonProps} />;
      case 'qibla':
        return <QiblaCompass {...commonProps} />;
      case 'names':
        return <NamesOfAllah {...commonProps} />;
      case 'qada':
        return <QadaTracker language={settings.language} hapticFeedback={settings.hapticFeedback} />;
      case 'fasting':
        return <FastingMode language={settings.language} prayerTimes={prayerTimes} />;
      case 'guide':
        return <GuideModule language={settings.language} />;
      case 'specialsurahs':
        return <SpecialSurahs language={settings.language} />;
      case 'tajweed':
        return <TajweedHelper language={settings.language} />;
      case 'quiz':
        return <IslamicQuiz language={settings.language} />;
      case 'seerah':
        return <SeerahTimeline language={settings.language} />;
      case 'traveler':
        return <TravelerMode language={settings.language} />;
      case 'khushu':
        return <KhushuTimer language={settings.language} />;
      case 'mosque':
        return <MosqueEtiquette language={settings.language} />;
      case 'intention':
        return <IntentionPopups language={settings.language} />;
      case 'allfeatures':
        return <AllFeatures language={settings.language} setActiveTab={(tab) => setActiveTab(tab as TabType)} settings={settings} />;
      case 'prayerblocks':
        return <PrayerBlocks language={settings.language} prayerBlocks={prayerBlocks} setPrayerBlocks={setPrayerBlocks} />;
      case 'barakahhours':
        return <BarakahHours language={settings.language} />;
      case 'smartniyyah':
        return <SmartNiyyah language={settings.language} />;
      case 'contextualdua':
        return <ContextualDua language={settings.language} />;
      case 'virtualhalaqah':
        return <VirtualHalaqah language={settings.language} />;
      case 'focusmode':
        return <FocusMode language={settings.language} />;
      case 'sunnahhealth':
        return <SunnahHealth language={settings.language} />;
      case 'fastingenergy':
        return <FastingEnergy language={settings.language} prayerTimes={prayerTimes} />;
      case 'spendingtracker':
        return <SpendingTracker language={settings.language} />;
      case 'timevaluecalc':
        return <TimeValueCalc language={settings.language} />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: themeColors.bg }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <motion.div
            animate={{ 
              rotate: 360,
              boxShadow: [
                `0 0 20px ${themeColors.primary}40`,
                `0 0 40px ${themeColors.primary}80`,
                `0 0 20px ${themeColors.primary}40`
              ]
            }}
            transition={{ 
              rotate: { duration: 3, repeat: Infinity, ease: 'linear' },
              boxShadow: { duration: 2, repeat: Infinity }
            }}
            className="w-20 h-20 rounded-full border-2 flex items-center justify-center mx-auto mb-6"
            style={{ borderColor: themeColors.primary }}
          >
            <Sparkles className="w-10 h-10" style={{ color: themeColors.primary }} />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-bold mb-2"
            style={{ 
              background: `linear-gradient(135deg, ${themeColors.primary} 0%, ${themeColors.accent} 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Noor
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-[#6B7280] text-sm"
          >
            {t('yourSpiritualCompanion', settings.language)}
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div 
      className={`min-h-screen relative overflow-hidden transition-colors duration-500 ${settings.kidsMode ? 'kids-mode' : ''}`}
      style={{ backgroundColor: themeColors.bg }}
    >
      {/* Background Gradient Effect */}
      <div className="fixed inset-0 pointer-events-none transition-all duration-500">
        <div 
          className="absolute top-0 left-1/4 w-96 h-96 rounded-full filter blur-[150px] opacity-10 transition-all duration-500"
          style={{ backgroundColor: themeColors.primary }}
        />
        <div 
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full filter blur-[150px] opacity-5 transition-all duration-500"
          style={{ backgroundColor: themeColors.accent }}
        />
      </div>

      {/* Toast Provider */}
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: '#111D15',
            border: `1px solid ${themeColors.primary}40`,
            color: '#fff'
          }
        }}
      />

      {/* Desktop Sidebar Layout */}
      <div className="lg:flex lg:min-h-screen">
        {/* Sidebar - Desktop Only */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:left-0 lg:top-0 lg:bottom-0 lg:z-50 lg:border-r lg:border-white/10">
          <div className="flex-1 p-6">
            {/* Logo with Settings */}
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${themeColors.primary}20` }}
                >
                  <Sparkles className="w-5 h-5" style={{ color: themeColors.primary }} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold text-white">Noor</h1>
                    {/* Secret Admin Trigger - Click 5 times */}
                    <SecretAdminTrigger onActivate={() => setShowAdminPanel(true)} />
                  </div>
                  <p className="text-xs text-[#6B7280]">{t('yourSpiritualCompanion', settings.language)}</p>
                  {settings.kidsMode && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F59E0B]/30 text-[#F59E0B] mt-1 inline-block">
                      {t('kidsMode', settings.language)} ✨
                    </span>
                  )}
                </div>
              </div>
              {/* Settings Icon in Header */}
              <button
                onClick={() => setActiveTab('settings')}
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
              >
                <Settings className="w-5 h-5 text-[#6B7280] hover:text-white" />
              </button>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                      isActive 
                        ? 'text-white' 
                        : 'text-[#6B7280] hover:text-white hover:bg-white/5'
                    }`}
                    style={isActive ? { backgroundColor: `${themeColors.primary}20` } : {}}
                  >
                    <Icon className="w-5 h-5" style={isActive ? { color: themeColors.primary } : {}} />
                    <span className="font-medium">{tab.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-indicator"
                        className="ml-auto w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: themeColors.primary }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Language Indicator */}
          <div className="p-6 border-t border-white/10">
            <div className="flex items-center gap-2 text-sm text-[#6B7280]">
              <Globe className="w-4 h-4" />
              <span>{settings.language === 'ar' ? 'العربية' : settings.language === 'ur' ? 'اردو' : 'English'}</span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 lg:ml-64 pb-24 lg:pb-0 max-w-md mx-auto lg:max-w-none lg:mx-0 min-h-screen">
          {/* Mobile Header with Settings */}
          <div className="lg:hidden flex items-center justify-between p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6" style={{ color: themeColors.primary }} />
              <span className="text-lg font-bold text-white">Noor</span>
            </div>
            <button
              onClick={() => setActiveTab('settings')}
              className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              <Settings className="w-5 h-5 text-[#6B7280]" />
            </button>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="p-4 lg:p-8 lg:max-w-4xl"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Bottom Navigation - Mobile Only - Liquid Glass Style */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
        <div className="max-w-md mx-auto">
          <div 
            className="mx-4 mb-4 px-4 py-3 relative rounded-3xl"
            style={{ 
              background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.05) 100%)',
              backdropFilter: 'blur(40px) saturate(180%)',
              WebkitBackdropFilter: 'blur(40px) saturate(180%)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.15)'
            }}
          >
            <div className="flex items-center justify-around relative">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative p-2 rounded-xl transition-all duration-300 ${
                      isActive ? 'text-white' : 'text-[#6B7280] hover:text-white/70'
                    }`}
                    style={isActive ? { 
                      background: `linear-gradient(135deg, ${themeColors.primary}30 0%, ${themeColors.primary}10 100%)`,
                      boxShadow: `0 0 20px ${themeColors.primary}40`
                    } : {}}
                  >
                    <Icon className={`w-6 h-6 transition-all duration-300 ${
                      isActive ? 'scale-110' : ''
                    }`} style={isActive ? { color: themeColors.primary } : {}} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </nav>
      
      {/* Kids Mode */}
      <KidsMode
        isOpen={settings.kidsMode}
        onClose={() => setSettings(prev => ({ ...prev, kidsMode: false }))}
        language={settings.language}
        userStats={userStats}
        setUserStats={setUserStats}
        settings={settings}
      />

      {/* Admin Panel */}
      <AdminPanel
        isOpen={showAdminPanel}
        onClose={() => setShowAdminPanel(false)}
        userStats={userStats}
        setUserStats={setUserStats}
      />

      {/* Onboarding Tutorial */}
      <OnboardingTutorial
        isOpen={showOnboarding}
        onComplete={(newSettings) => {
          setSettings(prev => ({ ...prev, ...newSettings }));
          setHasCompletedOnboarding(true);
          setShowOnboarding(false);
          toast.success(t('welcomeToNoor', settings.language), {
            description: t('startYourJourney', settings.language)
          });
        }}
        onSkip={() => {
          setHasCompletedOnboarding(true);
          setShowOnboarding(false);
        }}
      />

      {/* Vercel Analytics */}
      <Analytics />
    </div>
  );
}

export default App;
