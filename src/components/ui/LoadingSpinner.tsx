import React from 'react';

export const LoadingSpinner: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}> = ({ size = 'md', label = 'Loading...', className = '' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  }[size];

  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center ${className}`}>
      <div
        className={`${sizeClasses} border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin`}
        role="status"
        aria-label={label}
      />
      {label && <p className="mt-3 text-sm text-slate-400 font-medium">{label}</p>}
    </div>
  );
};
