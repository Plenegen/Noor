import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { LanguageType } from "@/types";
import { getTranslation } from "./translations";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Translation helper
export function t(key: Parameters<typeof getTranslation>[1], lang: LanguageType = 'en'): string {
  return getTranslation(lang, key);
}

// Greeting based on time
export function getGreeting(): { text: string; icon: 'sun' | 'moon' | 'cloud' } {
  const hour = new Date().getHours();
  
  if (hour >= 5 && hour < 12) {
    return { text: 'Sabah al-Khair', icon: 'sun' };
  } else if (hour >= 12 && hour < 17) {
    return { text: 'Assalamu Alaikum', icon: 'cloud' };
  } else {
    return { text: 'Massa al-Khair', icon: 'moon' };
  }
}

// Get greeting based on language
export function getGreetingByLang(lang: LanguageType): { text: string; icon: 'sun' | 'moon' | 'cloud' } {
  const hour = new Date().getHours();
  
  if (hour >= 5 && hour < 12) {
    return { text: t('greetingMorning', lang), icon: 'sun' };
  } else if (hour >= 12 && hour < 17) {
    return { text: t('greetingDay', lang), icon: 'cloud' };
  } else {
    return { text: t('greetingEvening', lang), icon: 'moon' };
  }
}

// Get current time period for astro-sync theme
export function getTimePeriod(): 'dawn' | 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = new Date().getHours();
  
  if (hour >= 4 && hour < 6) return 'dawn';
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

// Get astro-sync theme colors based on time - completely unique colors per period
export function getAstroSyncTheme() {
  const period = getTimePeriod();
  
  const themes = {
    dawn: {
      primary: '#F97316',      // Orange (sunrise)
      secondary: '#EA580C',    // Darker orange
      accent: '#FDBA74',       // Light orange
      bg: '#1a1208',           // Dark orange-black
      text: '#FFFFFF',
      muted: '#A88B7B',        // Orange-tinted gray
      border: 'rgba(249, 115, 22, 0.2)',
      glow: 'rgba(249, 115, 22, 0.3)'
    },
    morning: {
      primary: '#EAB308',      // Yellow (morning sun)
      secondary: '#CA8A04',    // Darker yellow
      accent: '#FEF08A',       // Light yellow
      bg: '#1a1808',           // Dark yellow-black
      text: '#FFFFFF',
      muted: '#A8A07B',        // Yellow-tinted gray
      border: 'rgba(234, 179, 8, 0.2)',
      glow: 'rgba(234, 179, 8, 0.3)'
    },
    afternoon: {
      primary: '#0EA5E9',      // Sky blue
      secondary: '#0284C7',    // Darker sky blue
      accent: '#7DD3FC',       // Light sky blue
      bg: '#081520',           // Dark sky-black
      text: '#FFFFFF',
      muted: '#7B9AA8',        // Sky-tinted gray
      border: 'rgba(14, 165, 233, 0.2)',
      glow: 'rgba(14, 165, 233, 0.3)'
    },
    evening: {
      primary: '#A855F7',      // Purple (sunset)
      secondary: '#9333EA',    // Darker purple
      accent: '#D8B4FE',       // Light purple
      bg: '#150820',           // Dark purple-black
      text: '#FFFFFF',
      muted: '#9B7BA8',        // Purple-tinted gray
      border: 'rgba(168, 85, 247, 0.2)',
      glow: 'rgba(168, 85, 247, 0.3)'
    },
    night: {
      primary: '#6366F1',      // Indigo (night sky)
      secondary: '#4F46E5',    // Darker indigo
      accent: '#A5B4FC',       // Light indigo
      bg: '#080820',           // Dark indigo-black
      text: '#FFFFFF',
      muted: '#7B7BA8',        // Indigo-tinted gray
      border: 'rgba(99, 102, 241, 0.2)',
      glow: 'rgba(99, 102, 241, 0.3)'
    }
  };
  
  return themes[period];
}

// Format time from API
export function formatTime(timeStr: string): string {
  if (!timeStr) return '--:--';
  const [hours, minutes] = timeStr.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const formattedHour = hour % 12 || 12;
  return `${formattedHour}:${minutes} ${ampm}`;
}

