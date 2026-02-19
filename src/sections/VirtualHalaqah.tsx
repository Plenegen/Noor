import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Plus, 
  BookOpen,
  Calendar,
  Lock,
  Globe,
  Heart,
  Share2,
  Check
} from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType, Halaqah } from '@/types';
import { t } from '@/lib/utils';

interface VirtualHalaqahProps {
  language: LanguageType;
}

const sampleHalaqahs: Halaqah[] = [
  {
    id: '1',
    name: 'Fajr Reflection Circle',
    description: 'Daily morning Quran reflection after Fajr prayer',
    topic: 'Quran Tafsir',
    goal: 'Complete Quran reflection in 30 days',
    schedule: 'Daily after Fajr',
    participants: 24,
    maxParticipants: 50,
    target: 30,
    current: 12,
    isActive: true,
    isPrivate: false,
    hostName: 'Ustadh Ahmad'
  },
  {
    id: '2',
    name: 'Seerah Study Group',
    description: 'Weekly study of the life of Prophet Muhammad ﷺ',
    topic: 'Seerah',
    goal: 'Complete Seerah book study',
    schedule: 'Every Saturday 7PM',
    participants: 156,
    maxParticipants: 200,
    target: 100,
    current: 45,
    isActive: true,
    isPrivate: false,
    hostName: 'Sheikh Ibrahim'
  },
  {
    id: '3',
    name: 'Youth Halaqah',
    description: 'Discussion group for young Muslims on contemporary issues',
    topic: 'Youth Issues',
    goal: 'Youth mentorship program',
    schedule: 'Every Friday 6PM',
    participants: 45,
    maxParticipants: 100,
    target: 50,
    current: 20,
    isActive: true,
    isPrivate: true,
    hostName: 'Brother Yusuf'
  }
];

const topics = [
  'Quran Tafsir',
  'Hadith Study',
  'Fiqh',
  'Aqeedah',
  'Seerah',
  'Youth Issues',
  'Sisters Circle',
  'Arabic Learning'
];

