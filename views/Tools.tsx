
import React, { useState } from 'react';
import { Equipment } from '../types';
import { Card, Button } from '../components/UIComponents';
import { Plus, Trash2, Settings2, Camera, Search, X, Check, Wand2, Loader2 } from 'lucide-react';
import { GEAR_CATALOG } from '../constants';
import { enhanceImage } from '../services/geminiService';

interface ToolsProps {
  equipment: Equipment[];
  onScanTool: () => void;
  onManualAddTool: (tool: Equipment) => void;
  onUpdateTool: (tool: Equipment) => void;
  onRemoveTool: (id: string) => void;
}

export const ToolsView: React.FC<ToolsProps> = ({ equipment, onScanTool, onManualAddTool, onUpdateTool, onRemoveTool }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isManualEntry, setIsManualEntry] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Enhancement State
  const [enhancingToolId, setEnhancingToolId] = useState<string | null>(null);

  const handleManualSelect = (name: string, type: string) => {
    const newTool: Equipment = {
        id: crypto.randomUUID(),
        name,
        type: type as any,
        imageUrl: `https://ui-avatars.com/api/?name=${name}&background=1C1917&color=fff&size=200` // Placeholder
    };
    onManualAddTool(newTool);
    setIsAdding(false);
    setIsManualEntry(false);
    setSearchQuery('');
  };

  const handleEnhanceTool = async (tool: Equipment) => {
    if (!tool.imageUrl) return;
    setEnhancingToolId(tool.id);

    try {
        const prompt = `Edit this image. Keep the coffee equipment "${tool.name}" in the foreground exactly as it is. Replace the background with a clean, modern kitchen counter or minimalist studio setting. Soft, professional product lighting. High-end aesthetic.`;
        
        // Pass full URL or Data URL to service. Service handles normalization.
        const enhancedBase64 = await enhanceImage(tool.imageUrl, prompt);
        
        onUpdateTool({
            ...tool,
            imageUrl: `data:image/jpeg;base64,${enhancedBase64}`
        });
    } catch (error) {
        console.error("Failed to enhance tool image:", error);
        alert("Enhancement failed. If this is a stock image, the server might block access.");
    } finally {
        setEnhancingToolId(null);
    }
  };

  const filteredCatalog = Object.entries(GEAR_CATALOG).map(([category, items]) => {
    const filteredItems = items.filter(item => item.toLowerCase().includes(searchQuery.toLowerCase()));
    return { category, items: filteredItems };
  }).filter(group => group.items.length > 0);

  // Modal for Choice (Scan vs Manual)
  const renderAddModal = () => (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center animate-fade-in p-6">
      <div 
        onClick={(e) => e.stopPropagation()} 
        className="bg-white dark:bg-espresso-900 w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden animate-slide-up max-h-[90vh] overflow-y-auto relative"
      >
        <div className="p-6 pb-4 border-b border-sand-100 dark:border-espresso-800 flex justify-between items-center sticky top-0 bg-white dark:bg-espresso-900 z-10">
            <h3 className="font-serif text-xl text-espresso-900 dark:text-sand-100">Add New Gear</h3>
            <button onClick={() => setIsAdding(false)} className="p-2 bg-sand-50 dark:bg-espresso-800 rounded-full hover:bg-sand-100 dark:hover:bg-espresso-700 transition-colors">
                <X size={20} className="text-espresso-500 dark:text-sand-300" />
            </button>
        </div>
        
        <div className="p-6 space-y-4">
            <button 
                onClick={onScanTool}
                className="w-full p-4 rounded-2xl border border-sand-200 dark:border-espresso-800 hover:bg-sand-50 dark:hover:bg-espresso-800 flex items-center gap-4 transition-all group"
            >
                <div className="w-12 h-12 rounded-full bg-espresso-900 dark:bg-sand-100 text-white dark:text-espresso-900 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                    <Camera size={24} />
                </div>
                <div className="text-left">
                    <div className="font-bold text-espresso-900 dark:text-sand-100">Scan with Camera</div>
                    <div className="text-xs text-espresso-400 dark:text-espresso-500">Identify equipment using AI</div>
                </div>
            </button>

            <button 
                onClick={() => setIsManualEntry(true)}
                className="w-full p-4 rounded-2xl border border-sand-200 dark:border-espresso-800 hover:bg-sand-50 dark:hover:bg-espresso-800 flex items-center gap-4 transition-all group"
            >
                <div className="w-12 h-12 rounded-full bg-sand-200 dark:bg-espresso-700 text-espresso-900 dark:text-sand-200 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                    <Search size={24} />
                </div>
                <div className="text-left">
                    <div className="font-bold text-espresso-900 dark:text-sand-100">Search Catalog</div>
                    <div className="text-xs text-espresso-400 dark:text-espresso-500">Find your model manually</div>
                </div>
            </button>
        </div>
      </div>
    </div>
  );

  // Modal for Manual Search
  const renderManualEntryModal = () => (
    <div className="fixed inset-0 bg-white dark:bg-espresso-950 z-[100] flex flex-col animate-fade-in h-[100dvh] w-full">
        <div className="pt-safe px-6 pb-4 border-b border-sand-100 dark:border-espresso-800 flex gap-4 items-center shrink-0 bg-white dark:bg-espresso-950">
            <button onClick={() => setIsManualEntry(false)} className="p-2 -ml-2 rounded-full hover:bg-sand-50 dark:hover:bg-espresso-800 transition-colors">
                <X size={24} className="text-espresso-900 dark:text-sand-100" />
            </button>
            <div className="flex-1 relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-espresso-400 dark:text-espresso-500" />
                <input 
                    autoFocus
                    type="text" 
                    placeholder="Search equipment..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-sand-50 dark:bg-espresso-800 rounded-xl py-3 pl-10 pr-4 text-sm font-medium text-espresso-900 dark:text-sand-100 outline-none focus:ring-2 focus:ring-espresso-900/20 dark:focus:ring-sand-100/20"
                />
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 pb-safe space-y-6 scroll-smooth">
            {filteredCatalog.length > 0 ? (
                filteredCatalog.map(group => (
                    <div key={group.category}>
                        <h4 className="text-xs font-bold tracking-widest text-espresso-400 dark:text-espresso-500 uppercase mb-3 sticky top-0 bg-white/95 dark:bg-espresso-950/95 backdrop-blur py-2 z-10">{group.category}</h4>
                        <div className="space-y-2">
                            {group.items.map(item => (
                                <button 
                                    key={item}
                                    onClick={() => handleManualSelect(item, group.category)}
                                    className="w-full text-left p-4 rounded-xl bg-white dark:bg-espresso-900 border border-sand-100 dark:border-espresso-800 shadow-sm flex justify-between items-center active:scale-[0.99] transition-transform"
                                >
                                    <span className="font-medium text-espresso-900 dark:text-sand-100">{item}</span>
                                    <div className="w-6 h-6 rounded-full border border-sand-200 dark:border-espresso-700 flex items-center justify-center text-transparent hover:bg-espresso-900 dark:hover:bg-sand-100 hover:text-white dark:hover:text-espresso-900 hover:border-espresso-900 dark:hover:border-sand-100 transition-all">
                                        <Check size={14} />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                ))
            ) : (
                <div className="text-center py-12 text-espresso-400 dark:text-espresso-500">
                    <p>No matching gear found.</p>
                    <button 
                        onClick={() => handleManualSelect(`Generic ${searchQuery}`, 'Brewer')} // Default fallback
                        className="mt-4 text-accent-rust font-bold text-sm hover:underline"
                    >
                        Add as custom item
                    </button>
                </div>
            )}
             <div className="h-12" />
        </div>
    </div>
  );

  return (
    <div className="p-6 pb-64 animate-fade-in pt-safe relative min-h-full">
       <div className="mb-8">
        <div>
            <h1 className="text-4xl font-serif font-bold text-espresso-900 dark:text-sand-50 mb-1">My Setup</h1>
            <p className="text-espresso-500 dark:text-sand-300">Manage your brewing arsenal.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {equipment.map((tool, idx) => (
            <Card key={tool.id} className="relative group overflow-hidden border-0 shadow-md animate-scale-in" style={{ animationDelay: `${idx * 0.05}s` }}>
                <div className="aspect-square bg-sand-50 dark:bg-espresso-700 relative">
                    {tool.imageUrl ? (
                        <img src={tool.imageUrl} alt={tool.name} className="w-full h-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-110" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-sand-300 dark:text-espresso-500">
                            <Settings2 size={40} />
                        </div>
                    )}
                     <div className="absolute inset-0 bg-gradient-to-t from-espresso-900/60 to-transparent opacity-60" />

                     {/* Loading Overlay */}
                     {enhancingToolId === tool.id && (
                         <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-20 flex flex-col items-center justify-center animate-fade-in">
                             <Loader2 className="animate-spin text-white mb-2" size={24} />
                             <span className="text-[10px] text-white font-bold tracking-widest uppercase">Enhancing...</span>
                         </div>
                     )}
                </div>
                
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <div className="text-[10px] font-bold tracking-widest uppercase mb-1 opacity-80">{tool.type}</div>
                    <div className="font-serif font-bold text-lg leading-tight">{tool.name}</div>
                </div>

                <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100">
                    <button 
                        onClick={() => onRemoveTool(tool.id)}
                        disabled={enhancingToolId === tool.id}
                        className="bg-white/90 dark:bg-espresso-800/90 backdrop-blur p-2 rounded-full text-red-500 shadow-sm hover:scale-110 transition-transform"
                        title="Remove Tool"
                    >
                        <Trash2 size={16} />
                    </button>
                     <button 
                        onClick={() => handleEnhanceTool(tool)}
                        disabled={enhancingToolId === tool.id}
                        className="bg-white/90 dark:bg-espresso-800/90 backdrop-blur p-2 rounded-full text-accent-gold shadow-sm hover:scale-110 transition-transform"
                        title="Enhance Photo"
                    >
                        <Wand2 size={16} />
                    </button>
                </div>
            </Card>
        ))}
        
        <button 
            onClick={() => setIsAdding(true)}
            className="aspect-square rounded-[2rem] border-2 border-dashed border-sand-200 dark:border-espresso-700 flex flex-col items-center justify-center text-sand-400 dark:text-espresso-500 gap-3 hover:bg-sand-50 dark:hover:bg-espresso-800/50 hover:border-sand-300 dark:hover:border-espresso-600 transition-all hover:-translate-y-1 active:scale-95 group"
        >
            <div className="w-12 h-12 rounded-full bg-sand-100 dark:bg-espresso-800 flex items-center justify-center text-sand-500 dark:text-espresso-400 group-hover:bg-sand-200 dark:group-hover:bg-espresso-700 transition-colors">
                <Plus size={24} />
            </div>
            <span className="font-medium text-sm">Add Gear</span>
        </button>
      </div>

      {isAdding && !isManualEntry && renderAddModal()}
      {isManualEntry && renderManualEntryModal()}
    </div>
  );
};
