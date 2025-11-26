

import React, { useState, useEffect, useRef } from 'react';
import { Recipe, BrewLog, CoffeeBean, TasteProfile } from '../types';
import { Button, FileInput } from '../components/UIComponents';
import { Play, Pause, RotateCcw, Check, ChevronLeft, ChevronRight, Droplets, Thermometer, Star, Camera, X, Loader2, RefreshCw } from 'lucide-react';
import { enhanceImage } from '../services/geminiService';

interface BrewSessionProps {
  recipe: Recipe;
  bean: CoffeeBean;
  onFinish: (log: BrewLog) => void;
  onBack: () => void;
  startCompleted?: boolean;
}

type StepType = 'pour' | 'wait' | 'stir' | 'serve' | 'press';

const getStepType = (instruction: string): StepType => {
  const lower = instruction.toLowerCase();
  if (lower.includes('press') || lower.includes('plunge') || lower.includes('push') || lower.includes('cap')) return 'press';
  if (lower.includes('stir') || lower.includes('swirl') || lower.includes('agitate') || lower.includes('mix') || lower.includes('break')) return 'stir';
  if (lower.includes('pour') || lower.includes('add') || lower.includes('water') || lower.includes('wet') || lower.includes('rinse') || lower.includes('bloom') || lower.includes('circle')) return 'pour';
  if (lower.includes('serve') || lower.includes('enjoy') || lower.includes('drink') || lower.includes('cup')) return 'serve';
  return 'wait'; // default
};

