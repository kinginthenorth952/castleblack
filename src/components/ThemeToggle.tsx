import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ThemeToggleProps {
  className?: string;
  variant?: 'header' | 'header-ivory' | 'segmented';
  id?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  className = '',
  variant = 'header',
  id,
}) => {
  const { theme, toggleTheme, setTheme } = useApp();
  const isDark = theme === 'dark' || theme === 'apple-dark';

  if (variant === 'segmented') {
    return (
      <div
        id={id}
        role="group"
        aria-label="Theme mode selector"
        className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F2EFE7] dark:bg-[#0A171A] border border-[#E6E0D4] dark:border-[#1E3539] ${className}`}
      >
        <button
          type="button"
          onClick={() => setTheme('light')}
          aria-pressed={!isDark}
          className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
            !isDark
              ? 'bg-white text-[#0A4D4E] shadow-xs border border-[#E6E0D4]'
              : 'text-[#94A3B8] hover:text-slate-100'
          }`}
        >
          <Sun className={`w-4 h-4 ${!isDark ? 'text-[#D97706]' : 'text-[#94A3B8]'}`} />
          <span>Light</span>
        </button>

        <button
          type="button"
          onClick={() => setTheme('dark')}
          aria-pressed={isDark}
          className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
            isDark
              ? 'bg-[#0E1D20] text-[#FCD34D] shadow-xs border border-[#1E3539]'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          <Moon className={`w-4 h-4 ${isDark ? 'text-[#FCD34D]' : 'text-[#475569]'}`} />
          <span>Dark</span>
        </button>
      </div>
    );
  }

  if (variant === 'header-ivory') {
    return (
      <button
        id={id}
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className={`w-11 h-11 rounded-xl border border-[#E6E0D4] dark:border-[#1E3539] bg-white/90 dark:bg-[#102124] hover:bg-[#FFFBEB] dark:hover:bg-[#162C30] text-[#0A4D4E] dark:text-[#FCD34D] flex items-center justify-center transition-colors duration-200 cursor-pointer shadow-xs shrink-0 ${className}`}
      >
        {isDark ? (
          <Sun className="w-5 h-5 text-[#FCD34D]" />
        ) : (
          <Moon className="w-5 h-5 text-[#0A4D4E]" />
        )}
      </button>
    );
  }

  return (
    <button
      id={id}
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`w-11 h-11 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0 ${className}`}
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-[#FCD34D]" />
      ) : (
        <Moon className="w-5 h-5 text-white" />
      )}
    </button>
  );
};

export default ThemeToggle;
