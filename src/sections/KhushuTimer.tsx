import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Sparkles, Heart, Wind, Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface KhushuTimerProps {
  language: LanguageType;
}

type TimerState = 'idle' | 'running' | 'paused' | 'completed';

export default function KhushuTimer({ language }: KhushuTimerProps) {
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes default
  const [selectedDuration, setSelectedDuration] = useState(5);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [completedSessions, setCompletedSessions] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const breathIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const durations = [2, 5, 10, 15, 20];

  // Load completed sessions
  useEffect(() => {
    const saved = localStorage.getItem('noor-khushu-sessions');
    if (saved) {
      setCompletedSessions(Number(saved));
    }
  }, []);

  // Save completed sessions
  useEffect(() => {
    localStorage.setItem('noor-khushu-sessions', completedSessions.toString());
  }, [completedSessions]);

  // Timer countdown
  useEffect(() => {
    if (timerState === 'running' && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            completeSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState, timeLeft]);

  // Breathing exercise
  useEffect(() => {
    if (timerState === 'running') {
      breathIntervalRef.current = setInterval(() => {
        setBreathPhase(prev => {
          if (prev === 'inhale') return 'hold';
          if (prev === 'hold') return 'exhale';
          return 'inhale';
        });
      }, 4000); // 4 seconds per phase
    } else {
      if (breathIntervalRef.current) {
        clearInterval(breathIntervalRef.current);
      }
      setBreathPhase('inhale');
    }

    return () => {
      if (breathIntervalRef.current) {
        clearInterval(breathIntervalRef.current);
      }
    };
  }, [timerState]);

  const startTimer = () => {
    setTimerState('running');
    toast.success(t('khushuStarted', language));
  };

  const pauseTimer = () => {
    setTimerState('paused');
  };

  const resumeTimer = () => {
    setTimerState('running');
  };

  const resetTimer = () => {
    setTimerState('idle');
    setTimeLeft(selectedDuration * 60);
    setBreathPhase('inhale');
  };

  const completeSession = () => {
    setTimerState('completed');
    setCompletedSessions(prev => prev + 1);
    if (soundEnabled) {
      // Play completion sound (simulated)
      toast.success(t('sessionComplete', language));
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getBreathText = () => {
    if (breathPhase === 'inhale') {
      return language === 'ar' ? 'استنشق...' : language === 'ur' ? 'سانس اندر لیں...' : 'Breathe in...';
    }
    if (breathPhase === 'hold') {
      return language === 'ar' ? 'أمسك...' : language === 'ur' ? 'روکیں...' : 'Hold...';
    }
    return language === 'ar' ? 'ازفر...' : language === 'ur' ? 'سانس باہر...' : 'Breathe out...';
  };

  const getBreathColor = () => {
    if (breathPhase === 'inhale') return '#10B981';
    if (breathPhase === 'hold') return '#F59E0B';
    return '#8B5CF6';
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] flex items-center justify-center">
          <Heart className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{t('khushuTimer', language)}</h2>
          <p className="text-xs text-[#6B7280]">{t('focusedPrayer', language)}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#8B5CF6]" />
            <span className="text-sm text-[#6B7280]">{t('completedSessions', language)}</span>
          </div>
          <span className="text-2xl font-bold text-[#8B5CF6]">{completedSessions}</span>
        </div>
      </div>

      {/* Duration Selector (only when idle) */}
      {timerState === 'idle' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4"
        >
          <p className="text-sm text-white mb-3">{t('selectDuration', language)}</p>
          <div className="flex gap-2">
            {durations.map(duration => (
              <button
                key={duration}
                onClick={() => {
                  setSelectedDuration(duration);
                  setTimeLeft(duration * 60);
                }}
                className={`flex-1 py-2 rounded-lg text-sm transition-colors ${
                  selectedDuration === duration
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
                }`}
              >
                {duration} {t('min', language)}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Timer Display */}
      <motion.div
        className="glass-card p-8 text-center relative overflow-hidden"
        style={{
          borderColor: timerState === 'running' ? getBreathColor() : undefined,
          borderWidth: timerState === 'running' ? '2px' : undefined
        }}
      >
        {/* Breathing Animation */}
        {timerState === 'running' && (
          <motion.div
            animate={{
              scale: breathPhase === 'inhale' ? 1.2 : breathPhase === 'hold' ? 1.2 : 1,
              opacity: breathPhase === 'inhale' ? 0.3 : breathPhase === 'hold' ? 0.3 : 0.1
            }}
            transition={{ duration: 4, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-xl"
            style={{ backgroundColor: getBreathColor() }}
          />
        )}

        <div className="relative z-10">
          {/* Time Display */}
          <motion.div
            animate={timerState === 'running' ? {
              scale: breathPhase === 'inhale' ? 1.05 : breathPhase === 'exhale' ? 0.95 : 1
            } : {}}
            transition={{ duration: 4, ease: 'easeInOut' }}
            className="mb-4"
          >
            <span className="text-6xl font-bold text-white font-mono">
              {formatTime(timeLeft)}
            </span>
          </motion.div>

          {/* Breathing Guide */}
          {timerState === 'running' && (
            <motion.div
              key={breathPhase}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center gap-2"
            >
              <Wind className="w-5 h-5" style={{ color: getBreathColor() }} />
              <span className="text-lg" style={{ color: getBreathColor() }}>
                {getBreathText()}
              </span>
            </motion.div>
          )}

          {/* Status */}
          {timerState === 'completed' && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-[#10B981] text-xl font-medium"
            >
              {t('mashaAllah', language)}! 🎉
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Controls */}
      <div className="flex gap-2">
        {timerState === 'idle' && (
          <button
            onClick={startTimer}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] text-white font-medium flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            {t('start', language)}
          </button>
        )}

        {timerState === 'running' && (
          <button
            onClick={pauseTimer}
            className="flex-1 py-3 rounded-xl bg-[#F59E0B] text-white font-medium flex items-center justify-center gap-2"
          >
            <Pause className="w-5 h-5" />
            {t('pause', language)}
          </button>
        )}

        {timerState === 'paused' && (
          <button
            onClick={resumeTimer}
            className="flex-1 py-3 rounded-xl bg-[#10B981] text-white font-medium flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            {t('resume', language)}
          </button>
        )}

        {(timerState === 'running' || timerState === 'paused' || timerState === 'completed') && (
          <button
            onClick={resetTimer}
            className="px-4 py-3 rounded-xl bg-white/5 text-white hover:bg-white/10 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        )}

        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`px-4 py-3 rounded-xl transition-colors ${
            soundEnabled ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-white/5 text-[#6B7280]'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
      </div>

      {/* Tips */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-medium text-white mb-3">{t('khushuTips', language)}</h3>
        <ul className="space-y-2 text-xs text-[#6B7280]">
          <li className="flex items-start gap-2">
            <span className="text-[#8B5CF6]">1.</span>
            <span>{t('khushuTip1', language)}</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#8B5CF6]">2.</span>
            <span>{t('khushuTip2', language)}</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#8B5CF6]">3.</span>
            <span>{t('khushuTip3', language)}</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-[#8B5CF6]">4.</span>
            <span>{t('khushuTip4', language)}</span>
          </li>
        </ul>
      </div>

      {/* About Khushu */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-2 mb-2">
          <Heart className="w-4 h-4 text-[#8B5CF6]" />
          <span className="text-xs text-[#8B5CF6]">{t('whatIsKhushu', language)}</span>
        </div>
        <p className="text-sm text-white">
          {language === 'ar'
            ? 'الخشوع هو حضور القلب والخشية في الصلاة، مع التركيز الكامل على الله.'
            : language === 'ur'
            ? 'خشوع نماز میں قلب کی حاضری اور خوف ہے، اللہ پر مکمل توجہ کے ساتھ۔'
            : 'Khushu is the presence of heart and humility in prayer, with complete focus on Allah.'}
        </p>
      </div>
    </div>
  );
}
