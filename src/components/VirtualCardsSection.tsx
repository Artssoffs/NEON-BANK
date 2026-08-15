import React, { useState } from 'react';
import { 
  CreditCard, Plus, Lock, Unlock, Eye, EyeOff, Sliders, Trash2, 
  Copy, Check, Sparkles, X, Shield, Globe, ShoppingBag, ArrowUpRight, ChevronRight, DollarSign, RefreshCw
} from 'lucide-react';
import { VirtualCard } from '../types';

interface VirtualCardsSectionProps {
  virtualCards: VirtualCard[];
  setVirtualCards: React.Dispatch<React.SetStateAction<VirtualCard[]>>;
  showToast: (msg: string) => void;
  cardBalance: number;
  setCardBalance: React.Dispatch<React.SetStateAction<number>>;
}

const COLOR_THEMES = [
  { id: 'purple', name: 'Cyber Purple', gradient: 'from-purple-600 via-indigo-600 to-slate-900', border: 'border-purple-500/30' },
  { id: 'emerald', name: 'Emerald Travel', gradient: 'from-emerald-600 via-teal-700 to-slate-900', border: 'border-emerald-500/30' },
  { id: 'sapphire', name: 'USD Sapphire', gradient: 'from-blue-600 via-cyan-700 to-slate-900', border: 'border-blue-500/30' },
  { id: 'gold', name: 'Gold Luxury', gradient: 'from-amber-600 via-orange-600 to-slate-900', border: 'border-amber-500/30' },
  { id: 'titanium', name: 'Dark Titanium', gradient: 'from-zinc-700 via-neutral-800 to-black', border: 'border-zinc-500/30' }
];

const CURRENCY_SYMBOLS: Record<string, string> = {
  UAH: '₴',
  USD: '$',
  EUR: '€',
  PLN: 'zł',
  GBP: '£'
};

