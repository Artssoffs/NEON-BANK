import React, { useState } from 'react';
import { PiggyBank, Plus, ArrowDownLeft, ArrowUpRight, Sparkles, Check, Heart, Shield, RefreshCw, X, Info } from 'lucide-react';
import { Jar, CashbackCategory } from '../types';

interface JarsAndCashbackTabProps {
  jars: Jar[];
  cashbackCategories: CashbackCategory[];
  cardBalance: number;
  cashbackBalance: number;
  setJars: React.Dispatch<React.SetStateAction<Jar[]>>;
  setCashbackCategories: React.Dispatch<React.SetStateAction<CashbackCategory[]>>;
  topUpJar: (jarId: string, amount: number) => void;
  breakJar: (jarId: string) => void;
  withdrawCashback: () => void;
  showToast: (msg: string) => void;
}

export const JarsAndCashbackTab: React.FC<JarsAndCashbackTabProps> = ({
  jars,
  cashbackCategories,
  cardBalance,
  cashbackBalance,
  setJars,
  setCashbackCategories,
  topUpJar,
  breakJar,
  withdrawCashback,
  showToast
}) => {
  const [subTab, setSubTab] = useState<'jars' | 'cashback'>('jars');
  
  // Create Jar Modal state
  const [showCreateJarModal, setShowCreateJarModal] = useState(false);
  const [newJarName, setNewJarName] = useState('');
  const [newJarTarget, setNewJarTarget] = useState('');
  const [newJarCategory, setNewJarCategory] = useState<'army' | 'tech' | 'travel' | 'car' | 'general'>('army');

  // Top Up Jar Modal state
  const [selectedJarForTopUp, setSelectedJarForTopUp] = useState<Jar | null>(null);
  const [topUpAmount, setTopUpAmount] = useState('');

  // Handle category toggle (max 3 allowed)
  const toggleCategory = (id: string) => {
    const selectedCount = cashbackCategories.filter(c => c.isSelected).length;
    setCashbackCategories(prev => prev.map(c => {
      if (c.id === id) {
        if (!c.isSelected && selectedCount >= 3) {
          showToast("Можна обрати не більше 3 категорій кешбеку!");
          return c;
        }
        return { ...c, isSelected: !c.isSelected };
      }
      return c;
    }));
  };

  const handleCreateJar = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(newJarTarget);
    if (!newJarName || !target || target <= 0) {
      showToast("Заповніть назву та суму цілі!");
      return;
    }

    const created: Jar = {
      id: 'jar-' + Date.now(),
      name: newJarName,
      targetAmount: target,
      currentAmount: 0,
      category: newJarCategory,
      description: 'Особисті накопичення в Банці',
      color: newJarCategory === 'army' ? 'from-amber-600 to-yellow-500' : 'from-purple-600 to-indigo-600'
    };

    setJars([created, ...jars]);
    setShowCreateJarModal(false);
    setNewJarName('');
    setNewJarTarget('');
    showToast(`Банка «${newJarName}» успішно створена!`);
  };

  const handleExecuteTopUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJarForTopUp) return;
    const sum = parseFloat(topUpAmount);
    if (!sum || sum <= 0) {
      showToast("Вкажіть суму поповнення!");
      return;
    }
    if (sum > cardBalance) {
      showToast("Недостатньо коштів на основній картці!");
      return;
    }

    topUpJar(selectedJarForTopUp.id, sum);
    setSelectedJarForTopUp(null);
    setTopUpAmount('');
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-4">
      {/* Tab Switcher: Jars vs Cashback */}
      <div className="flex bg-[#18181E] p-1.5 rounded-2xl border border-white/5">
        <button
          onClick={() => setSubTab('jars')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            subTab === 'jars' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
          }`}
        >
          <PiggyBank size={16} /> Банки ({jars.length})
        </button>
        <button
          onClick={() => setSubTab('cashback')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            subTab === 'cashback' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Sparkles size={16} /> Кешбек ({cashbackBalance.toFixed(2)} ₴)
        </button>
      </div>

      {/* SUBTAB 1: JARS */}
      {subTab === 'jars' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-white">Мої Банки для накопичення</h2>
              <p className="text-[11px] text-gray-400">Збирайте на мрії або допомагайте армії</p>
            </div>
            <button
              onClick={() => setShowCreateJarModal(true)}
              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shadow"
            >
              <Plus size={16} /> Відкрити Банку
            </button>
          </div>

          <div className="space-y-3">
            {jars.map(jar => {
              const percent = Math.min(100, Math.round((jar.currentAmount / jar.targetAmount) * 100));
              return (
                <div 
                  key={jar.id}
                  className="bg-[#18181E] p-4 rounded-3xl border border-white/5 space-y-3 shadow-lg relative overflow-hidden"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-sm font-bold text-white">{jar.name}</div>
                      <div className="text-[11px] text-gray-400 mt-0.5">{jar.description}</div>
                    </div>
                    <span className="text-xs font-bold font-mono text-purple-300 bg-purple-500/10 px-2.5 py-1 rounded-full border border-purple-500/20">
                      {percent}%
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-black/50 h-3 rounded-full overflow-hidden p-0.5 border border-white/5">
                    <div 
                      className={`bg-gradient-to-r ${jar.color} h-full rounded-full transition-all duration-500`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-xs font-mono">
                    <div>
                      <span className="text-gray-500">Накопичено: </span>
                      <span className="font-bold text-white">{jar.currentAmount.toLocaleString('uk-UA')} ₴</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Ціль: </span>
                      <span className="text-gray-400">{jar.targetAmount.toLocaleString('uk-UA')} ₴</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 flex gap-2 border-t border-white/5">
                    <button
                      onClick={() => setSelectedJarForTopUp(jar)}
                      className="flex-1 py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
                    >
                      <Plus size={14} /> Поповнити
                    </button>
                    <button
                      onClick={() => breakJar(jar.id)}
                      className="py-2 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 rounded-xl text-xs font-bold transition"
                      title="Зняти всі кошти на картку"
                    >
                      Розбити
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 2: CASHBACK */}
      {subTab === 'cashback' && (
        <div className="space-y-4">
          {/* Cashback Card Balance */}
          <div className="bg-gradient-to-br from-purple-900/40 via-indigo-950/40 to-black/60 p-5 rounded-3xl border border-purple-500/30 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-purple-300 font-bold uppercase tracking-wider">Накопичений Кешбек</span>
              <span className="text-[10px] text-gray-400 font-mono">Закон України: -23% (18% ПДФО + 5% ВЗ)</span>
            </div>

            <div className="text-3xl font-extrabold text-white font-mono">
              {cashbackBalance.toFixed(2)} ₴
            </div>

            <button
              onClick={withdrawCashback}
              disabled={cashbackBalance < 100}
              className={`w-full py-3.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 ${
                cashbackBalance >= 100 
                  ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30' 
                  : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
              }`}
            >
              <ArrowDownLeft size={16} /> Вивести на картку (Мін. 100 ₴)
            </button>
          </div>

          {/* Category Selector */}
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs text-gray-400 font-semibold">
              <span>Оберіть 3 категорії на цей місяць</span>
              <span className="text-purple-400">
                Обрано: {cashbackCategories.filter(c => c.isSelected).length} з 3
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {cashbackCategories.map(cat => (
                <div
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                    cat.isSelected 
                      ? 'bg-purple-600/20 border-purple-500/50 text-white' 
                      : 'bg-[#18181E] border-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-white">{cat.name}</div>
                    <div className="text-[10px] text-purple-300 font-mono mt-0.5">Кешбек {cat.percent}%</div>
                  </div>

                  <div className={`w-6 h-6 rounded-full flex items-center justify-center border transition ${
                    cat.isSelected ? 'bg-purple-600 border-purple-400 text-white' : 'border-white/20'
                  }`}>
                    {cat.isSelected && <Check size={14} />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CREATE JAR */}
      {showCreateJarModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-[400px] bg-[#18181E] rounded-3xl border border-white/10 p-5 space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-sm font-bold text-white">Відкрити нову Банку</span>
              <button onClick={() => setShowCreateJarModal(false)} className="p-1 bg-white/5 rounded-full text-gray-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateJar} className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 block mb-1">Назва Банки</label>
                <input 
                  type="text"
                  placeholder="Наприклад: На новий iPhone"
                  value={newJarName}
                  onChange={(e) => setNewJarName(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">Ціль накопичення (₴)</label>
                <input 
                  type="number"
                  placeholder="20000"
                  value={newJarTarget}
                  onChange={(e) => setNewJarTarget(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-2xl p-3 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">Категорія</label>
                <select 
                  value={newJarCategory}
                  onChange={(e) => setNewJarCategory(e.target.value as any)}
                  className="w-full bg-black/50 border border-white/10 rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="army">Донат ЗСУ / Армія</option>
                  <option value="tech">Техніка & Гаджети</option>
                  <option value="travel">Подорож / Відпустка</option>
                  <option value="car">Авто / Пальне</option>
                  <option value="general">Особиста скарбничка</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl text-xs uppercase transition shadow-lg shadow-purple-600/30"
              >
                Створити Банку
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TOP UP JAR */}
      {selectedJarForTopUp && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-[400px] bg-[#18181E] rounded-3xl border border-white/10 p-5 space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-sm font-bold text-white">Поповнити «{selectedJarForTopUp.name}»</span>
              <button onClick={() => setSelectedJarForTopUp(null)} className="p-1 bg-white/5 rounded-full text-gray-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleExecuteTopUp} className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 block mb-1">Сума поповнення з основної картки (₴)</label>
                <input 
                  type="number"
                  placeholder="1000 ₴"
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-2xl p-3 text-sm font-bold font-mono text-white focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div className="flex gap-2">
                {[200, 500, 1000, 5000].map(val => (
                  <button
                    type="button"
                    key={val}
                    onClick={() => setTopUpAmount(val.toString())}
                    className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-xs font-semibold text-gray-300 font-mono"
                  >
                    +{val} ₴
                  </button>
                ))}
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl text-xs uppercase transition shadow-lg shadow-purple-600/30"
              >
                Підтвердити Поповнення
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
