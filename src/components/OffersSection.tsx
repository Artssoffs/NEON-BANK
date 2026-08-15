import React, { useState } from 'react';
import { Sparkles, CreditCard, PiggyBank, Flame, Shield, ArrowRight, X, Percent, CheckCircle2, TrendingUp, DollarSign } from 'lucide-react';
import { UserProfile } from '../types';

interface OffersSectionProps {
  profile: UserProfile;
  showToast: (msg: string) => void;
  cardBalance: number;
  setCardBalance: React.Dispatch<React.SetStateAction<number>>;
}

export const OffersSection: React.FC<OffersSectionProps> = ({
  profile,
  showToast,
  cardBalance,
  setCardBalance
}) => {
  const [activeModal, setActiveModal] = useState<'credit' | 'deposit' | 'cashback' | null>(null);

  // Credit limit application state
  const [requestedCredit, setRequestedCredit] = useState(50000);

  // Deposit application state
  const [depositAmount, setDepositAmount] = useState('20000');
  const [depositMonths, setDepositMonths] = useState(6);

  // Deposit return calculation
  const depAmt = parseFloat(depositAmount) || 0;
  const annualRate = depositMonths >= 12 ? 0.165 : depositMonths >= 6 ? 0.15 : 0.135;
  const estimatedProfit = Math.round((depAmt * annualRate * depositMonths) / 12);

  const handleApplyCredit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Кредитний ліміт ${requestedCredit.toLocaleString()} ₴ успішно активовано без відсотків на 62 дні!`);
    setActiveModal(null);
  };

  const handleOpenDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (depAmt > cardBalance) {
      showToast("Недостатньо коштів на основній картці для відкриття вкладу.");
      return;
    }
    setCardBalance(prev => prev - depAmt);
    showToast(`Депозит «Прибуткові Жнива» на суму ${depAmt.toLocaleString()} ₴ під ${(annualRate * 100).toFixed(1)}% успішно відкрито!`);
    setActiveModal(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center text-xs font-semibold text-gray-400">
        <span className="flex items-center gap-1.5 text-white font-bold">
          <Sparkles size={16} className="text-amber-400" /> Спеціальні Пропозиції & Вклади
        </span>
        <span className="text-[10px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 font-mono">
          Персональні бонуси
        </span>
      </div>

      {/* HORIZONTAL OFFERS SCROLLER */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
        {/* OFFER 1: CREDIT LIMIT */}
        <div 
          onClick={() => setActiveModal('credit')}
          className="min-w-[240px] max-w-[240px] p-3.5 bg-gradient-to-br from-indigo-900/60 via-purple-900/40 to-[#18181E] rounded-2xl border border-indigo-500/30 cursor-pointer hover:border-indigo-400/50 transition relative overflow-hidden group shrink-0 shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold bg-indigo-500/30 text-indigo-200 px-2 py-0.5 rounded-full uppercase border border-indigo-400/30">
              0.01% на 62 дні
            </span>
            <CreditCard size={18} className="text-indigo-400" />
          </div>
          <div className="text-xs font-black text-white group-hover:text-indigo-200 transition">
            Кредитний Ліміт «Довіра»
          </div>
          <div className="text-lg font-black text-indigo-300 font-mono my-1">
            до 100 000 ₴
          </div>
          <div className="text-[10px] text-gray-400 flex items-center gap-1">
            <span>Рішення за 10 секунд</span>
            <ArrowRight size={12} className="text-indigo-400 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* OFFER 2: HIGH YIELD DEPOSIT */}
        <div 
          onClick={() => setActiveModal('deposit')}
          className="min-w-[240px] max-w-[240px] p-3.5 bg-gradient-to-br from-emerald-900/60 via-teal-900/40 to-[#18181E] rounded-2xl border border-emerald-500/30 cursor-pointer hover:border-emerald-400/50 transition relative overflow-hidden group shrink-0 shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold bg-emerald-500/30 text-emerald-200 px-2 py-0.5 rounded-full uppercase border border-emerald-400/30">
              до 16.5% річних
            </span>
            <PiggyBank size={18} className="text-emerald-400" />
          </div>
          <div className="text-xs font-black text-white group-hover:text-emerald-200 transition">
            Вклад «Прибуткові Жнива»
          </div>
          <div className="text-lg font-black text-emerald-300 font-mono my-1">
            Виплата щомісяця
          </div>
          <div className="text-[10px] text-gray-400 flex items-center gap-1">
            <span>Гарантія ФГВФО 100%</span>
            <ArrowRight size={12} className="text-emerald-400 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* OFFER 3: 10% CASHBACK PROMO */}
        <div 
          onClick={() => setActiveModal('cashback')}
          className="min-w-[240px] max-w-[240px] p-3.5 bg-gradient-to-br from-amber-900/60 via-orange-900/40 to-[#18181E] rounded-2xl border border-amber-500/30 cursor-pointer hover:border-amber-400/50 transition relative overflow-hidden group shrink-0 shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold bg-amber-500/30 text-amber-200 px-2 py-0.5 rounded-full uppercase border border-amber-400/30">
              Літня Акція 10%
            </span>
            <Flame size={18} className="text-amber-400" />
          </div>
          <div className="text-xs font-black text-white group-hover:text-amber-200 transition">
            Супер Кешбек на АЗС
          </div>
          <div className="text-lg font-black text-amber-300 font-mono my-1">
            + ОККО, WOG, Shell
          </div>
          <div className="text-[10px] text-gray-400 flex items-center gap-1">
            <span>Автоматично підключено</span>
            <ArrowRight size={12} className="text-amber-400 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* MODAL 1: CREDIT LIMIT APPLICATION */}
      {activeModal === 'credit' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-[420px] bg-[#18181E] border border-white/10 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard size={20} className="text-indigo-400" />
                <span className="text-sm font-bold text-white">Кредитний ліміт «Довіра»</span>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1 bg-white/5 rounded-full text-gray-400 hover:text-white transition">
                <X size={18} />
              </button>
            </div>

            <div className="bg-indigo-950/40 border border-indigo-500/30 p-3.5 rounded-2xl text-xs space-y-1.5 text-indigo-200">
              <div className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 size={16} className="text-indigo-400" /> Персонально для {profile.fullName}
              </div>
              <p className="text-[11px] text-indigo-300/80">
                Пільговий період 62 дні без сплати відсотків (0.01%). Кошти зараховуються миттєво на вашу основну картку.
              </p>
            </div>

            <form onSubmit={handleApplyCredit} className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-400 font-semibold">Бажана сума ліміту:</span>
                  <span className="font-mono font-extrabold text-indigo-300 text-sm">
                    {requestedCredit.toLocaleString()} ₴
                  </span>
                </div>
                <input 
                  type="range"
                  min="5000"
                  max="100000"
                  step="5000"
                  value={requestedCredit}
                  onChange={(e) => setRequestedCredit(parseInt(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                  <span>5 000 ₴</span>
                  <span>50 000 ₴</span>
                  <span>100 000 ₴</span>
                </div>
              </div>

              <div className="bg-black/40 p-3 rounded-2xl border border-white/5 space-y-2 text-[11px] font-mono">
                <div className="flex justify-between">
                  <span className="text-gray-400">Пільговий період:</span>
                  <span className="text-white font-bold">62 дні</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Ставка у пільговий період:</span>
                  <span className="text-green-400 font-bold">0.01% річних</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Комісія за видачу:</span>
                  <span className="text-white font-bold">0.00 ₴</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
              >
                <Sparkles size={16} /> Активувати ліміт {requestedCredit.toLocaleString()} ₴
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: DEPOSIT APPLICATION */}
      {activeModal === 'deposit' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-[420px] bg-[#18181E] border border-white/10 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <PiggyBank size={20} className="text-emerald-400" />
                <span className="text-sm font-bold text-white">Вклад «Прибуткові Жнива»</span>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1 bg-white/5 rounded-full text-gray-400 hover:text-white transition">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleOpenDeposit} className="space-y-4 text-xs">
              <div>
                <label className="text-gray-300 font-semibold block mb-1">Сума вкладу (UAH)</label>
                <input 
                  type="number"
                  min="1000"
                  step="500"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
                  placeholder="20000"
                />
                <div className="text-[10px] text-gray-400 mt-1">Доступно на картці: {cardBalance.toLocaleString()} ₴</div>
              </div>

              <div>
                <label className="text-gray-300 font-semibold block mb-1">Термін депозиту</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { months: 3, rate: '13.5%' },
                    { months: 6, rate: '15.0%' },
                    { months: 12, rate: '16.5%' }
                  ].map(item => (
                    <button
                      key={item.months}
                      type="button"
                      onClick={() => setDepositMonths(item.months)}
                      className={`p-2.5 rounded-xl border text-center transition ${
                        depositMonths === item.months
                          ? 'bg-emerald-600 text-white font-bold border-emerald-400'
                          : 'bg-black/30 border-white/10 text-gray-300 hover:bg-black/50'
                      }`}
                    >
                      <div className="text-xs">{item.months} міс.</div>
                      <div className="text-[10px] opacity-80 font-mono">{item.rate}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* ESTIMATED PROFIT WIDGET */}
              <div className="bg-emerald-950/40 p-3.5 rounded-2xl border border-emerald-500/30 space-y-2 font-mono text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-emerald-300">Річна ставка:</span>
                  <span className="font-bold text-white">{(annualRate * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between items-center text-sm border-t border-emerald-500/20 pt-2">
                  <span className="text-gray-300 font-sans">Очікуваний прибуток:</span>
                  <span className="font-black text-emerald-400">+ {estimatedProfit.toLocaleString()} ₴</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
              >
                <TrendingUp size={16} /> Відкрити вклад під {(annualRate * 100).toFixed(1)}%
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CASHBACK DETAILS */}
      {activeModal === 'cashback' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-[420px] bg-[#18181E] border border-white/10 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Flame size={20} className="text-amber-400" />
                <span className="text-sm font-bold text-white">Акція «Літній Драйв 10%»</span>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1 bg-white/5 rounded-full text-gray-400 hover:text-white transition">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs text-gray-300">
              <p>
                Отримуйте додатковий підвищений кешбек 10% за будь-які розрахунки карткою NE•OBANK на мережах АЗС ОККО, WOG, SOCAR, Shell та замовлення авіаквитків.
              </p>

              <div className="bg-black/40 p-3 rounded-2xl border border-white/5 space-y-2 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-gray-400">Мережі-партнери:</span>
                  <span className="text-amber-300 font-bold">ОККО, WOG, Shell</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Максимальний місячний бонус:</span>
                  <span className="text-white font-bold">2 000 ₴ / місяць</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Нарахування:</span>
                  <span className="text-green-400 font-bold">Миттєво після оплати</span>
                </div>
              </div>

              <button
                onClick={() => {
                  showToast("Акція «Літній Драйв 10%» активована на вашому рахунку!");
                  setActiveModal(null);
                }}
                className="w-full py-3.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-amber-600/30"
              >
                Підтвердити участь в акції
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
