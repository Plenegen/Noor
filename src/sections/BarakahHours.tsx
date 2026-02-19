import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  Star, 
  Sun,
  Moon,
  Sunrise,
  Sunset,
  Sparkles,
  Check,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType, BarakahHour } from '@/types';
import { t } from '@/lib/utils';

interface BarakahHoursProps {
  language: LanguageType;
}

const barakahTimes = [
  {
    id: 'tahajjud',
    name: 'Tahajjud',
    arabicName: 'التهجد',
    time: 'Last 1/3 of Night',
    description: 'The most blessed time for dua acceptance',
    color: '#8B5CF6',
    icon: Moon,
    reward: 'Allah descends to the lowest heaven'
  },
  {
    id: 'fajr',
    name: 'Fajr',
    arabicName: 'الفجر',
    time: 'Dawn Prayer',
    description: 'Time when Allah gives sustenance',
    color: '#10B981',
    icon: Sunrise,
    reward: 'Blessings in rizq (sustenance)'
  },
  {
    id: 'duha',
    name: 'Duha',
    arabicName: 'الضحى',
    time: 'After sunrise until midday',
    description: 'Charity for every joint in your body',
    color: '#D4AF37',
    icon: Sun,
    reward: 'Sins fall like leaves from a tree'
  },
  {
    id: 'jumuah',
    name: 'Friday Hour',
    arabicName: 'ساعة الجمعة',
    time: 'Last hour before Maghrib on Friday',
    description: 'Special hour when dua is answered',
    color: '#3B82F6',
    icon: Star,
    reward: 'Dua is not rejected'
  },
  {
    id: 'asr',
    name: 'Asr',
    arabicName: 'العصر',
    time: 'Afternoon Prayer',
    description: 'Time when angels witness your prayer',
    color: '#F59E0B',
    icon: Clock,
    reward: 'Missed by the hypocrites'
  },
  {
    id: 'maghrib',
    name: 'Maghrib',
    arabicName: 'المغرب',
    time: 'Sunset Prayer',
    description: 'Time of breaking fast and acceptance',
    color: '#EC4899',
    icon: Sunset,
    reward: 'Fasting person\'s dua is answered'
  }
];

export default function BarakahHours({ language }: BarakahHoursProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [capturedHours, setCapturedHours] = useState<string[]>([]);
  const [barakahHours, setBarakahHours] = useLocalStorage<BarakahHour[]>('noor-barakah', []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const captureHour = (hourId: string) => {
    if (capturedHours.includes(hourId)) {
      toast.info(t('alreadyCaptured', language));
      return;
    }

    const hour = barakahTimes.find(h => h.id === hourId);
    if (!hour) return;

    setCapturedHours([...capturedHours, hourId]);
    
    const newBarakahHour: BarakahHour = {
      hour: barakahTimes.findIndex(h => h.id === hourId),
      label: hour.name,
      capturedAt: Date.now(),
      date: new Date().toISOString().split('T')[0],
      productivityScore: 0,
      prayersCompleted: 0,
      tasksCompleted: 0
    };
    
    setBarakahHours([...barakahHours, newBarakahHour]);
    
    toast.success(t('barakahCaptured', language), {
      description: hour.reward,
      icon: '✨'
    });
  };

  const getTodayCaptured = () => {
    const today = new Date().toISOString().split('T')[0];
    return barakahHours.filter(h => h.date === today).length;
  };

  const getWeeklyCaptured = () => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return barakahHours.filter(h => h.capturedAt && h.capturedAt > weekAgo).length;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#D4AF37] to-[#F59E0B] flex items-center justify-center"
        >
          <Star className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white">{t('barakahHours', language)}</h2>
        <p className="text-[#6B7280]">{t('captureBlessedTimes', language)}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card p-4 text-center">
          <Sparkles className="w-6 h-6 mx-auto mb-2 text-[#D4AF37]" />
          <p className="text-2xl font-bold text-white">{getTodayCaptured()}</p>
          <p className="text-xs text-[#6B7280]">{t('today', language)}</p>
        </div>
        <div className="glass-card p-4 text-center">
          <TrendingUp className="w-6 h-6 mx-auto mb-2 text-[#10B981]" />
          <p className="text-2xl font-bold text-white">{getWeeklyCaptured()}</p>
          <p className="text-xs text-[#6B7280]">{t('thisWeek', language)}</p>
        </div>
      </div>

      {/* Current Time */}
      <div className="glass-card p-4 text-center">
        <p className="text-[#6B7280] text-sm mb-1">{t('currentTime', language)}</p>
        <p className="text-3xl font-bold text-white font-mono">
          {currentTime.toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </p>
      </div>

      {/* Barakah Times */}
      <div className="space-y-3">
        <p className="text-sm text-[#6B7280]">{t('tapToCapture', language)}</p>
        {barakahTimes.map((hour) => {
          const Icon = hour.icon;
          const isCaptured = capturedHours.includes(hour.id);
          
          return (
            <motion.button
              key={hour.id}
              onClick={() => captureHour(hour.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full p-4 rounded-xl text-left transition-all ${
                isCaptured
                  ? 'opacity-50'
                  : 'hover:scale-[1.02]'
              }`}
              style={{ 
                backgroundColor: `${hour.color}15`,
                border: `1px solid ${hour.color}30`
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${hour.color}30` }}
                  >
                    <Icon className="w-6 h-6" style={{ color: hour.color }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-white">{hour.name}</h4>
                      <span className="text-sm" style={{ color: hour.color }}>
                        {hour.arabicName}
                      </span>
                    </div>
                    <p className="text-sm text-[#6B7280]">{hour.time}</p>
                    <p className="text-sm text-white mt-1">{hour.description}</p>
                    <p className="text-xs mt-2" style={{ color: hour.color }}>
                      ✨ {hour.reward}
                    </p>
                  </div>
                </div>
                {isCaptured && (
                  <div className="w-8 h-8 rounded-full bg-[#10B981] flex items-center justify-center">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Info */}
      <div className="glass-card p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-[#D4AF37] flex-shrink-0 mt-0.5" />
        <p className="text-sm text-[#6B7280]">
          {t('barakahInfo', language)}
        </p>
      </div>
    </div>
  );
}

// Hook for localStorage
function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value: T) => {
    try {
      setStoredValue(value);
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
}
