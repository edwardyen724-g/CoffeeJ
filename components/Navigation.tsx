import React from 'react';
import { Home, BookOpen, Coffee } from 'lucide-react';
import { ViewState } from '../types';

interface NavigationProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  const navItems = [
    { view: 'HOME', icon: Home, label: 'Home' },
    { view: 'JOURNAL', icon: BookOpen, label: 'Journal' },
    { view: 'TOOLS', icon: Coffee, label: 'Tools' },
  ];

  return (
    <div className="fixed bottom-6 left-0 right-0 z-50 pointer-events-none px-6 flex justify-center pb-safe">
      <div className="pointer-events-auto shadow-float rounded-[2.5rem] bg-white/85 dark:bg-espresso-900/85 backdrop-blur-xl border border-white/40 dark:border-white/10 p-2 min-w-[280px] max-w-sm w-full">
        <div className="flex justify-between items-center px-6">
            {navItems.map((item) => {
                const isActive = currentView === item.view as ViewState;
                const Icon = item.icon;

                return (
                    <button
                        key={item.label}
                        onClick={() => setView(item.view as ViewState)}
                        className={`group relative flex flex-col items-center justify-center w-14 h-14 rounded-full transition-all duration-300 active:scale-90`}
                    >
                        <div className={`absolute inset-0 rounded-full transition-all duration-300 ${isActive ? 'bg-espresso-900 dark:bg-sand-50 opacity-100' : 'opacity-0 scale-50'}`} />
                        
                        <Icon 
                            size={24} 
                            strokeWidth={2} 
                            className={`relative z-10 transition-colors duration-300 ${isActive ? 'text-white dark:text-espresso-900' : 'text-espresso-300 dark:text-espresso-600 group-hover:text-espresso-500 dark:group-hover:text-sand-300'}`} 
                        />
                    </button>
                );
            })}
        </div>
      </div>
    </div>
  );
};