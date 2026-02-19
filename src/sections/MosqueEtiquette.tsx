import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, CheckCircle, XCircle, VolumeX, ChevronUp, ChevronDown, Smartphone, Footprints, BookOpen, Info } from 'lucide-react';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface MosqueEtiquetteProps {
  language: LanguageType;
}

interface EtiquetteRule {
  id: string;
  title: {
    en: string;
    ar: string;
    ur: string;
  };
  description: {
    en: string;
    ar: string;
    ur: string;
  };
  icon: React.ElementType;
  category: 'before' | 'during' | 'after';
}

const etiquetteRules: EtiquetteRule[] = [
  {
    id: 'wudu',
    title: {
      en: 'Perform Wudu',
      ar: 'توضأ',
      ur: 'وضو کریں'
    },
    description: {
      en: 'Enter the mosque in a state of purity. Perform wudu if you have broken it.',
      ar: 'ادخل المسجد في حالة طهارة. توضأ إذا كنت قد أحدثت.',
      ur: 'مسجد طہارت کی حالت میں داخل ہوں۔ اگر وضو ٹوٹا ہو تو وضو کریں۔'
    },
    icon: Footprints,
    category: 'before'
  },
  {
    id: 'right-foot',
    title: {
      en: 'Enter with Right Foot',
      ar: 'ادخل بالرجل اليمنى',
      ur: 'دائیں پاؤں سے داخل ہوں'
    },
    description: {
      en: 'Step into the mosque with your right foot first, saying the dua for entering.',
      ar: 'ادخل المسجد برجلك اليمنى أولاً، قائلاً دعاء الدخول.',
      ur: 'دائیں پاؤں سے پہلے مسجد میں داخل ہوں، داخل ہونے کی دعا پڑھتے ہوئے۔'
    },
    icon: Footprints,
    category: 'before'
  },
  {
    id: 'silence-phone',
    title: {
      en: 'Silence Your Phone',
      ar: 'أكتم صوت هاتفك',
      ur: 'فون خاموش کریں'
    },
    description: {
      en: 'Turn off or silence your mobile phone before entering the prayer area.',
      ar: 'أطفئ هاتفك المحمول أو اكتم صوته قبل دخول مصلى.',
      ur: 'نماز کی جگہ میں داخل ہونے سے پہلے موبائل فون بند یا خاموش کریں۔'
    },
    icon: Smartphone,
    category: 'before'
  },
  {
    id: 'two-rakahs',
    title: {
      en: 'Pray Two Rak\'ahs (Tahiyyatul Masjid)',
      ar: 'صل ركعتين (تحية المسجد)',
      ur: '2 رکعت نماز پڑھیں (تحیۃ المسجد)'
    },
    description: {
      en: 'Upon entering, pray two rak\'ahs to greet the mosque before sitting down.',
      ar: 'عند الدخول، صل ركعتين لتحية المسجد قبل الجلوس.',
      ur: 'داخل ہونے پر، بیٹھنے سے پہلے مسجد کی تحیۃ کے لیے 2 رکعت نماز پڑھیں۔'
    },
    icon: BookOpen,
    category: 'before'
  },
  {
    id: 'quiet',
    title: {
      en: 'Maintain Silence',
      ar: 'حافظ على الصمت',
      ur: 'خاموشی برقرار رکھیں'
    },
    description: {
      en: 'Speak only when necessary. The mosque is a place for remembrance of Allah.',
      ar: 'تكلم فقط عند الضرورة. المسجد مكان لذكر الله.',
      ur: 'ضرورت پڑنے پر ہی بولیں۔ مسجد اللہ کے ذکر کی جگہ ہے۔'
    },
    icon: VolumeX,
    category: 'during'
  },
  {
    id: 'no-eating',
    title: {
      en: 'No Eating or Drinking',
      ar: 'لا أكل ولا شرب',
      ur: 'کھانا پینا منع ہے'
    },
    description: {
      en: 'Do not eat or drink inside the prayer hall. Use designated areas if available.',
      ar: 'لا تأكل ولا تشرب داخل مصلى. استخدم المناطق المخصصة إن وجدت.',
      ur: 'نماز خانے کے اندر کھانا پینا نہ کھائیں۔ اگر دستیاب ہو تو مخصوص جگہوں کا استعمال کریں۔'
    },
    icon: XCircle,
    category: 'during'
  },
  {
    id: 'fill-gaps',
    title: {
      en: 'Fill the Gaps',
      ar: 'سد الفرج',
      ur: 'خالی جگہیں بھریں'
    },
    description: {
      en: 'Stand close to others in prayer. Fill the gaps in the rows.',
      ar: 'قف قريباً من الآخرين في الصلاة. سد الفرج في الصفوف.',
      ur: 'نماز میں دوسروں کے قریب کھڑے ہوں۔ صفوں میں خالی جگہیں بھریں۔'
    },
    icon: Footprints,
    category: 'during'
  },
  {
    id: 'no-stepping',
    title: {
      en: 'Do Not Step Over People',
      ar: 'لا تخط على الناس',
      ur: 'لوگوں پر سے نہ گزریں'
    },
    description: {
      en: 'Walk around people who are sitting or praying. Never step over them.',
      ar: 'سلك طريقاً حول الجالسين أو المصلين. لا تخط عليهم أبداً.',
      ur: 'بیٹھے یا نماز پڑھنے والوں کے ارد گرد چلیں۔ ان پر سے کبھی نہ گزریں۔'
    },
    icon: XCircle,
    category: 'during'
  },
  {
    id: 'leave-right',
    title: {
      en: 'Exit with Left Foot',
      ar: 'اخرج بالرجل اليسرى',
      ur: 'بائیں پاؤں سے نکلیں'
    },
    description: {
      en: 'Step out of the mosque with your left foot first, saying the dua for leaving.',
      ar: 'اخرج من المسجد برجلك اليسرى أولاً، قائلاً دعاء الخروج.',
      ur: 'بائیں پاؤں سے پہلے مسجد سے نکلیں، نکلنے کی دعا پڑھتے ہوئے۔'
    },
    icon: Footprints,
    category: 'after'
  },
  {
    id: 'dua',
    title: {
      en: 'Make Dua',
      ar: 'ادعُ',
      ur: 'دعا کریں'
    },
    description: {
      en: 'Before leaving, make dua for yourself, your family, and the Muslim Ummah.',
      ar: 'قبل المغادرة، ادعُ لنفسك وعائلتك والأمة الإسلامية.',
      ur: 'جانے سے پہلے، اپنے لیے، اپنے خاندان کے لیے، اور امت مسلمہ کے لیے دعا کریں۔'
    },
    icon: BookOpen,
    category: 'after'
  }
];

