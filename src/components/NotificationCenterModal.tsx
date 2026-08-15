import React from 'react';
import { X, Bell, CheckCircle2, ShieldAlert, Sparkles, Trash2 } from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationCenterModalProps {
  notifications: AppNotification[];
  onClose: () => void;
  onClear: () => void;
  onDelete: (id: string) => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({ notifications, onClose, onClear, onDelete }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
      <div className="w-full max-w-[440px] bg-[#18181E] rounded-t-3xl sm:rounded-3xl border border-white/10 p-5 space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <Bell size={16} className="text-purple-400" /> Центр Сповіщень
          </div>
          <button onClick={onClose} className="p-1 bg-white/5 rounded-full text-gray-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-2.5">
          {notifications.length === 0 ? (
            <div className="py-8 text-center text-gray-500 text-xs">
              Нових сповіщень немає
            </div>
          ) : (
            notifications.map(n => (
              <div key={n.id} className="p-3 bg-black/40 rounded-2xl border border-white/5 space-y-1 relative group transition-all hover:bg-black/60">
                <div className="flex justify-between items-center pr-6">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    {n.type === 'success' && <CheckCircle2 size={14} className="text-green-400" />}
                    {n.type === 'cashback' && <Sparkles size={14} className="text-purple-400" />}
                    {n.type === 'security' && <ShieldAlert size={14} className="text-amber-400" />}
                    {n.type === 'info' && <Bell size={14} className="text-blue-400" />}
                    {n.title}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">{n.time}</span>
                </div>
                <p className="text-[11px] text-gray-300 leading-relaxed pr-6">{n.text}</p>
                <button
                  onClick={() => onDelete(n.id)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-colors opacity-0 group-hover:opacity-100 sm:opacity-100"
                  title="Видалити сповіщення"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {notifications.length > 0 && (
          <button 
            onClick={() => {
              onClear();
              onClose();
            }}
            className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl text-xs font-semibold transition"
          >
            Позначити всі як прочитані (Очистити)
          </button>
        )}
      </div>
    </div>
  );
};

