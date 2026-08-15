import React from 'react';
import { X, CreditCard, Shield } from 'lucide-react';
import { CardLimits } from '../types';

interface LimitsModalProps {
  cardLimits: CardLimits;
  setCardLimits: React.Dispatch<React.SetStateAction<CardLimits>>;
  onClose: () => void;
  showToast: (msg: string) => void;
}

export const LimitsModal: React.FC<LimitsModalProps> = ({
  cardLimits,
  setCardLimits,
  onClose,
  showToast
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end justify-center p-0 animate-fadeIn">
      <div className="w-full max-w-[440px] bg-[#18181E] rounded-t-3xl border border-white/10 p-5 space-y-4">
        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <Shield size={16} className="text-purple-400" /> Управління добовими лімітами картки
          </div>
          <button onClick={onClose} className="p-1 bg-white/5 rounded-full text-gray-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <span className="text-gray-300">Інтернет-платежі (на добу)</span>
              <span className="font-bold text-purple-400 font-mono">{cardLimits.internet.toLocaleString()} ₴</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100000" 
              step="1000"
              value={cardLimits.internet}
              onChange={(e) => setCardLimits(prev => ({ ...prev, internet: parseInt(e.target.value) }))}
              className="w-full accent-purple-500 bg-black/50 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <span className="text-gray-300">Зняття готівки в банкоматах</span>
              <span className="font-bold text-purple-400 font-mono">{cardLimits.cashWithdrawal.toLocaleString()} ₴</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="50000" 
              step="1000"
              value={cardLimits.cashWithdrawal}
              onChange={(e) => setCardLimits(prev => ({ ...prev, cashWithdrawal: parseInt(e.target.value) }))}
              className="w-full accent-purple-500 bg-black/50 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <span className="text-gray-300">Безконтактні платежі NFC / POS</span>
              <span className="font-bold text-purple-400 font-mono">{cardLimits.contactless.toLocaleString()} ₴</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="50000" 
              step="1000"
              value={cardLimits.contactless}
              onChange={(e) => setCardLimits(prev => ({ ...prev, contactless: parseInt(e.target.value) }))}
              className="w-full accent-purple-500 bg-black/50 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        <button 
          onClick={() => {
            onClose();
            showToast("Ліміти картки успішно збережено!");
          }}
          className="w-full py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-purple-600/30"
        >
          Зберегти налаштування
        </button>
      </div>
    </div>
  );
};
