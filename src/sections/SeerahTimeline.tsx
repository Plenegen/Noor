import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Calendar, MapPin, ChevronDown, ChevronUp, Sparkles, Info } from 'lucide-react';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface SeerahTimelineProps {
  language: LanguageType;
}

interface TimelineEvent {
  id: number;
  year: string;
  age: string;
  title: {
    en: string;
    ar: string;
    ur: string;
  };
  description: {
    en: string;
    ar: string;
    ur: string;
  };
  location: {
    en: string;
    ar: string;
    ur: string;
  };
  category: 'birth' | 'childhood' | 'youth' | 'prophethood' | 'migration' | 'madinah' | 'death';
  significance: {
    en: string;
    ar: string;
    ur: string;
  };
}

const timelineEvents: TimelineEvent[] = [
  {
    id: 1,
    year: '570 CE',
    age: '0',
    title: {
      en: 'Birth of Prophet Muhammad (PBUH)',
      ar: 'مولد النبي محمد ﷺ',
      ur: 'نبی محمد ﷺ کی ولادت'
    },
    description: {
      en: 'Born in Mecca on Monday, 12th Rabi\' al-Awwal, in the Year of the Elephant.',
      ar: 'وُلد في مكة يوم الاثنين 12 ربيع الأول في عام الفيل.',
      ur: 'مکہ میں پیر کے دن 12 ربیع الاول کو سال فیل میں پیدا ہوئے۔'
    },
    location: {
      en: 'Mecca',
      ar: 'مكة المكرمة',
      ur: 'مکہ مکرمہ'
    },
    category: 'birth',
    significance: {
      en: 'The most blessed birth in human history.',
      ar: 'أكثر مولد مبارك في تاريخ البشرية.',
      ur: 'انسانی تاریخ میں سب سے زیادہ مبارک ولادت۔'
    }
  },
  {
    id: 2,
    year: '575 CE',
    age: '5',
    title: {
      en: 'Death of Mother Amina',
      ar: 'وفاة الأم آمنة',
      ur: 'والدہ آمنہ کا انتقال'
    },
    description: {
      en: 'Prophet Muhammad\'s mother Amina passed away at Al-Abwa while returning from Medina.',
      ar: 'توفيت أم النبي محمد آمنة في الأبواء أثناء عودتها من المدينة.',
      ur: 'نبی محمد ﷺ کی والدہ آمنہ کا انتقال ابواء میں مدینہ سے واپسی کے دوران ہوا۔'
    },
    location: {
      en: 'Al-Abwa',
      ar: 'الأبواء',
      ur: 'ابواء'
    },
    category: 'childhood',
    significance: {
      en: 'Orphaned at a young age, showing Allah\'s protection.',
      ar: 'يتيم في سن مبكرة، مما يظهر حماية الله.',
      ur: 'چھوٹی عمر میں یتیم، اللہ کی حفاظت کا مظاہرہ۔'
    }
  },
  {
    id: 3,
    year: '578 CE',
    age: '8',
    title: {
      en: 'Death of Grandfather Abdul Muttalib',
      ar: 'وفاة الجد عبد المطلب',
      ur: 'دادا عبد المطلب کا انتقال'
    },
    description: {
      en: 'His grandfather Abdul Muttalib passed away. Custody was given to his uncle Abu Talib.',
      ar: 'توفي جده عبد المطلب. وتم تسليم الرعاية إلى عمه أبي طالب.',
      ur: 'ان کے دادا عبد المطلب کا انتقال ہوا۔ کفالت ان کے چچا ابو طالب کو دی گئی۔'
    },
    location: {
      en: 'Mecca',
      ar: 'مكة',
      ur: 'مکہ'
    },
    category: 'childhood',
    significance: {
      en: 'Raised by his uncle who protected him throughout his life.',
      ar: 'نشأ في رعاية عمه الذي حماه طوال حياته.',
      ur: 'اپنے چچا کی کفالت میں پلے بڑھے جنہوں نے زندگی بھر ان کی حفاظت کی۔'
    }
  },
  {
    id: 4,
    year: '582 CE',
    age: '12',
    title: {
      en: 'First Journey to Syria',
      ar: 'أول رحلة إلى الشام',
      ur: 'شام کی پہلی سفر'
    },
    description: {
      en: 'Traveled to Syria with his uncle Abu Talib on a trade journey. Met the monk Bahira.',
      ar: 'سافر إلى الشام مع عمه أبي طالب في رحلة تجارة. التقى بالراهب بحيرا.',
      ur: 'تجارت کے سفر میں اپنے چچا ابو طalib کے ساتھ شام گئے۔ راہب بحیرا سے ملاقات۔'
    },
    location: {
      en: 'Syria (Busra)',
      ar: 'الشام (بصرى)',
      ur: 'شام (بصرى)'
    },
    category: 'youth',
    significance: {
      en: 'Bahira recognized the signs of prophethood in him.',
      ar: 'تعرف بحيرا على علامات النبوة فيه.',
      ur: 'بحیرا نے ان میں نبوت کی نشانیاں پہچان لیں۔'
    }
  },
  {
    id: 5,
    year: '595 CE',
    age: '25',
    title: {
      en: 'Marriage to Khadijah (RA)',
      ar: 'الزواج من خديجة رضي الله عنها',
      ur: 'خدیجہ رضی اللہ عنہا سے شادی'
    },
    description: {
      en: 'Married Khadijah bint Khuwaylid, a noble businesswoman of Mecca.',
      ar: 'تزوج خديجة بنت خويلد، سيدة أعمال نبيلة في مكة.',
      ur: 'مکہ کی معزز تاجرہ خدیجہ بنت خویلد سے شادی۔'
    },
    location: {
      en: 'Mecca',
      ar: 'مكة',
      ur: 'مکہ'
    },
    category: 'youth',
    significance: {
      en: 'Khadijah was the first to believe in him and supported him throughout.',
      ar: 'كانت خديجة أول من آمن به ودعمته طوال حياته.',
      ur: 'خدیجہ پہلی شخص تھیں جنہوں نے ان پر ایمان لایا اور زندگی بھر تعاون کیا۔'
    }
  },
  {
    id: 6,
    year: '610 CE',
    age: '40',
    title: {
      en: 'First Revelation in Cave Hira',
      ar: 'أول وحي في غار حراء',
      ur: 'غار حرا میں پہلی وحی'
    },
    description: {
      en: 'Received the first revelation from Angel Jibril in Cave Hira: "Read in the name of your Lord..."',
      ar: 'تسلم أول وحي من الملك جبريل في غار حراء: "اقرأ باسم ربك..."',
      ur: 'غار حرا میں فرشتہ جبرائیل سے پہلی وحی موصول ہوئی: "اپنے رب کے نام سے پڑھ..."'
    },
    location: {
      en: 'Cave Hira, Mecca',
      ar: 'غار حراء، مكة',
      ur: 'غار حرا، مکہ'
    },
    category: 'prophethood',
    significance: {
      en: 'The beginning of his mission as the final Prophet.',
      ar: 'بداية مهمته كخاتم الأنبياء.',
      ur: 'آخری نبی کے طور پر ان کے مشن کا آغاز۔'
    }
  },
  {
    id: 7,
    year: '613 CE',
    age: '43',
    title: {
      en: 'Public Preaching Begins',
      ar: 'بداية الدعوة العلنية',
      ur: 'عوامی دعوت کا آغاز'
    },
    description: {
      en: 'Started preaching Islam publicly on Mount Safa, inviting people to worship One Allah.',
      ar: 'بدأ الدعوة إلى الإسلام علنياً على جبل الصفا، داعياً الناس لعبادة الله الواحد.',
      ur: 'جبل صفا پر عوامی طور پر اسلام کی دعوت شروع کی، لوگوں کو ایک اللہ کی عبادت کی دعوت دی۔'
    },
    location: {
      en: 'Mount Safa, Mecca',
      ar: 'جبل الصفا، مكة',
      ur: 'جبل صفا، مکہ'
    },
    category: 'prophethood',
    significance: {
      en: 'The message of Islam was proclaimed openly.',
      ar: 'أُعلن عن رسالة الإسلام علناً.',
      ur: 'اسلام کا پیغام علانیہ proclaimed کیا گیا۔'
    }
  },
  {
    id: 8,
    year: '615 CE',
    age: '45',
    title: {
      en: 'Migration to Abyssinia',
      ar: 'الهجرة إلى الحبشة',
      ur: 'حبشہ کی ہجرت'
    },
    description: {
      en: 'First group of Muslims migrated to Abyssinia (Ethiopia) seeking protection from persecution.',
      ar: 'هاجر أول مجموعة من المسلمين إلى الحبشة (إثيوبيا) طلباً للحماية من الاضطهاد.',
      ur: 'مسلمانوں کا پہلا گروہ حبشہ (ایتھوپیا) ہجرت کر گیا، ظلم و ستم سے بچاؤ کے لیے۔'
    },
    location: {
      en: 'Abyssinia (Ethiopia)',
      ar: 'الحبشة (إثيوبيا)',
      ur: 'حبشہ (ایتھوپیا)'
    },
    category: 'prophethood',
    significance: {
      en: 'First migration in Islam, showing the value of seeking safety.',
      ar: 'أول هجرة في الإسلام، تظهر قيمة طلب الأمان.',
      ur: 'اسلام میں پہلی ہجرت، حفاظت طلب کرنے کی اہمیت ظاہر کرتی ہے۔'
    }
  },
  {
    id: 9,
    year: '619 CE',
    age: '49',
    title: {
      en: 'Year of Sorrow',
      ar: 'عام الحزن',
      ur: 'غم کا سال'
    },
    description: {
      en: 'Death of his beloved wife Khadijah (RA) and his protective uncle Abu Talib.',
      ar: 'وفاة زوجته المحبوبة خديجة رضي الله عنها وعمه الحامي أبي طالب.',
      ur: 'ان کی پیاری بیوی خدیجہ رضی اللہ عنہا اور ان کے حامی چچا ابو طالب کا انتقال۔'
    },
    location: {
      en: 'Mecca',
      ar: 'مكة',
      ur: 'مکہ'
    },
    category: 'prophethood',
    significance: {
      en: 'The greatest personal loss in his life.',
      ar: 'أعظم خسارة شخصية في حياته.',
      ur: 'ان کی زندگی میں سب سے بڑا ذاتی نقصان۔'
    }
  },
  {
    id: 10,
    year: '621 CE',
    age: '51',
    title: {
      en: 'Night Journey & Ascension (Isra & Miraj)',
      ar: 'الإسراء والمعراج',
      ur: 'اسراء و معراج'
    },
    description: {
      en: 'Journeyed from Mecca to Jerusalem, then ascended through the heavens, meeting previous prophets and receiving the command for 5 daily prayers.',
      ar: 'سافر من مكة إلى القدس، ثم عرج عبر السماوات، ملتقياً الأنبياء السابقين وتسلم أمر الصلوات الخمس.',
      ur: 'مکہ سے بیت المقدس کا سفر، پھر آسمانوں پر معراج، سابقہ انبیاء سے ملاقات اور 5 نمازوں کا حکم موصول ہوا۔'
    },
    location: {
      en: 'Jerusalem & Heavens',
      ar: 'القدس والسماوات',
      ur: 'بیت المقدس اور آسمان'
    },
    category: 'prophethood',
    significance: {
      en: 'A miraculous journey showing Allah\'s power and the importance of prayer.',
      ar: 'رحلة معجزة تظهر قدرة الله وأهمية الصلاة.',
      ur: 'ایک معجزاتی سفر جو اللہ کی قدرت اور نماز کی اہمیت ظاہر کرتا ہے۔'
    }
  },
  {
    id: 11,
    year: '622 CE',
    age: '52',
    title: {
      en: 'Migration to Medina (Hijrah)',
      ar: 'الهجرة إلى المدينة',
      ur: 'مدینہ کی ہجرت'
    },
    description: {
      en: 'Left Mecca with Abu Bakr (RA) and migrated to Medina, marking the beginning of the Islamic calendar.',
      ar: 'غادر مكة مع أبي بكر رضي الله عنه وهاجر إلى المدينة، مما يمثل بداية التقويم الإسلامي.',
      ur: 'ابو بکر رضی اللہ عنہ کے ساتھ مکہ چھوڑا اور مدینہ ہجرت کی، اسلامی کیلنڈر کا آغاز۔'
    },
    location: {
      en: 'Medina',
      ar: 'المدينة المنورة',
      ur: 'مدینہ منورہ'
    },
    category: 'migration',
    significance: {
      en: 'The most important migration in Islamic history, establishing the first Islamic state.',
      ar: 'أهم هجرة في التاريخ الإسلامي، أسست أول دولة إسلامية.',
      ur: 'اسلامی تاریخ میں سب سے اہم ہجرت، پہلی اسلامی ریاست کا قیام۔'
    }
  },
  {
    id: 12,
    year: '624 CE',
    age: '54',
    title: {
      en: 'Battle of Badr',
      ar: 'غزوة بدر',
      ur: 'جنگ بدر'
    },
    description: {
      en: 'First major battle between Muslims and Quraysh. 313 Muslims defeated 1000 Quraysh with Allah\'s help.',
      ar: 'أول معركة كبرى بين المسلمين وقريش. 313 مسلماً هزموا 1000 من قريش بمساعدة الله.',
      ur: 'مسلمانوں اور قریش کے درمیان پہلی بڑی جنگ۔ 313 مسلمانوں نے اللہ کی مدد سے 1000 قریش کو شکست دی۔'
    },
    location: {
      en: 'Badr',
      ar: 'بدر',
      ur: 'بدر'
    },
    category: 'madinah',
    significance: {
      en: 'A miraculous victory showing Allah\'s support for the believers.',
      ar: 'انتصار معجزة يظهر نصرة الله للمؤمنين.',
      ur: 'ایک معجزاتی فتح جو مؤمنین کے لیے اللہ کی نصرت ظاہر کرتی ہے۔'
    }
  },
  {
    id: 13,
    year: '630 CE',
    age: '60',
    title: {
      en: 'Conquest of Mecca',
      ar: 'فتح مكة',
      ur: 'فتح مکہ'
    },
    description: {
      en: 'Entered Mecca with 10,000 Muslims, forgiving his enemies and destroying the idols in the Kaaba.',
      ar: 'دخل مكة بـ 10000 مسلم، معافياً أعداءه ومهدماً الأصنام في الكعبة.',
      ur: '10,000 مسلمانوں کے ساتھ مکہ میں داخل ہوئے، دشمنوں کو معاف کیا اور کعبہ میں بت توڑے۔'
    },
    location: {
      en: 'Mecca',
      ar: 'مكة المكرمة',
      ur: 'مکہ مکرمہ'
    },
    category: 'madinah',
    significance: {
      en: 'The city that rejected him was conquered peacefully, showing his mercy.',
      ar: 'المدينة التي رفضته فُتحت بسلام، مما يظهر رحمته.',
      ur: 'شہر جس نے ان کو مسترد کیا تھا، امن سے فتح ہوا، ان کی رحمت ظاہر کرتا ہے۔'
    }
  },
  {
    id: 14,
    year: '632 CE',
    age: '63',
    title: {
      en: 'Farewell Pilgrimage',
      ar: 'حجة الوداع',
      ur: 'حجۃ الوداع'
    },
    description: {
      en: 'Performed his only and final Hajj, delivering the historic Farewell Sermon at Mount Arafat.',
      ar: 'أدى حجه الوحيد والأخير، ملقياً خطبة الوداع التاريخية في جبل عرفات.',
      ur: 'اپنا واحد اور آخری حج ادا کیا، جبل عرفات پر تاریخی خطبہ حجۃ الوداع دیا۔'
    },
    location: {
      en: 'Mecca & Arafat',
      ar: 'مكة وعرفات',
      ur: 'مکہ اور عرفات'
    },
    category: 'madinah',
    significance: {
      en: 'His final message to all Muslims, emphasizing equality and justice.',
      ar: 'رسالته الأخيرة لجميع المسلمين، مؤكداً على المساواة والعدالة.',
      ur: 'تمام مسلمانوں کے لیے ان کا آخری پیغام، مساوات اور انصاف پر زور۔'
    }
  },
  {
    id: 15,
    year: '632 CE',
    age: '63',
    title: {
      en: 'Return to Allah',
      ar: 'العودة إلى الله',
      ur: 'اللہ کو لوٹنا'
    },
    description: {
      en: 'Passed away on Monday, 12th Rabi\' al-Awwal, in Medina. Buried in his house, now part of Masjid an-Nabawi.',
      ar: 'توفي يوم الاثنين 12 ربيع الأول في المدينة. دُفن في بيته، وهو الآن جزء من المسجد النبوي.',
      ur: 'پیر کے دن 12 ربیع الاول کو مدینہ میں وفات پائی۔ اپنے گھر میں دفن، جو اب مسجد نبوی کا حصہ ہے۔'
    },
    location: {
      en: 'Medina',
      ar: 'المدينة المنورة',
      ur: 'مدینہ منورہ'
    },
    category: 'death',
    significance: {
      en: 'The completion of his mission, leaving behind the Quran and Sunnah.',
      ar: 'إكمال مهمته، تاركاً القرآن والسنة.',
      ur: 'ان کے مشن کی تکمیل، قرآن اور سنت چھوڑ کر۔'
    }
  }
];

