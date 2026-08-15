import React, { useState } from 'react';
import { Eye, EyeOff, Settings, Camera, ShieldAlert, Bell, Lock, Smartphone, X, Download } from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderProps {
  profile: UserProfile;
  hideBalances: boolean;
  setHideBalances: (val: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  handleAvatarChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  unreadNotifications: number;
  setShowNotificationCenter: (val: boolean) => void;
  onLockApp?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  hideBalances,
  setHideBalances,
  activeTab,
  setActiveTab,
  handleAvatarChange,
  unreadNotifications,
  setShowNotificationCenter,
  onLockApp
}) => {
  const [showIosIconModal, setShowIosIconModal] = useState(false);

  return (
    <>
      <header className="p-4 pt-5 flex items-center justify-between border-b border-white/10 bg-[#111115]/90 backdrop-blur-md sticky top-0 z-30 transition-all">
        <div 
          onClick={() => setShowIosIconModal(true)}
          className="flex items-center gap-2.5 cursor-pointer group"
          title="Натисніть для перегляду преміальної емблеми додатка для iPhone"
        >
          <div className="w-9 h-9 rounded-2xl p-0.5 bg-gradient-to-br from-purple-500 via-indigo-500 to-amber-500 shadow-lg shadow-purple-500/20 group-hover:scale-105 transition-transform overflow-hidden">
            <img 
              src="/src/assets/images/neobank_app_icon_1786596716284.jpg" 
              alt="NEOBANK Emblem" 
              className="w-full h-full object-cover rounded-[14px]"
            />
          </div>
          <div>
            <div className="text-sm font-black text-white tracking-wide flex items-center gap-1 group-hover:text-purple-300 transition">
              NE•OBANK <span className="text-[9px] bg-purple-500/20 text-purple-300 px-1.5 py-0.2 rounded border border-purple-500/30">iOS Emblem</span>
            </div>
            {profile.isCardFrozen ? (
              <div className="text-[9px] text-red-400 font-mono flex items-center gap-0.5 mt-0.5">
                <Lock size={8} /> ЗАБЛОКОВАНО
              </div>
            ) : (
              <div className="text-[9px] text-gray-400 font-medium mt-0.5">
                Вітаємо, {profile.fullName.split(' ')[1] || 'Артем'}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Сповіщення */}
          <button 
            onClick={() => setShowNotificationCenter(true)}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-gray-300 transition relative"
            title="Сповіщення"
          >
            <Bell size={16} />
            {unreadNotifications > 0 && (
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-purple-500 rounded-full ring-2 ring-[#111115] animate-pulse" />
            )}
          </button>

          {/* Перемикач приховування балансу */}
          <button 
            onClick={() => setHideBalances(!hideBalances)} 
            className={`p-2 rounded-full transition ${hideBalances ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40' : 'bg-white/5 hover:bg-white/10 text-gray-300'}`}
            title={hideBalances ? "Показати баланси" : "Приховати баланси (Режим інкогніто)"}
          >
            {hideBalances ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>

          {/* Аватар з налаштуваннями */}
          <div className="relative group cursor-pointer ml-1">
            <img 
              src={profile.avatarUrl} 
              alt="Аватар користувача" 
              className="w-9 h-9 rounded-full object-cover border-2 border-purple-500 hover:border-purple-300 transition shadow-lg shadow-purple-900/30"
              onClick={() => setActiveTab('settings')}
            />
            <label htmlFor="avatar-upload" className="absolute -bottom-1 -right-1 bg-purple-600 hover:bg-purple-500 p-1 rounded-full cursor-pointer transition shadow">
              <Camera size={9} className="text-white" />
            </label>
            <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
        </div>
      </header>

      {/* MODAL: PREMIER IOS APP ICON EMBLEM */}
      {showIosIconModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-[380px] bg-[#16161F] border border-purple-500/30 rounded-3xl p-6 text-center space-y-4 shadow-2xl relative">
            <button 
              onClick={() => setShowIosIconModal(false)} 
              className="absolute top-4 right-4 p-1.5 bg-white/10 hover:bg-white/20 rounded-full text-gray-300 transition"
            >
              <X size={16} />
            </button>

            <div className="flex justify-center pt-2">
              <div className="w-28 h-28 rounded-3xl p-1 bg-gradient-to-br from-purple-500 via-indigo-500 to-amber-500 shadow-2xl shadow-purple-600/40">
                <img 
                  src="/src/assets/images/neobank_app_icon_1786596716284.jpg" 
                  alt="iPhone Desktop Icon" 
                  className="w-full h-full object-cover rounded-[22px]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-white font-sans">
                Преміальна Емблема NE•OBANK iOS
              </h3>
              <p className="text-xs text-purple-300 font-mono">
                3D Obsidian Black & Gold Glass Monogram
              </p>
            </div>

            <div className="bg-black/50 p-3 rounded-2xl border border-white/10 text-[11px] text-gray-300 text-left space-y-1.5 font-sans">
              <div className="flex items-center gap-1.5 text-purple-300 font-bold">
                <Smartphone size={14} /> Встановлення на екрані iPhone:
              </div>
              <p className="text-gray-400">1. Натисніть кнопку <b>«Поділитися»</b> у своєму браузері Safari / Chrome.</p>
              <p className="text-gray-400">2. Оберіть пункт <b>«На початковий екран» (Add to Home Screen)</b>.</p>
              <p className="text-gray-400">3. Насолоджуйтесь миттєвим запуском з преміальною іконкою!</p>
            </div>

            <button
              onClick={() => setShowIosIconModal(false)}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-purple-600/30"
            >
              Зрозуміло
            </button>
          </div>
        </div>
      )}
    </>
  );
};

