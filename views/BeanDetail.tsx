
import React, { useState } from 'react';
import { CoffeeBean, BrewLog, RoastLevel } from '../types';
import { Button, Card } from '../components/UIComponents';
import { ChevronLeft, Coffee, Archive, RotateCcw, Pencil, Save, X, Calendar, Wand2, Sparkles, Loader2 } from 'lucide-react';
import { enhanceImage } from '../services/geminiService';

interface BeanDetailProps {
  bean: CoffeeBean;
  logs: BrewLog[];
  onBack: () => void;
  onBrew: () => void;
  onArchive: () => void;
  onUnarchive: () => void;
  onUpdate: (updatedBean: CoffeeBean) => void;
}

export const BeanDetailView: React.FC<BeanDetailProps> = ({ bean, logs, onBack, onBrew, onArchive, onUnarchive, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<CoffeeBean>>({
    name: bean.name,
    roaster: bean.roaster,
    origin: bean.origin,
    roastLevel: bean.roastLevel,
    process: bean.process,
    roastDate: bean.roastDate
  });

  // Image Edit State
  const [isImageEditing, setIsImageEditing] = useState(false);
  const [imagePrompt, setImagePrompt] = useState('');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  const averageRating = logs.length > 0 
    ? (logs.reduce((acc, log) => acc + log.rating, 0) / logs.length).toFixed(1)
    : 'New';

  const handleSave = () => {
    onUpdate({ ...bean, ...editForm } as CoffeeBean);
    setIsEditing(false);
  };

  const handleImageEnhance = async () => {
    if (!bean.imageUrl) return;
    setIsGeneratingImage(true);
    try {
        // Pass full URL or Data URL. Service handles normalization.
        const newImageBase64 = await enhanceImage(bean.imageUrl, imagePrompt, bean.origin);
        
        onUpdate({
            ...bean,
            imageUrl: `data:image/jpeg;base64,${newImageBase64}`
        });
        setIsImageEditing(false);
        setImagePrompt('');
    } catch (e) {
        console.error(e);
        alert("Failed to generate image. Remote images might be blocked by CORS.");
    } finally {
        setIsGeneratingImage(false);
    }
  };

  const getDaysSinceRoast = (dateStr?: string) => {
    if (!dateStr) return null;
    const diff = new Date().getTime() - new Date(dateStr).getTime();
    const days = Math.floor(diff / (1000 * 3600 * 24));
    return days;
  };

  return (
    <div className="h-full bg-cream dark:bg-espresso-950 pt-safe flex flex-col animate-fade-in relative overflow-hidden">
        
      {/* Hero Image Background - z-0 */}
      <div className="absolute top-0 left-0 right-0 h-[45vh] z-0 group">
         {bean.imageUrl && <img src={bean.imageUrl} alt={bean.name} className="w-full h-full object-cover transition-transform duration-700" />}
         <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-cream dark:to-espresso-950" />
         <div className="absolute inset-0 bg-gradient-to-t from-cream dark:from-espresso-950 via-cream/60 dark:via-espresso-950/60 to-transparent" />
      </div>

      {/* Interactive Layer - z-20 - Explicitly places button above the content scrollview */}
      <div className="absolute top-0 left-0 right-0 h-[45vh] z-20 pointer-events-none">
        {!bean.archived && !isEditing && (
             <button 
                onClick={() => setIsImageEditing(true)}
                className="absolute bottom-6 right-6 p-3 bg-black/40 backdrop-blur-md rounded-full text-white/90 hover:bg-accent-gold hover:text-white transition-all shadow-lg border border-white/10 active:scale-95 pointer-events-auto"
                title="Edit Photo with AI"
             >
                 <Wand2 size={20} />
             </button>
         )}
      </div>

      <div className="relative z-10 flex flex-col h-full">
          {/* Header */}
          <div className="px-6 py-4 flex items-center justify-between shrink-0">
            <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/80 dark:bg-espresso-800/80 backdrop-blur-md shadow-sm text-espresso-900 dark:text-sand-100 hover:scale-105 transition-transform">
                <ChevronLeft size={20} />
            </button>
             {bean.archived && (
                <span className="px-3 py-1 bg-espresso-900 dark:bg-sand-200 text-white dark:text-espresso-900 text-[10px] font-bold uppercase tracking-widest rounded-full">Archived</span>
             )}
             {!isEditing && !bean.archived && (
               <button onClick={() => setIsEditing(true)} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/80 dark:bg-espresso-800/80 backdrop-blur-md shadow-sm text-espresso-900 dark:text-sand-100 hover:scale-105 transition-transform">
                 <Pencil size={18} />
               </button>
             )}
          </div>

          {/* Content Scrollable Area */}
          <div className="flex-1 overflow-y-auto px-6 pb-32 no-scrollbar mt-[15vh]">
            
            {isEditing ? (
              <div className="bg-white/80 dark:bg-espresso-900/80 backdrop-blur-xl p-6 rounded-[2rem] shadow-glass space-y-4 animate-scale-in">
                  <h2 className="text-xl font-serif text-espresso-900 dark:text-sand-50 mb-4">Edit Bean</h2>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500">Coffee Name</label>
                    <input 
                      type="text" 
                      value={editForm.name} 
                      onChange={e => setEditForm({...editForm, name: e.target.value})}
                      className="w-full p-3 bg-sand-50 dark:bg-espresso-800 rounded-xl border border-sand-200 dark:border-espresso-700 text-espresso-900 dark:text-sand-100 font-serif text-lg outline-none focus:border-espresso-900 dark:focus:border-sand-200"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500">Roaster</label>
                    <input 
                      type="text" 
                      value={editForm.roaster} 
                      onChange={e => setEditForm({...editForm, roaster: e.target.value})}
                      className="w-full p-3 bg-sand-50 dark:bg-espresso-800 rounded-xl border border-sand-200 dark:border-espresso-700 text-espresso-900 dark:text-sand-100 outline-none focus:border-espresso-900 dark:focus:border-sand-200"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500">Origin</label>
                    <input 
                      type="text" 
                      value={editForm.origin} 
                      onChange={e => setEditForm({...editForm, origin: e.target.value})}
                      className="w-full p-3 bg-sand-50 dark:bg-espresso-800 rounded-xl border border-sand-200 dark:border-espresso-700 text-espresso-900 dark:text-sand-100 outline-none focus:border-espresso-900 dark:focus:border-sand-200"
                    />
                  </div>

                  <div className="space-y-1">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500">Roast Date</label>
                     <input 
                       type="date" 
                       value={editForm.roastDate || ''} 
                       onChange={e => setEditForm({...editForm, roastDate: e.target.value})}
                       className="w-full p-3 bg-sand-50 dark:bg-espresso-800 rounded-xl border border-sand-200 dark:border-espresso-700 text-espresso-900 dark:text-sand-100 outline-none focus:border-espresso-900 dark:focus:border-sand-200"
                     />
                  </div>

                  <div className="space-y-1">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500">Roast Level</label>
                     <select 
                       value={editForm.roastLevel} 
                       onChange={e => setEditForm({...editForm, roastLevel: e.target.value as RoastLevel})}
                       className="w-full p-3 bg-sand-50 dark:bg-espresso-800 rounded-xl border border-sand-200 dark:border-espresso-700 text-espresso-900 dark:text-sand-100 outline-none focus:border-espresso-900 dark:focus:border-sand-200 appearance-none"
                     >
                        {Object.values(RoastLevel).map(level => (
                           <option key={level} value={level}>{level}</option>
                        ))}
                     </select>
                  </div>

                   <div className="flex gap-2 pt-4">
                      <Button onClick={() => setIsEditing(false)} variant="secondary" className="flex-1 justify-center py-3">Cancel</Button>
                      <Button onClick={handleSave} className="flex-1 justify-center py-3">Save</Button>
                   </div>
              </div>
            ) : (
              <>
                <div className="mb-8">
                    <span className="inline-block px-3 py-1 bg-accent-rust/10 text-accent-rust rounded-full text-[10px] font-bold tracking-widest uppercase mb-4 border border-accent-rust/20">
                        {bean.roastLevel} Roast
                    </span>
                    <h1 className="text-4xl font-serif text-espresso-900 dark:text-sand-50 leading-tight mb-2">{bean.name}</h1>
                    <p className="text-espresso-500 dark:text-sand-300 font-medium tracking-wide uppercase text-xs mb-6">{bean.roaster}</p>
                    
                    <div className="flex flex-wrap gap-2 mb-6">
                        {bean.tastingNotes.map(note => (
                            <span key={note} className="px-3 py-1.5 bg-sand-100 dark:bg-espresso-800 rounded-lg text-xs font-medium text-espresso-800 dark:text-sand-200">
                                {note}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <Card variant="flat" className="p-4 flex flex-col items-center justify-center bg-white dark:bg-espresso-800 border-sand-100 dark:border-espresso-700">
                        <span className="text-3xl font-serif text-espresso-900 dark:text-sand-50 mb-1">{logs.length}</span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500">Total Brews</span>
                    </Card>
                    <Card variant="flat" className="p-4 flex flex-col items-center justify-center bg-white dark:bg-espresso-800 border-sand-100 dark:border-espresso-700">
                        <span className="text-3xl font-serif text-espresso-900 dark:text-sand-50 mb-1">{averageRating}<span className="text-lg text-accent-gold">★</span></span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500">Avg Rating</span>
                    </Card>
                </div>

                {/* Meta Details */}
                <div className="space-y-4 mb-8">
                    <div className="flex justify-between items-center py-3 border-b border-sand-100 dark:border-espresso-800">
                        <span className="text-sm text-espresso-400 dark:text-espresso-500 font-medium">Origin</span>
                        <span className="text-sm text-espresso-900 dark:text-sand-100 font-bold">{bean.origin}</span>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-sand-100 dark:border-espresso-800">
                        <span className="text-sm text-espresso-400 dark:text-espresso-500 font-medium">Process</span>
                        <span className="text-sm text-espresso-900 dark:text-sand-100 font-bold">{bean.process || 'Unknown'}</span>
                    </div>
                     <div className="flex justify-between items-center py-3 border-b border-sand-100 dark:border-espresso-800">
                        <span className="text-sm text-espresso-400 dark:text-espresso-500 font-medium">Roast Date</span>
                        <div className="text-right">
                          <span className="text-sm text-espresso-900 dark:text-sand-100 font-bold block">
                              {bean.roastDate ? new Date(bean.roastDate).toLocaleDateString() : 'Unknown'}
                          </span>
                          {bean.roastDate && (
                              <span className="text-[10px] text-accent-rust font-medium uppercase tracking-wider">
                                  {getDaysSinceRoast(bean.roastDate)} days ago
                              </span>
                          )}
                        </div>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-sand-100 dark:border-espresso-800">
                        <span className="text-sm text-espresso-400 dark:text-espresso-500 font-medium">Date Added</span>
                        <span className="text-sm text-espresso-900 dark:text-sand-100 font-bold">{new Date(bean.dateAdded).toLocaleDateString()}</span>
                    </div>
                </div>
              </>
            )}

          </div>
      </div>

      {/* Floating Action Bar */}
      {!isEditing && !isImageEditing && (
        <div className="fixed bottom-0 left-0 right-0 p-6 pb-safe bg-gradient-to-t from-cream via-cream to-transparent dark:from-espresso-950 dark:via-espresso-950 dark:to-transparent z-20">
           <div className="flex flex-col gap-3">
               {!bean.archived ? (
                   <>
                      <Button onClick={onBrew} className="w-full h-14 text-lg shadow-xl flex items-center justify-center gap-2">
                          <Coffee size={20} /> Brew Now
                      </Button>
                      <Button onClick={onArchive} variant="ghost" className="w-full text-espresso-400 hover:text-red-500 hover:bg-red-50 dark:text-espresso-500 dark:hover:bg-espresso-800">
                          <Archive size={16} className="mr-2" /> Finish Bag & Archive
                      </Button>
                   </>
               ) : (
                   <Button onClick={onUnarchive} variant="secondary" className="w-full h-14 flex items-center justify-center gap-2">
                       <RotateCcw size={18} /> Revive to Rotation
                   </Button>
               )}
           </div>
        </div>
      )}

      {/* Image Editing Modal - INLINED */}
      {isImageEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsImageEditing(false)} />
            <div className="bg-white dark:bg-espresso-900 w-full max-w-sm rounded-[2rem] shadow-2xl p-6 relative z-10 animate-scale-in">
                <h3 className="text-xl font-serif text-espresso-900 dark:text-sand-50 mb-2 flex items-center gap-2">
                    <Sparkles className="text-accent-gold" size={20} />
                    Edit Bean Photo
                </h3>
                <p className="text-xs text-espresso-500 dark:text-sand-300 mb-4 leading-relaxed">
                    Leave blank to automatically enhance the background inspired by the <strong>{bean.origin}</strong> region, or type a custom prompt.
                </p>
                
                <textarea
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    placeholder={`e.g., 'On a rustic wooden table', or leave blank for a ${bean.origin} theme...`}
                    className="w-full h-24 bg-sand-50 dark:bg-espresso-800 rounded-xl p-4 text-sm outline-none border border-sand-200 dark:border-espresso-700 focus:border-accent-gold dark:focus:border-accent-gold transition-colors mb-4 resize-none text-espresso-900 dark:text-sand-100 placeholder:text-espresso-300 dark:placeholder:text-espresso-500"
                    autoFocus
                />

                <div className="flex gap-3">
                    <Button variant="secondary" onClick={() => setIsImageEditing(false)} className="flex-1">
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleImageEnhance} 
                        disabled={isGeneratingImage} 
                        className="flex-1 flex items-center justify-center gap-2"
                    >
                        {isGeneratingImage ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                        {imagePrompt.trim() ? 'Generate Custom' : 'Auto Enhance'}
                    </Button>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};
