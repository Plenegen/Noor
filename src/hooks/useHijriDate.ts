import { useState, useEffect, useCallback } from 'react';
import type { HijriDate } from '@/types';

interface UseHijriDateReturn {
  hijriDate: HijriDate | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

// Default Hijri date (fallback)
const getDefaultHijriDate = (): HijriDate => {
  const now = new Date();
  // Approximate conversion
  const hijriYear = Math.floor((now.getFullYear() - 622) * 0.97);
  const hijriMonth = (now.getMonth() + 1) % 12 || 12;
  const hijriDay = now.getDate();
  
  const months = [
    'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
    'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban',
    'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'
  ];
  
  return {
    day: hijriDay.toString(),
    month: {
      en: months[hijriMonth - 1],
      ar: ''
    },
    year: hijriYear.toString(),
    fullDate: `${hijriDay} ${months[hijriMonth - 1]} ${hijriYear} AH`
  };
};

export function useHijriDate(): UseHijriDateReturn {
  const [hijriDate, setHijriDate] = useState<HijriDate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHijriDate = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const today = new Date();
      const day = today.getDate();
      const month = today.getMonth() + 1;
      const year = today.getFullYear();

      // Fetch from Aladhan API
      const response = await fetch(
        `https://api.aladhan.com/v1/gToH?date=${day}-${month}-${year}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch Hijri date');
      }

      const data = await response.json();

      if (data.code === 200 && data.data) {
        const hijri = data.data.hijri;
        const newHijriDate: HijriDate = {
          day: hijri.day,
          month: {
            en: hijri.month.en,
            ar: hijri.month.ar
          },
          year: hijri.year,
          fullDate: `${hijri.day} ${hijri.month.en} ${hijri.year} AH`
        };

        setHijriDate(newHijriDate);
        
        // Cache the date
        localStorage.setItem('noor-hijri-date', JSON.stringify({
          date: newHijriDate,
          gregorian: today.toDateString()
        }));
      }
    } catch (err) {
      console.error('Error fetching Hijri date:', err);
      setError('Using estimated date');
      
      // Try to load cached date
      const cached = localStorage.getItem('noor-hijri-date');
      if (cached) {
        try {
          const { date } = JSON.parse(cached);
          setHijriDate(date);
        } catch {
          setHijriDate(getDefaultHijriDate());
        }
      } else {
        setHijriDate(getDefaultHijriDate());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHijriDate();
  }, [fetchHijriDate]);

  const refresh = useCallback(() => {
    fetchHijriDate();
  }, [fetchHijriDate]);

  return {
    hijriDate,
    loading,
    error,
    refresh
  };
}
