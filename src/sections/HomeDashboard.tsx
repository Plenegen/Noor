import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sun, 
  Moon, 
  Cloud, 
  Flame, 
  BookOpen, 
  Heart, 
  Sparkles,
  Clock,
  AlertCircle,
  ChevronRight,
  Hand,
  Star,
  Zap,
  RefreshCw,
  Compass,
  LayoutGrid
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import type { 
  PrayerName, 
  PrayerStatus, 
  AppSettings, 
  UserStats,
  HijriDate,
  LanguageType,
  XPSystem
} from '@/types';
import { getStreakColor, isFriday, t, getPrayerName, getThemeColors, checkMakruhTime } from '@/lib/utils';
import { toast } from 'sonner';

interface HomeDashboardProps {
  greeting: { text: string; icon: 'sun' | 'moon' | 'cloud' };
  hijriDate: HijriDate | null;
  prayerTimes: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  nextPrayer: PrayerName | null;
  countdown: number;
  prayerStatus: PrayerStatus;
  sunnahStatus: Record<string, boolean>;
  togglePrayer: (prayer: PrayerName) => void;
  toggleSunnah: (sunnah: string) => void;
  userStats: UserStats;
  loading: boolean;
  settings: AppSettings;
  setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
  setUserStats: (stats: UserStats | ((prev: UserStats) => UserStats)) => void;
  language: LanguageType;
  setActiveTab: (tab: string) => void;
  // New XP System props
  xpSystem?: XPSystem;
  addXP?: (amount: number, trait?: keyof XPSystem['traits']) => void;
}

const prayerLabels: Record<PrayerName, { en: string; ar: string }> = {
  fajr: { en: 'Fajr', ar: 'الفجر' },
  dhuhr: { en: 'Dhuhr', ar: 'الظهر' },
  asr: { en: 'Asr', ar: 'العصر' },
  maghrib: { en: 'Maghrib', ar: 'المغرب' },
  isha: { en: 'Isha', ar: 'العشاء' }
};

const sunnahMap: Record<PrayerName, string> = {
  fajr: 'fajrSunnah',
  dhuhr: 'dhuhrSunnah',
  asr: 'asrSunnah',
  maghrib: 'maghribSunnah',
  isha: 'ishaSunnah'
};

