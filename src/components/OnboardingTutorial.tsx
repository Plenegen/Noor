import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  BookOpen, 
  Heart, 
  ChevronRight, 
  ChevronLeft,
  Globe,
  Bell,
  Check,
  Home,
  Compass,
  Settings,
  Sun
} from 'lucide-react';
import type { LanguageType, AppSettings } from '@/types';

interface OnboardingTutorialProps {
  isOpen: boolean;
  onComplete: (settings: Partial<AppSettings>) => void;
  onSkip: () => void;
}

const languages = [
  { id: 'ar', name: 'العربية', flag: '🇸🇦' },
  { id: 'en', name: 'English', flag: '🇬🇧' },
  { id: 'ur', name: 'اردو', flag: '🇵🇰' }
];

const themes = [
  { id: 'madinah', name: 'Madinah Green', color: '#10B981' },
  { id: 'makkah', name: 'Makkah Gold', color: '#D4AF37' },
  { id: 'aqsa', name: 'Al-Aqsa Blue', color: '#3B82F6' }
];

// Tutorial steps showing HOW to use the app
const getTutorialSteps = (language: LanguageType) => [
  {
    id: 'welcome',
    title: language === 'ar' ? 'مرحباً بك في نور' : language === 'ur' ? 'نور میں خوش آمدید' : 'Welcome to Noor',
    description: language === 'ar' 
      ? 'رفيقك الروحي الشامل لكل ما يحتاجه المسلم في يومه' 
      : language === 'ur' 
      ? 'ہر مسلمان کی روحانی ضروریات کا جامع ساتھی'
      : 'Your all-in-one spiritual companion for everything a Muslim needs daily',
    icon: Sparkles,
    color: '#10B981'
  },
  {
    id: 'home',
    title: language === 'ar' ? 'الصفحة الرئيسية' : language === 'ur' ? 'ہوم پیج' : 'Home Dashboard',
    description: language === 'ar'
      ? 'تتبع صلواتك، اقرأ القرآن، وشاهد أوقات الصلاة - كل ذلك من مكان واحد'
      : language === 'ur'
      ? 'اپنی نمازوں کی پیروی کریں، قرآن پڑھیں، اور نماز کے اوقات دیکھیں - سب ایک جگہ'
      : 'Track your prayers, read Quran, and view prayer times - all from one place',
    icon: Home,
    color: '#10B981'
  },
  {
    id: 'quran',
    title: language === 'ar' ? 'القرآن الكريم' : language === 'ur' ? 'قرآن کریم' : 'The Holy Quran',
    description: language === 'ar'
      ? 'اقرأ مع الترجمة والتفسير. استمع إلى التلاوة. احفظ الآيات. يعمل بدون إنترنت!'
      : language === 'ur'
      ? 'ترجمہ اور تفسیر کے ساتھ پڑھیں۔ تلاوت سنیں۔ آیات حفظ کریں۔ آف لائن کام کرتا ہے!'
      : 'Read with translation & tafsir. Listen to recitation. Memorize verses. Works offline!',
    icon: BookOpen,
    color: '#10B981'
  },
  {
    id: 'dhikr',
    title: language === 'ar' ? 'الأذكار والتسبيح' : language === 'ur' ? 'اذکار اور تسبیح' : 'Dhikr & Tasbih',
    description: language === 'ar'
      ? 'استخدم المسبحة الرقمية. تصفح مكتبة الأدعية الشاملة. احفظ أذكارك اليومية'
      : language === 'ur'
      ? 'ڈیجیٹل تسبیح استعمال کریں۔ جامع دعا لائبریری براؤز کریں۔ اپنے روزانہ کے اذکار محفوظ کریں'
      : 'Use the digital tasbih. Browse comprehensive dua library. Save your daily adhkar',
    icon: Heart,
    color: '#D4AF37'
  },
  {
    id: 'compass',
    title: language === 'ar' ? 'بوصلة القبلة' : language === 'ur' ? 'قبلہ کمپاس' : 'Qibla Compass',
    description: language === 'ar'
      ? 'وجهة صلاتك أينما كنت. اضغط للتمكين واستدر حتى يصبح السهم أخضر'
      : language === 'ur'
      ? 'کہیں بھی اپنی نماز کی سمت۔ فعال کرنے کے لیے تھپتھپائیں اور تیر سبز ہونے تک گھومیں'
      : 'Your prayer direction anywhere. Tap to enable and rotate until the arrow turns green',
    icon: Compass,
    color: '#10B981'
  },
  {
    id: 'notifications',
    title: language === 'ar' ? 'التنبيهات الذكية' : language === 'ur' ? 'سمارٹ نوٹیفیکیشنز' : 'Smart Notifications',
    description: language === 'ar'
      ? 'تذكيرات بأوقات الصلاة، سورة الكهف يوم الجمعة، وسورة الملك قبل النوم'
      : language === 'ur'
      ? 'نماز کے اوقات کی یاد دہانی، جمعہ کو سورہ کہف، اور سونے سے پہلے سورہ ملک'
      : 'Prayer time reminders, Surah Kahf on Friday, Surah Mulk before sleep',
    icon: Bell,
    color: '#8B5CF6'
  },
  {
    id: 'settings',
    title: language === 'ar' ? 'خصص تجربتك' : language === 'ur' ? 'اپنے تجربے کو حسب ضرورت بنائیں' : 'Customize Your Experience',
    description: language === 'ar'
      ? 'اختر لغتك، سمة ألوانك، وحجم الخط. فعّل وضع الأطفال للواجهة المبسطة'
      : language === 'ur'
      ? 'اپنی زبان، رنگ کی تھیم، اور فونٹ سائز منتخب کریں۔ سادہ انٹرفیس کے لیے بچوں کا موڈ فعال کریں'
      : 'Choose your language, color theme, and font size. Enable kids mode for simplified interface',
    icon: Settings,
    color: '#6B7280'
  }
];

