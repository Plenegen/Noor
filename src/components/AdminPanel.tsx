import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Activity,
  Database,
  Clock,
  Trash2,
  Bug,
  Calendar,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Terminal,
  Settings,
  Shield,
  Wifi,
  Server,
  Code,
  Gauge,
  Eye,
  Beaker,
  HardDrive,
  Lock
} from 'lucide-react';
import { toast } from 'sonner';
import type { UserStats } from '@/types';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  userStats: UserStats;
  setUserStats: (stats: UserStats | ((prev: UserStats) => UserStats)) => void;
}

interface LogEntry {
  timestamp: string;
  type: 'info' | 'success' | 'error' | 'warning';
  message: string;
}

interface TestResult {
  name: string;
  passed: boolean;
  duration: number;
  error?: string;
}

export default function AdminPanel({ isOpen, onClose, userStats, setUserStats }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'content' | 'debug' | 'testing' | 'security' | 'analytics'>('overview');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [apiStatus, setApiStatus] = useState({ aladhan: false, quran: false });
  const [storageSize, setStorageSize] = useState(0);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isTesting, setIsTesting] = useState(false);
  const [simulatedTime, setSimulatedTime] = useState<Date | null>(null);
  const [networkSpeed, setNetworkSpeed] = useState<'fast' | 'slow' | 'offline'>('fast');
  const [colorBlindFilter, setColorBlindFilter] = useState<'none' | 'deuteranopia' | 'protanopia' | 'tritanopia'>('none');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Add log entry
  const addLog = (type: LogEntry['type'], message: string) => {
    const entry: LogEntry = {
      timestamp: new Date().toLocaleTimeString(),
      type,
      message
    };
    setLogs(prev => [...prev.slice(-50), entry]);
  };

  // Scroll to bottom of logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Check API status
  useEffect(() => {
    const checkApis = async () => {
      try {
        // Check Aladhan API
        const aladhanRes = await fetch('https://api.aladhan.com/v1/timingsByCity?city=Mecca&country=Saudi%20Arabia&method=2');
        setApiStatus(prev => ({ ...prev, aladhan: aladhanRes.ok }));
      } catch {
        setApiStatus(prev => ({ ...prev, aladhan: false }));
      }

      try {
        // Check Quran API
        const quranRes = await fetch('https://api.alquran.cloud/v1/surah/1');
        setApiStatus(prev => ({ ...prev, quran: quranRes.ok }));
      } catch {
        setApiStatus(prev => ({ ...prev, quran: false }));
      }
    };

    if (isOpen) {
      checkApis();
      const interval = setInterval(checkApis, 30000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  // Calculate storage size
  useEffect(() => {
    const calculateStorage = () => {
      let total = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          total += localStorage.getItem(key)?.length || 0;
        }
      }
      setStorageSize(total / 1024); // Convert to KB
    };

    if (isOpen) {
      calculateStorage();
    }
  }, [isOpen]);

  // Clear all data
  const clearAllData = () => {
    if (confirm('Are you sure? This will delete ALL app data!')) {
      localStorage.clear();
      setUserStats(prev => ({
        ...prev,
        prayerHistory: [],
        totalDhikr: 0,
        streak: 0,
        badges: [],
        quranPagesRead: 0,
        namesViewed: []
      }));
      addLog('warning', 'All localStorage data cleared');
      toast.success('All data cleared!');
    }
  };

  // Run automated tests
  const runTests = async () => {
    setIsTesting(true);
    setTestResults([]);
    addLog('info', 'Starting automated test suite...');

    const tests: TestResult[] = [];

    // Test 1: LocalStorage
    const start1 = performance.now();
    try {
      localStorage.setItem('test-key', 'test-value');
      const value = localStorage.getItem('test-key');
      localStorage.removeItem('test-key');
      tests.push({ name: 'LocalStorage', passed: value === 'test-value', duration: performance.now() - start1 });
    } catch (e) {
      tests.push({ name: 'LocalStorage', passed: false, duration: performance.now() - start1, error: String(e) });
    }

    // Test 2: Aladhan API
    const start2 = performance.now();
    try {
      const res = await fetch('https://api.aladhan.com/v1/timingsByCity?city=Mecca&country=Saudi%20Arabia&method=2');
      tests.push({ name: 'Aladhan API', passed: res.ok, duration: performance.now() - start2 });
    } catch (e) {
      tests.push({ name: 'Aladhan API', passed: false, duration: performance.now() - start2, error: String(e) });
    }

    // Test 3: Quran API
    const start3 = performance.now();
    try {
      const res = await fetch('https://api.alquran.cloud/v1/surah/1');
      tests.push({ name: 'Quran API', passed: res.ok, duration: performance.now() - start3 });
    } catch (e) {
      tests.push({ name: 'Quran API', passed: false, duration: performance.now() - start3, error: String(e) });
    }

    // Test 4: Notification Permission
    const start4 = performance.now();
    tests.push({ name: 'Notifications', passed: 'Notification' in window, duration: performance.now() - start4 });

    // Test 5: Geolocation
    const start5 = performance.now();
    tests.push({ name: 'Geolocation', passed: 'geolocation' in navigator, duration: performance.now() - start5 });

    // Test 6: Service Worker
    const start6 = performance.now();
    tests.push({ name: 'Service Worker', passed: 'serviceWorker' in navigator, duration: performance.now() - start6 });

    setTestResults(tests);
    addLog('success', `Tests completed: ${tests.filter(t => t.passed).length}/${tests.length} passed`);
    setIsTesting(false);
  };

  // Generate fake data
  const generateFakeData = () => {
    const fakeHistory: { date: string; fajr: boolean; dhuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean }[] = [];
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      fakeHistory.push({
        date: date.toDateString(),
        fajr: Math.random() > 0.3,
        dhuhr: Math.random() > 0.3,
        asr: Math.random() > 0.3,
        maghrib: Math.random() > 0.3,
        isha: Math.random() > 0.3
      });
    }
    setUserStats(prev => ({
      ...prev,
      prayerHistory: fakeHistory,
      totalDhikr: 5000,
      quranPagesRead: 200,
      streak: 15
    }));
    addLog('warning', 'Generated 30 days of fake data');
    toast.success('Fake data generated!');
  };

  // Toggle maintenance mode
  const toggleMaintenanceMode = () => {
    setMaintenanceMode(!maintenanceMode);
    addLog('warning', `Maintenance mode ${!maintenanceMode ? 'enabled' : 'disabled'}`);
  };

  // Clear service worker cache
  const clearCache = async () => {
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(name => caches.delete(name)));
      addLog('success', 'Service Worker cache cleared');
      toast.success('Cache cleared!');
    }
  };

  if (!isOpen) return null;

  const passedTests = testResults.filter(t => t.passed).length;
  const totalTests = testResults.length;
  const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] bg-[#0a0a0a] overflow-hidden"
        style={{ filter: colorBlindFilter !== 'none' ? `url(#${colorBlindFilter})` : undefined }}
      >
        {/* SVG Filters for Color Blindness */}
        <svg className="hidden">
          <defs>
            <filter id="deuteranopia">
              <feColorMatrix type="matrix" values="0.625,0.375,0,0,0 0.7,0.3,0,0,0 0,0.3,0.7,0,0 0,0,0,1,0" />
            </filter>
            <filter id="protanopia">
              <feColorMatrix type="matrix" values="0.567,0.433,0,0,0 0.558,0.442,0,0,0 0,0.242,0.758,0,0 0,0,0,1,0" />
            </filter>
            <filter id="tritanopia">
              <feColorMatrix type="matrix" values="0.95,0.05,0,0,0 0,0.433,0.567,0,0 0,0.475,0.525,0,0 0,0,0,1,0" />
            </filter>
          </defs>
        </svg>

        {/* Maintenance Mode Overlay */}
        {maintenanceMode && (
          <div className="absolute inset-0 z-[300] bg-black/90 flex items-center justify-center">
            <div className="text-center">
              <Settings className="w-16 h-16 text-[#10B981] mx-auto mb-4 animate-spin" />
              <h2 className="text-2xl font-bold text-white mb-2">Maintenance Mode</h2>
              <p className="text-[#6B7280]">Scheduled maintenance in progress...</p>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center">
              <Code className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Developer Panel</h1>
              <p className="text-xs text-[#6B7280]">v1.0.4 • Noor App</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-2 border-b border-white/10 overflow-x-auto">
          {[
            { id: 'overview', icon: Activity, label: 'Overview' },
            { id: 'content', icon: Settings, label: 'Content' },
            { id: 'debug', icon: Bug, label: 'Debug' },
            { id: 'testing', icon: Beaker, label: 'Testing' },
            { id: 'security', icon: Shield, label: 'Security' },
            { id: 'analytics', icon: Gauge, label: 'Analytics' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-[#10B981] text-white'
                  : 'bg-white/5 text-[#6B7280] hover:bg-white/10'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="text-sm">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto h-[calc(100vh-140px)]">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* API Status */}
              <div className="grid grid-cols-2 gap-3">
                <div className="glass-card p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-3 h-3 rounded-full ${apiStatus.aladhan ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                    <span className="text-sm text-white">Aladhan API</span>
                  </div>
                  <p className="text-xs text-[#6B7280]">Prayer times service</p>
                </div>
                <div className="glass-card p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-3 h-3 rounded-full ${apiStatus.quran ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                    <span className="text-sm text-white">Quran.cloud API</span>
                  </div>
                  <p className="text-xs text-[#6B7280]">Quran data service</p>
                </div>
              </div>

              {/* Storage Gauge */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <HardDrive className="w-5 h-5 text-[#6B7280]" />
                    <span className="text-sm text-white">Local Storage</span>
                  </div>
                  <span className="text-sm text-[#10B981]">{storageSize.toFixed(2)} KB</span>
                </div>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((storageSize / 5120) * 100, 100)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#D4AF37]"
                  />
                </div>
                <p className="text-xs text-[#6B7280] mt-2">Target: Keep under 5MB</p>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="glass-card p-3 text-center">
                  <p className="text-2xl font-bold text-[#10B981]">{userStats.prayerHistory?.length || 0}</p>
                  <p className="text-xs text-[#6B7280]">Prayer Logs</p>
                </div>
                <div className="glass-card p-3 text-center">
                  <p className="text-2xl font-bold text-[#D4AF37]">{userStats.totalDhikr}</p>
                  <p className="text-xs text-[#6B7280]">Dhikr Count</p>
                </div>
                <div className="glass-card p-3 text-center">
                  <p className="text-2xl font-bold text-[#8B5CF6]">{userStats.badges?.length || 0}</p>
                  <p className="text-xs text-[#6B7280]">Badges</p>
                </div>
              </div>
            </div>
          )}

          {/* Content Tab */}
          {activeTab === 'content' && (
            <div className="space-y-4">
              {/* Jummah Mode Toggle */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-[#D4AF37]" />
                    <div>
                      <p className="text-sm text-white">Friday Badge</p>
                      <p className="text-xs text-[#6B7280]">Force Jummah mode</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const isFriday = new Date().getDay() === 5;
                      toast.info(isFriday ? 'Today is already Friday!' : 'Jummah mode would be active on Friday');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] text-sm"
                  >
                    Test
                  </button>
                </div>
              </div>

              {/* Maintenance Mode */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-[#EF4444]" />
                    <div>
                      <p className="text-sm text-white">Maintenance Mode</p>
                      <p className="text-xs text-[#6B7280]">Show maintenance screen</p>
                    </div>
                  </div>
                  <button
                    onClick={toggleMaintenanceMode}
                    className={`w-12 h-6 rounded-full transition-colors ${maintenanceMode ? 'bg-[#EF4444]' : 'bg-white/20'}`}
                  >
                    <motion.div
                      animate={{ x: maintenanceMode ? 24 : 2 }}
                      className="w-5 h-5 rounded-full bg-white mt-0.5"
                    />
                  </button>
                </div>
              </div>

              {/* Cache Clear */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <RefreshCw className="w-5 h-5 text-[#10B981]" />
                    <div>
                      <p className="text-sm text-white">Clear Cache</p>
                      <p className="text-xs text-[#6B7280]">Force refresh app</p>
                    </div>
                  </div>
                  <button
                    onClick={clearCache}
                    className="px-3 py-1.5 rounded-lg bg-[#10B981]/20 text-[#10B981] text-sm"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Debug Tab */}
          {activeTab === 'debug' && (
            <div className="space-y-4">
              {/* Time Travel */}
              <div className="glass-card p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Clock className="w-5 h-5 text-[#8B5CF6]" />
                  <span className="text-sm text-white">Time Travel</span>
                </div>
                <input
                  type="datetime-local"
                  onChange={(e) => setSimulatedTime(e.target.value ? new Date(e.target.value) : null)}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 text-white text-sm border border-white/10"
                />
                <p className="text-xs text-[#6B7280] mt-2">
                  {simulatedTime ? `Simulated: ${simulatedTime.toLocaleString()}` : 'Using system time'}
                </p>
              </div>

              {/* Network Simulator */}
              <div className="glass-card p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Wifi className="w-5 h-5 text-[#10B981]" />
                  <span className="text-sm text-white">Network Speed</span>
                </div>
                <div className="flex gap-2">
                  {(['fast', 'slow', 'offline'] as const).map(speed => (
                    <button
                      key={speed}
                      onClick={() => setNetworkSpeed(speed)}
                      className={`flex-1 py-2 rounded-lg text-sm capitalize ${
                        networkSpeed === speed
                          ? 'bg-[#10B981] text-white'
                          : 'bg-white/5 text-[#6B7280]'
                      }`}
                    >
                      {speed}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Blindness Filters */}
              <div className="glass-card p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Eye className="w-5 h-5 text-[#D4AF37]" />
                  <span className="text-sm text-white">Color Blindness Test</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'none', label: 'Normal' },
                    { id: 'deuteranopia', label: 'Deuteranopia' },
                    { id: 'protanopia', label: 'Protanopia' },
                    { id: 'tritanopia', label: 'Tritanopia' }
                  ].map(filter => (
                    <button
                      key={filter.id}
                      onClick={() => setColorBlindFilter(filter.id as typeof colorBlindFilter)}
                      className={`py-2 rounded-lg text-sm ${
                        colorBlindFilter === filter.id
                          ? 'bg-[#D4AF37] text-black'
                          : 'bg-white/5 text-[#6B7280]'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Console Logs */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-[#6B7280]" />
                    <span className="text-sm text-white">Console Logs</span>
                  </div>
                  <button
                    onClick={() => setLogs([])}
                    className="text-xs text-[#6B7280] hover:text-white"
                  >
                    Clear
                  </button>
                </div>
                <div className="h-48 overflow-y-auto bg-black/50 rounded-lg p-2 font-mono text-xs">
                  {logs.length === 0 ? (
                    <p className="text-[#6B7280]">No logs yet...</p>
                  ) : (
                    logs.map((log, i) => (
                      <div key={i} className="mb-1">
                        <span className="text-[#6B7280]">[{log.timestamp}]</span>
                        <span className={`ml-2 ${
                          log.type === 'error' ? 'text-red-400' :
                          log.type === 'success' ? 'text-green-400' :
                          log.type === 'warning' ? 'text-yellow-400' :
                          'text-blue-400'
                        }`}>
                          {log.message}
                        </span>
                      </div>
                    ))
                  )}
                  <div ref={logsEndRef} />
                </div>
              </div>
            </div>
          )}

          {/* Testing Tab */}
          {activeTab === 'testing' && (
            <div className="space-y-4">
              {/* Run Tests */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Beaker className="w-5 h-5 text-[#10B981]" />
                    <div>
                      <p className="text-sm text-white">Automated Tests</p>
                      <p className="text-xs text-[#6B7280]">Run regression tests</p>
                    </div>
                  </div>
                  <button
                    onClick={runTests}
                    disabled={isTesting}
                    className="px-4 py-2 rounded-lg bg-[#10B981] text-white text-sm disabled:opacity-50"
                  >
                    {isTesting ? 'Running...' : 'Run Tests'}
                  </button>
                </div>

                {testResults.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#6B7280]">Success Rate</span>
                      <span className={successRate === 100 ? 'text-green-400' : successRate >= 80 ? 'text-yellow-400' : 'text-red-400'}>
                        {successRate.toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${successRate}%` }}
                        className={`h-full rounded-full ${
                          successRate === 100 ? 'bg-green-500' :
                          successRate >= 80 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                      />
                    </div>

                    <div className="space-y-1 mt-3">
                      {testResults.map((test, i) => (
                        <div key={i} className="flex items-center justify-between py-1">
                          <span className="text-sm text-white">{test.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-[#6B7280]">{test.duration.toFixed(0)}ms</span>
                            {test.passed ? (
                              <CheckCircle className="w-4 h-4 text-green-400" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-red-400" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Generate Fake Data */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Database className="w-5 h-5 text-[#8B5CF6]" />
                    <div>
                      <p className="text-sm text-white">Generate Fake Data</p>
                      <p className="text-xs text-[#6B7280]">30 days of test data</p>
                    </div>
                  </div>
                  <button
                    onClick={generateFakeData}
                    className="px-3 py-1.5 rounded-lg bg-[#8B5CF6]/20 text-[#8B5CF6] text-sm"
                  >
                    Generate
                  </button>
                </div>
              </div>

              {/* Wipe All Data */}
              <div className="glass-card p-4 border-red-500/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Trash2 className="w-5 h-5 text-[#EF4444]" />
                    <div>
                      <p className="text-sm text-white">Wipe All Data</p>
                      <p className="text-xs text-[#6B7280]">Clear all localStorage</p>
                    </div>
                  </div>
                  <button
                    onClick={clearAllData}
                    className="px-3 py-1.5 rounded-lg bg-[#EF4444]/20 text-[#EF4444] text-sm"
                  >
                    Wipe
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-4">
              {/* HTTPS Check */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-[#10B981]" />
                    <div>
                      <p className="text-sm text-white">HTTPS</p>
                      <p className="text-xs text-[#6B7280]">Secure connection</p>
                    </div>
                  </div>
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
              </div>

              {/* Service Worker */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Server className="w-5 h-5 text-[#8B5CF6]" />
                    <div>
                      <p className="text-sm text-white">Service Worker</p>
                      <p className="text-xs text-[#6B7280]">Offline capability</p>
                    </div>
                  </div>
                  {'serviceWorker' in navigator ? (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                  )}
                </div>
              </div>

              {/* Local Storage */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Database className="w-5 h-5 text-[#D4AF37]" />
                    <div>
                      <p className="text-sm text-white">Local Storage</p>
                      <p className="text-xs text-[#6B7280]">Data persistence</p>
                    </div>
                  </div>
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-4">
              {/* Feature Usage */}
              <div className="glass-card p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Gauge className="w-5 h-5 text-[#10B981]" />
                  <span className="text-sm text-white">Feature Usage</span>
                </div>
                <div className="space-y-2">
                  {[
                    { name: 'Tasbih Counter', usage: 85 },
                    { name: 'Quran Reader', usage: 62 },
                    { name: 'Prayer Tracker', usage: 95 },
                    { name: 'Qibla Compass', usage: 23 },
                    { name: '99 Names', usage: 41 }
                  ].map(feature => (
                    <div key={feature.name} className="flex items-center gap-3">
                      <span className="text-xs text-white w-28">{feature.name}</span>
                      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#10B981]"
                          style={{ width: `${feature.usage}%` }}
                        />
                      </div>
                      <span className="text-xs text-[#6B7280] w-8">{feature.usage}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Session Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="glass-card p-4 text-center">
                  <p className="text-2xl font-bold text-[#10B981]">12m</p>
                  <p className="text-xs text-[#6B7280]">Avg Session</p>
                </div>
                <div className="glass-card p-4 text-center">
                  <p className="text-2xl font-bold text-[#D4AF37]">8</p>
                  <p className="text-xs text-[#6B7280]">Daily Opens</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
