import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Star, 
  Trophy, 
  Sparkles, 
  Target,
  Gift,
  Flame,
  CheckCircle,
  Lock
} from 'lucide-react';
import type { LanguageType, UserStats, AppSettings } from '@/types';

interface KidsModeProps {
  isOpen: boolean;
  onClose: () => void;
  language: LanguageType;
  userStats: UserStats;
  setUserStats: (stats: UserStats | ((prev: UserStats) => UserStats)) => void;
  settings: AppSettings;
}

// Gamification Levels
const LEVELS = [
  { level: 1, name: 'Seedling', nameAr: 'بذرة', nameUr: 'بیج', xpRequired: 0, color: '#22C55E', icon: '🌱' },
  { level: 2, name: 'Sprout', nameAr: 'نبتة', nameUr: 'انکور', xpRequired: 100, color: '#4ADE80', icon: '🌿' },
  { level: 3, name: 'Sapling', nameAr: 'شتلة', nameUr: 'پودا', xpRequired: 300, color: '#10B981', icon: '🌳' },
  { level: 4, name: 'Blooming', nameAr: 'مزهر', nameUr: 'کھلتا ہوا', xpRequired: 600, color: '#84CC16', icon: '🌸' },
  { level: 5, name: 'Fruiting', nameAr: 'مثمر', nameUr: 'پھلدار', xpRequired: 1000, color: '#D4AF37', icon: '🍎' },
  { level: 6, name: 'Shade Tree', nameAr: 'شجرة ظل', nameUr: 'سایہ دار درخت', xpRequired: 1500, color: '#16A34A', icon: '🌴' },
  { level: 7, name: 'Garden', nameAr: 'حديقة', nameUr: 'باغ', xpRequired: 2200, color: '#059669', icon: '🏡' },
  { level: 8, name: 'Orchard', nameAr: 'بستان', nameUr: 'باغستان', xpRequired: 3000, color: '#15803D', icon: '🌳' },
  { level: 9, name: 'Paradise', nameAr: 'جنة', nameUr: 'جنت', xpRequired: 4000, color: '#10B981', icon: '🌈' },
  { level: 10, name: 'Jannah Tree', nameAr: 'شجرة الجنة', nameUr: 'جنت کا درخت', xpRequired: 5500, color: '#D4AF37', icon: '✨' }
];

