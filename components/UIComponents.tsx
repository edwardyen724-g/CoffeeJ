import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'icon';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className = '', 
  ...props 
}) => {
  const baseStyle = "inline-flex items-center justify-center rounded-full font-medium transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none tracking-wide";
  
  // Refined "Editor's Choice" styles
  const variants = {
    primary: "bg-espresso-900 text-white hover:bg-black shadow-lg shadow-espresso-900/20 px-8 py-4 text-sm dark:bg-accent-gold dark:text-espresso-900 dark:hover:bg-white",
    secondary: "bg-sand-100 text-espresso-900 hover:bg-sand-200 px-6 py-4 text-sm dark:bg-espresso-800 dark:text-sand-100 dark:hover:bg-espresso-700",
    outline: "border border-sand-200 text-espresso-900 hover:bg-sand-50 px-6 py-4 text-sm dark:border-espresso-700 dark:text-sand-100 dark:hover:bg-espresso-800",
    ghost: "text-espresso-500 hover:text-espresso-900 hover:bg-sand-50/50 px-4 py-2 text-sm dark:text-sand-300 dark:hover:text-white dark:hover:bg-espresso-800/50",
    icon: "p-3 bg-white text-espresso-900 border border-sand-100 shadow-sm hover:shadow-md dark:bg-espresso-800 dark:text-sand-100 dark:border-espresso-700"
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} disabled={isLoading} {...props}>
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
};

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'glass' | 'flat';
}

export const Card: React.FC<CardProps> = ({ children, className = '', variant = 'default', onClick, ...props }) => {
    
    const variantStyles = {
        default: "bg-white shadow-soft border border-sand-50 dark:bg-espresso-800 dark:border-espresso-700 dark:shadow-none",
        glass: "bg-white/70 backdrop-blur-xl border border-white/40 shadow-glass dark:bg-espresso-900/70 dark:border-white/10",
        flat: "bg-sand-50 border border-transparent dark:bg-espresso-800/50"
    };

    return (
        <div 
            onClick={onClick} 
            className={`rounded-[2rem] overflow-hidden ${variantStyles[variant]} ${onClick ? 'cursor-pointer active:scale-[0.98] transition-transform duration-300 ease-out' : ''} ${className}`}
            {...props}
        >
            {children}
        </div>
    );
};

export const FileInput: React.FC<{ onFileSelect: (base64: string) => void, id: string }> = ({ onFileSelect, id }) => {
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        // Remove data url prefix for Gemini API
        const base64Data = base64.split(',')[1];
        onFileSelect(base64Data);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <input 
      type="file" 
      accept="image/*" 
      capture="environment" 
      className="hidden" 
      id={id}
      onChange={handleFile}
    />
  );
};