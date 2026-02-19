import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  BookOpen, 
  Sparkles,
  BarChart3,
  Heart,
  Compass,
  Calculator,
  Calendar,
  Moon,
  Hand,
  Star,
  GraduationCap,
  Clock,
  Plane,
  Brain,
  Building2,
  Target,
  Music,
  Search,
  ChevronRight,
  LayoutGrid,
  Blocks,
  Zap,
  Users,
  Focus,
  Activity,
  Wallet,
  TrendingUp,
  Battery
} from 'lucide-react';
import type { LanguageType } from '@/types';
import { t } from '@/lib/utils';

interface AllFeaturesProps {
  language: LanguageType;
  setActiveTab: (tab: string) => void;
  settings: { theme: 'makkah' | 'madinah' | 'aqsa' | 'auto' };
}

interface FeatureItem {
  id: string;
  icon: React.ElementType;
  labelKey: string;
  descriptionKey: string;
  color: string;
  gradient: string;
  category: 'main' | 'prayer' | 'quran' | 'tools' | 'learning';
}

export default function AllFeatures({ language, setActiveTab }: AllFeaturesProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const features: FeatureItem[] = [
    // Main Features
    {
      id: 'home',
      icon: Home,
      labelKey: 'home',
      descriptionKey: 'dashboardDesc',
      color: '#10B981',
      gradient: 'from-emerald-500/20 to-emerald-600/10',
      category: 'main'
    },
    {
      id: 'quran',
      icon: BookOpen,
      labelKey: 'quran',
      descriptionKey: 'quranDesc',
      color: '#10B981',
      gradient: 'from-emerald-500/20 to-teal-600/10',
      category: 'main'
    },
    {
      id: 'dhikr',
      icon: Sparkles,
      labelKey: 'dhikr',
      descriptionKey: 'dhikrDesc',
      color: '#D4AF37',
      gradient: 'from-amber-500/20 to-yellow-600/10',
      category: 'main'
    },
    {
      id: 'names',
      icon: Heart,
      labelKey: 'names99',
      descriptionKey: 'namesDesc',
      color: '#EC4899',
      gradient: 'from-pink-500/20 to-rose-600/10',
      category: 'main'
    },
    {
      id: 'insights',
      icon: BarChart3,
      labelKey: 'insights',
      descriptionKey: 'insightsDesc',
      color: '#8B5CF6',
      gradient: 'from-violet-500/20 to-purple-600/10',
      category: 'main'
    },
    // Prayer Features
    {
      id: 'qada',
      icon: Calendar,
      labelKey: 'qadaTracker',
      descriptionKey: 'qadaDesc',
      color: '#F59E0B',
      gradient: 'from-amber-500/20 to-orange-600/10',
      category: 'prayer'
    },
    {
      id: 'fasting',
      icon: Moon,
      labelKey: 'fastingMode',
      descriptionKey: 'fastingDesc',
      color: '#8B5CF6',
      gradient: 'from-violet-500/20 to-indigo-600/10',
      category: 'prayer'
    },
    {
      id: 'traveler',
      icon: Plane,
      labelKey: 'travelerMode',
      descriptionKey: 'travelerDesc',
      color: '#06B6D4',
      gradient: 'from-cyan-500/20 to-sky-600/10',
      category: 'prayer'
    },
    {
      id: 'khushu',
      icon: Brain,
      labelKey: 'khushuTimer',
      descriptionKey: 'khushuDesc',
      color: '#10B981',
      gradient: 'from-emerald-500/20 to-green-600/10',
      category: 'prayer'
    },
    {
      id: 'mosque',
      icon: Building2,
      labelKey: 'mosqueEtiquette',
      descriptionKey: 'mosqueDesc',
      color: '#D4AF37',
      gradient: 'from-amber-500/20 to-yellow-600/10',
      category: 'prayer'
    },
    {
      id: 'intention',
      icon: Target,
      labelKey: 'intentionPopups',
      descriptionKey: 'intentionDesc',
      color: '#EF4444',
      gradient: 'from-red-500/20 to-rose-600/10',
      category: 'prayer'
    },
    // Quran Features
    {
      id: 'specialsurahs',
      icon: Star,
      labelKey: 'specialSurahs',
      descriptionKey: 'specialSurahsDesc',
      color: '#10B981',
      gradient: 'from-emerald-500/20 to-teal-600/10',
      category: 'quran'
    },
    {
      id: 'tajweed',
      icon: Music,
      labelKey: 'tajweedHelper',
      descriptionKey: 'tajweedDesc',
      color: '#06B6D4',
      gradient: 'from-cyan-500/20 to-blue-600/10',
      category: 'quran'
    },
    {
      id: 'guide',
      icon: Hand,
      labelKey: 'guides',
      descriptionKey: 'guideDesc',
      color: '#06B6D4',
      gradient: 'from-cyan-500/20 to-sky-600/10',
      category: 'quran'
    },
    // Tools
    {
      id: 'zakat',
      icon: Calculator,
      labelKey: 'zakatCalculator',
      descriptionKey: 'zakatDesc',
      color: '#D4AF37',
      gradient: 'from-amber-500/20 to-yellow-600/10',
      category: 'tools'
    },
    {
      id: 'qibla',
      icon: Compass,
      labelKey: 'qiblaCompass',
      descriptionKey: 'qiblaDesc',
      color: '#10B981',
      gradient: 'from-emerald-500/20 to-green-600/10',
      category: 'tools'
    },
    // Learning
    {
      id: 'quiz',
      icon: GraduationCap,
      labelKey: 'islamicQuiz',
      descriptionKey: 'quizDesc',
      color: '#EC4899',
      gradient: 'from-pink-500/20 to-rose-600/10',
      category: 'learning'
    },
    {
      id: 'seerah',
      icon: Clock,
      labelKey: 'seerahTimeline',
      descriptionKey: 'seerahDesc',
      color: '#F59E0B',
      gradient: 'from-amber-500/20 to-orange-600/10',
      category: 'learning'
    },

    // NEW: Faith-Based Time Management
    {
      id: 'prayerblocks',
      icon: Blocks,
      labelKey: 'salahBlock',
      descriptionKey: 'salahBlockDesc',
      color: '#10B981',
      gradient: 'from-emerald-500/20 to-green-600/10',
      category: 'tools'
    },
    {
      id: 'barakahhours',
      icon: Star,
      labelKey: 'barakahHours',
      descriptionKey: 'barakahHoursDesc',
      color: '#D4AF37',
      gradient: 'from-amber-500/20 to-yellow-600/10',
      category: 'tools'
    },
    // NEW: AI & Smart Assistance
    {
      id: 'smartniyyah',
      icon: Zap,
      labelKey: 'smartNiyyah',
      descriptionKey: 'smartNiyyahDesc',
      color: '#8B5CF6',
      gradient: 'from-violet-500/20 to-purple-600/10',
      category: 'tools'
    },
    {
      id: 'contextualdua',
      icon: Hand,
      labelKey: 'contextualDua',
      descriptionKey: 'contextualDuaDesc',
      color: '#10B981',
      gradient: 'from-emerald-500/20 to-teal-600/10',
      category: 'tools'
    },
    // NEW: Social & Community
    {
      id: 'virtualhalaqah',
      icon: Users,
      labelKey: 'virtualHalaqah',
      descriptionKey: 'virtualHalaqahDesc',
      color: '#EC4899',
      gradient: 'from-pink-500/20 to-rose-600/10',
      category: 'learning'
    },
    // NEW: Digital Mujahid Focus Mode
    {
      id: 'focusmode',
      icon: Focus,
      labelKey: 'digitalMujahid',
      descriptionKey: 'focusModeDesc',
      color: '#06B6D4',
      gradient: 'from-cyan-500/20 to-sky-600/10',
      category: 'tools'
    },
    // NEW: Physical Productivity
    {
      id: 'sunnahhealth',
      icon: Activity,
      labelKey: 'sunnahHealth',
      descriptionKey: 'sunnahHealthDesc',
      color: '#10B981',
      gradient: 'from-emerald-500/20 to-blue-600/10',
      category: 'tools'
    },
    {
      id: 'fastingenergy',
      icon: Battery,
      labelKey: 'fastingEnergy',
      descriptionKey: 'fastingEnergyDesc',
      color: '#3B82F6',
      gradient: 'from-blue-500/20 to-indigo-600/10',
      category: 'tools'
    },
    // NEW: Financial Productivity
    {
      id: 'spendingtracker',
      icon: Wallet,
      labelKey: 'halalSpending',
      descriptionKey: 'spendingTrackerDesc',
      color: '#D4AF37',
      gradient: 'from-amber-500/20 to-yellow-600/10',
      category: 'tools'
    },
    {
      id: 'timevaluecalc',
      icon: TrendingUp,
      labelKey: 'timeValueCalc',
      descriptionKey: 'timeValueCalcDesc',
      color: '#8B5CF6',
      gradient: 'from-violet-500/20 to-purple-600/10',
      category: 'tools'
    }
  ];

  const categories = [
    { id: 'all', labelKey: 'allCategories', icon: LayoutGrid, color: '#10B981' },
    { id: 'main', labelKey: 'mainFeatures', icon: Home, color: '#10B981' },
    { id: 'prayer', labelKey: 'prayerTools', icon: Moon, color: '#8B5CF6' },
    { id: 'quran', labelKey: 'quranFeatures', icon: BookOpen, color: '#06B6D4' },
    { id: 'tools', labelKey: 'islamicTools', icon: Compass, color: '#D4AF37' },
    { id: 'learning', labelKey: 'learningFeatures', icon: GraduationCap, color: '#EC4899' }
  ];

  // Filter features based on search and category
  const filteredFeatures = features.filter(feature => {
    const matchesSearch = searchQuery === '' || 
      t(feature.labelKey as any, language).toLowerCase().includes(searchQuery.toLowerCase()) ||
      t(feature.descriptionKey as any, language).toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === null || selectedCategory === 'all' || feature.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.03 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1 }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-2"
      >
        <h1 className="text-xl font-bold text-white mb-1">
          {t('allFeatures', language)}
        </h1>
        <p className="text-xs text-[#6B7280]">
          {t('exploreAllFeatures', language)}
        </p>
      </motion.div>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('searchFeatures', language)}
          className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#10B981]/50 focus:bg-white/[0.07] transition-all"
        />
      </motion.div>

      {/* Category Pills */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
      >
        {categories.map((category) => {
          const Icon = category.icon;
          const isActive = selectedCategory === category.id || (selectedCategory === null && category.id === 'all');
          return (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id === 'all' ? null : category.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'text-white'
                  : 'bg-white/5 text-[#6B7280] hover:bg-white/10 hover:text-white'
              }`}
              style={isActive ? { backgroundColor: `${category.color}30`, color: category.color } : {}}
            >
              <Icon className="w-3.5 h-3.5" />
              {t(category.labelKey as any, language)}
            </button>
          );
        })}
      </motion.div>

      {/* Features Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedCategory + searchQuery}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2"
        >
          {filteredFeatures.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.button
                key={feature.id}
                variants={itemVariants}
                whileHover={{ scale: 1.01, y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setActiveTab(feature.id)}
                className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/10 p-3 text-left hover:border-white/20 transition-all duration-300"
              >
                {/* Gradient Background */}
                <div 
                  className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                />
                
                <div className="relative flex items-center gap-3">
                  {/* Icon */}
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 duration-300"
                    style={{ backgroundColor: `${feature.color}15` }}
                  >
                    <Icon 
                      className="w-5 h-5 transition-colors" 
                      style={{ color: feature.color }}
                    />
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-white group-hover:text-white transition-colors">
                      {t(feature.labelKey as any, language)}
                    </h3>
                    <p className="text-[11px] text-[#6B7280] mt-0.5 line-clamp-1 group-hover:text-[#9CA3AF] transition-colors">
                      {t(feature.descriptionKey as any, language)}
                    </p>
                  </div>
                  
                  {/* Arrow */}
                  <ChevronRight className="w-4 h-4 text-[#6B7280] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-300" />
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* No Results */}
      {filteredFeatures.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-8"
        >
          <Search className="w-10 h-10 text-[#6B7280] mx-auto mb-3 opacity-50" />
          <p className="text-sm text-[#6B7280]">{t('noFeaturesFound', language)}</p>
        </motion.div>
      )}

      {/* Feature Count */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center pt-2"
      >
        <p className="text-[10px] text-[#6B7280]">
          {filteredFeatures.length} {t('of', language)} {features.length} {t('featuresAvailable', language)}
        </p>
      </motion.div>
    </div>
  );
}
