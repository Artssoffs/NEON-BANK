import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, Lock, Unlock, Copy, Check, ChevronLeft, ChevronRight, 
  Plus, Trash2, Sliders, Shield, Smartphone, ChevronDown, ChevronUp, AlertTriangle, Sparkles
} from 'lucide-react';
import { UserProfile, VirtualCard, CardLimits } from '../types';

interface CardCarouselProps {
  profile: UserProfile;
  mainCardBalance: number;
  cardLimits: CardLimits;
  setCardLimits: React.Dispatch<React.SetStateAction<CardLimits>>;
  hideBalances: boolean;
  virtualCards: VirtualCard[];
  setVirtualCards: React.Dispatch<React.SetStateAction<VirtualCard[]>>;
  setMainCardBalance: React.Dispatch<React.SetStateAction<number>>;
  showToast: (msg: string) => void;
  toggleCardFreeze: () => void;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
}

export const CardCarousel: React.FC<CardCarouselProps> = ({
  profile,
  mainCardBalance,
  cardLimits,
  setCardLimits,
  hideBalances,
  virtualCards,
  setVirtualCards,
  setMainCardBalance,
  showToast,
  toggleCardFreeze,
  setProfile
}) => {
  const [activeIndex, setActiveIndex] = useState(0); 
  const [direction, setDirection] = useState(1);
  const [showDetails, setShowDetails] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  // Modals
  const [showNewCardModal, setShowNewCardModal] = useState(false);
  const [newCardCurrency, setNewCardCurrency] = useState<'UAH' | 'USD' | 'EUR'>('UAH');
  const [newCardName, setNewCardName] = useState('');
  const [newCardType, setNewCardType] = useState<'virtual' | 'internet' | 'travel'>('virtual');
  const [cardToDelete, setCardToDelete] = useState<VirtualCard | null>(null);
  const [confirmPin, setConfirmPin] = useState('');

  const allCards = [
    {
      id: 'main-card',
      isMain: true,
      cardName: 'Основна Visa Platinum Black',
      cardNumber: '4441 5375 8888 9012',
      expiry: '08/29',
      cvv: '842',
      currency: 'UAH',
      balance: mainCardBalance,
      color: 'from-[#00332a] via-[#050505] to-[#000000]', // Deep premium turquoise obsidian
      isFrozen: profile.isCardFrozen,
      cardHolder: 'ARTEM SOKOLOV',
      limits: cardLimits
    },
    ...virtualCards.map(vc => ({ 
      ...vc, 
      isMain: false,
      cardHolder: 'ARTEM SOKOLOV',
      cardNumber: vc.cardNumber.startsWith('5') ? '4441 ' + vc.cardNumber.slice(5) : vc.cardNumber
    }))
  ];

  const currentCard = allCards[activeIndex] || allCards[0];

  const triggerHaptic = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(50);
  };

  const paginate = (newDirection: number) => {
    triggerHaptic();
    setIsFlipped(false);
    setDirection(newDirection);
    setActiveIndex(prev => {
      let next = prev + newDirection;
      if (next < 0) next = allCards.length - 1;
      if (next >= allCards.length) next = 0;
      return next;
    });
  };

  const handleCopy = (text: string, label: string) => {
    triggerHaptic();
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    showToast(`${label} скопійовано!`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleLimitChange = (limitType: 'internet' | 'cashWithdrawal' | 'p2p', value: number) => {
    if (currentCard.isMain) {
      setCardLimits(prev => ({ ...prev, [limitType]: value }));
      showToast(`Ліміт оновлено: ${value.toLocaleString()} ₴`);
      return;
    }
    setVirtualCards(prev => prev.map(vc => vc.id === currentCard.id ? { ...vc, limits: { ...vc.limits, [limitType]: value } } : vc));
  };

  const handleIssueCard = (e: React.FormEvent) => {
    e.preventDefault();
    const defaultName = newCardName.trim() || `Віртуальна ${newCardCurrency} Digital`;
    const randomCardNum = `4441 ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)}`;
    const randomCvv = Math.floor(100 + Math.random() * 900).toString();
    const colorGradient = newCardCurrency === 'USD' 
      ? 'from-[#002855] via-[#000000] to-[#000000]'
      : newCardCurrency === 'EUR'
      ? 'from-[#3b1c00] via-[#000000] to-[#000000]'
      : 'from-[#4c0045] via-[#000000] to-[#000000]';

    const newVc: VirtualCard = {
      id: 'vc-' + Date.now(),
      cardName: defaultName,
      cardNumber: randomCardNum,
      expiry: '09/30',
      cvv: randomCvv,
      currency: newCardCurrency,
      balance: 0.00,
      type: newCardType,
      color: colorGradient,
      isFrozen: false,
      limits: { internet: 15000, cashWithdrawal: 5000, p2p: 10000 },
      createdAt: new Date().toLocaleDateString('uk-UA')
    };

    setVirtualCards([newVc, ...virtualCards]);
    setShowNewCardModal(false);
    setNewCardName('');
    setActiveIndex(1); 
    showToast(`Картку «${defaultName}» успішно випущено!`);
  };

  const handleDeleteCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardToDelete) return;
    if (confirmPin !== profile.pinCode) {
      showToast("Невірний PIN-код!");
      return;
    }
    if (cardToDelete.balance > 0) {
      let transferValue = cardToDelete.balance;
      if (cardToDelete.currency === 'USD') transferValue *= 41.20;
      if (cardToDelete.currency === 'EUR') transferValue *= 44.80;
      setMainCardBalance(prev => prev + transferValue);
    }
    setVirtualCards(prev => prev.filter(c => c.id !== cardToDelete.id));
    setCardToDelete(null);
    setConfirmPin('');
    setActiveIndex(0);
  };

  const variants = {
    enter: (direction: number) => ({ x: direction > 0 ? '100%' : '-100%', opacity: 0, scale: 0.9 }),
    center: { x: 0, opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 30 } },
    exit: (direction: number) => ({ x: direction < 0 ? '100%' : '-100%', opacity: 0, scale: 0.9, transition: { type: 'spring', stiffness: 300, damping: 30 } })
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center text-xs text-gray-400">
        <span className="font-bold text-white flex items-center gap-1.5">
          <CreditCard size={16} className="text-purple-400" /> Мої Картки
        </span>
        <button
          onClick={() => { triggerHaptic(); setShowNewCardModal(true); }}
          className="text-[11px] font-bold text-purple-300 hover:text-white bg-purple-600/20 px-2.5 py-1 rounded-full flex items-center gap-1 transition"
        >
          <Plus size={12} /> Випустити картку
        </button>
      </div>

      {/* Swipeable Carousel Area */}
      <div className="relative h-[220px] w-full overflow-hidden rounded-[24px]" style={{ perspective: 1200 }}>
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={activeIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={1}
            onDragEnd={(e, { offset, velocity }) => {
              const swipe = offset.x;
              if (swipe < -50) paginate(-1);
              else if (swipe > 50) paginate(1);
            }}
            className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* The 3D Flip Container */}
            <motion.div
              className={`relative w-full h-full rounded-[24px] shadow-2xl ${currentCard.isFrozen ? 'opacity-80 grayscale-[50%]' : ''}`}
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              style={{ transformStyle: "preserve-3d" }}
            >
              
              {/* FRONT FACE */}
              <div 
                className={`absolute inset-0 p-5 md:p-6 w-full h-full border border-yellow-600/30 rounded-[24px] overflow-hidden flex flex-col justify-between bg-gradient-to-br ${currentCard.color}`}
                style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
              >
                {/* Minimalist Mesh Gradients */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-black/40 rounded-full blur-3xl pointer-events-none" />

                <div className="flex justify-between items-start z-10 relative">
                  <div>
                    <div className="text-[12px] font-extrabold text-white uppercase tracking-[0.2em] drop-shadow-md">
                      {currentCard.cardName}
                    </div>
                    <div className="text-[10px] text-yellow-500 font-mono tracking-widest mt-1 uppercase">
                      {currentCard.isMain ? 'VIP EDITION • GOLD' : 'DIGITAL VIRTUAL'}
                    </div>
                  </div>
                  {currentCard.isFrozen && (
                    <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full font-mono flex items-center gap-1 border border-red-500/30">
                      <Lock size={10} /> ЗАБЛОКОВАНО
                    </span>
                  )}
                </div>

                <div className="z-10 relative mt-3">
                  <div className="text-[11px] text-gray-300 uppercase tracking-widest mb-1 font-semibold">Баланс</div>
                  <div className="text-4xl font-light text-white tracking-tight font-sans flex items-baseline gap-1.5 drop-shadow-lg">
                    {hideBalances ? '••••••••' : currentCard.balance.toLocaleString('uk-UA', { minimumFractionDigits: 2 })}
                    <span className="text-2xl text-yellow-500 font-medium">{currentCard.currency === 'UAH' ? '₴' : currentCard.currency === 'USD' ? '$' : '€'}</span>
                  </div>
                </div>

                <div className="flex justify-between items-end z-10 relative mt-4">
                  <div>
                    <div className="text-[15px] font-mono font-bold text-white tracking-[0.25em] mb-1.5 drop-shadow-md">
                      •••• •••• •••• {currentCard.cardNumber.slice(-4)}
                    </div>
                    <div className="text-[11px] font-mono uppercase tracking-[0.15em] text-gray-300">
                      {currentCard.cardHolder}
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); triggerHaptic(); setIsFlipped(true); }}
                    className="p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition border border-white/20 text-white shadow-lg"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>

              {/* BACK FACE */}
              <div 
                className="absolute inset-0 w-full h-full rounded-[24px] border border-yellow-600/30 flex flex-col justify-between overflow-hidden"
                style={{ 
                  backfaceVisibility: "hidden", 
                  WebkitBackfaceVisibility: "hidden", 
                  transform: "rotateY(180deg)",
                  background: 'linear-gradient(135deg, #022c22 0%, #000000 100%)'
                }}
              >
                {/* Magnetic Stripe */}
                <div className="w-full h-12 bg-black mt-6 opacity-90 shadow-inner" />
                
                <div className="px-5 py-4 flex-1 flex flex-col justify-center">
                  <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 mb-4 flex justify-between items-center backdrop-blur-md">
                    <span className="text-[12px] text-yellow-500/80 font-mono font-semibold">PAN</span>
                    <span className="font-mono text-white tracking-widest text-[15px] flex items-center gap-2 font-bold drop-shadow-md">
                      {currentCard.cardNumber}
                      <Copy size={14} className="text-yellow-500 cursor-pointer hover:text-white transition" onClick={() => handleCopy(currentCard.cardNumber, 'PAN')} />
                    </span>
                  </div>
                  
                  <div className="flex gap-3">
                    <div className="flex-1 bg-white/5 p-3.5 rounded-xl border border-white/10 backdrop-blur-md">
                      <div className="text-[10px] text-yellow-500/80 font-mono mb-1 font-semibold">EXP</div>
                      <div className="font-mono text-white text-sm font-bold tracking-widest">{currentCard.expiry}</div>
                    </div>
                    <div className="flex-1 bg-white/5 p-3.5 rounded-xl border border-white/10 backdrop-blur-md relative">
                      <div className="text-[10px] text-yellow-500/80 font-mono mb-1 font-semibold">CVV</div>
                      <div className="font-mono text-white bg-black/50 px-2.5 py-1 rounded inline-block tracking-widest text-sm font-bold border border-white/5">{currentCard.cvv}</div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 flex justify-between items-end">
                  <button
                    onClick={(e) => { e.stopPropagation(); triggerHaptic(); setIsFlipped(false); }}
                    className="p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition border border-white/20 text-white shadow-lg"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setShowDetails(!showDetails); }}
                    className="text-[11px] uppercase font-bold tracking-widest text-yellow-500 hover:text-yellow-400 transition"
                  >
                    Налаштування
                  </button>
                </div>
              </div>

            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Modern Dots Pagination */}
      <div className="flex justify-center items-center gap-2 pt-2">
        {allCards.map((card, idx) => (
          <button
            key={card.id}
            onClick={() => { if(activeIndex !== idx) { paginate(idx > activeIndex ? 1 : -1); setActiveIndex(idx); } }}
            className={`h-1.5 rounded-full transition-all duration-300 ${activeIndex === idx ? 'w-6 bg-purple-500' : 'w-1.5 bg-white/20 hover:bg-white/40'}`}
          />
        ))}
      </div>

      {/* Expanded Limits & Settings */}
      <AnimatePresence>
        {showDetails && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }} 
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 bg-[#121217] p-4 rounded-[20px] border border-white/5 shadow-xl space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-[11px] text-gray-400 uppercase tracking-widest font-semibold">Управління</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      triggerHaptic();
                      if (currentCard.isMain) toggleCardFreeze();
                      else {
                        setVirtualCards(prev => prev.map(v => v.id === currentCard.id ? { ...v, isFrozen: !v.isFrozen } : v));
                        showToast(currentCard.isFrozen ? "Розблоковано" : "Заблоковано");
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition flex items-center gap-1 ${currentCard.isFrozen ? 'bg-red-500/20 text-red-400' : 'bg-white/5 text-gray-300'}`}
                  >
                    {currentCard.isFrozen ? <Unlock size={12} /> : <Lock size={12} />} 
                    {currentCard.isFrozen ? "Розблокувати" : "Заблокувати"}
                  </button>
                  {!currentCard.isMain && (
                    <button onClick={() => { triggerHaptic(); setCardToDelete(virtualCards.find(v => v.id === currentCard.id) || null); }} className="p-1.5 bg-red-500/10 text-red-400 rounded-lg">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {currentCard.isMain && (
                <div className="bg-black/30 p-3 rounded-xl border border-white/5 flex justify-between items-center">
                  <span className="text-[11px] text-gray-400">Реквізити IBAN:</span>
                  <button onClick={() => handleCopy(profile.iban, 'IBAN')} className="text-[11px] font-mono text-purple-400 flex items-center gap-1">
                    {profile.iban.slice(0, 15)}... <Copy size={12} />
                  </button>
                </div>
              )}

              <div className="space-y-3">
                <div className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-2">Ліміти витрат</div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1 font-mono text-gray-300">
                    <span>Інтернет-покупки</span>
                    <span className="text-purple-400">{currentCard.limits.internet.toLocaleString()} {currentCard.currency}</span>
                  </div>
                  <input 
                    type="range" min="0" max="50000" step="1000"
                    value={currentCard.limits.internet}
                    onChange={(e) => handleLimitChange('internet', parseInt(e.target.value))}
                    className="w-full accent-purple-500 h-1 bg-white/10 rounded-full appearance-none outline-none"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1 font-mono text-gray-300">
                    <span>Зняття готівки</span>
                    <span className="text-indigo-400">{currentCard.limits.cashWithdrawal.toLocaleString()} {currentCard.currency}</span>
                  </div>
                  <input 
                    type="range" min="0" max="30000" step="1000"
                    value={currentCard.limits.cashWithdrawal}
                    onChange={(e) => handleLimitChange('cashWithdrawal', parseInt(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-white/10 rounded-full appearance-none outline-none"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Issue New Card */}
      {showNewCardModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] bg-[#121217] border border-white/10 rounded-[24px] p-6 space-y-5 shadow-2xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CreditCard size={18} className="text-purple-400" /> Випуск нової картки
            </h3>
            <form onSubmit={handleIssueCard} className="space-y-4 text-xs">
              <div>
                <label className="text-gray-400 block mb-2 font-mono text-[10px] uppercase">Валюта</label>
                <div className="flex gap-2">
                  {['UAH', 'USD', 'EUR'].map(c => (
                    <button key={c} type="button" onClick={() => setNewCardCurrency(c as any)}
                      className={`flex-1 py-2 rounded-xl border transition ${newCardCurrency === c ? 'bg-purple-600 border-purple-500 text-white' : 'bg-black/30 border-white/5 text-gray-400'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-gray-400 block mb-2 font-mono text-[10px] uppercase">Назва (необов'язково)</label>
                <input type="text" value={newCardName} onChange={e => setNewCardName(e.target.value)} placeholder="Для підписок"
                  className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-white focus:border-purple-500 outline-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNewCardModal(false)} className="flex-1 py-3 text-gray-400 hover:text-white bg-white/5 rounded-xl font-bold">Скасувати</button>
                <button type="submit" className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-bold shadow-lg shadow-purple-600/30">Випустити</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Card */}
      {cardToDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] bg-[#121217] border border-red-500/30 rounded-[24px] p-6 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-red-400 flex items-center gap-2">
              <AlertTriangle size={18} /> Закриття картки
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              Видалити <b>{cardToDelete.cardName}</b>? 
              {cardToDelete.balance > 0 && <span className="text-emerald-400 block mt-1">Залишок {cardToDelete.balance} {cardToDelete.currency} буде зараховано на основну картку.</span>}
            </p>
            <div>
              <input type="password" maxLength={4} value={confirmPin} onChange={e => setConfirmPin(e.target.value)} placeholder="PIN-код"
                className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-center text-white font-mono text-lg tracking-widest outline-none focus:border-red-500" />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setCardToDelete(null)} className="flex-1 py-3 bg-white/5 text-gray-300 rounded-xl text-xs font-bold">Скасувати</button>
              <button type="button" onClick={handleDeleteCardSubmit} className="flex-1 py-3 bg-red-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-red-600/30">Закрити</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

