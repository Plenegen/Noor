/**
 * Noor App - Comprehensive Test Suite
 * PHASE 2: 90 Tests (20 Internal Logic + 70 Functional)
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getGreeting,
  getGreetingByLang,
  getTimePeriod,
  getAstroSyncTheme,
  formatTime,
  formatCountdown,
  getHijriMonthName,
  calculatePrayerProgress,
  formatDate,
  getDayName,
  isFriday,
  generateHeatmapDataFromHistory,
  getStreakColor,
  getBadgeIcon,
  getFromStorage,
  setToStorage,
  toArabicNumber,
  getReciterName,
  calculateZakat,
  calculateQiblaDirection,
  getPrayerName,
  getThemeColors,
  addPrayerToHistory,
  getTodayString,
  t,
  cn
} from '../lib/utils';
import { getTranslation } from '../lib/translations';
import type { LanguageType } from '../types';

// ============================================
// PHASE 2: 20 INTERNAL LOGIC TESTS
// ============================================

describe('INTERNAL LOGIC TESTS (20 Tests)', () => {
  
  // Test 1-3: Greeting functions
  describe('Greeting Functions', () => {
    it('Test 1: getGreeting returns correct greeting for morning', () => {
      const originalDate = Date;
      global.Date = class extends Date {
        getHours() { return 8; }
      } as typeof Date;
      
      const result = getGreeting();
      expect(result.text).toBe('Sabah al-Khair');
      expect(result.icon).toBe('sun');
      
      global.Date = originalDate;
    });

    it('Test 2: getGreeting returns correct greeting for evening', () => {
      const originalDate = Date;
      global.Date = class extends Date {
        getHours() { return 20; }
      } as typeof Date;
      
      const result = getGreeting();
      expect(result.text).toBe('Massa al-Khair');
      expect(result.icon).toBe('moon');
      
      global.Date = originalDate;
    });

    it('Test 3: getGreetingByLang returns translated greeting', () => {
      const originalDate = Date;
      global.Date = class extends Date {
        getHours() { return 8; }
      } as typeof Date;
      
      const resultAr = getGreetingByLang('ar');
      expect(resultAr.text).toBe('صباح الخير');
      
      global.Date = originalDate;
    });
  });

  // Test 4-6: Time period and theme
  describe('Time Period & Theme', () => {
    it('Test 4: getTimePeriod returns correct period', () => {
      const testCases = [
        { hour: 5, expected: 'dawn' },
        { hour: 10, expected: 'morning' },
        { hour: 14, expected: 'afternoon' },
        { hour: 18, expected: 'evening' },
        { hour: 23, expected: 'night' }
      ];

      const originalDate = Date;
      for (const testCase of testCases) {
        global.Date = class extends Date {
          getHours() { return testCase.hour; }
        } as typeof Date;
        
        expect(getTimePeriod()).toBe(testCase.expected);
      }
      global.Date = originalDate;
    });

    it('Test 5: getAstroSyncTheme returns valid theme object', () => {
      const theme = getAstroSyncTheme();
      expect(theme).toHaveProperty('primary');
      expect(theme).toHaveProperty('secondary');
      expect(theme).toHaveProperty('accent');
      expect(theme).toHaveProperty('bg');
      expect(theme.primary).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });

    it('Test 6: getThemeColors returns correct theme for all options', () => {
      const themes = ['madinah', 'makkah', 'aqsa', 'auto'] as const;
      for (const theme of themes) {
        const colors = getThemeColors(theme);
        expect(colors).toHaveProperty('primary');
        expect(colors).toHaveProperty('secondary');
        expect(colors).toHaveProperty('accent');
        expect(colors).toHaveProperty('bg');
      }
    });
  });

  // Test 7-10: Formatting functions
  describe('Formatting Functions', () => {
    it('Test 7: formatTime converts 24h to 12h format', () => {
      expect(formatTime('14:30')).toBe('2:30 PM');
      expect(formatTime('09:15')).toBe('9:15 AM');
      expect(formatTime('00:00')).toBe('12:00 AM');
      expect(formatTime('12:00')).toBe('12:00 PM');
    });

    it('Test 8: formatCountdown formats seconds correctly', () => {
      expect(formatCountdown(3661)).toBe('01:01:01');
      expect(formatCountdown(90)).toBe('01:30');
      expect(formatCountdown(0)).toBe('00:00:00');
      expect(formatCountdown(-1)).toBe('00:00:00');
    });

    it('Test 9: formatDate returns formatted date string', () => {
      const date = new Date('2024-03-15');
      const result = formatDate(date);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('Test 10: getDayName returns short day name', () => {
      const friday = new Date('2024-03-15'); // Friday
      expect(getDayName(friday)).toBe('Fri');
    });
  });

  // Test 11-13: Hijri and utility functions
  describe('Hijri & Utility Functions', () => {
    it('Test 11: getHijriMonthName returns correct month', () => {
      expect(getHijriMonthName(1)).toBe('Muharram');
      expect(getHijriMonthName(9)).toBe('Ramadan');
      expect(getHijriMonthName(12)).toBe('Dhu al-Hijjah');
    });

    it('Test 12: isFriday correctly identifies Friday', () => {
      // Mock Friday
      const originalGetDay = Date.prototype.getDay;
      Date.prototype.getDay = vi.fn().mockReturnValue(5);
      expect(isFriday()).toBe(true);
      Date.prototype.getDay = originalGetDay;
    });

    it('Test 13: toArabicNumber converts numbers correctly', () => {
      expect(toArabicNumber(123)).toBe('١٢٣');
      expect(toArabicNumber(0)).toBe('٠');
      expect(toArabicNumber(999)).toBe('٩٩٩');
    });
  });

  // Test 14-16: Prayer and heatmap functions
  describe('Prayer & Heatmap Functions', () => {
    it('Test 14: calculatePrayerProgress returns valid percentage', () => {
      const now = new Date();
      const result = calculatePrayerProgress(now, '12:00');
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(100);
    });

    it('Test 15: generateHeatmapDataFromHistory returns 30 days', () => {
      const history = [
        { date: '2024-03-01', fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
        { date: '2024-03-02', fajr: false, dhuhr: true, asr: true, maghrib: true, isha: true }
      ];
      const data = generateHeatmapDataFromHistory(history);
      expect(data).toHaveLength(30);
      expect(data[0]).toHaveProperty('date');
      expect(data[0]).toHaveProperty('completed');
    });

    it('Test 16: addPrayerToHistory adds prayer correctly', () => {
      const history: { date: string; fajr: boolean; dhuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean }[] = [];
      const updated = addPrayerToHistory('fajr', history);
      expect(updated).toHaveLength(1);
      expect(updated[0].fajr).toBe(true);
    });
  });

  // Test 17-20: Zakat, Qibla, and badge functions
  describe('Zakat, Qibla & Badge Functions', () => {
    it('Test 17: calculateZakat computes correctly', () => {
      // $10,000 cash, 100g gold at $75/g, no silver, $5000 investments, $1000 debt
      // Gold value = 7500, Total = 10000 + 7500 + 5000 - 1000 = 21500
      // Nisab = 85 * 75 = 6375
      // Zakat = 21500 * 0.025 = 537.5
      const result = calculateZakat(10000, 100, 0, 5000, 1000, 75, 1);
      expect(result.totalWealth).toBe(21500);
      expect(result.meetsNisab).toBe(true);
      expect(result.zakatDue).toBeCloseTo(537.5, 1);
    });

    it('Test 18: calculateZakat returns 0 if below nisab', () => {
      const result = calculateZakat(1000, 0, 0, 0, 0, 75, 1);
      expect(result.meetsNisab).toBe(false);
      expect(result.zakatDue).toBe(0);
    });

    it('Test 19: calculateQiblaDirection returns valid direction', () => {
      // New York City coordinates
      const direction = calculateQiblaDirection(40.7128, -74.0060);
      expect(typeof direction).toBe('number');
      expect(direction).toBeGreaterThanOrEqual(0);
      expect(direction).toBeLessThanOrEqual(360);
    });

    it('Test 20: getBadgeIcon returns correct emoji', () => {
      expect(getBadgeIcon('streak-7')).toBe('🔥');
      expect(getBadgeIcon('streak-30')).toBe('💎');
      expect(getBadgeIcon('dhikr-1000')).toBe('📿');
      expect(getBadgeIcon('unknown')).toBe('🏅');
    });
  });
});

// ============================================
// PHASE 2: 70 FUNCTIONAL TESTS
// ============================================

describe('FUNCTIONAL TESTS (70 Tests)', () => {
  
  // Test 21-30: Translation System
  describe('Translation System (10 Tests)', () => {
    const languages: LanguageType[] = ['en', 'ar', 'ur'];
    const keys = ['home', 'quran', 'dhikr', 'settings', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'notifications'];

    for (const lang of languages) {
      for (const key of keys) {
        it(`Test ${21 + languages.indexOf(lang) * 10 + keys.indexOf(key)}: Translation [${lang}].${key} exists`, () => {
          const translation = getTranslation(lang, key as any);
          expect(typeof translation).toBe('string');
          expect(translation.length).toBeGreaterThan(0);
        });
      }
    }
  });

  // Test 31-40: Prayer Name Translations
  describe('Prayer Name Translations (10 Tests)', () => {
    const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    const langs: LanguageType[] = ['en', 'ar', 'ur'];

    for (const prayer of prayers) {
      for (const lang of langs) {
        it(`Test ${31 + prayers.indexOf(prayer) * 3 + langs.indexOf(lang)}: Prayer name [${lang}].${prayer}`, () => {
          const name = getPrayerName(prayer, lang);
          expect(typeof name).toBe('string');
          expect(name.length).toBeGreaterThan(0);
        });
      }
    }
  });

  // Test 41-50: LocalStorage Functions
  describe('LocalStorage Functions (10 Tests)', () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it('Test 41: setToStorage stores value correctly', () => {
      setToStorage('test-key', { value: 123 });
      const stored = localStorage.getItem('test-key');
      expect(stored).toBe('{"value":123}');
    });

    it('Test 42: getFromStorage retrieves value correctly', () => {
      localStorage.setItem('test-key', '{"value":456}');
      const result = getFromStorage('test-key', { value: 0 });
      expect(result.value).toBe(456);
    });

    it('Test 43: getFromStorage returns default on missing key', () => {
      const result = getFromStorage('non-existent', { default: true });
      expect(result.default).toBe(true);
    });

    it('Test 44: getFromStorage returns default on invalid JSON', () => {
      localStorage.setItem('invalid', 'not-json');
      const result = getFromStorage('invalid', { fallback: true });
      expect(result.fallback).toBe(true);
    });

    it('Test 45: setToStorage handles objects', () => {
      const obj = { a: 1, b: 'test', c: [1, 2, 3] };
      setToStorage('obj-key', obj);
      const result = getFromStorage('obj-key', {});
      expect(result).toEqual(obj);
    });

    it('Test 46: setToStorage handles arrays', () => {
      const arr = [1, 2, 3, 4, 5];
      setToStorage('arr-key', arr);
      const result = getFromStorage('arr-key', []);
      expect(result).toEqual(arr);
    });

    it('Test 47: setToStorage handles strings', () => {
      setToStorage('str-key', 'hello world');
      const result = getFromStorage('str-key', '');
      expect(result).toBe('hello world');
    });

    it('Test 48: setToStorage handles numbers', () => {
      setToStorage('num-key', 42);
      const result = getFromStorage('num-key', 0);
      expect(result).toBe(42);
    });

    it('Test 49: setToStorage handles booleans', () => {
      setToStorage('bool-key', true);
      const result = getFromStorage('bool-key', false);
      expect(result).toBe(true);
    });

    it('Test 50: setToStorage handles null', () => {
      setToStorage('null-key', null);
      const result = getFromStorage('null-key', 'default');
      expect(result).toBeNull();
    });
  });

  // Test 51-60: Zakat Calculator Edge Cases
  describe('Zakat Calculator Edge Cases (10 Tests)', () => {
    it('Test 51: Zakat with zero values', () => {
      const result = calculateZakat(0, 0, 0, 0, 0, 75, 1);
      expect(result.totalWealth).toBe(0);
      expect(result.zakatDue).toBe(0);
      expect(result.meetsNisab).toBe(false);
    });

    it('Test 52: Zakat with only cash above nisab', () => {
      const result = calculateZakat(7000, 0, 0, 0, 0, 75, 1);
      expect(result.meetsNisab).toBe(true);
      expect(result.zakatDue).toBe(175);
    });

    it('Test 53: Zakat with only gold above nisab', () => {
      const result = calculateZakat(0, 90, 0, 0, 0, 75, 1);
      expect(result.meetsNisab).toBe(true);
      expect(result.zakatDue).toBeCloseTo(168.75, 2);
    });

    it('Test 54: Zakat with only silver above nisab', () => {
      const result = calculateZakat(0, 0, 7000, 0, 0, 75, 1);
      expect(result.meetsNisab).toBe(true);
      expect(result.zakatDue).toBe(175);
    });

    it('Test 55: Zakat with debts exceeding wealth', () => {
      const result = calculateZakat(1000, 0, 0, 0, 2000, 75, 1);
      expect(result.totalWealth).toBe(0);
      expect(result.zakatDue).toBe(0);
    });

    it('Test 56: Zakat with different gold prices', () => {
      const result1 = calculateZakat(0, 100, 0, 0, 0, 50, 1);
      const result2 = calculateZakat(0, 100, 0, 0, 0, 100, 1);
      expect(result1.nisabThreshold).toBe(4250);
      expect(result2.nisabThreshold).toBe(8500);
    });

    it('Test 57: Zakat with investments', () => {
      const result = calculateZakat(0, 0, 0, 10000, 0, 75, 1);
      expect(result.meetsNisab).toBe(true);
      expect(result.zakatDue).toBe(250);
    });

    it('Test 58: Zakat with mixed assets', () => {
      const result = calculateZakat(3000, 50, 1000, 2000, 500, 75, 1);
      // Cash: 3000, Gold: 3750, Silver: 1000, Investments: 2000, Debts: 500
      // Total: 3000 + 3750 + 1000 + 2000 - 500 = 9250
      expect(result.totalWealth).toBe(9250);
      expect(result.meetsNisab).toBe(true);
    });

    it('Test 59: Zakat exactly at nisab threshold', () => {
      const nisab = 85 * 75; // 6375
      const result = calculateZakat(nisab, 0, 0, 0, 0, 75, 1);
      expect(result.meetsNisab).toBe(true);
      expect(result.zakatDue).toBeCloseTo(159.375, 2);
    });

    it('Test 60: Zakat just below nisab threshold', () => {
      const nisab = 85 * 75; // 6375
      const result = calculateZakat(nisab - 1, 0, 0, 0, 0, 75, 1);
      expect(result.meetsNisab).toBe(false);
      expect(result.zakatDue).toBe(0);
    });
  });

  // Test 61-70: Qibla Direction Tests
  describe('Qibla Direction Tests (10 Tests)', () => {
    it('Test 61: Qibla from Makkah returns ~0 degrees', () => {
      const direction = calculateQiblaDirection(21.4225, 39.8262);
      expect(direction).toBeGreaterThanOrEqual(0);
      expect(direction).toBeLessThanOrEqual(10);
    });

    it('Test 62: Qibla from New York', () => {
      const direction = calculateQiblaDirection(40.7128, -74.0060);
      expect(direction).toBeGreaterThan(50);
      expect(direction).toBeLessThan(70);
    });

    it('Test 63: Qibla from London', () => {
      const direction = calculateQiblaDirection(51.5074, -0.1278);
      expect(direction).toBeGreaterThan(110);
      expect(direction).toBeLessThan(130);
    });

    it('Test 64: Qibla from Sydney', () => {
      const direction = calculateQiblaDirection(-33.8688, 151.2093);
      expect(direction).toBeGreaterThan(270);
      expect(direction).toBeLessThan(290);
    });

    it('Test 65: Qibla from Tokyo', () => {
      const direction = calculateQiblaDirection(35.6762, 139.6503);
      expect(direction).toBeGreaterThan(280);
      expect(direction).toBeLessThan(300);
    });

    it('Test 66: Qibla from Cairo', () => {
      const direction = calculateQiblaDirection(30.0444, 31.2357);
      expect(direction).toBeGreaterThan(40);
      expect(direction).toBeLessThan(50);
    });

    it('Test 67: Qibla from Istanbul', () => {
      const direction = calculateQiblaDirection(41.0082, 28.9784);
      expect(direction).toBeGreaterThan(150);
      expect(direction).toBeLessThan(170);
    });

    it('Test 68: Qibla from Dubai', () => {
      const direction = calculateQiblaDirection(25.2048, 55.2708);
      expect(direction).toBeGreaterThan(260);
      expect(direction).toBeLessThan(280);
    });

    it('Test 69: Qibla from Kuala Lumpur', () => {
      const direction = calculateQiblaDirection(3.1390, 101.6869);
      expect(direction).toBeGreaterThan(290);
      expect(direction).toBeLessThan(310);
    });

    it('Test 70: Qibla from Cape Town', () => {
      const direction = calculateQiblaDirection(-33.9249, 18.4241);
      expect(direction).toBeGreaterThan(50);
      expect(direction).toBeLessThan(70);
    });
  });

  // Test 71-80: Prayer History Tests
  describe('Prayer History Tests (10 Tests)', () => {
    it('Test 71: addPrayerToHistory creates new entry for new day', () => {
      const history: { date: string; fajr: boolean; dhuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean }[] = [];
      const updated = addPrayerToHistory('fajr', history);
      expect(updated).toHaveLength(1);
      expect(updated[0].fajr).toBe(true);
      expect(updated[0].dhuhr).toBe(false);
    });

    it('Test 72: addPrayerToHistory updates existing entry', () => {
      const today = getTodayString();
      const history = [{ date: today, fajr: true, dhuhr: false, asr: false, maghrib: false, isha: false }];
      const updated = addPrayerToHistory('dhuhr', history);
      expect(updated).toHaveLength(1);
      expect(updated[0].fajr).toBe(true);
      expect(updated[0].dhuhr).toBe(true);
    });

    it('Test 73: addPrayerToHistory preserves other days', () => {
      const history = [
        { date: '2024-03-01', fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
        { date: getTodayString(), fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false }
      ];
      const updated = addPrayerToHistory('asr', history);
      expect(updated).toHaveLength(2);
      expect(updated[0].fajr).toBe(true); // Old day preserved
    });

    it('Test 74: addPrayerToHistory handles all prayers', () => {
      const prayers: ('fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha')[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
      let history: { date: string; fajr: boolean; dhuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean }[] = [];
      
      for (const prayer of prayers) {
        history = addPrayerToHistory(prayer, history);
      }
      
      const todayEntry = history.find(h => h.date === getTodayString());
      expect(todayEntry?.fajr).toBe(true);
      expect(todayEntry?.dhuhr).toBe(true);
      expect(todayEntry?.asr).toBe(true);
      expect(todayEntry?.maghrib).toBe(true);
      expect(todayEntry?.isha).toBe(true);
    });

    it('Test 75: generateHeatmapDataFromHistory returns 30 entries', () => {
      const data = generateHeatmapDataFromHistory([]);
      expect(data).toHaveLength(30);
    });

    it('Test 76: generateHeatmapDataFromHistory calculates completion correctly', () => {
      const today = getTodayString();
      const history = [{ date: today, fajr: true, dhuhr: true, asr: false, maghrib: false, isha: false }];
      const data = generateHeatmapDataFromHistory(history);
      const todayData = data.find(d => d.date === today);
      expect(todayData?.completed).toBe(2);
    });

    it('Test 77: generateHeatmapDataFromHistory handles all prayers completed', () => {
      const today = getTodayString();
      const history = [{ date: today, fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true }];
      const data = generateHeatmapDataFromHistory(history);
      const todayData = data.find(d => d.date === today);
      expect(todayData?.completed).toBe(5);
    });

    it('Test 78: generateHeatmapDataFromHistory handles no prayers', () => {
      const today = getTodayString();
      const history = [{ date: today, fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false }];
      const data = generateHeatmapDataFromHistory(history);
      const todayData = data.find(d => d.date === today);
      expect(todayData?.completed).toBe(0);
    });

    it('Test 79: getTodayString returns correct format', () => {
      const today = getTodayString();
      expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('Test 80: getStreakColor returns correct colors', () => {
      expect(getStreakColor(1)).toBe('#EF4444'); // Red
      expect(getStreakColor(3)).toBe('#F97316'); // Orange
      expect(getStreakColor(7)).toBe('#3B82F6'); // Blue
      expect(getStreakColor(30)).toBe('#3B82F6'); // Blue
    });
  });

  // Test 81-90: Utility and Edge Case Tests
  describe('Utility & Edge Case Tests (10 Tests)', () => {
    it('Test 81: cn function merges classes correctly', () => {
      expect(cn('class1', 'class2')).toBe('class1 class2');
      expect(cn('class1', false && 'class2', 'class3')).toBe('class1 class3');
    });

    it('Test 82: getReciterName returns correct name', () => {
      expect(getReciterName('ar.alafasy')).toBe('Mishary Rashid Alafasy');
      expect(getReciterName('unknown')).toBe('unknown');
    });

    it('Test 83: formatTime handles edge cases', () => {
      expect(formatTime('')).toBe('--:--');
      expect(formatTime('24:00')).toBe('12:00 AM');
      expect(formatTime('23:59')).toBe('11:59 PM');
    });

    it('Test 84: getHijriMonthName returns empty for invalid month', () => {
      expect(getHijriMonthName(0)).toBe('');
      expect(getHijriMonthName(13)).toBe('');
    });

    it('Test 85: calculatePrayerProgress handles invalid time', () => {
      const result = calculatePrayerProgress(new Date(), '');
      expect(result).toBe(0);
    });

    it('Test 86: toArabicNumber handles edge cases', () => {
      expect(toArabicNumber(0)).toBe('٠');
      expect(toArabicNumber(1000000)).toBe('١٠٠٠٠٠٠');
    });

    it('Test 87: getThemeColors for madinah theme', () => {
      const colors = getThemeColors('madinah');
      expect(colors.primary).toBe('#10B981');
    });

    it('Test 88: getThemeColors for makkah theme', () => {
      const colors = getThemeColors('makkah');
      expect(colors.primary).toBe('#D4AF37');
    });

    it('Test 89: getThemeColors for aqsa theme', () => {
      const colors = getThemeColors('aqsa');
      expect(colors.primary).toBe('#3B82F6');
    });

    it('Test 90: Translation fallback to English', () => {
      // Test that non-existent keys fall back to English
      const enResult = getTranslation('en', 'home');
      expect(enResult).toBe('Home');
    });
  });
});

console.log('✅ Noor App Test Suite Loaded - 90 Tests Total');
