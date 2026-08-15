import React, { useState } from 'react';
import { Sparkles, Shield, Lock, Fingerprint } from 'lucide-react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { HomeTab } from './components/HomeTab';
import { TransfersTab } from './components/TransfersTab';
import { JarsAndCashbackTab } from './components/JarsAndCashbackTab';
import { SupportTab } from './components/SupportTab';
import { AnalyticsTab } from './components/AnalyticsTab';
import { SettingsTab } from './components/SettingsTab';
import { QesReceiptsModule } from './components/QesReceiptsModule';
import { TransactionModal } from './components/TransactionModal';
import { LimitsModal } from './components/LimitsModal';
import { InstallmentModal } from './components/InstallmentModal';
import { QRScannerModal } from './components/QRScannerModal';
import { NotificationCenterModal } from './components/NotificationCenterModal';

import { 
  UserProfile, Transaction, Jar, CashbackCategory, CardLimits, UtilityService, VirtualCard, Project, AppNotification 
} from './types';
import { 
  INITIAL_TRANSACTIONS, INITIAL_JARS, INITIAL_CASHBACK, 
  CURRENCY_RATES, INITIAL_UTILITY_SERVICES, INITIAL_VIRTUAL_CARDS 
} from './data/mockData';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'transfers' | 'jars' | 'analytics' | 'settings'
  const [transferSubTab, setTransferSubTab] = useState('card');

  // Privacy & UI Toggles
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [hideBalances, setHideBalances] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [appNotifications, setAppNotifications] = useState<AppNotification[]>([
    {
      id: 'n1',
      title: 'Успішний переказ за IBAN',
      time: 'Сьогодні, 04:01',
      text: 'Сплачено 249.00 ₴ на рахунок водопостачання. Чек КЕП збережено в історії.',
      type: 'success'
    },
    {
      id: 'n2',
      title: 'Нараховано кешбек +184.20 ₴',
      time: 'Сьогодні, 03:57',
      text: 'За покупку в супермаркеті «Сільпо» нараховано 2% кешбеку.',
      type: 'cashback'
    },
    {
      id: 'n3',
      title: 'Безпека додатку',
      time: 'Вчора, 18:22',
      text: 'Виконано вхід з нового пристрою (iPhone 16 Pro, м. Київ).',
      type: 'security'
    }
  ]);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);

  // User Profile
  const [profile, setProfile] = useState<UserProfile>({
    fullName: "Соколов Артем Сергійович",
    cardName: "ARTEM SOKOLOV",
    phone: "+380 66 666 10 25",
    email: "artemsokoloff@ukr.net",
    iban: "UA893000010000026003574503010",
    taxId: "3574503010",
    creditLimit: 50000,
    avatarUrl: "/src/assets/images/user_avatar_photo_1786596729451.jpg",
    pinCode: "1234",
    isBiometricsEnabled: true,
    isCardFrozen: false,
    googlePayAdded: true,
    virtualUsdBalance: 1250.00,
    virtualEurBalance: 840.00
  });

  // Balances & Data
  const [cardBalance, setCardBalance] = useState(65314.00);
  const [cardLimits, setCardLimits] = useState<CardLimits>({
    internet: 20000,
    cashWithdrawal: 10000,
    contactless: 15000
  });

  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [jars, setJars] = useState<Jar[]>(INITIAL_JARS);
  const [cashbackCategories, setCashbackCategories] = useState<CashbackCategory[]>(INITIAL_CASHBACK);
  const [utilityServices, setUtilityServices] = useState<UtilityService[]>(INITIAL_UTILITY_SERVICES);
  const [virtualCards, setVirtualCards] = useState<VirtualCard[]>(INITIAL_VIRTUAL_CARDS);
  const [projects, setProjects] = useState<Project[]>([
    {
      id: 'proj-1',
      title: 'Ремонт у вітальні',
      targetBudget: 120000,
      spentAmount: 0,
      category: 'Ремонт & Дім',
      color: 'from-purple-600 via-indigo-600 to-slate-900',
      createdAt: '01.08.2026'
    },
    {
      id: 'proj-2',
      title: 'Відпустка в Карпатах',
      targetBudget: 35000,
      spentAmount: 0,
      category: 'Відпочинок & Подорожі',
      color: 'from-emerald-600 via-teal-600 to-slate-900',
      createdAt: '05.08.2026'
    }
  ]);

  // Modals
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [showLimitsModal, setShowLimitsModal] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [installmentTx, setInstallmentTx] = useState<Transaction | null>(null);

  // Total cashback sum
  const cashbackBalance = cashbackCategories.reduce((acc, cat) => acc + cat.earnedAmount, 0);

  // Toast helper
  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Avatar Upload
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setProfile(prev => ({ ...prev, avatarUrl: url }));
      showToast("Фото профілю оновлено!");
    }
  };

  // Freeze/Unfreeze Card
  const toggleCardFreeze = () => {
    setProfile(prev => {
      const nextState = !prev.isCardFrozen;
      showToast(nextState ? "Картку заблоковано (Freeze)" : "Картку розблоковано!");
      return { ...prev, isCardFrozen: nextState };
    });
  };

  // Execute Transfers
  const executeTransfer = (data: {
    type: string;
    recipientCard?: string;
    phone?: string;
    iban?: string;
    recipientName?: string;
    recipientTaxId?: string;
    utilityOrg?: string;
    meterValue?: string;
    fundName?: string;
    amount: number;
    comment?: string;
  }) => {
    if (profile.isCardFrozen) {
      showToast("Картка заблокована! Спочатку розблокуйте її в налаштуваннях.");
      return;
    }

    setCardBalance(prev => prev - data.amount);

    let title = 'Переказ коштів';
    let category = 'Перекази';
    let details = data.comment || 'Переказ без комісії';

    if (data.type === 'card') {
      title = `Переказ на картку ${data.recipientCard?.slice(-4) || 'користувача'}`;
      category = 'P2P Переказ';
    } else if (data.type === 'mobile') {
      title = `Поповнення мобільного ${data.phone}`;
      category = 'Мобільний зв\'язок';
    } else if (data.type === 'iban') {
      title = `Переказ IBAN: ${data.recipientName || 'Отримувач'}`;
      category = 'Оплата за реквізитами (СЕП)';
    } else if (data.type === 'utility') {
      title = `Комуналка: ${data.utilityOrg}`;
      category = 'Комунальні платежі';
      if (data.meterValue) {
        details += ` • Внесені показники: ${data.meterValue}`;
      }
    } else if (data.type === 'army') {
      title = `Донат на ЗСУ: ${data.fundName}`;
      category = 'Підтримка ЗСУ';
    }

    const newTx: Transaction = {
      id: 'TX-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      title,
      category,
      amount: -data.amount,
      date: new Date().toLocaleString('uk-UA'),
      type: 'expense',
      location: 'NE•OBANK App',
      details,
      recipientIban: data.iban,
      recipientTaxId: data.recipientTaxId,
      status: 'success'
    };

    setTransactions([newTx, ...transactions]);
    showToast(`Успішно сплачено ${data.amount.toFixed(2)} ₴! Чек збережено.`);
  };

  // Top Up Jar
  const topUpJar = (jarId: string, sum: number) => {
    if (profile.isCardFrozen) {
      showToast("Картка заблокована!");
      return;
    }

    setCardBalance(prev => prev - sum);
    setJars(prev => prev.map(j => j.id === jarId ? { ...j, currentAmount: j.currentAmount + sum } : j));

    const targetJar = jars.find(j => j.id === jarId);
    const newTx: Transaction = {
      id: 'JAR-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      title: `Поповнення Банки «${targetJar?.name}»`,
      category: 'Накопичення',
      amount: -sum,
      date: new Date().toLocaleString('uk-UA'),
      type: 'expense',
      location: 'Скарбничка',
      details: 'Переказ коштів у Банку',
      status: 'success'
    };

    setTransactions([newTx, ...transactions]);
    showToast(`Банку успішно поповнено на ${sum} ₴!`);
  };

  // Break/Close Jar
  const breakJar = (jarId: string) => {
    const targetJar = jars.find(j => j.id === jarId);
    if (!targetJar) return;

    const sum = targetJar.currentAmount;
    if (sum > 0) {
      setCardBalance(prev => prev + sum);

      const newTx: Transaction = {
        id: 'BRK-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
        title: `Закриття Банки «${targetJar.name}»`,
        category: 'Прибуток',
        amount: sum,
        date: new Date().toLocaleString('uk-UA'),
        type: 'income',
        location: 'Скарбничка',
        details: 'Автоматичне перерахування залишку Банки на картку',
        status: 'success'
      };

      setTransactions(prev => [newTx, ...prev]);
      showToast(`Банку «${targetJar.name}» закрито! +${sum.toFixed(2)} ₴ виведено на картку.`);
    } else {
      showToast(`Банку «${targetJar.name}» розформовано.`);
    }

    // Remove jar widget completely from UI
    setJars(prev => prev.filter(j => j.id !== jarId));
  };

  // Withdraw Cashback (with 23% Ukrainian tax deduction)
  const withdrawCashback = () => {
    if (cashbackBalance < 100) {
      showToast("Мінімальна сума виведення кешбеку — 100 ₴");
      return;
    }

    const gross = cashbackBalance;
    const tax = gross * 0.23; // 18% ПДФО + 5% ВЗ
    const net = gross - tax;

    setCardBalance(prev => prev + net);
    setCashbackCategories(prev => prev.map(c => ({ ...c, earnedAmount: 0 })));

    const newTx: Transaction = {
      id: 'CB-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      title: 'Виведення накопиченого кешбеку',
      category: 'Кешбек & Бонуси',
      amount: net,
      date: new Date().toLocaleString('uk-UA'),
      type: 'income',
      location: 'Бонусна система',
      details: `Нараховано: ${gross.toFixed(2)} ₴ (Утримано 23% податку за законом України: -${tax.toFixed(2)} ₴)`,
      status: 'success'
    };

    setTransactions([newTx, ...transactions]);
    showToast(`Виведено ${net.toFixed(2)} ₴ на картку (після утримання податків)!`);
  };

  // Convert to Installments
  const confirmInstallment = (txId: string, months: number) => {
    setTransactions(prev => prev.map(t => t.id === txId ? { ...t, isInstallmentEligible: false, installmentMonths: months } : t));
    setInstallmentTx(null);
    setSelectedTx(null);
    showToast(`Покупку успішно переведено у розстрочку на ${months} місяців під 0%!`);
  };

  // Add Custom Transaction from Admin
  const addCustomTransaction = (data: { title: string; category: string; amount: number; type: 'income' | 'expense'; date?: string }) => {
    setCardBalance(prev => prev + data.amount);

    const newTx: Transaction = {
      id: 'ADM-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      title: data.title,
      category: data.category,
      amount: data.amount,
      date: data.date || new Date().toLocaleString('uk-UA'),
      type: data.type,
      location: 'Панель Адміністратора',
      details: 'Тестова операція розробника',
      status: 'success'
    };

    setTransactions([newTx, ...transactions]);
  };

  // Reset all data
  const resetAllData = () => {
    setCardBalance(65314.00);
    setTransactions(INITIAL_TRANSACTIONS);
    setJars(INITIAL_JARS);
    setCashbackCategories(INITIAL_CASHBACK);
    showToast("Усі дані успішно скинуто до початкових!");
  };

  // Biometric Auth Screen if locked
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0A0A0C] text-white flex items-center justify-center p-4 font-sans selection:bg-purple-600">
        <div className="w-full max-w-[400px] bg-[#111115] border border-white/10 p-8 rounded-3xl text-center space-y-6 shadow-2xl animate-fadeIn">
          <div className="w-20 h-20 bg-purple-600/20 border border-purple-500/40 rounded-full flex items-center justify-center mx-auto text-purple-400 animate-pulse shadow-lg shadow-purple-600/20">
            <Shield size={40} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white">NE•OBANK App</h1>
            <p className="text-xs text-gray-400 mt-1">Вхід захищено біометрією (FaceID / Fingerprint)</p>
          </div>
          <div className="bg-black/40 p-4 rounded-2xl border border-white/5 text-xs text-gray-300 space-y-2">
            <div className="flex items-center justify-center gap-2 font-bold text-white">
              <Fingerprint size={18} className="text-purple-400" />
              <span>{profile.fullName}</span>
            </div>
            <div className="text-[11px] text-gray-500 font-mono">{profile.cardName}</div>
          </div>
          <button 
            onClick={() => {
              setIsAuthenticated(true);
              showToast("Успішний вхід за допомогою біометрії!");
            }}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2"
          >
            <Lock size={16} /> Сканувати FaceID / Сканер
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white font-sans flex justify-center selection:bg-purple-600 selection:text-white">
      {/* Mobile Frame Container (iPhone 11 - 17 Pro Max width) */}
      <div className="w-full max-w-[440px] min-h-screen bg-[#111115] flex flex-col justify-between relative shadow-2xl overflow-x-hidden border-x border-white/5 pb-20">
        
        {/* Toast Notification */}
        {notification && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-2xl border border-purple-400/30 flex items-center gap-2 animate-bounce max-w-[90vw] text-center">
            <Sparkles size={14} className="text-yellow-300 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Top Header Bar */}
        <Header 
          profile={profile}
          hideBalances={hideBalances}
          setHideBalances={setHideBalances}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          handleAvatarChange={handleAvatarChange}
          unreadNotifications={appNotifications.length}
          setShowNotificationCenter={setShowNotificationCenter}
          onLockApp={() => {
            setIsAuthenticated(false);
            showToast("Додаток заблоковано");
          }}
        />

        {/* Main Content Area */}
        <main className="p-4 space-y-6 flex-1">
          {activeTab === 'home' && (
            <HomeTab 
              profile={profile}
              setProfile={setProfile}
              cardLimits={cardLimits}
              setCardLimits={setCardLimits}
              cardBalance={cardBalance}
              setCardBalance={setCardBalance}
              hideBalances={hideBalances}
              virtualCards={virtualCards}
              setVirtualCards={setVirtualCards}
              transactions={transactions}
              setTransactions={setTransactions}
              projects={projects}
              setProjects={setProjects}
              jars={jars}
              currencyRates={CURRENCY_RATES}
              setActiveTab={setActiveTab}
              setSelectedTx={setSelectedTx}
              setShowLimitsModal={setShowLimitsModal}
              setShowQRScanner={setShowQRScanner}
              showToast={showToast}
              toggleCardFreeze={toggleCardFreeze}
              setTransferSubTab={setTransferSubTab}
            />
          )}

          {activeTab === 'transfers' && (
            <TransfersTab 
              profile={profile}
              cardBalance={cardBalance}
              transferSubTab={transferSubTab}
              setTransferSubTab={setTransferSubTab}
              setShowQRScanner={setShowQRScanner}
              executeTransfer={executeTransfer}
              utilityServices={utilityServices}
              showToast={showToast}
            />
          )}

          {activeTab === 'qes' && (
            <QesReceiptsModule showToast={showToast} />
          )}

          {activeTab === 'jars' && (
            <JarsAndCashbackTab 
              jars={jars}
              cashbackCategories={cashbackCategories}
              cardBalance={cardBalance}
              cashbackBalance={cashbackBalance}
              setJars={setJars}
              setCashbackCategories={setCashbackCategories}
              topUpJar={topUpJar}
              breakJar={breakJar}
              withdrawCashback={withdrawCashback}
              showToast={showToast}
            />
          )}

          {activeTab === 'support' && (
            <SupportTab 
              profile={profile}
              showToast={showToast}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab transactions={transactions} />
          )}

          {activeTab === 'settings' && (
            <SettingsTab 
              profile={profile}
              setProfile={setProfile}
              cardBalance={cardBalance}
              setCardBalance={setCardBalance}
              cardLimits={cardLimits}
              setShowLimitsModal={setShowLimitsModal}
              showToast={showToast}
              toggleCardFreeze={toggleCardFreeze}
              resetAllData={resetAllData}
              clearTransactions={() => { setTransactions([]); showToast("Історію операцій очищено!"); }}
              addCustomTransaction={addCustomTransaction}
              transactions={transactions}
              jars={jars}
              cashbackCategories={cashbackCategories}
              virtualCards={virtualCards}
              setVirtualCards={setVirtualCards}
            />
          )}
        </main>

        {/* Bottom Navigation */}
        <BottomNav 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          jarsCount={jars.length}
        />

        {/* MODAL: Transaction Details & Official PDF Receipt */}
        {selectedTx && (
          <TransactionModal 
            tx={selectedTx}
            profile={profile}
            onClose={() => setSelectedTx(null)}
            openInstallmentModal={(tx) => setInstallmentTx(tx)}
            showToast={showToast}
          />
        )}

        {/* MODAL: Card Daily Limits Sliders */}
        {showLimitsModal && (
          <LimitsModal 
            cardLimits={cardLimits}
            setCardLimits={setCardLimits}
            onClose={() => setShowLimitsModal(false)}
            showToast={showToast}
          />
        )}

        {/* MODAL: Installment "Покупка частинами" */}
        {installmentTx && (
          <InstallmentModal 
            tx={installmentTx}
            onClose={() => setInstallmentTx(null)}
            confirmInstallment={confirmInstallment}
          />
        )}

        {/* MODAL: Interactive Camera QR Scanner */}
        {showQRScanner && (
          <QRScannerModal 
            onClose={() => setShowQRScanner(false)}
            onScanResult={(scanned) => {
              setShowQRScanner(false);
              setActiveTab('transfers');
              setTransferSubTab('iban');
              showToast("Дані QR-квитанції успішно зчитано!");
            }}
          />
        )}

        {/* MODAL: Notification Center */}
        {showNotificationCenter && (
          <NotificationCenterModal 
            notifications={appNotifications}
            onClose={() => setShowNotificationCenter(false)}
            onClear={() => setAppNotifications([])}
            onDelete={(id) => setAppNotifications(prev => prev.filter(n => n.id !== id))}
          />
        )}

      </div>
    </div>
  );
}
