import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Moon, Sun, ChevronLeft, ChevronRight, Sparkles, Bookmark, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface SpecialSurahsProps {
  language: LanguageType;
}

interface SurahData {
  number: number;
  name: string;
  englishName: string;
  verses: number;
  revelationType: string;
  ayahs: {
    number: number;
    text: string;
    translation: string;
    transliteration: string;
  }[];
}

const surahInfo = {
  mulk: {
    number: 67,
    name: 'سورة الملك',
    englishName: 'Surah Al-Mulk',
    description: {
      en: 'The Sovereignty - Protects from the punishment of the grave',
      ar: 'المُلك - تحمي من عذاب القبر',
      ur: 'المُلك - قبر کے عذاب سے بچاتی ہے'
    },
    virtue: {
      en: 'Whoever reads Surah Al-Mulk every night, it will protect him from the torment of the grave.',
      ar: 'من قرأ سورة الملك كل ليلة حمتْه من عذاب القبر',
      ur: 'جو شخص ہر رات سورہ ملک پڑھتا ہے، یہ اسے قبر کے عذاب سے بچاتی ہے۔'
    }
  },
  kahf: {
    number: 18,
    name: 'سورة الكهف',
    englishName: 'Surah Al-Kahf',
    description: {
      en: 'The Cave - Illuminates from one Friday to the next',
      ar: 'الكهف - تضيء بين الجمعتين',
      ur: 'الکہف - ایک جمعہ سے دوسرے جمعہ تک روشنی دیتی ہے'
    },
    virtue: {
      en: 'Whoever reads Surah Al-Kahf on Friday, it will illuminate him from one Friday to the next.',
      ar: 'من قرأ سورة الكهف يوم الجمعة أضاء له من النور ما بين الجمعتين',
      ur: 'جو شخص جمعہ کے دن سورہ کہف پڑھتا ہے، اسے ایک جمعہ سے دوسرے جمعہ تک نور ملتا ہے۔'
    }
  }
};

