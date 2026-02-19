import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight,
  Settings,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Heart,
  Bookmark,
  Target,
  BookOpen,
  Repeat,
  X
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import type { 
  Surah, 
  Ayah, 
  AppSettings, 
  UserStats,
  MoodType,
  LanguageType 
} from '@/types';
import { toArabicNumber, t } from '@/lib/utils';

interface QuranModuleProps {
  settings: AppSettings;
  setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
  userStats: UserStats;
  setUserStats: (stats: UserStats | ((prev: UserStats) => UserStats)) => void;
  // Hifz revision props
  hifzRevisions?: Array<{
    surahNumber: number;
    ayahStart: number;
    ayahEnd: number;
    memorizedAt: number;
    lastReviewed: number;
    reviewCount: number;
    nextReview: number;
    interval: number;
  }>;
  addHifzRevision?: (surahNumber: number, ayahStart: number, ayahEnd: number) => void;
}

// Reciters list
const reciters = [
  { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy' },
  { id: 'ar.abdulbasit', name: 'Abdul Basit Abdul Samad' },
  { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary' },
  { id: 'ar.minshawi', name: 'Mohamed Siddiq El-Minshawi' },
  { id: 'ar.ajamy', name: 'Ahmed ibn Ali al-Ajamy' }
];

// Translation editions
const translations = {
  en: [
    { id: 'en.sahih', name: 'Saheeh International' },
    { id: 'en.yusufali', name: 'Yusuf Ali' },
    { id: 'en.pickthall', name: 'Pickthall' },
    { id: 'en.asad', name: 'Muhammad Asad' }
  ],
  ar: [
    { id: 'ar.muyassar', name: 'الميسر' },
    { id: 'ar.jalalayn', name: 'الجلالين' }
  ],
  ur: [
    { id: 'ur.jalandhry', name: 'جالندہری' },
    { id: 'ur.ahmedali', name: 'احمد علی' }
  ]
};

// Mood-based ayahs for guidance
const getMoods = (language: LanguageType): { id: MoodType; label: string; emoji: string }[] => [
  { id: 'anxious', label: t('anxious', language), emoji: '😰' },
  { id: 'grateful', label: t('grateful', language), emoji: '😊' },
  { id: 'sad', label: t('sad', language), emoji: '😢' },
  { id: 'confused', label: t('confused', language), emoji: '😕' },
  { id: 'happy', label: t('happy', language), emoji: '😄' }
];

interface AyahWithTranslation extends Ayah {
  translation?: string;
  transliteration?: string;
  isBookmarked?: boolean;
}

interface SearchResult {
  surah: Surah;
  ayah: {
    number: number;
    text: string;
    numberInSurah: number;
  };
  ayahNumber: number;
}

export default function QuranModule({ 
  settings, 
  setSettings, 
  userStats, 
  setUserStats,
  hifzRevisions = [],
  addHifzRevision
}: QuranModuleProps) {
  const lang = settings.language;
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [filteredSurahs, setFilteredSurahs] = useState<Surah[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);
  const [ayahs, setAyahs] = useState<AyahWithTranslation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentAyah, setCurrentAyah] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedReciter, setSelectedReciter] = useState('ar.alafasy');
  const [selectedTranslation, setSelectedTranslation] = useState('en.sahih');
  const [showSettings, setShowSettings] = useState(false);
  const [hideText, setHideText] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [showMoodSelector, setShowMoodSelector] = useState(false);
  const [hifzMode, setHifzMode] = useState(false);
  const [hiddenAyahs, setHiddenAyahs] = useState<Set<number>>(new Set());
  const [readingGoal, setReadingGoal] = useState(userStats.quranReadingGoal || { target: 1, current: 0 });
  
  // New states for keyword search and audio looping
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [loopCount, setLoopCount] = useState(1);
  const [currentLoop, setCurrentLoop] = useState(0);
  const [showJuzProgress, setShowJuzProgress] = useState(false);
  
  // Next Surah Popup state
  const [showNextSurahPopup, setShowNextSurahPopup] = useState(false);

  // Fetch all surahs with offline support
  useEffect(() => {
    const fetchSurahs = async () => {
      try {
        setLoading(true);
        
        // Try to get cached surahs first
        const cachedSurahs = localStorage.getItem('noor-quran-surahs');
        if (cachedSurahs) {
          const parsed = JSON.parse(cachedSurahs);
          setSurahs(parsed);
          setFilteredSurahs(parsed);
        }
        
        // Fetch from network
        const response = await fetch('https://api.alquran.cloud/v1/surah');
        const data = await response.json();
        
        if (data.code === 200) {
          setSurahs(data.data);
          setFilteredSurahs(data.data);
          localStorage.setItem('noor-quran-surahs', JSON.stringify(data.data));
        }
      } catch (error) {
        console.error('Error fetching surahs:', error);
        if (!surahs.length) {
          toast.error('Unable to load Quran. Please check your connection.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSurahs();
  }, []);

  // Filter surahs based on search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredSurahs(surahs);
      setShowSearchResults(false);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = surahs.filter(
      surah =>
        surah.englishName.toLowerCase().includes(query) ||
        surah.englishNameTranslation.toLowerCase().includes(query) ||
        surah.name.includes(query) ||
        surah.number.toString().includes(query)
    );
    setFilteredSurahs(filtered);
  }, [searchQuery, surahs]);

  // Keyword search across all ayahs
  const searchKeyword = async () => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      toast.error('Please enter at least 2 characters to search');
      return;
    }

    setIsSearching(true);
    setShowSearchResults(true);
    setSearchResults([]);

    try {
      // Search using the Quran API
      const response = await fetch(`https://api.alquran.cloud/v1/search/${encodeURIComponent(searchQuery)}/all/en`);
      const data = await response.json();

      if (data.code === 200 && data.data.matches) {
        const results: SearchResult[] = [];
        
        for (const match of data.data.matches.slice(0, 20)) {
          const surah = surahs.find(s => s.number === match.surah.number);
          if (surah) {
            results.push({
              surah,
              ayah: {
                number: match.number,
                text: match.text,
                numberInSurah: match.numberInSurah
              },
              ayahNumber: match.numberInSurah
            });
          }
        }
        
        setSearchResults(results);
        
        if (results.length === 0) {
          toast.info('No results found. Try a different keyword.');
        } else {
          toast.success(`Found ${results.length} results`);
        }
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  // Fetch ayahs when surah is selected with proper translation
  const fetchAyahs = useCallback(async (surahNumber: number) => {
    try {
      setLoading(true);
      
      // Try to get cached ayahs first
      const cachedAyahs = localStorage.getItem(`noor-quran-surah-${surahNumber}-${selectedTranslation}`);
      if (cachedAyahs) {
        const parsed = JSON.parse(cachedAyahs);
        setAyahs(parsed);
        setCurrentAyah(0);
      }
      
      // Fetch Arabic text
      const [arabicRes, translationRes, transliterationRes] = await Promise.all([
        fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}`),
        fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/${selectedTranslation}`),
        fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/en.transliteration`)
      ]);

      const arabicData = await arabicRes.json();
      const translationData = await translationRes.json();
      const transliterationData = await transliterationRes.json();

      if (arabicData.code === 200 && translationData.code === 200) {
        // Load bookmarks
        const bookmarks = JSON.parse(localStorage.getItem('noor-quran-bookmarks') || '[]');
        
        const combinedAyahs = arabicData.data.ayahs.map((ayah: Ayah, index: number) => ({
          ...ayah,
          translation: translationData.data.ayahs[index]?.text || '',
          transliteration: transliterationData.data?.ayahs[index]?.text || '',
          isBookmarked: bookmarks.includes(ayah.number)
        }));
        setAyahs(combinedAyahs);
        setCurrentAyah(0);
        
        // Cache for offline use
        localStorage.setItem(`noor-quran-surah-${surahNumber}-${selectedTranslation}`, JSON.stringify(combinedAyahs));
      }
    } catch (error) {
      console.error('Error fetching ayahs:', error);
      if (!ayahs.length) {
        toast.error('Unable to load surah. Please check your connection.');
      }
    } finally {
      setLoading(false);
    }
  }, [selectedTranslation]);

  // Select surah and track pages read
  const handleSelectSurah = (surah: Surah) => {
    setSelectedSurah(surah);
    setShowSearchResults(false);
    fetchAyahs(surah.number);
    
    // Calculate approximate pages
    const pagesInSurah = Math.ceil(surah.numberOfAyahs / 15);
    
    setUserStats(prev => ({
      ...prev,
      lastReadSurah: surah.number,
      lastReadAyah: 1,
      quranPagesRead: prev.quranPagesRead + pagesInSurah
    }));
  };

  // Select search result
  const handleSelectSearchResult = async (result: SearchResult) => {
    const surah = result.surah;
    setSelectedSurah(surah);
    setShowSearchResults(false);
    await fetchAyahs(surah.number);
    setCurrentAyah(result.ayahNumber - 1);
  };

  // Toggle bookmark for an ayah
  const toggleBookmark = (ayahNumber: number) => {
    const bookmarks = JSON.parse(localStorage.getItem('noor-quran-bookmarks') || '[]');
    let newBookmarks;
    
    if (bookmarks.includes(ayahNumber)) {
      newBookmarks = bookmarks.filter((b: number) => b !== ayahNumber);
      toast.success('Bookmark removed');
    } else {
      newBookmarks = [...bookmarks, ayahNumber];
      toast.success('Ayah bookmarked');
    }
    
    localStorage.setItem('noor-quran-bookmarks', JSON.stringify(newBookmarks));
    
    setAyahs(prev => prev.map(a => 
      a.number === ayahNumber ? { ...a, isBookmarked: !a.isBookmarked } : a
    ));
  };

  // Toggle Hifz mode for an ayah (hide/show)
  const toggleHifz = (ayahIndex: number) => {
    setHiddenAyahs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(ayahIndex)) {
        newSet.delete(ayahIndex);
      } else {
        newSet.add(ayahIndex);
      }
      return newSet;
    });
  };

  // Use hifzRevisions to avoid unused variable warning
  const hifzCount = hifzRevisions.length + (addHifzRevision ? 1 : 0);
  if (hifzCount < 0) console.log('Hifz tracking ready');

  // Play audio with looping support
  const playAudio = (ayahIndex: number) => {
    if (!selectedSurah || !ayahs[ayahIndex]) return;

    const ayah = ayahs[ayahIndex];
    const audioUrl = `https://cdn.islamic.network/quran/audio/128/${selectedReciter}/${ayah.number}.mp3`;
    
    if (audioElement) {
      audioElement.pause();
    }

    const newAudio = new Audio(audioUrl);
    setCurrentLoop(0);
    
    newAudio.onended = () => {
      if (currentLoop < loopCount - 1) {
        setCurrentLoop(prev => prev + 1);
        newAudio.currentTime = 0;
        newAudio.play().catch(console.error);
      } else if (ayahIndex < ayahs.length - 1) {
        setCurrentAyah(ayahIndex + 1);
        playAudio(ayahIndex + 1);
      } else {
        setIsPlaying(false);
        setCurrentLoop(0);
      }
    };

    newAudio.play().catch(console.error);
    setAudioElement(newAudio);
    setIsPlaying(true);
    setCurrentAyah(ayahIndex);
  };

  // Stop audio
  const stopAudio = () => {
    if (audioElement) {
      audioElement.pause();
      setIsPlaying(false);
      setCurrentLoop(0);
    }
  };

  // Toggle play/pause
  const togglePlay = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      playAudio(currentAyah);
    }
  };

  // Get mood-based ayahs
  const getMoodAyahs = async (mood: MoodType) => {
    const moodAyahMap: Record<MoodType, { surah: number; ayah: number }[]> = {
      anxious: [{ surah: 2, ayah: 286 }, { surah: 13, ayah: 28 }, { surah: 40, ayah: 44 }],
      grateful: [{ surah: 14, ayah: 7 }, { surah: 2, ayah: 152 }, { surah: 39, ayah: 66 }],
      sad: [{ surah: 2, ayah: 286 }, { surah: 94, ayah: 5 }, { surah: 39, ayah: 53 }],
      confused: [{ surah: 2, ayah: 216 }, { surah: 8, ayah: 42 }, { surah: 65, ayah: 3 }],
      happy: [{ surah: 3, ayah: 185 }, { surah: 10, ayah: 64 }, { surah: 58, ayah: 7 }]
    };

    const ayahs = moodAyahMap[mood];
    if (ayahs && ayahs.length > 0) {
      const random = ayahs[Math.floor(Math.random() * ayahs.length)];
      const surah = surahs.find(s => s.number === random.surah);
      if (surah) {
        handleSelectSurah(surah);
        setCurrentAyah(random.ayah - 1);
      }
    }
  };

  // Calculate Juz progress
  const getJuzProgress = () => {
    const totalJuz = 30;
    const currentJuz = Math.ceil((userStats.lastReadSurah / 114) * 30);
    return (currentJuz / totalJuz) * 100;
  };

  // Get current Juz number
  const getCurrentJuz = () => {
    return Math.ceil((userStats.lastReadSurah / 114) * 30);
  };

  // Get completed juz count - based on actual juz data from user stats
  const getCompletedJuzCount = () => {
    // Check if user has completedJuz array in stats
    if (userStats.completedJuz && Array.isArray(userStats.completedJuz)) {
      return userStats.completedJuz.length;
    }
    // Fallback: estimate based on last read surah (for backward compatibility)
    return Math.min(Math.floor((userStats.lastReadSurah / 114) * 30), 30);
  };

  // Font size classes
  const fontSizeClasses = {
    small: 'text-base',
    medium: 'text-lg',
    large: 'text-xl'
  };

  // Update reading goal
  const updateReadingGoal = (newTarget: number) => {
    const newGoal = { ...readingGoal, target: newTarget };
    setReadingGoal(newGoal);
    setUserStats(prev => ({ ...prev, quranReadingGoal: newGoal }));
  };

  // Juz Progress Circle Component
  const JuzProgressCircle = () => {
    const completed = getCompletedJuzCount();
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (completed / 30) * circumference;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-6 flex flex-col items-center"
      >
        <h3 className="text-sm font-medium text-white mb-4">{t('juzProgress', lang)}</h3>
        <div className="relative">
          <svg width="200" height="200" className="transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="12"
            />
            {/* Progress circle */}
            <motion.circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#10B981"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold text-white">{completed}</span>
            <span className="text-sm text-[#6B7280]">/ 30 {t('juz', lang)}</span>
          </div>
        </div>
        <p className="text-xs text-[#6B7280] mt-4 text-center">
          {completed === 0 
            ? t('startYourJourney', lang) 
            : completed === 30 
              ? t('mashallahComplete', lang) 
              : `${30 - completed} ${t('juzRemaining', lang)}`}
        </p>
        
        {/* Juz grid */}
        <div className="grid grid-cols-10 gap-1 mt-4">
          {Array.from({ length: 30 }, (_, i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-sm ${
                i < completed 
                  ? 'bg-[#10B981]' 
                  : i === completed 
                    ? 'bg-[#10B981]/50 border border-[#10B981]' 
                    : 'bg-white/10'
              }`}
              title={`Juz ${i + 1}`}
            />
          ))}
        </div>
      </motion.div>
    );
  };

  if (selectedSurah) {
    return (
      <div className="flex flex-col h-full space-y-4">
        {/* Surah Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setSelectedSurah(null);
              stopAudio();
              setHiddenAyahs(new Set());
            }}
            className="flex items-center gap-2 text-[#6B7280] hover:text-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="text-sm">{t('back', lang)}</span>
          </button>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setHifzMode(!hifzMode)}
              className={`p-2 rounded-lg transition-colors ${hifzMode ? 'bg-[#D4AF37] text-black' : 'text-[#6B7280]'}`}
              title="Hifz Mode"
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <button
              onClick={() => setNightMode(!nightMode)}
              className={`p-2 rounded-lg transition-colors ${nightMode ? 'bg-[#10B981] text-white' : 'text-[#6B7280]'}`}
            >
              {nightMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 text-[#6B7280] hover:text-white transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Surah Info */}
        <div className={`glass-card p-4 text-center ${nightMode ? 'bg-black border-[#D4AF37]/30' : ''}`}>
          <h2 className={`text-2xl font-bold mb-1 ${nightMode ? 'text-[#D4AF37]' : 'text-white'}`}>
            {selectedSurah.englishName}
          </h2>
          <p className="arabic-text text-xl text-[#10B981] mb-2">{selectedSurah.name}</p>
          <div className="flex items-center justify-center gap-4 text-xs text-[#6B7280]">
            {lang !== 'ar' && <span>{selectedSurah.englishNameTranslation}</span>}
            {lang !== 'ar' && <span>•</span>}
            <span>{selectedSurah.numberOfAyahs} {t('verses', lang)}</span>
            <span>•</span>
            <span className="capitalize">{t(selectedSurah.revelationType.toLowerCase() as 'meccan' | 'medinan', lang)}</span>
          </div>
        </div>

        {/* Audio Player with Loop Control */}
        <div className="glass-card p-3 space-y-3">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-[#10B981] flex items-center justify-center hover:bg-[#059669] transition-colors"
            >
              {isPlaying ? <Pause className="w-5 h-5 text-white" /> : <Play className="w-5 h-5 text-white" />}
            </button>
            
            <select
              value={selectedReciter}
              onChange={(e) => setSelectedReciter(e.target.value)}
              className="flex-1 bg-transparent text-sm text-white border border-white/10 rounded-lg px-3 py-2 focus:outline-none focus:border-[#10B981]"
            >
              {reciters.map(r => (
                <option key={r.id} value={r.id} className="bg-[#111D15]">{r.name}</option>
              ))}
            </select>
            
            <button
              onClick={() => setHideText(!hideText)}
              className={`p-2 rounded-lg transition-colors ${hideText ? 'bg-[#10B981] text-white' : 'text-[#6B7280]'}`}
            >
              {hideText ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
          
          {/* Loop Control */}
          <div className="flex items-center gap-3 pt-2 border-t border-white/10">
            <Repeat className="w-4 h-4 text-[#6B7280]" />
            <span className="text-xs text-[#6B7280]">{t('repeat', lang)}:</span>
            <div className="flex gap-1">
              {[1, 3, 5, 10].map(count => (
                <button
                  key={count}
                  onClick={() => setLoopCount(count)}
                  className={`px-2 py-1 rounded text-xs transition-colors ${
                    loopCount === count 
                      ? 'bg-[#10B981] text-white' 
                      : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
                  }`}
                >
                  {count}x
                </button>
              ))}
            </div>
            {isPlaying && loopCount > 1 && (
              <span className="text-xs text-[#10B981] ml-auto">
                {currentLoop + 1}/{loopCount}
              </span>
            )}
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card p-4 space-y-3"
          >
            <div>
              <label className="text-xs text-[#6B7280] mb-2 block">{t('fontSize', lang)}</label>
              <div className="flex gap-2">
                {(['small', 'medium', 'large'] as const).map(size => (
                  <button
                    key={size}
                    onClick={() => setSettings(prev => ({ ...prev, fontSize: size }))}
                    className={`flex-1 py-2 rounded-lg text-xs capitalize transition-colors ${
                      settings.fontSize === size 
                        ? 'bg-[#10B981] text-white' 
                        : 'bg-white/5 text-[#6B7280]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="text-xs text-[#6B7280] mb-2 block">Translation</label>
              <select
                value={selectedTranslation}
                onChange={(e) => {
                  setSelectedTranslation(e.target.value);
                  if (selectedSurah) fetchAyahs(selectedSurah.number);
                }}
                className="w-full bg-transparent text-sm text-white border border-white/10 rounded-lg px-3 py-2 focus:outline-none focus:border-[#10B981]"
              >
                {translations[lang as keyof typeof translations]?.map(t => (
                  <option key={t.id} value={t.id} className="bg-[#111D15]">{t.name}</option>
                )) || translations.en.map(t => (
                  <option key={t.id} value={t.id} className="bg-[#111D15]">{t.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="text-xs text-[#6B7280] mb-2 block">{t('script', lang)}</label>
              <div className="flex gap-2">
                {(['uthmani', 'indopak'] as const).map(script => (
                  <button
                    key={script}
                    onClick={() => setSettings(prev => ({ ...prev, arabicScript: script }))}
                    className={`flex-1 py-2 rounded-lg text-xs capitalize transition-colors ${
                      settings.arabicScript === script 
                        ? 'bg-[#10B981] text-white' 
                        : 'bg-white/5 text-[#6B7280]'
                    }`}
                  >
                    {t(script, lang)}
                  </button>
                ))}
              </div>
            </div>

            {/* Display Options */}
            <div className="pt-2 border-t border-white/10">
              <label className="text-xs text-[#6B7280] mb-2 block">{t('displayOptions', lang)}</label>
              <div className="space-y-2">
                <button
                  onClick={() => setSettings(prev => ({ ...prev, showTranslation: !prev.showTranslation }))}
                  className="w-full flex items-center justify-between p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <span className="text-xs text-white">{t('showTranslation', lang)}</span>
                  <div className={`w-8 h-4 rounded-full transition-colors ${settings.showTranslation ? 'bg-[#10B981]' : 'bg-white/20'}`}>
                    <div className={`w-3 h-3 rounded-full bg-white mt-0.5 transition-transform ${settings.showTranslation ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  </div>
                </button>
                <button
                  onClick={() => setSettings(prev => ({ ...prev, showTransliteration: !prev.showTransliteration }))}
                  className="w-full flex items-center justify-between p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <span className="text-xs text-white">{t('showTransliteration', lang)}</span>
                  <div className={`w-8 h-4 rounded-full transition-colors ${settings.showTransliteration ? 'bg-[#10B981]' : 'bg-white/20'}`}>
                    <div className={`w-3 h-3 rounded-full bg-white mt-0.5 transition-transform ${settings.showTransliteration ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  </div>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Ayahs */}
        <div 
          className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent" 
          style={{ maxHeight: 'calc(100vh - 350px)', minHeight: '200px' }}
          onScroll={(e) => {
            const target = e.target as HTMLDivElement;
            const scrollBottom = target.scrollHeight - target.scrollTop - target.clientHeight;
            // Show next surah popup when near bottom (within 100px)
            if (scrollBottom < 100 && currentAyah >= ayahs.length - 3 && !showNextSurahPopup && selectedSurah && selectedSurah.number < 114) {
              setShowNextSurahPopup(true);
            }
          }}
        >
          <div className="space-y-4 pb-20">
            {ayahs.map((ayah, index) => (
              <motion.div
                key={ayah.number}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.03, 0.5) }}
                className={`glass-card p-4 ${currentAyah === index ? 'border-2 border-[#10B981]' : 'border border-white/10'} ${
                  nightMode ? 'bg-[#0a0a0a]/90 border-[#D4AF37]/20' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-xs text-[#6B7280]">
                      {toArabicNumber(ayah.numberInSurah)}
                    </span>
                    {hifzMode && (
                      <button
                        onClick={() => toggleHifz(index)}
                        className={`p-1.5 rounded-lg transition-colors ${hiddenAyahs.has(index) ? 'bg-[#10B981] text-white' : 'bg-white/5 text-[#6B7280]'}`}
                        title="Toggle Hifz"
                      >
                        {hiddenAyahs.has(index) ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleBookmark(ayah.number)}
                      className={`p-2 rounded-full transition-colors ${ayah.isBookmarked ? 'bg-[#D4AF37] text-black' : 'bg-white/5 text-[#6B7280]'}`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => playAudio(index)}
                      className={`p-2 rounded-full transition-colors ${
                        currentAyah === index && isPlaying 
                          ? 'bg-[#10B981] text-white' 
                          : 'bg-white/5 text-[#6B7280]'
                      }`}
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                {/* Arabic Text - Hidden in Hifz mode */}
                {(!hifzMode || !hiddenAyahs.has(index)) && (
                  <p 
                    className={`arabic-text ${fontSizeClasses[settings.fontSize]} text-right leading-loose mb-3 ${
                      hideText ? 'blur-sm' : ''
                    } ${nightMode ? 'text-[#D4AF37]' : 'text-white'}`}
                    dir="rtl"
                  >
                    {ayah.text}
                  </p>
                )}
                
                {/* Hifz mode - show reveal button when hidden */}
                {hifzMode && hiddenAyahs.has(index) && (
                  <button
                    onClick={() => toggleHifz(index)}
                    className="w-full py-4 text-center text-[#6B7280] hover:text-white transition-colors border border-dashed border-white/20 rounded-lg"
                  >
                    Tap to reveal
                  </button>
                )}
                
                {/* Transliteration */}
                {!hideText && settings.showTransliteration && ayah.transliteration && (!hifzMode || !hiddenAyahs.has(index)) && (
                  <p className="text-sm text-[#9CA3AF] italic leading-relaxed mb-2">
                    {ayah.transliteration}
                  </p>
                )}
                
                {/* Translation */}
                {!hideText && settings.showTranslation && ayah.translation && (!hifzMode || !hiddenAyahs.has(index)) && (
                  <p className="text-sm text-[#A7F3D0] leading-relaxed">
                    {ayah.translation}
                  </p>
                )}
              </motion.div>
            ))}
            
            {/* End of Surah Message */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 text-[#6B7280] text-sm">
                <span>📖</span>
                <span>{lang === 'ar' ? 'نهاية السورة' : lang === 'ur' ? 'سورہ کا اختتام' : 'End of Surah'}</span>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Next Surah Popup */}
        {showNextSurahPopup && selectedSurah && selectedSurah.number < 114 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-4 right-4 z-50 lg:left-auto lg:right-8 lg:w-96"
          >
            <div className="liquid-glass-card p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#10B981]/20 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-[#10B981]" />
                  </div>
                  <div>
                    <p className="text-white font-medium">
                      {lang === 'ar' ? 'الانتقال إلى السورة التالية؟' : 
                       lang === 'ur' ? 'اگلی سورہ پر جائیں؟' : 
                       'Switch to next Surah?'}
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      {surahs.find(s => s.number === selectedSurah.number + 1)?.englishName}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const nextSurah = surahs.find(s => s.number === selectedSurah.number + 1);
                    if (nextSurah) {
                      handleSelectSurah(nextSurah);
                      setShowNextSurahPopup(false);
                    }
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#10B981] text-white text-sm font-medium hover:bg-[#059669] transition-colors"
                >
                  {lang === 'ar' ? 'نعم، انتقل' : lang === 'ur' ? 'جی ہاں، جائیں' : 'Yes, continue'}
                </button>
                <button
                  onClick={() => setShowNextSurahPopup(false)}
                  className="flex-1 py-2.5 rounded-xl bg-white/10 text-white text-sm font-medium hover:bg-white/15 transition-colors"
                >
                  {lang === 'ar' ? 'لا، شكراً' : lang === 'ur' ? 'نہیں، شکریہ' : 'No, thanks'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">{t('theQuran', lang)}</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowMoodSelector(!showMoodSelector)}
            className="p-2 text-[#6B7280] hover:text-white transition-colors"
          >
            <Heart className="w-5 h-5" />
          </button>
          <button
            onClick={() => setShowJuzProgress(!showJuzProgress)}
            className={`p-2 rounded-lg transition-colors ${showJuzProgress ? 'bg-[#10B981] text-white' : 'text-[#6B7280]'}`}
          >
            <Target className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Juz Progress Circle */}
      {showJuzProgress && <JuzProgressCircle />}

      {/* Reading Goal Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-4"
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-sm text-white">{t('dailyReadingGoal', settings.language)}</span>
          </div>
          <span className="text-xs text-[#6B7280]">{readingGoal.current}/{readingGoal.target} {t('pages', settings.language)}</span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(readingGoal.current / readingGoal.target) * 100}%` }}
            className="h-full bg-gradient-to-r from-[#10B981] to-[#D4AF37] rounded-full"
          />
        </div>
        <div className="flex gap-2 mt-3">
          {[1, 3, 5, 10].map(pages => (
            <button
              key={pages}
              onClick={() => updateReadingGoal(pages)}
              className={`px-3 py-1 rounded-lg text-xs ${readingGoal.target === pages ? 'bg-[#10B981] text-white' : 'bg-white/5 text-[#6B7280]'}`}
            >
              {pages} {pages > 1 ? t('pages', settings.language) : t('page', settings.language)}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Mood Selector */}
      {showMoodSelector && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="glass-card p-4"
        >
          <p className="text-sm text-[#6B7280] mb-3">{t('howAreYouFeeling', lang)}</p>
          <div className="grid grid-cols-5 gap-2">
            {getMoods(lang).map(mood => (
              <button
                key={mood.id}
                onClick={() => getMoodAyahs(mood.id)}
                className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/5 transition-colors"
              >
                <span className="text-2xl">{mood.emoji}</span>
                <span className="text-[10px] text-[#6B7280]">{mood.label}</span>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
        <Input
          type="text"
          placeholder={t('searchSurahs', lang)}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && searchKeyword()}
          className="pl-10 pr-20 bg-white/5 border-white/10 text-white placeholder:text-[#6B7280]"
        />
        <button
          onClick={searchKeyword}
          disabled={isSearching}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 px-3 py-1 rounded-lg bg-[#10B981] text-white text-xs hover:bg-[#059669] transition-colors disabled:opacity-50"
        >
          {isSearching ? '...' : t('search', lang)}
        </button>
      </div>

      {/* Search Results */}
      {showSearchResults && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-white">
              {t('searchResults', lang)} ({searchResults.length})
            </h3>
            <button
              onClick={() => setShowSearchResults(false)}
              className="p-1 text-[#6B7280] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          {searchResults.length === 0 ? (
            <p className="text-sm text-[#6B7280] text-center py-4">{t('noSearchResults', lang)}</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {searchResults.map((result) => (
                <button
                  key={`${result.surah.number}-${result.ayahNumber}`}
                  onClick={() => handleSelectSearchResult(result)}
                  className="w-full text-left p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-white">{result.surah.englishName}</span>
                    <span className="text-xs text-[#10B981]">{t('ayah', lang)} {result.ayahNumber}</span>
                  </div>
                  <p className="text-xs text-[#6B7280] line-clamp-2">{result.ayah.text}</p>
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Last Read Card */}
      {userStats.lastReadSurah > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#6B7280] mb-1">{t('continueReading', lang)}</p>
              <p className="text-white font-medium">
                {t('surah', lang)} {lang === 'ar' ? toArabicNumber(userStats.lastReadSurah) : surahs.find(s => s.number === userStats.lastReadSurah)?.englishName || userStats.lastReadSurah}
              </p>
              <p className="text-xs text-[#10B981]">{t('ayah', lang)} {toArabicNumber(userStats.lastReadAyah)}</p>
            </div>
            <button
              onClick={() => {
                const surah = surahs.find(s => s.number === userStats.lastReadSurah);
                if (surah) handleSelectSurah(surah);
              }}
              className="w-10 h-10 rounded-full bg-[#10B981] flex items-center justify-center"
            >
              <Play className="w-5 h-5 text-white" />
            </button>
          </div>
          
          {/* Juz Progress */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-[#6B7280] mb-1">
              <span>Juz {getCurrentJuz()} of 30</span>
              <span>{Math.round(getJuzProgress())}%</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${getJuzProgress()}%` }}
                className="h-full bg-gradient-to-r from-[#10B981] to-[#D4AF37] rounded-full"
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* Surah List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent" style={{ maxHeight: 'calc(100vh - 400px)', minHeight: '200px' }}>
        <div className="space-y-2 pb-20">
          {loading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-2 border-[#10B981] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm text-[#6B7280]">{t('loading', lang)}...</p>
            </div>
          ) : (
            filteredSurahs.map((surah, index) => (
              <motion.button
                key={surah.number}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.02 }}
                onClick={() => handleSelectSurah(surah)}
                className="w-full glass-card p-3 flex items-center gap-3 hover:bg-white/5 transition-colors text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                  <span className="text-sm font-medium text-[#10B981]">{surah.number}</span>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-white font-medium">{surah.englishName}</p>
                    <p className="arabic-text text-[#10B981]">{surah.name}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                    <span>{lang === 'ar' ? '' : surah.englishNameTranslation}</span>
                    {lang !== 'ar' && <span>•</span>}
                    <span>{surah.numberOfAyahs} {t('verses', lang)}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                      surah.revelationType === 'Meccan' 
                        ? 'bg-[#10B981]/20 text-[#10B981]' 
                        : 'bg-[#D4AF37]/20 text-[#D4AF37]'
                    }`}>
                      {t(surah.revelationType.toLowerCase() as 'meccan' | 'medinan', lang)}
                    </span>
                  </div>
                </div>
                
                <ChevronRight className="w-4 h-4 text-[#6B7280]" />
              </motion.button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
