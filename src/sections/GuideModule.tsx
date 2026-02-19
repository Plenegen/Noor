import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Droplets, 
  Hand,
  ChevronRight,
  ChevronLeft,
  Check,
  BookOpen,
  Info
} from 'lucide-react';
import { t } from '@/lib/utils';
import type { LanguageType } from '@/types';

interface GuideModuleProps {
  language: LanguageType;
}

// Wudu steps with translations
const wuduSteps = {
  en: [
    { step: 1, title: 'Intention (Niyyah)', desc: 'Make the intention in your heart to perform wudu for prayer', dua: 'Nawaitu al-wudu\'a lillahi ta\'ala' },
    { step: 2, title: 'Say Bismillah', desc: 'Begin by saying "Bismillah" (In the name of Allah)', dua: 'Bismillah' },
    { step: 3, title: 'Wash Hands', desc: 'Wash both hands up to the wrists three times', dua: '' },
    { step: 4, title: 'Rinse Mouth', desc: 'Rinse your mouth three times', dua: '' },
    { step: 5, title: 'Clean Nose', desc: 'Clean your nose by sniffing water in and out three times', dua: '' },
    { step: 6, title: 'Wash Face', desc: 'Wash your entire face three times, from ear to ear and forehead to chin', dua: '' },
    { step: 7, title: 'Wash Arms', desc: 'Wash your right arm up to the elbow three times, then the left', dua: '' },
    { step: 8, title: 'Wipe Head', desc: 'Wipe your head once with wet hands, from front to back', dua: '' },
    { step: 9, title: 'Wipe Ears', desc: 'Wipe inside and behind both ears once', dua: '' },
    { step: 10, title: 'Wash Feet', desc: 'Wash your right foot up to the ankle three times, then the left', dua: '' }
  ],
  ar: [
    { step: 1, title: 'النية', desc: 'أن ينوي في قلبه الوضوء للصلاة', dua: 'نويت الوضوء لله تعالى' },
    { step: 2, title: 'قول بسم الله', desc: 'يبدأ بقول "بسم الله"', dua: 'بسم الله' },
    { step: 3, title: 'غسل اليدين', desc: 'يغسل يديه إلى الرسغين ثلاث مرات', dua: '' },
    { step: 4, title: 'المضمضة', desc: 'يمضمض فمه ثلاث مرات', dua: '' },
    { step: 5, title: 'الاستنشاق', desc: 'يستنشق الماء في أنفه ويستنثره ثلاث مرات', dua: '' },
    { step: 6, title: 'غسل الوجه', desc: 'يغسل وجهه كاملاً ثلاث مرات، من الأذن إلى الأذن والجبهة إلى الذقن', dua: '' },
    { step: 7, title: 'غسل اليدين إلى المرفقين', desc: 'يغسل يده اليمنى إلى المرفق ثلاث مرات، ثم اليسرى', dua: '' },
    { step: 8, title: 'مسح الرأس', desc: 'يمسح رأسه مرة واحدة بيديه المبلولتين من الأمام إلى الخلف', dua: '' },
    { step: 9, title: 'مسح الأذنين', desc: 'يمسح داخل الأذنين وخلفهما مرة واحدة', dua: '' },
    { step: 10, title: 'غسل الرجلين', desc: 'يغسل رجله اليمنى إلى الكعبين ثلاث مرات، ثم اليسرى', dua: '' }
  ],
  ur: [
    { step: 1, title: 'نیت', desc: 'دل میں نماز کے لیے وضو کرنے کی نیت کریں', dua: 'نويت الوضوء لله تعالى' },
    { step: 2, title: 'بسم اللہ کہیں', desc: '"بسم اللہ" کہہ کر شروع کریں', dua: 'بسم اللہ' },
    { step: 3, title: 'ہاتھ دھوئیں', desc: 'دونوں ہاتھ کلائیوں تک تین بار دھوئیں', dua: '' },
    { step: 4, title: 'کلی کریں', desc: 'منہ میں پانی ڈال کر تین بار کلی کریں', dua: '' },
    { step: 5, title: 'ناک صاف کریں', desc: 'پانی ناک میں چڑھا کر تین بار نکالیں', dua: '' },
    { step: 6, title: 'چہرہ دھوئیں', desc: 'پورا چہرہ کان سے کان اور پیشانی سے ٹھوڑی تک تین بار دھوئیں', dua: '' },
    { step: 7, title: 'بازو دھوئیں', desc: 'دایاں بازو کہنی تک تین بار دھوئیں، پھر بایاں', dua: '' },
    { step: 8, title: 'سر کا مسح', desc: 'گیلے ہاتھوں سے سر کا ایک بار آگے سے پیچھے مسح کریں', dua: '' },
    { step: 9, title: 'کانوں کا مسح', desc: 'کانوں کے اندر اور پیچھے ایک بار مسح کریں', dua: '' },
    { step: 10, title: 'پاؤں دھوئیں', desc: 'دایاں پاؤں ٹخنوں تک تین بار دھوئیں، پھر بایاں', dua: '' }
  ]
};

