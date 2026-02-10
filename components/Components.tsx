import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost', isLoading?: boolean }>(
  ({ className = '', variant = 'primary', isLoading, children, disabled, ...props }, ref) => {
    // Removed border radius, added thicker border
    const base = "inline-flex items-center justify-center px-4 py-2 font-bold uppercase tracking-wide transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed border-2";
    
    const variants = {
      primary: "bg-primary-500 border-primary-600 hover:bg-primary-400 text-black focus:ring-primary-500 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] active:shadow-none active:translate-x-[4px] active:translate-y-[4px]",
      secondary: "bg-white dark:bg-gray-800 border-gray-900 dark:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white focus:ring-gray-500 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px]",
      danger: "bg-red-500 border-red-700 hover:bg-red-600 text-white focus:ring-red-500 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
      ghost: "bg-transparent border-transparent hover:bg-black/5 dark:hover:bg-white/10 text-current",
    };

    return (
      <button
        ref={ref}
        className={`${base} ${variants[variant]} ${className}`}
        disabled={isLoading || disabled}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        {children}
      </button>
    );
  }
);

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && <label className="block text-xs font-bold uppercase mb-1 text-gray-500 dark:text-gray-400 tracking-wider">{label}</label>}
        <input
          ref={ref}
          className={`w-full px-3 py-2 bg-white dark:bg-black border-2 border-gray-300 dark:border-gray-700 rounded-none focus:outline-none focus:border-primary-500 dark:focus:border-primary-500 transition-colors placeholder:text-gray-400 ${error ? 'border-red-500' : ''} ${className}`}
          {...props}
        />
        {error && <span className="text-xs text-red-500 mt-1 font-mono">{error}</span>}
      </div>
    );
  }
);

export const Card: React.FC<{ children?: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white dark:bg-dark-card border-2 border-gray-100 dark:border-gray-800 p-4 shadow-sm relative z-0 ${className}`}>
    {children}
  </div>
);

export const Badge: React.FC<{ children?: React.ReactNode, variant?: 'default'|'success'|'warning' }> = ({ children, variant = 'default' }) => {
  const colors = {
    default: 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600',
    success: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800',
  };
  return <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide border ${colors[variant]}`}>{children}</span>;
};

export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children?: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-dark-card w-full max-w-md border-2 border-gray-900 dark:border-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.2)]">
        <div className="flex justify-between items-center p-4 border-b-2 border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
          <h3 className="text-lg font-bold uppercase pixel-font tracking-wide">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-red-500 font-mono text-xl leading-none">✕</button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[80vh]">
          {children}
        </div>
      </div>
    </div>
  );
};
