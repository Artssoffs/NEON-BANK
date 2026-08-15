import React, { useState } from 'react';
import { CreditCard, Lock, Unlock, Copy, Check, Shield, Smartphone, ChevronDown, ChevronUp } from 'lucide-react';
import { UserProfile } from '../types';

interface CardViewProps {
  profile: UserProfile;
  cardBalance: number;
  hideBalances: boolean;
  setShowLimitsModal: (val: boolean) => void;
  showToast: (msg: string) => void;
  toggleCardFreeze: () => void;
}

export const CardView: React.FC<CardViewProps> = ({
  profile,
  cardBalance,
  hideBalances,
  setShowLimitsModal,
  showToast,
  toggleCardFreeze
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [copiedIban, setCopiedIban] = useState(false);

  const handleCopyIban = () => {
    navigator.clipboard.writeText(profile.iban);
    setCopiedIban(true);
    showToast("IBAN успішно скопійовано!");
    setTimeout(() => setCopiedIban(false), 2000);
  };

  return (
    <div className={`relative rounded-3xl p-6 bg-gradient-to-br from-[#1E1E28] via-[#14141E] to-[#0D0D14] border border-white/10 shadow-2xl overflow-hidden transition-all duration-300 ${profile.isCardFrozen ? 'opacity-80 grayscale-[30%]' : ''}`}>
      {/* Background visual accents */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-48 h-48 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-48 h-48 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Card Header */}
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-purple-400 tracking-widest uppercase">NE•OBANK PREMIUM</span>
            {profile.isCardFrozen && (
              <span className="text-[10px] bg-red-500/20 text-red-300 border border-red-500/40 px-2 py-0.5 rounded-full font-sans flex items-center gap-1">
                <Lock size={10} /> Заблоковано
              </span>
            )}
          </div>
          <div className="text-[10px] text-gray-500 font-mono tracking-wider mt-0.5">BLACK EDITION • VISA PLATINUM</div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleCardFreeze}
            className={`p-2 rounded-xl text-xs font-semibold transition flex items-center gap-1 ${
              profile.isCardFrozen 
                ? 'bg-red-500/20 text-red-300 border border-red-500/30' 
                : 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/5'
            }`}
            title={profile.isCardFrozen ? "Розблокувати картку" : "Заблокувати картку"}
          >
            {profile.isCardFrozen ? <Unlock size={14} /> : <Lock size={14} />}
          </button>
          <CreditCard className="text-purple-400/80" size={26} />
        </div>
      </div>

      {/* Main Balance */}
      <div className="space-y-1 mb-6 relative z-10">
        <div className="flex justify-between items-center text-xs text-gray-400">
          <span>Доступний баланс</span>
          {profile.creditLimit > 0 && (
            <span className="text-[11px] text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
              Ліміт: {profile.creditLimit.toLocaleString('uk-UA')} ₴
            </span>
          )}
        </div>
        <div className="text-3xl font-extrabold text-white tracking-tight font-sans">
          {hideBalances ? '••••••••' : `${cardBalance.toLocaleString('uk-UA', { minimumFractionDigits: 2 })} ₴`}
        </div>
      </div>

      {/* Card Footer */}
      <div className="flex justify-between items-end relative z-10 pt-3 border-t border-white/10">
        <div>
          <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Власник картки</div>
          <div className="text-xs font-mono font-bold text-gray-200 tracking-wider uppercase mt-0.5">{profile.cardName}</div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowDetails(!showDetails)}
            className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold text-white transition flex items-center gap-1.5 border border-white/10"
          >
            {showDetails ? 'Приховати' : 'Реквізити'}
            {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* Expanded Details Section */}
      {showDetails && (
        <div className="mt-4 pt-4 border-t border-white/10 space-y-3 text-xs font-mono text-gray-300 animate-fadeIn relative z-10">
          <div className="flex justify-between items-center bg-black/40 p-2.5 rounded-xl border border-white/5">
            <span className="text-gray-400">Номер картки:</span>
            <span className="font-bold text-white tracking-widest">5375 4161 8888 9012</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-black/40 p-2.5 rounded-xl border border-white/5 flex justify-between">
              <span className="text-gray-400">Термін:</span>
              <span className="font-bold text-white">08/29</span>
            </div>
            <div className="bg-black/40 p-2.5 rounded-xl border border-white/5 flex justify-between">
              <span className="text-gray-400">CVV2:</span>
              <span className="font-bold text-purple-300">842</span>
            </div>
          </div>

          <div className="bg-black/40 p-2.5 rounded-xl border border-white/5 space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">IBAN (СЕП 24/7):</span>
              <button 
                onClick={handleCopyIban}
                className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-[11px] font-sans"
              >
                {copiedIban ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                {copiedIban ? 'Скопійовано' : 'Копіювати'}
              </button>
            </div>
            <div className="text-[11px] text-purple-200 break-all">{profile.iban}</div>
          </div>

          <div className="flex justify-between items-center bg-black/40 p-2.5 rounded-xl border border-white/5">
            <span className="text-gray-400">ІПН власника:</span>
            <span className="font-bold text-white">{profile.taxId}</span>
          </div>

          <div className="pt-2 flex justify-between items-center gap-2">
            <button 
              onClick={() => setShowLimitsModal(true)}
              className="flex-1 py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 rounded-xl font-sans text-xs font-semibold transition text-center"
            >
              Налаштувати ліміти
            </button>
            <div className="px-3 py-2 bg-green-500/10 text-green-400 border border-green-500/20 rounded-xl font-sans text-[11px] flex items-center gap-1">
              <Smartphone size={13} /> GPay / Apple Pay
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