// Format countdown
export function formatCountdown(seconds: number): string {
  if (seconds <= 0) return '00:00:00';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Vibration feedback - works on both iOS and Android
export function vibrate(duration: number = 10): void {
  // Try standard vibration API (Android)
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(duration);
    return;
  }
  
  // iOS doesn't support navigator.vibrate, use visual feedback instead
  // The user will see the UI response
}

// Play success sound
export function playSuccessSound(): void {
  try {
    const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 880; // A5
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  } catch {
    // Silent fail
  }
}

// Play click sound
export function playClickSound(): void {
  try {
    const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 600;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  } catch {
    // Silent fail
  }
}

// Adhan audio URLs (using reliable CDN sources)
const adhanAudioUrls: Record<string, string> = {
  makkah: 'https://cdn.islamic.network/adhan/makkah.mp3',
  madinah: 'https://cdn.islamic.network/adhan/madinah.mp3',
  aqsa: 'https://cdn.islamic.network/adhan/aqsa.mp3'
};

// Global audio element for Adhan
let adhanAudio: HTMLAudioElement | null = null;

// Play Adhan audio
export function playAdhan(type: string = 'makkah'): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      // Stop any currently playing Adhan
      if (adhanAudio) {
        adhanAudio.pause();
        adhanAudio.currentTime = 0;
      }
      
      const audioUrl = adhanAudioUrls[type] || adhanAudioUrls.makkah;
      adhanAudio = new Audio(audioUrl);
      adhanAudio.volume = 0.8;
      
      adhanAudio.addEventListener('ended', () => {
        resolve();
      });
      
      adhanAudio.addEventListener('error', () => {
        reject(new Error('Failed to play Adhan audio'));
      });
      
      // Handle autoplay restrictions
      const playPromise = adhanAudio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => resolve())
          .catch((error) => {
            console.warn('Adhan autoplay blocked:', error);
            reject(error);
          });
      }
    } catch (error) {
      reject(error);
    }
  });
}

// Stop Adhan audio
export function stopAdhan(): void {
  if (adhanAudio) {
    adhanAudio.pause();
    adhanAudio.currentTime = 0;
    adhanAudio = null;
  }
}

// Check if current time is Makruh time (discouraged prayer times)
export function checkMakruhTime(prayerTimes: { fajr: string; sunrise: string; dhuhr: string; asr: string; maghrib: string }): { isMakruh: boolean; reason: string | null } {
  const now = new Date();
  const currentHours = now.getHours();
  const currentMinutes = now.getMinutes();
  const currentTime = currentHours * 60 + currentMinutes;
  
  // Parse prayer times to minutes
  const parseTime = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };
  
  const fajrTime = parseTime(prayerTimes.fajr);
  const sunriseTime = parseTime(prayerTimes.sunrise);
  const dhuhrTime = parseTime(prayerTimes.dhuhr);
  const asrTime = parseTime(prayerTimes.asr);
  const maghribTime = parseTime(prayerTimes.maghrib);
  
  // Makruh time 1: After Fajr until sunrise (approx 20-30 min after Fajr)
  if (currentTime >= fajrTime + 30 && currentTime < sunriseTime + 15) {
    return { isMakruh: true, reason: 'afterFajr' };
  }
  
  // Makruh time 2: At noon (when sun is at zenith) - approx 10 min before Dhuhr
  if (currentTime >= dhuhrTime - 10 && currentTime < dhuhrTime + 5) {
    return { isMakruh: true, reason: 'atNoon' };
  }
  
  // Makruh time 3: After Asr until sunset (Maghrib)
  if (currentTime >= asrTime + 30 && currentTime < maghribTime) {
    return { isMakruh: true, reason: 'afterAsr' };
  }
  
  return { isMakruh: false, reason: null };
}

// Get Hijri month name
export function getHijriMonthName(month: number): string {
  const months = [
    'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
    'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban',
    'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'
  ];
  return months[month - 1] || '';
}

