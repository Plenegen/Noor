import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Volume2, Info, ChevronLeft, Play, Pause } from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface TajweedHelperProps {
  language: LanguageType;
}

interface TajweedRule {
  id: string;
  name: {
    en: string;
    ar: string;
    ur: string;
  };
  letter: string;
  color: string;
  description: {
    en: string;
    ar: string;
    ur: string;
  };
  examples: string[];
  audioUrl?: string;
}

const tajweedRules: TajweedRule[] = [
  {
    id: 'noon-sakinah',
    name: {
      en: 'Noon Sakinah & Tanween',
      ar: 'النون الساكنة والتنوين',
      ur: 'نون ساکنہ اور تنوین'
    },
    letter: 'نْ',
    color: '#EF4444',
    description: {
      en: 'When Noon sakinah or Tanween is followed by specific letters, it has specific rules: Izhar, Idgham, Iqlab, or Ikhfa.',
      ar: 'عندما تأتي النون الساكنة أو التنوين بعد حروف معينة، لها قواعد محددة: الإظهار، الإدغام، الإقلاب، أو الإخفاء.',
      ur: 'جب نون ساکنہ یا تنوین کے بعد مخصوص حروف آئیں، تو اس کے مخصوص اصول ہیں: اظہار، ادغام، اقلاب، یا اخفاء۔'
    },
    examples: ['مِنْ شَرِّ', 'سَمِيعًا بَصِيرًا', 'عَلِيمٌ حَكِيمٌ']
  },
  {
    id: 'meem-sakinah',
    name: {
      en: 'Meem Sakinah',
      ar: 'الميم الساكنة',
      ur: 'میم ساکنہ'
    },
    letter: 'مْ',
    color: '#3B82F6',
    description: {
      en: 'When Meem sakinah is followed by Meem or Baa, it has rules of Idgham Shafawi or Ikhfa Shafawi.',
      ar: 'عندما تأتي الميم الساكنة بعد ميم أو باء، لها قواعد الإدغام الشفوي أو الإخفاء الشفوي.',
      ur: 'جب میم ساکنہ کے بعد میم یا باء آئے، تو اس کے ادغام شفوی یا اخفاء شفوی کے اصول ہیں۔'
    },
    examples: ['لَكُم مَّا', 'تَرْمِيهِم بِحِجَارَةٍ']
  },
  {
    id: 'qalqalah',
    name: {
      en: 'Qalqalah',
      ar: 'القلقلة',
      ur: 'قلقلہ'
    },
    letter: 'ق ط ب ج د',
    color: '#10B981',
    description: {
      en: 'Echoing sound produced when Qalqalah letters have sukoon. Letters: Qaf, Ta, Ba, Jim, Dal.',
      ar: 'صوت صدى يُنتج عندما تحمل حروف القلقلة السكون. الحروف: قاف، طاء، باء، جيم، دال.',
      ur: 'گونج کی آواز جو قلقلہ کے حروف پر سكون ہونے پر پیدا ہوتی ہے۔ حروف: قاف، طاء، باء، جیم، دال۔'
    },
    examples: ['اقْلَعْ', 'مِصْطَكَانِ', 'يَجْعَلْ']
  },
  {
    id: 'ghunnah',
    name: {
      en: 'Ghunnah (Nasalization)',
      ar: 'الغنة',
      ur: 'غنہ'
    },
    letter: 'ن م',
    color: '#8B5CF6',
    description: {
      en: 'Nasal sound produced from the nose when pronouncing Noon and Meem with shaddah or in Idgham.',
      ar: 'صوت أنفي يخرج من الأنف عند نطق النون والميم المشددتين أو في الإدغام.',
      ur: 'ناک سے نکلنے والی آواز جب نون اور میم کو شدہ یا ادغام میں پڑھا جائے۔'
    },
    examples: ['إِنَّ', 'الرَّحْمَٰن', 'مُحَمَّد']
  },
  {
    id: 'madd',
    name: {
      en: 'Madd (Prolongation)',
      ar: 'المد',
      ur: 'مد'
    },
    letter: 'ا و ي',
    color: '#F59E0B',
    description: {
      en: 'Prolongation of vowel sounds. Madd Asli (natural) is 2 counts, Madd Far\'ee (secondary) can be 4-6 counts.',
      ar: 'إطالة الأصوات المتحركة. المد الأصلي (الطبيعي) حركتان، والمد الفرعي (الثانوي) 4-6 حركات.',
      ur: 'حرکتوں کو لمبا کرنا۔ مد اصلی (قدرتی) 2 حرکات، مد فرعی (ثانوی) 4-6 حرکات۔'
    },
    examples: ['قَالَ', 'يَقُولُ', 'فِي']
  },
  {
    id: 'idgham',
    name: {
      en: 'Idgham (Merging)',
      ar: 'الإدغام',
      ur: 'ادغام'
    },
    letter: 'يرملون',
    color: '#EC4899',
    description: {
      en: 'Merging Noon sakinah or Tanween into the following letter. Letters: Ya, Ra, Meem, Lam, Waw, Noon.',
      ar: 'إدخال النون الساكنة أو التنوين في الحرف الذي يليها. الحروف: ياء، راء، ميم، لام، واو، نون.',
      ur: 'نون ساکنہ یا تنوین کو اگلے حرف میں ملانا۔ حروف: یاء، راء، میم، لام، واو، نون۔'
    },
    examples: ['مِنْ يَّعْمَلْ', 'كَانَتْ لَّهُمْ']
  },
  {
    id: 'ikhfa',
    name: {
      en: 'Ikhfa (Hiding)',
      ar: 'الإخفاء',
      ur: 'اخفاء'
    },
    letter: 'ص ذ ث ك ج ش ق س د ط ز ف ت ض ظ',
    color: '#06B6D4',
    description: {
      en: 'Hiding Noon sakinah or Tanween when followed by any of the 15 Ikhfa letters, with nasal sound.',
      ar: 'إخفاء النون الساكنة أو التنوين عندما يأتي بعدها أي من حروف الإخفاء الخمسة عشر، مع صوت أنفي.',
      ur: 'نون ساکنہ یا تنوین کو پوشیدہ کرنا جب اس کے بعد 15 اخفاء کے حروف میں سے کوئی آئے، غنہ کے ساتھ۔'
    },
    examples: ['مِنْ قَبْلُ', 'بَأْسٌ شَدِيدٌ']
  },
  {
    id: 'izhar',
    name: {
      en: 'Izhar (Clear Pronunciation)',
      ar: 'الإظهار',
      ur: 'اظہار'
    },
    letter: 'ء ه ع ح غ خ',
    color: '#84CC16',
    description: {
      en: 'Clear pronunciation of Noon sakinah or Tanween without nasal sound when followed by throat letters.',
      ar: 'نطق واضح للنون الساكنة أو التنوين بدون صوت أنفي عندما يأتي بعدها حروف الحلق.',
      ur: 'نون ساکنہ یا تنوین کا واضح تلفظ بغیر غنہ کے، جب اس کے بعد حلق کے حروف آئیں۔'
    },
    examples: ['مِنْ أَمْرٍ', 'عَلِيمٌ خَبِيرٌ']
  }
];

