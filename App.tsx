
import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { HomeView } from './views/Home';
import { ScanView } from './views/Scan';
import { BrewSession } from './views/BrewSession';
import { JournalView } from './views/Journal';
import { ToolsView } from './views/Tools';
import { RecipeSummaryView } from './views/RecipeSummary';
import { BeanDetailView } from './views/BeanDetail';
import { BeanList } from './views/BeanList';
import { MethodSelectionView } from './views/MethodSelection';
import { CoffeeBean, Equipment, BrewLog, ViewState, Recipe } from './types';
import { INITIAL_EQUIPMENT, MOCK_BEANS, MOCK_LOGS } from './constants';
import { generateRecipe } from './services/geminiService';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<ViewState>('HOME');
  const [beans, setBeans] = useState<CoffeeBean[]>(MOCK_BEANS);
  const [equipment, setEquipment] = useState<Equipment[]>(INITIAL_EQUIPMENT);
  const [logs, setLogs] = useState<BrewLog[]>(MOCK_LOGS);
  
  // Brew Session State
  const [activeBean, setActiveBean] = useState<CoffeeBean | null>(null);
  const [activeRecipe, setActiveRecipe] = useState<Recipe | null>(null);
  const [isGeneratingRecipe, setIsGeneratingRecipe] = useState(false);
  const [brewStartedCompleted, setBrewStartedCompleted] = useState(false);

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Check system preference on load
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const newMode = !prev;
      if (newMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return newMode;
    });
  };

  // Derived State
  const rotationBeans = beans.filter(b => !b.archived);
  const archivedBeans = beans.filter(b => b.archived);

  const handleBeanIdentified = (bean: CoffeeBean) => {
    // Ensure new beans are not archived
    const freshBean = { ...bean, archived: false };
    setBeans(prev => [freshBean, ...prev]);
    setView('HOME');
  };

  const handleToolIdentified = (tool: Equipment) => {
    setEquipment(prev => [...prev, tool]);
    setView('TOOLS');
  };

  const handleManualAddTool = (tool: Equipment) => {
    setEquipment(prev => [...prev, tool]);
  };

  const handleUpdateTool = (updatedTool: Equipment) => {
    setEquipment(prev => prev.map(t => t.id === updatedTool.id ? updatedTool : t));
  };

  const handleUpdateBean = (updatedBean: CoffeeBean) => {
    setBeans(prev => prev.map(b => b.id === updatedBean.id ? updatedBean : b));
    setActiveBean(updatedBean);
  };

  // Step 1: Triggered from BeanDetail. Sets up the bean and goes to selection.
  const initiateBrew = (bean: CoffeeBean) => {
    setActiveBean(bean);
    setBrewStartedCompleted(false); // Reset this flag for new session
    setView('BREW_METHOD_SELECTION');
  };

  // Step 2: Triggered from MethodSelection. Generates the recipe.
  const generateSpecificRecipe = async (selectedTool: Equipment, style: string) => {
    if (!activeBean) return;

    setIsGeneratingRecipe(true);
    try {
      // Find past logs for this specific bean
      const beanLogs = logs.filter(log => log.beanId === activeBean.id);

      // Filter equipment list to ONLY the selected tool to force AI to use it,
      // but we might want to pass other auxiliary tools (Scales, Kettles) if needed. 
      const auxTools = equipment.filter(e => e.type !== 'Brewer' && e.type !== 'Machine');
      const relevantEquipment = [selectedTool, ...auxTools];

      // Use Gemini to generate a recipe
      const recipe = await generateRecipe(activeBean, relevantEquipment, beanLogs, style);
      
      setActiveRecipe(recipe);
      setView('PRE_BREW'); 
    } catch (error) {
      console.error(error);
      alert("Failed to generate recipe. Please check your connection.");
    } finally {
      setIsGeneratingRecipe(false);
    }
  };

  const finishBrew = (log: BrewLog) => {
    setLogs(prev => [log, ...prev]);
    setView('JOURNAL');
    setActiveBean(null);
    setActiveRecipe(null);
  };

  const toggleArchiveBean = (beanId: string, archive: boolean) => {
    setBeans(prev => prev.map(b => b.id === beanId ? { ...b, archived: archive } : b));
    if (archive) {
        setView('HOME');
        setActiveBean(null);
    } else {
        // If unarchiving, switch to the bean details
        const updatedBean = beans.find(b => b.id === beanId);
        if (updatedBean) {
            setActiveBean({...updatedBean, archived: false});
        }
    }
  };

  // Generating Screen Overlay
  if (isGeneratingRecipe) {
    return (
        <div className="h-full w-full flex flex-col items-center justify-center bg-sand-50 dark:bg-espresso-900 space-y-4">
            <Loader2 className="w-12 h-12 text-espresso-900 dark:text-sand-50 animate-spin" />
            <p className="text-espresso-800 dark:text-sand-100 font-serif text-lg">Designing your perfect cup...</p>
            <p className="text-xs text-espresso-400 dark:text-espresso-400 uppercase tracking-widest">Analyzing past preferences</p>
        </div>
    );
  }

  return (
    <div className="h-full w-full max-w-md mx-auto bg-cream dark:bg-espresso-950 relative shadow-2xl overflow-hidden flex flex-col transition-colors duration-500">
      <main className="flex-1 overflow-y-auto no-scrollbar relative">
        {view === 'HOME' && (
          <HomeView 
            recentBeans={rotationBeans} 
            recentLogs={logs} 
            onSelectBean={(bean) => {
                setActiveBean(bean);
                setView('BEAN_DETAILS');
            }}
            onAddBean={() => setView('SCAN_BEAN')}
            onViewArchive={() => setView('ARCHIVE')}
            onViewJournal={() => setView('JOURNAL')}
            onViewAllRotation={() => setView('ROTATION_LIST')}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        )}
        
        {view === 'BEAN_DETAILS' && activeBean && (
            <BeanDetailView 
                bean={activeBean}
                logs={logs.filter(l => l.beanId === activeBean.id)}
                onBack={() => {
                    if (activeBean.archived) setView('ARCHIVE');
                    else if (view === 'BEAN_DETAILS') setView('HOME'); 
                    else setView('HOME');
                }}
                onBrew={() => initiateBrew(activeBean)}
                onArchive={() => toggleArchiveBean(activeBean.id, true)}
                onUnarchive={() => toggleArchiveBean(activeBean.id, false)}
                onUpdate={handleUpdateBean}
            />
        )}

        {view === 'BREW_METHOD_SELECTION' && activeBean && (
            <MethodSelectionView 
                equipment={equipment}
                onBack={() => setView('BEAN_DETAILS')}
                onSelect={generateSpecificRecipe}
            />
        )}

        {view === 'ARCHIVE' && (
            <BeanList
                title="Bean Archive"
                subtitle="Your coffee journey history."
                beans={archivedBeans}
                onBack={() => setView('HOME')}
                onSelectBean={(bean) => {
                    setActiveBean(bean);
                    setView('BEAN_DETAILS');
                }}
                emptyMessage="No archived beans yet."
            />
        )}

        {view === 'ROTATION_LIST' && (
             <BeanList
                title="Your Rotation"
                subtitle="Active beans in your pantry."
                beans={rotationBeans}
                onBack={() => setView('HOME')}
                onSelectBean={(bean) => {
                    setActiveBean(bean);
                    setView('BEAN_DETAILS');
                }}
                emptyMessage="No beans in rotation."
            />
        )}

        {view === 'SCAN_BEAN' && (
          <ScanView 
            mode="BEAN" 
            onClose={() => setView('HOME')} 
            onBeanIdentified={handleBeanIdentified} 
          />
        )}

        {view === 'SCAN_TOOL' && (
          <ScanView 
            mode="TOOL" 
            onClose={() => setView('TOOLS')} 
            onToolIdentified={handleToolIdentified} 
          />
        )}

        {view === 'PRE_BREW' && activeRecipe && activeBean && (
            <RecipeSummaryView 
                recipe={activeRecipe}
                bean={activeBean}
                onStartBrew={() => {
                  setBrewStartedCompleted(false);
                  setView('BREW_GUIDE');
                }}
                onLogManualBrew={() => {
                  setBrewStartedCompleted(true);
                  setView('BREW_GUIDE');
                }}
                onCancel={() => setView('BREW_METHOD_SELECTION')}
            />
        )}

        {view === 'BREW_GUIDE' && activeRecipe && activeBean && (
            <BrewSession 
                recipe={activeRecipe} 
                bean={activeBean} 
                onFinish={finishBrew}
                onBack={() => setView('BEAN_DETAILS')}
                startCompleted={brewStartedCompleted}
            />
        )}

        {view === 'JOURNAL' && (
          <JournalView logs={logs} beans={beans} />
        )}

        {view === 'TOOLS' && (
          <ToolsView 
            equipment={equipment} 
            onScanTool={() => setView('SCAN_TOOL')}
            onManualAddTool={handleManualAddTool}
            onUpdateTool={handleUpdateTool}
            onRemoveTool={(id) => setEquipment(prev => prev.filter(e => e.id !== id))}
          />
        )}
      </main>

      {/* Hide navigation during full screen modes */}
      {view !== 'SCAN_BEAN' && view !== 'SCAN_TOOL' && view !== 'BREW_GUIDE' && view !== 'PRE_BREW' && view !== 'BEAN_DETAILS' && view !== 'ARCHIVE' && view !== 'ROTATION_LIST' && view !== 'BREW_METHOD_SELECTION' && (
        <Navigation currentView={view} setView={setView} />
      )}
    </div>
  );
}