// Calculate prayer progress
export function calculatePrayerProgress(currentTime: Date, prayerTime: string): number {
  if (!prayerTime) return 0;
  
  const [hours, minutes] = prayerTime.split(':').map(Number);
  const prayerDate = new Date();
  prayerDate.setHours(hours, minutes, 0);
  
  const prevPrayerTime = new Date(prayerDate.getTime() - 24 * 60 * 60 * 1000);
  const totalDuration = prayerDate.getTime() - prevPrayerTime.getTime();
  const elapsed = currentTime.getTime() - prevPrayerTime.getTime();
  
  return Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
}

// Format date
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

// Get day name
export function getDayName(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

// Check if it's Friday
export function isFriday(): boolean {
  return new Date().getDay() === 5;
}

// Check if it's Ramadan (simplified - would need actual Hijri calculation)
export function isRamadan(): boolean {
  // This is a placeholder - actual implementation would check Hijri date
  return false;
}

// Generate heatmap data from actual prayer history
export function generateHeatmapDataFromHistory(
  prayerHistory: { date: string; fajr: boolean; dhuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean }[]
): { date: string; completed: number }[] {
  const data = [];
  const today = new Date();
  
  // Create a map of date to prayer completion
  const historyMap = new Map();
  prayerHistory.forEach(entry => {
    const completed = 
      (entry.fajr ? 1 : 0) + 
      (entry.dhuhr ? 1 : 0) + 
      (entry.asr ? 1 : 0) + 
      (entry.maghrib ? 1 : 0) + 
      (entry.isha ? 1 : 0);
    historyMap.set(entry.date, completed);
  });
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    data.push({
      date: dateStr,
      completed: historyMap.get(dateStr) || 0
    });
  }
  
  return data;
}

// Calculate streak color
export function getStreakColor(streak: number): string {
  if (streak >= 7) return '#3B82F6'; // Blue (Ice)
  if (streak >= 3) return '#F97316'; // Orange
  return '#EF4444'; // Red
}

// Get badge icon
export function getBadgeIcon(badgeId: string): string {
  const icons: Record<string, string> = {
    'first-week': '🏆',
    'juz-30': '📖',
    'dhikr-1000': '📿',
    'streak-7': '🔥',
    'streak-30': '💎',
    'quran-complete': '✨',
    'prayer-on-time': '⏰',
    'sunnah-master': '🌟'
  };
  return icons[badgeId] || '🏅';
}

// Local storage helpers
export function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function setToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silent fail
  }
}

// Debounce function
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Throttle function
export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// Convert number to Arabic
export function toArabicNumber(num: number): string {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(d => arabicDigits[parseInt(d)] || d).join('');
}

// Get reciter name
export function getReciterName(identifier: string): string {
  const reciters: Record<string, string> = {
    'ar.alafasy': 'Mishary Rashid Alafasy',
    'ar.abdulbasit': 'Abdul Basit Abdul Samad',
    'ar.husary': 'Mahmoud Khalil Al-Husary',
    'ar.minshawi': 'Mohamed Siddiq El-Minshawi',
    'ar.ajamy': 'Ahmed ibn Ali al-Ajamy'
  };
  return reciters[identifier] || identifier;
}

// Calculate Zakat
export function calculateZakat(
  cash: number,
  gold: number,
  silver: number,
  investments: number = 0,
  debts: number = 0,
  goldPrice: number = 75,
  silverPrice: number = 1
): { totalWealth: number; zakatDue: number; meetsNisab: boolean; nisabThreshold: number } {
  const goldValue = gold * goldPrice;
  const silverValue = silver * silverPrice;
  const totalWealth = cash + goldValue + silverValue + investments - debts;
  
  // Nisab is approximately 85g of gold or 595g of silver
  const nisabValue = 85 * goldPrice;
  const meetsNisab = totalWealth >= nisabValue;
  const zakatDue = meetsNisab ? totalWealth * 0.025 : 0;
  
  return {
    totalWealth: Math.max(0, totalWealth),
    zakatDue,
    meetsNisab,
    nisabThreshold: nisabValue
  };
}

// Export data as JSON
export function exportData(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Generate monthly report
export function generateMonthlyReport(stats: unknown): string {
  const date = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  return `
Noor - Monthly Spiritual Report
================================
Month: ${date}

Your spiritual journey this month:
${JSON.stringify(stats, null, 2)}

Generated by Noor App
  `.trim();
}

// Request notification permission
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('[Notifications] Not supported in this browser');
    return false;
  }
  
  try {
    const permission = await Notification.requestPermission();
    console.log('[Notifications] Permission status:', permission);
    return permission === 'granted';
  } catch (error) {
    console.error('[Notifications] Error requesting permission:', error);
    return false;
  }
}