export default function TajweedHelper({ language }: TajweedHelperProps) {
  const [selectedRule, setSelectedRule] = useState<TajweedRule | null>(null);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);

  const playAudio = (ruleId: string) => {
    // Simulate audio playback
    setPlayingAudio(ruleId);
    toast.success(t('playingAudio', language));
    setTimeout(() => setPlayingAudio(null), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{t('tajweedHelper', language)}</h2>
          <p className="text-xs text-[#6B7280]">{t('properRecitation', language)}</p>
        </div>
      </div>

      {/* Introduction */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-2 mb-2">
          <Info className="w-4 h-4 text-[#10B981]" />
          <span className="text-xs text-[#10B981]">{t('whatIsTajweed', language)}</span>
        </div>
        <p className="text-sm text-white">
          {language === 'ar' 
            ? 'علم التجويد هو مجموعة القواعد التي تحكم طريقة نطق كلمات القرآن الكريم بشكل صحيح.'
            : language === 'ur'
            ? 'تجوید علم وہ اصول ہیں جو قرآن کریم کے الفاظ کو صحیح طریقے سے پڑھنے کی governing کرتے ہیں۔'
            : 'Tajweed is the set of rules governing the correct pronunciation of Quranic words.'}
        </p>
      </div>

      {/* Rules Grid */}
      <AnimatePresence mode="wait">
        {!selectedRule ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-2 gap-2"
          >
            {tajweedRules.map((rule) => (
              <motion.button
                key={rule.id}
                onClick={() => setSelectedRule(rule)}
                whileTap={{ scale: 0.98 }}
                className="glass-card p-3 text-left hover:bg-white/5 transition-colors"
                style={{ borderLeft: `3px solid ${rule.color}` }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span 
                    className="text-2xl font-bold arabic-text"
                    style={{ color: rule.color }}
                  >
                    {rule.letter}
                  </span>
                  <Volume2 
                    className="w-4 h-4 text-[#6B7280]"
                    onClick={(e) => {
                      e.stopPropagation();
                      playAudio(rule.id);
                    }}
                  />
                </div>
                <p className="text-sm font-medium text-white">
                  {rule.name[language] || rule.name.en}
                </p>
                <p className="text-[10px] text-[#6B7280] mt-1">
                  {rule.examples.length} {t('examples', language)}
                </p>
              </motion.button>
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            {/* Rule Detail Header */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedRule(null)}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-white" />
              </button>
              <div 
                className="px-3 py-1.5 rounded-lg"
                style={{ backgroundColor: `${selectedRule.color}20` }}
              >
                <span className="text-lg font-bold arabic-text" style={{ color: selectedRule.color }}>
                  {selectedRule.letter}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                {selectedRule.name[language] || selectedRule.name.en}
              </h3>
            </div>

            {/* Description */}
            <div className="glass-card p-4">
              <p className="text-sm text-white leading-relaxed">
                {selectedRule.description[language] || selectedRule.description.en}
              </p>
            </div>

            {/* Examples */}
            <div className="glass-card p-4">
              <h4 className="text-sm font-medium text-white mb-3">{t('examples', language)}</h4>
              <div className="space-y-2">
                {selectedRule.examples.map((example, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-3 rounded-lg bg-white/5 flex items-center justify-between"
                  >
                    <p className="arabic-text text-lg text-right text-white" dir="rtl">
                      {example}
                    </p>
                    <button
                      onClick={() => playAudio(`${selectedRule.id}-${index}`)}
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    >
                      {playingAudio === `${selectedRule.id}-${index}` ? (
                        <Pause className="w-4 h-4 text-[#10B981]" />
                      ) : (
                        <Play className="w-4 h-4 text-[#10B981]" />
                      )}
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Practice Tip */}
            <div className="glass-card p-4 border-[#10B981]/30">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-[#10B981]" />
                <span className="text-xs text-[#10B981]">{t('practiceTip', language)}</span>
              </div>
              <p className="text-sm text-white">
                {language === 'ar'
                  ? 'استمع إلى القارئ المحترف وكرر بعده حتى تتقن القاعدة.'
                  : language === 'ur'
                  ? 'پیشہ ور قاری کو سنیں اور ان کے پیچھے دہرائیں جب تک کہ آپ اصول پر عبور حاصل نہ کر لیں۔'
                  : 'Listen to a professional reciter and repeat after them until you master the rule.'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
