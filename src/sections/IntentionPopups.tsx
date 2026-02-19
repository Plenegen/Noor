import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Sparkles, CheckCircle, X, Heart, BookOpen, Moon, Sun, Star } from 'lucide-react';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface IntentionPopupsProps {
  language: LanguageType;
}

interface Intention {
  id: string;
  category: 'prayer' | 'quran' | 'fasting' | 'dhikr' | 'charity' | 'general';
  text: {
    en: string;
    ar: string;
    ur: string;
  };
  arabic: string;
  transliteration: string;
  virtue: {
    en: string;
    ar: string;
    ur: string;
  };
}

const intentions: Intention[] = [
  {
    id: 'prayer-fard',
    category: 'prayer',
    text: {
      en: 'I intend to pray the obligatory prayer',
      ar: 'أنوي صلاة الفرض',
      ur: 'میں فرض نماز پڑھنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ صَلَاةَ الْفَرْضِ',
    transliteration: 'Nawaytu salatal fardi',
    virtue: {
      en: 'Actions are judged by intentions.',
      ar: 'إنما الأعمال بالنيات.',
      ur: 'اعمال نیتوں کے ساتھ ہیں۔'
    }
  },
  {
    id: 'prayer-sunnah',
    category: 'prayer',
    text: {
      en: 'I intend to pray the Sunnah prayer',
      ar: 'أنوي صلاة السنة',
      ur: 'میں سنت نماز پڑھنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ صَلَاةَ السُّنَّةِ',
    transliteration: 'Nawaytu salatas sunnati',
    virtue: {
      en: 'Whoever prays 12 rak\'ahs of Sunnah daily, Allah will build a house in Paradise.',
      ar: 'من صلى ثنتي عشرة ركعة في اليوم بنى الله له بيتاً في الجنة.',
      ur: 'جو شخص روزانہ 12 رکعت سنت پڑھتا ہے، اللہ اس کے لیے جنت میں گھر بناتا ہے۔'
    }
  },
  {
    id: 'prayer-witr',
    category: 'prayer',
    text: {
      en: 'I intend to pray the Witr prayer',
      ar: 'أنوي صلاة الوتر',
      ur: 'میں وتر نماز پڑھنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ صَلَاةَ الْوِتْرِ',
    transliteration: 'Nawaytu salatal witr',
    virtue: {
      en: 'Allah is Witr (One) and loves the Witr prayer.',
      ar: 'إن الله وتر يحب الوتر.',
      ur: 'اللہ وتر ہے اور وتر پسند کرتا ہے۔'
    }
  },
  {
    id: 'quran-reading',
    category: 'quran',
    text: {
      en: 'I intend to read the Quran for the sake of Allah',
      ar: 'أنوي قراءة القرآن لله تعالى',
      ur: 'میں اللہ کی خاطر قرآن پڑھنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ قِرَاءَةَ الْقُرْآنِ لِلَّهِ تَعَالَى',
    transliteration: 'Nawaytu qira\'atal qurani lillahi ta\'ala',
    virtue: {
      en: 'Whoever reads one letter of the Quran gets 10 good deeds.',
      ar: 'من قرأ حرفاً من القرآن فله به عشر حسنات.',
      ur: 'جو شخص قرآن کا ایک حرف پڑھتا ہے اسے اس پر 10 نیکیاں ملتی ہیں۔'
    }
  },
  {
    id: 'quran-memorization',
    category: 'quran',
    text: {
      en: 'I intend to memorize the Quran',
      ar: 'أنوي حفظ القرآن',
      ur: 'میں قرآن حفظ کرنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ حِفْظَ الْقُرْآنِ',
    transliteration: 'Nawaytu hifzal qurani',
    virtue: {
      en: 'The best of you are those who learn the Quran and teach it.',
      ar: 'خيركم من تعلم القرآن وعلمه.',
      ur: 'تم میں سے بہترین وہ ہے جو قرآن سیکھے اور سکھائے۔'
    }
  },
  {
    id: 'fasting-ramadan',
    category: 'fasting',
    text: {
      en: 'I intend to fast tomorrow for the month of Ramadan',
      ar: 'أنوي صيام غدٍ من شهر رمضان',
      ur: 'میں رمضان کے مہینے کے لیے کل روزہ رکھنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ صِيَامَ غَدٍ مِنْ شَهْرِ رَمَضَانَ',
    transliteration: 'Nawaytu siyama ghadin min shahri ramadana',
    virtue: {
      en: 'Whoever fasts Ramadan with faith and seeking reward, his past sins are forgiven.',
      ar: 'من صام رمضان إيماناً واحتساباً غُفر له ما تقدم من ذنبه.',
      ur: 'جو شخص ایمان اور ثواب کی نیت سے رمضان کے روزے رکھتا ہے، اس کے پچھلے گناہ معاف ہو جاتے ہیں۔'
    }
  },
  {
    id: 'fasting-sunnah',
    category: 'fasting',
    text: {
      en: 'I intend to fast a Sunnah fast',
      ar: 'أنوي صيام السنة',
      ur: 'میں سنت روزہ رکھنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ صِيَامَ السُّنَّةِ',
    transliteration: 'Nawaytu siyamas sunnati',
    virtue: {
      en: 'Fasting is a shield and has two moments of joy.',
      ar: 'الصيام جُنَّة وله حظتان من الفرح.',
      ur: 'روزہ ڈھال ہے اور اس کی دو خوشیوں کے لمحے ہیں۔'
    }
  },
  {
    id: 'dhikr-morning',
    category: 'dhikr',
    text: {
      en: 'I intend to remember Allah in the morning',
      ar: 'أنوي ذكر الله في الصباح',
      ur: 'میں صبح میں اللہ کا ذکر کرنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ ذِكْرَ اللَّهِ فِي الصَّبَاحِ',
    transliteration: 'Nawaytu dhikrallahi fis sabah',
    virtue: {
      en: 'Whoever says SubhanAllah 100 times in the morning gets 100 rewards.',
      ar: 'من قال سبحان الله مئة مرة في الصباح كتب له مئة حسنة.',
      ur: 'جو شخص صبح میں 100 بار سبحان اللہ کہتا ہے، اس کے لیے 100 نیکیاں لکھی جاتی ہیں۔'
    }
  },
  {
    id: 'dhikr-evening',
    category: 'dhikr',
    text: {
      en: 'I intend to remember Allah in the evening',
      ar: 'أنوي ذكر الله في المساء',
      ur: 'میں شام میں اللہ کا ذکر کرنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ ذِكْرَ اللَّهِ فِي الْمَسَاءِ',
    transliteration: 'Nawaytu dhikrallahi fil masa',
    virtue: {
      en: 'The example of one who remembers Allah vs one who does not is like the living vs the dead.',
      ar: 'مثل الذي يذكر ربه والذي لا يذكره مثل الحي والميت.',
      ur: 'جس شخص کو اللہ یاد کرتا ہے اور جس کو نہیں، ان کی مثال زندہ اور مردہ کی طرح ہے۔'
    }
  },
  {
    id: 'charity-money',
    category: 'charity',
    text: {
      en: 'I intend to give charity for the sake of Allah',
      ar: 'أنوي التصدق لله تعالى',
      ur: 'میں اللہ کی خاطر صدقہ کرنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ التَّصَدُّقَ لِلَّهِ تَعَالَى',
    transliteration: 'Nawaytu tasadduqa lillahi ta\'ala',
    virtue: {
      en: 'Charity extinguishes sins like water extinguishes fire.',
      ar: 'الصدقة تطفئ الخطيئة كما تطفئ الماء النار.',
      ur: 'صدقہ گناہوں کو اس طرح بجھاتی ہے جیسے پانی آگ بجھاتا ہے۔'
    }
  },
  {
    id: 'charity-action',
    category: 'charity',
    text: {
      en: 'I intend to do a good deed for the sake of Allah',
      ar: 'أنوي فعل الخير لله تعالى',
      ur: 'میں اللہ کی خاطر نیکی کرنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ فِعْلَ الْخَيْرِ لِلَّهِ تَعَالَى',
    transliteration: 'Nawaytu fi\'lal khayri lillahi ta\'ala',
    virtue: {
      en: 'Every good deed is charity.',
      ar: 'كل معروف صدقة.',
      ur: 'ہر نیکی صدقہ ہے۔'
    }
  },
  {
    id: 'general-good',
    category: 'general',
    text: {
      en: 'I intend to do good and avoid evil',
      ar: 'أنوي فعل الخير واجتناب الشر',
      ur: 'میں نیکی کرنے اور برائی سے بچنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ فِعْلَ الْخَيْرِ وَاجْتِنَابَ الشَّرِّ',
    transliteration: 'Nawaytu fi\'lal khayri wajtinabash sharr',
    virtue: {
      en: 'Whoever intends to do good, Allah makes it easy for him.',
      ar: 'من نوى أن يفعل خيراً يسَّره الله له.',
      ur: 'جو شخص نیکی کرنے کا ارادہ کرتا ہے، اللہ اس کے لیے آسان کر دیتا ہے۔'
    }
  },
  {
    id: 'general-worship',
    category: 'general',
    text: {
      en: 'I intend to worship Allah sincerely',
      ar: 'أنوي عبادة الله مخلصاً',
      ur: 'میں مخلصانہ اللہ کی عبادت کرنے کا ارادہ کرتا ہوں'
    },
    arabic: 'نَوَيْتُ عِبَادَةَ اللَّهِ مُخْلِصاً',
    transliteration: 'Nawaytu \'ibadatallahi mukhlisan',
    virtue: {
      en: 'Sincerity is the foundation of all good deeds.',
      ar: 'الإخلاص أساس جميع الأعمال الصالحة.',
      ur: 'اخلاص تمام نیک اعمال کی بنیاد ہے۔'
    }
  }
];

const categoryIcons = {
  prayer: Sun,
  quran: BookOpen,
  fasting: Moon,
  dhikr: Sparkles,
  charity: Heart,
  general: Star
};

const categoryColors = {
  prayer: '#F59E0B',
  quran: '#10B981',
  fasting: '#8B5CF6',
  dhikr: '#D4AF37',
  charity: '#EF4444',
  general: '#3B82F6'
};

export default function IntentionPopups({ language }: IntentionPopupsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedIntention, setSelectedIntention] = useState<Intention | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const [usedIntentions, setUsedIntentions] = useState<string[]>([]);

  // Load used intentions
  useEffect(() => {
    const saved = localStorage.getItem('noor-intentions');
    if (saved) {
      setUsedIntentions(JSON.parse(saved));
    }
  }, []);

  // Save used intentions
  useEffect(() => {
    localStorage.setItem('noor-intentions', JSON.stringify(usedIntentions));
  }, [usedIntentions]);

  const categories = [
    { id: 'prayer', label: { en: 'Prayer', ar: 'الصلاة', ur: 'نماز' } },
    { id: 'quran', label: { en: 'Quran', ar: 'القرآن', ur: 'قرآن' } },
    { id: 'fasting', label: { en: 'Fasting', ar: 'الصيام', ur: 'روزہ' } },
    { id: 'dhikr', label: { en: 'Dhikr', ar: 'الذكر', ur: 'ذکر' } },
    { id: 'charity', label: { en: 'Charity', ar: 'الصدقة', ur: 'صدقہ' } },
    { id: 'general', label: { en: 'General', ar: 'عام', ur: 'عام' } }
  ];

  const selectIntention = (intention: Intention) => {
    setSelectedIntention(intention);
    setShowPopup(true);
    
    if (!usedIntentions.includes(intention.id)) {
      setUsedIntentions(prev => [...prev, intention.id]);
    }
  };

  const closePopup = () => {
    setShowPopup(false);
    setTimeout(() => setSelectedIntention(null), 300);
  };

  const filteredIntentions = selectedCategory
    ? intentions.filter(i => i.category === selectedCategory)
    : intentions;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#B8941F] flex items-center justify-center">
          <Target className="w-5 h-5 text-black" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{t('intentionPopups', language)}</h2>
          <p className="text-xs text-[#6B7280]">{t('setYourIntention', language)}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[#6B7280]">{t('intentionsMade', language)}</span>
          <span className="text-2xl font-bold text-[#D4AF37]">{usedIntentions.length}</span>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
            selectedCategory === null ? 'bg-[#D4AF37] text-black' : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
          }`}
        >
          {t('all', language)}
        </button>
        {categories.map(cat => {
          const Icon = categoryIcons[cat.id as keyof typeof categoryIcons];
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 transition-colors"
              style={{
                backgroundColor: selectedCategory === cat.id ? categoryColors[cat.id as keyof typeof categoryColors] : 'rgba(255,255,255,0.05)',
                color: selectedCategory === cat.id ? '#000' : '#6B7280'
              }}
            >
              <Icon className="w-3 h-3" />
              {cat.label[language] || cat.label.en}
            </button>
          );
        })}
      </div>

      {/* Intentions Grid */}
      <div className="grid grid-cols-1 gap-2">
        {filteredIntentions.map((intention, index) => {
          const Icon = categoryIcons[intention.category];
          const color = categoryColors[intention.category];
          const isUsed = usedIntentions.includes(intention.id);
          
          return (
            <motion.button
              key={intention.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              onClick={() => selectIntention(intention)}
              className={`glass-card p-3 text-left flex items-center gap-3 transition-all hover:bg-white/5 ${
                isUsed ? 'border-l-2' : ''
              }`}
              style={{ borderLeftColor: isUsed ? color : undefined }}
            >
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${color}20` }}
              >
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {intention.text[language] || intention.text.en}
                </p>
                <p className="text-xs text-[#6B7280] arabic-text mt-0.5" dir="rtl">
                  {intention.arabic}
                </p>
              </div>
              {isUsed && (
                <CheckCircle className="w-5 h-5 flex-shrink-0" style={{ color }} />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Intention Popup */}
      <AnimatePresence>
        {showPopup && selectedIntention && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
            onClick={closePopup}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass-card w-full max-w-sm p-6 relative"
              style={{ borderColor: categoryColors[selectedIntention.category] }}
            >
              {/* Close Button */}
              <button
                onClick={closePopup}
                className="absolute top-3 right-3 p-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5 text-[#6B7280]" />
              </button>

              {/* Category Icon */}
              <div className="flex justify-center mb-4">
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${categoryColors[selectedIntention.category]}30` }}
                >
                  {(() => {
                    const Icon = categoryIcons[selectedIntention.category];
                    return <Icon className="w-8 h-8" style={{ color: categoryColors[selectedIntention.category] }} />;
                  })()}
                </div>
              </div>

              {/* Intention Text */}
              <div className="text-center mb-4">
                <p className="text-lg font-medium text-white mb-2">
                  {selectedIntention.text[language] || selectedIntention.text.en}
                </p>
                <p className="arabic-text text-2xl text-[#D4AF37] mb-2" dir="rtl">
                  {selectedIntention.arabic}
                </p>
                <p className="text-sm text-[#A7F3D0] italic">
                  {selectedIntention.transliteration}
                </p>
              </div>

              {/* Virtue */}
              <div 
                className="p-3 rounded-lg mb-4"
                style={{ backgroundColor: `${categoryColors[selectedIntention.category]}15` }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4" style={{ color: categoryColors[selectedIntention.category] }} />
                  <span className="text-xs" style={{ color: categoryColors[selectedIntention.category] }}>
                    {t('virtue', language)}
                  </span>
                </div>
                <p className="text-sm text-white">
                  {selectedIntention.virtue[language] || selectedIntention.virtue.en}
                </p>
              </div>

              {/* Done Button */}
              <button
                onClick={closePopup}
                className="w-full py-3 rounded-xl text-white font-medium transition-colors"
                style={{ backgroundColor: categoryColors[selectedIntention.category] }}
              >
                {t('intentionSet', language)}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-[#D4AF37]" />
          <span className="text-xs text-[#D4AF37]">{t('remember', language)}</span>
        </div>
        <p className="text-sm text-white">
          {language === 'ar'
            ? 'إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى.'
            : language === 'ur'
            ? 'اعمال نیتوں کے ساتھ ہیں، اور ہر شخص کو وہی ملتا ہے جس کی اس نے نیت کی۔'
            : 'Actions are judged by intentions, and each person will have what they intended.'}
        </p>
      </div>
    </div>
  );
}