// Salah steps
const salahSteps = {
  en: [
    { step: 1, title: 'Standing (Qiyam)', desc: 'Face the Qibla, raise hands to ears saying "Allahu Akbar"', dua: 'Allahu Akbar' },
    { step: 2, title: 'Opening Dua', desc: 'Place right hand over left, recite opening supplication', dua: 'Subhanaka allahumma wa bihamdika...' },
    { step: 3, title: 'Recite Fatiha', desc: 'Recite Surah Al-Fatiha', dua: 'Alhamdu lillahi rabbil alameen...' },
    { step: 4, title: 'Recite Another Surah', desc: 'Recite any short surah or verses', dua: 'Qul huwallahu ahad...' },
    { step: 5, title: 'Ruku (Bowing)', desc: 'Say "Allahu Akbar" and bow down, place hands on knees', dua: 'Subhana rabbiyal adheem' },
    { step: 6, title: 'Stand from Ruku', desc: 'Rise saying "Sami allahu liman hamidah"', dua: 'Sami allahu liman hamidah, rabbana lakal hamd' },
    { step: 7, title: 'Sujud (Prostration)', desc: 'Say "Allahu Akbar" and prostrate', dua: 'Subhana rabbiyal a\'la' },
    { step: 8, title: 'Sit between Sujud', desc: 'Sit up saying "Allahu Akbar"', dua: 'Rabbighfir li, warhamni, wahdini...' },
    { step: 9, title: 'Second Sujud', desc: 'Prostrate again saying "Allahu Akbar"', dua: 'Subhana rabbiyal a\'la' },
    { step: 10, title: 'Tashahhud', desc: 'Sit and recite the testimony', dua: 'At-tahiyyatu lillahi...' },
    { step: 11, title: 'Durood', desc: 'Send blessings upon the Prophet', dua: 'Allahumma salli ala Muhammad...' },
    { step: 12, title: 'Final Dua', desc: 'Make supplication before ending', dua: 'Allahumma inni a\'udhu bika...' },
    { step: 13, title: 'Salam', desc: 'Turn right and left saying "Assalamu alaikum"', dua: 'Assalamu alaikum wa rahmatullah' }
  ],
  ar: [
    { step: 1, title: 'القيام', desc: 'استقبل القبلة، ارفع يديك إلى أذنيك قائلاً "الله أكبر"', dua: 'الله أكبر' },
    { step: 2, title: 'دعاء الافتتاح', desc: 'ضع يدك اليمنى على اليسرى، اقرأ دعاء الافتتاح', dua: 'سبحانك اللهم وبحمدك...' },
    { step: 3, title: 'قراءة الفاتحة', desc: 'اقرأ سورة الفاتحة', dua: 'الحمد لله رب العالمين...' },
    { step: 4, title: 'قراءة سورة أخرى', desc: 'اقرأ أي سورة قصيرة أو آيات', dua: 'قل هو الله أحد...' },
    { step: 5, title: 'الركوع', desc: 'قل "الله أكبر" واركع، ضع يديك على ركبتيك', dua: 'سبحان ربي العظيم' },
    { step: 6, title: 'النهوض من الركوع', desc: 'انتصب قائلاً "سمع الله لمن حمده"', dua: 'سمع الله لمن حمده، ربنا ولك الحمد' },
    { step: 7, title: 'السجود', desc: 'قل "الله أكبر" واسجد', dua: 'سبحان ربي الأعلى' },
    { step: 8, title: 'الجلوس بين السجدتين', desc: 'اجلس قائلاً "الله أكبر"', dua: 'رب اغفر لي وارحمني واهدني...' },
    { step: 9, title: 'السجدة الثانية', desc: 'اسجد مرة أخرى قائلاً "الله أكبر"', dua: 'سبحان ربي الأعلى' },
    { step: 10, title: 'التشهد', desc: 'اجلس واقرأ التشهد', dua: 'التحيات لله...' },
    { step: 11, title: 'الصلاة على النبي', desc: 'صلِّ على النبي محمد', dua: 'اللهم صل على محمد...' },
    { step: 12, title: 'الدعاء', desc: 'ادعُ قبل إنهاء الصلاة', dua: 'اللهم إني أعوذ بك...' },
    { step: 13, title: 'السلام', desc: 'أدر يميناً ويساراً قائلاً "السلام عليكم"', dua: 'السلام عليكم ورحمة الله' }
  ],
  ur: [
    { step: 1, title: 'قیام', desc: 'قبلہ کی طرف منہ کریں، کانوں تک ہاتھ اٹھا کر "اللہ اکبر" کہیں', dua: 'اللہ اکبر' },
    { step: 2, title: 'افتتاحی دعا', desc: 'دایاں ہاتھ بائیں پر رکھیں، افتتاحی دعا پڑھیں', dua: 'سبحانک اللہم وبحمدک...' },
    { step: 3, title: 'فاتحہ پڑھیں', desc: 'سورہ فاتحہ پڑھیں', dua: 'الحمد للہ رب العالمین...' },
    { step: 4, title: 'دوسری سورت پڑھیں', desc: 'کوئی چھوٹی سورت یا آیات پڑھیں', dua: 'قل هو اللہ احد...' },
    { step: 5, title: 'رکوع', desc: '"اللہ اکبر" کہہ کر رکوع کریں، ہاتھ گھٹنوں پر رکھیں', dua: 'سبحان ربی العظیم' },
    { step: 6, title: 'رکوع سے اٹھنا', desc: '"سمع اللہ لمن حمدہ" کہہ کر اٹھیں', dua: 'سمع اللہ لمن حمدہ، ربنا لک الحمد' },
    { step: 7, title: 'سجدہ', desc: '"اللہ اکبر" کہہ کر سجدہ کریں', dua: 'سبحان ربی الاعلی' },
    { step: 8, title: 'دو سجدوں کے درمیان بیٹھنا', desc: '"اللہ اکبر" کہہ کر بیٹھیں', dua: 'رب اغفر لی وارحمنی واہدنی...' },
    { step: 9, title: 'دوسرا سجدہ', desc: 'دوبارہ "اللہ اکبر" کہہ کر سجدہ کریں', dua: 'سبحان ربی الاعلی' },
    { step: 10, title: 'تشہد', desc: 'بیٹھ کر تشہد پڑھیں', dua: 'التحیات للہ...' },
    { step: 11, title: 'درود شریف', desc: 'نبی کریم ﷺ پر درود بھیجیں', dua: 'اللهم صل علی محمد...' },
    { step: 12, title: 'آخری دعا', desc: 'نماز ختم کرنے سے پہلے دعا کریں', dua: 'اللهم انی اعوذ بک...' },
    { step: 13, title: 'سلام', desc: 'دائیں اور بائیں طرف موڑ کر "السلام علیکم" کہیں', dua: 'السلام علیکم ورحمت اللہ' }
  ]
};

