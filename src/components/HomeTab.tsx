import React, { useState } from 'react';
import { 
  ArrowUpRight, ArrowDownLeft, RefreshCw, HeartHandshake, Building2, 
  Search, Sparkles, PiggyBank, ChevronRight, Landmark, Plus, Wallet, PlusCircle, ShieldCheck
} from 'lucide-react';
import { UserProfile, Transaction, Jar, CurrencyRate, VirtualCard, Project, CardLimits } from '../types';
import { CardCarousel } from './CardCarousel';
import { OffersSection } from './OffersSection';
import { ProjectsSection } from './ProjectsSection';
import { NewTransactionModal } from './NewTransactionModal';

interface HomeTabProps {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  cardLimits: CardLimits;
  setCardLimits: React.Dispatch<React.SetStateAction<CardLimits>>;
  cardBalance: number;

  setCardBalance: React.Dispatch<React.SetStateAction<number>>;
  hideBalances: boolean;
  virtualCards: VirtualCard[];
  setVirtualCards: React.Dispatch<React.SetStateAction<VirtualCard[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  jars: Jar[];
  currencyRates: Record<string, CurrencyRate>;
  setActiveTab: (tab: string) => void;
  setSelectedTx: (tx: Transaction) => void;
  setShowLimitsModal: (val: boolean) => void;
  setShowQRScanner: (val: boolean) => void;
  showToast: (msg: string) => void;
  toggleCardFreeze: () => void;
  setTransferSubTab: (tab: string) => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  profile,
  setProfile,
  cardLimits,
  setCardLimits,
  cardBalance,
  setCardBalance,
  hideBalances,
  virtualCards,
  setVirtualCards,
  transactions,
  setTransactions,
  projects,
  setProjects,
  jars,
  currencyRates,
  setActiveTab,
  setSelectedTx,
  setShowLimitsModal,
  setShowQRScanner,
  showToast,
  toggleCardFreeze,
  setTransferSubTab
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [convertAmount, setConvertAmount] = useState('100');
  const [convertCurrency, setConvertCurrency] = useState('USD');
  const [showNewTxModal, setShowNewTxModal] = useState(false);

  // Total balance including USD/EUR converted to UAH
  const usdInUah = profile.virtualUsdBalance * currencyRates.USD.sell;
  const eurInUah = profile.virtualEurBalance * currencyRates.EUR.sell;
  const totalCapital = cardBalance + usdInUah + eurInUah;

  // Filter transactions
  const filteredTx = transactions.filter(tx => {
    const matchesSearch = tx.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          tx.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tx.details.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || 
                            (selectedCategory === 'income' && tx.amount > 0) ||
                            (selectedCategory === 'expense' && tx.amount < 0) ||
                            tx.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Total Capital Card */}
      <div className="bg-gradient-to-br from-white/10 via-white/5 to-white/[0.02] p-6 md:p-8 rounded-[2rem] border border-white/10 relative overflow-hidden backdrop-blur-lg shadow-2xl">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Загальний капітал</span>
          <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full font-mono">
            UAH • USD • EUR
          </span>
        </div>
        
        <div className="text-3xl md:text-4xl font-extrabold text-white tracking-tight font-sans">
          {hideBalances ? '••••••••' : `${totalCapital.toLocaleString('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₴`}
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-white/10 text-xs">
          <div className="flex justify-between items-center bg-black/40 p-2.5 rounded-xl border border-white/5">
            <span className="text-gray-400">Валютний USD:</span>
            <span className="font-mono font-bold text-green-400">
              {hideBalances ? '••••' : `$${profile.virtualUsdBalance.toFixed(2)}`}
            </span>
          </div>
          <div className="flex justify-between items-center bg-black/40 p-2.5 rounded-xl border border-white/5">
            <span className="text-gray-400">Валютний EUR:</span>
            <span className="font-mono font-bold text-blue-400">
              {hideBalances ? '••••' : `€${profile.virtualEurBalance.toFixed(2)}`}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Multi-Card Carousel */}
      <CardCarousel 
        profile={profile}
        mainCardBalance={cardBalance}
        cardLimits={cardLimits}
        setCardLimits={setCardLimits}
        hideBalances={hideBalances}
        virtualCards={virtualCards}
        setVirtualCards={setVirtualCards}
        setMainCardBalance={setCardBalance}
        showToast={showToast}
        toggleCardFreeze={toggleCardFreeze}
        setProfile={setProfile}
      />

      {/* Quick Action Horizontal Strip */}
      <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar snap-x">
        <button 
          onClick={() => { setActiveTab('qes'); }}
          className="min-w-[80px] p-4 bg-[#18181E] hover:bg-[#22222A] border border-purple-500/30 rounded-[20px] flex flex-col items-center gap-2 transition text-center group shadow-md snap-start"
        >
          <div className="p-3 bg-purple-600/20 text-purple-400 rounded-2xl group-hover:scale-110 transition-transform">
            <ShieldCheck size={20} />
          </div>
          <span className="text-[11px] font-bold text-purple-300">КЕП Чеки</span>
        </button>

        <button 
          onClick={() => { setActiveTab('transfers'); setTransferSubTab('card'); }}
          className="min-w-[80px] p-4 bg-[#18181E] hover:bg-[#22222A] border border-white/5 rounded-[20px] flex flex-col items-center gap-2 transition text-center group shadow-md snap-start"
        >
          <div className="p-3 bg-purple-600/20 text-purple-400 rounded-2xl group-hover:scale-110 transition-transform">
            <ArrowUpRight size={20} />
          </div>
          <span className="text-[11px] font-semibold text-gray-200">Переказ</span>
        </button>

        <button 
          onClick={() => { setActiveTab('transfers'); setTransferSubTab('iban'); }}
          className="min-w-[80px] p-4 bg-[#18181E] hover:bg-[#22222A] border border-white/5 rounded-[20px] flex flex-col items-center gap-2 transition text-center group shadow-md snap-start"
        >
          <div className="p-3 bg-indigo-600/20 text-indigo-400 rounded-2xl group-hover:scale-110 transition-transform">
            <Landmark size={20} />
          </div>
          <span className="text-[11px] font-semibold text-gray-200">За IBAN</span>
        </button>

        <button 
          onClick={() => { setActiveTab('transfers'); setTransferSubTab('utility'); }}
          className="min-w-[80px] p-4 bg-[#18181E] hover:bg-[#22222A] border border-white/5 rounded-[20px] flex flex-col items-center gap-2 transition text-center group shadow-md snap-start"
        >
          <div className="p-3 bg-blue-600/20 text-blue-400 rounded-2xl group-hover:scale-110 transition-transform">
            <Building2 size={20} />
          </div>
          <span className="text-[11px] font-semibold text-gray-200">Комуналка</span>
        </button>

        <button 
          onClick={() => { setActiveTab('transfers'); setTransferSubTab('army'); }}
          className="min-w-[80px] p-4 bg-[#18181E] hover:bg-[#22222A] border border-white/5 rounded-[20px] flex flex-col items-center gap-2 transition text-center group shadow-md snap-start"
        >
          <div className="p-3 bg-amber-600/20 text-amber-400 rounded-2xl group-hover:scale-110 transition-transform">
            <HeartHandshake size={20} />
          </div>
          <span className="text-[11px] font-semibold text-amber-300">ЗСУ</span>
        </button>
        
        <button 
          onClick={() => { setShowNewTxModal(true); }}
          className="min-w-[80px] p-4 bg-[#18181E] hover:bg-[#22222A] border border-white/5 rounded-[20px] flex flex-col items-center gap-2 transition text-center group shadow-md snap-start"
        >
          <div className="p-3 bg-emerald-600/20 text-emerald-400 rounded-2xl group-hover:scale-110 transition-transform">
            <Plus size={20} />
          </div>
          <span className="text-[11px] font-semibold text-emerald-300">Додати</span>
        </button>
      </div>

      {/* Projects & Scoped Budgets Section */}
      <ProjectsSection 
        projects={projects}
        setProjects={setProjects}
        transactions={transactions}
        setTransactions={setTransactions}
        setCardBalance={setCardBalance}
        showToast={showToast}
        hideBalances={hideBalances}
      />

      {/* Special Offers & Deposit Banner */}
      <OffersSection 
        profile={profile} 
        showToast={showToast} 
        cardBalance={cardBalance} 
        setCardBalance={setCardBalance} 
      />

      {/* Jars Quick Section */}
      <div className="space-y-3">
        <div className="flex justify-between items-center text-xs font-semibold text-gray-400">
          <span className="flex items-center gap-1.5 text-white font-bold">
            <PiggyBank size={16} className="text-purple-400" /> Ваши Банки Накопичень
          </span>
          <button 
            onClick={() => setActiveTab('jars')}
            className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-[11px]"
          >
            Всі банки ({jars.length}) <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {jars.slice(0, 2).map(jar => {
            const percent = Math.min(100, Math.round((jar.currentAmount / jar.targetAmount) * 100));
            return (
              <div 
                key={jar.id}
                onClick={() => setActiveTab('jars')}
                className="p-3.5 bg-[#18181E] hover:bg-[#202028] rounded-2xl border border-white/5 cursor-pointer transition space-y-2 shadow"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-white">{jar.name}</span>
                  <span className="font-mono text-purple-300 font-bold">{percent}%</span>
                </div>
                <div className="w-full bg-black/50 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-gray-400 font-mono">
                  <span>Зібрано: {jar.currentAmount.toLocaleString()} ₴</span>
                  <span>Ціль: {jar.targetAmount.toLocaleString()} ₴</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Currency Exchange & NBU Widget */}
      <div className="bg-[#18181E] p-4 rounded-3xl border border-white/5 space-y-3 shadow-lg">
        <div className="flex justify-between items-center text-xs text-gray-400 font-semibold">
          <span className="flex items-center gap-1.5 text-white font-bold">
            <RefreshCw size={15} className="text-purple-400" /> Курси валют
          </span>
          <span className="text-[10px] text-green-400 font-mono bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">
            Оновлено НБУ 24/7
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(Object.entries(currencyRates) as [string, CurrencyRate][]).map(([curr, rates]) => (
            <div key={curr} className="bg-black/40 p-2.5 rounded-2xl text-center border border-white/5">
              <div className="text-xs font-bold text-gray-200">{curr} ({rates.symbol})</div>
              <div className="text-[11px] text-purple-300 font-mono mt-0.5">
                {rates.buy.toFixed(2)} / {rates.sell.toFixed(2)}
              </div>
              <div className="text-[9px] text-gray-500 font-mono mt-0.5">НБУ: {rates.nbu.toFixed(2)}</div>
            </div>
          ))}
        </div>

        {/* Quick Exchange Calculator */}
        <div className="pt-2 border-t border-white/5 flex items-center gap-2">
          <div className="flex-1 relative">
            <input 
              type="number" 
              value={convertAmount}
              onChange={(e) => setConvertAmount(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
              placeholder="Сума"
            />
          </div>
          <select 
            value={convertCurrency}
            onChange={(e) => setConvertCurrency(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none font-bold"
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="PLN">PLN (zł)</option>
          </select>
          <div className="text-xs font-bold text-green-400 flex-1 text-right font-mono bg-green-500/10 p-2 rounded-xl border border-green-500/20">
            ≈ {((parseFloat(convertAmount) || 0) * currencyRates[convertCurrency].sell).toFixed(2)} ₴
          </div>
        </div>
      </div>

      {/* Transactions History & ZERO-STATE ENGINE */}
      <div className="space-y-4">
        <div className="flex justify-between items-center text-xs text-gray-400 font-semibold mb-2">
          <span className="text-white font-bold text-sm uppercase tracking-wide">Історія операцій</span>
          <button
            onClick={() => setShowNewTxModal(true)}
            className="text-[11px] font-bold text-purple-300 hover:text-white bg-purple-600/20 hover:bg-purple-600/30 px-3 py-1.5 rounded-full border border-purple-500/30 flex items-center gap-1.5 transition"
          >
            <Plus size={14} /> Створити операцію
          </button>
        </div>

        {/* ZERO-STATE WALLET ANIMATION UI WHEN TRANSACTIONS IS EMPTY */}
        {transactions.length === 0 ? (
          <div className="p-10 text-center bg-[#18181E] border border-white/10 rounded-[2rem] space-y-5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="w-24 h-24 mx-auto rounded-full bg-purple-600/10 border border-purple-500/20 flex items-center justify-center relative">
              <div className="absolute inset-0 rounded-full bg-purple-500/10 animate-ping opacity-25 pointer-events-none" />
              <Wallet size={40} className="text-purple-400 animate-bounce" />
            </div>

            <div className="space-y-2 relative z-10">
              <h3 className="text-xl font-extrabold text-white">Історія порожня</h3>
              <p className="text-sm text-gray-400 max-w-xs mx-auto leading-relaxed">
                Тут будуть відображатися ваші транзакції. Створіть першу операцію вручну або налаштуйте новий проект.
              </p>
            </div>

            <button
              onClick={() => setShowNewTxModal(true)}
              className="px-6 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-sm rounded-2xl shadow-xl shadow-purple-600/30 hover:scale-105 transition-all flex items-center gap-2 mx-auto relative z-10"
            >
              <PlusCircle size={18} /> Створити першу операцію
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Search & Category Filter */}
            <div className="space-y-2">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text"
                  placeholder="Пошук за назвою або деталями..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-[#18181E] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 text-[11px]">
                {[
                  { id: 'all', label: 'Всі' },
                  { id: 'expense', label: 'Витрати' },
                  { id: 'income', label: 'Находження' },
                  { id: 'Продукти & Супермаркети', label: 'Продукти' },
                  { id: 'Пальне & Авто', label: 'Пальне' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1 rounded-xl whitespace-nowrap transition ${
                      selectedCategory === cat.id 
                        ? 'bg-purple-600 text-white font-semibold shadow' 
                        : 'bg-[#18181E] text-gray-400 hover:text-white border border-white/5'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* List of transactions */}
            <div className="space-y-2">
              {filteredTx.length === 0 ? (
                <div className="p-6 text-center text-gray-500 bg-[#18181E] rounded-2xl border border-white/5 text-xs">
                  Транзакцій не знайдено за вашим запитом
                </div>
              ) : (
                filteredTx.map((tx) => (
                  <div 
                    key={tx.id}
                    onClick={() => setSelectedTx(tx)}
                    className="p-3.5 bg-[#18181E] hover:bg-[#202028] rounded-2xl border border-white/5 flex items-center justify-between cursor-pointer transition group shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-2xl ${tx.amount > 0 ? 'bg-green-500/10 text-green-400' : 'bg-purple-500/10 text-purple-400'}`}>
                        {tx.amount > 0 ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                          {tx.title}
                        </div>
                        <div className="text-[10px] text-gray-400">{tx.category} • {tx.date.split(',')[1] || tx.date}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-xs font-extrabold font-mono ${tx.amount > 0 ? 'text-green-400' : 'text-white'}`}>
                        {hideBalances ? '••••' : `${tx.amount > 0 ? '+' : ''}${tx.amount.toFixed(2)} ₴`}
                      </div>
                      {tx.isInstallmentEligible && (
                        <span className="text-[9px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1.5 py-0.5 rounded mt-0.5 inline-block">
                          Частинами
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* NEW MANUAL TRANSACTION MODAL */}
      <NewTransactionModal 
        isOpen={showNewTxModal}
        onClose={() => setShowNewTxModal(false)}
        setTransactions={setTransactions}
        setCardBalance={setCardBalance}
        showToast={showToast}
      />
    </div>
  );
};
