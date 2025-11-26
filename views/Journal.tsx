
import React, { useState } from 'react';
import { BrewLog, CoffeeBean } from '../types';
import { Card } from '../components/UIComponents';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { Star, Calendar, Snowflake, Zap, CupSoda, Coffee, Image as ImageIcon, Activity } from 'lucide-react';

interface JournalProps {
  logs: BrewLog[];
  beans: CoffeeBean[];
}

const JournalEntry: React.FC<{ log: BrewLog; bean?: CoffeeBean; idx: number }> = ({ log, bean, idx }) => {
  // Initialize state: if there is no image, show chart by default (true). If image exists, show image (false).
  const [showChart, setShowChart] = useState(!log.imageUrl);

  const toggleView = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    setShowChart(!showChart);
  };

  const getStyleIcon = (style: string) => {
    const s = style.toLowerCase();
    if (s.includes('iced') || s.includes('cold') || s.includes('flash')) return <Snowflake size={12} className="text-white" />;
    if (s.includes('espresso') || s.includes('concentrate')) return <Zap size={12} className="text-white" />;
    if (s.includes('latte') || s.includes('cappuccino') || s.includes('flat')) return <CupSoda size={12} className="text-white" />;
    return <Coffee size={12} className="text-white" />;
  };

  const getStyleColor = (style: string) => {
    const s = style.toLowerCase();
    if (s.includes('iced') || s.includes('cold')) return 'bg-accent-slate'; // Cool tone for cold
    if (s.includes('espresso')) return 'bg-espresso-800 dark:bg-espresso-700'; // Dark roast
    if (s.includes('latte')) return 'bg-accent-sepia'; // Leather/Caramel
    return 'bg-accent-gold'; // Crema
  };

  const drinkStyle = log.recipe.style || log.recipe.method;
  const data = [
    { subject: 'Acidity', A: log.tasteProfile.acidity, fullMark: 5 },
    { subject: 'Sweet', A: log.tasteProfile.sweetness, fullMark: 5 },
    { subject: 'Body', A: log.tasteProfile.body, fullMark: 5 },
    { subject: 'Bitter', A: log.tasteProfile.bitterness, fullMark: 5 },
    { subject: 'Finish', A: log.tasteProfile.finish, fullMark: 5 },
  ];

  return (
    <Card 
        variant="default" 
        className="animate-slide-up hover:shadow-xl hover:border-sand-300 dark:hover:border-espresso-500 transition-all duration-300 overflow-hidden group border border-sand-200 dark:border-espresso-700 shadow-md" 
        style={{ animationDelay: `${idx * 0.1}s` }}
    >
      
      {/* Card Header - Increased contrast with bg-sand-100/40 and border-sand-200 */}
      <div className="p-5 border-b border-sand-200 dark:border-espresso-700 flex justify-between items-start bg-sand-100/40 dark:bg-espresso-900/40">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-espresso-400 dark:text-espresso-500">{bean?.roaster}</span>
          </div>
          <h3 className="font-serif text-2xl text-espresso-900 dark:text-sand-100 leading-tight mb-3">{bean?.name || 'Unknown Bean'}</h3>
          
          {/* Drink Type Badge */}
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${getStyleColor(drinkStyle)} shadow-sm`}>
            {getStyleIcon(drinkStyle)}
            <span className="text-[10px] font-bold text-white uppercase tracking-wider">{drinkStyle}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
           <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map(star => (
                <Star key={star} size={12} fill={star <= log.rating ? "#C69C6D" : "none"} stroke={star <= log.rating ? "#C69C6D" : "#B0A8A0"} strokeWidth={1} />
            ))}
          </div>
          <span className="text-[10px] text-espresso-300 dark:text-espresso-500 font-medium">{new Date(log.date).toLocaleDateString()}</span>
        </div>
      </div>
      
      {/* Content Area */}
      <div className="p-5 flex flex-col md:flex-row gap-6">
        
        {/* Visual Side (Image or Chart) */}
        <div className="w-full md:w-1/2 aspect-square md:aspect-auto md:h-48 rounded-2xl overflow-hidden bg-sand-50 dark:bg-espresso-900/50 relative border border-sand-200 dark:border-espresso-700 shadow-inner group-hover:shadow-md transition-shadow">
            
            {/* Toggle Button (Only if image exists) */}
            {log.imageUrl && (
              <button 
                onClick={toggleView}
                className="absolute top-2 right-2 z-20 p-2 bg-espresso-900/40 backdrop-blur-md hover:bg-espresso-900/60 text-white rounded-full transition-all shadow-sm active:scale-95 group/btn border border-white/10"
                title={showChart ? "Show Photo" : "Show Taste Profile"}
              >
                 {showChart ? <ImageIcon size={16} /> : <Activity size={16} />}
              </button>
            )}

            <div className="relative w-full h-full">
                {/* Image Layer */}
                {log.imageUrl && (
                    <div className={`absolute inset-0 transition-opacity duration-500 ${showChart ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                        {/* Corrected src to use log.imageUrl directly as it already contains the data prefix */}
                        <img src={log.imageUrl} alt="Brew Result" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-espresso-900/5 pointer-events-none" /> {/* Warm scrim */}
                    </div>
                )}

                {/* Chart Layer */}
                <div className={`absolute inset-0 bg-sand-50 dark:bg-espresso-900/50 transition-opacity duration-500 flex items-center justify-center ${showChart || !log.imageUrl ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                     <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="65%" data={data}>
                        <PolarGrid stroke="#B0A8A0" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#9C8478', fontSize: 9, fontWeight: 700, letterSpacing: '0.1em' }} />
                        <Radar name="Taste" dataKey="A" stroke="#C69C6D" strokeWidth={2} fill="#C69C6D" fillOpacity={0.25} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>

        </div>
        
        {/* Details Side */}
        <div className="w-full md:w-1/2 flex flex-col justify-between space-y-4">
            <div className="bg-sand-100/30 dark:bg-espresso-900/30 p-4 rounded-xl border border-sand-200 dark:border-espresso-700 h-full">
                 <p className="text-espresso-800 dark:text-sand-200 text-sm font-serif italic leading-relaxed">"{log.notes || 'No notes added.'}"</p>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
                <div className="bg-sand-50 dark:bg-espresso-900/50 rounded-xl p-2.5 text-center border border-sand-200 dark:border-espresso-700">
                    <span className="block text-[9px] font-bold tracking-widest text-espresso-400 dark:text-espresso-500 uppercase mb-0.5">Dose</span>
                    <span className="block text-espresso-900 dark:text-sand-100 font-bold text-sm">{log.recipe.coffeeAmount}g</span>
                </div>
                 <div className="bg-sand-50 dark:bg-espresso-900/50 rounded-xl p-2.5 text-center border border-sand-200 dark:border-espresso-700">
                    <span className="block text-[9px] font-bold tracking-widest text-espresso-400 dark:text-espresso-500 uppercase mb-0.5">Yield</span>
                    <span className="block text-espresso-900 dark:text-sand-100 font-bold text-sm">{log.recipe.waterAmount}g</span>
                </div>
                 <div className="bg-sand-50 dark:bg-espresso-900/50 rounded-xl p-2.5 text-center border border-sand-200 dark:border-espresso-700">
                    <span className="block text-[9px] font-bold tracking-widest text-espresso-400 dark:text-espresso-500 uppercase mb-0.5">Temp</span>
                    <span className="block text-espresso-900 dark:text-sand-100 font-bold text-sm">{log.recipe.temperature}°</span>
                </div>
            </div>
        </div>
      </div>
    </Card>
  );
};

export const JournalView: React.FC<JournalProps> = ({ logs, beans }) => {
  return (
    <div className="p-6 pb-32 space-y-10 animate-fade-in pt-safe min-h-screen">
      <header className="px-2">
          <h1 className="text-5xl font-serif text-espresso-900 dark:text-sand-50 mb-2 tracking-tight">Journal</h1>
          <p className="text-espresso-500 dark:text-sand-300 font-medium">Your tasting history.</p>
      </header>
      
      {logs.length === 0 ? (
        <div className="text-center py-24 rounded-[2.5rem] bg-sand-50/50 dark:bg-espresso-900/50 border border-sand-200 dark:border-espresso-800">
            <div className="w-16 h-16 bg-white dark:bg-espresso-800 rounded-full flex items-center justify-center mx-auto mb-4 text-espresso-300 dark:text-espresso-500 shadow-sm border border-sand-100 dark:border-espresso-700">
                <Calendar size={24} />
            </div>
            <p className="text-espresso-500 dark:text-sand-300 font-serif text-lg">No entries yet</p>
        </div>
      ) : (
        <div className="grid gap-8">
        {logs.map((log, idx) => {
          const bean = beans.find(b => b.id === log.beanId);
          return <JournalEntry key={log.id} log={log} bean={bean} idx={idx} />;
        })}
        </div>
      )}
    </div>
  );
};
