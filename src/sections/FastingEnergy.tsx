import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Moon, 
  Sun, 
  Battery, 
  BatteryCharging,
  BatteryWarning,
  Droplets,
  Utensils,
  Bed,
  Activity,
  TrendingUp,
  TrendingDown,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface FastingEnergyProps {
  language: LanguageType;
  prayerTimes?: { fajr: string; maghrib: string };
}

const energyTips = {
  suhoor: [
    'Eat complex carbs (oats, whole grains) for sustained energy',
    'Include protein (eggs, yogurt) to stay full longer',
    'Drink plenty of water - at least 2-3 glasses',
    'Avoid salty foods that cause thirst',
    'Add dates for quick energy and Sunnah practice'
  ],
  morning: [
    'Energy is highest after Suhoor',
    'Best time for focused work and deep tasks',
    'Light exercise is beneficial',
    'Stay in cool environments'
  ],
  afternoon: [
    'Energy naturally dips - take short breaks',
    'Avoid heavy physical activity',
    'Dhikr and Quran reading help maintain focus',
    'Power nap (10-20 min) if possible'
  ],
  evening: [
    'Energy lowest - be patient',
    'Light tasks only',
    'Prepare for Iftar',
    'Make dua - this is accepted time'
  ]
};

export default function FastingEnergy({ language, prayerTimes }: FastingEnergyProps) {
  const [currentHour, setCurrentHour] = useState(new Date().getHours());
  const [energyLevel, setEnergyLevel] = useState(80);
  const [waterIntake, setWaterIntake] = useState(0);
  const [showTips, setShowTips] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const hour = new Date().getHours();
      setCurrentHour(hour);
      
      // Calculate energy based on time of day while fasting
      // 4-8 AM: High (after suhoor)
      // 9-12 PM: Good
      // 1-4 PM: Medium (dip)
      // 5-6 PM: Low
      if (hour >= 4 && hour < 9) setEnergyLevel(90);
      else if (hour >= 9 && hour < 13) setEnergyLevel(75);
      else if (hour >= 13 && hour < 16) setEnergyLevel(50);
      else if (hour >= 16 && hour < 18) setEnergyLevel(30);
      else setEnergyLevel(60);
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const getEnergyPhase = () => {
    if (currentHour >= 4 && currentHour < 9) return 'morning';
    if (currentHour >= 9 && currentHour < 13) return 'lateMorning';
    if (currentHour >= 13 && currentHour < 16) return 'afternoon';
    return 'evening';
  };

  const getEnergyColor = () => {
    if (energyLevel >= 70) return '#10B981';
    if (energyLevel >= 40) return '#D4AF37';
    return '#EF4444';
  };

  const getEnergyIcon = () => {
    if (energyLevel >= 70) return BatteryCharging;
    if (energyLevel >= 40) return Battery;
    return BatteryWarning;
  };

  const EnergyIcon = getEnergyIcon();
  const phase = getEnergyPhase();

  const addWater = () => {
    if (waterIntake < 8) {
      setWaterIntake(waterIntake + 1);
      toast.success(t('waterLogged', language));
    }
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
          <BatteryCharging className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white">{t('fastingEnergy', language)}</h2>
        <p className="text-[#6B7280]">{t('energyForecaster', language)}</p>
      </div>

      {/* Energy Gauge */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <EnergyIcon className="w-8 h-8" style={{ color: getEnergyColor() }} />
            <div>
              <h3 className="font-semibold text-white">{t('currentEnergy', language)}</h3>
              <p className="text-sm text-[#6B7280]">{t(phase, language)}</p>
            </div>
          </div>
          <span className="text-3xl font-bold" style={{ color: getEnergyColor() }}>
            {energyLevel}%
          </span>
        </div>

        {/* Energy Bar */}
        <div className="h-6 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${energyLevel}%` }}
            className="h-full rounded-full transition-all duration-1000"
            style={{ 
              backgroundColor: getEnergyColor(),
              boxShadow: `0 0 20px ${getEnergyColor()}40`
            }}
          />
        </div>

        {/* Phase Indicator */}
        <div className="flex justify-between mt-4 text-xs text-[#6B7280]">
          <div className="text-center">
            <Sun className="w-4 h-4 mx-auto mb-1 text-[#10B981]" />
            <span>{t('suhoor', language)}</span>
          </div>
          <div className="text-center">
            <TrendingUp className="w-4 h-4 mx-auto mb-1 text-[#D4AF37]" />
            <span>{t('peak', language)}</span>
          </div>
          <div className="text-center">
            <TrendingDown className="w-4 h-4 mx-auto mb-1 text-[#F59E0B]" />
            <span>{t('dip', language)}</span>
          </div>
          <div className="text-center">
            <Moon className="w-4 h-4 mx-auto mb-1 text-[#8B5CF6]" />
            <span>{t('iftar', language)}</span>
          </div>
        </div>
      </div>

      {/* Water Tracker */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Droplets className="w-6 h-6 text-[#3B82F6]" />
            <div>
              <h3 className="font-semibold text-white">{t('waterTracker', language)}</h3>
              <p className="text-sm text-[#6B7280]">{t('stayHydrated', language)}</p>
            </div>
          </div>
          <span className="text-xl font-bold text-white">{waterIntake}/8</span>
        </div>

        <div className="flex gap-2 mb-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <button
              key={i}
              onClick={addWater}
              className={`flex-1 h-10 rounded-lg transition-all ${
                i < waterIntake
                  ? 'bg-[#3B82F6]'
                  : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <Droplets className="w-4 h-4 mx-auto text-white" />
            </button>
          ))}
        </div>

        <p className="text-sm text-[#6B7280]">
          {waterIntake >= 8 
            ? t('hydrationGoalMet', language)
            : t('glassesRemaining', language).replace('{count}', String(8 - waterIntake))
          }
        </p>
      </div>

      {/* Energy Tips */}
      <div className="glass-card p-5">
        <button
          onClick={() => setShowTips(!showTips)}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-3">
            <Info className="w-6 h-6 text-[#10B981]" />
            <h3 className="font-semibold text-white">{t('energyTips', language)}</h3>
          </div>
          <span className="text-[#6B7280]">{showTips ? '−' : '+'}</span>
        </button>

        {showTips && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 space-y-4"
          >
            {currentHour >= 4 && currentHour < 7 && (
              <div>
                <h4 className="text-[#10B981] font-medium mb-2 flex items-center gap-2">
                  <Utensils className="w-4 h-4" />
                  {t('suhoorTips', language)}
                </h4>
                <ul className="space-y-1 text-sm text-[#6B7280]">
                  {energyTips.suhoor.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#10B981]">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {currentHour >= 7 && currentHour < 13 && (
              <div>
                <h4 className="text-[#D4AF37] font-medium mb-2 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  {t('morningTips', language)}
                </h4>
                <ul className="space-y-1 text-sm text-[#6B7280]">
                  {energyTips.morning.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#D4AF37]">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {currentHour >= 13 && currentHour < 16 && (
              <div>
                <h4 className="text-[#F59E0B] font-medium mb-2 flex items-center gap-2">
                  <Bed className="w-4 h-4" />
                  {t('afternoonTips', language)}
                </h4>
                <ul className="space-y-1 text-sm text-[#6B7280]">
                  {energyTips.afternoon.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#F59E0B]">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {currentHour >= 16 && currentHour < 19 && (
              <div>
                <h4 className="text-[#8B5CF6] font-medium mb-2 flex items-center gap-2">
                  <Moon className="w-4 h-4" />
                  {t('eveningTips', language)}
                </h4>
                <ul className="space-y-1 text-sm text-[#6B7280]">
                  {energyTips.evening.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#8B5CF6]">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Prayer Times */}
      {prayerTimes && (
        <div className="glass-card p-4">
          <h3 className="font-semibold text-white mb-3">{t('todaysFasting', language)}</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-xl bg-[#10B981]/10">
              <p className="text-sm text-[#6B7280]">{t('suhoorEnds', language)}</p>
              <p className="text-xl font-bold text-[#10B981]">{prayerTimes.fajr}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#8B5CF6]/10">
              <p className="text-sm text-[#6B7280]">{t('iftarTime', language)}</p>
              <p className="text-xl font-bold text-[#8B5CF6]">{prayerTimes.maghrib}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
