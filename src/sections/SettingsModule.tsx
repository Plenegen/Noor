import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Smartphone,
  Globe,
  Trash2,
  Download,
  Info,
  ChevronRight,
  Bell,
  User,
  Shield,
  HelpCircle,
  Check,
  Palette,
  Moon,
  Sun,
  Navigation,
  Wifi,
  Volume2,
  Clock,
  BookOpen,
  Heart,
  Star,
  X,
  Code,
  Sparkles
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import type { 
  AppSettings, 
  UserStats,
  ThemeType,
  FontSize,
  ArabicScript,
  AdhanType,
  LanguageType
} from '@/types';
import { exportData, vibrate, t, applyTheme, requestNotificationPermission, testNotification } from '@/lib/utils';

interface SettingsModuleProps {
  settings: AppSettings;
  setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
  userStats: UserStats;
  setUserStats: (stats: UserStats | ((prev: UserStats) => UserStats)) => void;
}

const themes: { id: ThemeType; name: string; colors: string; icon: React.ElementType }[] = [
  { id: 'madinah', name: 'Madinah Green', colors: 'from-[#10B981] to-[#059669]', icon: Moon },
  { id: 'makkah', name: 'Makkah Marble', colors: 'from-[#D4AF37] to-[#B8941F]', icon: Sun },
  { id: 'aqsa', name: 'Al-Aqsa Blue', colors: 'from-[#3B82F6] to-[#2563EB]', icon: Navigation },
  { id: 'auto', name: 'Astro-Sync', colors: 'from-[#8B5CF6] to-[#EC4899]', icon: Palette }
];