export default function VirtualHalaqah({ language }: VirtualHalaqahProps) {
  const [halaqahs, setHalaqahs] = useState<Halaqah[]>(sampleHalaqahs);
  const [joinedHalaqahs, setJoinedHalaqahs] = useState<string[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [newHalaqah, setNewHalaqah] = useState({
    name: '',
    description: '',
    topic: 'Quran Tafsir',
    schedule: '',
    isPrivate: false
  });

  const handleJoin = (id: string) => {
    if (joinedHalaqahs.includes(id)) {
      setJoinedHalaqahs(joinedHalaqahs.filter(h => h !== id));
      toast.success(t('leftHalaqah', language));
    } else {
      setJoinedHalaqahs([...joinedHalaqahs, id]);
      toast.success(t('joinedHalaqah', language));
    }
  };

  const handleCreate = () => {
    if (!newHalaqah.name.trim() || !newHalaqah.schedule.trim()) {
      toast.error(t('fillAllFields', language));
      return;
    }

    const created: Halaqah = {
      id: Date.now().toString(),
      ...newHalaqah,
      goal: 'Community learning goal',
      participants: 1,
      maxParticipants: 50,
      target: 100,
      current: 1,
      isActive: true,
      hostName: t('you', language)
    };

    setHalaqahs([created, ...halaqahs]);
    setJoinedHalaqahs([...joinedHalaqahs, created.id]);
    setShowCreateModal(false);
    setNewHalaqah({ name: '', description: '', topic: 'Quran Tafsir', schedule: '', isPrivate: false });
    toast.success(t('halaqahCreated', language));
  };

  const filteredHalaqahs = selectedTopic === 'All' 
    ? halaqahs 
    : halaqahs.filter(h => h.topic === selectedTopic);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">{t('virtualHalaqah', language)}</h2>
          <p className="text-[#6B7280]">{t('connectWithCommunity', language)}</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#10B981] text-white hover:bg-[#059669] transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">{t('createHalaqah', language)}</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card p-4 text-center">
          <Users className="w-6 h-6 mx-auto mb-2 text-[#10B981]" />
          <p className="text-2xl font-bold text-white">{halaqahs.length}</p>
          <p className="text-xs text-[#6B7280]">{t('activeHalaqahs', language)}</p>
        </div>
        <div className="glass-card p-4 text-center">
          <Heart className="w-6 h-6 mx-auto mb-2 text-[#D4AF37]" />
          <p className="text-2xl font-bold text-white">{joinedHalaqahs.length}</p>
          <p className="text-xs text-[#6B7280]">{t('joined', language)}</p>
        </div>
        <div className="glass-card p-4 text-center">
          <Globe className="w-6 h-6 mx-auto mb-2 text-[#8B5CF6]" />
          <p className="text-2xl font-bold text-white">{halaqahs.reduce((a, h) => a + h.participants, 0)}</p>
          <p className="text-xs text-[#6B7280]">{t('totalMembers', language)}</p>
        </div>
      </div>

      {/* Topic Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedTopic('All')}
          className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all ${
            selectedTopic === 'All'
              ? 'bg-[#10B981] text-white'
              : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
          }`}
        >
          {t('all', language)}
        </button>
        {topics.map(topic => (
          <button
            key={topic}
            onClick={() => setSelectedTopic(topic)}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all ${
              selectedTopic === topic
                ? 'bg-[#10B981] text-white'
                : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      {/* Halaqah List */}
      <div className="space-y-4">
        <AnimatePresence>
          {filteredHalaqahs.map((halaqah) => {
            const isJoined = joinedHalaqahs.includes(halaqah.id);
            return (
              <motion.div
                key={halaqah.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{halaqah.name}</h3>
                      <p className="text-sm text-[#6B7280]">{halaqah.hostName}</p>
                    </div>
                  </div>
                  {halaqah.isPrivate && (
                    <div className="flex items-center gap-1 text-xs text-[#D4AF37]">
                      <Lock className="w-3 h-3" />
                      <span>{t('private', language)}</span>
                    </div>
                  )}
                </div>

                <p className="text-[#6B7280] text-sm mb-4">{halaqah.description}</p>

                <div className="flex flex-wrap gap-3 text-sm mb-4">
                  <span className="px-3 py-1 rounded-full bg-[#10B981]/20 text-[#10B981]">
                    {halaqah.topic}
                  </span>
                  <span className="flex items-center gap-1 text-[#6B7280]">
                    <Calendar className="w-4 h-4" />
                    {halaqah.schedule}
                  </span>
                  <span className="flex items-center gap-1 text-[#6B7280]">
                    <Users className="w-4 h-4" />
                    {halaqah.participants}/{halaqah.maxParticipants}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleJoin(halaqah.id)}
                    className={`flex-1 py-2 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                      isJoined
                        ? 'bg-white/10 text-white'
                        : 'bg-[#10B981] text-white hover:bg-[#059669]'
                    }`}
                  >
                    {isJoined ? (
                      <>
                        <Check className="w-4 h-4" />
                        {t('joined', language)}
                      </>
                    ) : (
                      <>
                        <Users className="w-4 h-4" />
                        {t('join', language)}
                      </>
                    )}
                  </button>
                  <button className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                    <Share2 className="w-5 h-5 text-[#6B7280]" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreateModal && (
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
              <h3 className="text-xl font-bold text-white">{t('createHalaqah', language)}</h3>

              <input
                type="text"
                placeholder={t('halaqahName', language)}
                value={newHalaqah.name}
                onChange={(e) => setNewHalaqah({ ...newHalaqah, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-[#6B7280] focus:border-[#10B981] focus:outline-none"
              />

              <textarea
                placeholder={t('description', language)}
                value={newHalaqah.description}
                onChange={(e) => setNewHalaqah({ ...newHalaqah, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-[#6B7280] focus:border-[#10B981] focus:outline-none resize-none"
              />

              <select
                value={newHalaqah.topic}
                onChange={(e) => setNewHalaqah({ ...newHalaqah, topic: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-[#10B981] focus:outline-none"
              >
                {topics.map(topic => (
                  <option key={topic} value={topic} className="bg-[#111D15]">{topic}</option>
                ))}
              </select>

              <input
                type="text"
                placeholder={t('schedule', language)}
                value={newHalaqah.schedule}
                onChange={(e) => setNewHalaqah({ ...newHalaqah, schedule: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-[#6B7280] focus:border-[#10B981] focus:outline-none"
              />

              <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newHalaqah.isPrivate}
                  onChange={(e) => setNewHalaqah({ ...newHalaqah, isPrivate: e.target.checked })}
                  className="w-5 h-5 accent-[#10B981]"
                />
                <span className="text-white">{t('makePrivate', language)}</span>
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl bg-white/5 text-white hover:bg-white/10 transition-colors"
                >
                  {t('cancel', language)}
                </button>
                <button
                  onClick={handleCreate}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#10B981] text-white hover:bg-[#059669] transition-colors"
                >
                  {t('create', language)}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
