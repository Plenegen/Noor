import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  RotateCcw, 
  Sparkles, 
  Search,
  ChevronRight,
  Play,
  Pause,
  Heart,
  Download,
  Check
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { 
  AppSettings, 
  UserStats,
  DhikrPreset,
  Dua 
} from '@/types';
import { vibrate, playSuccessSound, t } from '@/lib/utils';
import { duaLibrary, duaCategories, searchDuas, getDuasByCategory } from '@/lib/duaLibrary';

interface DhikrModuleProps {
  settings: AppSettings;
  setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
  userStats: UserStats;
  setUserStats: (stats: UserStats | ((prev: UserStats) => UserStats)) => void;
}

const dhikrPresets: DhikrPreset[] = [
  { 
    id: 'subhanAllah', 
    name: 'SubhanAllah', 
    arabic: 'سُبْحَانَ اللَّهِ',
    target: 33,
    category: 'tasbih',
    description: 'Glory be to Allah'
  },
  { 
    id: 'alhamdulillah', 
    name: 'Alhamdulillah', 
    arabic: 'الْحَمْدُ لِلَّهِ',
    target: 33,
    category: 'tasbih',
    description: 'Praise be to Allah'
  },
  { 
    id: 'allahuAkbar', 
    name: 'Allahu Akbar', 
    arabic: 'اللَّهُ أَكْبَرُ',
    target: 33,
    category: 'tasbih',
    description: 'Allah is Greatest'
  },
  { 
    id: 'laIlaha', 
    name: 'La ilaha illallah', 
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    target: 100,
    category: 'tahmid',
    description: 'There is no god but Allah'
  },
  { 
    id: 'astaghfirullah', 
    name: 'Astaghfirullah', 
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    target: 100,
    category: 'istighfar',
    description: 'I seek forgiveness from Allah'
  },
  {
    id: 'salatIbrahim',
    name: 'Salat Ibrahim',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
    target: 100,
    category: 'salawat',
    description: 'Blessings upon Prophet Muhammad'
  },
  {
    id: 'hasbunallah',
    name: 'Hasbunallah',
    arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    target: 100,
    category: 'tawakkul',
    description: 'Allah is sufficient for us'
  },
  {
    id: 'laHawla',
    name: 'La hawla wa la quwwata',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    target: 100,
    category: 'tawakkul',
    description: 'No power except through Allah'
  },
  {
    id: 'bismillah',
    name: 'Bismillah',
    arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    target: 100,
    category: 'daily',
    description: 'In the name of Allah'
  },
  {
    id: 'subhanAllahiWaBiHamdihi',
    name: 'SubhanAllahi wa biHamdihi',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    target: 100,
    category: 'tasbih',
    description: 'Glory to Allah and praise Him'
  },
  {
    id: 'subhanAllahilAdheem',
    name: 'SubhanAllahil Adheem',
    arabic: 'سُبْحَانَ اللَّهِ الْعَظِيمِ',
    target: 100,
    category: 'tasbih',
    description: 'Glory to Allah the Magnificent'
  },
  {
    id: 'rabbiZidniIlm',
    name: 'Rabbi zidni ilma',
    arabic: 'رَبِّ زِدْنِي عِلْمًا',
    target: 100,
    category: 'knowledge',
    description: 'My Lord, increase me in knowledge'
  },
  {
    id: 'allahummaInniAsAluka',
    name: 'Allahumma inni asaluka',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا',
    target: 100,
    category: 'knowledge',
    description: 'O Allah, I ask You for beneficial knowledge'
  },
  {
    id: 'sayyidulIstighfar',
    name: 'Sayyidul Istighfar',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ',
    target: 1,
    category: 'istighfar',
    description: 'The Master of Forgiveness'
  },
  {
    id: 'tasbihatArba1',
    name: 'SubhanAllah (33x)',
    arabic: 'سُبْحَانَ اللَّهِ',
    target: 33,
    category: 'tasbih',
    description: 'First of the Four Tasbihs after prayer'
  },
  {
    id: 'tasbihatArba2',
    name: 'Alhamdulillah (33x)',
    arabic: 'الْحَمْدُ لِلَّهِ',
    target: 33,
    category: 'tasbih',
    description: 'Second of the Four Tasbihs after prayer'
  },
  {
    id: 'tasbihatArba3',
    name: 'Allahu Akbar (33x)',
    arabic: 'اللَّهُ أَكْبَرُ',
    target: 33,
    category: 'tasbih',
    description: 'Third of the Four Tasbihs after prayer'
  },
  {
    id: 'tasbihatArba4',
    name: 'La ilaha illallah (1x)',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    target: 1,
    category: 'tasbih',
    description: 'Fourth of the Four Tasbihs after prayer'
  },
  {
    id: 'ayatulKursi',
    name: 'Ayatul Kursi',
    arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',
    target: 1,
    category: 'protection',
    description: 'The Throne Verse - Protection'
  },
  {
    id: 'muawwidhat',
    name: 'Muawwidhat (Surah Falaq & Nas)',
    arabic: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ... قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
    target: 3,
    category: 'protection',
    description: 'The Two Refuge Surahs'
  },
  {
    id: 'salawat',
    name: 'Salawat (Durood)',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    target: 100,
    category: 'salawat',
    description: 'Send blessings on Prophet Muhammad'
  }
];

