import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  Timer, 
  Play, 
  Pause, 
  RotateCcw,
  Check,
  Droplets,
  Sun,
  Moon,
  Wind,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType, StretchReminder } from '@/types';
import { t } from '@/lib/utils';

interface SunnahHealthProps {
  language: LanguageType;
}

const stretches = [
  {
    id: 'neck',
    name: 'Neck Rotation',
    arabicName: 'دوران الرقبة',
    duration: 30,
    description: 'Gently rotate your neck in circles, following the Sunnah of keeping the body active',
    benefit: 'Relieves tension, improves circulation'
  },
  {
    id: 'shoulder',
    name: 'Shoulder Rolls',
    arabicName: 'دوران الكتفين',
    duration: 30,
    description: 'Roll your shoulders backward and forward',
    benefit: 'Reduces stiffness from sitting'
  },
  {
    id: 'spine',
    name: 'Spine Twist',
    arabicName: 'لف العمود الفقري',
    duration: 45,
    description: 'Sit and gently twist your spine left and right',
    benefit: 'Maintains spinal flexibility'
  },
  {
    id: 'legs',
    name: 'Leg Stretches',
    arabicName: 'تمديد الساقين',
    duration: 60,
    description: 'Stretch your legs forward and reach for your toes',
    benefit: 'Improves blood flow to legs'
  },
  {
    id: 'wudu',
    name: 'Wudu Movement',
    arabicName: 'حركة الوضوء',
    duration: 60,
    description: 'Perform the movements of wudu as a gentle exercise',
    benefit: 'Combines worship with movement'
  }
];

const healthTips = [
  {
    icon: Droplets,
    title: 'Stay Hydrated',
    description: 'Drink water in 3 sips - a Sunnah practice'
  },
  {
    icon: Sun,
    title: 'Morning Sun',
    description: 'Get early morning sunlight for Vitamin D'
  },
  {
    icon: Moon,
    title: 'Early Sleep',
    description: 'Sleep early and wake for Tahajjud'
  },
  {
    icon: Wind,
    title: 'Fresh Air',
    description: 'Take breaks for fresh air and dhikr'
  }
];

export default function SunnahHealth({ language }: SunnahHealthProps) {
  const [activeStretch, setActiveStretch] = useState<typeof stretches[0] | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [completedStretches, setCompletedStretches] = useState<string[]>([]);
  const [showReminder, setShowReminder] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      completeStretch();
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  // Reminder every 45 minutes
  useEffect(() => {
    const reminderInterval = setInterval(() => {
      if (!isRunning) {
        setShowReminder(true);
        toast.info(t('timeToStretch', language), {
          description: t('takeBreak', language),
          duration: 10000
        });
      }
    }, 45 * 60 * 1000);

    return () => clearInterval(reminderInterval);
  }, [isRunning, language]);

  const startStretch = (stretch: typeof stretches[0]) => {
    setActiveStretch(stretch);
    setTimeLeft(stretch.duration);
    setIsRunning(true);
  };

  const completeStretch = () => {
    setIsRunning(false);
    if (activeStretch && !completedStretches.includes(activeStretch.id)) {
      setCompletedStretches([...completedStretches, activeStretch.id]);
      
      // Save to localStorage
      const reminder: StretchReminder = {
        id: Date.now().toString(),
        type: activeStretch.id,
        title: activeStretch.name,
        description: activeStretch.description,
        duration: activeStretch.duration,
        hadithReference: 'Sahih Muslim',
        completedAt: Date.now()
      };
      const saved = JSON.parse(localStorage.getItem('noor-stretches') || '[]');
      localStorage.setItem('noor-stretches', JSON.stringify([...saved, reminder]));
      
      toast.success(t('stretchComplete', language), {
        description: t('bodyThankYou', language),
        icon: '💪'
      });
    }
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    if (activeStretch) {
      setTimeLeft(activeStretch.duration);
      setIsRunning(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#10B981] to-[#3B82F6] flex items-center justify-center"
        >
          <Activity className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white">{t('sunnahHealth', language)}</h2>
        <p className="text-[#6B7280]">{t('antiSlumpStretches', language)}</p>
      </div>

      {/* Active Timer */}
      {activeStretch && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-6 text-center space-y-4"
        >
          <h3 className="text-xl font-bold text-white">{activeStretch.name}</h3>
          <p className="text-[#6B7280] text-sm">{activeStretch.arabicName}</p>
          
          <div className="text-5xl font-bold text-[#10B981] font-mono">
            {formatTime(timeLeft)}
          </div>

          <p className="text-white">{activeStretch.description}</p>
          <p className="text-sm text-[#D4AF37]">{activeStretch.benefit}</p>

          <div className="flex items-center justify-center gap-4">
            <button
              onClick={resetTimer}
              className="w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center"
            >
              <RotateCcw className="w-5 h-5 text-[#6B7280]" />
            </button>
            <button
              onClick={toggleTimer}
              className={`w-16 h-16 rounded-full flex items-center justify-center ${
                isRunning ? 'bg-red-500/20' : 'bg-[#10B981]'
              }`}
            >
              {isRunning ? (
                <Pause className="w-8 h-8 text-red-400" />
              ) : (
                <Play className="w-8 h-8 text-white ml-1" />
              )}
            </button>
            <button
              onClick={() => {
                setActiveStretch(null);
                setIsRunning(false);
              }}
              className="w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center"
            >
              <Check className="w-5 h-5 text-[#10B981]" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Stretch List */}
      {!activeStretch && (
        <div className="space-y-3">
          <p className="text-sm text-[#6B7280]">{t('selectStretch', language)}</p>
          {stretches.map((stretch) => {
            const isCompleted = completedStretches.includes(stretch.id);
            return (
              <motion.button
                key={stretch.id}
                onClick={() => startStretch(stretch)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full p-4 rounded-xl text-left transition-all ${
                  isCompleted
                    ? 'bg-[#10B981]/20 border border-[#10B981]/50'
                    : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-white">{stretch.name}</h4>
                      {isCompleted && <Check className="w-4 h-4 text-[#10B981]" />}
                    </div>
                    <p className="text-sm text-[#6B7280]">{stretch.arabicName}</p>
                  </div>
                  <div className="flex items-center gap-2 text-[#6B7280]">
                    <Timer className="w-4 h-4" />
                    <span className="text-sm">{stretch.duration}s</span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Health Tips */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-2 mb-4">
          <Info className="w-5 h-5 text-[#10B981]" />
          <h3 className="font-semibold text-white">{t('sunnahHealthTips', language)}</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {healthTips.map((tip) => {
            const Icon = tip.icon;
            return (
              <div key={tip.title} className="p-3 rounded-xl bg-white/5">
                <Icon className="w-5 h-5 text-[#10B981] mb-2" />
                <p className="text-sm font-medium text-white">{tip.title}</p>
                <p className="text-xs text-[#6B7280]">{tip.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reminder Toast */}
      <AnimatePresence>
        {showReminder && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-4 right-4 glass-card p-4 z-50"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Activity className="w-8 h-8 text-[#10B981]" />
                <div>
                  <p className="font-medium text-white">{t('stretchReminder', language)}</p>
                  <p className="text-sm text-[#6B7280]">{t('sittingTooLong', language)}</p>
                </div>
              </div>
              <button
                onClick={() => setShowReminder(false)}
                className="px-4 py-2 rounded-xl bg-[#10B981] text-white text-sm"
              >
                {t('startStretch', language)}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
