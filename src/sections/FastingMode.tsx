import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Moon, 
  Sun, 
  Calendar,
  Check,
  Info,
  Flame,
  Target,
  ChevronDown,
  ChevronUp,
  Heart,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';
import { t } from '@/lib/utils';
import type { LanguageType } from '@/types';

interface FastingModeProps {
  language: LanguageType;
  prayerTimes: { 
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
}

type FastingType = 'ramadan' | 'sunnah' | 'qada' | 'nafil';

interface FastingSession {
  id: string;
  date: string;
  type: FastingType;
  completed: boolean;
  intention: string;
  suhoorTime?: string;
  iftarTime?: string;
}

interface FastingStats {
  totalFastDays: number;
  currentStreak: number;
  longestStreak: number;
  ramadanProgress: number;
  sunnahCount: number;
}

export default function FastingMode({ language, prayerTimes }: FastingModeProps) {
  const [isActive, setIsActive] = useState(false);
  const [fastingType, setFastingType] = useState<FastingType>('ramadan');
  const [sessions, setSessions] = useState<FastingSession[]>([]);
  const [intention, setIntention] = useState('');
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showIntentionInput, setShowIntentionInput] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState({ hours: 0, minutes: 0 });
  const [currentPhase, setCurrentPhase] = useState<'suhoor' | 'fasting' | 'iftar'>('fasting');
  const [showNiyyahPopup, setShowNiyyahPopup] = useState(false);
  const [showEndFastPopup, setShowEndFastPopup] = useState(false);
  const [heartClicked, setHeartClicked] = useState(false);

