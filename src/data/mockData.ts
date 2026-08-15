import { Transaction, Jar, CashbackCategory, CurrencyRate, UtilityService, VirtualCard } from '../types';

export const INITIAL_VIRTUAL_CARDS: VirtualCard[] = [
  {
    id: 'vc-1',
    cardName: 'Віртуальна USD Digital',
    cardNumber: '4441 5375 8990 4102',
    expiry: '08/29',
    cvv: '492',
    currency: 'USD',
    balance: 1250.00,
    type: 'virtual',
    color: 'from-blue-600 via-indigo-600 to-slate-900',
    isFrozen: false,
    limits: {
      internet: 1500,
      cashWithdrawal: 500,
      p2p: 2000
    },
    createdAt: '01.06.2026'
  },
  {
    id: 'vc-2',
    cardName: 'Євро Картка Travel',
    cardNumber: '4441 9081 2234 8819',
    expiry: '11/29',
    cvv: '715',
    currency: 'EUR',
    balance: 840.00,
    type: 'travel',
    color: 'from-emerald-600 via-teal-700 to-slate-900',
    isFrozen: false,
    limits: {
      internet: 2000,
      cashWithdrawal: 1000,
      p2p: 3000
    },
    createdAt: '15.06.2026'
  },
  {
    id: 'vc-3',
    cardName: 'Інтернет Шопінг UAH',
    cardNumber: '4441 8812 3340 9102',
    expiry: '05/30',
    cvv: '308',
    currency: 'UAH',
    balance: 5000.00,
    type: 'internet',
    color: 'from-purple-600 via-pink-600 to-slate-900',
    isFrozen: false,
    limits: {
      internet: 10000,
      cashWithdrawal: 0,
      p2p: 2000
    },
    createdAt: '10.07.2026'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_JARS: Jar[] = [
  {
    id: 'jar-1',
    name: 'На FPV-дрони для ЗСУ',
    targetAmount: 50000,
    currentAmount: 34200,
    category: 'army',
    description: 'Збір на комплект FPV дронів з тепловізорами для розвідки.',
    color: 'from-amber-600 to-yellow-500'
  },
  {
    id: 'jar-2',
    name: 'Новий MacBook Pro M3',
    targetAmount: 85000,
    currentAmount: 42500,
    category: 'tech',
    description: 'Накопичення на робочий ноутбук для розробки.',
    color: 'from-purple-600 to-indigo-600'
  },
  {
    id: 'jar-3',
    name: 'Автономне живлення (EcoFlow)',
    targetAmount: 35000,
    currentAmount: 28000,
    category: 'general',
    description: 'Зарядна станція для дому на випадок відключень.',
    color: 'from-emerald-600 to-teal-500'
  }
];

export const INITIAL_CASHBACK: CashbackCategory[] = [
  { id: 'cb-1', name: 'Продукти & Супермаркети', percent: 2.0, isSelected: true, earnedAmount: 184.20, icon: 'ShoppingBag' },
  { id: 'cb-2', name: 'Кафе & Ресторани', percent: 3.5, isSelected: true, earnedAmount: 95.00, icon: 'Utensils' },
  { id: 'cb-3', name: 'Пальне & Заправки', percent: 3.0, isSelected: false, earnedAmount: 0.00, icon: 'Fuel' },
  { id: 'cb-4', name: 'Аптеки & Здоров\'я', percent: 5.0, isSelected: true, earnedAmount: 62.50, icon: 'HeartPulse' },
  { id: 'cb-5', name: 'Книги & Освіта', percent: 10.0, isSelected: false, earnedAmount: 0.00, icon: 'BookOpen' },
  { id: 'cb-6', name: 'Таксі & Транспорт', percent: 4.0, isSelected: false, earnedAmount: 0.00, icon: 'Car' }
];

export const CURRENCY_RATES: Record<string, CurrencyRate> = {
  USD: { code: 'USD', symbol: '$', buy: 41.20, sell: 41.70, nbu: 41.45, trend: 'up' },
  EUR: { code: 'EUR', symbol: '€', buy: 44.80, sell: 45.40, nbu: 45.10, trend: 'down' },
  PLN: { code: 'PLN', symbol: 'zł', buy: 10.30, sell: 10.65, nbu: 10.45, trend: 'same' }
};

export const INITIAL_UTILITY_SERVICES: UtilityService[] = [
  {
    id: 'util-1',
    name: 'Водопостачання та водовідведення',
    provider: 'ПрАТ «АК «Київводоканал»',
    accountNo: '99887712',
    address: 'м. Київ, вул. Хрещатик 12, кв. 45',
    amountDue: 284.50,
    meterRequired: true,
    lastMeterValue: 142
  },
  {
    id: 'util-2',
    name: 'Електроенергія',
    provider: 'ТОВ «Київські енергетичні послуги» (YASNO)',
    accountNo: '77210045',
    address: 'м. Київ, вул. Хрещатик 12, кв. 45',
    amountDue: 612.00,
    meterRequired: true,
    lastMeterValue: 3290
  },
  {
    id: 'util-3',
    name: 'Розподіл газу',
    provider: 'АТ «Київгаз» / Нафтогаз України',
    accountNo: '44550011',
    address: 'м. Київ, вул. Хрещатик 12, кв. 45',
    amountDue: 145.20,
    meterRequired: false
  },
  {
    id: 'util-4',
    name: 'Гігабітний Інтернет',
    provider: 'ТОВ «Ланет Трафік»',
    accountNo: '109923',
    address: 'м. Київ, вул. Хрещатик 12, кв. 45',
    amountDue: 350.00,
    meterRequired: false
  }
];
