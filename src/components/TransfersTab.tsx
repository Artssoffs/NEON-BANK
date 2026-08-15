import React, { useState } from 'react';
import { 
  CreditCard, Smartphone, Landmark, Building2, HeartHandshake, Camera, Check, AlertCircle, Sparkles
} from 'lucide-react';
import { UserProfile, UtilityService } from '../types';

interface TransfersTabProps {
  profile: UserProfile;
  cardBalance: number;
  transferSubTab: string;
  setTransferSubTab: (tab: string) => void;
  setShowQRScanner: (val: boolean) => void;
  executeTransfer: (data: {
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
  }) => void;
  utilityServices: UtilityService[];
  showToast: (msg: string) => void;
}

export const TransfersTab: React.FC<TransfersTabProps> = ({
  profile,
  cardBalance,
  transferSubTab,
  setTransferSubTab,
  setShowQRScanner,
  executeTransfer,
  utilityServices,
  showToast
}) => {
  const [cardNo, setCardNo] = useState('');
  const [phoneNo, setPhoneNo] = useState('+380 ');
  const [ibanNo, setIbanNo] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientTaxId, setRecipientTaxId] = useState('');
  const [selectedUtility, setSelectedUtility] = useState(utilityServices[0].id);
  const [meterReading, setMeterReading] = useState('');
  const [selectedArmyFund, setSelectedArmyFund] = useState('Фонд «Повернись живим» (ЗСУ)');
  const [transferAmount, setTransferAmount] = useState('');
  const [comment, setComment] = useState('');

  const activeUtil = utilityServices.find(u => u.id === selectedUtility) || utilityServices[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sum = parseFloat(transferAmount);
    if (!sum || sum <= 0) {
      showToast("Будь ласка, вкажіть суму платежу!");
      return;
    }
    if (sum > cardBalance) {
      showToast("Недостатньо коштів на картці!");
      return;
    }

    executeTransfer({
      type: transferSubTab,
      recipientCard: cardNo,
      phone: phoneNo,
      iban: ibanNo,
      recipientName,
      recipientTaxId,
      utilityOrg: activeUtil.name,
      meterValue: meterReading,
      fundName: selectedArmyFund,
      amount: sum,
      comment
    });

    // Reset forms
    setTransferAmount('');
    setComment('');
  };

  const handleQuickAmount = (val: number) => {
    setTransferAmount(val.toString());
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-4">
      {/* Header & QR Scanner */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white">Перекази та Платежі</h2>
          <p className="text-[11px] text-gray-400">Миттєво за СЕП 24/7 НБУ без комісії</p>
        </div>
        <button 
          onClick={() => setShowQRScanner(true)}
          className="px-3.5 py-2 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 rounded-xl text-xs text-purple-300 font-semibold flex items-center gap-1.5 transition shadow"
        >
          <Camera size={15} /> Сканер QR
        </button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex gap-1 bg-[#18181E] p-1.5 rounded-2xl border border-white/5 overflow-x-auto no-scrollbar">
        {[
          { id: 'card', label: 'На картку', icon: CreditCard },
          { id: 'mobile', label: 'Мобільний', icon: Smartphone },
          { id: 'iban', label: 'За IBAN', icon: Landmark },
          { id: 'utility', label: 'Комуналка', icon: Building2 },
          { id: 'army', label: 'Донат ЗСУ', icon: HeartHandshake }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = transferSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setTransferSubTab(tab.id)}
              className={`flex-1 min-w-[78px] py-2 px-2 rounded-xl text-xs font-semibold flex flex-col items-center gap-1 transition ${
                isActive 
                  ? 'bg-purple-600 text-white shadow-md' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={16} />
              <span className="text-[10px] tracking-tight whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Transfer Form */}
      <form onSubmit={handleSubmit} className="bg-[#18181E] p-5 rounded-3xl border border-white/5 space-y-4">
        
        {/* CARD TO CARD */}
        {transferSubTab === 'card' && (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-400 font-medium block mb-1">Номер картки отримувача</label>
              <div className="relative">
                <input 
                  type="text"
                  placeholder="5375 •••• •••• 1234"
                  value={cardNo}
                  onChange={(e) => setCardNo(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-2xl p-3.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono tracking-wider"
                  required
                />
                <CreditCard size={18} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              </div>
            </div>
          </div>
        )}

        {/* MOBILE TOP UP */}
        {transferSubTab === 'mobile' && (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-400 font-medium block mb-1">Номер телефону оператора України</label>
              <input 
                type="text"
                placeholder="+380 67 123 45 67"
                value={phoneNo}
                onChange={(e) => setPhoneNo(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-2xl p-3.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                required
              />
            </div>
            <div className="flex gap-2 text-[10px] text-gray-400">
              <span className="bg-black/30 px-2 py-1 rounded border border-white/5">Kyivstar</span>
              <span className="bg-black/30 px-2 py-1 rounded border border-white/5">Vodafone</span>
              <span className="bg-black/30 px-2 py-1 rounded border border-white/5">Lifecell</span>
            </div>
          </div>
        )}

        {/* IBAN TRANSFER */}
        {transferSubTab === 'iban' && (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-400 font-medium block mb-1">IBAN отримувача (29 символів)</label>
              <input 
                type="text"
                placeholder="UA89300001000002600123456789"
                value={ibanNo}
                onChange={(e) => setIbanNo(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-2xl p-3.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono uppercase tracking-wider"
                required
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 font-medium block mb-1">ПІБ або назва компанії отримувача</label>
              <input 
                type="text"
                placeholder="ТОВ «Київські енергетичні послуги» або Іванов І.І."
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-2xl p-3.5 text-xs text-white focus:outline-none focus:border-purple-500"
                required
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 font-medium block mb-1">ІПН (РНОКПП) або ЄДРПОУ отримувача</label>
              <input 
                type="text"
                placeholder="12345678"
                value={recipientTaxId}
                onChange={(e) => setRecipientTaxId(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-2xl p-3.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                required
              />
            </div>
          </div>
        )}

        {/* UTILITY PAYMENT */}
        {transferSubTab === 'utility' && (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-400 font-medium block mb-1">Оберіть послугу або постачальника</label>
              <select 
                value={selectedUtility}
                onChange={(e) => setSelectedUtility(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-2xl p-3.5 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                {utilityServices.map(util => (
                  <option key={util.id} value={util.id}>
                    {util.name} ({util.provider})
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-black/30 p-3 rounded-2xl border border-white/5 space-y-1.5 text-xs font-mono text-gray-300">
              <div className="flex justify-between">
                <span className="text-gray-500">Адреса:</span>
                <span>{activeUtil.address}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Особовий рахунок:</span>
                <span className="text-purple-300 font-bold">{activeUtil.accountNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Нараховано до сплати:</span>
                <span className="text-green-400 font-bold">{activeUtil.amountDue.toFixed(2)} ₴</span>
              </div>
            </div>

            {activeUtil.meterRequired && (
              <div>
                <label className="text-xs text-gray-400 font-medium block mb-1">
                  Внести поточні показники лічильника (попередні: {activeUtil.lastMeterValue})
                </label>
                <input 
                  type="number"
                  placeholder="Введіть нові показники..."
                  value={meterReading}
                  onChange={(e) => setMeterReading(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-2xl p-3.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>
            )}
          </div>
        )}

        {/* DONATE TO ARMY */}
        {transferSubTab === 'army' && (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-amber-300 font-medium block mb-1 flex items-center gap-1">
                Оберіть офіційний напрямок донату <Sparkles size={12} />
              </label>
              <select 
                value={selectedArmyFund}
                onChange={(e) => setSelectedArmyFund(e.target.value)}
                className="w-full bg-amber-950/30 border border-amber-500/30 rounded-2xl p-3.5 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                <option>Фонд «Повернись живим» (ЗСУ)</option>
                <option>Офіційний рахунок НБУ для потреб ЗСУ</option>
                <option>UNITED24 — Оборона та розмінування</option>
                <option>Спецпідрозділ ГУР МО України</option>
                <option>47 Окрема Механізована Бригада «Маґура»</option>
                <option>3 Окрема Штурмова Бригада (3 ОШБр)</option>
              </select>
            </div>
            <p className="text-[11px] text-amber-200/80 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
              Дякуємо за ваш внесок у Перемогу України! Банк автоматично видасть офіційну КЕП-квитанцію для звітності.
            </p>
          </div>
        )}

        {/* AMOUNT & QUICK SUM BUTTONS */}
        <div className="pt-2 border-t border-white/10 space-y-2">
          <label className="text-xs text-gray-400 font-medium block">Сума платежу (₴)</label>
          <input 
            type="number"
            step="0.01"
            placeholder="0.00 ₴"
            value={transferAmount}
            onChange={(e) => setTransferAmount(e.target.value)}
            className="w-full bg-black/50 border border-white/10 rounded-2xl p-3.5 text-lg font-bold text-white focus:outline-none focus:border-purple-500 font-mono"
            required
          />

          <div className="flex gap-2 pt-1">
            {[100, 500, 1000, 2500].map(val => (
              <button
                type="button"
                key={val}
                onClick={() => handleQuickAmount(val)}
                className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-xs font-semibold text-gray-300 font-mono transition"
              >
                +{val} ₴
              </button>
            ))}
          </div>
        </div>

        {/* COMMENT */}
        <div>
          <label className="text-xs text-gray-400 font-medium block mb-1">Призначення платежу / коментар</label>
          <input 
            type="text"
            placeholder="Наприклад: Оплата послуг / Поповнення"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full bg-black/50 border border-white/10 rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* SUBMIT BUTTON */}
        <button 
          type="submit"
          className="w-full py-4 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold rounded-2xl text-xs tracking-wider uppercase transition shadow-xl shadow-purple-600/25 flex items-center justify-center gap-2"
        >
          <Check size={16} /> Підтвердити та Сплати без комісії
        </button>
      </form>
    </div>
  );
};