export default function HomeDashboard({
  greeting,
  hijriDate,
  prayerTimes,
  nextPrayer,
  countdown,
  prayerStatus,
  sunnahStatus,
  togglePrayer,
  toggleSunnah,
  userStats,
  loading,
  settings,
  language,
  setActiveTab,
  addXP
}: HomeDashboardProps) {
  const [showSunnah, setShowSunnah] = useState(false);
  const [dailyAyah, setDailyAyah] = useState<{ arabic: string; text: string; reference: string } | null>(null);
  const [dailyHadith, setDailyHadith] = useState<{ text: string; reference: string } | null>(null);
  const [sunnahTip, setSunnahTip] = useState('');
  const [sadaqahAct, setSadaqahAct] = useState('');
  const [makruhStatus, setMakruhStatus] = useState<{ isMakruh: boolean; reason: string | null }>({ isMakruh: false, reason: null });

  const themeColors = getThemeColors(settings.theme);
  
  // Enhanced Sunnah toggle with XP rewards
  const handleSunnahToggle = (sunnah: string) => {
    toggleSunnah(sunnah);
    
    // Add XP for completing Sunnah prayer
    if (!sunnahStatus[sunnah] && addXP) {
      addXP(10, 'discipline');
      
      // Show toast notification
      const sunnahNames: Record<string, string> = {
        'fajrSunnah': language === 'ar' ? 'سنة الفجر' : language === 'ur' ? 'فجر کی سنت' : 'Fajr Sunnah',
        'dhuhrSunnah': language === 'ar' ? 'سنة الظهر' : language === 'ur' ? 'ظہر کی سنت' : 'Dhuhr Sunnah',
        'asrSunnah': language === 'ar' ? 'سنة العصر' : language === 'ur' ? 'عصر کی سنت' : 'Asr Sunnah',
        'maghribSunnah': language === 'ar' ? 'سنة المغرب' : language === 'ur' ? 'مغرب کی سنت' : 'Maghrib Sunnah',
        'ishaSunnah': language === 'ar' ? 'سنة العشاء' : language === 'ur' ? 'عشاء کی سنت' : 'Isha Sunnah',
        'witr': language === 'ar' ? 'الوتر' : language === 'ur' ? 'وتر' : 'Witr'
      };
      
      toast.success(`+10 XP! ${sunnahNames[sunnah] || sunnah}`, {
        description: language === 'ar' ? 'تمت مكافأتك على صلاة السنة!' : language === 'ur' ? 'سنت نماز پر آپ کو انعام دیا گیا!' : 'Rewarded for Sunnah prayer!',
        icon: '✨'
      });
    }
    
    // Check if all Sunnah prayers are completed
    const allSunnah = ['fajrSunnah', 'dhuhrSunnah', 'asrSunnah', 'maghribSunnah', 'ishaSunnah', 'witr'];
    const completedSunnah = allSunnah.filter(s => sunnahStatus[s] || s === sunnah).length;
    
    if (completedSunnah === allSunnah.length && addXP) {
      addXP(50, 'discipline');
      toast.success(language === 'ar' ? '🏆 جميع السنن مكتملة!' : language === 'ur' ? '🏆 تمام سنتیں مکمل!' : '🏆 All Sunnah Complete!', {
        description: language === 'ar' ? 'لقد أكملت جميع السنن اليوم! +50 XP' : language === 'ur' ? 'آپ نے آج تمام سنتیں مکمل کیں! +50 XP' : 'You completed all Sunnah today! +50 XP'
      });
    }
  };

  // Check Makruh time
  useEffect(() => {
    const checkMakruh = () => {
      const status = checkMakruhTime({
        fajr: prayerTimes.fajr,
        sunrise: prayerTimes.sunrise,
        dhuhr: prayerTimes.dhuhr,
        asr: prayerTimes.asr,
        maghrib: prayerTimes.maghrib
      });
      setMakruhStatus(status);
    };
    
    checkMakruh();
    const interval = setInterval(checkMakruh, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [prayerTimes]);

  // Content rotation index - changes every 5 hours
  const [contentIndex, setContentIndex] = useState(() => {
    const saved = localStorage.getItem('noor-content-index');
    const savedTime = localStorage.getItem('noor-content-time');
    const now = Date.now();
    const fiveHours = 5 * 60 * 60 * 1000;
    
    if (saved && savedTime && (now - parseInt(savedTime)) < fiveHours) {
      return parseInt(saved);
    }
    return Math.floor(Math.random() * 10);
  });

  // Refresh all daily content
  const refreshDailyContent = useCallback(() => {
    const newIndex = Math.floor(Math.random() * 10);
    setContentIndex(newIndex);
    localStorage.setItem('noor-content-index', newIndex.toString());
    localStorage.setItem('noor-content-time', Date.now().toString());
    toast.success(t('contentRefreshed', language) || 'Content refreshed!');
  }, [language]);

  // Fetch daily ayah with Saheeh International translation
  useEffect(() => {
    const fetchDailyAyah = async () => {
      try {
        // Use contentIndex to rotate verses every 5 hours
        const surahNumber = ((contentIndex * 11) % 114) + 1;
        
        // Fetch Arabic text
        const arabicRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}`);
        const arabicData = await arabicRes.json();
        
        // Fetch Saheeh International translation
        const translationRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/en.sahih`);
        const translationData = await translationRes.json();
        
        if (arabicData.code === 200 && translationData.code === 200) {
          // Pick a verse based on contentIndex
          const ayahIndex = contentIndex % arabicData.data.ayahs.length;
          const arabicAyah = arabicData.data.ayahs[ayahIndex];
          const translatedAyah = translationData.data.ayahs[ayahIndex];
          
          setDailyAyah({
            arabic: arabicAyah.text,
            text: translatedAyah.text,
            reference: `${arabicData.data.englishName} (${surahNumber}:${arabicAyah.numberInSurah})`
          });
        }
      } catch (error) {
        console.error('Error fetching daily ayah:', error);
        setDailyAyah({
          arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
          text: 'Indeed, with hardship [will be] ease.',
          reference: 'Surah Ash-Sharh (94:6)'
        });
      }
    };

    fetchDailyAyah();
  }, [contentIndex]);

  // Daily Hadith - rotates with contentIndex
  useEffect(() => {
    const hadiths = [
      { text: t('hadith1', language), reference: t('sahihBukhari', language) },
      { text: t('hadith2', language), reference: t('sahihBukhari', language) },
      { text: t('hadith3', language), reference: t('sahihMuslim', language) },
      { text: t('hadith4', language), reference: t('sahihMuslim', language) },
      { text: t('hadith5', language), reference: t('sahihBukhari', language) }
    ];
    setDailyHadith(hadiths[contentIndex % hadiths.length]);
  }, [language, contentIndex]);

  // Daily Sunnah Tip - rotates with contentIndex
  useEffect(() => {
    const tips = [
      t('sunnahTip1', language),
      t('sunnahTip2', language),
      t('sunnahTip3', language),
      t('sunnahTip4', language),
      t('sunnahTip5', language),
      t('sunnahTip6', language)
    ];
    setSunnahTip(tips[contentIndex % tips.length]);
  }, [language, contentIndex]);

  // Daily Sadaqah Act - rotates with contentIndex
  useEffect(() => {
    const acts = [
      t('smileAtSomeone', language),
      t('helpSomeone', language),
      t('shareKnowledge', language),
      t('removeObstacle', language),
      t('removeHarmful', language),
      t('visitTheSick', language),
      t('feedTheHungry', language)
    ];
    setSadaqahAct(acts[contentIndex % acts.length]);
  }, [language, contentIndex]);

  const getGreetingIcon = () => {
    switch (greeting.icon) {
      case 'sun':
        return <Sun className="w-6 h-6 text-[#F59E0B]" />;
      case 'moon':
        return <Moon className="w-6 h-6 text-[#60A5FA]" />;
      default:
        return <Cloud className="w-6 h-6 text-[#A7F3D0]" />;
    }
  };

  const formatCountdown = (seconds: number): string => {
    if (seconds <= 0) return '00:00:00';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getPrayerProgress = () => {
    // Only count the 5 prayers, not the timestamp object
    const prayers: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    const completed = prayers.filter(prayer => prayerStatus[prayer]).length;
    return Math.min(100, Math.round((completed / 5) * 100));
  };

  const streakColor = getStreakColor(userStats.streak);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        {/* Welcome Back - Squaricle Box */}
        <div className="liquid-glass-card px-4 py-2 rounded-xl flex items-center gap-3">
          {getGreetingIcon()}
          <div>
            <h1 className="text-lg font-semibold text-white">{greeting.text}</h1>
            <p className="text-xs text-[#6B7280]">{t('welcomeBack', language)}</p>
          </div>
        </div>
        {/* Hijri Date - Squaricle Box with day beside month */}
        <div className="liquid-glass-card px-4 py-2 rounded-xl flex flex-col items-center justify-center min-w-[90px]">
          {hijriDate ? (
            <>
              <p className="text-lg font-bold" style={{ color: themeColors.primary }}>{hijriDate.day}</p>
              <p className="text-[10px] text-[#6B7280] text-center leading-tight">{hijriDate.month.ar || hijriDate.month.en} {hijriDate.year}</p>
            </>
          ) : (
            <p className="text-xs text-[#6B7280]">...</p>
          )}
        </div>
      </div>

      {/* Makruh Time Alert */}
      {makruhStatus.isMakruh && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-3 border border-[#F59E0B]/50 bg-[#F59E0B]/10"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-[#F59E0B]" />
            <div>
              <p className="text-sm font-medium text-[#F59E0B]">{t('makruhTimeAlert', language)}</p>
              <p className="text-xs text-[#F59E0B]/80">{makruhStatus.reason ? t(makruhStatus.reason as 'afterFajr' | 'atNoon' | 'afterAsr', language) : ''}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Jummah Mode */}
      {isFriday() && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-3 border border-[#10B981]/50 bg-[#10B981]/10"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#10B981]" />
            <div className="flex-1">
              <p className="text-sm font-medium text-[#10B981]">{t('jummahMubarak', language)}</p>
              <p className="text-xs text-[#10B981]/80">{t('readKahf', language)}</p>
            </div>
            <button
              onClick={() => setActiveTab('quran')}
              className="px-3 py-1 rounded-lg bg-[#10B981] text-white text-xs hover:bg-[#059669]"
            >
              {t('openQuran', language)}
            </button>
          </div>
        </motion.div>
      )}

      {/* Streak Card - Now First */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{ 
              background: `linear-gradient(135deg, ${streakColor}40 0%, ${streakColor}20 100%)`,
              boxShadow: `0 0 15px ${streakColor}40`
            }}
          >
            <Flame 
              className="w-6 h-6"
              style={{ color: streakColor }}
            />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{userStats.streak}</p>
            <p className="text-xs text-[#6B7280]">{t('dayStreak', language)}</p>
          </div>
        </div>
        
        <div className="text-right">
          <p className="text-sm" style={{ color: themeColors.accent }}>
            {userStats.streak >= 30 ? t('monthMaster', language) + '! 💎' : 
             userStats.streak >= 7 ? t('weekWarrior', language) + '! 🔥' : 
             userStats.streak >= 3 ? t('onFire', language) + '! 🔥' : 
             t('keepGoing', language)}
          </p>
          <p className="text-xs text-[#6B7280]">
            {Math.round(getPrayerProgress())}% {t('today', language) || 'today'}
          </p>
        </div>
      </motion.div>

      {/* Next Prayer Card - Now Second */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="glass-card p-5 relative overflow-hidden"
        style={{ borderColor: `${themeColors.primary}30` }}
      >
        <div 
          className="absolute top-0 right-0 w-32 h-32 rounded-full filter blur-[80px] opacity-20"
          style={{ backgroundColor: themeColors.primary }}
        />
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm" style={{ color: themeColors.accent }}>{t('nextPrayer', language)}</span>
            {isFriday() && nextPrayer === 'dhuhr' && (
              <span 
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: themeColors.accent, color: '#000' }}
              >
                {t('jummah', language)}
              </span>
            )}
          </div>
          
          <div className="flex items-baseline gap-2 mb-2">
            <h2 className="text-3xl font-bold text-white capitalize">
              {nextPrayer ? getPrayerName(nextPrayer, language) : '--'}
            </h2>
            {/* Only show Arabic prayer name for non-Arabic languages */}
            {language !== 'ar' && (
              <span className="arabic-text text-xl" style={{ color: themeColors.primary }}>
                {nextPrayer && prayerLabels[nextPrayer].ar}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-[#6B7280]" />
            <span 
              className="text-2xl font-mono font-bold"
              style={{ 
                background: `linear-gradient(135deg, ${themeColors.primary} 0%, ${themeColors.accent} 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              {formatCountdown(countdown)}
            </span>
          </div>
          
          <Progress 
            value={100 - (countdown / (24 * 60 * 60)) * 100} 
            className="h-1.5 bg-white/10"
          />
          
          {loading && (
            <p className="text-xs text-[#6B7280] mt-2">{t('loading', language)}</p>
          )}
        </div>
      </motion.div>

      {/* Quick Actions - Now Before Prayer Tracker */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-4 gap-2"
      >
        <button 
          onClick={() => setActiveTab('quran')}
          className="glass-card p-2 flex flex-col items-center gap-1 hover:bg-white/5 transition-colors active:scale-95"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${themeColors.primary}20` }}>
            <BookOpen className="w-4 h-4" style={{ color: themeColors.primary }} />
          </div>
          <span className="text-[10px] text-white">{t('quran', language)}</span>
        </button>
        <button 
          onClick={() => setActiveTab('dhikr')}
          className="glass-card p-2 flex flex-col items-center gap-1 hover:bg-white/5 transition-colors active:scale-95"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#D4AF37]/20">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <span className="text-[10px] text-white">{t('dhikr', language)}</span>
        </button>
        <button 
          onClick={() => setActiveTab('guide')}
          className="glass-card p-2 flex flex-col items-center gap-1 hover:bg-white/5 transition-colors active:scale-95"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#06B6D4]/20">
            <Hand className="w-4 h-4 text-[#06B6D4]" />
          </div>
          <span className="text-[10px] text-white">{t('guides', language)}</span>
        </button>
        <button 
          onClick={() => setActiveTab('fasting')}
          className="glass-card p-2 flex flex-col items-center gap-1 hover:bg-white/5 transition-colors active:scale-95"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#8B5CF6]/20">
            <Moon className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <span className="text-[10px] text-white">{t('fasting', language)}</span>
        </button>
      </motion.div>

      {/* Quick Actions - Arrow Qibla & Arrow F */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22 }}
        className="grid grid-cols-4 gap-2"
      >
        {/* Qibla Compass - Arrow Qibla */}
        <button 
          onClick={() => setActiveTab('qibla')}
          className="glass-card p-2 flex flex-col items-center gap-1 hover:bg-white/5 transition-colors active:scale-95"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#10B981]/20">
            <Compass className="w-4 h-4 text-[#10B981]" />
          </div>
          <span className="text-[10px] text-white">{t('qiblaCompass', language)}</span>
        </button>
        {/* Dhikr - Important Feature */}
        <button 
          onClick={() => setActiveTab('dhikr')}
          className="glass-card p-2 flex flex-col items-center gap-1 hover:bg-white/5 transition-colors active:scale-95"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#D4AF37]/20">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <span className="text-[10px] text-white">{t('dhikr', language)}</span>
        </button>
        {/* Names of Allah - Important Feature */}
        <button 
          onClick={() => setActiveTab('names')}
          className="glass-card p-2 flex flex-col items-center gap-1 hover:bg-white/5 transition-colors active:scale-95"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#EC4899]/20">
            <Heart className="w-4 h-4 text-[#EC4899]" />
          </div>
          <span className="text-[10px] text-white">{t('names99', language)}</span>
        </button>
        {/* All Features */}
        <button 
          onClick={() => setActiveTab('allfeatures')}
          className="glass-card p-2 flex flex-col items-center gap-1 hover:bg-white/5 transition-colors active:scale-95"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#8B5CF6]/20">
            <LayoutGrid className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <span className="text-[10px] text-white">{t('allFeatures', language)}</span>
        </button>
      </motion.div>

      {/* Prayer Tracker - LINKED TO HEATMAP */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="glass-card p-4"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-white">{t('dailyPrayers', language)}</h3>
          <button
            onClick={() => setShowSunnah(!showSunnah)}
            className="text-xs transition-colors hover:opacity-80"
            style={{ color: themeColors.primary }}
          >
            {showSunnah ? t('hideSunnah', language) : t('showSunnah', language)}
          </button>
        </div>
        
        <div className="flex justify-between gap-2">
          {(Object.keys(prayerLabels) as PrayerName[]).map((prayer) => (
            <div key={prayer} className="flex flex-col items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => togglePrayer(prayer)}
                className={`prayer-circle ${prayerStatus[prayer] ? 'completed' : ''}`}
                style={prayerStatus[prayer] ? { 
                  background: `linear-gradient(135deg, ${themeColors.primary} 0%, ${themeColors.secondary} 100%)`,
                  borderColor: themeColors.primary,
                  boxShadow: `0 0 20px ${themeColors.primary}50`
                } : {}}
              >
                {prayerStatus[prayer] && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-white"
                  >
                    <Sparkles className="w-5 h-5" />
                  </motion.div>
                )}
              </motion.button>
              <span className="text-[10px] text-[#6B7280] capitalize">{getPrayerName(prayer, language)}</span>
              
              {/* Enhanced Sunnah Checkbox */}
              <AnimatePresence>
                {showSunnah && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="flex flex-col items-center gap-1"
                  >
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleSunnahToggle(sunnahMap[prayer])}
                      className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                        sunnahStatus[sunnahMap[prayer]]
                          ? 'bg-gradient-to-br from-[#D4AF37] via-[#F59E0B] to-[#D4AF37] shadow-lg shadow-[#D4AF37]/50'
                          : 'bg-white/5 border border-[#D4AF37]/30 hover:bg-[#D4AF37]/10 hover:border-[#D4AF37]/60'
                      }`}
                    >
                      {sunnahStatus[sunnahMap[prayer]] ? (
                        <motion.div
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                        >
                          <Star className="w-4 h-4 text-black fill-black" />
                        </motion.div>
                      ) : (
                        <span className="text-[10px] font-medium text-[#D4AF37]">S</span>
                      )}
                      
                      {/* Glow effect when completed */}
                      {sunnahStatus[sunnahMap[prayer]] && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="absolute inset-0 rounded-full bg-[#D4AF37]/30 blur-md -z-10"
                        />
                      )}
                    </motion.button>
                    <span className={`text-[8px] font-medium transition-colors ${
                      sunnahStatus[sunnahMap[prayer]] ? 'text-[#D4AF37]' : 'text-[#6B7280]'
                    }`}>
                      {t('sunnah', language)}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
        
        {/* Enhanced Witr Prayer Section */}
        <AnimatePresence>
          {showSunnah && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-white/10"
            >
              {/* Sunnah Progress */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#6B7280]">{t('sunnahProgress', language) || 'Sunnah Progress'}</span>
                  <span className="text-[#D4AF37]">
                    {Object.values(sunnahStatus).filter(Boolean).length} / 6
                  </span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(Object.values(sunnahStatus).filter(Boolean).length / 6) * 100}%` }}
                    transition={{ duration: 0.5 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D4AF37]"
                  />
                </div>
              </div>
              
              {/* Witr Prayer */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-[#8B5CF6]/10 to-transparent border border-[#8B5CF6]/20"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    sunnahStatus['witr'] 
                      ? 'bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] shadow-lg shadow-[#8B5CF6]/30'
                      : 'bg-[#8B5CF6]/20'
                  }`}>
                    <Moon className={`w-5 h-5 ${sunnahStatus['witr'] ? 'text-white' : 'text-[#8B5CF6]'}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{t('witrPrayer', language)}</p>
                    <p className="text-xs text-[#6B7280]">{t('afterIsha', language) || "3 rak'ahs after Isha"}</p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSunnahToggle('witr')}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    sunnahStatus['witr']
                      ? 'bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] shadow-lg shadow-[#8B5CF6]/50'
                      : 'bg-white/5 border-2 border-[#8B5CF6]/40 hover:bg-[#8B5CF6]/10 hover:border-[#8B5CF6]/60'
                  }`}
                >
                  {sunnahStatus['witr'] ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      <Zap className="w-5 h-5 text-white fill-white" />
                    </motion.div>
                  ) : (
                    <span className="text-sm font-medium text-[#8B5CF6]">W</span>
                  )}
                </motion.button>
              </motion.div>
              
              {/* XP Reward Hint */}
              {!sunnahStatus['witr'] && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-[10px] text-[#D4AF37] mt-2 text-center"
                >
                  ✨ +10 XP for each Sunnah • +50 XP for completing all!
                </motion.p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-[#6B7280] mb-1">
            <span>{t('dailyProgress', language)}</span>
            <span>{Math.round(getPrayerProgress())}%</span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${getPrayerProgress()}%` }}
              transition={{ duration: 0.5 }}
              className="h-full rounded-full"
              style={{ 
                background: `linear-gradient(90deg, ${themeColors.primary} 0%, ${themeColors.accent} 100%)`
              }}
            />
          </div>
        </div>
      </motion.div>

      {/* Daily Inspiration Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="space-y-3"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-white">{t('dailyInspiration', language) || 'Daily Inspiration'}</h3>
          <button
            onClick={refreshDailyContent}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            title={t('refreshContent', language) || 'Refresh content'}
          >
            <RefreshCw className="w-4 h-4 text-[#6B7280]" />
          </button>
        </div>
        
        {/* Verse of the Day */}
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-4 h-5" style={{ color: themeColors.primary }} />
            <span className="text-xs" style={{ color: themeColors.accent }}>{t('verseOfTheDay', language)}</span>
          </div>
          {dailyAyah ? (
            <>
              <p className="arabic-text text-lg text-right mb-2" style={{ color: themeColors.primary }} dir="rtl">
                {dailyAyah.arabic}
              </p>
              <p className="text-sm text-white italic mb-2">&ldquo;{dailyAyah.text}&rdquo;</p>
              <p className="text-xs text-[#D4AF37]">{dailyAyah.reference}</p>
            </>
          ) : (
            <p className="text-sm text-[#6B7280]">Loading...</p>
          )}
        </div>
        
        {/* Sunnah Tip */}
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-5 text-[#D4AF37]" />
            <span className="text-xs" style={{ color: themeColors.accent }}>{t('sunnahTip', language)}</span>
          </div>
          <p className="text-sm text-white">{sunnahTip}</p>
        </div>
        
        {/* Daily Sadaqah */}
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-4 h-5 text-[#EF4444]" />
            <span className="text-xs" style={{ color: themeColors.accent }}>{t('dailySadaqah', language)}</span>
          </div>
          <p className="text-sm text-white">{sadaqahAct}</p>
        </div>
      </motion.div>

      {/* Daily Hadith */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-4"
      >
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle className="w-4 h-5 text-[#60A5FA]" />
          <span className="text-xs" style={{ color: themeColors.accent }}>{t('dailyHadith', language)}</span>
        </div>
        {dailyHadith ? (
          <>
            <p className="text-sm text-white italic mb-2">&ldquo;{dailyHadith.text}&rdquo;</p>
            <p className="text-xs text-[#D4AF37]">{dailyHadith.reference}</p>
          </>
        ) : (
          <p className="text-sm text-[#6B7280]">Loading...</p>
        )}
      </motion.div>

      {/* Friday Special - Surah Al-Kahf */}
      {isFriday() && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.45 }}
          className="glass-card p-4"
          style={{ borderColor: `${themeColors.accent}40` }}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">🕌</span>
            <span className="text-xs text-[#D4AF37]">{t('fridayReminder', language)}</span>
          </div>
          <p className="text-sm text-white mb-2">{t('readAlKahf', language)}</p>
          <button 
            className="text-xs flex items-center gap-1 hover:underline"
            style={{ color: themeColors.primary }}
          >
            {t('readNow', language)} <ChevronRight className="w-3 h-3" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
