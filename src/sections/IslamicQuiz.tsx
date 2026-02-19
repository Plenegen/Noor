import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, Trophy, RotateCcw, CheckCircle, XCircle, Timer } from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface IslamicQuizProps {
  language: LanguageType;
}

interface Question {
  id: number;
  question: {
    en: string;
    ar: string;
    ur: string;
  };
  options: {
    en: string[];
    ar: string[];
    ur: string[];
  };
  correctAnswer: number;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const quizQuestions: Question[] = [
  {
    id: 1,
    question: {
      en: 'How many pillars of Islam are there?',
      ar: 'كم عدد أركان الإسلام؟',
      ur: 'اسلام کے کتنے ارکان ہیں؟'
    },
    options: {
      en: ['3', '4', '5', '6'],
      ar: ['٣', '٤', '٥', '٦'],
      ur: ['3', '4', '5', '6']
    },
    correctAnswer: 2,
    category: 'basics',
    difficulty: 'easy'
  },
  {
    id: 2,
    question: {
      en: 'In which month do Muslims fast?',
      ar: 'في أي شهر يصوم المسلمون؟',
      ur: 'مسلمان کس مہینے میں روزہ رکھتے ہیں؟'
    },
    options: {
      en: ['Muharram', 'Ramadan', 'Shawwal', 'Dhul Hijjah'],
      ar: ['محرم', 'رمضان', 'شوال', 'ذو الحجة'],
      ur: ['محرم', 'رمضان', 'شوال', 'ذو الحجہ']
    },
    correctAnswer: 1,
    category: 'basics',
    difficulty: 'easy'
  },
  {
    id: 3,
    question: {
      en: 'How many times a day do Muslims pray?',
      ar: 'كم مرة يصلي المسلمون في اليوم؟',
      ur: 'مسلمان دن میں کتنی بار نماز پڑھتے ہیں؟'
    },
    options: {
      en: ['3 times', '4 times', '5 times', '6 times'],
      ar: ['٣ مرات', '٤ مرات', '٥ مرات', '٦ مرات'],
      ur: ['3 بار', '4 بار', '5 بار', '6 بار']
    },
    correctAnswer: 2,
    category: 'basics',
    difficulty: 'easy'
  },
  {
    id: 4,
    question: {
      en: 'What is the first Surah in the Quran?',
      ar: 'ما هي السورة الأولى في القرآن؟',
      ur: 'قرآن کی پہلی سورہ کونسی ہے؟'
    },
    options: {
      en: ['Al-Baqarah', 'Al-Fatiha', 'Al-Ikhlas', 'Al-Falaq'],
      ar: ['البقرة', 'الفاتحة', 'الإخلاص', 'الفلق'],
      ur: ['البقرہ', 'الفاتحہ', 'الاخلاص', 'الفلق']
    },
    correctAnswer: 1,
    category: 'quran',
    difficulty: 'easy'
  },
  {
    id: 5,
    question: {
      en: 'How many chapters (Surahs) are in the Quran?',
      ar: 'كم عدد سور القرآن الكريم؟',
      ur: 'قرآن میں کتنی سورتیں ہیں؟'
    },
    options: {
      en: ['110', '112', '114', '116'],
      ar: ['١١٠', '١١٢', '١١٤', '١١٦'],
      ur: ['110', '112', '114', '116']
    },
    correctAnswer: 2,
    category: 'quran',
    difficulty: 'medium'
  },
  {
    id: 6,
    question: {
      en: 'Which Surah is known as the "Heart of the Quran"?',
      ar: 'أي سورة تُعرف بـ"قلب القرآن"؟',
      ur: 'کونسی سورہ "دل قرآن" کے نام سے جانی جاتی ہے؟'
    },
    options: {
      en: ['Surah Yasin', 'Surah Rahman', 'Surah Mulk', 'Surah Waqiah'],
      ar: ['سورة يس', 'سورة الرحمن', 'سورة الملك', 'سورة الواقعة'],
      ur: ['سورہ یاسین', 'سورہ رحمن', 'سورہ ملک', 'سورہ واقعہ']
    },
    correctAnswer: 0,
    category: 'quran',
    difficulty: 'medium'
  },
  {
    id: 7,
    question: {
      en: 'What is the meaning of "Alhamdulillah"?',
      ar: 'ما معنى "الحمد لله"؟',
      ur: '"الحمد للہ" کا کیا مطلب ہے؟'
    },
    options: {
      en: ['God is Great', 'Praise be to Allah', 'In the name of Allah', 'Allah is the Greatest'],
      ar: ['الله أكبر', 'الحمد لله', 'بسم الله', 'الله أعظم'],
      ur: ['اللہ سب سے بڑا ہے', 'تمام تعریفیں اللہ کے لیے ہیں', 'اللہ کے نام سے', 'اللہ سب سے بڑا ہے']
    },
    correctAnswer: 1,
    category: 'dua',
    difficulty: 'easy'
  },
  {
    id: 8,
    question: {
      en: 'What do you say before eating?',
      ar: 'ماذا تقول قبل الأكل؟',
      ur: 'کھانے سے پہلے کیا کہتے ہیں؟'
    },
    options: {
      en: ['Alhamdulillah', 'SubhanAllah', 'Bismillah', 'Allahu Akbar'],
      ar: ['الحمد لله', 'سبحان الله', 'بسم الله', 'الله أكبر'],
      ur: ['الحمد للہ', 'سبحان اللہ', 'بسم اللہ', 'اللہ اکبر']
    },
    correctAnswer: 2,
    category: 'dua',
    difficulty: 'easy'
  },
  {
    id: 9,
    question: {
      en: 'Which Prophet is known as "Khalilullah" (Friend of Allah)?',
      ar: 'أي نبي يُعرف بـ"خليل الله"؟',
      ur: 'کس نبی کو "خلیل اللہ" (اللہ کا دوست) کہا جاتا ہے؟'
    },
    options: {
      en: ['Prophet Muhammad (PBUH)', 'Prophet Ibrahim (AS)', 'Prophet Musa (AS)', 'Prophet Isa (AS)'],
      ar: ['النبي محمد ﷺ', 'النبي إبراهيم عليه السلام', 'النبي موسى عليه السلام', 'النبي عيسى عليه السلام'],
      ur: ['نبی محمد ﷺ', 'نبی ابراہیم علیہ السلام', 'نبی موسی علیہ السلام', 'نبی عیسی علیہ السلام']
    },
    correctAnswer: 1,
    category: 'prophets',
    difficulty: 'medium'
  },
  {
    id: 10,
    question: {
      en: 'Which Prophet was swallowed by a whale?',
      ar: 'أي نبي ابتلعه حوت؟',
      ur: 'کس نبی کو ایک مچھلی نے نگل لیا تھا؟'
    },
    options: {
      en: ['Prophet Nuh (AS)', 'Prophet Yunus (AS)', 'Prophet Yusuf (AS)', 'Prophet Ayyub (AS)'],
      ar: ['النبي نوح عليه السلام', 'النبي يونس عليه السلام', 'النبي يوسف عليه السلام', 'النبي أيوب عليه السلام'],
      ur: ['نبی نوح علیہ السلام', 'نبی یونس علیہ السلام', 'نبی یوسف علیہ السلام', 'نبی ایوب علیہ السلام']
    },
    correctAnswer: 1,
    category: 'prophets',
    difficulty: 'medium'
  },
  {
    id: 11,
    question: {
      en: 'What is the name of the angel who revealed the Quran?',
      ar: 'ما اسم الملاك الذي أنزل القرآن؟',
      ur: 'اس فرشتے کا نام کیا ہے جس نے قرآن نازل کیا؟'
    },
    options: {
      en: ['Angel Israfil', 'Angel Mikail', 'Angel Jibril', 'Angel Azrael'],
      ar: ['الملك إسرافيل', 'الملك ميكائيل', 'الملك جبريل', 'الملك عزرائيل'],
      ur: ['فرشتہ اسرافیل', 'فرشتہ میکائیل', 'فرشتہ جبرائیل', 'فرشتہ عزرائیل']
    },
    correctAnswer: 2,
    category: 'basics',
    difficulty: 'medium'
  },
  {
    id: 12,
    question: {
      en: 'How many Rak\'ahs are in the Fajr prayer?',
      ar: 'كم ركعة في صلاة الفجر؟',
      ur: 'فجر کی نماز میں کتنی رکعتیں ہیں؟'
    },
    options: {
      en: ['2', '3', '4', '5'],
      ar: ['٢', '٣', '٤', '٥'],
      ur: ['2', '3', '4', '5']
    },
    correctAnswer: 0,
    category: 'prayer',
    difficulty: 'easy'
  },
  {
    id: 13,
    question: {
      en: 'What is the direction Muslims face during prayer?',
      ar: 'ما هو الاتجاه الذي يواجهه المسلمون في الصلاة؟',
      ur: 'مسلمان نماز کے دوران کس سمت کا رخ کرتے ہیں؟'
    },
    options: {
      en: ['Jerusalem', 'Medina', 'Mecca (Kaaba)', 'Cairo'],
      ar: ['القدس', 'المدينة', 'مكة (الكعبة)', 'القاهرة'],
      ur: ['یروشلم', 'مدینہ', 'مکہ (کعبہ)', 'قاہرہ']
    },
    correctAnswer: 2,
    category: 'prayer',
    difficulty: 'easy'
  },
  {
    id: 14,
    question: {
      en: 'What is the Arabic term for charity?',
      ar: 'ما المصطلح العربي للصدقة؟',
      ur: 'صدقہ کے لیے عربی اصطلاح کیا ہے؟'
    },
    options: {
      en: ['Zakat', 'Sadaqah', 'Khums', 'Fitrah'],
      ar: ['الزكاة', 'الصدقة', 'الخمس', 'الفطرة'],
      ur: ['زکوٰ۩', 'صدقہ', 'خمس', 'فطرہ']
    },
    correctAnswer: 1,
    category: 'basics',
    difficulty: 'easy'
  },
  {
    id: 15,
    question: {
      en: 'Which night is better than 1000 months?',
      ar: 'أي ليلة خير من ألف شهر؟',
      ur: 'کون سی رات 1000 مہینوں سے بہتر ہے؟'
    },
    options: {
      en: ['Night of Eid', 'Night of Power (Laylatul Qadr)', 'Night of Miraj', 'Night of Barat'],
      ar: ['ليلة العيد', 'ليلة القدر', 'ليلة المعراج', 'ليلة البراءة'],
      ur: ['عید کی رات', 'شب قدر', 'شب معراج', 'شب برات']
    },
    correctAnswer: 1,
    category: 'quran',
    difficulty: 'medium'
  }
];

export default function IslamicQuiz({ language }: IslamicQuizProps) {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'finished'>('menu');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<{ questionId: number; correct: boolean }[]>([]);

  // Timer
  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0 && !showResult) {
      const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showResult) {
      handleAnswer(-1); // Time's up
    }
  }, [timeLeft, gameState, showResult]);

  const startQuiz = () => {
    // Shuffle questions and take 10
    const shuffled = [...quizQuestions].sort(() => Math.random() - 0.5).slice(0, 10);
    setShuffledQuestions(shuffled);
    setCurrentQuestion(0);
    setScore(0);
    setAnswers([]);
    setGameState('playing');
    setTimeLeft(20);
    setShowResult(false);
    setSelectedAnswer(null);
  };

  const handleAnswer = (answerIndex: number) => {
    if (showResult) return;

    setSelectedAnswer(answerIndex);
    setShowResult(true);

    const currentQ = shuffledQuestions[currentQuestion];
    const isCorrect = answerIndex === currentQ.correctAnswer;

    if (isCorrect) {
      setScore(prev => prev + 1);
      toast.success(t('correct', language));
    } else {
      toast.error(t('incorrect', language));
    }

    setAnswers(prev => [...prev, { questionId: currentQ.id, correct: isCorrect }]);

    // Move to next question after delay
    setTimeout(() => {
      if (currentQuestion < shuffledQuestions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
        setShowResult(false);
        setSelectedAnswer(null);
        setTimeLeft(20);
      } else {
        setGameState('finished');
      }
    }, 1500);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-[#10B981]';
      case 'medium': return 'text-[#F59E0B]';
      case 'hard': return 'text-[#EF4444]';
      default: return 'text-[#6B7280]';
    }
  };

  const getScoreMessage = () => {
    const percentage = (score / shuffledQuestions.length) * 100;
    if (percentage === 100) return t('perfectScore', language);
    if (percentage >= 80) return t('excellent', language);
    if (percentage >= 60) return t('good', language);
    if (percentage >= 40) return t('keepTrying', language);
    return t('studyMore', language);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] flex items-center justify-center">
          <HelpCircle className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{t('islamicQuiz', language)}</h2>
          <p className="text-xs text-[#6B7280]">{t('testYourKnowledge', language)}</p>
        </div>
      </div>

      {/* Menu State */}
      {gameState === 'menu' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 text-center"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">{t('readyToQuiz', language)}</h3>
          <p className="text-sm text-[#6B7280] mb-6">
            {language === 'ar' 
              ? 'اختبر معرفتك الإسلامية بـ 10 أسئلة'
              : language === 'ur'
              ? '10 سوالات کے ساتھ اپنی اسلامی علم کا امتحان دیں'
              : 'Test your Islamic knowledge with 10 questions'}
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-[#6B7280] mb-6">
            <span className="flex items-center gap-1">
              <Timer className="w-4 h-4" />
              20 {t('seconds', language)} / {t('question', language)}
            </span>
            <span className="flex items-center gap-1">
              <HelpCircle className="w-4 h-4" />
              10 {t('questions', language)}
            </span>
          </div>
          <button
            onClick={startQuiz}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] text-white font-medium hover:opacity-90 transition-opacity"
          >
            {t('startQuiz', language)}
          </button>
        </motion.div>
      )}

      {/* Playing State */}
      {gameState === 'playing' && shuffledQuestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          {/* Progress */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#6B7280]">
              {t('question', language)} {currentQuestion + 1} / {shuffledQuestions.length}
            </span>
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-[#6B7280]" />
              <span className={`text-sm font-medium ${timeLeft <= 5 ? 'text-[#EF4444]' : 'text-white'}`}>
                {timeLeft}s
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${((currentQuestion + 1) / shuffledQuestions.length) * 100}%` }}
              className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] rounded-full"
            />
          </div>

          {/* Timer Bar */}
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: `${(timeLeft / 20) * 100}%` }}
              className={`h-full rounded-full transition-colors ${timeLeft <= 5 ? 'bg-[#EF4444]' : 'bg-[#10B981]'}`}
            />
          </div>

          {/* Question */}
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-4"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-xs px-2 py-0.5 rounded-full bg-white/10 ${getDifficultyColor(shuffledQuestions[currentQuestion].difficulty)}`}>
                {shuffledQuestions[currentQuestion].difficulty}
              </span>
              <span className="text-xs text-[#6B7280] capitalize">
                {shuffledQuestions[currentQuestion].category}
              </span>
            </div>
            <h3 className="text-lg font-medium text-white mb-4">
              {shuffledQuestions[currentQuestion].question[language] || shuffledQuestions[currentQuestion].question.en}
            </h3>

            {/* Options */}
            <div className="space-y-2">
              {shuffledQuestions[currentQuestion].options[language]?.map((option, index) => (
                <motion.button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  disabled={showResult}
                  whileTap={{ scale: showResult ? 1 : 0.98 }}
                  className={`w-full p-3 rounded-lg text-left transition-all ${
                    showResult
                      ? index === shuffledQuestions[currentQuestion].correctAnswer
                        ? 'bg-[#10B981]/20 border border-[#10B981]'
                        : selectedAnswer === index
                        ? 'bg-[#EF4444]/20 border border-[#EF4444]'
                        : 'bg-white/5'
                      : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white">{option}</span>
                    {showResult && index === shuffledQuestions[currentQuestion].correctAnswer && (
                      <CheckCircle className="w-5 h-5 text-[#10B981]" />
                    )}
                    {showResult && selectedAnswer === index && selectedAnswer !== shuffledQuestions[currentQuestion].correctAnswer && (
                      <XCircle className="w-5 h-5 text-[#EF4444]" />
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Score */}
          <div className="glass-card p-3 flex items-center justify-between">
            <span className="text-sm text-[#6B7280]">{t('score', language)}</span>
            <span className="text-lg font-bold text-[#8B5CF6]">{score}</span>
          </div>
        </motion.div>
      )}

      {/* Finished State */}
      {gameState === 'finished' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-6 text-center"
        >
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          
          <h3 className="text-2xl font-bold text-white mb-2">{t('quizComplete', language)}</h3>
          <p className="text-lg text-[#8B5CF6] mb-2">{getScoreMessage()}</p>
          
          <div className="py-4">
            <span className="text-4xl font-bold text-white">{score}</span>
            <span className="text-xl text-[#6B7280]"> / {shuffledQuestions.length}</span>
          </div>

          {/* Performance Stats */}
          <div className="grid grid-cols-2 gap-2 mb-6">
            <div className="p-3 rounded-lg bg-[#10B981]/10">
              <p className="text-2xl font-bold text-[#10B981]">
                {answers.filter(a => a.correct).length}
              </p>
              <p className="text-xs text-[#6B7280]">{t('correct', language)}</p>
            </div>
            <div className="p-3 rounded-lg bg-[#EF4444]/10">
              <p className="text-2xl font-bold text-[#EF4444]">
                {answers.filter(a => !a.correct).length}
              </p>
              <p className="text-xs text-[#6B7280]">{t('incorrect', language)}</p>
            </div>
          </div>

          <button
            onClick={startQuiz}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] text-white font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            {t('playAgain', language)}
          </button>
        </motion.div>
      )}
    </div>
  );
}
