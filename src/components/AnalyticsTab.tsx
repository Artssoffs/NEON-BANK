import React from 'react';
import { BarChart3, TrendingDown, TrendingUp, ShieldCheck, PieChart, Sparkles } from 'lucide-react';
import { Transaction } from '../types';

interface AnalyticsTabProps {
  transactions: Transaction[];
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ transactions }) => {
  // Calculate expenses by category
  const expenses = transactions.filter(t => t.amount < 0);
  const totalExpense = expenses.reduce((acc, t) => acc + Math.abs(t.amount), 0) || 1;

  const categoryTotals: Record<string, number> = {};
  expenses.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + Math.abs(t.amount);
  });

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  const categoryColors: Record<string, string> = {
    'Продукти & Супермаркети': 'bg-purple-500',
    'Оплата за реквізитами': 'bg-blue-500',
    'Зняття готівки': 'bg-indigo-500',
    'Пальне & Авто': 'bg-amber-500',
    'Підтримка ЗСУ': 'bg-yellow-500',
    'Кафе & Ресторани': 'bg-emerald-500',
    'Комунальні платежі': 'bg-cyan-500'
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-4">
      <div>
        <h2 className="text-base font-bold text-white">Аналітика та Фінанси</h2>
        <p className="text-[11px] text-gray-400">Аналіз витрат та фінансовий стан за поточний місяць</p>
      </div>

      {/* Financial Health Index */}
      <div className="bg-gradient-to-br from-emerald-950/40 via-[#18181E] to-black p-5 rounded-3xl border border-emerald-500/30 flex items-center justify-between shadow-lg">
        <div className="space-y-1">
          <div className="text-xs text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <ShieldCheck size={16} /> Індекс фінансового здоров'я
          </div>
          <div className="text-2xl font-black text-white font-mono">92 / 100</div>
          <p className="text-[10px] text-gray-400">Відмінно! Ваші витрати під повним контролем.</p>
        </div>
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-lg font-mono">
          A+
        </div>
      </div>

      {/* Expense Summary Box */}
      <div className="bg-[#18181E] p-5 rounded-3xl border border-white/5 space-y-4">
        <div className="flex justify-between items-center text-xs text-gray-400 font-semibold">
          <span>Загальні витрати</span>
          <span className="text-white font-bold font-mono">{totalExpense.toLocaleString('uk-UA', { minimumFractionDigits: 2 })} ₴</span>
        </div>

        {/* Categories breakdown */}
        <div className="space-y-3.5">
          {sortedCategories.map(([category, sum]) => {
            const percent = Math.round((sum / totalExpense) * 100);
            const colorClass = categoryColors[category] || 'bg-purple-500';
            return (
              <div key={category} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-200">{category}</span>
                  <span className="font-mono text-gray-300">{percent}% • {sum.toFixed(2)} ₴</span>
                </div>
                <div className="w-full bg-black/50 h-2.5 rounded-full overflow-hidden p-0.5 border border-white/5">
                  <div 
                    className={`${colorClass} h-full rounded-full transition-all duration-500`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Monthly Advice */}
      <div className="bg-purple-950/20 p-4 rounded-2xl border border-purple-500/30 text-xs space-y-1.5">
        <div className="text-purple-300 font-bold flex items-center gap-1.5">
          <Sparkles size={14} /> Парада від NE•OBANK AI
        </div>
        <p className="text-gray-300 leading-relaxed text-[11px]">
          Ви витрачаєте на продуктові супермаркети на 12% менше, ніж минулого місяця. Використовуйте заощаджені кошти для поповнення Банки «На ЗСУ».
        </p>
      </div>
    </div>
  );
};
