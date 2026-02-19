import { vi } from 'vitest';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock navigator.vibrate
Object.defineProperty(window.navigator, 'vibrate', {
  value: vi.fn(),
  writable: true,
});

// Mock Notification API
Object.defineProperty(window, 'Notification', {
  value: class Notification {
    static permission = 'default';
    static requestPermission = vi.fn().mockResolvedValue('granted');
    constructor(public title: string, public options?: NotificationOptions) {}
  },
  writable: true,
});

// Mock AudioContext
Object.defineProperty(window, 'AudioContext', {
  value: class AudioContext {
    createOscillator = vi.fn().mockReturnValue({
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      frequency: { value: 0 },
      type: 'sine',
    });
    createGain = vi.fn().mockReturnValue({
      connect: vi.fn(),
      gain: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
    });
    destination = {};
    currentTime = 0;
  },
  writable: true,
});

// Mock DeviceOrientationEvent
Object.defineProperty(window, 'DeviceOrientationEvent', {
  value: class DeviceOrientationEvent {
    alpha = 0;
    beta = 0;
    gamma = 0;
    constructor(public type: string, public eventInitDict?: DeviceOrientationEventInit) {}
  },
  writable: true,
});

console.log('✅ Test setup complete');
