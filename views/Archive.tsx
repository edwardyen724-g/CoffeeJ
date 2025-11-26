import React from 'react';
import { CoffeeBean } from '../types';
import { Card } from '../components/UIComponents';
import { ChevronLeft, Archive as ArchiveIcon, Search } from 'lucide-react';

interface ArchiveProps {
  archivedBeans: CoffeeBean[];
  onBack: () => void;
  onSelectBean: (bean: CoffeeBean) => void;
}

export const ArchiveView: React.FC<ArchiveProps> = ({ archivedBeans, onBack, onSelectBean }) => {
  return (
    <div className="h-full bg-cream dark:bg-espresso-950 pt-safe flex flex-col p-6 animate-fade-in relative">
      <header className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-sand-100 dark:hover:bg-espresso-800 text-espresso-900 dark:text-sand-100 transition-colors">
            <ChevronLeft size={24} />
        </button>
        <span className="text-xs font-bold tracking-[0.2em] text-espresso-400 dark:text-espresso-500 uppercase">Bean Archive</span>
        <div className="w-10"></div>
      </header>

      <div className="mb-6">
        <h1 className="text-4xl font-serif text-espresso-900 dark:text-sand-50 mb-2">Past Beans</h1>
        <p className="text-espresso-500 dark:text-sand-300 font-medium">A collection of your coffee journey.</p>
      </div>

      {archivedBeans.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 pb-32">
            <ArchiveIcon size={48} strokeWidth={1} className="mb-4 text-espresso-300 dark:text-espresso-600" />
            <p className="text-espresso-400 dark:text-espresso-500">No archived beans yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 pb-32 overflow-y-auto no-scrollbar">
            {archivedBeans.map((bean, idx) => (
                <Card 
                    key={bean.id} 
                    onClick={() => onSelectBean(bean)}
                    className="aspect-[3/4] relative group cursor-pointer animate-scale-in"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                >
                    <div className="absolute inset-0 bg-espresso-900">
                         {bean.imageUrl && <img src={bean.imageUrl} className="w-full h-full object-cover opacity-60 grayscale transition-all duration-500 group-hover:grayscale-0 group-hover:opacity-80 group-hover:scale-105" />}
                    </div>
                    <div className="absolute inset-0 p-4 flex flex-col justify-end">
                        <p className="text-[10px] text-sand-200 uppercase tracking-wider mb-1">{bean.roaster}</p>
                        <h3 className="text-white font-serif text-lg leading-tight">{bean.name}</h3>
                    </div>
                </Card>
            ))}
        </div>
      )}
    </div>
  );
};