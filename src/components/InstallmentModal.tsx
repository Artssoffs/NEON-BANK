import React, { useState } from 'react';
import { X, Calendar, Sparkles, Check } from 'lucide-react';
import { Transaction } from '../types';

interface InstallmentModalProps {
  tx: Transaction | null;
  onClose: () => void;
  confirmInstallment: (txId: string, months: number) => void;
}

export const InstallmentModal: React.FC<InstallmentModalProps> = ({
  tx,
  onClose,
  confirmInstallment
}) => {
  if (!tx) return null;

  const [selectedMonths, setSelectedMonths] = useState(3);
  const totalAmount = Math.abs(tx.amount);
  const monthlyPayment = (totalAmount / selectedMonths).toFixed(2);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-[400px] bg-[#18181E] rounded-3xl border border-white/10 p-5 space-y-4">
        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <Sparkles size={16} className="text-purple-400" /> Покупка частинами (0% комісії)
          </div>
          <button onClick={onClose} className="p-1 bg-white/5 rounded-full text-gray-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="text-center space-y-1">
          <div className="text-xs text-gray-400">Переведення у розстрочку:</div>
          <div className="text-sm font-bold text-white">{tx.title}</div>
          <div className="text-xl font-extrabold text-purple-300 font-mono">{totalAmount.toFixed(2)} ₴</div>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-gray-400 font-medium block">Оберіть строк розстрочки:</label>
          <div className="grid grid-cols-3 gap-2">
            {[3, 6, 12].map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMonths(m)}
                className={`p-3 rounded-2xl border text-center transition ${
                  selectedMonths === m 
                    ? 'bg-purple-600 border-purple-400 text-white font-bold shadow-lg' 
                    : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                <div className="text-sm">{m} міс</div>
                <div className="text-[10px] opacity-80">0% річних</div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-purple-950/30 p-3.5 rounded-2xl border border-purple-500/30 flex justify-between items-center text-xs">
          <span className="text-gray-300">Щомісячний платіж:</span>
          <span className="text-lg font-extrabold text-green-400 font-mono">{monthlyPayment} ₴/міс</span>
        </div>

        <button 
          onClick={() => confirmInstallment(tx.id, selectedMonths)}
          className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2"
        >
          <Check size={16} /> Оформити розстрочку
        </button>
      </div>
    </div>
  );
};