export default function SpecialSurahs({ language }: SpecialSurahsProps) {
  const [activeSurah, setActiveSurah] = useState<'mulk' | 'kahf'>('mulk');
  const [surahData, setSurahData] = useState<SurahData | null>(null);
  const [currentAyah, setCurrentAyah] = useState(0);
  const [loading, setLoading] = useState(true);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(true);

  // Load bookmarks from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`noor-bookmarks-${activeSurah}`);
    if (saved) {
      setBookmarks(JSON.parse(saved));
    }
  }, [activeSurah]);

  // Fetch surah data
  useEffect(() => {
    const fetchSurah = async () => {
      setLoading(true);
      try {
        const surahNumber = surahInfo[activeSurah].number;
        
        // Fetch Arabic
        const arabicRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}`);
        const arabicData = await arabicRes.json();
        
        // Fetch translation
        const translationRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/en.sahih`);
        const translationData = await translationRes.json();
        
        // Fetch transliteration
        const transliterationRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/en.transliteration`);
        const transliterationData = await transliterationRes.json();
        
        if (arabicData.code === 200 && translationData.code === 200) {
          const combinedAyahs = arabicData.data.ayahs.map((ayah: any, index: number) => ({
            number: ayah.numberInSurah,
            text: ayah.text,
            translation: translationData.data.ayahs[index]?.text || '',
            transliteration: transliterationData.data?.ayahs[index]?.text || ''
          }));
          
          setSurahData({
            number: arabicData.data.number,
            name: arabicData.data.name,
            englishName: arabicData.data.englishName,
            verses: arabicData.data.numberOfAyahs,
            revelationType: arabicData.data.revelationType,
            ayahs: combinedAyahs
          });
          setCurrentAyah(0);
        }
      } catch (error) {
        console.error('Error fetching surah:', error);
        toast.error('Failed to load surah');
      } finally {
        setLoading(false);
      }
    };

    fetchSurah();
  }, [activeSurah]);

  const toggleBookmark = (ayahNumber: number) => {
    const newBookmarks = bookmarks.includes(ayahNumber)
      ? bookmarks.filter(b => b !== ayahNumber)
      : [...bookmarks, ayahNumber];
    
    setBookmarks(newBookmarks);
    localStorage.setItem(`noor-bookmarks-${activeSurah}`, JSON.stringify(newBookmarks));
    
    if (!bookmarks.includes(ayahNumber)) {
      toast.success(t('bookmarkAdded', language));
    }
  };

  const shareAyah = async (ayah: any) => {
    const text = `${ayah.text}\n\n${ayah.translation}\n\n${surahData?.englishName} (${surahData?.number}:${ayah.number})`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: surahData?.englishName || '',
          text: text
        });
      } catch {
        // User cancelled
      }
    } else {
      navigator.clipboard.writeText(text);
      toast.success(t('copiedToClipboard', language));
    }
  };

  const goToNextAyah = () => {
    if (surahData && currentAyah < surahData.ayahs.length - 1) {
      setCurrentAyah(prev => prev + 1);
    }
  };

  const goToPrevAyah = () => {
    if (currentAyah > 0) {
      setCurrentAyah(prev => prev - 1);
    }
  };

  const info = surahInfo[activeSurah];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#B8941F] flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-black" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{t('specialSurahs', language)}</h2>
          <p className="text-xs text-[#6B7280]">{t('blessedSurahs', language)}</p>
        </div>
      </div>

      {/* Surah Selector */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setActiveSurah('mulk')}
          className={`glass-card p-3 text-center transition-all ${
            activeSurah === 'mulk' ? 'border-[#D4AF37] bg-[#D4AF37]/10' : ''
          }`}
        >
          <Moon className="w-5 h-5 mx-auto mb-1 text-[#60A5FA]" />
          <p className="text-sm font-medium text-white">{language === 'ar' ? 'سورة الملك' : 'Al-Mulk'}</p>
          <p className="text-[10px] text-[#6B7280]">{t('nightReading', language)}</p>
        </button>
        <button
          onClick={() => setActiveSurah('kahf')}
          className={`glass-card p-3 text-center transition-all ${
            activeSurah === 'kahf' ? 'border-[#D4AF37] bg-[#D4AF37]/10' : ''
          }`}
        >
          <Sun className="w-5 h-5 mx-auto mb-1 text-[#F59E0B]" />
          <p className="text-sm font-medium text-white">{language === 'ar' ? 'سورة الكهف' : 'Al-Kahf'}</p>
          <p className="text-[10px] text-[#6B7280]">{t('fridayReading', language)}</p>
        </button>
      </div>

      {/* Surah Info Card */}
      <motion.div
        key={activeSurah}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-4 border-[#D4AF37]/30"
      >
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-[#D4AF37]" />
          <span className="text-xs text-[#D4AF37]">{t('virtue', language)}</span>
        </div>
        <p className="text-sm text-white italic">{info.virtue[language] || info.virtue.en}</p>
        <p className="text-xs text-[#6B7280] mt-2">{info.description[language] || info.description.en}</p>
      </motion.div>

      {/* Display Options */}
      <div className="flex gap-2">
        <button
          onClick={() => setShowTranslation(!showTranslation)}
          className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
            showTranslation ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-white/5 text-[#6B7280]'
          }`}
        >
          {t('translation', language)}
        </button>
        <button
          onClick={() => setShowTransliteration(!showTransliteration)}
          className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
            showTransliteration ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-white/5 text-[#6B7280]'
          }`}
        >
          {t('transliteration', language)}
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="glass-card p-8 text-center">
          <div className="w-8 h-8 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#6B7280] mt-3">{t('loading', language)}...</p>
        </div>
      )}

      {/* Ayah Display */}
      {!loading && surahData && (
        <motion.div
          key={currentAyah}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-4"
        >
          {/* Surah Header */}
          <div className="text-center mb-4 pb-4 border-b border-white/10">
            <h3 className="text-lg font-bold text-white">{surahData.name}</h3>
            <p className="text-sm text-[#D4AF37]">{surahData.englishName}</p>
            <p className="text-xs text-[#6B7280] mt-1">
              {surahData.verses} {t('verses', language)} • {surahData.revelationType}
            </p>
          </div>

          {/* Current Ayah */}
          <div className="space-y-4">
            <div className="text-right">
              <p className="arabic-text text-2xl text-white leading-loose" dir="rtl">
                {surahData.ayahs[currentAyah].text}
              </p>
              <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] text-xs">
                {currentAyah + 1}
              </span>
            </div>

            {showTransliteration && surahData.ayahs[currentAyah].transliteration && (
              <p className="text-sm text-[#A7F3D0] italic">
                {surahData.ayahs[currentAyah].transliteration}
              </p>
            )}

            {showTranslation && (
              <p className="text-sm text-[#6B7280]">
                {surahData.ayahs[currentAyah].translation}
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-center gap-3 pt-3 border-t border-white/10">
              <button
                onClick={() => toggleBookmark(surahData.ayahs[currentAyah].number)}
                className={`p-2 rounded-lg transition-colors ${
                  bookmarks.includes(surahData.ayahs[currentAyah].number)
                    ? 'bg-[#D4AF37]/20 text-[#D4AF37]'
                    : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
                }`}
              >
                <Bookmark className="w-4 h-4" />
              </button>
              <button
                onClick={() => shareAyah(surahData.ayahs[currentAyah])}
                className="p-2 rounded-lg bg-white/5 text-[#6B7280] hover:bg-white/10 transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
            <button
              onClick={goToPrevAyah}
              disabled={currentAyah === 0}
              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-white/5 text-white disabled:opacity-30 hover:bg-white/10 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs">{t('previous', language)}</span>
            </button>
            
            <span className="text-xs text-[#6B7280]">
              {currentAyah + 1} / {surahData.ayahs.length}
            </span>
            
            <button
              onClick={goToNextAyah}
              disabled={currentAyah === surahData.ayahs.length - 1}
              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-white/5 text-white disabled:opacity-30 hover:bg-white/10 transition-colors"
            >
              <span className="text-xs">{t('next', language)}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Progress Indicator */}
      {!loading && surahData && (
        <div className="glass-card p-3">
          <div className="flex justify-between text-xs text-[#6B7280] mb-2">
            <span>{t('progress', language)}</span>
            <span>{Math.round(((currentAyah + 1) / surahData.ayahs.length) * 100)}%</span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${((currentAyah + 1) / surahData.ayahs.length) * 100}%` }}
              className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F59E0B] rounded-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}
