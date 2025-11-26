
import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Zap, Aperture, Wand2, Calendar, ChevronLeft, Save, RefreshCw } from 'lucide-react';
import { FileInput, Button } from '../components/UIComponents';
import { identifyBean, identifyEquipment, enhanceImage } from '../services/geminiService';
import { CoffeeBean, Equipment, RoastLevel } from '../types';

interface ScanProps {
  mode: 'BEAN' | 'TOOL';
  onClose: () => void;
  onBeanIdentified?: (bean: CoffeeBean) => void;
  onToolIdentified?: (tool: Equipment) => void;
}

const BeanReviewStep: React.FC<{
  bean: CoffeeBean;
  onSave: (bean: CoffeeBean) => void;
  onRetake: () => void;
}> = ({ bean, onSave, onRetake }) => {
  const [form, setForm] = useState<CoffeeBean>(bean);

  return (
    <div className="fixed inset-0 bg-cream dark:bg-espresso-950 z-50 flex flex-col animate-slide-up">
      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between pt-safe shrink-0 border-b border-sand-100 dark:border-espresso-800">
        <button onClick={onRetake} className="flex items-center gap-1 text-espresso-500 dark:text-sand-300 hover:text-espresso-900 dark:hover:text-sand-100 transition-colors">
            <ChevronLeft size={20} />
            <span className="text-sm font-medium">Retake</span>
        </button>
        <span className="text-xs font-bold tracking-[0.2em] text-espresso-400 dark:text-espresso-500 uppercase">Verify Details</span>
        <div className="w-16"></div> {/* Spacer for symmetry */}
      </div>

      <div className="flex-1 overflow-y-auto p-6 pb-32 no-scrollbar">
        {/* Image Preview */}
        <div className="w-32 h-32 mx-auto mb-6 rounded-2xl overflow-hidden shadow-lg border-2 border-white dark:border-espresso-700 relative group">
            <img src={form.imageUrl} alt="Scan" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={onRetake} className="p-2 bg-white/20 backdrop-blur rounded-full text-white">
                    <RefreshCw size={16} />
                </button>
            </div>
        </div>

        <div className="text-center mb-8">
            <h2 className="text-2xl font-serif text-espresso-900 dark:text-sand-50 mb-2">Nice Find!</h2>
            <p className="text-espresso-500 dark:text-sand-300 text-sm">We've identified your beans. Please verify the details below.</p>
        </div>

        {/* Roast Date - Highlighted Section */}
        <div className="bg-sand-50 dark:bg-espresso-800 p-5 rounded-2xl border border-sand-200 dark:border-espresso-700 mb-8 shadow-sm">
            <div className="flex items-start gap-4">
                <div className="p-3 bg-accent-rust/10 text-accent-rust rounded-xl shrink-0">
                    <Calendar size={24} />
                </div>
                <div className="flex-1">
                    <label className="block text-sm font-bold text-espresso-900 dark:text-sand-50 mb-1">When was this roasted?</label>
                    <p className="text-xs text-espresso-500 dark:text-sand-300 mb-3 leading-relaxed">
                        Roast dates are often printed on the <strong className="text-espresso-900 dark:text-sand-100">back or bottom</strong> of the bag. 
                        Tracking freshness is key to a perfect brew.
                    </p>
                    <div className="mt-1">
                      <input 
                          type="date"
                          value={form.roastDate || ''}
                          onChange={e => setForm({...form, roastDate: e.target.value})}
                          className="w-full bg-sand-50 dark:bg-espresso-900 border border-sand-200 dark:border-espresso-700 rounded-xl px-4 py-3 text-espresso-900 dark:text-sand-100 outline-none focus:ring-2 focus:ring-accent-rust/20 font-medium" 
                      />
                    </div>
                </div>
            </div>
        </div>

        {/* Other Fields */}
        <div className="space-y-4">
            <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500 ml-1">Bean Name</label>
                <input 
                    type="text" 
                    value={form.name} 
                    onChange={e => setForm({...form, name: e.target.value})}
                    placeholder="e.g. Holler Mountain"
                    className="w-full bg-sand-50 dark:bg-espresso-800 border border-sand-200 dark:border-espresso-700 rounded-xl px-4 py-3 text-espresso-900 dark:text-sand-100 outline-none focus:border-espresso-900 dark:focus:border-sand-200 transition-colors"
                />
            </div>
            
            <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500 ml-1">Roaster</label>
                <input 
                    type="text" 
                    value={form.roaster} 
                    onChange={e => setForm({...form, roaster: e.target.value})}
                    placeholder="e.g. Stumptown"
                    className="w-full bg-sand-50 dark:bg-espresso-800 border border-sand-200 dark:border-espresso-700 rounded-xl px-4 py-3 text-espresso-900 dark:text-sand-100 outline-none focus:border-espresso-900 dark:focus:border-sand-200 transition-colors"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500 ml-1">Origin</label>
                    <input 
                        type="text" 
                        value={form.origin} 
                        onChange={e => setForm({...form, origin: e.target.value})}
                        placeholder="e.g. Ethiopia"
                        className="w-full bg-sand-50 dark:bg-espresso-800 border border-sand-200 dark:border-espresso-700 rounded-xl px-4 py-3 text-espresso-900 dark:text-sand-100 outline-none focus:border-espresso-900 dark:focus:border-sand-200 transition-colors"
                    />
                </div>
                <div className="space-y-1">
                     <label className="text-[10px] font-bold uppercase tracking-widest text-espresso-400 dark:text-espresso-500 ml-1">Roast Level</label>
                     <div className="relative">
                        <select 
                            value={form.roastLevel} 
                            onChange={e => setForm({...form, roastLevel: e.target.value as RoastLevel})}
                            className="w-full bg-sand-50 dark:bg-espresso-800 border border-sand-200 dark:border-espresso-700 rounded-xl px-4 py-3 text-espresso-900 dark:text-sand-100 outline-none focus:border-espresso-900 dark:focus:border-sand-200 appearance-none transition-colors"
                        >
                            {Object.values(RoastLevel).map(level => (
                                <option key={level} value={level}>{level}</option>
                            ))}
                        </select>
                         <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-espresso-400">
                             <ChevronLeft size={16} className="-rotate-90" />
                         </div>
                     </div>
                </div>
            </div>
        </div>
      </div>

      <div className="p-6 pb-safe bg-cream dark:bg-espresso-950 border-t border-sand-100 dark:border-espresso-800 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-20">
          <Button onClick={() => onSave(form)} className="w-full h-14 text-lg shadow-xl flex items-center justify-center gap-2">
              <Save size={20} /> Add to Pantry
          </Button>
      </div>
    </div>
  );
};

