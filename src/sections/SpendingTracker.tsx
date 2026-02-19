import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wallet, 
  Plus, 
  ShoppingBag,
  Heart,
  BookOpen,
  Utensils,
  Home,
  Car,
  MoreHorizontal,
  Trash2,
  Check,
  AlertCircle,
  PieChart
} from 'lucide-react';
import { toast } from 'sonner';
import type { LanguageType, Expense } from '@/types';
import { t } from '@/lib/utils';

interface SpendingTrackerProps {
  language: LanguageType;
}

const categories = [
  { id: 'food', name: 'Food', icon: Utensils, color: '#10B981' },
  { id: 'charity', name: 'Charity', icon: Heart, color: '#D4AF37' },
  { id: 'education', name: 'Education', icon: BookOpen, color: '#3B82F6' },
  { id: 'housing', name: 'Housing', icon: Home, color: '#8B5CF6' },
  { id: 'transport', name: 'Transport', icon: Car, color: '#F59E0B' },
  { id: 'shopping', name: 'Shopping', icon: ShoppingBag, color: '#EC4899' },
  { id: 'other', name: 'Other', icon: MoreHorizontal, color: '#6B7280' }
];

const sampleExpenses: Expense[] = [
  { id: '1', amount: 50, category: 'charity', description: 'Masjid donation', date: Date.now() - 86400000, isHalal: true },
  { id: '2', amount: 25, category: 'food', description: 'Halal restaurant', date: Date.now() - 172800000, isHalal: true },
  { id: '3', amount: 100, category: 'education', description: 'Quran course', date: Date.now() - 259200000, isHalal: true }
];