export const VirtualCardsSection: React.FC<VirtualCardsSectionProps> = ({
  virtualCards,
  setVirtualCards,
  showToast,
  cardBalance,
  setCardBalance
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCardForLimits, setSelectedCardForLimits] = useState<VirtualCard | null>(null);
  const [visibleCardDetails, setVisibleCardDetails] = useState<Record<string, boolean>>({});
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);

  // New card form state
  const [cardName, setCardName] = useState('');
  const [currency, setCurrency] = useState<'UAH' | 'USD' | 'EUR' | 'PLN' | 'GBP'>('USD');
  const [cardType, setCardType] = useState<'virtual' | 'internet' | 'travel'>('virtual');
  const [selectedGradient, setSelectedGradient] = useState(COLOR_THEMES[0].gradient);
  const [initialBalance, setInitialBalance] = useState<string>('0');
  
  // Custom limits for new card
  const [internetLimit, setInternetLimit] = useState(5000);
  const [cashLimit, setCashLimit] = useState(1000);
  const [p2pLimit, setP2pLimit] = useState(5000);

  // Temporary limits for editing existing card limits
  const [editInternetLimit, setEditInternetLimit] = useState(0);
  const [editCashLimit, setEditCashLimit] = useState(0);
  const [editP2pLimit, setEditP2pLimit] = useState(0);

  // Toggle visible details for a card
  const toggleDetails = (id: string) => {
    setVisibleCardDetails(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Copy card number
  const handleCopyCardNumber = (card: VirtualCard) => {
    navigator.clipboard.writeText(card.cardNumber.replace(/\s+/g, ''));
    setCopiedCardId(card.id);
    showToast(`Номер картки «${card.cardName}» скопійовано!`);
    setTimeout(() => setCopiedCardId(null), 2000);
  };

  // Toggle Freeze Card
  const toggleFreezeCard = (id: string) => {
    setVirtualCards(prev => prev.map(card => {
      if (card.id === id) {
        const nextState = !card.isFrozen;
        showToast(nextState ? `Картку «${card.cardName}» заблоковано!` : `Картку «${card.cardName}» розблоковано!`);
        return { ...card, isFrozen: nextState };
      }
      return card;
    }));
  };

  // Delete Card
  const handleDeleteCard = (card: VirtualCard) => {
    if (window.confirm(`Ви дійсно бажаєте закрити та видалити віртуальну картку «${card.cardName}»?`)) {
      setVirtualCards(prev => prev.filter(c => c.id !== card.id));
      showToast(`Віртуальну картку «${card.cardName}» анульовано.`);
    }
  };

  // Helper to generate a realistic card number
  const generateRandomCardNumber = () => {
    const bin = currency === 'USD' || currency === 'EUR' ? '4441' : '5375';
    const r1 = Math.floor(1000 + Math.random() * 9000);
    const r2 = Math.floor(1000 + Math.random() * 9000);
    const r3 = Math.floor(1000 + Math.random() * 9000);
    return `${bin} ${r1} ${r2} ${r3}`;
  };

  // Create Virtual Card
  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    const name = cardName.trim() || `Віртуальна ${currency}`;
    const startBal = parseFloat(initialBalance) || 0;

    const newCard: VirtualCard = {
      id: 'vc-' + Date.now(),
      cardName: name,
      cardNumber: generateRandomCardNumber(),
      expiry: '08/30',
      cvv: String(Math.floor(100 + Math.random() * 900)),
      currency: currency,
      balance: startBal,
      type: cardType,
      color: selectedGradient,
      isFrozen: false,
      limits: {
        internet: Number(internetLimit),
        cashWithdrawal: Number(cashLimit),
        p2p: Number(p2pLimit)
      },
      createdAt: new Date().toLocaleDateString('uk-UA')
    };

    setVirtualCards(prev => [newCard, ...prev]);
    setShowCreateModal(false);
    
    // Reset form
    setCardName('');
    setCurrency('USD');
    setCardType('virtual');
    setInitialBalance('0');
    setInternetLimit(5000);
    setCashLimit(1000);
    setP2pLimit(5000);

    showToast(`Віртуальну картку «${name}» (${currency}) успішно випущено!`);
  };

  // Open Edit Limits Modal for specific card
  const handleOpenLimitsModal = (card: VirtualCard) => {
    setSelectedCardForLimits(card);
    setEditInternetLimit(card.limits.internet);
    setEditCashLimit(card.limits.cashWithdrawal);
    setEditP2pLimit(card.limits.p2p);
  };

  // Save Card Limits
  const handleSaveCardLimits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCardForLimits) return;

    setVirtualCards(prev => prev.map(card => {
      if (card.id === selectedCardForLimits.id) {
        return {
          ...card,
          limits: {
            internet: editInternetLimit,
            cashWithdrawal: editCashLimit,
            p2p: editP2pLimit
          }
        };
      }
      return card;
    }));

    showToast(`Ліміти для «${selectedCardForLimits.cardName}» оновлено!`);
    setSelectedCardForLimits(null);
  };

  return (
    <div className="bg-[#18181E] p-4.5 rounded-3xl border border-white/5 space-y-4 shadow-lg">
      <div className="flex justify-between items-center pb-2 border-b border-white/5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <CreditCard size={18} className="text-purple-400" />
            <span>Віртуальні Картки</span>
            <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full font-mono">
              {virtualCards.length}
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">Миттєвий випуск карток у будь-якій валюті з власною системою лімітів</p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-3 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-purple-600/20 transition shrink-0"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Створити картку</span>
          <span className="sm:hidden">Нова</span>
        </button>
      </div>

      {/* List of Virtual Cards */}
      {virtualCards.length === 0 ? (
        <div className="text-center py-6 bg-black/20 rounded-2xl border border-dashed border-white/10 space-y-2">
          <CreditCard size={32} className="mx-auto text-gray-500" />
          <div className="text-xs font-bold text-gray-300">У вас немає додаткових віртуальних карток</div>
          <p className="text-[11px] text-gray-500 max-w-xs mx-auto">
            Створіть віртуальну картку в USD, EUR, PLN чи UAH для безпечних покупок в інтернеті та за кордоном.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl transition"
          >
            Випустити першу картку
          </button>
        </div>
      ) : (
        <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
          {virtualCards.map(card => {
            const isShow = !!visibleCardDetails[card.id];
            const symbol = CURRENCY_SYMBOLS[card.currency] || card.currency;

            return (
              <div 
                key={card.id} 
                className={`relative rounded-2xl p-4 bg-gradient-to-br ${card.color} border border-white/10 shadow-xl overflow-hidden transition-all duration-300 ${card.isFrozen ? 'opacity-75 grayscale-[40%]' : ''}`}
              >
                {/* Background glow */}
                <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />

                <div className="flex justify-between items-start relative z-10 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white tracking-wide">{card.cardName}</span>
                      {card.isFrozen && (
                        <span className="text-[9px] bg-red-500/30 text-red-200 border border-red-500/40 px-1.5 py-0.2 rounded font-sans flex items-center gap-1">
                          <Lock size={8} /> Заблоковано
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-gray-300 font-mono mt-0.5 uppercase flex items-center gap-2">
                      <span>{card.type === 'internet' ? 'Інтернет-шопінг' : card.type === 'travel' ? 'Travel Card' : 'Digital Virtual'}</span>
                      <span>•</span>
                      <span>{card.createdAt}</span>
                    </div>
                  </div>

                  <span className="text-xs font-bold bg-white/15 text-white px-2.5 py-1 rounded-lg border border-white/20 font-mono backdrop-blur-md">
                    {symbol} {card.currency}
                  </span>
                </div>

                {/* Balance & Number */}
                <div className="flex justify-between items-end relative z-10 mb-3">
                  <div>
                    <div className="text-[10px] text-gray-300">Баланс картки</div>
                    <div className="text-2xl font-black text-white font-mono tracking-tight">
                      {card.balance.toLocaleString('uk-UA', { minimumFractionDigits: 2 })} {symbol}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] text-gray-300 font-mono">
                      {isShow ? card.cardNumber : `•••• ${card.cardNumber.slice(-4)}`}
                    </div>
                    {isShow && (
                      <div className="text-[10px] text-gray-200 font-mono mt-0.5">
                        EXP: {card.expiry} • CVV: {card.cvv}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Limits Summary */}
                <div className="bg-black/40 p-2.5 rounded-xl border border-white/10 text-[10px] font-mono grid grid-cols-3 gap-2 relative z-10 text-gray-300 mb-3">
                  <div>
                    <span className="text-gray-400 block text-[9px]">Інтернет/добу:</span>
                    <span className="font-bold text-purple-300">{card.limits.internet.toLocaleString()} {symbol}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[9px]">ATM/добу:</span>
                    <span className="font-bold text-green-300">{card.limits.cashWithdrawal.toLocaleString()} {symbol}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[9px]">P2P/добу:</span>
                    <span className="font-bold text-blue-300">{card.limits.p2p.toLocaleString()} {symbol}</span>
                  </div>
                </div>

                {/* Action Toolbar */}
                <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-white/10 relative z-10 text-xs">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => toggleDetails(card.id)}
                      className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white font-semibold transition flex items-center gap-1 text-[11px]"
                      title="Реквізити"
                    >
                      {isShow ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>{isShow ? 'Сховати' : 'Деталі'}</span>
                    </button>

                    <button
                      onClick={() => handleCopyCardNumber(card)}
                      className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white transition text-[11px]"
                      title="Скопіювати номер"
                    >
                      {copiedCardId === card.id ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenLimitsModal(card)}
                      className="px-2.5 py-1.5 bg-purple-600/40 hover:bg-purple-600/60 border border-purple-400/30 text-purple-200 rounded-lg font-semibold transition flex items-center gap-1 text-[11px]"
                      title="Налаштувати ліміти картки"
                    >
                      <Sliders size={13} />
                      <span>Ліміти</span>
                    </button>

                    <button
                      onClick={() => toggleFreezeCard(card.id)}
                      className={`p-1.5 rounded-lg font-semibold transition text-[11px] ${
                        card.isFrozen ? 'bg-red-500/30 text-red-200 border border-red-500/40' : 'bg-white/10 hover:bg-white/20 text-white'
                      }`}
                      title={card.isFrozen ? 'Розблокувати' : 'Заблокувати'}
                    >
                      {card.isFrozen ? <Unlock size={13} /> : <Lock size={13} />}
                    </button>

                    <button
                      onClick={() => handleDeleteCard(card)}
                      className="p-1.5 bg-red-500/20 hover:bg-red-600/40 text-red-300 rounded-lg transition"
                      title="Анулювати картку"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL: CREATE VIRTUAL CARD */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-[440px] bg-[#18181E] border border-white/10 rounded-3xl p-5 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-purple-400" />
                <span className="text-sm font-bold text-white">Випуск нової віртуальної картки</span>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="p-1 bg-white/5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition">
                <X size={18} />
              </button>
            </div>

            {/* LIVE CARD PREVIEW */}
            <div className={`p-4 rounded-2xl bg-gradient-to-br ${selectedGradient} border border-white/10 shadow-xl space-y-3 relative overflow-hidden`}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-xs font-bold text-white">{cardName.trim() || `Віртуальна ${currency}`}</div>
                  <div className="text-[10px] text-gray-300 uppercase">{cardType} Card</div>
                </div>
                <span className="text-xs font-bold bg-white/20 text-white px-2 py-0.5 rounded font-mono">
                  {CURRENCY_SYMBOLS[currency]} {currency}
                </span>
              </div>

              <div className="text-lg font-black text-white font-mono tracking-wider">
                {currency === 'USD' || currency === 'EUR' ? '4441 •••• •••• ' : '5375 •••• •••• '}{Math.floor(1000 + Math.random() * 9000)}
              </div>

              <div className="flex justify-between items-center text-[10px] font-mono text-gray-200">
                <span>Баланс: {parseFloat(initialBalance || '0').toFixed(2)} {CURRENCY_SYMBOLS[currency]}</span>
                <span>EXP: 08/30 • CVV: ***</span>
              </div>
            </div>

            {/* FORM FIELDS */}
            <form onSubmit={handleCreateCard} className="space-y-3.5 text-xs">
              <div>
                <label className="text-gray-300 font-semibold block mb-1">Назва картки</label>
                <input
                  type="text"
                  placeholder={`Наприклад: Shopping ${currency}, USD Subscriptions`}
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-gray-300 font-semibold block mb-1">Валюта картки</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as any)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 font-bold"
                  >
                    <option value="UAH">₴ Гривня (UAH)</option>
                    <option value="USD">$ Долар США (USD)</option>
                    <option value="EUR">€ Євро (EUR)</option>
                    <option value="PLN">zł Злотий (PLN)</option>
                    <option value="GBP">£ Фунт (GBP)</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-300 font-semibold block mb-1">Тип призначення</label>
                  <select
                    value={cardType}
                    onChange={(e) => setCardType(e.target.value as any)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="virtual">Універсальна</option>
                    <option value="internet">Інтернет-шопінг</option>
                    <option value="travel">Travel Card</option>
                  </select>
                </div>
              </div>

              {/* Gradient Selector */}
              <div>
                <label className="text-gray-300 font-semibold block mb-1">Стиль та дизайн картки</label>
                <div className="grid grid-cols-5 gap-2">
                  {COLOR_THEMES.map(theme => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setSelectedGradient(theme.gradient)}
                      className={`h-8 rounded-xl bg-gradient-to-br ${theme.gradient} border ${
                        selectedGradient === theme.gradient ? 'ring-2 ring-purple-400 border-white' : 'border-white/10'
                      } transition`}
                      title={theme.name}
                    />
                  ))}
                </div>
              </div>

              {/* Initial Balance */}
              <div>
                <label className="text-gray-300 font-semibold block mb-1">Початковий баланс ({CURRENCY_SYMBOLS[currency]})</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* INDIVIDUAL LIMITS SETUP */}
              <div className="bg-black/30 p-3 rounded-2xl border border-white/10 space-y-3">
                <div className="text-xs font-bold text-purple-300 flex items-center justify-between">
                  <span>Встановити добові ліміти для картки</span>
                  <Sliders size={14} />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-gray-400">Інтернет-оплати (на добу)</span>
                    <span className="font-bold text-purple-400 font-mono">{internetLimit} {CURRENCY_SYMBOLS[currency]}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50000"
                    step="500"
                    value={internetLimit}
                    onChange={(e) => setInternetLimit(parseInt(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-gray-400">Зняття готівки ATM (на добу)</span>
                    <span className="font-bold text-green-400 font-mono">{cashLimit} {CURRENCY_SYMBOLS[currency]}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="20000"
                    step="500"
                    value={cashLimit}
                    onChange={(e) => setCashLimit(parseInt(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-gray-400">P2P Перекази (на добу)</span>
                    <span className="font-bold text-blue-400 font-mono">{p2pLimit} {CURRENCY_SYMBOLS[currency]}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50000"
                    step="500"
                    value={p2pLimit}
                    onChange={(e) => setP2pLimit(parseInt(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2"
              >
                <Sparkles size={16} /> Випустити Картку Безкоштовно
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT CARD-SPECIFIC LIMITS */}
      {selectedCardForLimits && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-[400px] bg-[#18181E] border border-white/10 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <div>
                <div className="text-xs font-bold text-white">Індивідуальні ліміти картки</div>
                <div className="text-[10px] text-purple-400 font-mono">{selectedCardForLimits.cardName}</div>
              </div>
              <button onClick={() => setSelectedCardForLimits(null)} className="p-1 bg-white/5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCardLimits} className="space-y-4 text-xs">
              <div className="bg-black/30 p-3 rounded-2xl border border-white/10 space-y-3">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-400">Інтернет-оплати</span>
                    <span className="font-bold text-purple-400 font-mono">
                      {editInternetLimit} {CURRENCY_SYMBOLS[selectedCardForLimits.currency]}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100000"
                    step="1000"
                    value={editInternetLimit}
                    onChange={(e) => setEditInternetLimit(parseInt(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-400">Зняття готівки в ATM</span>
                    <span className="font-bold text-green-400 font-mono">
                      {editCashLimit} {CURRENCY_SYMBOLS[selectedCardForLimits.currency]}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50000"
                    step="1000"
                    value={editCashLimit}
                    onChange={(e) => setEditCashLimit(parseInt(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-400">P2P Перекази</span>
                    <span className="font-bold text-blue-400 font-mono">
                      {editP2pLimit} {CURRENCY_SYMBOLS[selectedCardForLimits.currency]}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100000"
                    step="1000"
                    value={editP2pLimit}
                    onChange={(e) => setEditP2pLimit(parseInt(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl text-xs transition shadow-lg shadow-purple-600/20"
              >
                Зберегти ліміти картки
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