const duas = {
  entering: {
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    transliteration: 'Allahumma iftah li abwaba rahmatik',
    translation: {
      en: 'O Allah, open for me the doors of Your mercy',
      ar: 'اللهم افتح لي أبواب رحمتك',
      ur: 'اے اللہ، میرے لیے اپنی رحمت کے دروازے کھول'
    }
  },
  leaving: {
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    transliteration: 'Allahumma inni as\'aluka min fadlik',
    translation: {
      en: 'O Allah, I ask You from Your bounty',
      ar: 'اللهم إني أسألك من فضلك',
      ur: 'اے اللہ، میں تجھ سے تیرے فضل کا سوال کرتا ہوں'
    }
  }
};

export default function MosqueEtiquette({ language }: MosqueEtiquetteProps) {
  const [activeCategory, setActiveCategory] = useState<'before' | 'during' | 'after'>('before');
  const [checkedRules, setCheckedRules] = useState<string[]>([]);
  const [showDuas, setShowDuas] = useState(false);

  const toggleRule = (ruleId: string) => {
    setCheckedRules(prev => 
      prev.includes(ruleId)
        ? prev.filter(id => id !== ruleId)
        : [...prev, ruleId]
    );
  };

  const categories = [
    { id: 'before', label: { en: 'Before', ar: 'قبل', ur: 'پہلے' } },
    { id: 'during', label: { en: 'During', ar: 'أثناء', ur: 'دوران' } },
    { id: 'after', label: { en: 'After', ar: 'بعد', ur: 'بعد' } }
  ];

  const filteredRules = etiquetteRules.filter(rule => rule.category === activeCategory);
  const progress = Math.round((checkedRules.length / etiquetteRules.length) * 100);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center">
          <Building2 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{t('mosqueEtiquette', language)}</h2>
          <p className="text-xs text-[#6B7280]">{t('properConduct', language)}</p>
        </div>
      </div>

      {/* Progress */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[#6B7280]">{t('checklistProgress', language)}</span>
          <span className="text-sm font-bold text-[#10B981]">{progress}%</span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-gradient-to-r from-[#10B981] to-[#34D399] rounded-full"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id as any)}
            className={`flex-1 py-2 rounded-lg text-sm transition-colors ${
              activeCategory === cat.id
                ? 'bg-[#10B981] text-white'
                : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
            }`}
          >
            {cat.label[language] || cat.label.en}
          </button>
        ))}
      </div>

      {/* Rules List */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="space-y-2"
        >
          {filteredRules.map((rule, index) => {
            const Icon = rule.icon;
            const isChecked = checkedRules.includes(rule.id);
            
            return (
              <motion.div
                key={rule.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => toggleRule(rule.id)}
                className={`glass-card p-3 flex items-start gap-3 cursor-pointer transition-all ${
                  isChecked ? 'border-[#10B981] bg-[#10B981]/10' : ''
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isChecked ? 'bg-[#10B981]' : 'bg-white/10'
                }`}>
                  {isChecked ? (
                    <CheckCircle className="w-4 h-4 text-white" />
                  ) : (
                    <Icon className="w-4 h-4 text-[#6B7280]" />
                  )}
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-medium ${isChecked ? 'text-[#10B981]' : 'text-white'}`}>
                    {rule.title[language] || rule.title.en}
                  </p>
                  <p className="text-xs text-[#6B7280] mt-1">
                    {rule.description[language] || rule.description.en}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Duas Toggle */}
      <button
        onClick={() => setShowDuas(!showDuas)}
        className="w-full glass-card p-3 flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#D4AF37]" />
          <span className="text-sm text-white">{t('mosqueDuas', language)}</span>
        </div>
        {showDuas ? <ChevronUp className="w-4 h-4 text-[#6B7280]" /> : <ChevronDown className="w-4 h-4 text-[#6B7280]" />}
      </button>

      {/* Duas */}
      <AnimatePresence>
        {showDuas && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="space-y-3"
          >
            {/* Entering Dua */}
            <div className="glass-card p-4 border-[#10B981]/30">
              <p className="text-xs text-[#10B981] mb-2">{t('enteringDua', language)}</p>
              <p className="arabic-text text-xl text-right text-white mb-2" dir="rtl">
                {duas.entering.arabic}
              </p>
              <p className="text-sm text-[#A7F3D0] italic mb-1">{duas.entering.transliteration}</p>
              <p className="text-xs text-[#6B7280]">
                {duas.entering.translation[language] || duas.entering.translation.en}
              </p>
            </div>

            {/* Leaving Dua */}
            <div className="glass-card p-4 border-[#D4AF37]/30">
              <p className="text-xs text-[#D4AF37] mb-2">{t('leavingDua', language)}</p>
              <p className="arabic-text text-xl text-right text-white mb-2" dir="rtl">
                {duas.leaving.arabic}
              </p>
              <p className="text-sm text-[#A7F3D0] italic mb-1">{duas.leaving.transliteration}</p>
              <p className="text-xs text-[#6B7280]">
                {duas.leaving.translation[language] || duas.leaving.translation.en}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-2 mb-2">
          <Info className="w-4 h-4 text-[#10B981]" />
          <span className="text-xs text-[#10B981]">{t('remember', language)}</span>
        </div>
        <p className="text-sm text-white">
          {language === 'ar'
            ? 'المسجد بيت الله، فأكرمه بطهارتك وخشوعك واحترامك.'
            : language === 'ur'
            ? 'مسجد اللہ کا گھر ہے، اس کی عزت کرو اپنی طہارت، خشوع اور احترام سے۔'
            : 'The mosque is the house of Allah, honor it with your purity, humility, and respect.'}
        </p>
      </div>
    </div>
  );
}