export default function SpendingTracker({ language }: SpendingTrackerProps) {
  const [expenses, setExpenses] = useState<Expense[]>(sampleExpenses);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newExpense, setNewExpense] = useState({
    amount: '',
    category: 'food',
    description: '',
    isHalal: true
  });

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const halalSpent = expenses.filter(e => e.isHalal).reduce((sum, e) => sum + e.amount, 0);
  const halalPercentage = totalSpent > 0 ? Math.round((halalSpent / totalSpent) * 100) : 0;

  const categoryTotals = categories.map(cat => ({
    ...cat,
    total: expenses.filter(e => e.category === cat.id).reduce((sum, e) => sum + e.amount, 0)
  })).filter(cat => cat.total > 0);

  const handleAddExpense = () => {
    const amount = parseFloat(newExpense.amount);
    if (isNaN(amount) || amount <= 0) {
      toast.error(t('enterValidAmount', language));
      return;
    }

    const expense: Expense = {
      id: Date.now().toString(),
      amount,
      category: newExpense.category,
      description: newExpense.description || categories.find(c => c.id === newExpense.category)?.name || '',
      date: Date.now(),
      isHalal: newExpense.isHalal
    };

    setExpenses([expense, ...expenses]);
    setShowAddModal(false);
    setNewExpense({ amount: '', category: 'food', description: '', isHalal: true });
    toast.success(t('expenseAdded', language));
  };

  const handleDelete = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
    toast.success(t('expenseDeleted', language));
  };

  const getBarakahRatio = () => {
    if (halalPercentage >= 90) return { label: t('excellent', language), color: '#10B981', emoji: '✨' };
    if (halalPercentage >= 70) return { label: t('good', language), color: '#D4AF37', emoji: '👍' };
    if (halalPercentage >= 50) return { label: t('improving', language), color: '#F59E0B', emoji: '📈' };
    return { label: t('needsWork', language), color: '#EF4444', emoji: '⚠️' };
  };

  const ratio = getBarakahRatio();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">{t('halalSpending', language)}</h2>
          <p className="text-[#6B7280]">{t('trackYourSpending', language)}</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#10B981] text-white hover:bg-[#059669] transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">{t('addExpense', language)}</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-5 h-5 text-[#10B981]" />
            <span className="text-sm text-[#6B7280]">{t('totalSpent', language)}</span>
          </div>
          <p className="text-2xl font-bold text-white">${totalSpent.toFixed(2)}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-5 h-5 text-[#D4AF37]" />
            <span className="text-sm text-[#6B7280]">{t('halalSpent', language)}</span>
          </div>
          <p className="text-2xl font-bold text-white">${halalSpent.toFixed(2)}</p>
        </div>
      </div>

      {/* Barakah Ratio */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-white">{t('barakahRatio', language)}</h3>
            <p className="text-sm text-[#6B7280]">{t('halalSpendingPercentage', language)}</p>
          </div>
          <div className="text-right">
            <span className="text-3xl">{ratio.emoji}</span>
            <p className="text-sm" style={{ color: ratio.color }}>{ratio.label}</p>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="h-4 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${halalPercentage}%` }}
            className="h-full rounded-full transition-all"
            style={{ backgroundColor: ratio.color }}
          />
        </div>
        <p className="text-center mt-2 text-white font-bold">{halalPercentage}%</p>
      </div>

      {/* Category Breakdown */}
      {categoryTotals.length > 0 && (
        <div className="glass-card p-4">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-[#8B5CF6]" />
            {t('categoryBreakdown', language)}
          </h3>
          <div className="space-y-3">
            {categoryTotals.map((cat) => {
              const percentage = (cat.total / totalSpent) * 100;
              return (
                <div key={cat.id}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-white">{cat.name}</span>
                    <span className="text-[#6B7280]">${cat.total.toFixed(2)} ({percentage.toFixed(0)}%)</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${percentage}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Expenses */}
      <div className="space-y-3">
        <h3 className="font-semibold text-white">{t('recentExpenses', language)}</h3>
        {expenses.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <AlertCircle className="w-12 h-12 mx-auto mb-3 text-[#6B7280]" />
            <p className="text-[#6B7280]">{t('noExpensesYet', language)}</p>
          </div>
        ) : (
          expenses.slice(0, 10).map((expense) => {
            const category = categories.find(c => c.id === expense.category);
            const Icon = category?.icon || MoreHorizontal;
            return (
              <motion.div
                key={expense.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${category?.color}20` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: category?.color }} />
                  </div>
                  <div>
                    <p className="font-medium text-white">{expense.description}</p>
                    <p className="text-xs text-[#6B7280]">
                      {new Date(expense.date).toLocaleDateString()} • {category?.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-white">${expense.amount.toFixed(2)}</span>
                  {expense.isHalal && (
                    <span className="text-[#10B981]">✓</span>
                  )}
                  <button
                    onClick={() => handleDelete(expense.id)}
                    className="p-2 rounded-lg hover:bg-red-500/20 text-[#6B7280] hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Add Expense Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-md p-6 space-y-4"
            >
              <h3 className="text-xl font-bold text-white">{t('addExpense', language)}</h3>

              <input
                type="number"
                placeholder={t('amount', language)}
                value={newExpense.amount}
                onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-[#6B7280] focus:border-[#10B981] focus:outline-none"
              />

              <input
                type="text"
                placeholder={t('description', language)}
                value={newExpense.description}
                onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-[#6B7280] focus:border-[#10B981] focus:outline-none"
              />

              <select
                value={newExpense.category}
                onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-[#10B981] focus:outline-none"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id} className="bg-[#111D15]">{cat.name}</option>
                ))}
              </select>

              <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newExpense.isHalal}
                  onChange={(e) => setNewExpense({ ...newExpense, isHalal: e.target.checked })}
                  className="w-5 h-5 accent-[#10B981]"
                />
                <span className="text-white">{t('isHalalExpense', language)}</span>
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl bg-white/5 text-white hover:bg-white/10 transition-colors"
                >
                  {t('cancel', language)}
                </button>
                <button
                  onClick={handleAddExpense}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#10B981] text-white hover:bg-[#059669] transition-colors flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  {t('add', language)}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
