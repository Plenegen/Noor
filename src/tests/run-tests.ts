/**
 * Noor App - Simple Test Runner
 * PHASE 2: 90 Tests (20 Internal Logic + 70 Functional)
 */

// Import test functions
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
  cn
} from '../lib/utils.js';
import { getTranslation } from '../lib/translations.js';
import type { LanguageType } from '../types';

// Test results tracking
let passed = 0;
let failed = 0;
const failures: string[] = [];

function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`✅ ${name}`);
  } catch (error) {
    failed++;
    failures.push(name);
    console.log(`❌ ${name}`);
    if (error instanceof Error) {
      console.log(`   Error: ${error.message}`);
    }
  }
}

function expect(actual: unknown) {
  return {
    toBe(expected: unknown) {
      if (actual !== expected) {
        throw new Error(`Expected ${expected} but got ${actual}`);
      }
    },
    toEqual(expected: unknown) {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(`Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
      }
    },
    toHaveLength(expected: number) {
      if ((actual as unknown[]).length !== expected) {
        throw new Error(`Expected length ${expected} but got ${(actual as unknown[]).length}`);
      }
    },
    toHaveProperty(key: string) {
      if (!(actual as Record<string, unknown>)[key]) {
        throw new Error(`Expected object to have property ${key}`);
      }
    },
    toMatch(pattern: RegExp) {
      if (!pattern.test(String(actual))) {
        throw new Error(`Expected ${actual} to match ${pattern}`);
      }
    },
    toBeGreaterThan(expected: number) {
      if ((actual as number) <= expected) {
        throw new Error(`Expected ${actual} to be greater than ${expected}`);
      }
    },
    toBeGreaterThanOrEqual(expected: number) {
      if ((actual as number) < expected) {
        throw new Error(`Expected ${actual} to be greater than or equal to ${expected}`);
      }
    },
    toBeLessThan(expected: number) {
      if ((actual as number) >= expected) {
        throw new Error(`Expected ${actual} to be less than ${expected}`);
      }
    },
    toBeLessThanOrEqual(expected: number) {
      if ((actual as number) > expected) {
        throw new Error(`Expected ${actual} to be less than or equal to ${expected}`);
      }
    },
    toBeCloseTo(expected: number, precision: number) {
      const diff = Math.abs((actual as number) - expected);
      const epsilon = Math.pow(10, -precision) / 2;
      if (diff >= epsilon) {
        throw new Error(`Expected ${actual} to be close to ${expected}`);
      }
    }
  };
}

console.log('\n🧪 NOOR APP - COMPREHENSIVE TEST SUITE');
console.log('=====================================\n');

// ============================================
// PHASE 2: 20 INTERNAL LOGIC TESTS
// ============================================

console.log('📋 INTERNAL LOGIC TESTS (20 Tests)\n');

// Test 1-3: Greeting functions
test('Test 1: getGreeting returns correct greeting for morning', () => {
  const originalDate = Date;
  global.Date = class extends Date {
    getHours() { return 8; }
  } as typeof Date;
  
  const result = getGreeting();
  expect(result.text).toBe('Sabah al-Khair');
  expect(result.icon).toBe('sun');
  
  global.Date = originalDate;
});

test('Test 2: getGreeting returns correct greeting for evening', () => {
  const originalDate = Date;
  global.Date = class extends Date {
    getHours() { return 20; }
  } as typeof Date;
  
  const result = getGreeting();
  expect(result.text).toBe('Massa al-Khair');
  expect(result.icon).toBe('moon');
  
  global.Date = originalDate;
});

test('Test 3: getGreetingByLang returns translated greeting', () => {
  const originalDate = Date;
  global.Date = class extends Date {
    getHours() { return 8; }
  } as typeof Date;
  
  const resultAr = getGreetingByLang('ar');
  expect(resultAr.text).toBe('صباح الخير');
  
  global.Date = originalDate;
});

// Test 4-6: Time period and theme
test('Test 4: getTimePeriod returns morning for 10am', () => {
  const originalDate = Date;
  global.Date = class extends Date {
    getHours() { return 10; }
  } as typeof Date;
  
  expect(getTimePeriod()).toBe('morning');
  
  global.Date = originalDate;
});

test('Test 5: getAstroSyncTheme returns valid theme object', () => {
  const theme = getAstroSyncTheme();
  expect(theme).toHaveProperty('primary');
  expect(theme).toHaveProperty('secondary');
  expect(theme).toHaveProperty('accent');
  expect(theme).toHaveProperty('bg');
});

test('Test 6: getThemeColors returns correct theme for madinah', () => {
  const colors = getThemeColors('madinah');
  expect(colors).toHaveProperty('primary');
  expect(colors.primary).toBe('#10B981');
});

// Test 7-10: Formatting functions
test('Test 7: formatTime converts 14:30 to 2:30 PM', () => {
  expect(formatTime('14:30')).toBe('2:30 PM');
});

test('Test 8: formatTime converts 09:15 to 9:15 AM', () => {
  expect(formatTime('09:15')).toBe('9:15 AM');
});

test('Test 9: formatCountdown formats 3661 seconds correctly', () => {
  expect(formatCountdown(3661)).toBe('01:01:01');
});

test('Test 10: formatCountdown formats 90 seconds correctly', () => {
  expect(formatCountdown(90)).toBe('01:30');
});

// Test 11-13: Hijri and utility functions
test('Test 11: getHijriMonthName returns Muharram for month 1', () => {
  expect(getHijriMonthName(1)).toBe('Muharram');
});

test('Test 12: getHijriMonthName returns Ramadan for month 9', () => {
  expect(getHijriMonthName(9)).toBe('Ramadan');
});

test('Test 13: toArabicNumber converts 123 correctly', () => {
  expect(toArabicNumber(123)).toBe('١٢٣');
});

// Test 14-16: Prayer and heatmap functions
test('Test 14: calculatePrayerProgress returns valid percentage', () => {
  const now = new Date();
  const result = calculatePrayerProgress(now, '12:00');
  expect(typeof result).toBe('number');
});

test('Test 15: generateHeatmapDataFromHistory returns 30 days', () => {
  const history = [
    { date: '2024-03-01', fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
    { date: '2024-03-02', fajr: false, dhuhr: true, asr: true, maghrib: true, isha: true }
  ];
  const data = generateHeatmapDataFromHistory(history);
  expect(data).toHaveLength(30);
});

test('Test 16: addPrayerToHistory adds prayer correctly', () => {
  const history: { date: string; fajr: boolean; dhuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean }[] = [];
  const updated = addPrayerToHistory('fajr', history);
  expect(updated).toHaveLength(1);
  expect(updated[0].fajr).toBe(true);
});

// Test 17-20: Zakat, Qibla, and badge functions
test('Test 17: calculateZakat computes correctly', () => {
  const result = calculateZakat(10000, 100, 0, 5000, 1000, 75, 1);
  expect(result.totalWealth).toBe(21500);
  expect(result.meetsNisab).toBe(true);
});

test('Test 18: calculateZakat returns 0 if below nisab', () => {
  const result = calculateZakat(1000, 0, 0, 0, 0, 75, 1);
  expect(result.meetsNisab).toBe(false);
  expect(result.zakatDue).toBe(0);
});

test('Test 19: calculateQiblaDirection returns valid direction', () => {
  const direction = calculateQiblaDirection(40.7128, -74.0060);
  expect(typeof direction).toBe('number');
  expect(direction).toBeGreaterThanOrEqual(0);
  expect(direction).toBeLessThanOrEqual(360);
});

test('Test 20: getBadgeIcon returns correct emoji', () => {
  expect(getBadgeIcon('streak-7')).toBe('🔥');
  expect(getBadgeIcon('streak-30')).toBe('💎');
});

// ============================================
// PHASE 2: 70 FUNCTIONAL TESTS
// ============================================

console.log('\n📋 FUNCTIONAL TESTS (70 Tests)\n');

// Test 21-30: Translation System
const languages: LanguageType[] = ['en', 'ar', 'ur'];
const keys = ['home', 'quran', 'dhikr', 'settings', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'notifications'];

let testNum = 21;
for (const lang of languages) {
  for (const key of keys) {
    test(`Test ${testNum}: Translation [${lang}].${key} exists`, () => {
      const translation = getTranslation(lang, key as any);
      expect(typeof translation).toBe('string');
      expect(translation.length).toBeGreaterThan(0);
    });
    testNum++;
  }
}

// Test 31-40: Prayer Name Translations
const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
for (const prayer of prayers) {
  for (const lang of languages) {
    test(`Test ${testNum}: Prayer name [${lang}].${prayer}`, () => {
      const name = getPrayerName(prayer, lang);
      expect(typeof name).toBe('string');
      expect(name.length).toBeGreaterThan(0);
    });
    testNum++;
  }
}

// Test 41-50: LocalStorage Functions
test(`Test ${testNum++}: setToStorage stores value correctly`, () => {
  // Mock localStorage
  const storage: Record<string, string> = {};
  global.localStorage = {
    getItem: (key: string) => storage[key] || null,
    setItem: (key: string, value: string) => { storage[key] = value; },
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null
  };
  
  setToStorage('test-key', { value: 123 });
  expect(storage['test-key']).toBe('{"value":123}');
});

test(`Test ${testNum++}: getFromStorage retrieves value correctly`, () => {
  const storage: Record<string, string> = { 'test-key': '{"value":456}' };
  global.localStorage = {
    getItem: (key: string) => storage[key] || null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null
  };
  
  const result = getFromStorage('test-key', { value: 0 });
  expect(result.value).toBe(456);
});

test(`Test ${testNum++}: getFromStorage returns default on missing key`, () => {
  global.localStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null
  };
  
  const result = getFromStorage('non-existent', { default: true });
  expect(result.default).toBe(true);
});

test(`Test ${testNum++}: getFromStorage returns default on invalid JSON`, () => {
  global.localStorage = {
    getItem: () => 'not-json',
    setItem: () => {},
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null
  };
  
  const result = getFromStorage('invalid', { fallback: true });
  expect(result.fallback).toBe(true);
});

test(`Test ${testNum++}: setToStorage handles objects`, () => {
  const storage: Record<string, string> = {};
  global.localStorage = {
    getItem: (key: string) => storage[key] || null,
    setItem: (key: string, value: string) => { storage[key] = value; },
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null
  };
  
  const obj = { a: 1, b: 'test', c: [1, 2, 3] };
  setToStorage('obj-key', obj);
  const result = getFromStorage('obj-key', {});
  expect(result).toEqual(obj);
});

test(`Test ${testNum++}: setToStorage handles arrays`, () => {
  const storage: Record<string, string> = {};
  global.localStorage = {
    getItem: (key: string) => storage[key] || null,
    setItem: (key: string, value: string) => { storage[key] = value; },
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null
  };
  
  const arr = [1, 2, 3, 4, 5];
  setToStorage('arr-key', arr);
  const result = getFromStorage('arr-key', []);
  expect(result).toEqual(arr);
});

test(`Test ${testNum++}: setToStorage handles strings`, () => {
  const storage: Record<string, string> = {};
  global.localStorage = {
    getItem: (key: string) => storage[key] || null,
    setItem: (key: string, value: string) => { storage[key] = value; },
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null
  };
  
  setToStorage('str-key', 'hello world');
  const result = getFromStorage('str-key', '');
  expect(result).toBe('hello world');
});

test(`Test ${testNum++}: setToStorage handles numbers`, () => {
  const storage: Record<string, string> = {};
  global.localStorage = {
    getItem: (key: string) => storage[key] || null,
    setItem: (key: string, value: string) => { storage[key] = value; },
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null
  };
  
  setToStorage('num-key', 42);
  const result = getFromStorage('num-key', 0);
  expect(result).toBe(42);
});

test(`Test ${testNum++}: setToStorage handles booleans`, () => {
  const storage: Record<string, string> = {};
  global.localStorage = {
    getItem: (key: string) => storage[key] || null,
    setItem: (key: string, value: string) => { storage[key] = value; },
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null
  };
  
  setToStorage('bool-key', true);
  const result = getFromStorage('bool-key', false);
  expect(result).toBe(true);
});

test(`Test ${testNum++}: setToStorage handles null`, () => {
  const storage: Record<string, string> = {};
  global.localStorage = {
    getItem: (key: string) => storage[key] || null,
    setItem: (key: string, value: string) => { storage[key] = value; },
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null
  };
  
  setToStorage('null-key', null);
  const result = getFromStorage('null-key', 'default');
  expect(result).toBe(null);
});

// Test 51-60: Zakat Calculator Edge Cases
test(`Test ${testNum++}: Zakat with zero values`, () => {
  const result = calculateZakat(0, 0, 0, 0, 0, 75, 1);
  expect(result.totalWealth).toBe(0);
  expect(result.zakatDue).toBe(0);
  expect(result.meetsNisab).toBe(false);
});

test(`Test ${testNum++}: Zakat with only cash above nisab`, () => {
  const result = calculateZakat(7000, 0, 0, 0, 0, 75, 1);
  expect(result.meetsNisab).toBe(true);
  expect(result.zakatDue).toBe(175);
});

test(`Test ${testNum++}: Zakat with only gold above nisab`, () => {
  const result = calculateZakat(0, 90, 0, 0, 0, 75, 1);
  expect(result.meetsNisab).toBe(true);
});

test(`Test ${testNum++}: Zakat with only silver above nisab`, () => {
  const result = calculateZakat(0, 0, 7000, 0, 0, 75, 1);
  expect(result.meetsNisab).toBe(true);
  expect(result.zakatDue).toBe(175);
});

test(`Test ${testNum++}: Zakat with debts exceeding wealth`, () => {
  const result = calculateZakat(1000, 0, 0, 0, 2000, 75, 1);
  expect(result.totalWealth).toBe(0);
  expect(result.zakatDue).toBe(0);
});

test(`Test ${testNum++}: Zakat with different gold prices`, () => {
  const result1 = calculateZakat(0, 100, 0, 0, 0, 50, 1);
  const result2 = calculateZakat(0, 100, 0, 0, 0, 100, 1);
  expect(result1.nisabThreshold).toBe(4250);
  expect(result2.nisabThreshold).toBe(8500);
});

test(`Test ${testNum++}: Zakat with investments`, () => {
  const result = calculateZakat(0, 0, 0, 10000, 0, 75, 1);
  expect(result.meetsNisab).toBe(true);
  expect(result.zakatDue).toBe(250);
});

test(`Test ${testNum++}: Zakat with mixed assets`, () => {
  const result = calculateZakat(3000, 50, 1000, 2000, 500, 75, 1);
  expect(result.totalWealth).toBe(9250);
  expect(result.meetsNisab).toBe(true);
});

test(`Test ${testNum++}: Zakat exactly at nisab threshold`, () => {
  const nisab = 85 * 75; // 6375
  const result = calculateZakat(nisab, 0, 0, 0, 0, 75, 1);
  expect(result.meetsNisab).toBe(true);
});

test(`Test ${testNum++}: Zakat just below nisab threshold`, () => {
  const nisab = 85 * 75; // 6375
  const result = calculateZakat(nisab - 1, 0, 0, 0, 0, 75, 1);
  expect(result.meetsNisab).toBe(false);
  expect(result.zakatDue).toBe(0);
});

// Test 61-70: Qibla Direction Tests
test(`Test ${testNum++}: Qibla from Makkah returns ~0 degrees`, () => {
  const direction = calculateQiblaDirection(21.4225, 39.8262);
  expect(direction).toBeGreaterThanOrEqual(0);
  expect(direction).toBeLessThanOrEqual(10);
});

test(`Test ${testNum++}: Qibla from New York`, () => {
  const direction = calculateQiblaDirection(40.7128, -74.0060);
  expect(direction).toBeGreaterThan(50);
  expect(direction).toBeLessThan(70);
});

test(`Test ${testNum++}: Qibla from London`, () => {
  const direction = calculateQiblaDirection(51.5074, -0.1278);
  expect(direction).toBeGreaterThan(110);
  expect(direction).toBeLessThan(130);
});

test(`Test ${testNum++}: Qibla from Sydney`, () => {
  const direction = calculateQiblaDirection(-33.8688, 151.2093);
  expect(direction).toBeGreaterThan(270);
  expect(direction).toBeLessThan(290);
});

test(`Test ${testNum++}: Qibla from Tokyo`, () => {
  const direction = calculateQiblaDirection(35.6762, 139.6503);
  expect(direction).toBeGreaterThan(280);
  expect(direction).toBeLessThan(300);
});

test(`Test ${testNum++}: Qibla from Cairo`, () => {
  const direction = calculateQiblaDirection(30.0444, 31.2357);
  expect(direction).toBeGreaterThan(40);
  expect(direction).toBeLessThan(50);
});

test(`Test ${testNum++}: Qibla from Istanbul`, () => {
  const direction = calculateQiblaDirection(41.0082, 28.9784);
  expect(direction).toBeGreaterThan(150);
  expect(direction).toBeLessThan(170);
});

test(`Test ${testNum++}: Qibla from Dubai`, () => {
  const direction = calculateQiblaDirection(25.2048, 55.2708);
  expect(direction).toBeGreaterThan(260);
  expect(direction).toBeLessThan(280);
});

test(`Test ${testNum++}: Qibla from Kuala Lumpur`, () => {
  const direction = calculateQiblaDirection(3.1390, 101.6869);
  expect(direction).toBeGreaterThan(290);
  expect(direction).toBeLessThan(310);
});

test(`Test ${testNum++}: Qibla from Cape Town`, () => {
  const direction = calculateQiblaDirection(-33.9249, 18.4241);
  expect(direction).toBeGreaterThan(50);
  expect(direction).toBeLessThan(70);
});

// Test 71-80: Prayer History Tests
test(`Test ${testNum++}: addPrayerToHistory creates new entry for new day`, () => {
  const history: { date: string; fajr: boolean; dhuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean }[] = [];
  const updated = addPrayerToHistory('fajr', history);
  expect(updated).toHaveLength(1);
  expect(updated[0].fajr).toBe(true);
});

test(`Test ${testNum++}: addPrayerToHistory updates existing entry`, () => {
  const today = getTodayString();
  const history = [{ date: today, fajr: true, dhuhr: false, asr: false, maghrib: false, isha: false }];
  const updated = addPrayerToHistory('dhuhr', history);
  expect(updated).toHaveLength(1);
  expect(updated[0].fajr).toBe(true);
  expect(updated[0].dhuhr).toBe(true);
});

test(`Test ${testNum++}: addPrayerToHistory preserves other days`, () => {
  const history = [
    { date: '2024-03-01', fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
    { date: getTodayString(), fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false }
  ];
  const updated = addPrayerToHistory('asr', history);
  expect(updated).toHaveLength(2);
  expect(updated[0].fajr).toBe(true);
});

test(`Test ${testNum++}: addPrayerToHistory handles all prayers`, () => {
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

test(`Test ${testNum++}: generateHeatmapDataFromHistory returns 30 entries`, () => {
  const data = generateHeatmapDataFromHistory([]);
  expect(data).toHaveLength(30);
});

test(`Test ${testNum++}: generateHeatmapDataFromHistory calculates completion correctly`, () => {
  const today = getTodayString();
  const history = [{ date: today, fajr: true, dhuhr: true, asr: false, maghrib: false, isha: false }];
  const data = generateHeatmapDataFromHistory(history);
  const todayData = data.find(d => d.date === today);
  expect(todayData?.completed).toBe(2);
});

test(`Test ${testNum++}: generateHeatmapDataFromHistory handles all prayers completed`, () => {
  const today = getTodayString();
  const history = [{ date: today, fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true }];
  const data = generateHeatmapDataFromHistory(history);
  const todayData = data.find(d => d.date === today);
  expect(todayData?.completed).toBe(5);
});

test(`Test ${testNum++}: generateHeatmapDataFromHistory handles no prayers`, () => {
  const today = getTodayString();
  const history = [{ date: today, fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false }];
  const data = generateHeatmapDataFromHistory(history);
  const todayData = data.find(d => d.date === today);
  expect(todayData?.completed).toBe(0);
});

test(`Test ${testNum++}: getTodayString returns correct format`, () => {
  const today = getTodayString();
  expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test(`Test ${testNum++}: getStreakColor returns correct colors`, () => {
  expect(getStreakColor(1)).toBe('#EF4444');
  expect(getStreakColor(3)).toBe('#F97316');
  expect(getStreakColor(7)).toBe('#3B82F6');
});

// Test 81-90: Utility and Edge Case Tests
test(`Test ${testNum++}: cn function merges classes correctly`, () => {
  expect(cn('class1', 'class2')).toBe('class1 class2');
});

test(`Test ${testNum++}: getReciterName returns correct name`, () => {
  expect(getReciterName('ar.alafasy')).toBe('Mishary Rashid Alafasy');
});

test(`Test ${testNum++}: formatTime handles empty string`, () => {
  expect(formatTime('')).toBe('--:--');
});

test(`Test ${testNum++}: getHijriMonthName returns empty for invalid month`, () => {
  expect(getHijriMonthName(0)).toBe('');
  expect(getHijriMonthName(13)).toBe('');
});

test(`Test ${testNum++}: calculatePrayerProgress handles invalid time`, () => {
  const result = calculatePrayerProgress(new Date(), '');
  expect(result).toBe(0);
});

test(`Test ${testNum++}: toArabicNumber handles zero`, () => {
  expect(toArabicNumber(0)).toBe('٠');
});

test(`Test ${testNum++}: getThemeColors for makkah theme`, () => {
  const colors = getThemeColors('makkah');
  expect(colors.primary).toBe('#D4AF37');
});

test(`Test ${testNum++}: getThemeColors for aqsa theme`, () => {
  const colors = getThemeColors('aqsa');
  expect(colors.primary).toBe('#3B82F6');
});

test(`Test ${testNum++}: getThemeColors for auto theme`, () => {
  const colors = getThemeColors('auto');
  expect(colors).toHaveProperty('primary');
});

test(`Test ${testNum++}: Translation fallback to English`, () => {
  const enResult = getTranslation('en', 'home');
  expect(enResult).toBe('Home');
});

// ============================================
// TEST SUMMARY
// ============================================

console.log('\n=====================================');
console.log('📊 TEST SUMMARY');
console.log('=====================================');
console.log(`✅ Passed: ${passed}`);
console.log(`❌ Failed: ${failed}`);
console.log(`📈 Total: ${passed + failed}`);
console.log(`🎯 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);

if (failures.length > 0) {
  console.log('\n❌ Failed Tests:');
  failures.forEach(f => console.log(`   - ${f}`));
}

console.log('\n=====================================');

if (failed === 0) {
  console.log('🎉 ALL TESTS PASSED!');
  process.exit(0);
} else {
  console.log('⚠️ SOME TESTS FAILED');
  process.exit(1);
}