export default function DhikrModule({ 
  settings, 
  setUserStats 
}: DhikrModuleProps) {
  const lang = settings.language;
  const [activeTab, setActiveTab] = useState<'tasbih' | 'duas'>('tasbih');
  const [counters, setCounters] = useState<Record<string, number>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [selectedDuaCategory, setSelectedDuaCategory] = useState<string | null>(null);
  const [selectedDua, setSelectedDua] = useState<Dua | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [duas, setDuas] = useState<Dua[]>([]);
  const [isOffline, setIsOffline] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  // Initialize counters for all presets
  useEffect(() => {
    const initialCounters: Record<string, number> = {};
    dhikrPresets.forEach(preset => {
      initialCounters[preset.id] = 0;
    });
    setCounters(initialCounters);
  }, []);

  // Load saved data
  useEffect(() => {
    const saved = localStorage.getItem('noor-dhikr-counters');
    if (saved) {
      try {
        setCounters(JSON.parse(saved));
      } catch {
        // Ignore parse error
      }
    }
    
    const savedTotal = localStorage.getItem('noor-dhikr-total');
    if (savedTotal) {
      setTotalCount(parseInt(savedTotal, 10) || 0);
    }

    // Load favorites
    const savedFavorites = localStorage.getItem('noor-dua-favorites');
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch {
        // Ignore
      }
    }

    // Check offline status
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    setIsOffline(!navigator.onLine);

    // Load duas (from localStorage if offline, otherwise from library)
    const loadDuas = () => {
      const savedDuas = localStorage.getItem('noor-dua-library');
      if (savedDuas) {
        try {
          setDuas(JSON.parse(savedDuas));
        } catch {
          setDuas(duaLibrary);
        }
      } else {
        setDuas(duaLibrary);
        // Save for offline
        localStorage.setItem('noor-dua-library', JSON.stringify(duaLibrary));
      }
    };

    loadDuas();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Save counters
  useEffect(() => {
    localStorage.setItem('noor-dhikr-counters', JSON.stringify(counters));
    localStorage.setItem('noor-dhikr-total', totalCount.toString());
  }, [counters, totalCount]);

  // Toggle favorite
  const toggleFavorite = (duaId: string) => {
    const newFavorites = favorites.includes(duaId)
      ? favorites.filter(id => id !== duaId)
      : [...favorites, duaId];
    setFavorites(newFavorites);
    localStorage.setItem('noor-dua-favorites', JSON.stringify(newFavorites));
  };

  // Increment counter
  const incrementCounter = useCallback((presetId: string, target: number) => {
    if (settings.hapticFeedback) {
      vibrate(10);
    }
    
    setCounters(prev => {
      const newCount = (prev[presetId] || 0) + 1;
      
      // Check if target reached
      if (newCount === target) {
        playSuccessSound();
        // Auto-reset after delay
        setTimeout(() => {
          setCounters(p => ({ ...p, [presetId]: 0 }));
        }, 2000);
      }
      
      return { ...prev, [presetId]: newCount };
    });
    
    setTotalCount(prev => prev + 1);
    
    // Update user stats
    setUserStats(prev => ({
      ...prev,
      totalDhikr: prev.totalDhikr + 1
    }));
  }, [settings.hapticFeedback, setUserStats]);

  // Reset counter
  const resetCounter = (presetId: string) => {
    setCounters(prev => ({ ...prev, [presetId]: 0 }));
  };

  // Reset all counters
  const resetAllCounters = () => {
    const resetCounters: Record<string, number> = {};
    dhikrPresets.forEach(preset => {
      resetCounters[preset.id] = 0;
    });
    setCounters(resetCounters);
  };

  // Filter duas
  const filteredDuas = searchQuery 
    ? searchDuas(searchQuery)
    : selectedDuaCategory 
      ? getDuasByCategory(selectedDuaCategory)
      : duas;

  // Play dua audio (simulated)
  const playDuaAudio = () => {
    setIsPlayingAudio(true);
    setTimeout(() => setIsPlayingAudio(false), 3000);
  };

  // Get progress color
  const getProgressColor = (current: number, target: number) => {
    const progress = current / target;
    if (progress >= 1) return '#10B981';
    if (progress >= 0.7) return '#D4AF37';
    if (progress >= 0.4) return '#60A5FA';
    return '#6B7280';
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">{t('dhikrDuas', lang)}</h1>
        <div className="flex items-center gap-2 bg-white/5 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('tasbih')}
            className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
              activeTab === 'tasbih' 
                ? 'bg-[#10B981] text-white' 
                : 'text-[#6B7280]'
            }`}
          >
            {t('tasbih', lang)}
          </button>
          <button
            onClick={() => setActiveTab('duas')}
            className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
              activeTab === 'duas' 
                ? 'bg-[#10B981] text-white' 
                : 'text-[#6B7280]'
            }`}
          >
            {t('duas', lang)}
          </button>
        </div>
      </div>

      {/* Offline Indicator */}
      {isOffline && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="liquid-glass-card p-3 flex items-center gap-2 text-amber-400"
        >
          <Download className="w-4 h-4" />
          <span className="text-sm">
            {lang === 'ar' ? 'وضع عدم الاتصال - الدعاء متاح' : 
             lang === 'ur' ? 'آف لائن موڈ - دعائیں دستیاب ہیں' : 
             'Offline mode - Duas available'}
          </span>
        </motion.div>
      )}

      {/* Total Counter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="liquid-glass-card p-4 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{totalCount.toLocaleString()}</p>
            <p className="text-xs text-[#6B7280]">{t('totalDhikr', lang)}</p>
          </div>
        </div>
        <button
          onClick={resetAllCounters}
          className="p-2 text-[#6B7280] hover:text-white transition-colors"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </motion.div>

      {activeTab === 'tasbih' ? (
        <>
          {/* Tasbih Counters */}
          <div className="grid grid-cols-1 gap-3">
            {dhikrPresets.map((preset, index) => {
              const currentCount = counters[preset.id] || 0;
              const progress = (currentCount / preset.target) * 100;
              const isComplete = currentCount >= preset.target;
              
              return (
                <motion.div
                  key={preset.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="liquid-glass-card p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <p className="arabic-text text-lg text-[#10B981] mb-1 truncate">{preset.arabic}</p>
                      <p className="text-sm text-white">{preset.name}</p>
                      <p className="text-xs text-[#6B7280]">{preset.description}</p>
                    </div>
                    <div className="text-right ml-4">
                      <p className={`text-2xl font-bold transition-colors ${
                        isComplete ? 'text-[#10B981]' : 'text-white'
                      }`}>
                        {currentCount}
                      </p>
                      <p className="text-xs text-[#6B7280]">/ {preset.target}</p>
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(progress, 100)}%` }}
                      className="h-full rounded-full transition-colors"
                      style={{ backgroundColor: getProgressColor(currentCount, preset.target) }}
                    />
                  </div>
                  
                  {/* Buttons */}
                  <div className="flex gap-2">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => incrementCounter(preset.id, preset.target)}
                      className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                        isComplete 
                          ? 'bg-[#10B981] text-white' 
                          : 'bg-white/5 text-white hover:bg-white/10'
                      }`}
                    >
                      {isComplete ? (
                        <span className="flex items-center justify-center gap-2">
                          <Check className="w-4 h-4" /> Complete!
                        </span>
                      ) : (
                        'Tap to Count'
                      )}
                    </motion.button>
                    <button
                      onClick={() => resetCounter(preset.id)}
                      className="px-4 py-3 rounded-xl bg-white/5 text-[#6B7280] hover:text-white transition-colors"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Massive Counter Button */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="liquid-glass-card p-6 text-center"
          >
            <p className="text-sm text-[#6B7280] mb-4">{t('quickCounter', lang)}</p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => incrementCounter('subhanAllah', 33)}
              className="tasbih-button w-40 h-40 mx-auto rounded-full flex flex-col items-center justify-center gap-2 liquid-glow"
            >
              <span className="text-4xl font-bold text-white">{counters.subhanAllah || 0}</span>
              <span className="text-xs text-[#6B7280]">{t('tapAnywhere', lang)}</span>
            </motion.button>
          </motion.div>
        </>
      ) : (
        <>
          {/* Dua Categories */}
          {!selectedDuaCategory && !selectedDua && (
            <>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
                <Input
                  type="text"
                  placeholder={t('searchDuas', lang)}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-[#6B7280]"
                />
              </div>

              {/* Favorites Section */}
              {favorites.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-4"
                >
                  <h3 className="text-sm text-[#6B7280] mb-2 flex items-center gap-2">
                    <Heart className="w-4 h-4 text-red-400" /> Favorites
                  </h3>
                  <div className="space-y-2">
                    {duas.filter(d => favorites.includes(d.id)).slice(0, 3).map((dua, index) => (
                      <motion.button
                        key={dua.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => setSelectedDua(dua)}
                        className="w-full liquid-glass-card p-3 text-left hover:bg-white/5 transition-colors"
                      >
                        <p className="text-white text-sm font-medium">{dua.title}</p>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {duaCategories.map((category, index) => (
                  <motion.button
                    key={category.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedDuaCategory(category.id)}
                    className="liquid-glass-card p-4 flex flex-col items-center gap-2 hover:bg-white/5 transition-colors"
                  >
                    <span className="text-2xl">{category.icon}</span>
                    <span className="text-sm text-white text-center">{category.name}</span>
                    <span className="text-xs text-[#6B7280]">
                      {getDuasByCategory(category.id).length} duas
                    </span>
                  </motion.button>
                ))}
              </div>
            </>
          )}

          {/* Dua List */}
          {(selectedDuaCategory || searchQuery) && !selectedDua && (
            <>
              <div className="flex items-center justify-between mb-2">
                <button
                  onClick={() => {
                    setSelectedDuaCategory(null);
                    setSearchQuery('');
                  }}
                  className="text-sm text-[#10B981] hover:underline"
                >
                  ← {t('backToCategories', lang)}
                </button>
                <span className="text-xs text-[#6B7280]">
                  {filteredDuas.length} {lang === 'ar' ? 'دعاء' : lang === 'ur' ? 'دعا' : 'duas'}
                </span>
              </div>

              <ScrollArea className="h-[50vh]">
                <div className="space-y-2">
                  {filteredDuas.map((dua, index) => (
                    <motion.button
                      key={dua.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                      onClick={() => setSelectedDua(dua)}
                      className="w-full liquid-glass-card p-4 text-left hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium mb-1 truncate">{dua.title}</p>
                          <p className="text-xs text-[#6B7280] truncate">{dua.reference}</p>
                          {dua.virtue && (
                            <p className="text-xs text-[#10B981] mt-1 truncate">✨ {dua.virtue}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 ml-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(dua.id);
                            }}
                            className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
                          >
                            <Heart 
                              className={`w-4 h-4 ${favorites.includes(dua.id) ? 'fill-red-400 text-red-400' : 'text-[#6B7280]'}`} 
                            />
                          </button>
                          <ChevronRight className="w-5 h-5 text-[#6B7280]" />
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </ScrollArea>
            </>
          )}

          {/* Dua Detail */}
          {selectedDua && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setSelectedDua(null)}
                  className="text-sm text-[#10B981] hover:underline"
                >
                  ← {t('backToDuas', lang)}
                </button>
                <button
                  onClick={() => toggleFavorite(selectedDua.id)}
                  className="p-2 rounded-full hover:bg-white/10 transition-colors"
                >
                  <Heart 
                    className={`w-5 h-5 ${favorites.includes(selectedDua.id) ? 'fill-red-400 text-red-400' : 'text-[#6B7280]'}`} 
                  />
                </button>
              </div>

              <div className="liquid-glass-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-white">{selectedDua.title}</h3>
                    {selectedDua.titleAr && (
                      <p className="arabic-text text-sm text-[#10B981]">{selectedDua.titleAr}</p>
                    )}
                  </div>
                  <button
                    onClick={() => playDuaAudio()}
                    className="w-10 h-10 rounded-full bg-[#10B981] flex items-center justify-center"
                  >
                    {isPlayingAudio ? (
                      <Pause className="w-5 h-5 text-white" />
                    ) : (
                      <Play className="w-5 h-5 text-white" />
                    )}
                  </button>
                </div>

                {selectedDua.virtue && (
                  <div className="p-3 rounded-xl bg-[#10B981]/10 border border-[#10B981]/20">
                    <p className="text-sm text-[#10B981]">✨ {selectedDua.virtue}</p>
                  </div>
                )}

                <div className="py-4 border-y border-white/10">
                  <p className="arabic-text text-2xl text-right text-[#10B981] leading-loose" dir="rtl">
                    {selectedDua.arabic}
                  </p>
                  {selectedDua.count && selectedDua.count > 1 && (
                    <p className="text-center text-sm text-[#6B7280] mt-2">
                      {lang === 'ar' ? `كرر ${selectedDua.count} مرات` : 
                       lang === 'ur' ? `${selectedDua.count} بار دہرائیں` : 
                       `Repeat ${selectedDua.count} times`}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-xs text-[#6B7280] mb-1">{t('transliteration', lang)}</p>
                  <p className="text-sm text-[#A7F3D0] italic">{selectedDua.transliteration}</p>
                </div>

                <div>
                  <p className="text-xs text-[#6B7280] mb-1">{t('translation', lang)}</p>
                  <p className="text-sm text-white">{selectedDua.translation}</p>
                </div>

                <p className="text-xs text-[#D4AF37]">{t('reference', lang)}: {selectedDua.reference}</p>
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