const categoryColors: Record<string, string> = {
  birth: '#10B981',
  childhood: '#60A5FA',
  youth: '#8B5CF6',
  prophethood: '#F59E0B',
  migration: '#EF4444',
  madinah: '#D4AF37',
  death: '#6B7280'
};

export default function SeerahTimeline({ language }: SeerahTimelineProps) {
  const [expandedEvent, setExpandedEvent] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredEvents = selectedCategory
    ? timelineEvents.filter(e => e.category === selectedCategory)
    : timelineEvents;

  const toggleEvent = (id: number) => {
    setExpandedEvent(expandedEvent === id ? null : id);
  };

  const categories = [
    { id: 'birth', label: { en: 'Birth', ar: 'الميلاد', ur: 'ولادت' } },
    { id: 'childhood', label: { en: 'Childhood', ar: 'الطفولة', ur: 'بچپن' } },
    { id: 'youth', label: { en: 'Youth', ar: 'الشباب', ur: 'جوانی' } },
    { id: 'prophethood', label: { en: 'Prophethood', ar: 'النبوة', ur: 'نبوت' } },
    { id: 'migration', label: { en: 'Migration', ar: 'الهجرة', ur: 'ہجرت' } },
    { id: 'madinah', label: { en: 'Madinah', ar: 'المدينة', ur: 'مدینہ' } },
    { id: 'death', label: { en: 'Death', ar: 'الوفاة', ur: 'وفات' } }
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#B8941F] flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-black" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{t('seerahTimeline', language)}</h2>
          <p className="text-xs text-[#6B7280]">{t('lifeOfProphet', language)}</p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
            selectedCategory === null ? 'bg-[#D4AF37] text-black' : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
          }`}
        >
          {t('all', language)}
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className="px-3 py-1.5 rounded-lg text-xs transition-colors"
            style={{
              backgroundColor: selectedCategory === cat.id ? categoryColors[cat.id] : 'rgba(255,255,255,0.05)',
              color: selectedCategory === cat.id ? '#000' : '#6B7280'
            }}
          >
            {cat.label[language] || cat.label.en}
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#D4AF37] via-[#10B981] to-[#8B5CF6]" />

        {/* Events */}
        <div className="space-y-3">
          {filteredEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="relative pl-10"
            >
              {/* Timeline Dot */}
              <div
                className="absolute left-2 top-3 w-4 h-4 rounded-full border-2 border-[#111D15]"
                style={{ backgroundColor: categoryColors[event.category] }}
              />

              {/* Event Card */}
              <div
                className="glass-card overflow-hidden cursor-pointer transition-all hover:bg-white/5"
                onClick={() => toggleEvent(event.id)}
              >
                <div className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3 h-3 text-[#6B7280]" />
                      <span className="text-xs text-[#D4AF37]">{event.year}</span>
                      <span className="text-xs text-[#6B7280]">•</span>
                      <span className="text-xs text-[#6B7280]">{event.age} {t('years', language)}</span>
                    </div>
                    {expandedEvent === event.id ? (
                      <ChevronUp className="w-4 h-4 text-[#6B7280]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#6B7280]" />
                    )}
                  </div>
                  <h3 className="text-sm font-medium text-white mt-1">
                    {event.title[language] || event.title.en}
                  </h3>
                  <div className="flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3 text-[#6B7280]" />
                    <span className="text-xs text-[#6B7280]">
                      {event.location[language] || event.location.en}
                    </span>
                  </div>
                </div>

                {/* Expanded Content */}
                <AnimatePresence>
                  {expandedEvent === event.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-white/10"
                    >
                      <div className="p-3 space-y-3">
                        <p className="text-sm text-white">
                          {event.description[language] || event.description.en}
                        </p>
                        
                        <div className="p-3 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/30">
                          <div className="flex items-center gap-2 mb-1">
                            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                            <span className="text-xs text-[#D4AF37]">{t('significance', language)}</span>
                          </div>
                          <p className="text-sm text-white">
                            {event.significance[language] || event.significance.en}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-2 mb-2">
          <Info className="w-4 h-4 text-[#D4AF37]" />
          <span className="text-xs text-[#D4AF37]">{t('didYouKnow', language)}</span>
        </div>
        <p className="text-sm text-white">
          {language === 'ar'
            ? 'عاش النبي محمد ﷺ 63 عاماً، وغيّر مجرى التاريخ البشري بأكمله.'
            : language === 'ur'
            ? 'نبی محمد ﷺ 63 سال زندہ رہے، اور انہوں نے پوری انسانی تاریخ کا رخ بدل دیا۔'
            : 'Prophet Muhammad (PBUH) lived for 63 years and changed the course of human history forever.'}
        </p>
      </div>
    </div>
  );
}
