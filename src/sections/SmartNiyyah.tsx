import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  RefreshCw, 
  Copy, 
  Check,
  Heart,
  Briefcase,
  GraduationCap,
  Users,
  Home,
  Utensils,
  Moon
} from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface SmartNiyyahProps {
  language: LanguageType;
}

const categories = [
  { id: 'prayer', name: 'Prayer', icon: Heart, arabic: 'الصلاة' },
  { id: 'work', name: 'Work', icon: Briefcase, arabic: 'العمل' },
  { id: 'study', name: 'Study', icon: GraduationCap, arabic: 'الدراسة' },
  { id: 'family', name: 'Family', icon: Users, arabic: 'الأسرة' },
  { id: 'home', name: 'Home', icon: Home, arabic: 'المنزل' },
  { id: 'food', name: 'Food', icon: Utensils, arabic: 'الطعام' },
  { id: 'night', name: 'Night', icon: Moon, arabic: 'الليل' }
];

const niyyahTemplates: Record<string, string[]> = {
  prayer: [
    'I intend to pray {prayer} seeking closeness to Allah and His pleasure.',
    'O Allah, I pray {prayer} to fulfill Your command and follow the Sunnah of Your Messenger.',
    'With a sincere heart, I stand before You in {prayer} seeking forgiveness and guidance.',
    'I pray {prayer} hoping for Your mercy and protection from the Fire.',
    'This {prayer} is for Allah alone, seeking His face and the Home of the Hereafter.'
  ],
  work: [
    'I intend to work with excellence (ihsan), seeking halal provision for myself and my family.',
    'O Allah, bless my work and make it a means of benefit for the Ummah.',
    'I work to fulfill my responsibilities and to be a source of good in society.',
    'May this work be an act of worship and a means to draw closer to You, O Allah.',
    'I seek barakah in my work and protection from haram earnings.'
  ],
  study: [
    'I seek knowledge to benefit the Ummah and to worship You with understanding, O Allah.',
    'O Allah, open my heart to understanding and grant me beneficial knowledge.',
    'I study to fulfill the command to seek knowledge from cradle to grave.',
    'May this knowledge bring me closer to You and make me of service to others.',
    'I intend to use this knowledge for good and to remove ignorance from myself and others.'
  ],
  family: [
    'I intend to maintain family ties (silat ar-rahim) for the sake of Allah.',
    'O Allah, bless my family and make us among those who support each other in righteousness.',
    'I spend time with my family seeking Your pleasure in maintaining these sacred bonds.',
    'May my family be a source of tranquility and a means to Paradise.',
    'I intend to be a source of mercy and kindness to my family members.'
  ],
  home: [
    'I intend to make my home a place of dhikr, prayer, and peace.',
    'O Allah, bless my home and protect it from evil and harm.',
    'I maintain my home seeking to create an environment pleasing to You.',
    'May angels enter my home and shayateen be repelled from it.',
    'I intend to follow the Sunnah in my home life and character.'
  ],
  food: [
    'I eat to gain strength for worship and service to Your creation, O Allah.',
    'O Allah, bless this food and make it nourishment for my body and soul.',
    'I eat with gratitude, remembering those who have less than me.',
    'May this food be a means of gratitude and not of excess or waste.',
    'I intend to eat halal and wholesome food in moderation.'
  ],
  night: [
    'I intend to wake for Tahajjud seeking Your forgiveness and nearness, O Allah.',
    'O Allah, bless my night and accept my prayers and supplications.',
    'I spend this night in worship, seeking Laylatul Qadr and Your pleasure.',
    'May this night be better than a thousand months through Your mercy.',
    'I seek the blessed hours of the night when You descend to the lowest heaven.'
  ]
};

const arabicNiyyah: Record<string, string[]> = {
  prayer: [
    'نويت صلاة {prayer} لله تعالى',
    'أصلي {prayer} تقرباً إلى الله',
    'أقوم إلى الصلاة مستغفراً ربي'
  ],
  work: [
    'أنوي العمل بإحسان ابتغاء رزقاً حلالاً',
    'اللهم بارك لي في عملي واجعله خالصاً لوجهك'
  ],
  study: [
    'أنوي طلب العلم لنفع الأمة وعبادة الله بفهم',
    'اللهم افتح لي فتوح العارفين'
  ],
  family: [
    'أنوي صلة الرحم لله تعالى',
    'اللهم اجعل أسرتي سكناً ومودةً'
  ],
  home: [
    'أنوي جعل بيتي مكاناً للذكر والصلاة',
    'اللهم بارك في بيتي واجعله آمناً'
  ],
  food: [
    'أنوي الأكل لاكتساب القوة على العبادة',
    'اللهم بارك لنا فيما رزقتنا'
  ],
  night: [
    'أنوي قيام الليل استغفاراً وقربةً',
    'اللهم اجعل ليلي خيراً من نهاري'
  ]
};

export default function SmartNiyyah({ language }: SmartNiyyahProps) {
  const [selectedCategory, setSelectedCategory] = useState('prayer');
  const [generatedNiyyah, setGeneratedNiyyah] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateNiyyah = () => {
    setIsGenerating(true);
    
    setTimeout(() => {
      const templates = language === 'ar' 
        ? arabicNiyyah[selectedCategory] 
        : niyyahTemplates[selectedCategory];
      const randomNiyyah = templates[Math.floor(Math.random() * templates.length)];
      setGeneratedNiyyah(randomNiyyah);
      setIsGenerating(false);
    }, 600);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedNiyyah);
    setCopied(true);
    toast.success(t('copied', language));
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#10B981] to-[#D4AF37] flex items-center justify-center"
        >
          <Sparkles className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white">{t('smartNiyyah', language)}</h2>
        <p className="text-[#6B7280]">{t('generateIntention', language)}</p>
      </div>

      {/* Categories */}
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setGeneratedNiyyah('');
              }}
              className={`p-3 rounded-xl transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[#10B981]/30 ring-2 ring-[#10B981]'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <Icon className={`w-5 h-5 mx-auto mb-1 ${
                selectedCategory === cat.id ? 'text-[#10B981]' : 'text-[#6B7280]'
              }`} />
              <span className="text-xs text-white">{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Generate Button */}
      <button
        onClick={generateNiyyah}
        disabled={isGenerating}
        className="w-full py-4 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {isGenerating ? (
          <RefreshCw className="w-5 h-5 animate-spin" />
        ) : (
          <Sparkles className="w-5 h-5" />
        )}
        {t('generateNiyyah', language)}
      </button>

      {/* Generated Niyyah */}
      <AnimatePresence>
        {generatedNiyyah && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#10B981]">
                {categories.find(c => c.id === selectedCategory)?.arabic}
              </span>
              <button
                onClick={copyToClipboard}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                {copied ? (
                  <Check className="w-5 h-5 text-[#10B981]" />
                ) : (
                  <Copy className="w-5 h-5 text-[#6B7280]" />
                )}
              </button>
            </div>
            
            <p className={`text-lg leading-relaxed ${language === 'ar' ? 'font-arabic text-right' : ''}`}>
              {generatedNiyyah}
            </p>

            <div className="pt-4 border-t border-white/10">
              <p className="text-xs text-[#6B7280] italic">
                {t('niyyahNote', language)}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tips */}
      <div className="glass-card p-4">
        <h3 className="font-semibold text-white mb-3">{t('niyyahTips', language)}</h3>
        <ul className="space-y-2 text-sm text-[#6B7280]">
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" />
            <span>{t('niyyahTip1', language)}</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" />
            <span>{t('niyyahTip2', language)}</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" />
            <span>{t('niyyahTip3', language)}</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
