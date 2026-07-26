import React from 'react';
import { ActiveTab } from '../types';
import { SunMedium, Calendar, Sparkles, BarChart3, Plus } from 'lucide-react';
import { triggerHaptic } from '../services/storage';

interface BottomNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenNewTaskModal: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  onOpenNewTaskModal,
}) => {
  const tabs = [
    { id: 'today' as ActiveTab, label: 'Today', icon: SunMedium },
    { id: 'calendar' as ActiveTab, label: 'Calendario', icon: Calendar },
    { id: 'motivation' as ActiveTab, label: 'Motivación', icon: Sparkles },
    { id: 'stats' as ActiveTab, label: 'Estadísticas', icon: BarChart3 },
  ];

  const handleTabClick = (tabId: ActiveTab) => {
    triggerHaptic(10);
    onTabChange(tabId);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-slate-200/80 dark:border-slate-800 bottom-nav-safe-padding pl-safe pr-safe">
      <div className="max-w-md mx-auto px-2 h-16 flex items-center justify-between relative">
        {tabs.slice(0, 2).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => handleTabClick(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-200 active:scale-95 ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              <div className={`relative p-1 rounded-full transition-transform ${isActive ? 'scale-110' : ''}`}>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-indigo-600 dark:bg-indigo-400 rounded-full" />
                )}
              </div>
              <span className="text-[11px] mt-0.5 tracking-tight">{tab.label}</span>
            </button>
          );
        })}

        {/* Central Prominent Quick Action Button */}
        <div className="flex-none -mt-6 px-2">
          <button
            id="btn-quick-add-task"
            onClick={() => {
              triggerHaptic([15, 30]);
              onOpenNewTaskModal();
            }}
            className="w-13 h-13 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/35 hover:shadow-indigo-500/50 active:scale-90 transition-all duration-200 border-2 border-white dark:border-slate-900"
            aria-label="Nueva tarea"
          >
            <Plus size={26} strokeWidth={2.5} />
          </button>
        </div>

        {tabs.slice(2, 4).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => handleTabClick(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1 transition-all duration-200 active:scale-95 ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              <div className={`relative p-1 rounded-full transition-transform ${isActive ? 'scale-110' : ''}`}>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-indigo-600 dark:bg-indigo-400 rounded-full" />
                )}
              </div>
              <span className="text-[11px] mt-0.5 tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