export default function GuideModule({ language }: GuideModuleProps) {
  const [activeTab, setActiveTab] = useState<'wudu' | 'salah'>('wudu');
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const steps = activeTab === 'wudu' ? wuduSteps[language] : salahSteps[language];

  const toggleStepComplete = (stepIndex: number) => {
    setCompletedSteps(prev => {
      const newSet = new Set(prev);
      if (newSet.has(stepIndex)) {
        newSet.delete(stepIndex);
      } else {
        newSet.add(stepIndex);
      }
      return newSet;
    });
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const progress = ((completedSteps.size / steps.length) * 100);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">{t('guides', language)}</h1>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#10B981]/20 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-[#10B981]" />
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-2">
        <button
          onClick={() => { setActiveTab('wudu'); setCurrentStep(0); }}
          className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'wudu' ? 'bg-[#10B981] text-white' : 'bg-white/5 text-[#6B7280]'
          }`}
        >
          <Droplets className="w-4 h-4" />
          <span className="text-sm">{t('wuduGuide', language)}</span>
        </button>
        <button
          onClick={() => { setActiveTab('salah'); setCurrentStep(0); }}
          className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'salah' ? 'bg-[#10B981] text-white' : 'bg-white/5 text-[#6B7280]'
          }`}
        >
          <Hand className="w-4 h-4" />
          <span className="text-sm">{t('salahGuide', language)}</span>
        </button>
      </div>

      {/* Progress Bar */}
      <div className="glass-card p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-[#6B7280]">{t('progress', language)}</span>
          <span className="text-xs text-[#10B981]">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-[#10B981] rounded-full"
          />
        </div>
      </div>

      {/* Step Counter */}
      <div className="flex items-center justify-center gap-2">
        {steps.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentStep(idx)}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors ${
              idx === currentStep 
                ? 'bg-[#10B981] text-white' 
                : completedSteps.has(idx)
                  ? 'bg-[#10B981]/50 text-white'
                  : 'bg-white/5 text-[#6B7280]'
            }`}
          >
            {completedSteps.has(idx) ? <Check className="w-4 h-4" /> : idx + 1}
          </button>
        ))}
      </div>

      {/* Current Step Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeTab}-${currentStep}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="glass-card p-6"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#10B981]/20 flex items-center justify-center">
                <span className="text-xl font-bold text-[#10B981]">{steps[currentStep].step}</span>
              </div>
              <div>
                <h3 className="text-lg font-medium text-white">{steps[currentStep].title}</h3>
                <p className="text-sm text-[#6B7280]">{t('step', language)} {currentStep + 1} {t('of', language)} {steps.length}</p>
              </div>
            </div>
            <button
              onClick={() => toggleStepComplete(currentStep)}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                completedSteps.has(currentStep) ? 'bg-[#10B981]' : 'bg-white/10'
              }`}
            >
              <Check className={`w-5 h-5 ${completedSteps.has(currentStep) ? 'text-white' : 'text-[#6B7280]'}`} />
            </button>
          </div>

          <p className="text-white mb-4">{steps[currentStep].desc}</p>

          {steps[currentStep].dua && (
            <div className="bg-white/5 rounded-lg p-4">
              <p className="text-xs text-[#6B7280] mb-1">{t('dua', language)}:</p>
              <p className="text-[#D4AF37] arabic-text text-lg" dir="rtl">{steps[currentStep].dua}</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex gap-3">
        <button
          onClick={prevStep}
          disabled={currentStep === 0}
          className="flex-1 py-3 rounded-lg bg-white/5 text-white flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          {t('previous', language)}
        </button>
        <button
          onClick={nextStep}
          disabled={currentStep === steps.length - 1}
          className="flex-1 py-3 rounded-lg bg-[#10B981] text-white flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#059669] transition-colors"
        >
          {t('next', language)}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Info Card */}
      <div className="glass-card p-3 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#D4AF37] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-white">{t('guideTip', language)}</p>
          <p className="text-xs text-[#6B7280] mt-1">{t('guideTipText', language)}</p>
        </div>
      </div>
    </div>
  );
}
