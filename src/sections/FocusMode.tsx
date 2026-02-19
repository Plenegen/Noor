import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Focus, 
  Play, 
  Pause, 
  RotateCcw, 
  VolumeX,
  Wind,
  Waves,
  CloudRain,
  Flame,
  Check,
  X,
  Trophy,
  Timer
} from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType, FocusSession, Soundscape } from '@/types';
import { t } from '@/lib/utils';

interface FocusModeProps {
  language: LanguageType;
}

const soundscapes: Soundscape[] = [
  { id: 'silence', name: 'Silence', icon: VolumeX, url: '', category: 'ambient' },
  { id: 'nature', name: 'Nature', icon: Wind, url: '', category: 'nature' },
  { id: 'ocean', name: 'Ocean', icon: Waves, url: '', category: 'nature' },
  { id: 'rain', name: 'Rain', icon: CloudRain, url: '', category: 'nature' },
  { id: 'fire', name: 'Fireplace', icon: Flame, url: '', category: 'ambient' }
];

const focusPresets = [
  { name: 'Khushu Prayer', duration: 15, description: 'Deep focus for prayer' },
  { name: 'Quran Reading', duration: 30, description: 'Focused Quran study' },
  { name: 'Dhikr Session', duration: 20, description: 'Remembrance of Allah' },
  { name: 'Deep Work', duration: 45, description: 'Productive work session' },
  { name: 'Custom', duration: 0, description: 'Set your own time' }
];

export default function FocusMode({ language }: FocusModeProps) {
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [initialTime, setInitialTime] = useState(25 * 60);
  const [selectedSound, setSelectedSound] = useState('silence');
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [customMinutes, setCustomMinutes] = useState(25);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [totalFocusTime, setTotalFocusTime] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      completeSession();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, timeLeft]);

  const completeSession = () => {
    setIsActive(false);
    setSessionsCompleted(prev => prev + 1);
    setTotalFocusTime(prev => prev + initialTime);
    
    // Save session
    const session: FocusSession = {
      id: Date.now().toString(),
      type: 'quran',
      duration: initialTime,
      startTime: Date.now() - initialTime * 1000,
      endTime: Date.now(),
      soundscape: selectedSound,
      distractionsBlocked: 0,
      completed: true
    };
    
    const savedSessions = JSON.parse(localStorage.getItem('noor-focus-sessions') || '[]');
    localStorage.setItem('noor-focus-sessions', JSON.stringify([...savedSessions, session]));
    
    toast.success(t('focusComplete', language), {
      description: t('greatJob', language),
      icon: '🎉'
    });
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(initialTime);
  };

  const selectPreset = (preset: typeof focusPresets[0]) => {
    if (preset.name === 'Custom') {
      setTimeLeft(customMinutes * 60);
      setInitialTime(customMinutes * 60);
    } else {
      setTimeLeft(preset.duration * 60);
      setInitialTime(preset.duration * 60);
    }
    setShowPresetModal(false);
    toast.success(`${t('presetSelected', language)}: ${preset.name}`);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((initialTime - timeLeft) / initialTime) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#10B981] flex items-center justify-center"
        >
          <Focus className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white">{t('digitalMujahid', language)}</h2>
        <p className="text-[#6B7280]">{t('focusModeDescription', language)}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card p-4 text-center">
          <Trophy className="w-6 h-6 mx-auto mb-2 text-[#D4AF37]" />
          <p className="text-2xl font-bold text-white">{sessionsCompleted}</p>
          <p className="text-xs text-[#6B7280]">{t('sessionsCompleted', language)}</p>
        </div>
        <div className="glass-card p-4 text-center">
          <Timer className="w-6 h-6 mx-auto mb-2 text-[#10B981]" />
          <p className="text-2xl font-bold text-white">{Math.floor(totalFocusTime / 60)}m</p>
          <p className="text-xs text-[#6B7280]">{t('totalFocusTime', language)}</p>
        </div>
      </div>

      {/* Timer Circle */}
      <div className="relative flex items-center justify-center py-8">
        {/* Outer Ring */}
        <svg className="w-64 h-64 transform -rotate-90">
          <circle
            cx="128"
            cy="128"
            r="120"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
          />
          <motion.circle
            cx="128"
            cy="128"
            r="120"
            fill="none"
            stroke="#10B981"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 120}`}
            strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
            initial={{ strokeDashoffset: `${2 * Math.PI * 120}` }}
            animate={{ strokeDashoffset: `${2 * Math.PI * 120 * (1 - progress / 100)}` }}
            transition={{ duration: 0.5 }}
          />
        </svg>

        {/* Timer Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span 
            className="text-5xl font-bold text-white font-mono"
            key={timeLeft}
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
          >
            {formatTime(timeLeft)}
          </motion.span>
          <p className="text-[#6B7280] mt-2">
            {isActive ? t('focusing', language) : t('readyToFocus', language)}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={resetTimer}
          className="w-14 h-14 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
        >
          <RotateCcw className="w-6 h-6 text-[#6B7280]" />
        </button>

        <button
          onClick={toggleTimer}
          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
            isActive
              ? 'bg-red-500/20 hover:bg-red-500/30'
              : 'bg-[#10B981] hover:bg-[#059669]'
          }`}
        >
          {isActive ? (
            <Pause className="w-10 h-10 text-red-400" />
          ) : (
            <Play className="w-10 h-10 text-white ml-1" />
          )}
        </button>

        <button
          onClick={() => setShowPresetModal(true)}
          className="w-14 h-14 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
        >
          <Timer className="w-6 h-6 text-[#6B7280]" />
        </button>
      </div>

      {/* Soundscape Selector */}
      <div className="glass-card p-4">
        <p className="text-sm text-[#6B7280] mb-3">{t('soundscape', language)}</p>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {soundscapes.map((sound) => {
            const Icon = sound.icon;
            return (
              <button
                key={sound.id}
                onClick={() => setSelectedSound(sound.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  selectedSound === sound.id
                    ? 'bg-[#10B981]/30 ring-2 ring-[#10B981] text-white'
                    : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm">{sound.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Focus Tips */}
      <div className="glass-card p-4 space-y-2">
        <p className="font-semibold text-white">{t('focusTips', language)}</p>
        <ul className="space-y-1 text-sm text-[#6B7280]">
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" />
            <span>{t('focusTip1', language)}</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" />
            <span>{t('focusTip2', language)}</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" />
            <span>{t('focusTip3', language)}</span>
          </li>
        </ul>
      </div>

      {/* Preset Modal */}
      <AnimatePresence>
        {showPresetModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-md p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">{t('selectPreset', language)}</h3>
                <button
                  onClick={() => setShowPresetModal(false)}
                  className="p-2 rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5 text-[#6B7280]" />
                </button>
              </div>

              <div className="space-y-2">
                {focusPresets.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => selectPreset(preset)}
                    className="w-full p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-left"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-white">{preset.name}</p>
                        <p className="text-sm text-[#6B7280]">{preset.description}</p>
                      </div>
                      <span className="text-[#10B981] font-mono">
                        {preset.duration > 0 ? `${preset.duration}m` : 'Custom'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Custom Time Input */}
              <div className="pt-4 border-t border-white/10">
                <label className="text-sm text-[#6B7280] mb-2 block">{t('customMinutes', language)}</label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="5"
                    max="120"
                    step="5"
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(Number(e.target.value))}
                    className="flex-1 accent-[#10B981]"
                  />
                  <span className="text-white font-mono w-16 text-right">{customMinutes}m</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
