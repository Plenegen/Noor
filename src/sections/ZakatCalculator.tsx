import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Calculator, RefreshCcw, Info } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { AppSettings, UserStats, LanguageType } from '@/types';
import { calculateZakat, t, getThemeColors } from '@/lib/utils';

interface ZakatCalculatorProps {
  settings: AppSettings;
  setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
  userStats: UserStats;
  setUserStats: (stats: UserStats | ((prev: UserStats) => UserStats)) => void;
  language: LanguageType;
}

export default function ZakatCalculator({
  settings,
  language
}: ZakatCalculatorProps) {
  const [cash, setCash] = useState<string>('');
  const [gold, setGold] = useState<string>('');
  const [silver, setSilver] = useState<string>('');
  const [investments, setInvestments] = useState<string>('');
  const [debts, setDebts] = useState<string>('');
  const [goldPrice, setGoldPrice] = useState<number>(75);
  const [silverPrice, setSilverPrice] = useState<number>(1);
  const [result, setResult] = useState<{
    totalWealth: number;
    zakatDue: number;
    meetsNisab: boolean;
    nisabThreshold: number;
  } | null>(null);

  const themeColors = getThemeColors(settings.theme);

  const handleCalculate = useCallback(() => {
    const cashValue = parseFloat(cash) || 0;
    const goldValue = parseFloat(gold) || 0;
    const silverValue = parseFloat(silver) || 0;
    const investmentsValue = parseFloat(investments) || 0;
    const debtsValue = parseFloat(debts) || 0;

    const calculation = calculateZakat(
      cashValue,
      goldValue,
      silverValue,
      investmentsValue,
      debtsValue,
      goldPrice,
      silverPrice
    );

    setResult(calculation);
  }, [cash, gold, silver, investments, debts, goldPrice, silverPrice]);

  const handleReset = () => {
    setCash('');
    setGold('');
    setSilver('');
    setInvestments('');
    setDebts('');
    setResult(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div 
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${themeColors.primary}20` }}
        >
          <Calculator className="w-5 h-5" style={{ color: themeColors.primary }} />
        </div>
        <h1 className="text-xl font-bold text-white">{t('zakatCalculator', language)}</h1>
      </div>

      {/* Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-4"
      >
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-[#60A5FA] flex-shrink-0 mt-0.5" />
          <p className="text-sm text-[#A7F3D0]">
            Zakat is 2.5% of your total wealth if it meets or exceeds the Nisab threshold 
            (value of 85g of gold or 595g of silver).
          </p>
        </div>
      </motion.div>

      {/* Metal Prices */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4"
      >
        <h3 className="text-sm font-medium text-white mb-3">Metal Prices ({t('perGram', language)})</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-[#6B7280] mb-1 block">Gold ($)</label>
            <Input
              type="number"
              value={goldPrice}
              onChange={(e) => setGoldPrice(parseFloat(e.target.value) || 0)}
              className="bg-white/5 border-white/10 text-white"
            />
          </div>
          <div>
            <label className="text-xs text-[#6B7280] mb-1 block">Silver ($)</label>
            <Input
              type="number"
              value={silverPrice}
              onChange={(e) => setSilverPrice(parseFloat(e.target.value) || 0)}
              className="bg-white/5 border-white/10 text-white"
            />
          </div>
        </div>
      </motion.div>

      {/* Assets */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="glass-card p-4 space-y-4"
      >
        <h3 className="text-sm font-medium text-white">Assets</h3>
        
        <div>
          <label className="text-xs text-[#6B7280] mb-1 block">{t('cash', language)} ($)</label>
          <Input
            type="number"
            placeholder="0.00"
            value={cash}
            onChange={(e) => setCash(e.target.value)}
            className="bg-white/5 border-white/10 text-white"
          />
        </div>

        <div>
          <label className="text-xs text-[#6B7280] mb-1 block">{t('gold', language)}</label>
          <Input
            type="number"
            placeholder="0"
            value={gold}
            onChange={(e) => setGold(e.target.value)}
            className="bg-white/5 border-white/10 text-white"
          />
        </div>

        <div>
          <label className="text-xs text-[#6B7280] mb-1 block">{t('silver', language)}</label>
          <Input
            type="number"
            placeholder="0"
            value={silver}
            onChange={(e) => setSilver(e.target.value)}
            className="bg-white/5 border-white/10 text-white"
          />
        </div>

        <div>
          <label className="text-xs text-[#6B7280] mb-1 block">{t('investments', language)} ($)</label>
          <Input
            type="number"
            placeholder="0.00"
            value={investments}
            onChange={(e) => setInvestments(e.target.value)}
            className="bg-white/5 border-white/10 text-white"
          />
        </div>
      </motion.div>

      {/* Debts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-4"
      >
        <h3 className="text-sm font-medium text-white mb-3">Liabilities</h3>
        <div>
          <label className="text-xs text-[#6B7280] mb-1 block">{t('debts', language)} ($)</label>
          <Input
            type="number"
            placeholder="0.00"
            value={debts}
            onChange={(e) => setDebts(e.target.value)}
            className="bg-white/5 border-white/10 text-white"
          />
        </div>
      </motion.div>

      {/* Calculate Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="flex gap-3"
      >
        <Button
          onClick={handleCalculate}
          className="flex-1 py-6 font-medium"
          style={{ 
            backgroundColor: themeColors.primary,
            color: '#fff'
          }}
        >
          {t('calculate', language)}
        </Button>
        <Button
          onClick={handleReset}
          variant="outline"
          className="px-4 border-white/20 text-white hover:bg-white/10"
        >
          <RefreshCcw className="w-5 h-5" />
        </Button>
      </motion.div>

      {/* Results */}
      {result && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-5 space-y-4"
          style={{ borderColor: result.meetsNisab ? `${themeColors.primary}40` : '#EF444440' }}
        >
          <div className="text-center">
            <span 
              className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                result.meetsNisab ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-[#EF4444]/20 text-[#EF4444]'
              }`}
            >
              {result.meetsNisab ? t('meetsNisab', language) : t('doesNotMeetNisab', language)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-white/5 rounded-xl">
              <p className="text-xs text-[#6B7280] mb-1">{t('totalWealth', language)}</p>
              <p className="text-lg font-bold text-white">{formatCurrency(result.totalWealth)}</p>
            </div>
            <div className="text-center p-3 bg-white/5 rounded-xl">
              <p className="text-xs text-[#6B7280] mb-1">{t('nisabThreshold', language)}</p>
              <p className="text-lg font-bold text-white">{formatCurrency(result.nisabThreshold)}</p>
            </div>
          </div>

          <div 
            className="p-4 rounded-xl text-center"
            style={{ 
              background: result.meetsNisab 
                ? `linear-gradient(135deg, ${themeColors.primary}20 0%, ${themeColors.secondary}20 100%)`
                : 'rgba(239, 68, 68, 0.1)'
            }}
          >
            <p className="text-xs mb-1" style={{ color: result.meetsNisab ? themeColors.accent : '#EF4444' }}>
              {t('zakatDue', language)}
            </p>
            <p 
              className="text-3xl font-bold"
              style={{ color: result.meetsNisab ? themeColors.primary : '#EF4444' }}
            >
              {formatCurrency(result.zakatDue)}
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
