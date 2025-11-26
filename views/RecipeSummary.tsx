
import React from 'react';
import { Recipe, CoffeeBean } from '../types';
import { Button, Card } from '../components/UIComponents';
import { Droplets, Thermometer, Timer, Scale, ChevronLeft, Play, CheckCircle2 } from 'lucide-react';

interface RecipeSummaryProps {
  recipe: Recipe;
  bean: CoffeeBean;
  onStartBrew: () => void;
  onLogManualBrew: () => void;
  onCancel: () => void;
}

export const RecipeSummaryView: React.FC<RecipeSummaryProps> = ({ recipe, bean, onStartBrew, onLogManualBrew, onCancel }) => {
  // Total time is now the time of the last step (cumulative)
  const totalTime = recipe.steps.length > 0 ? recipe.steps[recipe.steps.length - 1].time : 0;
  const minutes = Math.floor(totalTime / 60);
  const seconds = totalTime % 60;

  return (
    <div className="h-full bg-cream dark:bg-espresso-950 pt-safe flex flex-col p-6 animate-fade-in relative overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-sand-200/50 dark:bg-espresso-900/40 rounded-full blur-3xl pointer-events-none" />

      <header className="flex items-center justify-between mb-8 relative z-10">
        <button onClick={onCancel} className="p-2 rounded-full bg-white/50 dark:bg-espresso-800/50 hover:bg-white dark:hover:bg-espresso-800 text-espresso-900 dark:text-sand-100 transition-colors">
            <ChevronLeft size={24} />
        </button>
        <span className="text-xs font-bold tracking-[0.2em] text-espresso-400 dark:text-espresso-500 uppercase">Recipe Preview</span>
        <div className="w-10"></div>
      </header>

      <div className="flex-1 overflow-y-auto pb-40 no-scrollbar relative z-10">
        <div className="text-center mb-8">
            <h1 className="text-4xl font-serif text-espresso-900 dark:text-sand-50 mb-2">{recipe.method}</h1>
            <p className="text-espresso-500 dark:text-sand-300 font-medium">for {bean.name}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-white dark:bg-espresso-800 p-4 rounded-2xl border border-sand-100 dark:border-espresso-700 shadow-sm flex flex-col items-center justify-center text-center">
                <Scale size={20} className="text-espresso-400 dark:text-espresso-500 mb-2" />
                <span className="text-2xl font-bold text-espresso-900 dark:text-sand-100">{recipe.coffeeAmount}g</span>
                <span className="text-[10px] uppercase tracking-wider text-espresso-400 dark:text-espresso-500">Coffee</span>
            </div>
            <div className="bg-white dark:bg-espresso-800 p-4 rounded-2xl border border-sand-100 dark:border-espresso-700 shadow-sm flex flex-col items-center justify-center text-center">
                <Droplets size={20} className="text-blue-400 mb-2" />
                <span className="text-2xl font-bold text-espresso-900 dark:text-sand-100">{recipe.waterAmount}g</span>
                <span className="text-[10px] uppercase tracking-wider text-espresso-400 dark:text-espresso-500">Water</span>
            </div>
            <div className="bg-white dark:bg-espresso-800 p-4 rounded-2xl border border-sand-100 dark:border-espresso-700 shadow-sm flex flex-col items-center justify-center text-center">
                <Thermometer size={20} className="text-accent-rust mb-2" />
                <span className="text-2xl font-bold text-espresso-900 dark:text-sand-100">{recipe.temperature}°C</span>
                <span className="text-[10px] uppercase tracking-wider text-espresso-400 dark:text-espresso-500">Temp</span>
            </div>
             <div className="bg-white dark:bg-espresso-800 p-4 rounded-2xl border border-sand-100 dark:border-espresso-700 shadow-sm flex flex-col items-center justify-center text-center">
                <Timer size={20} className="text-accent-sage mb-2" />
                <span className="text-2xl font-bold text-espresso-900 dark:text-sand-100">{minutes}:{seconds.toString().padStart(2, '0')}</span>
                <span className="text-[10px] uppercase tracking-wider text-espresso-400 dark:text-espresso-500">Total Time</span>
            </div>
        </div>

        {/* AI Insight */}
        <Card variant="flat" className="p-5 mb-6 bg-sand-50/80 dark:bg-espresso-900/50 border-sand-100 dark:border-espresso-800">
            <p className="text-sm text-espresso-800 dark:text-sand-200 italic leading-relaxed">
                "{recipe.description}"
            </p>
            <div className="mt-3 pt-3 border-t border-sand-200 dark:border-espresso-700 flex justify-between text-xs text-espresso-500 dark:text-espresso-400">
                <span className="font-bold uppercase tracking-wider">Grind</span>
                <span>{recipe.grindSize}</span>
            </div>
        </Card>

        {/* Steps Preview */}
        <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500 mb-4">Steps</h3>
            {recipe.steps.map((step, idx) => {
                const prevTime = idx > 0 ? recipe.steps[idx - 1].time : 0;
                const duration = step.time - prevTime;
                return (
                    <div key={idx} className="flex gap-4 items-start p-3 rounded-xl hover:bg-white/50 dark:hover:bg-espresso-800/50 transition-colors">
                        <div className="w-6 h-6 rounded-full bg-espresso-900 dark:bg-sand-100 text-white dark:text-espresso-900 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                            {idx + 1}
                        </div>
                        <div>
                            <p className="text-espresso-900 dark:text-sand-100 font-medium text-sm leading-snug">{step.instruction}</p>
                            <div className="flex gap-3 mt-1">
                                <span className="text-xs text-espresso-400 dark:text-espresso-500">{duration > 0 ? duration : 0}s</span>
                                {step.waterAmount && <span className="text-xs text-blue-400 font-medium">{step.waterAmount}g</span>}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 pb-safe bg-gradient-to-t from-cream via-cream to-transparent dark:from-espresso-950 dark:via-espresso-950 dark:to-transparent z-20 space-y-3">
        <Button onClick={onStartBrew} className="w-full h-14 text-lg shadow-xl flex items-center justify-center gap-2">
            <Play size={18} fill="currentColor" /> Start Guided Brew
        </Button>
        <Button onClick={onLogManualBrew} variant="ghost" className="w-full text-espresso-500 dark:text-sand-300 hover:bg-sand-100 dark:hover:bg-espresso-800">
             <CheckCircle2 size={18} className="mr-2" /> Log Manual Brew (Skip Guide)
        </Button>
      </div>
    </div>
  );
};
