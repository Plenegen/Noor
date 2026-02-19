import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { Compass, MapPin, Navigation, RotateCcw } from 'lucide-react';
import { t, getThemeColors } from '@/lib/utils';
import type { LanguageType } from '@/types';

interface QiblaCompassProps {
  language: LanguageType;
}

// Kaaba coordinates
const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

export default function QiblaCompass({ language }: QiblaCompassProps) {
  const [deviceDirection, setDeviceDirection] = useState<number>(0);
  const [qiblaDirection, setQiblaDirection] = useState<number | null>(null);
  const [isCompassActive, setIsCompassActive] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<'pending' | 'granted' | 'denied'>('pending');
  const [isCalibrating, setIsCalibrating] = useState(false);
  const compassRef = useRef<HTMLDivElement>(null);
  const themeColors = getThemeColors('madinah');

  // Smooth spring animation for compass rotation
  const springConfig = { stiffness: 100, damping: 20, mass: 0.5 };
  const smoothDirection = useSpring(deviceDirection, springConfig);
  const compassRotation = useTransform(smoothDirection, (v) => -v);

  // Calculate Qibla direction using spherical trigonometry (standard formula)
  const calculateQiblaDirection = useCallback((lat: number, lng: number): number => {
    const latRad = (lat * Math.PI) / 180;
    const lngRad = (lng * Math.PI) / 180;
    const kaabaLatRad = (KAABA_LAT * Math.PI) / 180;
    const kaabaLngRad = (KAABA_LNG * Math.PI) / 180;

    const deltaLng = kaabaLngRad - lngRad;
    
    const y = Math.sin(deltaLng);
    const x = Math.cos(latRad) * Math.tan(kaabaLatRad) - Math.sin(latRad) * Math.cos(deltaLng);

    let qiblaAngle = (Math.atan2(y, x) * 180) / Math.PI;
    qiblaAngle = (qiblaAngle + 360) % 360;

    return qiblaAngle;
  }, []);

  // Get user location
  const getLocation = useCallback(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, lng: longitude });
          const qibla = calculateQiblaDirection(latitude, longitude);
          setQiblaDirection(qibla);
        },
        (error) => {
          console.error('Error getting location:', error);
          // Default to a neutral location
          setLocation({ lat: 24.6396, lng: 46.7028 });
          setQiblaDirection(calculateQiblaDirection(24.6396, 46.7028));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  }, [calculateQiblaDirection]);

  // Handle device orientation with smoothing
  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    let heading = 0;
    
    // iOS - webkitCompassHeading is iOS specific
    const iosEvent = event as DeviceOrientationEvent & { webkitCompassHeading?: number };
    if (iosEvent.webkitCompassHeading !== undefined && iosEvent.webkitCompassHeading !== null) {
      heading = iosEvent.webkitCompassHeading;
    } 
    // Android - use alpha with offset
    else if (event.alpha !== null && event.alpha !== undefined) {
      // Adjust for different device orientations
      const alpha = event.alpha;
      const beta = event.beta || 0;
      const gamma = event.gamma || 0;
      
      // Simple calculation for portrait mode
      heading = (360 - alpha) % 360;
      
      // Adjust for device tilt
      if (Math.abs(beta) > 45 || Math.abs(gamma) > 45) {
        // Device is tilted significantly
        heading = (heading + 360) % 360;
      }
    }

    // Normalize heading
    heading = (heading + 360) % 360;
    setDeviceDirection(heading);
  }, []);

  // Request permission for iOS
  const requestPermission = async () => {
    setIsCalibrating(true);
    
    if ('DeviceOrientationEvent' in window && 'requestPermission' in DeviceOrientationEvent) {
      try {
        // @ts-ignore - iOS specific
        const response = await DeviceOrientationEvent.requestPermission();
        setPermissionStatus(response === 'granted' ? 'granted' : 'denied');
        if (response === 'granted') {
          setIsCompassActive(true);
          window.addEventListener('deviceorientation', handleOrientation, true);
        }
      } catch (error) {
        console.error('Error requesting permission:', error);
        setPermissionStatus('denied');
      }
    } else {
      // Android or non-iOS devices
      setPermissionStatus('granted');
      setIsCompassActive(true);
      window.addEventListener('deviceorientation', handleOrientation, true);
    }
    
    getLocation();
    
    // Calibration animation
    setTimeout(() => setIsCalibrating(false), 1500);
  };

  // Reset compass
  const resetCompass = () => {
    setIsCompassActive(false);
    setPermissionStatus('pending');
    window.removeEventListener('deviceorientation', handleOrientation);
  };

  // Cleanup
  useEffect(() => {
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [handleOrientation]);

  // Get location on mount
  useEffect(() => {
    getLocation();
  }, [getLocation]);

  // Calculate if aligned (within 8 degrees for better UX)
  const getAlignment = () => {
    if (qiblaDirection === null) return { isAligned: false, diff: 180 };
    const diff = Math.abs(((deviceDirection - qiblaDirection + 540) % 360) - 180);
    return { 
      isAligned: diff < 8, 
      diff,
      isClose: diff < 20
    };
  };

  const { isAligned, diff, isClose } = getAlignment();

  // Format degrees
  const formatDegrees = (deg: number) => Math.round(deg);

  // Get direction text
  const getDirectionText = (degrees: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center liquid-glass"
            style={{ backgroundColor: `${themeColors.primary}20` }}
          >
            <Compass className="w-5 h-5" style={{ color: themeColors.primary }} />
          </div>
          <h2 className="text-xl font-semibold text-white">{t('qiblaCompass', language)}</h2>
        </div>
        {isCompassActive && (
          <button
            onClick={resetCompass}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-[#6B7280]" />
          </button>
        )}
      </motion.div>

      {/* Location Info */}
      {location && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="liquid-glass-card p-4"
        >
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5" style={{ color: themeColors.primary }} />
            <div className="flex-1">
              <p className="text-white font-medium">
                {location.lat.toFixed(4)}°N, {location.lng.toFixed(4)}°E
              </p>
              {qiblaDirection !== null && (
                <p className="text-sm text-[#6B7280]">
                  {t('kaabaLocated', language)} {formatDegrees(qiblaDirection)}° {getDirectionText(qiblaDirection)}
                </p>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Compass Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="liquid-glass-card p-8 flex flex-col items-center relative overflow-hidden"
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {!isCompassActive ? (
          <div className="text-center py-8 relative z-10">
            {/* Animated Compass Icon */}
            <motion.div
              animate={{ 
                rotate: [0, 360],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                rotate: { duration: 4, repeat: Infinity, ease: 'linear' },
                scale: { duration: 2, repeat: Infinity, ease: 'easeInOut' }
              }}
              className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center"
              style={{ 
                background: `linear-gradient(135deg, ${themeColors.primary}20 0%, ${themeColors.primary}05 100%)`,
                border: `2px solid ${themeColors.primary}30`
              }}
            >
              <Compass className="w-12 h-12" style={{ color: themeColors.primary }} />
            </motion.div>
            
            <p className="text-white text-lg mb-2">{t('enableCompass', language)}</p>
            <p className="text-sm text-[#6B7280] mb-6">{t('compassPermission', language)}</p>
            
            {permissionStatus === 'denied' && (
              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-red-400 mb-4"
              >
                {language === 'ar' ? 'تم رفض الإذن. يرجى تمكينه من إعدادات المتصفح.' : 
                 language === 'ur' ? 'اجازت مسترد کر دی گئی۔ براہ کرم براؤزر کی ترتیبات سے اسے فعال کریں۔' : 
                 'Permission denied. Please enable it from browser settings.'}
              </motion.p>
            )}
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={requestPermission}
              className="px-8 py-3 rounded-xl font-medium text-white transition-all liquid-glass-button"
              style={{ backgroundColor: themeColors.primary }}
            >
              {t('enableCompass', language)}
            </motion.button>
          </div>
        ) : (
          <>
            {/* Calibration Overlay */}
            {isCalibrating && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-sm"
              >
                <div className="text-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Compass className="w-12 h-12 mx-auto mb-4" style={{ color: themeColors.primary }} />
                  </motion.div>
                  <p className="text-white">{language === 'ar' ? 'جاري المعايرة...' : language === 'ur' ? 'کیلیبریٹ ہو رہا ہے...' : 'Calibrating...'}</p>
                </div>
              </motion.div>
            )}

            {/* Main Compass */}
            <div className="relative w-72 h-72 sm:w-80 sm:h-80" ref={compassRef}>
              {/* Outer Glow Ring */}
              <motion.div 
                className="absolute inset-0 rounded-full"
                style={{
                  background: isAligned 
                    ? `radial-gradient(circle, ${themeColors.primary}30 0%, transparent 70%)`
                    : 'transparent',
                  boxShadow: isAligned 
                    ? `0 0 60px ${themeColors.primary}50, 0 0 100px ${themeColors.primary}30`
                    : 'none',
                  transition: 'all 0.5s ease'
                }}
              />

              {/* Outer Ring with Liquid Glass Effect */}
              <div 
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.3) 0%, rgba(6, 182, 212, 0.1) 50%, rgba(6, 182, 212, 0.3) 100%)',
                  boxShadow: `
                    inset 0 0 30px rgba(6, 182, 212, 0.2),
                    0 0 40px rgba(6, 182, 212, 0.3),
                    0 0 80px rgba(6, 182, 212, 0.1)
                  `,
                  border: '2px solid rgba(6, 182, 212, 0.5)'
                }}
              />

              {/* Inner Pattern Ring */}
              <div 
                className="absolute inset-3 rounded-full overflow-hidden"
                style={{
                  background: 'linear-gradient(180deg, rgba(6, 182, 212, 0.15) 0%, rgba(6, 182, 212, 0.05) 100%)',
                  border: '1px solid rgba(6, 182, 212, 0.2)'
                }}
              >
                {/* Geometric Pattern */}
                <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 100 100">
                  <defs>
                    <pattern id="compassPattern" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
                      <circle cx="5" cy="5" r="1" fill="rgba(6, 182, 212, 0.5)" />
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#compassPattern)" />
                </svg>
              </div>

              {/* Rotating Compass Face */}
              <motion.div
                className="absolute inset-6 rounded-full"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.05) 0%, transparent 50%)',
                  rotate: compassRotation
                }}
              >
                {/* Cardinal Directions */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2">
                  <span className="text-red-500 font-bold text-lg drop-shadow-lg">N</span>
                </div>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
                  <span className="text-white/70 font-bold text-lg">S</span>
                </div>
                <div className="absolute right-2 top-1/2 -translate-y-1/2">
                  <span className="text-white/70 font-bold text-lg">E</span>
                </div>
                <div className="absolute left-2 top-1/2 -translate-y-1/2">
                  <span className="text-white/70 font-bold text-lg">W</span>
                </div>

                {/* Degree Markings */}
                {Array.from({ length: 72 }, (_, i) => i * 5).map((deg) => (
                  <div
                    key={deg}
                    className="absolute left-1/2 top-0 origin-bottom"
                    style={{
                      height: '50%',
                      transform: `rotate(${deg}deg)`,
                    }}
                  >
                    <div 
                      className={`absolute top-1 left-1/2 -translate-x-1/2 ${
                        deg % 30 === 0 ? 'w-0.5 h-4 bg-cyan-400/60' : 
                        deg % 10 === 0 ? 'w-px h-3 bg-cyan-400/30' : 
                        'w-px h-1.5 bg-cyan-400/15'
                      }`}
                    />
                  </div>
                ))}

                {/* Inner Circle Decoration */}
                <div 
                  className="absolute inset-8 rounded-full border border-cyan-400/20"
                  style={{
                    background: 'radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 70%)'
                  }}
                />
              </motion.div>

              {/* Fixed Qibla Indicator (Kaaba) - Accounts for device rotation */}
              {qiblaDirection !== null && (
                <motion.div
                  className="absolute left-1/2 top-0 -translate-x-1/2 z-10"
                  style={{
                    transform: `translateX(-50%) rotate(${qiblaDirection - deviceDirection}deg)`,
                    transformOrigin: '50% 144px'
                  }}
                >
                  <motion.div
                    animate={{ 
                      scale: isAligned ? [1, 1.2, 1] : 1,
                      filter: isAligned ? [
                        'drop-shadow(0 0 10px rgba(6, 182, 212, 0.8))',
                        'drop-shadow(0 0 20px rgba(6, 182, 212, 1))',
                        'drop-shadow(0 0 10px rgba(6, 182, 212, 0.8))'
                      ] : 'drop-shadow(0 0 5px rgba(6, 182, 212, 0.5))'
                    }}
                    transition={{ duration: 1, repeat: isAligned ? Infinity : 0 }}
                    className="flex flex-col items-center"
                  >
                    {/* Kaaba Icon */}
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{
                        background: 'linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)',
                        boxShadow: '0 0 20px rgba(6, 182, 212, 0.5)'
                      }}
                    >
                      <span className="text-xl">🕋</span>
                    </div>
                    {/* Pointer Line */}
                    <div 
                      className="w-0.5 h-28 -mt-1"
                      style={{
                        background: 'linear-gradient(to bottom, #06B6D4 0%, transparent 100%)'
                      }}
                    />
                  </motion.div>
                </motion.div>
              )}

              {/* Center Point - Perfectly Centered */}
              <motion.div 
                className="absolute z-20 flex items-center justify-center"
                style={{
                  left: '50%',
                  top: '50%',
                  width: 0,
                  height: 0,
                }}
                animate={{
                  scale: isAligned ? [1, 1.3, 1] : 1,
                }}
                transition={{ duration: 0.8, repeat: isAligned ? Infinity : 0 }}
              >
                <div 
                  className="w-6 h-6 rounded-full flex-shrink-0"
                  style={{
                    background: isAligned 
                      ? `linear-gradient(135deg, ${themeColors.primary} 0%, ${themeColors.secondary} 100%)` 
                      : 'linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)',
                    boxShadow: isAligned 
                      ? `0 0 25px ${themeColors.primary}cc, 0 0 50px ${themeColors.primary}80` 
                      : '0 0 20px rgba(6, 182, 212, 0.8), 0 0 40px rgba(6, 182, 212, 0.4)',
                    transform: 'translate(-50%, -50%)'
                  }}
                />
              </motion.div>

              {/* Direction Arrow (Fixed at top) */}
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 z-30">
                <Navigation 
                  className="w-6 h-6" 
                  style={{ color: '#EF4444' }}
                  fill="#EF4444"
                />
              </div>

              {/* Alignment Indicator Ring */}
              <motion.div
                className="absolute inset-12 rounded-full border-2 border-dashed"
                style={{
                  borderColor: isAligned ? 'rgba(16, 185, 129, 0.5)' : isClose ? 'rgba(6, 182, 212, 0.3)' : 'rgba(107, 114, 128, 0.2)',
                }}
                animate={{
                  rotate: 360,
                  borderColor: isAligned ? ['rgba(16, 185, 129, 0.5)', 'rgba(16, 185, 129, 0.8)', 'rgba(16, 185, 129, 0.5)'] : undefined
                }}
                transition={{
                  rotate: { duration: 20, repeat: Infinity, ease: 'linear' },
                  borderColor: { duration: 1, repeat: isAligned ? Infinity : 0 }
                }}
              />
            </div>

            {/* Alignment Status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 text-center relative z-10"
            >
              {isAligned ? (
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium liquid-glass"
                  style={{ 
                    backgroundColor: `${themeColors.primary}30`,
                    color: themeColors.primary,
                    boxShadow: `0 0 30px ${themeColors.primary}40`
                  }}
                >
                  <span className="text-xl">✓</span>
                  {language === 'ar' ? 'أنت متجه نحو القبلة!' : language === 'ur' ? 'آپ قبلہ کی طرف ہیں!' : 'You are facing Qibla!'}
                </motion.div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[#6B7280]">
                    {language === 'ar' ? `ابتعد ${Math.round(diff)}° عن القبلة` : 
                     language === 'ur' ? `آپ ${Math.round(diff)}° قبلہ سے دور ہیں` : 
                     `You are ${Math.round(diff)}° from Qibla`}
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <div 
                      className="w-32 h-2 bg-white/10 rounded-full overflow-hidden"
                    >
                      <motion.div
                        className="h-full rounded-full"
                        style={{ 
                          backgroundColor: isClose ? themeColors.primary : '#6B7280',
                          width: `${Math.max(5, 100 - diff)}%`
                        }}
                        animate={{
                          backgroundColor: isClose ? [themeColors.primary, '#10B981', themeColors.primary] : '#6B7280'
                        }}
                        transition={{ duration: 1, repeat: isClose ? Infinity : 0 }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Degrees Display */}
            <div className="mt-6 flex gap-12 text-center relative z-10">
              <div className="liquid-glass-card px-4 py-2">
                <p className="text-xs text-[#6B7280] mb-1">
                  {language === 'ar' ? 'اتجاه الجهاز' : language === 'ur' ? 'ڈیوائس کی سمت' : 'Device'}
                </p>
                <p className="text-xl font-mono text-white font-bold">
                  {formatDegrees(deviceDirection)}°
                </p>
                <p className="text-xs text-cyan-400">{getDirectionText(deviceDirection)}</p>
              </div>
              <div className="liquid-glass-card px-4 py-2">
                <p className="text-xs text-[#6B7280] mb-1">
                  {language === 'ar' ? 'اتجاه القبلة' : language === 'ur' ? 'قبلہ کی سمت' : 'Qibla'}
                </p>
                <p className="text-xl font-mono font-bold" style={{ color: themeColors.primary }}>
                  {qiblaDirection !== null ? `${formatDegrees(qiblaDirection)}°` : '---'}
                </p>
                <p className="text-xs" style={{ color: themeColors.primary }}>
                  {qiblaDirection !== null ? getDirectionText(qiblaDirection) : ''}
                </p>
              </div>
            </div>
          </>
        )}
      </motion.div>

      {/* Instructions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="liquid-glass-card p-4"
      >
        <h3 className="text-white font-medium mb-4">
          {language === 'ar' ? 'كيفية الاستخدام:' : language === 'ur' ? 'استعمال کرنے کا طریقہ:' : 'How to use:'}
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { 
              step: '1', 
              icon: '📱',
              text: language === 'ar' ? 'امسك الجهاز بشكل مسطح' : language === 'ur' ? 'ڈیوائس کو چپٹا پکڑیں' : 'Hold device flat' 
            },
            { 
              step: '2', 
              icon: '🧭',
              text: language === 'ar' ? 'فعّل البوصلة' : language === 'ur' ? 'کمپاس فعال کریں' : 'Enable compass' 
            },
            { 
              step: '3', 
              icon: '✅',
              text: language === 'ar' ? 'استدر حتى يصبح الأخضر' : language === 'ur' ? 'سبز ہونے تک گھومیں' : 'Rotate until green' 
            }
          ].map((item) => (
            <motion.div
              key={item.step}
              whileHover={{ scale: 1.05 }}
              className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/5"
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="text-xs text-[#6B7280] text-center">{item.text}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Tips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center"
      >
        <p className="text-xs text-[#6B7280]">
          💡 {language === 'ar' ? 'ابتعد عن الأجهزة الإلكترونية للحصول على دقة أفضل' : 
              language === 'ur' ? 'بہتر درستگی کے لیے برقی آلات سے دور رہیں' : 
              'Stay away from electronic devices for better accuracy'}
        </p>
      </motion.div>
    </div>
  );
}