  // Load fasting data
  useEffect(() => {
    const saved = localStorage.getItem('noor-fasting-v2');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setSessions(data.sessions || []);
        setIsActive(data.isActive || false);
        setFastingType(data.fastingType || 'ramadan');
        setIntention(data.intention || '');
      } catch (e) {
        console.error('Error loading fasting data:', e);
      }
    }
  }, []);

  // Save fasting data
  useEffect(() => {
    localStorage.setItem('noor-fasting-v2', JSON.stringify({
      sessions,
      isActive,
      fastingType,
      intention
    }));
  }, [sessions, isActive, fastingType, intention]);

  // Calculate fasting progress
  useEffect(() => {
    const calculateProgress = () => {
      if (!prayerTimes.fajr || !prayerTimes.maghrib) return;

      const now = new Date();
      const [fajrH, fajrM] = prayerTimes.fajr.split(':').map(Number);
      const [maghribH, maghribM] = prayerTimes.maghrib.split(':').map(Number);

      const fajrTime = new Date(now);
      fajrTime.setHours(fajrH, fajrM, 0);

      const maghribTime = new Date(now);
      maghribTime.setHours(maghribH, maghribM, 0);

      // Determine current phase
      if (now < fajrTime) {
        setCurrentPhase('suhoor');
        const diff = fajrTime.getTime() - now.getTime();
        setTimeRemaining({
          hours: Math.floor(diff / (1000 * 60 * 60)),
          minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        });
        setProgressPercent(0);
      } else if (now >= fajrTime && now < maghribTime) {
        setCurrentPhase('fasting');
        const totalFastDuration = maghribTime.getTime() - fajrTime.getTime();
        const elapsed = now.getTime() - fajrTime.getTime();
        const remaining = maghribTime.getTime() - now.getTime();
        setProgressPercent((elapsed / totalFastDuration) * 100);
        setTimeRemaining({
          hours: Math.floor(remaining / (1000 * 60 * 60)),
          minutes: Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))
        });
      } else {
        setCurrentPhase('iftar');
        setProgressPercent(100);
        const tomorrowFajr = new Date(fajrTime);
        tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
        const diff = tomorrowFajr.getTime() - now.getTime();
        setTimeRemaining({
          hours: Math.floor(diff / (1000 * 60 * 60)),
          minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        });
      }
    };

    calculateProgress();
    const interval = setInterval(calculateProgress, 60000);
    return () => clearInterval(interval);
  }, [prayerTimes]);

  // Calculate stats
  const getStats = useCallback((): FastingStats => {
    const totalFastDays = sessions.filter(s => s.completed).length;
    
    // Calculate current streak
    let currentStreak = 0;
    const sorted = [...sessions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    for (let i = 0; i < sorted.length; i++) {
      const date = new Date(sorted[i].date);
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() - i);
      if (date.toISOString().split('T')[0] === expectedDate.toISOString().split('T')[0] && sorted[i].completed) {
        currentStreak++;
      } else if (i > 0) {
        break;
      }
    }

    // Calculate longest streak
    let longestStreak = 0;
    let tempStreak = 0;
    const dateMap = new Map();
    sessions.forEach(s => {
      if (s.completed) dateMap.set(s.date, true);
    });
    
    const sortedDates = Array.from(dateMap.keys()).sort();
    for (let i = 0; i < sortedDates.length; i++) {
      if (i === 0) {
        tempStreak = 1;
      } else {
        const prev = new Date(sortedDates[i - 1]);
        const curr = new Date(sortedDates[i]);
        const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
        if (diff === 1) {
          tempStreak++;
        } else {
          longestStreak = Math.max(longestStreak, tempStreak);
          tempStreak = 1;
        }
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    // Ramadan progress (simplified - assumes 30 days)
    const ramadanFasts = sessions.filter(s => s.type === 'ramadan' && s.completed).length;
    const ramadanProgress = Math.min((ramadanFasts / 30) * 100, 100);

    // Sunnah count
    const sunnahCount = sessions.filter(s => s.type === 'sunnah' && s.completed).length;

    return { totalFastDays, currentStreak, longestStreak, ramadanProgress, sunnahCount };
  }, [sessions]);

  const stats = getStats();

  // Start fasting - show niyyah popup first
  const startFasting = () => {
    setShowNiyyahPopup(true);
  };

  // Confirm start fasting with optional niyyah
  const confirmStartFasting = () => {
    setIsActive(true);
    setShowNiyyahPopup(false);
    toast.success(t('fastStarted', language) || 'Fast started! May Allah accept it.');
  };

  // End fasting (break fast) - check if maghrib time
  const endFasting = () => {
    // Check if it's iftar time (maghrib has started)
    if (currentPhase !== 'iftar') {
      setShowEndFastPopup(true);
      return;
    }
    completeFasting();
  };

  // Complete fasting and save to history
  const completeFasting = () => {
    const today = new Date().toISOString().split('T')[0];
    const newSession: FastingSession = {
      id: Date.now().toString(),
      date: today,
      type: fastingType,
      completed: true,
      intention: intention,
      iftarTime: new Date().toLocaleTimeString()
    };
    setSessions(prev => [...prev, newSession]);
    setIsActive(false);
    setIntention('');
    setShowEndFastPopup(false);
    toast.success(t('fastCompleted', language) || 'Fast completed! May Allah reward you.');
  };

  // Stop fasting without completing (for sick/traveling)
  const stopFastingWithoutCompleting = () => {
    setIsActive(false);
    setIntention('');
    setShowEndFastPopup(false);
    toast.info(t('fastingStopped', language) || 'Fasting stopped. Take care of your health.');
  };

  // Get fasting type label
  const getFastingTypeLabel = (type: FastingType): string => {
    const labels: Record<FastingType, string> = {
      ramadan: language === 'ar' ? 'رمضان' : language === 'ur' ? 'رمضان' : 'Ramadan',
      sunnah: language === 'ar' ? 'سنة' : language === 'ur' ? 'سنت' : 'Sunnah',
      qada: language === 'ar' ? 'قضاء' : language === 'ur' ? 'قضا' : 'Qada',
      nafil: language === 'ar' ? 'نافلة' : language === 'ur' ? 'نفل' : 'Nafil'
    };
    return labels[type];
  };

  // Get fasting type color
  const getFastingTypeColor = (type: FastingType): string => {
    const colors: Record<FastingType, string> = {
      ramadan: '#10B981',
      sunnah: '#D4AF37',
      qada: '#8B5CF6',
      nafil: '#60A5FA'
    };
    return colors[type];
  };

  // Check if today is Monday or Thursday
  const isSunnahDay = () => {
    const day = new Date().getDay();
    return day === 1 || day === 4;
  };

  // Check if today is a white day (13, 14, 15 of Hijri month)
  const isWhiteDay = () => {
    const today = new Date();
    const hijriDay = ((today.getDate() + 10) % 30) || 30;
    return hijriDay === 13 || hijriDay === 14 || hijriDay === 15;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">{t('fastingMode', language)}</h1>
          <p className="text-xs text-[#6B7280]">{t('trackYourFasting', language)}</p>
        </div>
        <div className="flex items-center gap-2">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${getFastingTypeColor(fastingType)}30` }}
          >
            <Moon className="w-5 h-5" style={{ color: getFastingTypeColor(fastingType) }} />
          </div>
        </div>
      </div>

      {/* Main Fasting Card with Circular Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 relative overflow-hidden"
      >
        {/* Background Glow */}
        <div 
          className="absolute top-0 right-0 w-64 h-64 rounded-full filter blur-[100px] opacity-20"
          style={{ backgroundColor: getFastingTypeColor(fastingType) }}
        />

        <div className="relative z-10">
          {/* Status Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm text-[#6B7280]">{t('currentPhase', language)}</p>
              <p className="text-xl font-bold text-white capitalize">
                {currentPhase === 'suhoor' && (language === 'ar' ? 'السحور' : language === 'ur' ? 'سحری' : 'Suhoor Time')}
                {currentPhase === 'fasting' && (language === 'ar' ? 'صيام' : language === 'ur' ? 'روزہ' : 'Fasting')}
                {currentPhase === 'iftar' && (language === 'ar' ? 'إفطار' : language === 'ur' ? 'افطار' : 'Iftar Time')}
              </p>
            </div>
            <button
              onClick={() => setShowTypeSelector(!showTypeSelector)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1"
              style={{ 
                backgroundColor: `${getFastingTypeColor(fastingType)}20`,
                color: getFastingTypeColor(fastingType)
              }}
            >
              {getFastingTypeLabel(fastingType)}
              <ChevronDown className="w-3 h-3" />
            </button>
          </div>

          {/* Type Selector */}
          <AnimatePresence>
            {showTypeSelector && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-4"
              >
                <div className="flex gap-2 flex-wrap">
                  {(['ramadan', 'sunnah', 'qada', 'nafil'] as FastingType[]).map(type => (
                    <button
                      key={type}
                      onClick={() => {
                        setFastingType(type);
                        setShowTypeSelector(false);
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                      style={{
                        backgroundColor: fastingType === type ? `${getFastingTypeColor(type)}40` : 'rgba(255,255,255,0.05)',
                        color: fastingType === type ? getFastingTypeColor(type) : '#6B7280',
                        border: fastingType === type ? `1px solid ${getFastingTypeColor(type)}` : '1px solid transparent'
                      }}
                    >
                      {getFastingTypeLabel(type)}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Circular Progress */}
          <div className="flex items-center justify-center mb-6">
            <div className="relative w-40 h-40">
              {/* Background Circle */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="10"
                />
                {/* Progress Circle */}
                <motion.circle
                  cx="80"
                  cy="80"
                  r="70"
                  fill="none"
                  stroke={getFastingTypeColor(fastingType)}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 70}`}
                  initial={{ strokeDashoffset: `${2 * Math.PI * 70}` }}
                  animate={{ strokeDashoffset: `${2 * Math.PI * 70 * (1 - progressPercent / 100)}` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </svg>
              {/* Center Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-3xl font-bold text-white">{Math.round(progressPercent)}%</p>
                <p className="text-xs text-[#6B7280]">{t('fastingComplete', language)}</p>
              </div>
            </div>
          </div>

          {/* Time Remaining */}
          <div className="text-center mb-6">
            <p className="text-sm text-[#6B7280] mb-1">
              {currentPhase === 'suhoor' && (t('timeUntilFajr', language) || 'Time until Fajr')}
              {currentPhase === 'fasting' && (t('timeUntilIftar', language) || 'Time until Iftar')}
              {currentPhase === 'iftar' && (t('timeUntilSuhoor', language) || 'Time until Suhoor')}
            </p>
            <p className="text-4xl font-bold text-white">
              {String(timeRemaining.hours).padStart(2, '0')}:{String(timeRemaining.minutes).padStart(2, '0')}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            {!isActive ? (
              <button
                onClick={startFasting}
                disabled={currentPhase === 'iftar'}
                className="flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ 
                  backgroundColor: getFastingTypeColor(fastingType),
                  color: '#000'
                }}
              >
                <Moon className="w-5 h-5" />
                {t('startFasting', language) || 'Start Fasting'}
              </button>
            ) : (
              <button
                onClick={endFasting}
                className="flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 bg-[#10B981] text-white hover:bg-[#059669] transition-all"
              >
                <Sun className="w-5 h-5" />
                {t('breakFast', language) || 'Break Fast'}
              </button>
            )}
            <button
              onClick={() => {
                setHeartClicked(true);
                setShowIntentionInput(!showIntentionInput);
              }}
              className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all"
            >
              <Heart className={`w-5 h-5 transition-colors ${heartClicked ? 'text-red-500 fill-red-500' : 'text-white'}`} />
            </button>
          </div>

          {/* Intention Input */}
          <AnimatePresence>
            {showIntentionInput && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mt-4"
              >
                <textarea
                  value={intention}
                  onChange={(e) => setIntention(e.target.value)}
                  placeholder={t('setYourIntention', language) || 'Set your intention for this fast...'}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm resize-none focus:outline-none focus:border-[#10B981]"
                  rows={2}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 gap-3"
      >
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-xs text-[#6B7280]">{t('currentStreak', language)}</span>
          </div>
          <p className="text-2xl font-bold text-white">{stats.currentStreak}</p>
          <p className="text-xs text-orange-400">{t('fastingDays', language)}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-xs text-[#6B7280]">{t('totalFasts', language) || 'Total Fasts'}</span>
          </div>
          <p className="text-2xl font-bold text-white">{stats.totalFastDays}</p>
          <p className="text-xs text-[#D4AF37]">{t('fastsCompleted', language) || 'Completed'}</p>
        </div>
      </motion.div>

      {/* Ramadan Progress */}
      {fastingType === 'ramadan' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#10B981]" />
              <span className="text-sm text-white">{t('ramadanProgress', language) || 'Ramadan Progress'}</span>
            </div>
            <span className="text-sm font-bold text-[#10B981]">{Math.round(stats.ramadanProgress)}%</span>
          </div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stats.ramadanProgress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#D4AF37]"
            />
          </div>
          <p className="text-xs text-[#6B7280] mt-2">
            {Math.round(stats.ramadanProgress * 30 / 100)} / 30 {t('fastingDays', language)}
          </p>
        </motion.div>
      )}

      {/* Sunnah Fasting Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-4"
      >
        <h3 className="text-sm font-medium text-white mb-3">{t('recommendedFasts', language) || 'Recommended Fasts'}</h3>
        <div className="space-y-2">
          {/* Monday/Thursday */}
          <div className={`flex items-center gap-3 p-3 rounded-xl ${isSunnahDay() ? 'bg-[#D4AF37]/20 border border-[#D4AF37]/50' : 'bg-white/5'}`}>
            <Calendar className={`w-5 h-5 ${isSunnahDay() ? 'text-[#D4AF37]' : 'text-[#6B7280]'}`} />
            <div className="flex-1">
              <p className="text-sm text-white">{t('mondayThursday', language)}</p>
              <p className="text-xs text-[#6B7280]">{t('sunnahFastingDesc', language)}</p>
            </div>
            {isSunnahDay() && (
              <span className="px-2 py-1 rounded-full bg-[#D4AF37] text-black text-xs font-medium">
                {t('today', language)}
              </span>
            )}
          </div>

          {/* White Days */}
          <div className={`flex items-center gap-3 p-3 rounded-xl ${isWhiteDay() ? 'bg-[#60A5FA]/20 border border-[#60A5FA]/50' : 'bg-white/5'}`}>
            <Moon className={`w-5 h-5 ${isWhiteDay() ? 'text-[#60A5FA]' : 'text-[#6B7280]'}`} />
            <div className="flex-1">
              <p className="text-sm text-white">{t('whiteDays', language)}</p>
              <p className="text-xs text-[#6B7280]">{t('whiteDaysDesc', language)}</p>
            </div>
            {isWhiteDay() && (
              <span className="px-2 py-1 rounded-full bg-[#60A5FA] text-white text-xs font-medium">
                {t('today', language)}
              </span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Fasting History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="glass-card p-4"
      >
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="w-full flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#6B7280]" />
            <span className="text-sm text-white">{t('fastingHistory', language)}</span>
          </div>
          {showHistory ? <ChevronUp className="w-4 h-4 text-[#6B7280]" /> : <ChevronDown className="w-4 h-4 text-[#6B7280]" />}
        </button>

        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                {sessions.length === 0 ? (
                  <p className="text-sm text-[#6B7280] text-center py-4">{t('noFastingDays', language)}</p>
                ) : (
                  sessions.slice(-10).reverse().map((session) => (
                    <div key={session.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: `${getFastingTypeColor(session.type)}30` }}
                        >
                          <Check className="w-4 h-4" style={{ color: getFastingTypeColor(session.type) }} />
                        </div>
                        <div>
                          <p className="text-sm text-white">{new Date(session.date).toLocaleDateString()}</p>
                          {session.intention && (
                            <p className="text-xs text-[#6B7280] truncate max-w-[150px]">{session.intention}</p>
                          )}
                        </div>
                      </div>
                      <span 
                        className="text-xs px-2 py-1 rounded-full"
                        style={{ 
                          backgroundColor: `${getFastingTypeColor(session.type)}30`,
                          color: getFastingTypeColor(session.type)
                        }}
                      >
                        {getFastingTypeLabel(session.type)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Tips Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-4 flex items-start gap-3"
      >
        <Info className="w-5 h-5 text-[#D4AF37] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-white font-medium">{t('fastingTips', language) || 'Fasting Tips'}</p>
          <ul className="text-xs text-[#6B7280] mt-2 space-y-1">
            <li>• {t('fastingTip1', language) || 'Stay hydrated during suhoor'}</li>
            <li>• {t('fastingTip2', language) || 'Break fast with dates and water'}</li>
            <li>• {t('fastingTip3', language) || 'Avoid overeating at iftar'}</li>
          </ul>
        </div>
      </motion.div>

      {/* Niyyah Popup - Arrow K & L */}
      <AnimatePresence>
        {showNiyyahPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card p-6 max-w-sm w-full"
            >
              <div className="text-center mb-4">
                <div className="w-16 h-16 rounded-full bg-[#10B981]/20 flex items-center justify-center mx-auto mb-3">
                  <Heart className="w-8 h-8 text-[#10B981]" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">
                  {language === 'ar' ? 'نواية الصيام' : language === 'ur' ? 'روزے کی نیت' : 'Niyyah for Fasting'}
                </h3>
                <p className="text-sm text-[#6B7280]">
                  {language === 'ar' ? 'من الأفضل تحديد نيتك (اختياري)' : language === 'ur' ? 'نیت کرنا بہتر ہے (اختیاری)' : 'It\'s better to set your intention (optional)'}
                </p>
              </div>

              {/* Niyyah Input - Arrow L */}
              <textarea
                value={intention}
                onChange={(e) => setIntention(e.target.value)}
                placeholder={
                  language === 'ar' ? 'حدد نيتك لهذا الصيام...' : 
                  language === 'ur' ? 'اپنے روزے کی نیت لکھیں...' : 
                  'Set your intention for this fast...'
                }
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm resize-none focus:outline-none focus:border-[#10B981] mb-4"
                rows={3}
              />

              <div className="flex gap-3">
                <button
                  onClick={() => setShowNiyyahPopup(false)}
                  className="flex-1 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
                >
                  {language === 'ar' ? 'إلغاء' : language === 'ur' ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  onClick={confirmStartFasting}
                  className="flex-1 py-3 rounded-xl bg-[#10B981] text-black font-medium hover:bg-[#059669] transition-all"
                >
                  {language === 'ar' ? 'بدء الصيام' : language === 'ur' ? 'روزہ شروع کریں' : 'Start Fasting'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* End Fast Popup - Arrow K */}
      <AnimatePresence>
        {showEndFastPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card p-6 max-w-sm w-full"
            >
              <div className="text-center mb-4">
                <div className="w-16 h-16 rounded-full bg-orange-500/20 flex items-center justify-center mx-auto mb-3">
                  <Sun className="w-8 h-8 text-orange-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">
                  {language === 'ar' ? 'لا يمكنك الإفطار الآن!' : language === 'ur' ? 'ابھی افطار نہیں کر سکتے!' : 'You can\'t break fast now!'}
                </h3>
                <p className="text-sm text-[#6B7280]">
                  {language === 'ar' ? 'لم يحن وقت المغرب بعد' : language === 'ur' ? 'مغرب کا وقت نہیں ہوا' : 'Maghrib time has not started yet'}
                </p>
              </div>

              <p className="text-sm text-white text-center mb-4">
                {language === 'ar' ? 'لماذا تريد إيقاف الصيام؟' : language === 'ur' ? 'روزہ کیوں توڑنا چاہتے ہیں؟' : 'Why do you want to stop fasting?'}
              </p>

              <div className="space-y-2">
                <button
                  onClick={stopFastingWithoutCompleting}
                  className="w-full py-3 rounded-xl bg-orange-500/20 text-orange-400 hover:bg-orange-500/30 transition-all text-sm"
                >
                  {language === 'ar' ? 'أنا مريض' : language === 'ur' ? 'میں بیمار ہوں' : 'I am sick'}
                </button>
                <button
                  onClick={stopFastingWithoutCompleting}
                  className="w-full py-3 rounded-xl bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-all text-sm"
                >
                  {language === 'ar' ? 'أنا مسافر' : language === 'ur' ? 'میں مسافر ہوں' : 'I am travelling'}
                </button>
                <button
                  onClick={stopFastingWithoutCompleting}
                  className="w-full py-3 rounded-xl bg-white/10 text-[#6B7280] hover:bg-white/20 transition-all text-sm"
                >
                  {language === 'ar' ? 'لست صائماً' : language === 'ur' ? 'میں روزہ نہیں ہوں' : 'Not fasting'}
                </button>
              </div>

              <button
                onClick={() => setShowEndFastPopup(false)}
                className="w-full py-3 mt-4 rounded-xl bg-[#10B981] text-black font-medium hover:bg-[#059669] transition-all"
              >
                {language === 'ar' ? 'مواصلة الصيام' : language === 'ur' ? 'روزہ جاری رکھیں' : 'Continue Fasting'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
