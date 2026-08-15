import React, { useState } from 'react';
import { PlusCircle, ArrowUpRight, ArrowDownLeft, Sparkles, Check, X } from 'lucide-react';
import { Transaction } from '../types';

interface NewTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  setCardBalance: React.Dispatch<React.SetStateAction<number>>;
  showToast: (msg: string) => void;
}

export const NewTransactionModal: React.FC<NewTransactionModalProps> = ({
  isOpen,
  onClose,
  setTransactions,
  setCardBalance,
  showToast
}) => {
  if (!isOpen) return null;

  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Продукти & Супермаркети');
  const [details, setDetails] = useState('');
  const [location, setLocation] = useState('м. Київ, Україна');
  
  // Format current datetime for datetime-local input
  const now = new Date();
  const tzOffset = now.getTimezoneOffset() * 60000;
  const localISOTime = (new Date(Date.now() - tzOffset)).toISOString().slice(0, 16);
  const [dateStr, setDateStr] = useState(localISOTime);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    const val = parseFloat(amount);
    const finalAmount = type === 'expense' ? -Math.abs(val) : Math.abs(val);

    const txDate = dateStr ? new Date(dateStr).toLocaleString('uk-UA') : new Date().toLocaleString('uk-UA');

    const newTx: Transaction = {
      id: 'TX-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      title: title.trim(),
      category: category,
      amount: finalAmount,
      date: txDate,
      type: type,
      location: location.trim() || 'Онлайн-банкінг',
      details: details.trim() || (type === 'expense' ? 'Ручне введення витрати' : 'Ручне зарахування коштів'),
      status: 'success'
    };

    // Update main card balance accordingly
    setCardBalance(prev => prev + finalAmount);
    setTransactions(prev => [newTx, ...prev]);

    showToast(type === 'expense' ? `Витрату ${val.toFixed(2)} ₴ додано!` : `Находження +${val.toFixed(2)} ₴ зараховано!`);
    onClose();
    // Reset
    setTitle('');
    setAmount('');
    setDetails('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-[420px] bg-[#18181E] border border-white/10 rounded-3xl p-5 space-y-4 shadow-2xl">
        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <PlusCircle size={20} className="text-purple-400" />
            <span className="text-sm font-bold text-white">Нова ручна операція</span>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white rounded-full bg-white/5">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {/* TYPE TOGGLE */}
          <div className="grid grid-cols-2 gap-2 bg-black/40 p-1 rounded-2xl border border-white/5">
            <button
              type="button"
              onClick={() => { setType('expense'); setCategory('Продукти & Супермаркети'); }}
              className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition ${
                type === 'expense' 
                  ? 'bg-purple-600 text-white shadow' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <ArrowUpRight size={15} /> Витрата (-)
            </button>
            <button
              type="button"
              onClick={() => { setType('income'); setCategory('Прибуток'); }}
              className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition ${
                type === 'income' 
                  ? 'bg-green-600 text-white shadow' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <ArrowDownLeft size={15} /> Прибуток (+)
            </button>
          </div>

          <div>
            <label className="text-gray-300 font-semibold block mb-1">Назва / Торгова точка</label>
            <input 
              type="text"
              placeholder="Наприклад: Сільпо / Заробітна плата / АЗС OKKO"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-300 font-semibold text-xs block mb-1">Сума (₴)</label>
              <input 
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 font-mono text-base font-bold"
                required
              />
            </div>
            <div>
              <label className="text-gray-300 font-semibold text-xs block mb-1">Дата та час</label>
              <input 
                type="datetime-local"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 font-mono text-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-gray-300 font-semibold block mb-1">Категорія</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
            >
              {type === 'expense' ? (
                <>
                  <option value="Продукти & Супермаркети">Продукти & Супермаркети</option>
                  <option value="Пальне & Авто">Пальне & Авто</option>
                  <option value="Кафе & Ресторани">Кафе & Ресторани</option>
                  <option value="Комунальні платежі">Комунальні платежі</option>
                  <option value="Підтримка ЗСУ">Підтримка ЗСУ</option>
                  <option value="Здоров'я & Аптеки">Здоров'я & Аптеки</option>
                  <option value="Техніка & Шоппінг">Техніка & Шоппінг</option>
                  <option value="Інше">Інше</option>
                </>
              ) : (
                <>
                  <option value="Прибуток">Прибуток / ЗП</option>
                  <option value="Переказ P2P">Переказ P2P</option>
                  <option value="Повернення коштів">Повернення коштів</option>
                  <option value="Кешбек">Кешбек</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="text-gray-300 font-semibold block mb-1">Деталі / Примітка (необов'язково)</label>
            <input 
              type="text"
              placeholder="Наприклад: Оплата за вечерю з друзями"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <button
            type="submit"
            className={`w-full py-3.5 text-white font-bold rounded-2xl transition shadow-lg flex items-center justify-center gap-2 uppercase tracking-wider text-xs ${
              type === 'expense' 
                ? 'bg-purple-600 hover:bg-purple-500 shadow-purple-600/30' 
                : 'bg-green-600 hover:bg-green-500 shadow-green-600/30'
            }`}
          >
            <Check size={16} /> Провести операцію
          </button>
        </form>
      </div>
    </div>
  );
};
