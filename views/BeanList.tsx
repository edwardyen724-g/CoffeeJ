import React from 'react';
import { CoffeeBean } from '../types';
import { Card } from '../components/UIComponents';
import { ChevronLeft, Archive as ArchiveIcon } from 'lucide-react';

interface BeanListProps {
  title: string;
  subtitle: string;
  beans: CoffeeBean[];
  onBack: () => void;
  onSelectBean: (bean: CoffeeBean) => void;
  emptyMessage?: string;
}

export const BeanList: React.FC<BeanListProps> = ({ title, subtitle, beans, onBack, onSelectBean, emptyMessage = "No beans found." }) => {
  return (
    <div className="h-full bg-cream dark:bg-espresso-950 pt-safe flex flex-col p-6 animate-fade-in relative">
      <header className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-sand-100 dark:hover:bg-espresso-800 text-espresso-900 dark:text-sand-100 transition-colors">
            <ChevronLeft size={24} />
        </button>
        <span className="text-xs font-bold tracking-[0.2em] text-espresso-400 dark:text-espresso-500 uppercase">CoffeeCraft</span>
        <div className="w-10"></div>
      </header>

      <div className="mb-6">
        <h1 className="text-4xl font-serif text-espresso-900 dark:text-sand-50 mb-2">{title}</h1>
        <p className="text-espresso-500 dark:text-sand-300 font-medium">{subtitle}</p>
      </div>

      {beans.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 pb-32">
            <ArchiveIcon size={48} strokeWidth={1} className="mb-4 text-espresso-300 dark:text-espresso-600" />
            <p className="text-espresso-400 dark:text-espresso-500">{emptyMessage}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 pb-32 overflow-y-auto no-scrollbar">
            {beans.map((bean, idx) => (
                <Card 
                    key={bean.id} 
                    onClick={() => onSelectBean(bean)}
                    className="aspect-[3/4] relative group cursor-pointer animate-scale-in overflow-hidden rounded-[1.5rem]"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                >
                    <div className="absolute inset-0 bg-espresso-900">
                         {bean.imageUrl && <img src={bean.imageUrl} className="w-full h-full object-cover opacity-70 transition-all duration-700 group-hover:scale-110 group-hover:opacity-90" />}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-espresso-900 via-transparent to-transparent opacity-90" />
                    
                    <div className="absolute top-3 left-3">
                         {bean.roastDate && (
                             <span className="text-[9px] font-bold uppercase tracking-widest text-white/80 bg-black/30 backdrop-blur px-2 py-1 rounded-md">
                                 {Math.floor((Date.now() - new Date(bean.roastDate).getTime()) / (1000 * 3600 * 24))}d ago
                             </span>
                         )}
                    </div>

                    <div className="absolute inset-0 p-4 flex flex-col justify-end">
                        <p className="text-[10px] text-sand-200 uppercase tracking-wider mb-1 font-medium">{bean.roaster}</p>
                        <h3 className="text-white font-serif text-lg leading-tight mb-2">{bean.name}</h3>
                         <div className="flex flex-wrap gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
                            {bean.tastingNotes.slice(0, 2).map(note => (
                                <span key={note} className="text-[9px] px-1.5 py-0.5 bg-white/20 text-white rounded">{note}</span>
                            ))}
                        </div>
                    </div>
                </Card>
            ))}
        </div>
      )}
    </div>
  );
};