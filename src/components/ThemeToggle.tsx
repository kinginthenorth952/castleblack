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
        className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#FBF1E4] dark:bg-[#0E0A08] border border-[#EFE2D1] dark:border-[#2D2019] transition-colors duration-300 ${className}`}
      >
        <button
          type="button"
          onClick={() => setTheme('light')}
          aria-pressed={!isDark}
          className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
            !isDark
              ? 'bg-white text-[#C2410C] shadow-[0_4px_14px_rgba(234,88,12,0.14)] border border-[#E3CCA9]'
              : 'text-[#A89F96] hover:text-stone-100'
          }`}
        >
          <Sun className={`w-4 h-4 ${!isDark ? 'text-[#EA580C]' : 'text-[#A89F96]'}`} />
          <span>Light</span>
        </button>

        <button
          type="button"
          onClick={() => setTheme('dark')}
          aria-pressed={isDark}
          className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
            isDark
              ? 'bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white shadow-[0_6px_18px_rgba(249,115,22,0.3)] border border-[#FB923C]/40'
              : 'text-[#57534E] hover:text-[#111827]'
          }`}
        >
          <Moon className={`w-4 h-4 ${isDark ? 'text-[#FED7AA]' : 'text-[#57534E]'}`} />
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
        className={`w-11 h-11 rounded-xl border border-[#EFE2D1] dark:border-[#422B1E] bg-white/95 dark:bg-[#1E1511] hover:bg-[#FFF3E6] dark:hover:bg-[#291B14] text-[#C2410C] dark:text-[#FB923C] flex items-center justify-center transition-all duration-300 cursor-pointer shadow-xs hover:shadow-[0_4px_16px_rgba(249,115,22,0.2)] shrink-0 ${className}`}
      >
        {isDark ? (
          <Sun className="w-5 h-5 text-[#FB923C]" />
        ) : (
          <Moon className="w-5 h-5 text-[#C2410C]" />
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
      className={`w-11 h-11 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-all duration-300 cursor-pointer shrink-0 ${className}`}
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-[#FED7AA]" />
      ) : (
        <Moon className="w-5 h-5 text-white" />
      )}
    </button>
  );
};

export default ThemeToggle;