const StepVisual: React.FC<{ type: StepType; isActive: boolean }> = ({ type, isActive }) => {
  // Use currentColor for stroke to adapt to text color (dark mode friendly)
  const accentColor = "#C69C6D"; // Gold
  const liquidColor = "#A85740"; // Rust

  const commonProps = {
    viewBox: "0 0 100 100",
    className: "w-48 h-48 transition-all duration-500", // Larger native size
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <div className={`text-espresso-900 dark:text-sand-200 ${isActive ? 'text-espresso-900 dark:text-sand-50 scale-105' : 'text-sand-200 dark:text-espresso-700 scale-100'} transition-all duration-500`}>
        {type === 'pour' && (
            <svg {...commonProps}>
            <g className={`transition-transform duration-700 origin-[80px_20px] ${isActive ? 'rotate-[-15deg]' : 'rotate-0'}`}>
                <path d="M85 25C85 25 95 25 95 40C95 50 80 60 80 60" stroke="currentColor" strokeWidth="2.5"/>
                <path d="M40 30H70V70C70 78 62 85 55 85C48 85 40 78 40 70V30Z" stroke="currentColor" strokeWidth="2.5"/>
                <path d="M40 30L20 45" stroke="currentColor" strokeWidth="2.5"/>
            </g>
            <path d="M20 45V85" stroke={liquidColor} strokeWidth="3" strokeDasharray="4 4" className={`transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
                {isActive && <animate attributeName="stroke-dashoffset" from="0" to="-8" dur="0.3s" repeatCount="indefinite" />}
            </path>
            <path d="M10 85H90" stroke="currentColor" strokeWidth="2" />
            <path d="M20 85L30 100H70L80 85" stroke="currentColor" strokeWidth="2" opacity="0.5" />
            <g className={`transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
                <circle cx="20" cy="85" r="3" stroke={liquidColor} strokeWidth="1">
                    <animate attributeName="r" values="1;8" dur="1s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;0" dur="1s" repeatCount="indefinite" />
                </circle>
            </g>
            </svg>
        )}

        {type === 'press' && (
             <svg {...commonProps}>
                <path d="M30 20H70V90H30V20Z" stroke="currentColor" strokeWidth="3" />
                <path d="M30 80H70" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" opacity="0.5" />
                <g className={isActive ? "animate-[bounce_3s_infinite]" : ""}>
                    <path d="M50 10V35" stroke="currentColor" strokeWidth="4" />
                    <path d="M35 10H65" stroke="currentColor" strokeWidth="4" />
                    <path d="M32 35H68" stroke="currentColor" strokeWidth="4" />
                </g>
                {isActive && (
                    <g stroke={accentColor} strokeWidth="2" opacity="0.8">
                        <path d="M20 40V60M20 60L15 55M20 60L25 55" />
                        <path d="M80 40V60M80 60L75 55M80 60L85 55" />
                    </g>
                )}
            </svg>
        )}

        {type === 'stir' && (
            <svg {...commonProps}>
                <path d="M25 30H75V70C75 83.8071 63.8071 95 50 95C36.1929 95 25 83.8071 25 70V30Z" stroke="currentColor" strokeWidth="3"/>
                <ellipse cx="50" cy="30" rx="25" ry="5" stroke="currentColor" strokeWidth="1" opacity="0.3" />
                <g className={isActive ? "origin-[50px_30px] animate-[spin_2s_linear_infinite]" : ""}>
                    <path d="M50 10V60" stroke="currentColor" strokeWidth="3" />
                    <circle cx="50" cy="65" r="6" stroke="currentColor" strokeWidth="3" />
                </g>
                {isActive && (
                    <path d="M35 50C35 50 40 45 50 45C60 45 65 50 65 50" stroke={accentColor} strokeWidth="2" strokeDasharray="2 2" className="animate-pulse" />
                )}
            </svg>
        )}

        {type === 'wait' && (
            <svg {...commonProps}>
                <path d="M20 20L45 70H55L80 20H20Z" stroke="currentColor" strokeWidth="3" />
                <path d="M30 80H70V90C70 95 65 100 60 100H40C35 100 30 95 30 90V80Z" stroke="currentColor" strokeWidth="3" opacity="0.5"/>
                <path d="M50 70V80" stroke={liquidColor} strokeWidth="4" strokeLinecap="round" className={`transition-opacity ${isActive ? 'opacity-100' : 'opacity-0'}`}>
                    {isActive && <animate attributeName="d" values="M50 70V72; M50 70V90" dur="1.5s" repeatCount="indefinite" />}
                    {isActive && <animate attributeName="opacity" values="0;1;0" dur="1.5s" repeatCount="indefinite" />}
                </path>
                <g stroke={accentColor} strokeWidth="2" opacity={isActive ? "0.8" : "0"}>
                    <path d="M35 10C35 10 38 5 40 10" className={isActive ? "animate-[pulse_2s_infinite]" : ""} />
                    <path d="M50 5C50 5 53 0 55 5" className={isActive ? "animate-[pulse_2s_infinite] delay-300" : ""} />
                    <path d="M65 10C65 10 68 5 70 10" className={isActive ? "animate-[pulse_2s_infinite] delay-700" : ""} />
                </g>
            </svg>
        )}

        {type === 'serve' && (
             <svg {...commonProps}>
                <path d="M20 85H80" stroke="currentColor" strokeWidth="3" />
                <path d="M25 45H75V75C75 80.5228 70.5228 85 65 85H35C29.4772 85 25 80.5228 25 75V45Z" stroke="currentColor" strokeWidth="3"/>
                <path d="M75 50H82C84.7614 50 87 52.2386 87 55V65C87 67.7614 84.7614 70 82 70H75" stroke="currentColor" strokeWidth="3"/>
                <g className={isActive ? "animate-[pulse_3s_infinite]" : ""} stroke={accentColor} strokeWidth="1.5">
                    <path d="M50 30C50 30 45 25 45 20C45 15 50 15 50 20C50 15 55 15 55 20C55 25 50 30 50 30Z" opacity="0.8">
                        <animate attributeName="transform" values="translate(0,0); translate(0,-10)" dur="3s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.8;0" dur="3s" repeatCount="indefinite" />
                    </path>
                    <path d="M65 25C65 25 60 20 60 15C60 10 65 10 65 15C65 10 70 10 70 15C70 20 65 25 65 25Z" opacity="0.6">
                        <animate attributeName="transform" values="translate(0,0); translate(0,-10)" dur="3s" begin="1s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.6;0" dur="3s" begin="1s" repeatCount="indefinite" />
                    </path>
                </g>
            </svg>
        )}
    </div>
  );
};

export const BrewSession: React.FC<BrewSessionProps> = ({ recipe, bean, onFinish, onBack, startCompleted = false }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0); // Cumulative brew time
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(startCompleted);
  const [showSurvey, setShowSurvey] = useState(false);
  
  // Camera State
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Survey State
  const [rating, setRating] = useState(0);
  const [notes, setNotes] = useState('');
  const [brewImage, setBrewImage] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [tasteProfile, setTasteProfile] = useState<TasteProfile>({
    acidity: 3,
    sweetness: 3,
    body: 3,
    bitterness: 3,
    finish: 3
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Sound effect
  useEffect(() => {
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3');
  }, []);

  // Camera handling
  useEffect(() => {
    if (isCameraOpen) {
        startCamera();
    } else {
        stopCamera();
    }
    return () => stopCamera();
  }, [isCameraOpen]);

  const startCamera = async () => {
    try {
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
      setIsCameraOpen(false);
      alert("Unable to access camera. Please use the upload button.");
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
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.85);
        // Remove prefix for internal handling
        const base64Data = base64.split(',')[1];
        handleBrewImageSelect(base64Data);
        setIsCameraOpen(false);
      }
    }
  };

  // Timer Interval Logic
  useEffect(() => {
    let interval: any;
    
    if (isActive) {
      interval = setInterval(() => {
        setTotalSeconds(prev => prev + 1);
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isActive]);

  // Step Progression Logic based on Cumulative Time
  useEffect(() => {
    if (startCompleted || isCompleted) return; // Don't run timer logic if already done
    
    const currentStep = recipe.steps[currentStepIndex];
    if (!currentStep) return;

    // Check if totalSeconds has reached the END time of the current step
    if (totalSeconds >= currentStep.time) {
        if (currentStepIndex < recipe.steps.length - 1) {
             // Move to next step
             setCurrentStepIndex(prev => prev + 1);
             if (audioRef.current) audioRef.current.play().catch(() => {});
        } else if (!isCompleted) {
             // Finish
             setIsActive(false);
             setIsCompleted(true);
             if (audioRef.current) audioRef.current.play().catch(() => {});
        }
    }
  }, [totalSeconds, currentStepIndex, recipe, isCompleted, startCompleted]);

  const toggleTimer = () => setIsActive(!isActive);
  
  const handleNextStep = () => {
    if (currentStepIndex < recipe.steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
      // Optional: Fast forward timer to start of next step?
      // Let's keep timer running as is to respect manual override
    } else {
      setIsActive(false);
      setIsCompleted(true);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
      // Rewind timer to start of NEW current step (which was the end of the previous one)
      const prevStepEnd = currentStepIndex > 1 ? recipe.steps[currentStepIndex - 2].time : 0;
      setTotalSeconds(prevStepEnd);
    } else {
        // Reset to start
        setTotalSeconds(0);
        setIsActive(false);
    }
  };

  const handleResetStep = () => {
    setIsActive(false);
    // Reset time to the START of the current step
    const prevStepEnd = currentStepIndex > 0 ? recipe.steps[currentStepIndex - 1].time : 0;
    setTotalSeconds(prevStepEnd);
  };

  const handleLogSubmit = () => {
    const newLog: BrewLog = {
        id: crypto.randomUUID(),
        beanId: bean.id,
        date: new Date().toISOString(),
        recipe: recipe,
        rating: rating,
        notes: notes,
        tasteProfile: tasteProfile,
        imageUrl: brewImage || undefined
    };
    onFinish(newLog);
  };

  const handleBrewImageSelect = async (base64: string) => {
    // Show raw image immediately
    setBrewImage(`data:image/jpeg;base64,${base64}`);
    setIsEnhancing(true);

    try {
        const prompt = "Edit this image. Keep the coffee cup in the foreground exactly as it is. Replace the background with a beautiful, warm coffee shop setting. Soft, cinematic lighting. High-end food photography aesthetic.";
        const enhancedBase64 = await enhanceImage(base64, prompt);
        setBrewImage(`data:image/jpeg;base64,${enhancedBase64}`);
    } catch (error) {
        console.error("Failed to enhance brew image", error);
        // We keep the original if enhancement fails
    } finally {
        setIsEnhancing(false);
    }
  };

  const SliderInput = ({ label, value, onChange }: { label: string, value: number, onChange: (v: number) => void }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-xs uppercase tracking-widest text-espresso-500 dark:text-espresso-400 font-bold">
        <span>{label}</span>
        <span>{value}/5</span>
      </div>
      <input 
        type="range" 
        min="1" 
        max="5" 
        step="1" 
        value={value} 
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-2 bg-sand-100 dark:bg-espresso-700 rounded-lg appearance-none cursor-pointer accent-espresso-900 dark:accent-sand-100"
      />
    </div>
  );

  if (isCameraOpen) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col font-sans animate-fade-in">
         {/* Hidden Canvas for capture */}
        <canvas ref={canvasRef} className="hidden" />

        <div className="absolute top-0 left-0 right-0 p-6 z-20 flex justify-between items-start pt-safe">
            <button onClick={() => setIsCameraOpen(false)} className="w-10 h-10 flex items-center justify-center bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-colors">
            <X size={20} />
            </button>
            <div className="px-5 py-2 bg-black/40 backdrop-blur-md rounded-full text-white/90 text-xs font-bold tracking-widest uppercase border border-white/10">
                Brew Capture
            </div>
            <div className="w-10" />
        </div>

        <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-neutral-900">
             <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover"
            />
        </div>

        <div className="h-40 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center pb-safe relative z-40">
             <button 
                onClick={capturePhoto}
                className="w-20 h-20 rounded-full border-[4px] border-white/30 flex items-center justify-center transition-all duration-300 active:scale-90"
            >
                <div className="w-[68px] h-[68px] bg-white rounded-full transition-all duration-200 hover:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.3)]" />
            </button>
        </div>
      </div>
    );
  }

  if (showSurvey) {
    return (
      <div className="h-full bg-cream dark:bg-espresso-950 pt-safe flex flex-col p-6 animate-fade-in overflow-y-auto pb-32 relative">
        <header className="mb-6">
            <h2 className="text-3xl font-serif text-espresso-900 dark:text-sand-50">Taste Log</h2>
            <p className="text-espresso-500 dark:text-sand-300">How was the cup?</p>
        </header>

        <div className="space-y-8">
            <div className="flex justify-center gap-4 py-4">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button 
                        key={star} 
                        onClick={() => setRating(star)}
                        className="transition-transform active:scale-90 focus:outline-none"
                    >
                        <Star 
                            size={40} 
                            fill={star <= rating ? "#C69C6D" : "none"} 
                            stroke={star <= rating ? "#C69C6D" : "#D5CEC5"} 
                            strokeWidth={1.5}
                        />
                    </button>
                ))}
            </div>

             <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-espresso-500 dark:text-sand-300 font-bold ml-2">Capture Result</label>
                {brewImage ? (
                    <div className="relative w-full h-48 rounded-2xl overflow-hidden border border-sand-200 dark:border-espresso-700 shadow-sm group">
                        <img src={brewImage} alt="Brew Result" className={`w-full h-full object-cover transition-all duration-700 ${isEnhancing ? 'blur-sm grayscale scale-105' : 'blur-0 grayscale-0 scale-100'}`} />
                        
                        {isEnhancing && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 backdrop-blur-sm z-10 animate-fade-in">
                                <Loader2 className="animate-spin text-white mb-2" size={32} />
                                <span className="text-white text-xs font-bold tracking-widest uppercase shadow-sm">Enhancing Photo...</span>
                            </div>
                        )}

                        <button 
                            onClick={() => setBrewImage(null)}
                            className="absolute top-2 right-2 p-2 bg-espresso-900/50 text-white rounded-full hover:bg-espresso-900/70 transition-colors backdrop-blur-sm z-20"
                            disabled={isEnhancing}
                        >
                            <X size={16} />
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3">
                         <button 
                            onClick={() => setIsCameraOpen(true)}
                            className="h-32 rounded-2xl border-2 border-dashed border-sand-200 dark:border-espresso-700 flex flex-col items-center justify-center text-sand-300 dark:text-espresso-600 gap-2 hover:bg-sand-50 dark:hover:bg-espresso-900 hover:border-accent-gold transition-all group"
                         >
                            <Camera size={24} className="group-hover:text-accent-gold transition-colors" />
                            <span className="text-xs font-bold uppercase tracking-widest group-hover:text-accent-gold transition-colors">Camera</span>
                         </button>

                         <label htmlFor="brew-photo" className="h-32 rounded-2xl border-2 border-dashed border-sand-200 dark:border-espresso-700 flex flex-col items-center justify-center text-sand-300 dark:text-espresso-600 gap-2 hover:bg-sand-50 dark:hover:bg-espresso-900 hover:border-accent-gold transition-all cursor-pointer group">
                            <RefreshCw size={24} className="group-hover:text-accent-gold transition-colors" />
                            <span className="text-xs font-bold uppercase tracking-widest group-hover:text-accent-gold transition-colors">Upload</span>
                            <FileInput id="brew-photo" onFileSelect={handleBrewImageSelect} />
                         </label>
                    </div>
                )}
            </div>

            <div className="bg-white dark:bg-espresso-800 p-6 rounded-[2rem] shadow-sm border border-sand-50 dark:border-espresso-700 space-y-6">
                <SliderInput label="Acidity" value={tasteProfile.acidity} onChange={(v) => setTasteProfile({...tasteProfile, acidity: v})} />
                <SliderInput label="Sweetness" value={tasteProfile.sweetness} onChange={(v) => setTasteProfile({...tasteProfile, sweetness: v})} />
                <SliderInput label="Body" value={tasteProfile.body} onChange={(v) => setTasteProfile({...tasteProfile, body: v})} />
                <SliderInput label="Bitterness" value={tasteProfile.bitterness} onChange={(v) => setTasteProfile({...tasteProfile, bitterness: v})} />
                <SliderInput label="Finish" value={tasteProfile.finish} onChange={(v) => setTasteProfile({...tasteProfile, finish: v})} />
            </div>

            <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-espresso-500 dark:text-sand-300 font-bold ml-2">Tasting Notes</label>
                <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Fruity, chocolaty, dry..."
                    className="w-full bg-white dark:bg-espresso-800 border border-sand-200 dark:border-espresso-700 rounded-2xl p-4 text-espresso-900 dark:text-sand-100 placeholder:text-sand-300 dark:placeholder:text-espresso-500 focus:ring-2 focus:ring-espresso-900/10 outline-none resize-none h-32"
                />
            </div>

            <Button onClick={handleLogSubmit} disabled={rating === 0 || isEnhancing} className="w-full h-14 text-lg shadow-xl">
                {isEnhancing ? 'Enhancing Photo...' : 'Save to Journal'}
            </Button>
        </div>
      </div>
    );
  }

  if (isCompleted) {
    return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-12 animate-fade-in bg-cream dark:bg-espresso-950">
            <div className="relative">
                <div className="absolute inset-0 bg-accent-gold/20 rounded-full blur-2xl opacity-60 animate-pulse-slow"></div>
                <div className="relative w-32 h-32 bg-accent-gold text-white rounded-full flex items-center justify-center shadow-lg transform transition-transform duration-700 hover:scale-105">
                    <Check size={64} strokeWidth={1} />
                </div>
            </div>
            <div className="space-y-4">
                <h2 className="text-5xl font-serif text-espresso-900 dark:text-sand-50">Enjoy.</h2>
                <p className="text-espresso-500 dark:text-sand-200 font-medium">Your {bean.name} is ready.</p>
            </div>
            <div className="w-full max-w-xs space-y-4">
                <Button onClick={() => setShowSurvey(true)} variant="primary" className="w-full h-14 text-base shadow-xl">Log & Rate</Button>
                <Button onClick={onBack} variant="ghost" className="w-full">Skip</Button>
            </div>
        </div>
    );
  }

  const currentStep = recipe.steps[currentStepIndex];
  if (!currentStep) return null;

  const stepType = getStepType(currentStep.instruction);
  
  // Calculate relative times for display
  const currentStepEndTime = currentStep.time;
  const prevStepEndTime = currentStepIndex > 0 ? recipe.steps[currentStepIndex - 1].time : 0;
  const stepDuration = currentStepEndTime - prevStepEndTime;
  
  // How much time is left in this specific step
  // Clamp between 0 and stepDuration
  const timeIntoStep = totalSeconds - prevStepEndTime;
  const timeLeftInStep = Math.max(0, stepDuration - timeIntoStep);

  // Progress bar calculation
  const progress = ((stepDuration - timeLeftInStep) / stepDuration) * 100;
  const clampedProgress = Math.min(Math.max(progress, 0), 100);
  const strokeDashoffset = 879 - (879 * clampedProgress) / 100;

  // Format Total Time
  const totalMins = Math.floor(totalSeconds / 60);
  const totalSecs = totalSeconds % 60;

  return (
    <div className="flex flex-col h-full bg-cream dark:bg-espresso-950 pt-safe relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-sand-200/40 dark:bg-espresso-900/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent-rust/5 dark:bg-accent-rust/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between relative z-10 shrink-0">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-espresso-800 shadow-sm text-espresso-900 dark:text-sand-100 hover:scale-105 transition-transform">
            <ChevronLeft size={20} />
        </button>
        <div className="flex flex-col items-center">
             <span className="text-[10px] font-bold tracking-[0.2em] text-espresso-400 dark:text-espresso-500 uppercase">Step {currentStepIndex + 1} of {recipe.steps.length}</span>
             <span className="text-[10px] text-espresso-300 dark:text-espresso-600 font-medium mt-0.5">Total: {totalMins}:{String(totalSecs).padStart(2, '0')}</span>
        </div>
        <div className="w-10" />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10 min-h-0 space-y-8">
        
        {/* Timer & Visualization */}
        <div className="relative w-[80vw] h-[80vw] max-w-[320px] max-h-[320px] shrink-0 flex items-center justify-center">
            {/* Native-feel Progress Ring */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 transform drop-shadow-xl" viewBox="0 0 300 300">
                <circle cx="150" cy="150" r="140" fill="currentColor" className="opacity-100 text-[#FDFBF8] dark:text-[#2B211E] transition-colors duration-500" /> 
                <circle cx="150" cy="150" r="140" fill="transparent" stroke="currentColor" strokeWidth="2" className="text-sand-100 dark:text-espresso-700 transition-colors duration-500" />
                <circle 
                    cx="150" cy="150" r="140" fill="transparent" stroke="currentColor" strokeWidth="6" 
                    strokeLinecap="round"
                    strokeDasharray="879"
                    strokeDashoffset={isNaN(strokeDashoffset) ? 879 : strokeDashoffset}
                    className="transition-all duration-1000 ease-linear text-espresso-900 dark:text-sand-100"
                />
            </svg>
            
            <div className="flex flex-col items-center z-10 space-y-6">
                <StepVisual type={stepType} isActive={isActive} />
                
                <div className="text-center">
                    <span className="block text-6xl font-serif text-espresso-900 dark:text-sand-50 tabular-nums leading-none tracking-tight mb-2">
                        {Math.floor(timeLeftInStep / 60)}:{String(timeLeftInStep % 60).padStart(2, '0')}
                    </span>
                    <span className={`text-xs font-bold uppercase tracking-[0.3em] transition-colors duration-500 ${isActive ? 'text-accent-rust' : 'text-espresso-400 dark:text-espresso-500'}`}>
                        {isActive ? stepType : 'Paused'}
                    </span>
                </div>
            </div>
        </div>

        {/* Instruction */}
        <div className="w-full max-w-md text-center space-y-4">
            <h3 className="text-xl md:text-2xl font-serif leading-snug text-espresso-900 dark:text-sand-100 px-2 flex items-center justify-center min-h-[3rem]">
                {currentStep.instruction}
            </h3>

            <div className="flex justify-center gap-3">
                 <div className="bg-white/90 dark:bg-espresso-800/90 backdrop-blur-md px-5 py-3 rounded-2xl flex items-center gap-2 shadow-sm border border-sand-100 dark:border-espresso-700">
                    <Droplets size={16} className="text-accent-slate" />
                    <span className="font-bold text-espresso-900 dark:text-sand-100 text-sm">
                        {currentStep.waterAmount ? `${currentStep.waterAmount}g` : '---'}
                    </span>
                </div>
                 <div className="bg-white/90 dark:bg-espresso-800/90 backdrop-blur-md px-5 py-3 rounded-2xl flex items-center gap-2 shadow-sm border border-sand-100 dark:border-espresso-700">
                    <Thermometer size={16} className="text-accent-rust" />
                    <span className="font-bold text-espresso-900 dark:text-sand-100 text-sm">{recipe.temperature}°C</span>
                </div>
            </div>
        </div>
      </div>

      {/* Controls */}
      <div className="px-8 py-8 pb-safe relative z-10 shrink-0">
        <div className="flex items-center justify-center gap-10">
            <button 
                onClick={currentStepIndex === 0 ? handleResetStep : handlePrevStep}
                className="p-5 rounded-full text-espresso-400 dark:text-espresso-500 hover:bg-sand-100 dark:hover:bg-espresso-800 hover:text-espresso-900 dark:hover:text-sand-100 transition-all active:scale-95"
            >
                {currentStepIndex === 0 ? <RotateCcw size={24} /> : <ChevronLeft size={24} />}
            </button>

            <button 
                onClick={toggleTimer} 
                className={`w-24 h-24 rounded-full flex items-center justify-center shadow-float transition-all duration-300 hover:scale-105 active:scale-95 border-4 ${isActive ? 'bg-cream dark:bg-espresso-900 border-sand-100 dark:border-espresso-700 text-espresso-900 dark:text-sand-100' : 'bg-espresso-900 dark:bg-sand-100 border-espresso-900 dark:border-sand-100 text-white dark:text-espresso-900'}`}
            >
                {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
            </button>

            <button 
                onClick={handleNextStep}
                className="p-5 rounded-full text-espresso-400 dark:text-espresso-500 hover:bg-sand-100 dark:hover:bg-espresso-800 hover:text-espresso-900 dark:hover:text-sand-100 transition-all active:scale-95"
            >
               <ChevronRight size={24} />
            </button>
        </div>
      </div>
    </div>
  );
};
