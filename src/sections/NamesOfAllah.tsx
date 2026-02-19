import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { AppSettings, UserStats, LanguageType } from '@/types';
import { namesOfAllah } from '@/data/namesOfAllah';
import { t, getThemeColors, toArabicNumber } from '@/lib/utils';

interface NamesOfAllahProps {
  settings: AppSettings;
  setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
  userStats: UserStats;
  setUserStats: (stats: UserStats | ((prev: UserStats) => UserStats)) => void;
  language: LanguageType;
}

export default function NamesOfAllah({
  settings,
  userStats,
  setUserStats,
  language
}: NamesOfAllahProps) {
  const [selectedName, setSelectedName] = useState<typeof namesOfAllah[0] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const namesPerPage = 12;
  const viewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nameStartTimeRef = useRef<number | null>(null);

  const themeColors = getThemeColors(settings.theme);

  // Filter names based on search
  const filteredNames = namesOfAllah.filter(name => 
    name.transliteration.toLowerCase().includes(searchQuery.toLowerCase()) ||
    name.meaning.toLowerCase().includes(searchQuery.toLowerCase()) ||
    name.arabic.includes(searchQuery)
  );

  // Pagination
  const totalPages = Math.ceil(filteredNames.length / namesPerPage);
  const paginatedNames = filteredNames.slice(
    currentPage * namesPerPage,
    (currentPage + 1) * namesPerPage
  );

  // Get unique names viewed count
  const namesViewedCount = userStats.namesViewed?.length || 0;

  const handlePrevious = () => {
    setCurrentPage(prev => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentPage(prev => Math.min(totalPages - 1, prev + 1));
  };

  // Track when user opens a name
  const handleNameClick = (name: typeof namesOfAllah[0]) => {
    setSelectedName(name);
    nameStartTimeRef.current = Date.now();
    
    // Start 2-second timer to mark as viewed
    viewTimerRef.current = setTimeout(() => {
      if (!userStats.namesViewed?.includes(name.id)) {
        setUserStats(prev => ({
          ...prev,
          namesViewed: [...(prev.namesViewed || []), name.id]
        }));
      }
    }, 2000);
  };

  // Clear timer when closing name detail
  const handleBack = () => {
    if (viewTimerRef.current) {
      clearTimeout(viewTimerRef.current);
      viewTimerRef.current = null;
    }
    nameStartTimeRef.current = null;
    setSelectedName(null);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (viewTimerRef.current) {
        clearTimeout(viewTimerRef.current);
      }
    };
  }, []);

  if (selectedName) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="space-y-4"
      >
        {/* Back Button */}
        <button
          onClick={handleBack}
          className="flex items-center gap-2 text-[#6B7280] hover:text-white transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm">{t('back', language)}</span>
        </button>

        {/* Name Detail Card */}
        <div 
          className="glass-card p-6 text-center"
          style={{ borderColor: `${themeColors.primary}30` }}
        >
          <div 
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: `${themeColors.primary}20` }}
          >
            <span className="text-2xl font-bold" style={{ color: themeColors.primary }}>
              {toArabicNumber(selectedName.id)}
            </span>
          </div>

          <p className="arabic-text text-4xl mb-4" style={{ color: themeColors.primary }}>
            {selectedName.arabic}
          </p>

          <p className="text-xl font-medium text-white mb-2">
            {selectedName.transliteration}
          </p>

          <p className="text-lg mb-6" style={{ color: themeColors.accent }}>
            {selectedName.meaning}
          </p>

          <div className="text-left space-y-4">
            <div>
              <h4 className="text-sm font-medium text-white mb-2">{t('explanation', language)}</h4>
              <p className="text-sm text-[#A7F3D0] leading-relaxed">
                {selectedName.explanation}
              </p>
            </div>

            {selectedName.reference && (
              <div>
                <h4 className="text-sm font-medium text-white mb-2">{t('reference', language)}</h4>
                <p className="text-sm text-[#D4AF37]">{selectedName.reference}</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div 
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${themeColors.primary}20` }}
        >
          <Heart className="w-5 h-5" style={{ color: themeColors.primary }} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">{t('names99', language)}</h1>
          <p className="text-xs text-[#6B7280]">{t('tapToLearn', language)}</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
        <Input
          type="text"
          placeholder={language === 'ar' ? 'البحث في الأسماء...' : language === 'ur' ? 'ناموں میں تلاش...' : 'Search names...'}
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(0);
          }}
          className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-[#6B7280]"
        />
      </div>

      {/* Progress - Shows names viewed, not pages */}
      <div className="glass-card p-3">
        <div className="flex justify-between text-xs text-[#6B7280] mb-2">
          <span>{t('progress', language)}</span>
          <span>{namesViewedCount} / 99</span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(namesViewedCount / 99) * 100}%` }}
            className="h-full rounded-full"
            style={{ backgroundColor: themeColors.primary }}
          />
        </div>
        <p className="text-[10px] text-[#6B7280] mt-1">
          {language === 'ar' ? 'انقر على اسم وانتظر 2 ثانية لحفظه' : 
           language === 'ur' ? 'نام پر کلک کریں اور 2 سیکنڈ انتظار کریں' : 
           'Tap a name and wait 2 seconds to save it'}
        </p>
      </div>

      {/* Names Grid */}
      <div className="grid grid-cols-3 gap-3">
        <AnimatePresence mode="popLayout">
          {paginatedNames.map((name, index) => {
            const isViewed = userStats.namesViewed?.includes(name.id);
            return (
              <motion.button
                key={name.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.03 }}
                onClick={() => handleNameClick(name)}
                className={`glass-card p-3 flex flex-col items-center gap-2 hover:bg-white/5 transition-all ${
                  isViewed ? 'border border-[#10B981]/50' : ''
                }`}
                style={{ borderColor: isViewed ? '#10B98150' : 'transparent' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="text-[10px] text-[#6B7280]">{name.id}</span>
                <p className="arabic-text text-lg" style={{ color: themeColors.primary }}>
                  {name.arabic}
                </p>
                <p className="text-[10px] text-white text-center truncate w-full">
                  {name.transliteration}
                </p>
                {isViewed && (
                  <span className="text-[8px] text-[#10B981]">✓</span>
                )}
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between glass-card p-3">
          <button
            onClick={handlePrevious}
            disabled={currentPage === 0}
            className="p-2 rounded-lg bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>
          
          <span className="text-sm text-white">
            {language === 'ar' ? `صفحة ${toArabicNumber(currentPage + 1)} من ${toArabicNumber(totalPages)}` : 
             language === 'ur' ? `صفحہ ${currentPage + 1} از ${totalPages}` : 
             `Page ${currentPage + 1} of ${totalPages}`}
          </span>
          
          <button
            onClick={handleNext}
            disabled={currentPage >= totalPages - 1}
            className="p-2 rounded-lg bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>
        </div>
      )}
    </div>
  );
}