const languages: { id: LanguageType; name: string; nativeName: string; flag: string }[] = [
  { id: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { id: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { id: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰' }
];

const fontSizes: { id: FontSize; name: string }[] = [
  { id: 'small', name: 'Small' },
  { id: 'medium', name: 'Medium' },
  { id: 'large', name: 'Large' }
];

const adhanTypes: { id: AdhanType; name: string }[] = [
  { id: 'makkah', name: 'Makkah' },
  { id: 'madinah', name: 'Madinah' },
  { id: 'aqsa', name: 'Al-Aqsa' }
];

const reminderOptions = [5, 10, 15, 20, 30];

export default function SettingsModule({ 
  settings, 
  setSettings, 
  userStats,
  setUserStats 
}: SettingsModuleProps) {
  const [showAbout, setShowAbout] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [storageSize, setStorageSize] = useState('0 KB');
  const lang = settings.language;

  // Calculate storage size
  useEffect(() => {
    const calculateStorage = () => {
      let total = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('noor-')) {
          total += localStorage.getItem(key)?.length || 0;
        }
      }
      setStorageSize(total > 1024 ? `${(total / 1024).toFixed(1)} KB` : `${total} B`);
    };

    calculateStorage();
  }, []);

  // Toggle setting
  const toggleSetting = async (key: keyof AppSettings) => {
    if (key === 'notifications') {
      const newValue = !settings.notifications;
      if (newValue) {
        const granted = await requestNotificationPermission();
        if (!granted) {
          toast.error(t('notificationPermission', lang));
          return;
        }
      }
      setSettings(prev => ({
        ...prev,
        notifications: newValue,
        notificationSettings: {
          ...prev.notificationSettings,
          enabled: newValue
        }
      }));
    } else {
      setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    }
    
    if (settings.hapticFeedback) vibrate(10);
  };

  // Toggle notification setting
  const toggleNotificationSetting = async (key: keyof typeof settings.notificationSettings) => {
    if (!settings.notifications) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        toast.error(t('notificationPermission', lang));
        return;
      }
      setSettings(prev => ({ ...prev, notifications: true }));
    }

    setSettings(prev => ({
      ...prev,
      notificationSettings: {
        ...prev.notificationSettings,
        [key]: !prev.notificationSettings[key]
      }
    }));
    
    if (settings.hapticFeedback) vibrate(10);
  };

  // Clear all data
  const clearAllData = () => {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('noor-')) {
          localStorage.removeItem(key);
        }
      });
      
      setUserStats({
        streak: 0,
        totalDhikr: 0,
        quranPagesRead: 0,
        lastReadSurah: 1,
        lastReadAyah: 1,
        prayerHistory: [],
        dailyDhikr: { subhanAllah: 0, alhamdulillah: 0, allahuAkbar: 0 },
        badges: [],
        waterIntake: 0,
        namesViewed: [],
        quranReadingGoal: { target: 1, current: 0 },
        bookmarks: [],
        fastingDays: []
      });
      
      toast.success('All data cleared successfully');
      setStorageSize('0 B');
    }
  };

  // Export data
  const handleExport = () => {
    exportData({
      settings,
      userStats,
      exportDate: new Date().toISOString()
    }, 'noor-backup.json');
    
    toast.success('Data exported successfully');
  };

  // Setting Row Component
  const SettingRow = ({ 
    icon: Icon, 
    label, 
    value, 
    onClick,
    showArrow = true,
    badge
  }: { 
    icon: React.ElementType; 
    label: string; 
    value?: React.ReactNode; 
    onClick?: () => void;
    showArrow?: boolean;
    badge?: string;
  }) => (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors rounded-xl"
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
          <Icon className="w-4 h-4 text-[#10B981]" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-white">{label}</span>
          {badge && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#10B981]/20 text-[#10B981]">
              {badge}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {value && <span className="text-sm text-[#6B7280]">{value}</span>}
        {showArrow && <ChevronRight className="w-4 h-4 text-[#6B7280]" />}
      </div>
    </button>
  );

  // Toggle Row Component
  const ToggleRow = ({ 
    icon: Icon, 
    label, 
    checked, 
    onChange,
    description
  }: { 
    icon: React.ElementType; 
    label: string; 
    checked: boolean; 
    onChange: () => void;
    description?: string;
  }) => (
    <div className="flex items-center justify-between p-3">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
          <Icon className="w-4 h-4 text-[#10B981]" />
        </div>
        <div>
          <span className="text-sm text-white">{label}</span>
          {description && <p className="text-[10px] text-[#6B7280]">{description}</p>}
        </div>
      </div>
      <Switch 
        checked={checked} 
        onCheckedChange={onChange}
        className="data-[state=checked]:bg-[#10B981]"
      />
    </div>
  );

  // Notifications Panel
  if (showNotifications) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-4"
      >
        <button
          onClick={() => setShowNotifications(false)}
          className="text-sm text-[#10B981] hover:underline flex items-center gap-1"
        >
          ← {t('settings', lang)}
        </button>

        <div className="glass-card p-4">
          <h2 className="text-lg font-semibold text-white mb-1">{t('notifications', lang)}</h2>
          <p className="text-xs text-[#6B7280]">{t('manageNotifications', lang)}</p>
        </div>

        {/* Master Toggle */}
        <div className="liquid-glass overflow-hidden">
          <div className="p-2">
            <ToggleRow
              icon={Bell}
              label={t('enableNotifications', lang)}
              checked={settings.notifications}
              onChange={() => toggleSetting('notifications')}
            />
          </div>
        </div>

        {settings.notifications && (
          <>
            {/* Prayer Notifications */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="liquid-glass overflow-hidden"
            >
              <div className="p-3 border-b border-white/5">
                <p className="text-xs text-[#6B7280] uppercase tracking-wider">{t('prayerNotifications', lang)}</p>
              </div>
              <div className="p-2 space-y-1">
                <ToggleRow
                  icon={Clock}
                  label={t('prayerReminders', lang)}
                  description={t('remindBeforePrayer', lang)}
                  checked={settings.notificationSettings.prayerReminders}
                  onChange={() => toggleNotificationSetting('prayerReminders')}
                />
                <ToggleRow
                  icon={Volume2}
                  label={t('adhanEnabled', lang)}
                  description={t('playAdhanAtPrayerTime', lang)}
                  checked={settings.notificationSettings.adhanEnabled}
                  onChange={() => toggleNotificationSetting('adhanEnabled')}
                />
              </div>
              
              {/* Reminder Minutes */}
              <div className="p-3 border-t border-white/5">
                <p className="text-sm text-white mb-2">{t('reminderTime', lang)}</p>
                <div className="flex gap-2">
                  {reminderOptions.map(minutes => (
                    <button
                      key={minutes}
                      onClick={() => setSettings(prev => ({
                        ...prev,
                        notificationSettings: { ...prev.notificationSettings, reminderMinutes: minutes }
                      }))}
                      className={`flex-1 py-2 rounded-lg text-xs transition-colors ${
                        settings.notificationSettings.reminderMinutes === minutes
                          ? 'bg-[#10B981] text-white'
                          : 'bg-white/5 text-[#6B7280]'
                      }`}
                    >
                      {minutes} {t('min', lang)}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Quran Notifications */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="liquid-glass overflow-hidden"
            >
              <div className="p-3 border-b border-white/5">
                <p className="text-xs text-[#6B7280] uppercase tracking-wider">{t('quranNotifications', lang)}</p>
              </div>
              <div className="p-2 space-y-1">
                <ToggleRow
                  icon={Moon}
                  label={t('dailyMulk', lang)}
                  description={t('reminderToReadMulk', lang)}
                  checked={settings.notificationSettings.dailyMulk}
                  onChange={() => toggleNotificationSetting('dailyMulk')}
                />
                <ToggleRow
                  icon={Star}
                  label={t('fridayKahf', lang)}
                  description={t('reminderToReadKahf', lang)}
                  checked={settings.notificationSettings.fridayKahf}
                  onChange={() => toggleNotificationSetting('fridayKahf')}
                />
                <ToggleRow
                  icon={BookOpen}
                  label={t('quranReminder', lang)}
                  description={t('dailyQuranReading', lang)}
                  checked={settings.notificationSettings.quranReminder}
                  onChange={() => toggleNotificationSetting('quranReminder')}
                />
              </div>
            </motion.div>

            {/* Special Notifications */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="liquid-glass overflow-hidden"
            >
              <div className="p-3 border-b border-white/5">
                <p className="text-xs text-[#6B7280] uppercase tracking-wider">{t('specialNotifications', lang)}</p>
              </div>
              <div className="p-2 space-y-1">
                <ToggleRow
                  icon={Sun}
                  label={t('jummahReminder', lang)}
                  description={t('fridayPrayerReminder', lang)}
                  checked={settings.notificationSettings.jummahReminder}
                  onChange={() => toggleNotificationSetting('jummahReminder')}
                />
                <ToggleRow
                  icon={Moon}
                  label={t('tahajjudReminder', lang)}
                  description={t('lastThirdOfNight', lang)}
                  checked={settings.notificationSettings.tahajjudReminder}
                  onChange={() => toggleNotificationSetting('tahajjudReminder')}
                />
                <ToggleRow
                  icon={Heart}
                  label={t('witrReminder', lang)}
                  description={t('beforeSleepReminder', lang)}
                  checked={settings.notificationSettings.witrReminder}
                  onChange={() => toggleNotificationSetting('witrReminder')}
                />
                <ToggleRow
                  icon={Sparkles}
                  label={t('sunnahFasting', lang)}
                  description={t('mondayThursdayReminder', lang)}
                  checked={settings.notificationSettings.sunnahFasting}
                  onChange={() => toggleNotificationSetting('sunnahFasting')}
                />
              </div>
            </motion.div>

            {/* Test Notification */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="liquid-glass overflow-hidden"
            >
              <div className="p-3 border-b border-white/5">
                <p className="text-xs text-[#6B7280] uppercase tracking-wider">{t('testNotifications', lang)}</p>
              </div>
              <div className="p-3">
                <button
                  onClick={async () => {
                    const result = await testNotification();
                    if (result.success) {
                      toast.success(result.message);
                    } else {
                      toast.error(result.message);
                    }
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] text-white text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                  <Bell className="w-4 h-4" />
                  {t('sendTestNotification', lang)}
                </button>
                <p className="text-xs text-[#6B7280] mt-2 text-center">
                  {t('testNotificationHelp', lang)}
                </p>
              </div>
            </motion.div>
          </>
        )}
      </motion.div>
    );
  }

  if (showAbout) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-4"
      >
        <button
          onClick={() => setShowAbout(false)}
          className="text-sm text-[#10B981] hover:underline"
        >
          ← {t('settings', lang)}
        </button>

        <div className="glass-card p-6 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">☪️</span>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Noor</h2>
          <p className="text-sm text-[#6B7280] mb-4">{t('yourSpiritualCompanion', lang)}</p>
          <p className="text-xs text-[#10B981]">Version 1.0.0</p>
        </div>

        {/* Creator Credit */}
        <div className="glass-card p-4">
          <h3 className="text-sm font-medium text-white mb-3">{t('createdBy', lang)}</h3>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#10B981] to-[#D4AF37] flex items-center justify-center">
              <Code className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-white font-medium">Grade 9 Student</p>
              <p className="text-xs text-[#6B7280]">{t('islamicProject', lang)}</p>
            </div>
          </div>
          <p className="text-xs text-[#6B7280] mt-3 leading-relaxed">
            {t('creatorMessage', lang)}
          </p>
        </div>

        <div className="glass-card p-4 space-y-4">
          <h3 className="text-sm font-medium text-white">{t('aboutProject', lang)}</h3>
          
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-[#6B7280] mb-1">{t('theProblem', lang)}</p>
              <p className="text-white">{t('problemText', lang)}</p>
            </div>
            
            <div>
              <p className="text-[#6B7280] mb-1">{t('theSolution', lang)}</p>
              <p className="text-white">{t('solutionText', lang)}</p>
            </div>
            
            <div>
              <p className="text-[#6B7280] mb-1">{t('theTechStack', lang)}</p>
              <p className="text-white">{t('techStackText', lang)}</p>
            </div>
          </div>
        </div>

        <div className="glass-card p-4">
          <h3 className="text-sm font-medium text-white mb-3">{t('apiCredits', lang)}</h3>
          <div className="space-y-2 text-sm">
            <a 
              href="https://aladhan.com/prayer-times-api" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-between text-[#A7F3D0] hover:text-white"
            >
              <span>Aladhan API</span>
              <ChevronRight className="w-4 h-4" />
            </a>
            <a 
              href="https://alquran.cloud/api" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-between text-[#A7F3D0] hover:text-white"
            >
              <span>Quran.cloud API</span>
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </motion.div>
    );
  }

  if (showPrivacy) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-4"
      >
        <button
          onClick={() => setShowPrivacy(false)}
          className="text-sm text-[#10B981] hover:underline"
        >
          ← {t('settings', lang)}
        </button>

        <div className="glass-card p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-[#10B981]/20 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-[#10B981]" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">{t('privacyFirst', lang)}</h2>
          <p className="text-sm text-[#6B7280]">{t('yourDataStays', lang)}</p>
        </div>

        <div className="glass-card p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white">{t('cookies', lang)}</span>
            <span className="text-sm text-[#10B981]">0</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-white">{t('trackers', lang)}</span>
            <span className="text-sm text-[#10B981]">0</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-white">{t('dataStorage', lang)}</span>
            <span className="text-sm text-[#10B981]">{t('localOnly', lang)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-white">{t('storageUsed', lang)}</span>
            <span className="text-sm text-[#A7F3D0]">{storageSize}</span>
          </div>
        </div>

        <div className="glass-card p-4">
          <p className="text-sm text-[#6B7280] leading-relaxed">
            {t('privacyText', lang)}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <h1 className="text-xl font-bold text-white">{t('settings', lang)}</h1>

      {/* Appearance Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="liquid-glass overflow-hidden"
      >
        <div className="p-3 border-b border-white/5">
          <p className="text-xs text-[#6B7280] uppercase tracking-wider">{t('appearance', lang)}</p>
        </div>
        
        <div className="p-3">
          <p className="text-sm text-white mb-3">{t('theme', lang)}</p>
          <div className="grid grid-cols-4 gap-2">
            {themes.map(theme => {
              const ThemeIcon = theme.icon;
              return (
                <button
                  key={theme.id}
                  onClick={() => {
                    setSettings(prev => ({ ...prev, theme: theme.id }));
                    applyTheme(theme.id);
                  }}
                  className={`p-3 rounded-xl border-2 transition-all ${
                    settings.theme === theme.id 
                      ? 'border-[#10B981] bg-[#10B981]/10' 
                      : 'border-transparent bg-white/5'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${theme.colors} mx-auto mb-2 flex items-center justify-center`}>
                    <ThemeIcon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-[9px] text-white text-center leading-tight">{theme.id === 'auto' ? t('auto', lang) : t(theme.id, lang)}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-3 border-t border-white/5">
          <p className="text-sm text-white mb-3">{t('fontSize', lang)}</p>
          <div className="flex gap-2">
            {fontSizes.map(size => (
              <button
                key={size.id}
                onClick={() => setSettings(prev => ({ ...prev, fontSize: size.id }))}
                className={`flex-1 py-2 rounded-lg text-xs transition-colors ${
                  settings.fontSize === size.id 
                    ? 'bg-[#10B981] text-white' 
                    : 'bg-white/5 text-[#6B7280]'
                }`}
              >
                {t(size.id, lang)}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Notifications Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="liquid-glass overflow-hidden"
      >
        <div className="p-3 border-b border-white/5">
          <p className="text-xs text-[#6B7280] uppercase tracking-wider">{t('notifications', lang)}</p>
        </div>
        
        <div className="p-2">
          <div className="flex items-center justify-between p-3 hover:bg-white/5 transition-colors rounded-xl cursor-pointer" onClick={() => setShowNotifications(true)}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                <Bell className="w-4 h-4 text-[#10B981]" />
              </div>
              <div>
                <span className="text-sm text-white">{t('notificationSettings', lang)}</span>
                <p className="text-[10px] text-[#6B7280]">{settings.notifications ? (lang === 'ar' ? 'مفعل' : lang === 'ur' ? 'فعال' : 'Enabled') : (lang === 'ar' ? 'معطل' : lang === 'ur' ? 'غیر فعال' : 'Disabled')}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {settings.notifications && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#10B981]/20 text-[#10B981]">
                  {lang === 'ar' ? 'مشغل' : lang === 'ur' ? 'آن' : 'ON'}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-[#6B7280]" />
            </div>
          </div>
          
          <div className="p-3 border-t border-white/5">
            <p className="text-sm text-white mb-3">{t('adhanType', lang)}</p>
            <div className="flex gap-2">
              {adhanTypes.map(adhan => (
                <button
                  key={adhan.id}
                  onClick={() => setSettings(prev => ({ ...prev, adhanType: adhan.id }))}
                  className={`flex-1 py-2 rounded-lg text-xs transition-colors ${
                    settings.adhanType === adhan.id 
                      ? 'bg-[#10B981] text-white' 
                      : 'bg-white/5 text-[#6B7280]'
                  }`}
                >
                  {t(adhan.id, lang)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quran Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="liquid-glass overflow-hidden"
      >
        <div className="p-3 border-b border-white/5">
          <p className="text-xs text-[#6B7280] uppercase tracking-wider">{t('quran', lang)}</p>
        </div>
        
        <div className="p-3">
          <p className="text-sm text-white mb-3">{t('arabicScript', lang)}</p>
          <div className="flex gap-2">
            {(['uthmani', 'indopak'] as ArabicScript[]).map(script => (
              <button
                key={script}
                onClick={() => setSettings(prev => ({ ...prev, arabicScript: script }))}
                className={`flex-1 py-2 rounded-lg text-xs capitalize transition-colors ${
                  settings.arabicScript === script 
                    ? 'bg-[#10B981] text-white' 
                    : 'bg-white/5 text-[#6B7280]'
                }`}
              >
                {t(script, lang)}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* General Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="liquid-glass overflow-hidden"
      >
        <div className="p-3 border-b border-white/5">
          <p className="text-xs text-[#6B7280] uppercase tracking-wider">{t('general', lang)}</p>
        </div>
        
        <div className="p-2">
          <ToggleRow
            icon={Smartphone}
            label={t('hapticFeedback', lang)}
            checked={settings.hapticFeedback}
            onChange={() => toggleSetting('hapticFeedback')}
          />
          
          <ToggleRow
            icon={User}
            label={t('kidsMode', lang)}
            checked={settings.kidsMode}
            onChange={() => toggleSetting('kidsMode')}
          />
          
          <ToggleRow
            icon={Wifi}
            label={t('offlineMode', lang)}
            checked={settings.offlineMode}
            onChange={() => {
              toggleSetting('offlineMode');
              toast.info(settings.offlineMode ? t('offlineModeDisabled', lang) : t('offlineModeEnabled', lang));
            }}
          />
          
          <SettingRow
            icon={Globe}
            label={t('language', lang)}
            value={languages.find(l => l.id === settings.language)?.nativeName || 'English'}
            onClick={() => setShowLanguageSelector(true)}
          />
        </div>
      </motion.div>

      {/* Language Selector Modal */}
      <AnimatePresence>
        {showLanguageSelector && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowLanguageSelector(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card w-full max-w-sm overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">{t('language', lang)}</h3>
                  <p className="text-sm text-[#6B7280]">{t('selectLanguage', lang)}</p>
                </div>
                <button 
                  onClick={() => setShowLanguageSelector(false)}
                  className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10"
                >
                  <X className="w-4 h-4 text-[#6B7280]" />
                </button>
              </div>
              
              <div className="p-2">
                {languages.map(language => (
                  <button
                    key={language.id}
                    onClick={() => {
                      setSettings(prev => ({ ...prev, language: language.id }));
                      setShowLanguageSelector(false);
                      toast.success(`${t('languageChanged', lang)} ${language.nativeName}`);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-colors ${
                      settings.language === language.id 
                        ? 'bg-[#10B981]/20 border border-[#10B981]/50' 
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{language.flag}</span>
                      <div className="text-left">
                        <p className="text-white font-medium">{language.nativeName}</p>
                        <p className="text-xs text-[#6B7280]">{language.name}</p>
                      </div>
                    </div>
                    {settings.language === language.id && (
                      <Check className="w-5 h-5 text-[#10B981]" />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Data Management */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="liquid-glass overflow-hidden"
      >
        <div className="p-3 border-b border-white/5">
          <p className="text-xs text-[#6B7280] uppercase tracking-wider">{t('data', lang)}</p>
        </div>
        
        <div className="p-2">
          <SettingRow
            icon={Download}
            label={t('exportData', lang)}
            onClick={handleExport}
            showArrow={false}
          />
          
          <button
            onClick={clearAllData}
            className="w-full flex items-center justify-between p-3 hover:bg-red-500/10 transition-colors rounded-xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                <Trash2 className="w-4 h-4 text-red-400" />
              </div>
              <span className="text-sm text-red-400">{t('clearAllData', lang)}</span>
            </div>
          </button>
        </div>
      </motion.div>

      {/* About & Privacy */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="liquid-glass overflow-hidden"
      >
        <div className="p-3 border-b border-white/5">
          <p className="text-xs text-[#6B7280] uppercase tracking-wider">{t('about', lang)}</p>
        </div>
        
        <div className="p-2">
          <SettingRow
            icon={Info}
            label={t('aboutNoor', lang)}
            onClick={() => setShowAbout(true)}
          />
          
          <SettingRow
            icon={Shield}
            label={t('privacySecurity', lang)}
            onClick={() => setShowPrivacy(true)}
          />
          
          <SettingRow
            icon={HelpCircle}
            label={t('helpSupport', lang)}
            onClick={() => toast.info('Contact: support@noor.app')}
            showArrow={false}
          />
        </div>
      </motion.div>

      {/* Version */}
      <div className="text-center py-4">
        <p className="text-xs text-[#6B7280]">Noor v1.0.0</p>
        <p className="text-[10px] text-[#10B981]">{t('initialized', lang)}</p>
      </div>
    </div>
  );
}