// Achievement Badges
const ACHIEVEMENTS = [
  { 
    id: 'first_prayer', 
    name: 'First Prayer', 
    nameAr: 'أول صلاة', 
    nameUr: 'پہلی نماز',
    description: 'Complete your first prayer', 
    icon: '🤲', 
    xp: 10,
    condition: 'prayersCompleted >= 1'
  },
  { 
    id: 'five_daily', 
    name: 'Five Daily', 
    nameAr: 'الخمس يومياً', 
    nameUr: 'پانچ روزانہ',
    description: 'Complete all 5 prayers in one day', 
    icon: '🕌', 
    xp: 50,
    condition: 'dailyPrayers == 5'
  },
  { 
    id: 'week_warrior', 
    name: 'Week Warrior', 
    nameAr: 'محارب الأسبوع', 
    nameUr: 'ہفتے کا جنگجو',
    description: '7 day prayer streak', 
    icon: '⚔️', 
    xp: 100,
    condition: 'streak >= 7'
  },
  { 
    id: 'month_master', 
    name: 'Month Master', 
    nameAr: 'سيد الشهر', 
    nameUr: 'مہینے کا ماسٹر',
    description: '30 day prayer streak', 
    icon: '🌙', 
    xp: 300,
    condition: 'streak >= 30'
  },
  { 
    id: 'dhikr_beginner', 
    name: 'Dhikr Beginner', 
    nameAr: 'مبتدئ الذكر', 
    nameUr: 'ذکر کا شروعاتی',
    description: 'Complete 33 dhikr', 
    icon: '📿', 
    xp: 20,
    condition: 'totalDhikr >= 33'
  },
  { 
    id: 'dhikr_master', 
    name: 'Dhikr Master', 
    nameAr: 'سيد الذكر', 
    nameUr: 'ذکر کا ماسٹر',
    description: 'Complete 1000 dhikr', 
    icon: '💎', 
    xp: 200,
    condition: 'totalDhikr >= 1000'
  },
  { 
    id: 'quran_reader', 
    name: 'Quran Reader', 
    nameAr: 'قارئ القرآن', 
    nameUr: 'قرآن کا قاری',
    description: 'Read 10 pages of Quran', 
    icon: '📖', 
    xp: 50,
    condition: 'quranPages >= 10'
  },
  { 
    id: 'quran_champion', 
    name: 'Quran Champion', 
    nameAr: 'بطل القرآن', 
    nameUr: 'قرآن کا چیمپئن',
    description: 'Read 100 pages of Quran', 
    icon: '👑', 
    xp: 300,
    condition: 'quranPages >= 100'
  },
  { 
    id: 'early_bird', 
    name: 'Early Bird', 
    nameAr: 'الطائر المبكر', 
    nameUr: 'صبح کا پرندہ',
    description: 'Pray Fajr on time', 
    icon: '🌅', 
    xp: 25,
    condition: 'fajrOnTime == true'
  },
  { 
    id: 'night_worshipper', 
    name: 'Night Worshipper', 
    nameAr: 'العابد الليلي', 
    nameUr: 'رات کا عابد',
    description: 'Pray Isha on time', 
    icon: '🌃', 
    xp: 25,
    condition: 'ishaOnTime == true'
  },
  { 
    id: 'collector', 
    name: 'Badge Collector', 
    nameAr: 'جامع الأوسمة', 
    nameUr: 'بیج جمع کرنے والا',
    description: 'Collect 5 badges', 
    icon: '🏆', 
    xp: 100,
    condition: 'badges >= 5'
  },
  { 
    id: 'super_star', 
    name: 'Super Star', 
    nameAr: 'النجم المشرق', 
    nameUr: 'سپر اسٹار',
    description: 'Collect all badges', 
    icon: '⭐', 
    xp: 500,
    condition: 'badges >= 12'
  }
];

// Daily Missions
const DAILY_MISSIONS = [
  { id: 'pray_fajr', name: 'Pray Fajr', nameAr: 'صلاة الفجر', nameUr: 'فجر کی نماز', xp: 20, icon: '🌅' },
  { id: 'pray_all', name: 'All 5 Prayers', nameAr: 'الصلوات الخمس', nameUr: 'پانچوں نمازیں', xp: 50, icon: '🕌' },
  { id: 'dhikr_33', name: '33 Dhikr', nameAr: '33 ذكر', nameUr: '33 ذکر', xp: 15, icon: '📿' },
  { id: 'read_quran', name: 'Read Quran', nameAr: 'قراءة القرآن', nameUr: 'قرآن پڑھیں', xp: 30, icon: '📖' },
  { id: 'learn_name', name: 'Learn Allah\'s Name', nameAr: 'تعلم اسم الله', nameUr: 'اللہ کا نام سیکھیں', xp: 10, icon: '✨' }
];

// Streak Rewards
const STREAK_REWARDS = [
  { days: 3, reward: '🎁 Mystery Box', xp: 50 },
  { days: 7, reward: '⭐ Star Badge', xp: 100 },
  { days: 14, reward: '🏆 Bronze Trophy', xp: 200 },
  { days: 30, reward: '🥈 Silver Trophy', xp: 500 },
  { days: 60, reward: '🥇 Gold Trophy', xp: 1000 },
  { days: 100, reward: '💎 Diamond Trophy', xp: 2000 }
];

