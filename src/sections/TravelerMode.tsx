import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plane, Info, CheckCircle, AlertCircle, Navigation } from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface TravelerModeProps {
  language: LanguageType;
}

interface PrayerShortening {
  name: string;
  normalRakats: number;
  qasrRakats: number;
  isShortened: boolean;
}

export default function TravelerMode({ language }: TravelerModeProps) {
  const [isTravelerMode, setIsTravelerMode] = useState(false);
  const [travelDistance, setTravelDistance] = useState<number>(0);
  const [travelDuration, setTravelDuration] = useState<number>(0);
  const [showCalculator, setShowCalculator] = useState(false);
  const [completedPrayers, setCompletedPrayers] = useState<string[]>([]);

  // Load saved state
  useEffect(() => {
    const saved = localStorage.getItem('noor-traveler-mode');
    if (saved) {
      const data = JSON.parse(saved);
      setIsTravelerMode(data.active);
      setTravelDistance(data.distance || 0);
      setTravelDuration(data.duration || 0);
      setCompletedPrayers(data.completed || []);
    }
  }, []);

  // Save state
  useEffect(() => {
    localStorage.setItem('noor-traveler-mode', JSON.stringify({
      active: isTravelerMode,
      distance: travelDistance,
      duration: travelDuration,
      completed: completedPrayers
    }));
  }, [isTravelerMode, travelDistance, travelDuration, completedPrayers]);

  const toggleTravelerMode = () => {
    if (!isTravelerMode) {
      setShowCalculator(true);
    } else {
      setIsTravelerMode(false);
      toast.success(t('travelerModeOff', language));
    }
  };

  const activateTravelerMode = () => {
    if (travelDistance >= 80 || travelDuration >= 24) {
      setIsTravelerMode(true);
      setShowCalculator(false);
      toast.success(t('travelerModeOn', language));
    } else {
      toast.error(t('travelRequirementsNotMet', language));
    }
  };

  const prayers: PrayerShortening[] = [
    { name: 'fajr', normalRakats: 2, qasrRakats: 2, isShortened: false },
    { name: 'dhuhr', normalRakats: 4, qasrRakats: 2, isShortened: true },
    { name: 'asr', normalRakats: 4, qasrRakats: 2, isShortened: true },
    { name: 'maghrib', normalRakats: 3, qasrRakats: 3, isShortened: false },
    { name: 'isha', normalRakats: 4, qasrRakats: 2, isShortened: true },
  ];

  const togglePrayerComplete = (prayerName: string) => {
    setCompletedPrayers(prev => 
      prev.includes(prayerName)
        ? prev.filter(p => p !== prayerName)
        : [...prev, prayerName]
    );
  };

  const getPrayerName = (name: string) => {
    return t(name as any, language);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#06B6D4] to-[#0891B2] flex items-center justify-center">
          <Plane className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{t('travelerMode', language)}</h2>
          <p className="text-xs text-[#6B7280]">{t('qasrPrayers', language)}</p>
        </div>
      </div>

      {/* Toggle */}
      <motion.button
        onClick={toggleTravelerMode}
        whileTap={{ scale: 0.98 }}
        className={`w-full glass-card p-4 flex items-center justify-between transition-all ${
          isTravelerMode ? 'border-[#06B6D4] bg-[#06B6D4]/10' : ''
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            isTravelerMode ? 'bg-[#06B6D4]' : 'bg-white/10'
          }`}>
            <Navigation className={`w-5 h-5 ${isTravelerMode ? 'text-white' : 'text-[#6B7280]'}`} />
          </div>
          <div className="text-left">
            <p className="text-sm font-medium text-white">{t('travelerMode', language)}</p>
            <p className="text-xs text-[#6B7280]">
              {isTravelerMode ? t('active', language) : t('inactive', language)}
            </p>
          </div>
        </div>
        <div className={`w-12 h-6 rounded-full p-1 transition-colors ${
          isTravelerMode ? 'bg-[#06B6D4]' : 'bg-white/20'
        }`}>
          <motion.div
            animate={{ x: isTravelerMode ? 24 : 0 }}
            className="w-4 h-4 rounded-full bg-white"
          />
        </div>
      </motion.button>

      {/* Calculator */}
      {showCalculator && !isTravelerMode && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4 space-y-4"
        >
          <h3 className="text-sm font-medium text-white">{t('travelDetails', language)}</h3>
          
          <div>
            <label className="text-xs text-[#6B7280] mb-2 block">
              {t('travelDistance', language)} (km)
            </label>
            <input
              type="number"
              value={travelDistance || ''}
              onChange={(e) => setTravelDistance(Number(e.target.value))}
              placeholder="80+"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
            />
          </div>

          <div>
            <label className="text-xs text-[#6B7280] mb-2 block">
              {t('travelDuration', language)} ({t('hours', language)})
            </label>
            <input
              type="number"
              value={travelDuration || ''}
              onChange={(e) => setTravelDuration(Number(e.target.value))}
              placeholder="24+"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
            />
          </div>

          <div className="p-3 rounded-lg bg-[#06B6D4]/10 border border-[#06B6D4]/30">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-[#06B6D4]" />
              <p className="text-xs text-[#06B6D4]">
                {t('qasrRequirements', language)}
              </p>
            </div>
          </div>

          <button
            onClick={activateTravelerMode}
            className="w-full py-2 rounded-lg bg-[#06B6D4] text-white text-sm font-medium hover:bg-[#0891B2] transition-colors"
          >
            {t('activate', language)}
          </button>
        </motion.div>
      )}

      {/* Active Traveler Mode */}
      {isTravelerMode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          {/* Status Card */}
          <div className="glass-card p-4 border-[#06B6D4]/30">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4 text-[#06B6D4]" />
              <span className="text-xs text-[#06B6D4]">{t('qasrActive', language)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-2 rounded-lg bg-white/5">
                <p className="text-xs text-[#6B7280]">{t('distance', language)}</p>
                <p className="text-lg font-bold text-white">{travelDistance} km</p>
              </div>
              <div className="p-2 rounded-lg bg-white/5">
                <p className="text-xs text-[#6B7280]">{t('duration', language)}</p>
                <p className="text-lg font-bold text-white">{travelDuration}h</p>
              </div>
            </div>
          </div>

          {/* Prayer Guide */}
          <div className="glass-card p-4">
            <h3 className="text-sm font-medium text-white mb-3">{t('prayerGuide', language)}</h3>
            <div className="space-y-2">
              {prayers.map((prayer) => (
                <motion.div
                  key={prayer.name}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => togglePrayerComplete(prayer.name)}
                  className={`p-3 rounded-lg flex items-center justify-between cursor-pointer transition-all ${
                    completedPrayers.includes(prayer.name)
                      ? 'bg-[#10B981]/20 border border-[#10B981]'
                      : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      completedPrayers.includes(prayer.name) ? 'bg-[#10B981]' : 'bg-white/10'
                    }`}>
                      {completedPrayers.includes(prayer.name) ? (
                        <CheckCircle className="w-4 h-4 text-white" />
                      ) : (
                        <span className="text-xs text-[#6B7280]">
                          {prayer.isShortened ? prayer.qasrRakats : prayer.normalRakats}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white capitalize">
                        {getPrayerName(prayer.name)}
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        {prayer.isShortened ? (
                          <span className="text-[#06B6D4]">
                            {prayer.normalRakats} → {prayer.qasrRakats} {t('rakats', language)}
                          </span>
                        ) : (
                          <span>{prayer.normalRakats} {t('rakats', language)} ({t('notShortened', language)})</span>
                        )}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Important Notes */}
          <div className="glass-card p-4">
            <h3 className="text-sm font-medium text-white mb-3">{t('importantNotes', language)}</h3>
            <ul className="space-y-2 text-xs text-[#6B7280]">
              <li className="flex items-start gap-2">
                <span className="text-[#06B6D4]">•</span>
                <span>{t('qasrNote1', language)}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#06B6D4]">•</span>
                <span>{t('qasrNote2', language)}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#06B6D4]">•</span>
                <span>{t('qasrNote3', language)}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#06B6D4]">•</span>
                <span>{t('qasrNote4', language)}</span>
              </li>
            </ul>
          </div>

          {/* Deactivate Button */}
          <button
            onClick={() => {
              setIsTravelerMode(false);
              setCompletedPrayers([]);
              toast.success(t('travelerModeOff', language));
            }}
            className="w-full py-3 rounded-xl bg-white/5 text-white text-sm font-medium hover:bg-white/10 transition-colors"
          >
            {t('deactivateTravelerMode', language)}
          </button>
        </motion.div>
      )}

      {/* Info Card (when inactive) */}
      {!isTravelerMode && !showCalculator && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-4 h-4 text-[#06B6D4]" />
            <span className="text-xs text-[#06B6D4]">{t('aboutQasr', language)}</span>
          </div>
          <p className="text-sm text-white mb-3">
            {language === 'ar'
              ? 'القصر هو تقليل عدد الركعات في الظهر والعصر والعشاء من 4 إلى 2 ركعة للمسافر.'
              : language === 'ur'
              ? 'قصر مسافر کے لیے ظہر، عصر اور عشاء کی رکعتوں کو 4 سے 2 کرنے کی اجازت ہے۔'
              : 'Qasr allows travelers to shorten Dhuhr, Asr, and Isha prayers from 4 to 2 rak\'ahs.'}
          </p>
          <div className="p-3 rounded-lg bg-white/5">
            <p className="text-xs text-[#6B7280]">
              <span className="text-[#06B6D4]">{t('conditions', language)}:</span>{' '}
              {language === 'ar'
                ? 'السفر 80 كم أو أكثر، أو البقاء 24 ساعة أو أكثر'
                : language === 'ur'
                ? '80 کلومیٹر یا زیادہ کا سفر، یا 24 گھنٹے یا زیادہ قیام'
                : 'Travel of 80km or more, or staying 24 hours or more'}
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
