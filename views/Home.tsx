import React, { useRef, useState } from 'react';
import { CoffeeBean, BrewLog } from '../types';
import { Card, Button } from '../components/UIComponents';
import { ChevronRight, Droplets, Clock, Plus, ArrowRight, Moon, Sun, X } from 'lucide-react';

interface HomeProps {
  recentBeans: CoffeeBean[];
  recentLogs: BrewLog[];
  onSelectBean: (bean: CoffeeBean) => void;
  onAddBean: () => void;
  onViewArchive: () => void;
  onViewJournal: () => void;
  onViewAllRotation: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const HomeView: React.FC<HomeProps> = ({ 
  recentBeans, 
  recentLogs, 
  onSelectBean, 
  onAddBean, 
  onViewArchive, 
  onViewJournal, 
  onViewAllRotation,
  isDarkMode,
  toggleTheme
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDown = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);
  const isDragging = useRef(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const getDayContext = () => {
    const date = new Date();
    const hours = date.getHours();
    let greeting = "Good Morning";
    if (hours >= 12) greeting = "Good Afternoon";
    if (hours >= 17) greeting = "Good Evening";
    return greeting;
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    isDown.current = true;
    isDragging.current = false;
    startX.current = e.pageX - scrollRef.current.offsetLeft;
    scrollLeft.current = scrollRef.current.scrollLeft;
    scrollRef.current.style.cursor = 'grabbing';
  };

  const onMouseLeave = () => {
    isDown.current = false;
    if (scrollRef.current) scrollRef.current.style.cursor = 'grab';
  };

  const onMouseUp = () => {
    isDown.current = false;
    if (scrollRef.current) scrollRef.current.style.cursor = 'grab';
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDown.current || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.5; 
    scrollRef.current.scrollLeft = scrollLeft.current - walk;
    
    if (Math.abs(x - startX.current) > 5) {
        isDragging.current = true;
    }
  };

  const handleCardClick = (bean: CoffeeBean) => {
    if (!isDragging.current) {
        onSelectBean(bean);
    }
  };

  const SettingsModal = () => (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center pointer-events-none">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto animate-fade-in"
        onClick={() => setIsSettingsOpen(false)}
      />
      <div className="bg-white dark:bg-espresso-900 w-full max-w-sm mx-4 mb-8 sm:mb-0 rounded-[2.5rem] shadow-2xl pointer-events-auto animate-slide-up overflow-hidden border border-sand-100 dark:border-espresso-700">
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-serif font-bold text-espresso-900 dark:text-sand-50">Settings</h2>
                <button onClick={() => setIsSettingsOpen(false)} className="p-2 -mr-2 bg-sand-50 dark:bg-espresso-800 rounded-full text-espresso-500 dark:text-sand-300">
                    <X size={20} />
                </button>
            </div>

            <div className="flex items-center gap-4 mb-8 p-4 bg-sand-50 dark:bg-espresso-800 rounded-2xl">
                 <div className="w-14 h-14 rounded-full bg-sand-200 dark:bg-espresso-700 overflow-hidden border-2 border-white dark:border-espresso-600">
                    <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=e6ddd3" alt="User" className="w-full h-full object-cover" />
                </div>
                <div>
                    <h3 className="font-bold text-espresso-900 dark:text-sand-50 text-lg">Felix</h3>
                    <p className="text-xs text-espresso-500 dark:text-sand-300 uppercase tracking-wider">Pro Brewer</p>
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500 px-1">Preferences</h3>
                <div className="flex items-center justify-between p-5 rounded-2xl bg-white dark:bg-espresso-800 border border-sand-100 dark:border-espresso-700">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${isDarkMode ? 'bg-espresso-900 text-white' : 'bg-sand-100 text-espresso-900'}`}>
                            {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
                        </div>
                        <span className="font-medium text-espresso-900 dark:text-sand-100">Dark Mode</span>
                    </div>
                    <button 
                        onClick={toggleTheme}
                        className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 focus:outline-none ${isDarkMode ? 'bg-accent-gold' : 'bg-sand-200'}`}
                    >
                        <div className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-300 ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                </div>
            </div>
             <div className="mt-8 pt-6 border-t border-sand-100 dark:border-espresso-800 text-center">
                 <p className="text-[10px] text-espresso-300 dark:text-espresso-600 uppercase tracking-widest">CoffeeCraft v1.0.0</p>
             </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-10 pb-40 animate-fade-in pt-safe min-h-full">
      {/* Editorial Header */}
      <header className="flex justify-between items-end pb-2">
        <div>
            <p className="text-xs font-bold tracking-[0.2em] text-accent-gold uppercase mb-3">{getDayContext()}</p>
            <h1 className="text-5xl font-serif text-espresso-900 dark:text-sand-50 tracking-tight leading-[0.9]">
            Coffee<br/>Craft.
            </h1>
        </div>
        <div className="flex items-center gap-4">
            <button 
                onClick={() => setIsSettingsOpen(true)}
                className="w-12 h-12 rounded-full bg-sand-100 dark:bg-espresso-800 overflow-hidden border-2 border-white dark:border-espresso-700 shadow-soft hover:scale-105 transition-transform active:scale-95"
            >
                <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=e6ddd3" alt="User" className="w-full h-full object-cover" />
            </button>
        </div>
      </header>

      {/* Hero Section / Carousel */}
      <section className="animate-slide-up" style={{animationDelay: '0.1s'}}>
        <div className="flex justify-between items-baseline mb-6 px-1">
            <h2 className="text-2xl font-serif text-espresso-900 dark:text-sand-50">Your Rotation</h2>
            <button onClick={onViewAllRotation} className="text-espresso-400 dark:text-espresso-500 text-xs font-bold tracking-widest uppercase hover:text-espresso-900 dark:hover:text-sand-100 transition-colors flex items-center gap-1">
                See All <ChevronRight size={12} />
            </button>
        </div>
        
        {recentBeans.length > 0 ? (
          <div 
            ref={scrollRef}
            className="flex overflow-x-auto gap-4 -mx-6 px-6 pb-8 no-scrollbar snap-x snap-mandatory cursor-grab active:cursor-grabbing"
            onMouseDown={onMouseDown}
            onMouseLeave={onMouseLeave}
            onMouseUp={onMouseUp}
            onMouseMove={onMouseMove}
          >
            {recentBeans.slice(0, 5).map((bean, idx) => (
              <div key={bean.id} className="snap-center shrink-0">
                  <Card 
                    onClick={() => handleCardClick(bean)} 
                    // Native Spec: 70-75% screen width on mobile
                    className="w-[75vw] sm:w-[300px] aspect-[3.5/5] relative group border-0 shadow-soft select-none overflow-hidden rounded-[2.5rem] shadow-float"
                  >
                    <div className="absolute inset-0 bg-espresso-900 pointer-events-none">
                      {bean.imageUrl && (
                        <img src={bean.imageUrl} alt={bean.name} className="w-full h-full object-cover opacity-90 transition-transform duration-1000 group-hover:scale-110" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80" />
                    </div>
                    
                    <div className="absolute inset-0 p-8 flex flex-col justify-between text-white pointer-events-none">
                      <div className="flex justify-between items-start">
                         <span className="text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-full border border-white/10 shadow-sm">
                          {bean.roastLevel}
                        </span>
                      </div>

                      <div className="transform translate-y-0 transition-transform duration-300">
                         <p className="text-xs font-bold tracking-widest uppercase text-sand-200 mb-2">{bean.roaster}</p>
                         <h3 className="font-serif text-4xl leading-none mb-4 text-white">{bean.name}</h3>
                         
                         <div className="flex flex-wrap gap-2 mb-6">
                            {bean.tastingNotes.slice(0, 2).map(note => (
                                <span key={note} className="text-[10px] px-2.5 py-1 bg-white/10 rounded-md border border-white/20 text-sand-50 backdrop-blur-sm">{note}</span>
                            ))}
                         </div>
                         
                         <div className="flex items-center gap-2 text-sm font-bold text-accent-gold group-hover:translate-x-2 transition-transform">
                            Brew Now <ArrowRight size={16} />
                         </div>
                      </div>
                    </div>
                  </Card>
              </div>
            ))}
             <div className="snap-center shrink-0 flex items-center justify-center w-[20vw] sm:w-[100px]">
                <button 
                    onClick={onAddBean}
                    className="w-20 h-20 rounded-full border border-dashed border-sand-300 dark:border-espresso-600 text-sand-300 dark:text-espresso-500 flex items-center justify-center hover:bg-white dark:hover:bg-espresso-800 hover:text-espresso-900 dark:hover:text-sand-100 hover:border-solid hover:border-espresso-900 dark:hover:border-sand-100 transition-all duration-300 group shadow-sm"
                >
                    <Plus size={32} strokeWidth={1} className="group-hover:rotate-90 transition-transform" />
                </button>
             </div>
          </div>
        ) : (
          <div className="text-center p-12 border-2 border-dashed border-sand-200 dark:border-espresso-800 rounded-[2.5rem] bg-sand-50/50 dark:bg-espresso-900/50">
            <p className="text-espresso-500 dark:text-sand-300 font-serif text-xl mb-2">Pantry Empty</p>
             <Button onClick={onAddBean} variant="outline" className="mt-2">Scan Coffee Bag</Button>
          </div>
        )}
      </section>

      {/* Recent Brews List */}
      <section className="animate-slide-up" style={{animationDelay: '0.2s'}}>
        <div className="flex justify-between items-center mb-6 px-1">
          <h2 className="text-2xl font-serif text-espresso-900 dark:text-sand-50">Latest Brews</h2>
          <button 
            onClick={onViewJournal}
            className="text-espresso-400 dark:text-espresso-500 text-xs font-bold tracking-widest uppercase hover:text-espresso-900 dark:hover:text-sand-100 transition-colors">
            Journal
          </button>
        </div>
        <div className="space-y-4">
          {recentLogs.length > 0 ? recentLogs
            .slice(0, 5) // Limit to top 5
            .map(log => {
             const bean = recentBeans.find(b => b.id === log.beanId);
             const fallbackBeanName = bean ? bean.name : "Archived Bean";
             const fallbackBeanRoaster = bean ? bean.roaster : "Unknown";
             const displayImage = log.imageUrl || bean?.imageUrl;

             return (
              <div 
                key={log.id} 
                onClick={onViewJournal}
                className="p-2 rounded-[2rem] bg-white dark:bg-espresso-800 shadow-soft border border-sand-50 dark:border-espresso-700 active:scale-[0.98] transition-all flex items-center pr-6 group cursor-pointer hover:shadow-md"
              >
                <div className="w-20 h-20 rounded-[1.5rem] bg-sand-100 dark:bg-espresso-700 overflow-hidden shrink-0 relative flex items-center justify-center text-sand-300 dark:text-espresso-500 shadow-inner">
                     {displayImage ? <img src={displayImage} className="w-full h-full object-cover" alt="" /> : <Clock size={24}/>}
                </div>
                
                <div className="flex-1 px-4 py-1">
                  <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-espresso-900 dark:text-sand-100 text-base font-serif line-clamp-1">{fallbackBeanName}</h4>
                      <div className="flex items-center gap-1 bg-sand-50 dark:bg-espresso-900 px-2 py-1 rounded-full">
                          <span className="text-xs font-bold text-espresso-900 dark:text-sand-50">{log.rating.toFixed(1)}</span>
                          <span className="text-[10px] text-accent-gold">★</span>
                      </div>
                  </div>
                  <p className="text-[10px] text-espresso-400 dark:text-espresso-500 font-bold uppercase tracking-wider mb-2">{fallbackBeanRoaster}</p>
                  
                  <div className="flex gap-3 text-xs text-espresso-500 dark:text-espresso-400">
                     <span className="flex items-center gap-1.5 font-medium text-accent-rust">
                        <Droplets size={12} className="text-accent-rust"/> {log.recipe.style || log.recipe.method}
                     </span>
                  </div>
                </div>
              </div>
             );
          }) : (
            <div className="text-center py-8 text-espresso-400 dark:text-espresso-500 text-sm italic">
                No brews recorded yet.
            </div>
          )}
        </div>
      </section>
      
      {/* Archive Link */}
      <section className="py-6 text-center animate-slide-up" style={{animationDelay: '0.3s'}}>
        <button 
          onClick={onViewArchive} 
          className="px-6 py-3 rounded-full bg-sand-100 dark:bg-espresso-800 text-espresso-500 dark:text-sand-300 text-xs font-bold tracking-widest uppercase hover:bg-white dark:hover:bg-espresso-700 hover:text-espresso-900 dark:hover:text-sand-100 transition-all shadow-sm"
        >
          Bean Archive
        </button>
      </section>

      {/* Settings Modal */}
      {isSettingsOpen && <SettingsModal />}
    </div>
  );
};