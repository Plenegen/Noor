import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Trash2, 
  Check,
  AlertCircle,
  BookOpen
} from 'lucide-react';
import { toast } from 'sonner';
import type { PrayerBlock, LanguageType, PrayerName } from '@/types';
import { t } from '@/lib/utils';

interface PrayerBlocksProps {
  language: LanguageType;
  prayerBlocks: PrayerBlock[];
  setPrayerBlocks: (blocks: PrayerBlock[]) => void;
}

const prayerTimes: { id: PrayerName; name: string; icon: string }[] = [
  { id: 'fajr', name: 'Fajr', icon: '🌅' },
  { id: 'dhuhr', name: 'Dhuhr', icon: '☀️' },
  { id: 'asr', name: 'Asr', icon: '🌤️' },
  { id: 'maghrib', name: 'Maghrib', icon: '🌇' },
  { id: 'isha', name: 'Isha', icon: '🌙' }
];

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function PrayerBlocks({ language, prayerBlocks, setPrayerBlocks }: PrayerBlocksProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPrayer, setSelectedPrayer] = useState<PrayerName>('fajr');
  const [taskName, setTaskName] = useState('');
  const [duration, setDuration] = useState(30);
  const [selectedDays, setSelectedDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);

  const handleAddBlock = () => {
    if (!taskName.trim()) {
      toast.error(t('enterTaskName', language));
      return;
    }

    const newBlock: PrayerBlock = {
      id: Date.now().toString(),
      prayer: selectedPrayer,
      task: taskName,
      duration,
      days: selectedDays,
      createdAt: Date.now()
    };

    setPrayerBlocks([...prayerBlocks, newBlock]);
    setShowAddModal(false);
    setTaskName('');
    setDuration(30);
    toast.success(t('blockAdded', language));
  };

  const handleDeleteBlock = (id: string) => {
    setPrayerBlocks(prayerBlocks.filter(b => b.id !== id));
    toast.success(t('blockDeleted', language));
  };

  const toggleDay = (day: number) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const getBlocksByPrayer = (prayerId: string) => {
    return prayerBlocks.filter(b => b.prayer === prayerId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">{t('salahBlock', language)}</h2>
          <p className="text-[#6B7280]">{t('scheduleAroundPrayer', language)}</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#10B981] text-white hover:bg-[#059669] transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">{t('addBlock', language)}</span>
        </button>
      </div>

      {/* Prayer Time Blocks */}
      <div className="space-y-4">
        {prayerTimes.map((prayer) => {
          const blocks = getBlocksByPrayer(prayer.id);
          return (
            <motion.div
              key={prayer.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-4"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#10B981]/20 flex items-center justify-center text-xl">
                  {prayer.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-white">{t(prayer.id, language)}</h3>
                  <p className="text-sm text-[#6B7280]">
                    {blocks.length} {t('tasksScheduled', language)}
                  </p>
                </div>
              </div>

              {blocks.length > 0 ? (
                <div className="space-y-2">
                  {blocks.map((block) => (
                    <motion.div
                      key={block.id}
                      layout
                      className="flex items-center justify-between p-3 rounded-xl bg-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-4 h-4 text-[#10B981]" />
                        <div>
                          <p className="text-white font-medium">{block.task}</p>
                          <p className="text-xs text-[#6B7280]">
                            {block.duration} {t('minutes', language)} • {block.days.map(d => daysOfWeek[d]).join(', ')}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteBlock(block.id)}
                        className="p-2 rounded-lg hover:bg-red-500/20 text-[#6B7280] hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-[#6B7280]">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">{t('noBlocksYet', language)}</p>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Add Block Modal */}
      <AnimatePresence>
        {showAddModal && (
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
              className="glass-card w-full max-w-md p-6 space-y-6"
            >
              <h3 className="text-xl font-bold text-white">{t('addPrayerBlock', language)}</h3>

              {/* Prayer Selection */}
              <div className="space-y-2">
                <label className="text-sm text-[#6B7280]">{t('selectPrayer', language)}</label>
                <div className="grid grid-cols-5 gap-2">
                  {prayerTimes.map((prayer) => (
                    <button
                      key={prayer.id}
                      onClick={() => setSelectedPrayer(prayer.id)}
                      className={`p-3 rounded-xl text-2xl transition-all ${
                        selectedPrayer === prayer.id
                          ? 'bg-[#10B981]/30 ring-2 ring-[#10B981]'
                          : 'bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      {prayer.icon}
                    </button>
                  ))}
                </div>
              </div>

              {/* Task Name */}
              <div className="space-y-2">
                <label className="text-sm text-[#6B7280]">{t('taskName', language)}</label>
                <input
                  type="text"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder={t('whatWillYouDo', language)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-[#6B7280] focus:border-[#10B981] focus:outline-none"
                />
              </div>

              {/* Duration */}
              <div className="space-y-2">
                <label className="text-sm text-[#6B7280]">{t('duration', language)}</label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="5"
                    max="120"
                    step="5"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="flex-1 accent-[#10B981]"
                  />
                  <span className="text-white font-mono w-16 text-right">{duration}m</span>
                </div>
              </div>

              {/* Days Selection */}
              <div className="space-y-2">
                <label className="text-sm text-[#6B7280]">{t('repeatOn', language)}</label>
                <div className="flex gap-2">
                  {daysOfWeek.map((day, index) => (
                    <button
                      key={day}
                      onClick={() => toggleDay(index)}
                      className={`w-10 h-10 rounded-lg text-xs font-medium transition-all ${
                        selectedDays.includes(index)
                          ? 'bg-[#10B981] text-white'
                          : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
                      }`}
                    >
                      {day[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl bg-white/5 text-white hover:bg-white/10 transition-colors"
                >
                  {t('cancel', language)}
                </button>
                <button
                  onClick={handleAddBlock}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#10B981] text-white hover:bg-[#059669] transition-colors flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  {t('add', language)}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
