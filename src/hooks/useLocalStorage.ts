import { useState, useEffect, useCallback } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  // Get initial value from localStorage or use provided initial value
  const getStoredValue = useCallback((): T => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState<T>(getStoredValue);

  // Update localStorage when state changes
  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      // Allow value to be a function so we have same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      
      // Save to state
      setStoredValue(valueToStore);
      
      // Save to localStorage
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
        
        // Dispatch custom event for cross-tab synchronization
        window.dispatchEvent(new StorageEvent('storage', {
          key,
          newValue: JSON.stringify(valueToStore)
        }));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  // Listen for changes in other tabs
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key && event.newValue) {
        try {
          setStoredValue(JSON.parse(event.newValue));
        } catch {
          // Ignore parse errors
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [storedValue, setValue];
}

// Hook for synced state across tabs
export function useSyncedState<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  return useLocalStorage(key, initialValue);
}

// Hook for persistent state with backup
export function usePersistentState<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useLocalStorage(key, initialValue);

  // Create backup every 5 minutes
  useEffect(() => {
    const backupKey = `${key}-backup`;
    
    const createBackup = () => {
      try {
        const currentValue = localStorage.getItem(key);
        if (currentValue) {
          localStorage.setItem(backupKey, currentValue);
          localStorage.setItem(`${backupKey}-timestamp`, Date.now().toString());
        }
      } catch (error) {
        console.error('Error creating backup:', error);
      }
    };

    const interval = setInterval(createBackup, 5 * 60 * 1000); // 5 minutes
    
    return () => clearInterval(interval);
  }, [key]);

  return [value, setValue];
}
