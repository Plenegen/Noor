import { useState, useMemo } from 'react';
import { motion, type PanInfo } from 'framer-motion';
import { 
  BarChart3, 
  Flame, 
  Calendar, 
  TrendingUp, 
  Award,
  Download,
  Share2,
  Droplets,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import type { 
  PrayerStatus, 
  PrayerName,
  UserStats,
  AppSettings,
  LanguageType
} from '@/types';
import { 
  getStreakColor, 
  exportData, 
  generateMonthlyReport,
  generateHeatmapDataFromHistory,
  t,
  getThemeColors,
  getPrayerName
} from '@/lib/utils';

interface InsightsModuleProps {
  prayerStatus: PrayerStatus;
  userStats: UserStats;
  settings: AppSettings;
  setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
  setUserStats: (stats: UserStats | ((prev: UserStats) => UserStats)) => void;
  language: LanguageType;
}

const getBadges = (lang: string) => [
  { id: 'first-week', name: t('firstFullWeek', lang as 'en' | 'ar' | 'ur'), description: t('firstFullWeekDesc', lang as 'en' | 'ar' | 'ur'), icon: '🏆' },
  { id: 'juz-30', name: t('juz30Master', lang as 'en' | 'ar' | 'ur'), description: t('juz30MasterDesc', lang as 'en' | 'ar' | 'ur'), icon: '📖' },
  { id: 'dhikr-1000', name: t('dhikrChampion', lang as 'en' | 'ar' | 'ur'), description: t('dhikrChampionDesc', lang as 'en' | 'ar' | 'ur'), icon: '📿' },
  { id: 'streak-7', name: t('weekWarrior', lang as 'en' | 'ar' | 'ur'), description: t('weekWarriorDesc', lang as 'en' | 'ar' | 'ur'), icon: '🔥' },
  { id: 'streak-30', name: t('monthMaster', lang as 'en' | 'ar' | 'ur'), description: t('monthMasterDesc', lang as 'en' | 'ar' | 'ur'), icon: '💎' },
  { id: 'quran-complete', name: t('quranFinisher', lang as 'en' | 'ar' | 'ur'), description: t('quranFinisherDesc', lang as 'en' | 'ar' | 'ur'), icon: '✨' }
];

export default function InsightsModule({ 
  prayerStatus, 
  userStats,
  settings,
  setUserStats
}: InsightsModuleProps) {
  const [waterIntake, setWaterIntake] = useState(userStats.waterIntake || 0);
  
  // Arrow M: Heatmap period cycling with swipe
  const [heatmapPeriodIndex, setHeatmapPeriodIndex] = useState(0);
  
  const themeColors = getThemeColors(settings.theme);

  // Generate heatmap data from ACTUAL prayer history - LINKED TO PRAYER TRACKER
  const heatmapData = useMemo(() => {
    return generateHeatmapDataFromHistory(userStats.prayerHistory);
  }, [userStats.prayerHistory]);
  
  // Get stored heatmap periods or create from current data
  const heatmapPeriods = useMemo(() => {
    const stored = localStorage.getItem('noor-heatmap-periods');
    if (stored) {
      return JSON.parse(stored);
    }
    return [{ data: heatmapData, label: 'Current' }];
  }, [heatmapData]);
  
  // Current period data (reversed so last is first)
  const currentPeriodData = useMemo(() => {
    const period = heatmapPeriods[heatmapPeriodIndex] || heatmapPeriods[0];
    return [...period.data].reverse(); // Reverse so last data is at the top
  }, [heatmapPeriods, heatmapPeriodIndex]);
  
  // Handle swipe to change period
  const handleSwipe = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 50;
    if (info.offset.x > threshold) {
      // Swipe right - go to next (older) period
      setHeatmapPeriodIndex(prev => Math.min(prev + 1, heatmapPeriods.length - 1));
    } else if (info.offset.x < -threshold) {
      // Swipe left - go to previous (newer) period
      setHeatmapPeriodIndex(prev => Math.max(prev - 1, 0));
    }
  };

  // Calculate prayer consistency from ACTUAL history
  const prayerConsistency = useMemo(() => {
    const prayers: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    
    return prayers.map(prayer => {
      const totalDays = userStats.prayerHistory.length;
      if (totalDays === 0) {
        return { prayer, percentage: 0, label: getPrayerName(prayer, settings.language) };
      }
      
      const completedDays = userStats.prayerHistory.filter(day => day[prayer]).length;
      const percentage = Math.round((completedDays / totalDays) * 100);
      
      return {
        prayer,
        percentage,
        label: getPrayerName(prayer, settings.language)
      };
    });
  }, [userStats.prayerHistory, settings.language]);

  // Calculate stats
  const stats = useMemo(() => {
    const totalPrayers = userStats.prayerHistory.length * 5;
    const completedPrayers = userStats.prayerHistory.reduce((acc, day) => {
      return acc + (day.fajr ? 1 : 0) + (day.dhuhr ? 1 : 0) + (day.asr ? 1 : 0) + 
                   (day.maghrib ? 1 : 0) + (day.isha ? 1 : 0);
    }, 0);
    
    const consistency = totalPrayers > 0 ? Math.round((completedPrayers / totalPrayers) * 100) : 0;
    
    return {
      consistency,
      totalDhikr: userStats.totalDhikr,
      quranPages: userStats.quranPagesRead,
      estimatedKhatam: Math.ceil((604 - userStats.quranPagesRead) / 2)
    };
  }, [userStats]);

  // Export report
  const handleExportReport = () => {
    const report = generateMonthlyReport({
      stats,
      prayerConsistency,
      heatmapData,
      userStats
    });
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `noor-report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Export data as JSON
  const handleExportData = () => {
    exportData({
      userStats,
      prayerStatus,
      settings,
      exportDate: new Date().toISOString()
    }, 'noor-data.json');
  };

  // Add water intake
  const addWater = () => {
    if (waterIntake < 8) {
      const newIntake = waterIntake + 1;
      setWaterIntake(newIntake);
      setUserStats(prev => ({ ...prev, waterIntake: newIntake }));
    }
  };

  const streakColor = getStreakColor(userStats.streak);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">{t('insights', settings.language)}</h1>
        <div className="flex gap-2">
          <button
            onClick={handleExportReport}
            className="p-2 text-[#6B7280] hover:text-white transition-colors"
            title="Download Report"
          >
            <Download className="w-5 h-5" />
          </button>
          <button
            onClick={handleExportData}
            className="p-2 text-[#6B7280] hover:text-white transition-colors"
            title="Export Data"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Streak Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{ 
                background: `linear-gradient(135deg, ${streakColor}40 0%, ${streakColor}20 100%)`,
                boxShadow: `0 0 20px ${streakColor}40`
              }}
            >
              <Flame className="w-7 h-7" style={{ color: streakColor }} />
            </div>
            <div>
              <p className="text-3xl font-bold text-white">{userStats.streak}</p>
              <p className="text-xs text-[#6B7280]">{t('dayStreak', settings.language)}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm" style={{ color: themeColors.accent }}>
              {userStats.streak >= 30 ? `${t('monthMaster', settings.language)}! 💎` : 
               userStats.streak >= 7 ? `${t('weekWarrior', settings.language)}! 🔥` : 
               userStats.streak >= 3 ? `${t('onFire', settings.language)}! 🔥` : 
               t('keepGoing', settings.language)}
            </p>
            <p className="text-xs text-[#6B7280]">{t('currentStreak', settings.language)}: {userStats.streak} {t('days', settings.language)}</p>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 gap-3"
      >
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-4 h-4" style={{ color: themeColors.primary }} />
            <span className="text-xs text-[#6B7280]">{t('totalDhikr', settings.language)}</span>
          </div>
          <p className="text-2xl font-bold text-white">{userStats.totalDhikr.toLocaleString()}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-xs text-[#6B7280]">{t('pagesRead', settings.language)}</span>
          </div>
          <p className="text-2xl font-bold text-white">{userStats.quranPagesRead}</p>
        </div>
      </motion.div>

      {/* Prayer Heatmap - LINKED TO PRAYER TRACKER - Arrow M: Swipe to cycle periods */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="glass-card p-4"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragEnd={handleSwipe}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" style={{ color: themeColors.primary }} />
            <span className="text-sm font-medium text-white">{t('prayerHeatmap', settings.language)}</span>
          </div>
          <div className="flex items-center gap-2">
            {/* Period navigation */}
            {heatmapPeriods.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setHeatmapPeriodIndex(prev => Math.min(prev + 1, heatmapPeriods.length - 1))}
                  disabled={heatmapPeriodIndex >= heatmapPeriods.length - 1}
                  className="p-1 rounded hover:bg-white/10 disabled:opacity-30"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <span className="text-[10px] text-[#6B7280]">
                  {heatmapPeriodIndex + 1}/{heatmapPeriods.length}
                </span>
                <button
                  onClick={() => setHeatmapPeriodIndex(prev => Math.max(prev - 1, 0))}
                  disabled={heatmapPeriodIndex <= 0}
                  className="p-1 rounded hover:bg-white/10 disabled:opacity-30"
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            )}
            <span className="text-xs text-[#6B7280]">{t('last30Days', settings.language)}</span>
          </div>
        </div>
        
        <div className="grid grid-cols-7 gap-1">
          {(settings.language === 'ar' 
            ? ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'] 
            : settings.language === 'ur'
            ? ['ات', 'س', 'م', 'ب', 'ج', 'ج', 'ہ']
            : ['S', 'M', 'T', 'W', 'T', 'F', 'S']
          ).map((day, i) => (
            <div key={i} className="text-center text-[10px] text-[#6B7280] mb-1">
              {day}
            </div>
          ))}
          {currentPeriodData.map((day, index) => {
            const opacity = day.completed === 0 ? 0.05 : 0.2 + (day.completed / 5) * 0.8;
            return (
              <motion.div
                key={`${heatmapPeriodIndex}-${day.date}`}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.01 }}
                className="aspect-square rounded-sm"
                title={`${day.date}: ${day.completed}/5 prayers`}
                style={{
                  backgroundColor: day.completed === 0 
                    ? 'rgba(255, 255, 255, 0.05)' 
                    : `${themeColors.primary}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`
                }}
              />
            );
          })}
        </div>
        
        <div className="flex items-center justify-between mt-3 text-xs text-[#6B7280]">
          <span>{t('less', settings.language)}</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 bg-white/5 rounded-sm" />
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: `${themeColors.primary}30` }} />
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: `${themeColors.primary}50` }} />
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: `${themeColors.primary}70` }} />
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: `${themeColors.primary}90` }} />
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: themeColors.primary }} />
          </div>
          <span>{t('more', settings.language)}</span>
        </div>
        
        {/* Swipe hint */}
        {heatmapPeriods.length > 1 && (
          <p className="text-[10px] text-[#6B7280] text-center mt-2">
            Swipe left/right to navigate periods
          </p>
        )}
      </motion.div>

      {/* Prayer Consistency */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-4"
      >
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4" style={{ color: themeColors.primary }} />
          <span className="text-sm font-medium text-white">{t('prayerConsistency', settings.language)}</span>
        </div>
        
        <div className="space-y-3">
          {prayerConsistency.map(({ prayer, percentage, label }) => (
            <div key={prayer}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-white">{label}</span>
                <span className={percentage >= 80 ? 'text-[#10B981]' : percentage >= 50 ? 'text-[#D4AF37]' : 'text-[#EF4444]'}>
                  {percentage}%
                </span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: percentage >= 80 ? themeColors.primary : 
                      percentage >= 50 ? '#D4AF37' : '#EF4444'
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Quran Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="glass-card p-4"
      >
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
          <span className="text-sm font-medium text-white">{t('quranVelocity', settings.language)}</span>
        </div>
        
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-2xl font-bold text-white">{stats.estimatedKhatam}</p>
            <p className="text-xs text-[#6B7280]">{t('daysToKhatam', settings.language)}</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-medium" style={{ color: themeColors.primary }}>
              {Math.round((userStats.quranPagesRead / 604) * 100)}%
            </p>
            <p className="text-xs text-[#6B7280]">{t('complete', settings.language)}</p>
          </div>
        </div>
        
        <div className="h-3 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(userStats.quranPagesRead / 604) * 100}%` }}
            transition={{ duration: 0.5 }}
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${themeColors.primary} 0%, #D4AF37 100%)` }}
          />
        </div>
      </motion.div>

      {/* Water Tracker */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-4"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-[#60A5FA]" />
            <span className="text-sm font-medium text-white">{t('waterTracker', settings.language)}</span>
          </div>
          <span className="text-xs text-[#6B7280]">{waterIntake}/8 {t('glasses', settings.language)}</span>
        </div>
        
        <div className="flex gap-2 flex-wrap">
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.button
              key={i}
              whileTap={{ scale: 0.9 }}
              onClick={() => i === waterIntake && addWater()}
              className={`w-8 h-10 rounded-lg flex items-center justify-center transition-all ${
                i < waterIntake 
                  ? 'bg-[#60A5FA]' 
                  : i === waterIntake 
                    ? 'bg-white/10 border border-[#60A5FA]/50' 
                    : 'bg-white/5'
              }`}
            >
              <Droplets className={`w-4 h-4 ${i < waterIntake ? 'text-white' : 'text-[#6B7280]'}`} />
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Badges */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="glass-card p-4"
      >
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-4 h-4 text-[#D4AF37]" />
          <span className="text-sm font-medium text-white">{t('achievements', settings.language)}</span>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          {getBadges(settings.language).map((badge, index) => {
            const isUnlocked = userStats.badges.includes(badge.id);
            
            return (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className={`p-3 rounded-xl text-center ${
                  isUnlocked 
                    ? 'bg-[#10B981]/20 border border-[#10B981]/30' 
                    : 'bg-white/5 opacity-50'
                }`}
              >
                <span className="text-2xl mb-1 block">{badge.icon}</span>
                <p className="text-[10px] text-white truncate">{badge.name}</p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Monthly Report Button */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        onClick={handleExportReport}
        className="w-full glass-card p-4 flex items-center justify-center gap-2 hover:bg-white/5 transition-colors"
      >
        <Download className="w-5 h-5" style={{ color: themeColors.primary }} />
        <span className="text-white font-medium">{t('generateMonthlyReport', settings.language)}</span>
      </motion.button>
    </div>
  );
}
