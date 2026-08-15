export interface AppNotification {
  id: string;
  title: string;
  time: string;
  text: string;
  type: 'success' | 'cashback' | 'security' | 'info';
}

export interface Project {
  id: string;
  title: string;
  targetBudget: number;
  spentAmount: number;
  category: string;
  color: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  type: 'expense' | 'income';
  location: string;
  details: string;
  projectId?: string;
  recipientIban?: string;
  recipientTaxId?: string;
  isInstallmentEligible?: boolean;
  installmentMonths?: number;
  status?: 'success' | 'pending' | 'failed';
}

export interface Jar {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  category: 'army' | 'tech' | 'travel' | 'car' | 'general';
  description: string;
  color: string;
}

export interface CashbackCategory {
  id: string;
  name: string;
  percent: number;
  isSelected: boolean;
  earnedAmount: number;
  icon: string;
}

export interface CurrencyRate {
  code: string;
  symbol: string;
  buy: number;
  sell: number;
  nbu: number;
  trend: 'up' | 'down' | 'same';
}

export interface UserProfile {
  fullName: string;
  cardName: string;
  phone: string;
  email: string;
  iban: string;
  taxId: string;
  creditLimit: number;
  avatarUrl: string;
  pinCode: string;
  isBiometricsEnabled: boolean;
  isCardFrozen: boolean;
  googlePayAdded: boolean;
  virtualUsdBalance: number;
  virtualEurBalance: number;
  isKycVerified?: boolean;
  kycLevel?: string;
}

export interface CardLimits {
  internet: number;
  cashWithdrawal: number;
  contactless?: number;
  p2p?: number;
}

export interface VirtualCard {
  id: string;
  cardName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  currency: 'UAH' | 'USD' | 'EUR' | 'PLN' | 'GBP';
  balance: number;
  type: 'virtual' | 'internet' | 'travel';
  color: string;
  isFrozen: boolean;
  limits: {
    internet: number;
    cashWithdrawal: number;
    p2p: number;
  };
  createdAt: string;
}

export interface UtilityService {
  id: string;
  name: string;
  provider: string;
  accountNo: string;
  address: string;
  amountDue: number;
  meterRequired: boolean;
  lastMeterValue?: number;
}