export default function OnboardingTutorial({ isOpen, onComplete, onSkip }: OnboardingTutorialProps) {
  const [step, setStep] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageType>('ar');
  const [selectedTheme, setSelectedTheme] = useState('madinah');
  const [notifications, setNotifications] = useState(true);

  const tutorialSteps = getTutorialSteps(selectedLanguage);
  const totalSteps = tutorialSteps.length + 2; // +2 for language and theme selection

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      onComplete({
        language: selectedLanguage,
        theme: selectedTheme as 'makkah' | 'madinah' | 'aqsa' | 'auto',
        notifications
      });
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const getStepContent = () => {
    // Step 0: Language Selection
    if (step === 0) {
      return (
        <div className="space-y-6">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center mb-6"
            >
              <Globe className="w-12 h-12 text-white" />
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {selectedLanguage === 'ar' ? 'اختر لغتك' : selectedLanguage === 'ur' ? 'اپنی زبان منتخب کریں' : 'Choose Your Language'}
            </h2>
            <p className="text-[#6B7280]">
              {selectedLanguage === 'ar' ? 'يمكنك تغيير هذا لاحقاً في الإعدادات' : selectedLanguage === 'ur' ? 'آپ اسے بعد میں ترتیبات میں تبدیل کر سکتے ہیں' : 'You can change this later in settings'}
            </p>
          </div>
          <div className="space-y-2">
            {languages.map((lang) => (
              <button
                key={lang.id}
                onClick={() => setSelectedLanguage(lang.id as LanguageType)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                  selectedLanguage === lang.id
                    ? 'border-[#10B981] bg-[#10B981]/10'
                    : 'border-white/10 hover:border-white/30'
                }`}
              >
                <span className="text-2xl">{lang.flag}</span>
                <span className="text-white font-medium">{lang.name}</span>
                {selectedLanguage === lang.id && (
                  <Check className="w-5 h-5 text-[#10B981] ml-auto" />
                )}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // Step 1: Theme Selection
    if (step === 1) {
      return (
        <div className="space-y-6">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B8941F] flex items-center justify-center mb-6"
            >
              <Sun className="w-12 h-12 text-white" />
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {selectedLanguage === 'ar' ? 'اختر سمتك' : selectedLanguage === 'ur' ? 'اپنی تھیم منتخب کریں' : 'Choose Your Theme'}
            </h2>
            <p className="text-[#6B7280]">
              {selectedLanguage === 'ar' ? 'خصص مظهر تطبيقك' : selectedLanguage === 'ur' ? 'اپنے ایپ کا منظر حسب ضرورت بنائیں' : 'Personalize your app appearance'}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => setSelectedTheme(theme.id)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedTheme === theme.id
                    ? 'border-white'
                    : 'border-white/10 hover:border-white/30'
                }`}
                style={{ backgroundColor: `${theme.color}20` }}
              >
                <div
                  className="w-10 h-10 rounded-full mx-auto mb-2"
                  style={{ backgroundColor: theme.color }}
                />
                <p className="text-xs text-white">{theme.name}</p>
                {selectedTheme === theme.id && (
                  <Check className="w-4 h-4 text-white mx-auto mt-2" />
                )}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // Tutorial Steps (steps 2+)
    const tutorialStep = tutorialSteps[step - 2];
    if (tutorialStep) {
      const Icon = tutorialStep.icon;
      return (
        <div className="space-y-6 text-center">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="w-32 h-32 mx-auto rounded-full flex items-center justify-center"
            style={{ 
              background: `linear-gradient(135deg, ${tutorialStep.color}40 0%, ${tutorialStep.color}20 100%)`,
              boxShadow: `0 0 40px ${tutorialStep.color}30`
            }}
          >
            <Icon className="w-16 h-16" style={{ color: tutorialStep.color }} />
          </motion.div>
          
          <div>
            <h2 className="text-2xl font-bold text-white mb-3">{tutorialStep.title}</h2>
            <p className="text-[#6B7280] leading-relaxed">{tutorialStep.description}</p>
          </div>

          {/* Visual Demo Indicator */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-2 text-sm"
          >
            <span className="text-[#6B7280]">
              {selectedLanguage === 'ar' ? `الخطوة ${step - 1} من ${totalSteps - 2}` : 
               selectedLanguage === 'ur' ? `مرحلہ ${step - 1} از ${totalSteps - 2}` : 
               `Step ${step - 1} of ${totalSteps - 2}`}
            </span>
          </motion.div>
        </div>
      );
    }

    // Final Step: Notifications
    return (
      <div className="space-y-6">
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] flex items-center justify-center mb-6"
          >
            <Bell className="w-12 h-12 text-white" />
          </motion.div>
          <h2 className="text-2xl font-bold text-white mb-2">
            {selectedLanguage === 'ar' ? 'التنبيهات' : selectedLanguage === 'ur' ? 'نوٹیفیکیشنز' : 'Notifications'}
          </h2>
          <p className="text-[#6B7280]">
            {selectedLanguage === 'ar' ? 'لا تفوت أبداً صلاةً' : selectedLanguage === 'ur' ? 'کبھی نماز مت چوکیں' : 'Never miss a prayer'}
          </p>
        </div>
        
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">
                {selectedLanguage === 'ar' ? 'تفعيل التنبيهات' : selectedLanguage === 'ur' ? 'نوٹیفیکیشنز فعال کریں' : 'Enable Notifications'}
              </p>
              <p className="text-sm text-[#6B7280]">
                {selectedLanguage === 'ar' ? 'احصل على تذكير بأوقات الصلاة' : selectedLanguage === 'ur' ? 'نماز کے اوقات کی یاد دہانی حاصل کریں' : 'Get reminded for prayer times'}
              </p>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={`w-14 h-8 rounded-full transition-colors relative ${
                notifications ? 'bg-[#10B981]' : 'bg-white/20'
              }`}
            >
              <motion.div
                animate={{ x: notifications ? 24 : 4 }}
                className="w-6 h-6 rounded-full bg-white absolute top-1"
              />
            </button>
          </div>
          
          {notifications && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto'}}
              className="space-y-2 text-sm text-[#6B7280] pt-4 border-t border-white/10"
            >
              <p>✓ {selectedLanguage === 'ar' ? 'تذكير بأوقات الصلاة' : selectedLanguage === 'ur' ? 'نماز کے اوقات کی یاد دہانی' : 'Prayer time reminders'}</p>
              <p>✓ {selectedLanguage === 'ar' ? 'تنبيهات الأذان' : selectedLanguage === 'ur' ? 'اذان کی نوٹیفیکیشنز' : 'Adhan notifications'}</p>
              <p>✓ {selectedLanguage === 'ar' ? 'تذكير يومي بالقرآن' : selectedLanguage === 'ur' ? 'روزانہ قرآن کی یاد دہانی' : 'Daily Quran reminders'}</p>
              <p>✓ {selectedLanguage === 'ar' ? 'تذكير سورة الكهف يوم الجمعة' : selectedLanguage === 'ur' ? 'جمعہ کو سورہ کہف کی یاد دہانی' : 'Friday Surah Al-Kahf reminder'}</p>
            </motion.div>
          )}
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* Progress Bar */}
          <div className="flex gap-1 mb-6">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i <= step ? 'bg-[#10B981]' : 'bg-white/20'
                }`}
              />
            ))}
          </div>

          {/* Content Card */}
          <div className="glass-card p-6 min-h-[450px] flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1"
              >
                {getStepContent()}
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
              <button
                onClick={step === 0 ? onSkip : handleBack}
                className="text-[#6B7280] hover:text-white transition-colors"
              >
                {step === 0 ? 
                  (selectedLanguage === 'ar' ? 'تخطي' : selectedLanguage === 'ur' ? 'چھوڑیں' : 'Skip') : 
                  <ChevronLeft className="w-6 h-6" />
                }
              </button>

              <div className="flex gap-2">
                {step > 0 && (
                  <button
                    onClick={handleBack}
                    className="px-4 py-2 rounded-lg text-white hover:bg-white/10 transition-colors"
                  >
                    {selectedLanguage === 'ar' ? 'رجوع' : selectedLanguage === 'ur' ? 'واپس' : 'Back'}
                  </button>
                )}
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-6 py-2 rounded-lg bg-[#10B981] text-white hover:bg-[#059669] transition-colors"
                >
                  {step === totalSteps - 1 ? 
                    (selectedLanguage === 'ar' ? 'ابدأ' : selectedLanguage === 'ur' ? 'شروع کریں' : 'Get Started') : 
                    (selectedLanguage === 'ar' ? 'التالي' : selectedLanguage === 'ur' ? 'آگے' : 'Next')
                  }
                  {step < totalSteps - 1 && <ChevronRight className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