export const ScanView: React.FC<ScanProps> = ({ mode, onClose, onBeanIdentified, onToolIdentified }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Processing...");
  const [preview, setPreview] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<boolean>(false);
  const [scannedBean, setScannedBean] = useState<CoffeeBean | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Only start camera if we are NOT reviewing a bean
    if (!scannedBean) {
        startCamera();
    }
    return () => stopCamera();
  }, [scannedBean]);

  const startCamera = async () => {
    try {
      setCameraError(false);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setCameraError(true);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Match canvas size to video size
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.85);
        // Remove prefix for API
        const base64Data = base64.split(',')[1];
        handleImage(base64Data);
      }
    }
  };

  const handleImage = async (base64: string) => {
    stopCamera(); // Stop camera once we have an image
    setPreview(`data:image/jpeg;base64,${base64}`);
    setIsAnalyzing(true);
    
    try {
      if (mode === 'BEAN' && onBeanIdentified) {
        setLoadingMessage("Identifying & Enhancing...");
        // First identify the bean (text model). Then *optionally* try enhancement.
        const partialBean = await identifyBean(base64);

        let finalImageBase64 = base64;
        try {
          // Enhancement uses the image model, which may hit stricter quotas.
          const enhancedImageBase64 = await enhanceImage(base64);
          finalImageBase64 = enhancedImageBase64;
        } catch (enhanceError: any) {
          console.error("Image enhancement failed, falling back to original image:", enhanceError);
          // If enhancement fails (e.g., quota 429), just continue with the original image.
        }

        const newBean: CoffeeBean = {
          id: crypto.randomUUID(),
          name: partialBean.name || 'Unknown Bean',
          roaster: partialBean.roaster || 'Unknown Roaster',
          origin: partialBean.origin || 'Unknown',
          roastLevel: partialBean.roastLevel as any,
          process: partialBean.process || 'Washed',
          tastingNotes: partialBean.tastingNotes || [],
          dateAdded: new Date().toISOString(),
          // Use the enhanced image if available, otherwise fall back to original capture
          imageUrl: `data:image/jpeg;base64,${finalImageBase64}`, 
          archived: false
        };
        
        // Instead of saving immediately, set state to show review screen
        setScannedBean(newBean);

      } else if (mode === 'TOOL' && onToolIdentified) {
        setLoadingMessage("Identifying Gear...");
        const partialTool = await identifyEquipment(base64);
        const newTool: Equipment = {
            id: crypto.randomUUID(),
            name: partialTool.name || 'Unknown Tool',
            type: partialTool.type as any || 'Brewer',
            imageUrl: `data:image/jpeg;base64,${base64}` // Keep original for tools
        };
        onToolIdentified(newTool);
      }
    } catch (error) {
      alert("Failed to identify. Please try again.");
      setPreview(null);
      setScannedBean(null);
      startCamera(); // Restart camera on fail
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRetake = () => {
    setScannedBean(null);
    setPreview(null);
    // Camera will restart due to useEffect dependency on scannedBean
  };

  if (scannedBean && mode === 'BEAN' && onBeanIdentified) {
      return (
        <BeanReviewStep 
            bean={scannedBean} 
            onSave={onBeanIdentified} 
            onRetake={handleRetake} 
        />
      );
  }

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col animate-fade-in font-sans">
      {/* Hidden Canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Header Controls */}
      <div className="absolute top-0 left-0 right-0 p-6 z-20 flex justify-between items-start pt-safe">
        <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-colors">
          <X size={20} />
        </button>
        <div className="px-5 py-2 bg-black/40 backdrop-blur-md rounded-full text-white/90 text-xs font-bold tracking-widest uppercase border border-white/10">
            {mode === 'BEAN' ? 'AI Bean Scanner' : 'Equipment ID'}
        </div>
        <button className="w-10 h-10 flex items-center justify-center bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-colors">
          <Zap size={20} className={isAnalyzing ? 'text-yellow-400' : 'text-white'} />
        </button>
      </div>

      {/* Main Viewport */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-neutral-900">
        {preview ? (
          <img src={preview} className="w-full h-full object-cover" alt="Preview" />
        ) : (
          <div className="relative w-full h-full">
            {cameraError ? (
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-white/60 p-6 text-center">
                    <Camera size={48} className="mb-4 opacity-50" />
                    <p className="text-sm">Camera access denied or unavailable.</p>
                    <p className="text-xs mt-2">Use the upload button below.</p>
                 </div>
            ) : (
                <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className="w-full h-full object-cover"
                />
            )}

            {/* Focus Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="relative w-72 h-96 border border-white/20 rounded-[2rem] overflow-hidden">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-[3px] border-l-[3px] border-accent-gold rounded-tl-xl"></div>
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-[3px] border-r-[3px] border-accent-gold rounded-tr-xl"></div>
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-[3px] border-l-[3px] border-accent-gold rounded-bl-xl"></div>
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-[3px] border-r-[3px] border-accent-gold rounded-br-xl"></div>
                    
                    <div className="w-full h-full flex items-center justify-center">
                        <p className="text-white/50 text-xs tracking-widest uppercase font-medium bg-black/20 px-4 py-1 rounded-full backdrop-blur-sm">Align {mode === 'BEAN' ? 'Bag' : 'Tool'}</p>
                    </div>
                </div>
            </div>
          </div>
        )}
        
        {/* Analyzing Overlay */}
        {isAnalyzing && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xl flex flex-col items-center justify-center z-30 animate-fade-in">
                <div className="relative">
                    <div className="w-20 h-20 border-2 border-white/10 rounded-full"></div>
                    <div className="absolute inset-0 border-t-2 border-accent-gold rounded-full animate-spin"></div>
                    {mode === 'BEAN' ? <Wand2 className="absolute inset-0 m-auto text-white/80" size={24} /> : <Aperture className="absolute inset-0 m-auto text-white/80" size={24} />}
                </div>
                <p className="text-white font-medium mt-6 text-sm tracking-[0.2em] uppercase animate-pulse">{loadingMessage}</p>
            </div>
        )}
      </div>

      {/* Footer Controls */}
      <div className="h-40 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center pb-safe relative z-40">
        <div className="flex items-center gap-10">
             {/* Upload Option */}
            <label 
              htmlFor="scan-input" 
              className="cursor-pointer flex flex-col items-center gap-2 px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
            >
                 <div className="w-7 h-7 border-2 border-white/80 rounded-md border-dashed" />
                 <span className="text-[11px] font-medium tracking-widest uppercase">Upload</span>
                 <FileInput id="scan-input" onFileSelect={(b64) => handleImage(b64)} />
            </label>

            {/* Shutter Button */}
            <button 
                onClick={capturePhoto}
                className="w-20 h-20 rounded-full border-[4px] border-white/30 flex items-center justify-center transition-all duration-300 active:scale-90"
            >
                <div className="w-[68px] h-[68px] bg-white rounded-full transition-all duration-200 hover:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.3)]" />
            </button>

             {/* Placeholder for symmetry or flash toggle */}
             <div className="w-14 h-14" />
        </div>
      </div>
    </div>
  );
};
