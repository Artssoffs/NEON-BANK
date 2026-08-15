import React from 'react';
import { Home, ArrowLeftRight, ShieldCheck, PiggyBank, MessageSquare, BarChart3, Settings } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  jarsCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab, jarsCount }) => {
  const tabs = [
    { id: 'home', label: 'Головна', icon: Home },
    { id: 'transfers', label: 'Перекази', icon: ArrowLeftRight },
    { id: 'qes', label: 'КЕП Чеки', icon: ShieldCheck },
    { id: 'jars', label: 'Збори', icon: PiggyBank, badge: jarsCount },
    { id: 'analytics', label: 'Аналітика', icon: BarChart3 },
    { id: 'settings', label: 'Профіль', icon: Settings }
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] bg-[#111115]/95 backdrop-blur-xl border-t border-white/10 px-2 py-2 flex justify-around items-center z-40 shadow-2xl">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition relative ${
              isActive 
                ? 'text-purple-400 font-bold bg-purple-500/10 border border-purple-500/20 shadow-sm' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Icon size={19} className={isActive ? 'text-purple-400 scale-110 transition-transform' : ''} />
            <span className="text-[10px] tracking-tight">{tab.label}</span>
            {tab.badge && tab.badge > 0 && !isActive && (
              <span className="absolute top-1 right-3 w-2 h-2 bg-purple-500 rounded-full" />
            )}
          </button>
        );
      })}
    </nav>
  );
};
