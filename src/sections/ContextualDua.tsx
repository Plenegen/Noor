import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sun, 
  Moon, 
  Utensils, 
  Bed,
  Car,
  Home,
  Briefcase,
  Heart,
  AlertTriangle,
  Copy,
  Check,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface ContextualDuaProps {
  language: LanguageType;
}

interface Dua {
  arabic: string;
  transliteration: string;
  translation: string;
  reference: string;
}

const contextDuas: Record<string, Dua[]> = {
  morning: [
    {
      arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ',
      transliteration: 'Asbahna wa asbahal mulku lillah, walhamdulillah',
      translation: 'We have reached the morning and kingship belongs to Allah, and all praise is for Allah',
      reference: 'Muslim'
    },
    {
      arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ',
      transliteration: 'Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namutu',
      translation: 'O Allah, by You we enter the morning, by You we enter the evening, by You we live, and by You we die',
      reference: 'Tirmidhi'
    }
  ],
  evening: [
    {
      arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ',
      transliteration: 'Amsayna wa amsal mulku lillah walhamdulillah',
      translation: 'We have reached the evening and kingship belongs to Allah, and all praise is for Allah',
      reference: 'Muslim'
    },
    {
      arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ',
      transliteration: 'Bismillahilladhi la yadurru ma ismihi shayun fil-ardi wa la fis-sama',
      translation: 'In the name of Allah with whose name nothing is harmed on earth nor in heaven',
      reference: 'Tirmidhi'
    }
  ],
  eating: [
    {
      arabic: 'بِسْمِ اللَّهِ',
      transliteration: 'Bismillah',
      translation: 'In the name of Allah',
      reference: 'Bukhari & Muslim'
    },
    {
      arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا',
      transliteration: 'Allahumma barik lana fima razaqtana',
      translation: 'O Allah, bless what You have provided for us',
      reference: 'Tirmidhi'
    }
  ],
  sleeping: [
    {
      arabic: 'بِسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
      transliteration: 'Bismika Allahumma amutu wa ahya',
      translation: 'In Your name, O Allah, I die and I live',
      reference: 'Bukhari'
    },
    {
      arabic: 'سُبْحَانَ اللَّهِ',
      transliteration: 'Subhanallah (33x), Alhamdulillah (33x), Allahu Akbar (34x)',
      translation: 'Glory be to Allah, Praise be to Allah, Allah is Greatest',
      reference: 'Bukhari & Muslim'
    }
  ],
  traveling: [
    {
      arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا',
      transliteration: 'Subhanalladhi sakhkhara lana hadha',
      translation: 'Glory be to Him who has subjected this to us',
      reference: 'Quran 43:13-14'
    },
    {
      arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ وَعْثَاءِ السَّفَرِ',
      transliteration: 'Allahumma inni audhu bika min waathaa is-safar',
      translation: 'O Allah, I seek refuge in You from the hardships of travel',
      reference: 'Muslim'
    }
  ],
  home: [
    {
      arabic: 'بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا',
      transliteration: 'Bismillahi walajna, wa bismillahi kharajna',
      translation: 'In the name of Allah we enter, and in the name of Allah we leave',
      reference: 'Abu Dawud'
    },
    {
      arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ الْمَوْلِجِ وَخَيْرَ الْمَخْرَجِ',
      transliteration: 'Allahumma inni asaluka khairal mawliji wa khairal makhraji',
      translation: 'O Allah, I ask You for the best entry and the best exit',
      reference: 'Bukhari'
    }
  ],
  work: [
    {
      arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ',
      transliteration: 'Allahumma inni audhu bika minal hammi wal hazan',
      translation: 'O Allah, I seek refuge in You from anxiety and sorrow',
      reference: 'Bukhari'
    },
    {
      arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',
      transliteration: 'Rabbi ishrah li sadri wa yassir li amri',
      translation: 'My Lord, expand for me my chest and ease for me my task',
      reference: 'Quran 20:25-26'
    }
  ],
  distress: [
    {
      arabic: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
      transliteration: 'La ilaha illa anta subhanaka inni kuntu minaz-zalimin',
      translation: 'There is no god but You, glory be to You, indeed I have been of the wrongdoers',
      reference: 'Quran 21:87'
    },
    {
      arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
      transliteration: 'Hasbunallahu wa ni mal wakil',
      translation: 'Sufficient for us is Allah, and He is the best Disposer of affairs',
      reference: 'Quran 3:173'
    }
  ],
  gratitude: [
    {
      arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      transliteration: 'Alhamdulillahi rabbil alamin',
      translation: 'All praise is due to Allah, Lord of the Worlds',
      reference: 'Quran 1:2'
    },
    {
      arabic: 'اللَّهُمَّ لَكَ الْحَمْدُ كَمَا يَنْبَغِي لِجَلَالِ وَجْهِكَ',
      transliteration: 'Allahumma lakal hamdu kama yanbaghi lijalali wajhika',
      translation: 'O Allah, to You belongs praise as befits the majesty of Your face',
      reference: 'Ibn Majah'
    }
  ]
};

