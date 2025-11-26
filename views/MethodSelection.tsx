import React, { useState, useEffect } from 'react';
import { Equipment } from '../types';
import { Card, Button } from '../components/UIComponents';
import { ChevronLeft, Settings2, CheckCircle2, Coffee, Snowflake, Zap, CupSoda } from 'lucide-react';
import { DRINK_STYLES } from '../constants';

interface MethodSelectionProps {
  equipment: Equipment[];
  onSelect: (selectedTool: Equipment, style: string) => void;
  onBack: () => void;
}

export const MethodSelectionView: React.FC<MethodSelectionProps> = ({ equipment, onSelect, onBack }) => {
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);

  // Filter for tools that can actually brew coffee
  const brewers = equipment.filter(e => e.type === 'Brewer' || e.type === 'Machine');

  // Set default selection if only one brewer exists
  useEffect(() => {
    if (brewers.length === 1 && !selectedToolId) {
        setSelectedToolId(brewers[0].id);
    }
  }, [brewers, selectedToolId]);

  // Determine available styles based on selected tool
  const getAvailableStyles = () => {
    if (!selectedToolId) return [];
    const tool = equipment.find(e => e.id === selectedToolId);
    if (!tool) return [];

    // Check specific name first (e.g. "Aeropress"), then fallback to generic Type
    const specificMatch = Object.keys(DRINK_STYLES).find(key => tool.name.toLowerCase().includes(key.toLowerCase()));
    if (specificMatch) return DRINK_STYLES[specificMatch];

    // Fallback to type
    return DRINK_STYLES[tool.type] || ['Standard Brew', 'Iced Coffee'];
  };

  const availableStyles = getAvailableStyles();

  const handleBrewClick = () => {
    if (selectedToolId && selectedStyle) {
        const tool = equipment.find(e => e.id === selectedToolId);
        if (tool) {
            onSelect(tool, selectedStyle);
        }
    }
  };

  const getIconForStyle = (style: string) => {
    const s = style.toLowerCase();
    if (s.includes('iced') || s.includes('cold') || s.includes('flash')) return <Snowflake size={16} className="text-blue-400" />;
    if (s.includes('espresso') || s.includes('concentrate')) return <Zap size={16} className="text-accent-rust" />;
    if (s.includes('latte') || s.includes('cappuccino') || s.includes('flat')) return <CupSoda size={16} className="text-espresso-500 dark:text-sand-300" />;
    return <Coffee size={16} className="text-espresso-900 dark:text-sand-100" />;
  };

  return (
    <div className="h-full bg-cream dark:bg-espresso-950 pt-safe flex flex-col p-6 animate-fade-in relative overflow-hidden">
      <header className="flex items-center justify-between mb-6 relative z-10 shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-sand-100 dark:hover:bg-espresso-800 text-espresso-900 dark:text-sand-100 transition-colors">
            <ChevronLeft size={24} />
        </button>
        <span className="text-xs font-bold tracking-[0.2em] text-espresso-400 dark:text-espresso-500 uppercase">Brew Configuration</span>
        <div className="w-10"></div>
      </header>

      <div className="mb-6 shrink-0">
        <h1 className="text-3xl font-serif text-espresso-900 dark:text-sand-50 mb-1">Select Gear</h1>
        <p className="text-espresso-500 dark:text-sand-300 font-medium text-sm">What are you using today?</p>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto pb-32 no-scrollbar space-y-8">
        
        {/* Horizontal Gear Scroller */}
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 no-scrollbar snap-x snap-mandatory">
            {brewers.length > 0 ? (
                brewers.map((tool) => (
                    <div key={tool.id} className="snap-start shrink-0">
                        <button 
                            onClick={() => {
                                setSelectedToolId(tool.id);
                                setSelectedStyle(null); // Reset style on tool change
                            }}
                            className={`relative w-28 h-36 rounded-2xl flex flex-col items-center justify-center p-3 transition-all duration-300 border-2 ${selectedToolId === tool.id ? 'bg-espresso-900 dark:bg-sand-100 border-espresso-900 dark:border-sand-100 shadow-lg scale-105' : 'bg-white dark:bg-espresso-800 border-sand-100 dark:border-espresso-700 hover:border-sand-300 dark:hover:border-espresso-600'}`}
                        >
                            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 overflow-hidden bg-sand-50 dark:bg-espresso-700 ${selectedToolId === tool.id ? 'opacity-90' : 'opacity-100'}`}>
                                {tool.imageUrl ? (
                                    <img src={tool.imageUrl} alt={tool.name} className="w-full h-full object-cover" />
                                ) : (
                                    <Settings2 size={24} className="text-espresso-400 dark:text-espresso-500" />
                                )}
                            </div>
                            <span className={`text-xs font-bold leading-tight text-center ${selectedToolId === tool.id ? 'text-white dark:text-espresso-900' : 'text-espresso-900 dark:text-sand-100'}`}>
                                {tool.name}
                            </span>
                            {selectedToolId === tool.id && (
                                <div className="absolute -top-2 -right-2 bg-accent-rust text-white rounded-full p-1 shadow-sm animate-scale-in">
                                    <CheckCircle2 size={14} />
                                </div>
                            )}
                        </button>
                    </div>
                ))
            ) : (
                <div className="w-full text-center py-8 border border-dashed border-sand-200 dark:border-espresso-700 rounded-2xl">
                    <p className="text-espresso-400 dark:text-espresso-500 text-sm">No brewers found.</p>
                </div>
            )}
        </div>

        {/* Drink Style Selection */}
        <div className={`transition-all duration-500 ${selectedToolId ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-4 pointer-events-none'}`}>
             <div className="mb-4">
                <h1 className="text-3xl font-serif text-espresso-900 dark:text-sand-50 mb-1">The Drink</h1>
                <p className="text-espresso-500 dark:text-sand-300 font-medium text-sm">How should we brew it?</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availableStyles.map((style) => (
                    <button
                        key={style}
                        onClick={() => setSelectedStyle(style)}
                        className={`group p-4 rounded-xl border flex items-center justify-between transition-all duration-200 ${selectedStyle === style ? 'bg-white dark:bg-espresso-800 border-accent-rust ring-1 ring-accent-rust shadow-md' : 'bg-white dark:bg-espresso-800 border-sand-100 dark:border-espresso-700 hover:border-sand-300 dark:hover:border-espresso-600 hover:bg-sand-50 dark:hover:bg-espresso-700'}`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${selectedStyle === style ? 'bg-accent-rust/10' : 'bg-sand-50 dark:bg-espresso-700 group-hover:bg-white dark:group-hover:bg-espresso-600'}`}>
                                {getIconForStyle(style)}
                            </div>
                            <span className={`font-medium ${selectedStyle === style ? 'text-espresso-900 dark:text-sand-50' : 'text-espresso-600 dark:text-sand-200'}`}>
                                {style}
                            </span>
                        </div>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedStyle === style ? 'border-accent-rust bg-accent-rust' : 'border-sand-300 dark:border-espresso-600'}`}>
                            {selectedStyle === style && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                        </div>
                    </button>
                ))}
            </div>
        </div>

      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 pb-safe bg-gradient-to-t from-cream via-cream to-transparent dark:from-espresso-950 dark:via-espresso-950 dark:to-transparent z-20">
        <Button 
            onClick={handleBrewClick} 
            disabled={!selectedToolId || !selectedStyle}
            className="w-full h-14 text-lg shadow-xl"
        >
            Generate Recipe
        </Button>
      </div>
    </div>
  );
};