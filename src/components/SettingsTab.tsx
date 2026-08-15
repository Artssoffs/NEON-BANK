import React, { useState, useEffect } from 'react';
import { Shield, User as UserIcon, Smartphone, CreditCard, ChevronRight, Lock, KeyRound, 
  Trash2, RefreshCw, Bell, Sparkles, Check, Edit3, DollarSign, Eye, Cloud, CloudUpload, ExternalLink, LogOut, FileJson, Loader2, FolderUp, AlertTriangle, Zap, Bug
} from 'lucide-react';
import { UserProfile, CardLimits, Transaction, Jar, CashbackCategory, VirtualCard } from '../types';
import { initAuth, googleSignIn, googleLogout, getAccessToken } from '../lib/firebase';
import { backupAppDataToDrive, listDriveBackups, deleteDriveFileWithConfirm, DriveFileItem } from '../lib/driveService';
import { openGooglePicker, PickedGoogleDriveFile } from '../lib/pickerService';
import { User as FirebaseUser } from 'firebase/auth';
import { VirtualCardsSection } from './VirtualCardsSection';

interface SettingsTabProps {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  cardBalance: number;
  setCardBalance: React.Dispatch<React.SetStateAction<number>>;
  cardLimits: CardLimits;
  setShowLimitsModal: (val: boolean) => void;
  showToast: (msg: string) => void;
  toggleCardFreeze: () => void;
  resetAllData: () => void;
  clearTransactions: () => void;
  addCustomTransaction: (tx: { title: string; category: string; amount: number; type: 'income' | 'expense'; date?: string }) => void;
  transactions: Transaction[];
  jars: Jar[];
  cashbackCategories: CashbackCategory[];
  virtualCards: VirtualCard[];
  setVirtualCards: React.Dispatch<React.SetStateAction<VirtualCard[]>>;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  profile,
  setProfile,
  cardBalance,
  setCardBalance,
  cardLimits,
  setShowLimitsModal,
  showToast,
  toggleCardFreeze,
  resetAllData,
  clearTransactions,
  addCustomTransaction,
  transactions,
  jars,
  cashbackCategories,
  virtualCards,
  setVirtualCards
}) => {
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showPinChange, setShowPinChange] = useState(false);
  const [newPin, setNewPin] = useState('');

  // Google Drive state
  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [isDriveConnecting, setIsDriveConnecting] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);

  // Initialize Firebase Google Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        loadDriveFiles(token);
      },
      () => {
        setGoogleUser(null);
        setDriveFiles([]);
      }
    );
    return () => unsubscribe();
  }, []);

  const loadDriveFiles = async (token: string) => {
    setIsLoadingFiles(true);
    try {
      const files = await listDriveBackups(token);
      setDriveFiles(files);
    } catch (err: any) {
      console.error("Помилка завантаження файлів з Google Drive:", err);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleGoogleDriveSignIn = async () => {
    setIsDriveConnecting(true);
    try {
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        showToast("Успішно підключено Google Drive!");
        await loadDriveFiles(res.accessToken);
      }
    } catch (err: any) {
      showToast("Помилка авторизації Google: " + (err.message || "Спробуйте ще раз"));
    } finally {
      setIsDriveConnecting(false);
    }
  };

  const handleGoogleDriveSignOut = async () => {
    await googleLogout();
    setGoogleUser(null);
    setDriveFiles([]);
    showToast("Вихід з Google Акаунту виконано");
  };

  const handleBackupToDrive = async () => {
    const token = getAccessToken();
    if (!token) {
      showToast("Спочатку підключіть Google Drive!");
      return;
    }

    setIsBackingUp(true);
    try {
      const result = await backupAppDataToDrive(
        token,
        profile,
        cardBalance,
        transactions,
        jars,
        cashbackCategories
      );
      showToast(`Беклап успішно збережено в Google Drive!`);
      await loadDriveFiles(token);
    } catch (err: any) {
      showToast("Помилка збереження на Google Drive: " + err.message);
    } finally {
      setIsBackingUp(false);
    }
  };

  const [lastPickedFile, setLastPickedFile] = useState<PickedGoogleDriveFile | null>(null);

  const handleOpenGooglePicker = async () => {
    try {
      showToast("Запуск Google Picker...");
      const file = await openGooglePicker({
        title: 'Оберіть файл або чек з вашого Google Drive'
      });
      if (file) {
        setLastPickedFile(file);
        showToast(`Обрано файл з Drive: «${file.name}»`);
      }
    } catch (err: any) {
      console.error('Picker error:', err);
      showToast(err.message || "Помилка відкриття Google Picker");
    }
  };

  const handleDeleteDriveFile = async (fileId: string, fileName: string) => {
    const token = getAccessToken();
    if (!token) return;

    try {
      const deleted = await deleteDriveFileWithConfirm(token, fileId, fileName);
      if (deleted) {
        showToast(`Файл «${fileName}» видалено з Google Drive`);
        await loadDriveFiles(token);
      }
    } catch (err: any) {
      showToast("Помилка видалення: " + err.message);
    }
  };

  // Form states for Admin Panel
  const [customTxTitle, setCustomTxTitle] = useState('');
  const [customTxCategory, setCustomTxCategory] = useState('Прибуток');
  const [customTxAmount, setCustomTxAmount] = useState('');
  const [customTxType, setCustomTxType] = useState<'income' | 'expense'>('income');
  
  const now = new Date();
  const tzOffset = now.getTimezoneOffset() * 60000;
  const localISOTime = (new Date(Date.now() - tzOffset)).toISOString().slice(0, 16);
  const [customTxDate, setCustomTxDate] = useState(localISOTime);

  const handlePinChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 4) {
      showToast("PIN-код повинен містити 4 цифри!");
      return;
    }
    setProfile(prev => ({ ...prev, pinCode: newPin }));
    setShowPinChange(false);
    setNewPin('');
    showToast("PIN-код додатку успішно змінено!");
  };

  const handleAddCustomTx = (e: React.FormEvent) => {
    e.preventDefault();
    const sum = parseFloat(customTxAmount);
    if (!customTxTitle || !sum || sum <= 0) {
      showToast("Вкажіть назву та суму транзакції!");
      return;
    }

    const txDate = customTxDate ? new Date(customTxDate).toLocaleString('uk-UA') : new Date().toLocaleString('uk-UA');

    addCustomTransaction({
      title: customTxTitle,
      category: customTxCategory,
      amount: customTxType === 'income' ? sum : -sum,
      type: customTxType,
      date: txDate
    });

    setCustomTxTitle('');
    setCustomTxAmount('');
    setCustomTxDate(localISOTime);
    showToast(`Тестову транзакцію «${customTxTitle}» додано!`);
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-4">
      <div>
        <h2 className="text-base font-bold text-white">Профіль & Безпека</h2>
        <p className="text-[11px] text-gray-400">Налаштування облікового запису та безпеки банкінгу</p>
      </div>

      {/* Profile Info Box */}
      <div className="bg-[#18181E] p-4.5 rounded-3xl border border-white/5 space-y-3.5">
        <div className="flex items-center gap-3.5 pb-3 border-b border-white/5">
          <img 
            src={profile.avatarUrl} 
            alt="Avatar" 
            className="w-12 h-12 rounded-full object-cover border-2 border-purple-500/50 shadow" 
          />
          <div>
            <div className="text-sm font-bold text-white">{profile.fullName}</div>
            <div className="text-xs text-purple-400 font-mono mt-0.5">{profile.email}</div>
          </div>
        </div>

        <div className="space-y-2 text-xs font-mono">
          <div className="flex justify-between py-1 border-b border-white/5">
            <span className="text-gray-400">Мобільний номер:</span>
            <span className="text-white font-bold">{profile.phone}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-white/5">
            <span className="text-gray-400">ІПН / РНОКПП:</span>
            <span className="text-white font-bold">{profile.taxId}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-white/5">
            <span className="text-gray-400">IBAN рахунку:</span>
            <span className="text-purple-300 font-bold text-[10px]">{profile.iban}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-gray-400">Кредитний ліміт:</span>
            <span className="text-white font-bold">{profile.creditLimit.toLocaleString('uk-UA')} ₴</span>
          </div>
        </div>
      </div>

      {/* VIRTUAL CARDS MANAGEMENT SECTION */}
      <VirtualCardsSection 
        virtualCards={virtualCards}
        setVirtualCards={setVirtualCards}
        showToast={showToast}
        cardBalance={cardBalance}
        setCardBalance={setCardBalance}
      />

      {/* GOOGLE DRIVE INTEGRATION & CLOUD BACKUP */}
      <div className="bg-[#18181E] p-4.5 rounded-3xl border border-white/5 space-y-3.5">
        <div className="flex justify-between items-center pb-2 border-b border-white/5">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Cloud size={18} className="text-blue-400" />
            <span>Синхронізація з Google Drive</span>
          </div>
          {googleUser ? (
            <span className="text-[10px] bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full font-bold">
              Підключено
            </span>
          ) : (
            <span className="text-[10px] bg-gray-500/20 text-gray-400 px-2 py-0.5 rounded-full font-bold">
              Не підключено
            </span>
          )}
        </div>

        {!googleUser ? (
          <div className="space-y-2.5">
            <p className="text-[11px] text-gray-300 leading-relaxed">
              Авторизуйтесь через ваш Google Акаунт, щоб зберігати квитанції, виписки та резервні копії банку в хмарі Google Drive.
            </p>

            <button 
              onClick={handleGoogleDriveSignIn}
              disabled={isDriveConnecting}
              className="w-full py-3 bg-white text-gray-900 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow hover:bg-gray-100 transition disabled:opacity-50"
            >
              {isDriveConnecting ? (
                <Loader2 size={16} className="animate-spin text-purple-600" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              )}
              <span>{isDriveConnecting ? 'Підключення...' : 'Увійти через Google'}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-between items-center bg-black/30 p-2.5 rounded-2xl border border-white/5 text-xs">
              <div className="flex items-center gap-2 overflow-hidden">
                {googleUser.photoURL ? (
                  <img src={googleUser.photoURL} alt="Google Avatar" className="w-7 h-7 rounded-full shrink-0" />
                ) : (
                  <div className="w-7 h-7 bg-purple-600 rounded-full flex items-center justify-center font-bold text-white shrink-0">
                    G
                  </div>
                )}
                <div className="truncate">
                  <div className="font-bold text-white truncate">{googleUser.displayName || 'Google Акаунт'}</div>
                  <div className="text-[10px] text-gray-400 truncate">{googleUser.email}</div>
                </div>
              </div>
              <button 
                onClick={handleGoogleDriveSignOut}
                className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-white/5 rounded-xl transition"
                title="Вийти з Google"
              >
                <LogOut size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button 
                onClick={handleBackupToDrive}
                disabled={isBackingUp}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-blue-600/30 disabled:opacity-50"
              >
                {isBackingUp ? (
                  <Loader2 size={16} className="animate-spin text-white" />
                ) : (
                  <CloudUpload size={16} />
                )}
                <span>{isBackingUp ? 'Збереження...' : 'Зберегти бекап'}</span>
              </button>

              <button 
                onClick={handleOpenGooglePicker}
                className="w-full py-3 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition"
                title="Обрати документ чи файл за допомогою Google Picker"
              >
                <FolderUp size={16} className="text-purple-400" />
                <span>Google Picker</span>
              </button>
            </div>

            {/* Display last picked file via Picker if available */}
            {lastPickedFile && (
              <div className="p-3 bg-purple-950/30 border border-purple-500/30 rounded-2xl space-y-1.5 animate-fadeIn">
                <div className="text-[10px] text-purple-300 font-bold uppercase tracking-wider flex items-center justify-between">
                  <span>Останній файл з Google Picker:</span>
                  <span className="text-[9px] bg-purple-500/20 px-2 py-0.5 rounded-full">Drive File</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="truncate text-xs font-semibold text-white">
                    {lastPickedFile.name}
                  </div>
                  <a
                    href={lastPickedFile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shrink-0 transition"
                  >
                    <span>Відкрити</span>
                    <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            )}

            {/* List of files on Google Drive */}
            <div className="pt-2 border-t border-white/5 space-y-2">
              <div className="text-[11px] font-bold text-gray-400 flex justify-between items-center">
                <span>Файли NEOBANK в Google Drive:</span>
                {isLoadingFiles && <Loader2 size={12} className="animate-spin text-blue-400" />}
              </div>

              {driveFiles.length === 0 ? (
                <div className="text-[11px] text-gray-500 text-center py-2 bg-black/20 rounded-xl border border-white/5">
                  Немає збережених файлів у Google Drive.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {driveFiles.map(file => (
                    <div key={file.id} className="p-2 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2 truncate pr-2">
                        <FileJson size={14} className="text-blue-400 shrink-0" />
                        <span className="truncate text-[11px] text-gray-200">{file.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {file.webViewLink && (
                          <a 
                            href={file.webViewLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="p-1 bg-blue-600/20 text-blue-300 hover:bg-blue-600/40 rounded-lg transition"
                            title="Відкрити на Google Drive"
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}
                        <button 
                          onClick={() => handleDeleteDriveFile(file.id, file.name)}
                          className="p-1 text-gray-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition"
                          title="Видалити з Google Drive"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Security Quick Toggles */}
      <div className="bg-[#18181E] p-4 rounded-3xl border border-white/5 space-y-3">
        <div className="text-xs font-bold text-white uppercase tracking-wider mb-2">Безпека додатку</div>

        {/* Biometrics Toggle */}
        <div className="flex items-center justify-between p-2.5 bg-black/30 rounded-2xl border border-white/5">
          <div className="flex items-center gap-2.5">
            <Smartphone size={18} className="text-purple-400" />
            <div>
              <div className="text-xs font-bold text-white">Вхід за Face ID / Відбитком</div>
              <div className="text-[10px] text-gray-400">Біометрична автентифікація</div>
            </div>
          </div>
          <button 
            onClick={() => {
              setProfile(p => ({ ...p, isBiometricsEnabled: !p.isBiometricsEnabled }));
              showToast(profile.isBiometricsEnabled ? "Біометрію вимкнено" : "Біометрію увімкнено!");
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
              profile.isBiometricsEnabled ? 'bg-purple-600' : 'bg-gray-700'
            }`}
          >
            <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
              profile.isBiometricsEnabled ? 'translate-x-5' : 'translate-x-0'
            }`} />
          </button>
        </div>

        {/* Card Lock Toggle */}
        <div className="flex items-center justify-between p-2.5 bg-black/30 rounded-2xl border border-white/5">
          <div className="flex items-center gap-2.5">
            <Lock size={18} className={profile.isCardFrozen ? 'text-red-400' : 'text-gray-400'} />
            <div>
              <div className="text-xs font-bold text-white">Заблокувати картку (Freeze)</div>
              <div className="text-[10px] text-gray-400">Тимчасова деактивація платежів</div>
            </div>
          </div>
          <button 
            onClick={toggleCardFreeze}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
              profile.isCardFrozen ? 'bg-red-600' : 'bg-gray-700'
            }`}
          >
            <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
              profile.isCardFrozen ? 'translate-x-5' : 'translate-x-0'
            }`} />
          </button>
        </div>

        {/* Change PIN Button */}
        <button 
          onClick={() => setShowPinChange(!showPinChange)}
          className="w-full p-2.5 bg-black/30 hover:bg-black/50 rounded-2xl border border-white/5 flex items-center justify-between text-xs font-semibold text-gray-200 transition"
        >
          <span className="flex items-center gap-2.5">
            <KeyRound size={18} className="text-purple-400" /> Змінити 4-значний PIN-код
          </span>
          <ChevronRight size={16} className={showPinChange ? 'rotate-90 transition' : ''} />
        </button>

        {showPinChange && (
          <form onSubmit={handlePinChangeSubmit} className="pt-2 space-y-2 border-t border-white/5">
            <input 
              type="password"
              maxLength={4}
              placeholder="Новий 4-значний PIN..."
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-xl p-2.5 text-xs text-white text-center tracking-widest font-mono"
            />
            <button 
              type="submit"
              className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold"
            >
              Зберегти PIN
            </button>
          </form>
        )}

        {/* Manage Limits Button */}
        <button 
          onClick={() => setShowLimitsModal(true)}
          className="w-full p-2.5 bg-black/30 hover:bg-black/50 rounded-2xl border border-white/5 flex items-center justify-between text-xs font-semibold text-gray-200 transition"
        >
          <span className="flex items-center gap-2.5">
            <CreditCard size={18} className="text-purple-400" /> Управління добовими лімітами
          </span>
          <span className="text-[11px] text-purple-300 font-mono">{cardLimits.internet.toLocaleString()} ₴</span>
        </button>
      </div>

      {/* DEVELOPER ADMIN PANEL TRIGGER */}
      <button 
        onClick={() => setShowAdminPanel(!showAdminPanel)}
        className="w-full py-3.5 px-4 bg-purple-950/40 border border-purple-500/40 hover:bg-purple-900/40 text-purple-300 rounded-2xl text-xs font-bold flex items-center justify-between transition shadow-md"
      >
        <span className="flex items-center gap-2">
          <Shield size={16} className="text-purple-400" /> Панель розробника (Адмін-режим)
        </span>
        <ChevronRight size={16} className={`transform transition ${showAdminPanel ? 'rotate-90' : ''}`} />
      </button>

      {/* HIDDEN ADMIN CONTROLS */}
      {showAdminPanel && (
        <div className="bg-purple-950/50 p-4.5 rounded-3xl border border-purple-500/40 space-y-4 animate-fadeIn shadow-2xl">
          <div className="flex justify-between items-center text-xs text-purple-300 font-bold uppercase tracking-wider">
            <span>Панель тестування фінтех-параметрів</span>
            <Sparkles size={14} />
          </div>

          {/* Direct Card Balance Editor */}
          <div className="space-y-1">
            <label className="text-[11px] text-gray-300">Встановити баланс гривневої картки (₴)</label>
            <div className="flex gap-2">
              <input 
                type="number"
                value={cardBalance}
                onChange={(e) => setCardBalance(parseFloat(e.target.value) || 0)}
                className="flex-1 bg-black/70 border border-purple-500/40 rounded-xl p-2.5 text-xs text-white font-mono font-bold"
              />
              <button 
                onClick={() => showToast("Баланс картки оновлено!")}
                className="px-4 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl"
              >
                ОК
              </button>
            </div>
          </div>

          {/* Credit Limit Editor */}
          <div className="space-y-1">
            <label className="text-[11px] text-gray-300">Кредитний ліміт картки (₴)</label>
            <div className="flex gap-2">
              <input 
                type="number"
                value={profile.creditLimit}
                onChange={(e) => setProfile(p => ({ ...p, creditLimit: parseFloat(e.target.value) || 0 }))}
                className="flex-1 bg-black/70 border border-purple-500/40 rounded-xl p-2.5 text-xs text-white font-mono font-bold"
              />
              <button 
                onClick={() => showToast("Кредитний ліміт збережено!")}
                className="px-4 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl"
              >
                Зберегти
              </button>
            </div>
          </div>

          {/* Virtual FX Balances */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-gray-300">USD Валюта ($)</label>
              <input 
                type="number"
                value={profile.virtualUsdBalance}
                onChange={(e) => setProfile(p => ({ ...p, virtualUsdBalance: parseFloat(e.target.value) || 0 }))}
                className="w-full mt-1 bg-black/70 border border-purple-500/40 rounded-xl p-2 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] text-gray-300">EUR Валюта (€)</label>
              <input 
                type="number"
                value={profile.virtualEurBalance}
                onChange={(e) => setProfile(p => ({ ...p, virtualEurBalance: parseFloat(e.target.value) || 0 }))}
                className="w-full mt-1 bg-black/70 border border-purple-500/40 rounded-xl p-2 text-xs text-white font-mono"
              />
            </div>
          </div>

          {/* Add Dummy Custom Transaction */}
          <form onSubmit={handleAddCustomTx} className="pt-2 border-t border-purple-500/30 space-y-2">
            <div className="text-[11px] text-purple-300 font-bold">Симуляція надходження / витрати</div>
            <input 
              type="text"
              placeholder="Назва (напр.: Заробітна плата)"
              value={customTxTitle}
              onChange={(e) => setCustomTxTitle(e.target.value)}
              className="w-full bg-black/70 border border-purple-500/30 rounded-xl p-2 text-xs text-white"
            />
            <div className="flex gap-2">
              <input 
                type="number"
                placeholder="Сума ₴"
                value={customTxAmount}
                onChange={(e) => setCustomTxAmount(e.target.value)}
                className="w-full bg-black/70 border border-purple-500/30 rounded-xl p-2 text-xs text-white font-mono"
              />
              <select 
                value={customTxType}
                onChange={(e) => setCustomTxType(e.target.value as any)}
                className="bg-black/70 border border-purple-500/30 rounded-xl p-2 text-xs text-white font-bold"
              >
                <option value="income">+ Прибуток</option>
                <option value="expense">- Витрата</option>
              </select>
            </div>
            <input 
              type="datetime-local"
              value={customTxDate}
              onChange={(e) => setCustomTxDate(e.target.value)}
              className="w-full bg-black/70 border border-purple-500/30 rounded-xl p-2 text-xs text-white font-mono"
            />
            <button 
              type="submit"
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider"
            >
              Додати транзакцію
            </button>
          </form>

          {/* OP IMBA Admin Actions */}
          <div className="pt-3 flex flex-col gap-2 border-t border-purple-500/30">
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1 flex items-center gap-1">
              <Zap size={12} className="text-yellow-500" /> OP Режим (God Mode)
            </div>

            <button 
              onClick={() => {
                setCardBalance(prev => prev + 1000000);
                showToast("1,000,000 ₴ успішно впорснуто на баланс! 💸");
              }}
              className="w-full py-2.5 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition shadow-lg"
            >
              <DollarSign size={16} /> Впорснути 1,000,000 ₴
            </button>

            <button 
              onClick={() => {
                setProfile(p => ({ ...p, isKycVerified: true }));
                showToast("KYC Обхід: Надано найвищий рівень VIP! 🛡️");
              }}
              className="w-full py-2.5 bg-amber-600/20 hover:bg-amber-600/40 border border-amber-500/30 text-amber-400 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition shadow-lg"
            >
              <Shield size={16} /> Обійти KYC / Встановити VIP
            </button>

            <button 
              onClick={() => {
                const html = document.documentElement;
                html.style.filter = 'invert(1) hue-rotate(180deg)';
                setTimeout(() => html.style.filter = '', 1500);
                showToast("Chaos Monkey: Симуляція збою системи! (500 Error)");
              }}
              className="w-full py-2.5 bg-red-600/20 hover:bg-red-600/40 border border-red-500/30 text-red-400 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition shadow-lg"
            >
              <Bug size={16} /> Chaos Monkey (Симуляція Глітчу)
            </button>
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex flex-col gap-2">
            <button 
              onClick={() => {
                showToast("Симуляція Push-сповіщення: Ваша картка активна та захищена!");
              }}
              className="w-full py-2 bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/30 text-purple-200 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
            >
              <Bell size={14} /> Тестове Push-сповіщення
            </button>

            <button 
              onClick={clearTransactions}
              className="w-full py-2 bg-red-600/20 hover:bg-red-600/40 border border-red-500/30 text-red-300 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
            >
              <Trash2 size={14} /> Очистити історію операцій
            </button>

            <button 
              onClick={resetAllData}
              className="w-full py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
            >
              <RefreshCw size={14} /> Скинути всі дані до початкових
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