const contexts = [
  { id: 'morning', name: 'Morning', icon: Sun },
  { id: 'evening', name: 'Evening', icon: Moon },
  { id: 'eating', name: 'Eating', icon: Utensils },
  { id: 'sleeping', name: 'Sleeping', icon: Bed },
  { id: 'traveling', name: 'Traveling', icon: Car },
  { id: 'home', name: 'Entering Home', icon: Home },
  { id: 'work', name: 'Work/Study', icon: Briefcase },
  { id: 'distress', name: 'Distress', icon: AlertTriangle },
  { id: 'gratitude', name: 'Gratitude', icon: Heart }
];

export default function ContextualDua({ language }: ContextualDuaProps) {
  const [selectedContext, setSelectedContext] = useState('morning');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Auto-suggest based on time
  useEffect(() => {
    const hour = currentTime.getHours();
    if (hour >= 5 && hour < 12) {
      setSelectedContext('morning');
    } else if (hour >= 18 || hour < 5) {
      setSelectedContext('evening');
    }
  }, []);

  const copyDua = (dua: Dua, index: number) => {
    const text = `${dua.arabic}\n\n${dua.transliteration}\n\n${dua.translation}`;
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success(t('copied', language));
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const currentDuas = contextDuas[selectedContext] || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#10B981] flex items-center justify-center"
        >
          <Sparkles className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white">{t('contextualDua', language)}</h2>
        <p className="text-[#6B7280]">{t('duaForEveryMoment', language)}</p>
      </div>

      {/* Context Selector */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {contexts.map((ctx) => {
          const Icon = ctx.icon;
          return (
            <button
              key={ctx.id}
              onClick={() => setSelectedContext(ctx.id)}
              className={`p-3 rounded-xl transition-all ${
                selectedContext === ctx.id
                  ? 'bg-[#8B5CF6]/30 ring-2 ring-[#8B5CF6]'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <Icon className={`w-5 h-5 mx-auto mb-1 ${
                selectedContext === ctx.id ? 'text-[#8B5CF6]' : 'text-[#6B7280]'
              }`} />
              <span className="text-xs text-white">{ctx.name}</span>
            </button>
          );
        })}
      </div>

      {/* Duas */}
      <div className="space-y-4">
        <AnimatePresence mode="wait">
          {currentDuas.map((dua, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card p-5 space-y-4"
            >
              {/* Arabic */}
              <p className="font-arabic text-xl text-right leading-loose text-white break-words overflow-wrap-anywhere" dir="rtl">
                {dua.arabic}
              </p>

              {/* Transliteration */}
              <p className="text-sm text-[#6B7280] italic">
                {dua.transliteration}
              </p>

              {/* Translation */}
              <p className="text-white">
                {dua.translation}
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-xs text-[#10B981]">{dua.reference}</span>
                <button
                  onClick={() => copyDua(dua, index)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  {copiedIndex === index ? (
                    <Check className="w-4 h-4 text-[#10B981]" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#6B7280]" />
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Tip */}
      <div className="glass-card p-4 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-[#D4AF37] flex-shrink-0 mt-0.5" />
        <p className="text-sm text-[#6B7280]">
          {t('duaTip', language)}
        </p>
      </div>
    </div>
  );
}
