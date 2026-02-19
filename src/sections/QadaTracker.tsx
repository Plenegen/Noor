import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Check, 
  Plus, 
  Trash2, 
  Calendar,
  History,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { t, vibrate, playSuccessSound } from '@/lib/utils';
import type { LanguageType } from '@/types';

interface QadaEntry {
  id: string;
  prayer: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  date: string;
  reason?: string;
  completed: boolean;
  completedDate?: string;
}

interface QadaTrackerProps {
  language: LanguageType;
  hapticFeedback: boolean;
}

const prayerLabels = {
  fajr: { en: 'Fajr', ar: 'الفجر', ur: 'فجر' },
  dhuhr: { en: 'Dhuhr', ar: 'الظهر', ur: 'ظہر' },
  asr: { en: 'Asr', ar: 'العصر', ur: 'عصر' },
  maghrib: { en: 'Maghrib', ar: 'المغرب', ur: 'مغرب' },
  isha: { en: 'Isha', ar: 'العشاء', ur: 'عشاء' }
};

const getPrayerName = (prayer: string, lang: LanguageType) => {
  return prayerLabels[prayer as keyof typeof prayerLabels]?.[lang] || 
         prayerLabels[prayer as keyof typeof prayerLabels]?.en || prayer;
};

export default function QadaTracker({ language, hapticFeedback }: QadaTrackerProps) {
  const [entries, setEntries] = useState<QadaEntry[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedPrayer, setSelectedPrayer] = useState<QadaEntry['prayer']>('fajr');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  // Load entries from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('noor-qada-entries');
    if (saved) {
      try {
        setEntries(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading Qada entries:', e);
      }
    }
  }, []);

  // Save entries to localStorage
  useEffect(() => {
    localStorage.setItem('noor-qada-entries', JSON.stringify(entries));
  }, [entries]);

  const addEntry = () => {
    if (!selectedDate) {
      toast.error(t('selectDate', language));
      return;
    }

    const newEntry: QadaEntry = {
      id: Date.now().toString(),
      prayer: selectedPrayer,
      date: selectedDate,
      reason: reason || undefined,
      completed: false
    };

    setEntries(prev => [newEntry, ...prev]);
    setShowAddForm(false);
    setReason('');
    
    if (hapticFeedback) vibrate(10);
    toast.success(t('qadaAdded', language));
  };

  const toggleComplete = (id: string) => {
    setEntries(prev => prev.map(entry => {
      if (entry.id === id) {
        const newCompleted = !entry.completed;
        if (newCompleted) {
          if (hapticFeedback) vibrate(10);
          playSuccessSound();
          toast.success(t('qadaCompleted', language), { icon: '✓' });
        }
        return {
          ...entry,
          completed: newCompleted,
          completedDate: newCompleted ? new Date().toISOString() : undefined
        };
      }
      return entry;
    }));
  };

  const deleteEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
    toast.success(t('qadaDeleted', language));
  };

  const getFilteredEntries = () => {
    switch (filter) {
      case 'pending':
        return entries.filter(e => !e.completed);
      case 'completed':
        return entries.filter(e => e.completed);
      default:
        return entries;
    }
  };

  const pendingCount = entries.filter(e => !e.completed).length;
  const completedCount = entries.filter(e => e.completed).length;

  const getReasonLabel = (r: string) => {
    const reasons: Record<string, Record<LanguageType, string>> = {
      'sleep': { en: 'Overslept', ar: 'نوم', ur: 'نیند' },
      'work': { en: 'Work/Study', ar: 'عمل/دراسة', ur: 'کام/پڑھائی' },
      'travel': { en: 'Traveling', ar: 'سفر', ur: 'سفر' },
      'sick': { en: 'Illness', ar: 'مرض', ur: 'بیماری' },
      'forget': { en: 'Forgot', ar: 'نسيان', ur: 'بھولنا' },
      'other': { en: 'Other', ar: 'أخرى', ur: 'دیگر' }
    };
    return reasons[r]?.[language] || reasons[r]?.en || r;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">{t('qadaTracker', language)}</h1>
          <p className="text-xs text-[#6B7280]">{t('trackMissedPrayers', language)}</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="w-10 h-10 rounded-full bg-[#10B981] flex items-center justify-center hover:bg-[#059669] transition-colors"
        >
          <Plus className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card p-3 text-center">
          <p className="text-2xl font-bold text-[#EF4444]">{pendingCount}</p>
          <p className="text-xs text-[#6B7280]">{t('pending', language)}</p>
        </div>
        <div className="glass-card p-3 text-center">
          <p className="text-2xl font-bold text-[#10B981]">{completedCount}</p>
          <p className="text-xs text-[#6B7280]">{t('completed', language)}</p>
        </div>
      </div>

      {/* Add Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card p-4 space-y-3"
          >
            <h3 className="text-sm font-medium text-white">{t('addMissedPrayer', language)}</h3>
            
            <div>
              <label className="text-xs text-[#6B7280] mb-1 block">{t('prayer', language)}</label>
              <div className="grid grid-cols-5 gap-2">
                {(Object.keys(prayerLabels) as QadaEntry['prayer'][]).map(prayer => (
                  <button
                    key={prayer}
                    onClick={() => setSelectedPrayer(prayer)}
                    className={`p-2 rounded-lg text-xs capitalize transition-colors ${
                      selectedPrayer === prayer 
                        ? 'bg-[#10B981] text-white' 
                        : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
                    }`}
                  >
                    {getPrayerName(prayer, language)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-[#6B7280] mb-1 block">{t('dateMissed', language)}</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#10B981]"
              />
            </div>

            <div>
              <label className="text-xs text-[#6B7280] mb-1 block">{t('reason', language)} ({t('optional', language)})</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#10B981]"
              >
                <option value="" className="bg-[#111D15]">{t('selectReason', language)}</option>
                <option value="sleep" className="bg-[#111D15]">{getReasonLabel('sleep')}</option>
                <option value="work" className="bg-[#111D15]">{getReasonLabel('work')}</option>
                <option value="travel" className="bg-[#111D15]">{getReasonLabel('travel')}</option>
                <option value="sick" className="bg-[#111D15]">{getReasonLabel('sick')}</option>
                <option value="forget" className="bg-[#111D15]">{getReasonLabel('forget')}</option>
                <option value="other" className="bg-[#111D15]">{getReasonLabel('other')}</option>
              </select>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={addEntry}
                className="flex-1 bg-[#10B981] hover:bg-[#059669]"
              >
                {t('add', language)}
              </Button>
              <Button
                onClick={() => setShowAddForm(false)}
                variant="outline"
                className="border-white/10"
              >
                {t('cancel', language)}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {(['all', 'pending', 'completed'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs capitalize transition-colors ${
              filter === f 
                ? 'bg-[#10B981] text-white' 
                : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
            }`}
          >
            {t(f, language)}
          </button>
        ))}
      </div>

      {/* Entries List */}
      <div className="space-y-2">
        {getFilteredEntries().length === 0 ? (
          <div className="glass-card p-8 text-center">
            <History className="w-12 h-12 text-[#6B7280] mx-auto mb-3" />
            <p className="text-sm text-[#6B7280]">{t('noQadaEntries', language)}</p>
            <p className="text-xs text-[#6B7280] mt-1">{t('addMissedPrayerHint', language)}</p>
          </div>
        ) : (
          getFilteredEntries().map((entry, index) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`glass-card p-3 flex items-center gap-3 ${
                entry.completed ? 'opacity-60' : ''
              }`}
            >
              <button
                onClick={() => toggleComplete(entry.id)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  entry.completed 
                    ? 'bg-[#10B981]' 
                    : 'bg-white/5 border border-white/20 hover:bg-white/10'
                }`}
              >
                {entry.completed && <Check className="w-5 h-5 text-white" />}
              </button>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium capitalize ${
                    entry.completed ? 'text-[#6B7280] line-through' : 'text-white'
                  }`}>
                    {getPrayerName(entry.prayer, language)}
                  </span>
                  {entry.reason && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-[#6B7280]">
                      {getReasonLabel(entry.reason)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(entry.date).toLocaleDateString()}</span>
                  {entry.completedDate && (
                    <>
                      <span>•</span>
                      <Check className="w-3 h-3 text-[#10B981]" />
                      <span>{new Date(entry.completedDate).toLocaleDateString()}</span>
                    </>
                  )}
                </div>
              </div>

              <button
                onClick={() => deleteEntry(entry.id)}
                className="p-2 text-[#6B7280] hover:text-[#EF4444] transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))
        )}
      </div>

      {/* Info Card */}
      <div className="glass-card p-3 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-[#D4AF37] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-white">{t('qadaReminder', language)}</p>
          <p className="text-xs text-[#6B7280] mt-1">{t('qadaReminderText', language)}</p>
        </div>
      </div>
    </div>
  );
}
