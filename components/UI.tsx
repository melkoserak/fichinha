import React from 'react';
import { UI_CONSTANTS } from '../constants';

// --- BUTTONS ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, variant = 'primary', fullWidth = true, className = '', ...props 
}) => {
  const baseStyles = `${UI_CONSTANTS.TOUCH_TARGET_SIZE} ${UI_CONSTANTS.BORDER_RADIUS} font-bold text-lg transition-transform active:scale-95 flex items-center justify-center`;
  
  const variants = {
    primary: 'bg-brand-black text-white shadow-md hover:bg-gray-800',
    secondary: 'bg-white text-brand-black border-2 border-brand-black shadow-hard',
    outline: 'bg-transparent text-brand-black border-2 border-brand-black'
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// --- INPUTS ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, error, icon, className, ...props }) => {
  return (
    <div className={`mb-4 w-full ${className}`}>
      <label className="block text-brand-black font-semibold mb-2 text-lg">
        {label}
      </label>
      <div className="relative">
        <input
          className={`w-full ${UI_CONSTANTS.TOUCH_TARGET_SIZE} ${UI_CONSTANTS.BORDER_RADIUS} ${UI_CONSTANTS.INPUT_PADDING} bg-white border-2 border-brand-black text-brand-black text-lg focus:outline-none focus:ring-2 focus:ring-brand-black/50`}
          {...props}
        />
        {icon && (
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-brand-black">
            {icon}
          </div>
        )}
      </div>
      {error && <p className="text-red-600 text-sm mt-1 font-bold">{error}</p>}
    </div>
  );
};

// --- CARD ---
export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white border-2 border-brand-black ${UI_CONSTANTS.BORDER_RADIUS} p-6 shadow-hard ${className}`}>
      {children}
    </div>
  );
};

// --- ICONS (Simple SVGs) ---
export const Icons = {
  Back: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Money: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Calculator: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="4" y="2" width="16" height="20" rx="2"/>
      <line x1="8" y1="6" x2="16" y2="6"/>
      <line x1="16" y1="14" x2="16" y2="14"/>
      <line x1="16" y1="18" x2="16" y2="18"/>
      <line x1="12" y1="18" x2="12" y2="18"/>
      <line x1="8" y1="18" x2="8" y2="18"/>
      <line x1="12" y1="14" x2="12" y2="14"/>
      <line x1="8" y1="14" x2="8" y2="14"/>
    </svg>
  ),
  Chart: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="20" x2="18" y2="10"/>
      <line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  ),
  Check: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  ArrowRight: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Logo: () => (
    <div className="flex items-center gap-2">
      <span className="text-2xl">👍</span>
      <span className="font-black text-xl tracking-tight">Fichinha</span>
    </div>
  )
};

// --- HEADER ---
export const Header: React.FC<{ title?: string; onBack?: () => void; showLogo?: boolean }> = ({ title, onBack, showLogo }) => {
  return (
    <header className="flex items-center p-6 pb-2">
      {onBack && (
        <button onClick={onBack} className="mr-4 p-2 -ml-2 rounded-full hover:bg-black/5" aria-label="Voltar">
          <Icons.Back />
        </button>
      )}
      {showLogo && <Icons.Logo />}
      {title && <h1 className="text-xl font-bold ml-2">{title}</h1>}
    </header>
  );
};