// Check if notifications are supported and permitted
export function canSendNotifications(): { canSend: boolean; reason: string } {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { canSend: false, reason: 'Notifications not supported in this browser' };
  }
  
  if (Notification.permission === 'denied') {
    return { canSend: false, reason: 'Notification permission denied. Please enable in browser settings.' };
  }
  
  if (Notification.permission !== 'granted') {
    return { canSend: false, reason: 'Notification permission not granted yet.' };
  }
  
  return { canSend: true, reason: '' };
}

// Send notification using service worker (required for mobile)
export async function sendNotification(title: string, options?: NotificationOptions): Promise<boolean> {
  if (typeof window === 'undefined') {
    console.warn('[Notifications] Window not available');
    return false;
  }
  
  // Check permission
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    console.warn('[Notifications] Permission not granted');
    return false;
  }
  
  try {
    // Try service worker first (required for mobile/PWA)
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, {
        icon: '/icon-app.jpg',
        badge: '/icon-app.jpg',
        tag: 'noor-app-' + Date.now(),
        requireInteraction: false,
        silent: false,
        ...options
      });
      console.log('[Notifications] Sent via service worker:', title);
      return true;
    }
    
    // Fallback to standard Notification API
    const notification = new Notification(title, {
      icon: '/icon-app.jpg',
      badge: '/icon-app.jpg',
      tag: 'noor-app-' + Date.now(),
      requireInteraction: false,
      silent: false,
      ...options
    });
    
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
    
    setTimeout(() => notification.close(), 10000);
    
    console.log('[Notifications] Sent via standard API:', title);
    return true;
  } catch (error) {
    console.error('[Notifications] Failed to send:', error);
    return false;
  }
}

// Test notification with proper permission check
export async function testNotification(): Promise<{ success: boolean; message: string }> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { success: false, message: 'Notifications not supported in this browser' };
  }
  
  // Check current permission
  console.log('[Notifications] Current permission:', Notification.permission);
  
  // If not granted, try to request
  if (Notification.permission !== 'granted') {
    if (Notification.permission === 'denied') {
      return { success: false, message: 'Permission denied. Please enable notifications in browser settings.' };
    }
    
    // Request permission
    const granted = await requestNotificationPermission();
    if (!granted) {
      return { success: false, message: 'Permission not granted. Please allow notifications.' };
    }
  }
  
  // Ensure service worker is ready
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.ready;
      console.log('[Notifications] Service worker ready');
    } catch (e) {
      console.warn('[Notifications] Service worker not ready:', e);
    }
  }
  
  // Now try to send
  const sent = await sendNotification('Noor App Test', {
    body: 'Notifications are working! 🎉',
    icon: '/icon-app.jpg',
    badge: '/icon-app.jpg',
    tag: 'noor-test-' + Date.now()
  });
  
  if (sent) {
    return { success: true, message: 'Test notification sent successfully!' };
  } else {
    return { success: false, message: 'Failed to send notification. Please check browser settings.' };
  }
}

// Get Qibla direction
export function calculateQiblaDirection(latitude: number, longitude: number): number {
  // Kaaba coordinates
  const kaabaLat = 21.422487;
  const kaabaLng = 39.826206;
  
  const lat1 = latitude * (Math.PI / 180);
  const lat2 = kaabaLat * (Math.PI / 180);
  const lngDiff = (kaabaLng - longitude) * (Math.PI / 180);
  
  const y = Math.sin(lngDiff) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(lngDiff);
  
  let direction = Math.atan2(y, x) * (180 / Math.PI);
  direction = (direction + 360) % 360;
  
  return Math.round(direction);
}

