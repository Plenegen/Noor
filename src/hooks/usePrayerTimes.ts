import { useState, useEffect, useCallback } from 'react';
import type { PrayerName } from '@/types';

interface PrayerTimes {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

interface UsePrayerTimesReturn {
  prayerTimes: PrayerTimes;
  nextPrayer: PrayerName | null;
  countdown: number;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

// Default prayer times (fallback)
const defaultPrayerTimes: PrayerTimes = {
  fajr: '05:30',
  sunrise: '06:45',
  dhuhr: '12:30',
  asr: '15:45',
  maghrib: '18:15',
  isha: '19:30'
};

export function usePrayerTimes(): UsePrayerTimesReturn {
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes>(defaultPrayerTimes);
  const [nextPrayer, setNextPrayer] = useState<PrayerName | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch prayer times from Aladhan API
  const fetchPrayerTimes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Try to get user's location
      let lat = 21.3891; // Default: Makkah
      let lng = 39.8579;

      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 5000,
            enableHighAccuracy: false
          });
        });
        lat = position.coords.latitude;
        lng = position.coords.longitude;
      } catch {
        // Use default location if geolocation fails
        console.log('Using default location (Makkah)');
      }

      // Fetch from Aladhan API
      const response = await fetch(
        `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=2`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch prayer times');
      }

      const data = await response.json();

      if (data.code === 200 && data.data) {
        const timings = data.data.timings;
        const newPrayerTimes: PrayerTimes = {
          fajr: timings.Fajr,
          sunrise: timings.Sunrise,
          dhuhr: timings.Dhuhr,
          asr: timings.Asr,
          maghrib: timings.Maghrib,
          isha: timings.Isha
        };

        setPrayerTimes(newPrayerTimes);
        
        // Cache the prayer times
        localStorage.setItem('noor-prayer-times', JSON.stringify({
          times: newPrayerTimes,
          date: new Date().toDateString()
        }));
      }
    } catch (err) {
      console.error('Error fetching prayer times:', err);
      setError('Using cached prayer times');
      
      // Try to load cached times
      const cached = localStorage.getItem('noor-prayer-times');
      if (cached) {
        try {
          const { times } = JSON.parse(cached);
          setPrayerTimes(times);
        } catch {
          // Keep default times
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Calculate next prayer and countdown
  const calculateNextPrayer = useCallback(() => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const prayers: { name: PrayerName | 'sunrise'; time: string }[] = [
      { name: 'fajr', time: prayerTimes.fajr },
      { name: 'sunrise', time: prayerTimes.sunrise },
      { name: 'dhuhr', time: prayerTimes.dhuhr },
      { name: 'asr', time: prayerTimes.asr },
      { name: 'maghrib', time: prayerTimes.maghrib },
      { name: 'isha', time: prayerTimes.isha }
    ];

    let next: PrayerName | null = null;
    let minDiff = Infinity;

    for (const prayer of prayers) {
      if (prayer.name === 'sunrise') continue;
      
      const [hours, minutes] = prayer.time.split(':').map(Number);
      const prayerTime = hours * 60 + minutes;
      
      let diff = prayerTime - currentTime;
      if (diff < 0) {
        diff += 24 * 60; // Next day
      }
      
      if (diff < minDiff) {
        minDiff = diff;
        next = prayer.name;
      }
    }

    setNextPrayer(next);
    setCountdown(minDiff * 60 - now.getSeconds());
  }, [prayerTimes]);

  // Initial fetch
  useEffect(() => {
    fetchPrayerTimes();
  }, [fetchPrayerTimes]);

  // Update countdown every second
  useEffect(() => {
    calculateNextPrayer();
    
    const interval = setInterval(() => {
      calculateNextPrayer();
    }, 1000);

    return () => clearInterval(interval);
  }, [calculateNextPrayer]);

  const refresh = useCallback(() => {
    fetchPrayerTimes();
  }, [fetchPrayerTimes]);

  return {
    prayerTimes,
    nextPrayer,
    countdown,
    loading,
    error,
    refresh
  };
}
