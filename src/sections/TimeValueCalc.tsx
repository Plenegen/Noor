import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Calculator, 
  Clock, 
  TrendingUp, 
  DollarSign,
  Target,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType, TimeValueCalculation } from '@/types';
import { t } from '@/lib/utils';

interface TimeValueCalcProps {
  language: LanguageType;
}

const activityTypes = [
  { id: 'worship', name: 'Worship', multiplier: 1000, color: '#10B981', icon: Sparkles },
  { id: 'learning', name: 'Learning', multiplier: 100, color: '#3B82F6', icon: Target },
  { id: 'work', name: 'Productive Work', multiplier: 10, color: '#D4AF37', icon: TrendingUp },
  { id: 'rest', name: 'Rest/Sleep', multiplier: 1, color: '#8B5CF6', icon: Clock },
  { id: 'entertainment', name: 'Entertainment', multiplier: 0.1, color: '#6B7280', icon: DollarSign },
  { id: 'wasted', name: 'Wasted Time', multiplier: 0, color: '#EF4444', icon: AlertTriangle }
];

export default function TimeValueCalc({ language }: TimeValueCalcProps) {
  const [hourlyRate, setHourlyRate] = useState(20);
  const [hours, setHours] = useState(1);
  const [selectedType, setSelectedType] = useState('worship');
  const [calculations, setCalculations] = useState<TimeValueCalculation[]>([]);

  const calculateValue = () => {
    const activity = activityTypes.find(a => a.id === selectedType);
    if (!activity) return;

    const baseValue = hourlyRate * hours;
    const spiritualValue = baseValue * activity.multiplier;
    
    const calculation: TimeValueCalculation = {
      id: Date.now().toString(),
      activity: activity.name,
      hours,
      hourlyRate,
      baseValue,
      spiritualValue,
      timestamp: Date.now()
    };

    setCalculations([calculation, ...calculations]);
    
    toast.success(t('calculationComplete', language), {
      description: `${activity.name}: $${spiritualValue.toFixed(2)} spiritual value`
    });
  };

  const getInsight = (type: string, hours: number) => {
    switch (type) {
      case 'worship':
        return hours >= 1 
          ? t('excellentWorshipTime', language)
          : t('increaseWorshipTime', language);
      case 'learning':
        return t('knowledgeInvestment', language);
      case 'work':
        return t('productiveWork', language);
      case 'wasted':
        return t('reclaimTime', language);
      default:
        return t('balanceIsKey', language);
    }
  };

  const selectedActivity = activityTypes.find(a => a.id === selectedType);
  const previewValue = hourlyRate * hours * (selectedActivity?.multiplier || 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#D4AF37] to-[#10B981] flex items-center justify-center"
        >
          <Calculator className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white">{t('timeValueCalc', language)}</h2>
        <p className="text-[#6B7280]">{t('calculateTimeValue', language)}</p>
      </div>

      {/* Calculator */}
      <div className="glass-card p-6 space-y-6">
        {/* Hourly Rate */}
        <div className="space-y-2">
          <label className="text-sm text-[#6B7280]">{t('yourHourlyValue', language)}</label>
          <div className="flex items-center gap-3">
            <DollarSign className="w-5 h-5 text-[#10B981]" />
            <input
              type="number"
              min="1"
              value={hourlyRate || ''}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '') {
                  setHourlyRate(0);
                } else {
                  const num = parseInt(val, 10);
                  setHourlyRate(isNaN(num) ? 0 : num);
                }
              }}
              className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-[#10B981] focus:outline-none"
              placeholder="20"
            />
            <span className="text-[#6B7280]">/ {t('hour', language)}</span>
          </div>
        </div>

        {/* Hours Input */}
        <div className="space-y-2">
          <label className="text-sm text-[#6B7280]">{t('timeSpent', language)}</label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="0.5"
              max="8"
              step="0.5"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="flex-1 accent-[#10B981]"
            />
            <span className="text-white font-mono w-16 text-right">{hours}h</span>
          </div>
        </div>

        {/* Activity Type */}
        <div className="space-y-2">
          <label className="text-sm text-[#6B7280]">{t('activityType', language)}</label>
          <div className="grid grid-cols-2 gap-2">
            {activityTypes.map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`p-3 rounded-xl text-left transition-all ${
                    selectedType === type.id
                      ? 'ring-2'
                      : 'bg-white/5 hover:bg-white/10'
                  }`}
                  style={{
                    backgroundColor: selectedType === type.id ? `${type.color}20` : undefined,
                    borderColor: selectedType === type.id ? type.color : undefined
                  }}
                >
                  <Icon className="w-5 h-5 mb-1" style={{ color: type.color }} />
                  <p className="text-sm text-white">{type.name}</p>
                  <p className="text-xs text-[#6B7280]">x{type.multiplier}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Preview */}
        <div className="p-4 rounded-xl bg-white/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#6B7280]">{t('spiritualValue', language)}</span>
            <span className="text-2xl font-bold" style={{ color: selectedActivity?.color }}>
              ${previewValue.toFixed(2)}
            </span>
          </div>
          <p className="text-sm text-[#6B7280]">
            {getInsight(selectedType, hours)}
          </p>
        </div>

        {/* Calculate Button */}
        <button
          onClick={calculateValue}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
        >
          <Calculator className="w-5 h-5" />
          {t('calculate', language)}
        </button>
      </div>

      {/* Recent Calculations */}
      {calculations.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-white">{t('recentCalculations', language)}</h3>
          {calculations.slice(0, 5).map((calc) => {
            const activity = activityTypes.find(a => a.name === calc.activity);
            return (
              <motion.div
                key={calc.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">{calc.activity}</p>
                    <p className="text-sm text-[#6B7280]">
                      {calc.hours}h @ ${calc.hourlyRate}/hr
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold" style={{ color: activity?.color }}>
                      ${calc.spiritualValue.toFixed(2)}
                    </p>
                    <p className="text-xs text-[#6B7280]">{t('spiritualValue', language)}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Wisdom */}
      <div className="glass-card p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-[#D4AF37] flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-white mb-1">{t('timeWisdom', language)}</p>
            <p className="text-sm text-[#6B7280]">
              {t('timeWisdomText', language)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