// Get device orientation (for Qibla compass)
export function getDeviceOrientation(): Promise<{ alpha: number; beta: number; gamma: number } | null> {
  return new Promise((resolve) => {
    if (!window.DeviceOrientationEvent) {
      resolve(null);
      return;
    }
    
    const handler = (event: DeviceOrientationEvent) => {
      window.removeEventListener('deviceorientation', handler);
      resolve({
        alpha: event.alpha || 0,
        beta: event.beta || 0,
        gamma: event.gamma || 0
      });
    };
    
    window.addEventListener('deviceorientation', handler, { once: true });
    
    // Timeout after 3 seconds
    setTimeout(() => {
      window.removeEventListener('deviceorientation', handler);
      resolve(null);
    }, 3000);
  });
}

// Check if device supports compass
export function supportsCompass(): boolean {
  return 'DeviceOrientationEvent' in window;
}

// Get prayer name in different languages
export function getPrayerName(prayer: string, lang: LanguageType = 'en'): string {
  const names: Record<string, Record<LanguageType, string>> = {
    fajr: { en: 'Fajr', ar: 'الفجر', ur: 'فجر' },
    dhuhr: { en: 'Dhuhr', ar: 'الظهر', ur: 'ظہر' },
    asr: { en: 'Asr', ar: 'العصر', ur: 'عصر' },
    maghrib: { en: 'Maghrib', ar: 'المغرب', ur: 'مغرب' },
    isha: { en: 'Isha', ar: 'العشاء', ur: 'عشاء' }
  };
  
  return names[prayer]?.[lang] || names[prayer]?.en || prayer;
}

// Get theme colors - each theme has completely unique colors, no green in non-madinah themes
export function getThemeColors(theme: 'madinah' | 'makkah' | 'aqsa' | 'auto') {
  if (theme === 'auto') {
    return getAstroSyncTheme();
  }
  
  const themes = {
    madinah: {
      primary: '#10B981',      // Emerald green
      secondary: '#059669',    // Darker emerald
      accent: '#34D399',       // Light emerald
      bg: '#051008',           // Dark green-black
      text: '#FFFFFF',
      muted: '#6B7280',
      border: 'rgba(16, 185, 129, 0.2)',
      glow: 'rgba(16, 185, 129, 0.3)'
    },
    makkah: {
      primary: '#D4AF37',      // Gold
      secondary: '#B8941F',    // Darker gold
      accent: '#FDE68A',       // Light gold
      bg: '#1a1510',           // Dark gold-black
      text: '#FFFFFF',
      muted: '#A89B7B',        // Gold-tinted gray
      border: 'rgba(212, 175, 55, 0.2)',
      glow: 'rgba(212, 175, 55, 0.3)'
    },
    aqsa: {
      primary: '#3B82F6',      // Blue
      secondary: '#2563EB',    // Darker blue
      accent: '#60A5FA',       // Light blue
      bg: '#0a1020',           // Dark blue-black
      text: '#FFFFFF',
      muted: '#7B8AA8',        // Blue-tinted gray
      border: 'rgba(59, 130, 246, 0.2)',
      glow: 'rgba(59, 130, 246, 0.3)'
    }
  };
  
  return themes[theme];
}

// Update CSS variables for theme
export function applyTheme(theme: 'madinah' | 'makkah' | 'aqsa' | 'auto'): void {
  const colors = getThemeColors(theme);
  
  const root = document.documentElement;
  root.style.setProperty('--noor-primary', colors.primary);
  root.style.setProperty('--noor-secondary', colors.secondary);
  root.style.setProperty('--noor-accent', colors.accent);
  root.style.setProperty('--noor-bg', colors.bg);
}

// Get today's date string
export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

// Add prayer to history
export function addPrayerToHistory(
  prayer: string,
  currentHistory: { date: string; fajr: boolean; dhuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean }[]
): { date: string; fajr: boolean; dhuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean }[] {
  const today = getTodayString();
  const existingEntry = currentHistory.find(h => h.date === today);
  
  if (existingEntry) {
    return currentHistory.map(h => 
      h.date === today 
        ? { ...h, [prayer]: true }
        : h
    );
  } else {
    return [
      ...currentHistory,
      {
        date: today,
        fajr: prayer === 'fajr',
        dhuhr: prayer === 'dhuhr',
        asr: prayer === 'asr',
        maghrib: prayer === 'maghrib',
        isha: prayer === 'isha'
      }
    ];
  }
}