export default function KidsMode({ isOpen, onClose, language, userStats, setUserStats }: KidsModeProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'achievements' | 'missions'>('home');
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState<number | null>(null);

  // Calculate XP and Level
  const calculateXP = useCallback(() => {
    const baseXP = userStats.totalDhikr * 2;
    const prayerXP = (userStats.prayerHistory?.length || 0) * 10;
    const quranXP = (userStats.quranPagesRead || 0) * 5;
    const streakXP = (userStats.streak || 0) * 5;
    const badgeXP = (userStats.badges?.length || 0) * 25;
    return baseXP + prayerXP + quranXP + streakXP + badgeXP;
  }, [userStats]);

  const totalXP = calculateXP();
  const currentLevel = LEVELS.slice().reverse().find(l => totalXP >= l.xpRequired) || LEVELS[0];
  const nextLevel = LEVELS.find(l => l.level === currentLevel.level + 1);
  const xpToNextLevel = nextLevel ? nextLevel.xpRequired - totalXP : 0;
  const progressPercent = nextLevel 
    ? ((totalXP - currentLevel.xpRequired) / (nextLevel.xpRequired - currentLevel.xpRequired)) * 100 
    : 100;
  
  const prevLevelRef = useRef(currentLevel.level);

  // Check for new achievements and level ups
  useEffect(() => {
    const checkAchievements = () => {
      const newAchievements: string[] = [];
      
      ACHIEVEMENTS.forEach(achievement => {
        if (userStats.badges?.includes(achievement.id)) return;
        
        let shouldUnlock = false;
        
        switch (achievement.condition) {
          case 'prayersCompleted >= 1':
            shouldUnlock = (userStats.prayerHistory?.length || 0) >= 1;
            break;
          case 'totalDhikr >= 33':
            shouldUnlock = userStats.totalDhikr >= 33;
            break;
          case 'totalDhikr >= 1000':
            shouldUnlock = userStats.totalDhikr >= 1000;
            break;
          case 'quranPages >= 10':
            shouldUnlock = (userStats.quranPagesRead || 0) >= 10;
            break;
          case 'quranPages >= 100':
            shouldUnlock = (userStats.quranPagesRead || 0) >= 100;
            break;
          case 'streak >= 7':
            shouldUnlock = (userStats.streak || 0) >= 7;
            break;
          case 'streak >= 30':
            shouldUnlock = (userStats.streak || 0) >= 30;
            break;
          case 'badges >= 5':
            shouldUnlock = (userStats.badges?.length || 0) >= 5;
            break;
          case 'badges >= 12':
            shouldUnlock = (userStats.badges?.length || 0) >= 12;
            break;
        }
        
        if (shouldUnlock) {
          newAchievements.push(achievement.id);
        }
      });
      
      if (newAchievements.length > 0) {
        setUserStats(prev => ({
          ...prev,
          badges: [...(prev.badges || []), ...newAchievements]
        }));
      }
    };
    
    checkAchievements();
    
    // Check for level up
    if (currentLevel.level > prevLevelRef.current) {
      setNewLevel(currentLevel.level);
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 3000);
    }
    prevLevelRef.current = currentLevel.level;
  }, [userStats, setUserStats, currentLevel.level]);

  // Check if mission is completed based on real user stats
  const isMissionCompleted = (missionId: string): boolean => {
    const today = new Date().toDateString();
    const todayHistory = userStats.prayerHistory?.find(h => h.date === today);
    
    switch (missionId) {
      case 'pray_fajr':
        return todayHistory?.fajr || false;
      case 'pray_all':
        return todayHistory 
          ? todayHistory.fajr && todayHistory.dhuhr && todayHistory.asr && todayHistory.maghrib && todayHistory.isha
          : false;
      case 'dhikr_33':
        return userStats.totalDhikr >= 33;
      case 'read_quran':
        return (userStats.quranPagesRead || 0) > 0;
      case 'learn_name':
        return (userStats.namesViewed?.length || 0) > 0;
      default:
        return false;
    }
  };

  // Get localized name
  const getLocalizedName = (item: { name: string; nameAr: string; nameUr: string }) => {
    if (language === 'ar') return item.nameAr;
    if (language === 'ur') return item.nameUr;
    return item.name;
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] overflow-hidden"
      >
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                background: `linear-gradient(135deg, ${currentLevel.color}40, ${currentLevel.color}20)`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.3, 0.8, 0.3],
                scale: [1, 1.5, 1],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>

        {/* Level Up Animation */}
        <AnimatePresence>
          {showLevelUp && newLevel && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/80"
            >
              <motion.div
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 0.5, repeat: 2 }}
                className="text-center"
              >
                <motion.div
                  initial={{ y: -50 }}
                  animate={{ y: 0 }}
                  className="text-8xl mb-4"
                >
                  {LEVELS.find(l => l.level === newLevel)?.icon}
                </motion.div>
                <h2 className="text-4xl font-bold text-white mb-2">
                  {language === 'ar' ? 'مستوى جديد!' : language === 'ur' ? 'نیا لیول!' : 'Level Up!'}
                </h2>
                <p className="text-2xl" style={{ color: LEVELS.find(l => l.level === newLevel)?.color }}>
                  {getLocalizedName(LEVELS.find(l => l.level === newLevel)!)}
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="relative z-10 p-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20"
            >
              ✕
            </button>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{currentLevel.icon}</span>
              <div>
                <p className="text-white font-bold">{getLocalizedName(currentLevel)}</p>
                <p className="text-xs text-white/60">
                  {language === 'ar' ? `المستوى ${currentLevel.level}` : 
                   language === 'ur' ? `لیول ${currentLevel.level}` : 
                   `Level ${currentLevel.level}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-yellow-500/20 px-3 py-1 rounded-full">
              <Star className="w-4 h-4 text-yellow-400" fill="currentColor" />
              <span className="text-yellow-400 font-bold">{totalXP}</span>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="mb-4">
            <div className="h-4 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ 
                  background: `linear-gradient(90deg, ${currentLevel.color}, ${nextLevel?.color || currentLevel.color})` 
                }}
              />
            </div>
            {nextLevel && (
              <p className="text-xs text-white/60 text-center mt-1">
                {language === 'ar' ? `${xpToNextLevel} نقطة للمستوى التالي` : 
                 language === 'ur' ? `اگلے لیول کے لیے ${xpToNextLevel} XP` : 
                 `${xpToNextLevel} XP to next level`}
              </p>
            )}
          </div>

          {/* Streak Display */}
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="flex items-center justify-center gap-4 mb-4"
          >
            <div className="flex items-center gap-2 bg-orange-500/20 px-4 py-2 rounded-full">
              <Flame className="w-5 h-5 text-orange-400" />
              <span className="text-orange-400 font-bold">{userStats.streak || 0}</span>
              <span className="text-orange-400/60 text-sm">
                {language === 'ar' ? 'يوم' : language === 'ur' ? 'دن' : 'days'}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-purple-500/20 px-4 py-2 rounded-full">
              <Trophy className="w-5 h-5 text-purple-400" />
              <span className="text-purple-400 font-bold">{userStats.badges?.length || 0}</span>
              <span className="text-purple-400/60 text-sm">
                {language === 'ar' ? 'وسام' : language === 'ur' ? 'بیج' : 'badges'}
              </span>
            </div>
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-2 mb-4">
            {[
              { id: 'home', icon: Sparkles, label: language === 'ar' ? 'الرئيسية' : language === 'ur' ? 'ہوم' : 'Home' },
              { id: 'missions', icon: Target, label: language === 'ar' ? 'المهمات' : language === 'ur' ? 'مشنز' : 'Missions' },
              { id: 'achievements', icon: Trophy, label: language === 'ar' ? 'الإنجازات' : language === 'ur' ? 'کامیابیاں' : 'Achievements' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl transition-all ${
                  activeTab === tab.id 
                    ? 'bg-[#10B981] text-white' 
                    : 'bg-white/10 text-white/60'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="text-sm">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10 px-4 pb-20 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 280px)' }}>
          {activeTab === 'home' && (
            <div className="space-y-4">
              {/* Character Avatar */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-center py-6"
              >
                <motion.div
                  animate={{ 
                    y: [0, -10, 0],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="text-8xl mb-4"
                >
                  {currentLevel.icon}
                </motion.div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {getLocalizedName(currentLevel)}
                </h3>
                <p className="text-white/60 text-sm">
                  {language === 'ar' 
                    ? 'أكمل مهماتك اليومية للتقدم!' 
                    : language === 'ur' 
                    ? 'آگے بڑھنے کے لیے اپنے روزانہ کے مشنز مکمل کریں!'
                    : 'Complete your daily missions to progress!'}
                </p>
              </motion.div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/5 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-[#10B981]">{userStats.totalDhikr}</p>
                  <p className="text-xs text-white/60">
                    {language === 'ar' ? 'ذكر' : language === 'ur' ? 'ذکر' : 'Dhikr'}
                  </p>
                </div>
                <div className="bg-white/5 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-[#D4AF37]">{userStats.quranPagesRead}</p>
                  <p className="text-xs text-white/60">
                    {language === 'ar' ? 'صفحة' : language === 'ur' ? 'صفحات' : 'Pages'}
                  </p>
                </div>
              </div>

              {/* Next Reward */}
              {STREAK_REWARDS.find(r => r.days > (userStats.streak || 0)) && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-xl p-4"
                >
                  <div className="flex items-center gap-3">
                    <Gift className="w-8 h-8 text-yellow-400" />
                    <div className="flex-1">
                      <p className="text-white font-medium">
                        {language === 'ar' ? 'المكافأة القادمة' : language === 'ur' ? 'اگلا انعام' : 'Next Reward'}
                      </p>
                      <p className="text-sm text-white/60">
                        {STREAK_REWARDS.find(r => r.days > (userStats.streak || 0))?.reward}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-yellow-400 font-bold">
                        {STREAK_REWARDS.find(r => r.days > (userStats.streak || 0))?.days}
                      </p>
                      <p className="text-xs text-white/60">
                        {language === 'ar' ? 'يوم' : language === 'ur' ? 'دن' : 'days'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {activeTab === 'missions' && (
            <div className="space-y-3">
              <h3 className="text-white font-medium mb-4">
                {language === 'ar' ? 'مهمات اليوم' : language === 'ur' ? 'آج کے مشنز' : 'Today\'s Missions'}
              </h3>
              {DAILY_MISSIONS.map((mission, index) => {
                const isCompleted = isMissionCompleted(mission.id);
                return (
                  <motion.div
                    key={mission.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`flex items-center gap-3 p-4 rounded-xl transition-all ${
                      isCompleted 
                        ? 'bg-green-500/20 border border-green-500/50' 
                        : 'bg-white/5'
                    }`}
                  >
                    <span className="text-2xl">{mission.icon}</span>
                    <div className="flex-1">
                      <p className={`font-medium ${isCompleted ? 'text-green-400' : 'text-white'}`}>
                        {getLocalizedName(mission)}
                      </p>
                      <p className="text-xs text-white/60">+{mission.xp} XP</p>
                    </div>
                    {isCompleted ? (
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    ) : (
                      <div className="w-6 h-6 rounded-full border-2 border-white/30" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}

          {activeTab === 'achievements' && (
            <div className="space-y-3">
              <h3 className="text-white font-medium mb-4">
                {language === 'ar' ? 'الإنجازات' : language === 'ur' ? 'کامیابیاں' : 'Achievements'}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {ACHIEVEMENTS.map((achievement, index) => {
                  const isUnlocked = userStats.badges?.includes(achievement.id);
                  return (
                    <motion.div
                      key={achievement.id}
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className={`p-4 rounded-xl text-center ${
                        isUnlocked 
                          ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/50' 
                          : 'bg-white/5'
                      }`}
                    >
                      <span className="text-3xl mb-2 block">{achievement.icon}</span>
                      <p className={`text-xs font-medium ${isUnlocked ? 'text-yellow-400' : 'text-white/40'}`}>
                        {getLocalizedName(achievement)}
                      </p>
                      {!isUnlocked && (
                        <Lock className="w-4 h-4 text-white/30 mx-auto mt-2" />
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
