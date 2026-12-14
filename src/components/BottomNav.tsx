import { useState } from 'react';
import { Home, Layers, FileText, Plus, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QuickActionSheet } from './QuickActionSheet';
import { ProfitCalculatorModal } from './ProfitCalculatorModal';
import { CommissionTransferModal } from './CommissionTransferModal';

export function BottomNav() {
  const { currentView, setCurrentView } = useApp();
  const [showQuickSheet, setShowQuickSheet] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);

  // Hide on admin or login/register/landing
  if (currentView === 'admin' || currentView === 'login' || currentView === 'register' || currentView === 'landing') {
    return null;
  }

  return (
    <>
      <div className="fixed bottom-0 inset-x-0 z-40 max-w-lg mx-auto pointer-events-none pb-2.5 px-2.5 sm:px-3">
        <nav className="pointer-events-auto w-full h-16 rounded-2xl bg-white/95 dark:bg-[#0E1D20]/95 backdrop-blur-md border border-[#E6E0D4] dark:border-[#1E3539] shadow-[0_10px_28px_rgba(10,77,78,0.14)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] text-[#0F172A] dark:text-slate-100 flex items-center justify-around px-1.5 gap-1">
          {/* Home */}
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[46px] h-12 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
              currentView === 'dashboard'
                ? 'bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white font-bold shadow-xs'
                : 'text-[#334155] dark:text-slate-300 hover:text-[#0A4D4E] dark:hover:text-teal-300 hover:bg-[#F5F2EA] dark:hover:bg-[#14272B]'
            }`}
          >
            <Home className={`w-4 h-4 ${currentView === 'dashboard' ? 'text-[#FCD34D]' : 'text-[#0A4D4E] dark:text-teal-400'}`} />
            <span className="text-[11px] font-semibold mt-0.5">Home</span>
          </button>

          {/* Plans */}
          <button
            type="button"
            onClick={() => setCurrentView('plans')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[46px] h-12 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
              currentView === 'plans'
                ? 'bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white font-bold shadow-xs'
                : 'text-[#334155] dark:text-slate-300 hover:text-[#0A4D4E] dark:hover:text-teal-300 hover:bg-[#F5F2EA] dark:hover:bg-[#14272B]'
            }`}
          >
            <Layers className={`w-4 h-4 ${currentView === 'plans' ? 'text-[#FCD34D]' : 'text-[#15803D] dark:text-emerald-400'}`} />
            <span className="text-[11px] font-semibold mt-0.5">Plans</span>
          </button>

          {/* Center Quick Actions */}
          <button
            type="button"
            onClick={() => setShowQuickSheet(true)}
            className="mx-1 w-12 h-12 rounded-xl bg-gradient-to-b from-[#FB923C] via-[#F97316] to-[#C2410C] hover:brightness-105 border-2 border-white dark:border-[#1E3539] text-white flex items-center justify-center transition-transform active:scale-95 cursor-pointer shrink-0 shadow-[0_4px_14px_rgba(234,88,12,0.3)]"
            title="Open Quick Utilities"
            aria-label="Open Quick Utilities"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* My Plans */}
          <button
            type="button"
            onClick={() => setCurrentView('invest-logs')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[46px] h-12 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
              currentView === 'invest-logs'
                ? 'bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white font-bold shadow-xs'
                : 'text-[#334155] dark:text-slate-300 hover:text-[#0A4D4E] dark:hover:text-teal-300 hover:bg-[#F5F2EA] dark:hover:bg-[#14272B]'
            }`}
            title="My Active Plans"
          >
            <FileText className={`w-4 h-4 ${currentView === 'invest-logs' ? 'text-[#FCD34D]' : 'text-[#D97706] dark:text-amber-400'}`} />
            <span className="text-[11px] font-semibold mt-0.5">My Plans</span>
          </button>

          {/* Profile */}
          <button
            type="button"
            onClick={() => setCurrentView('profile')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[46px] h-12 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
              currentView === 'profile'
                ? 'bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white font-bold shadow-xs'
                : 'text-[#334155] dark:text-slate-300 hover:text-[#0A4D4E] dark:hover:text-teal-300 hover:bg-[#F5F2EA] dark:hover:bg-[#14272B]'
            }`}
          >
            <User className={`w-4 h-4 ${currentView === 'profile' ? 'text-[#FCD34D]' : 'text-[#0A4D4E] dark:text-teal-400'}`} />
            <span className="text-[11px] font-semibold mt-0.5">Profile</span>
          </button>
        </nav>
      </div>

      {/* Quick Action Sheet & Modals */}
      <QuickActionSheet
        isOpen={showQuickSheet}
        onClose={() => setShowQuickSheet(false)}
        onOpenCalculator={() => setShowCalculator(true)}
        onOpenTransfer={() => setShowTransfer(true)}
      />

      <ProfitCalculatorModal
        isOpen={showCalculator}
        onClose={() => setShowCalculator(false)}
      />

      <CommissionTransferModal
        isOpen={showTransfer}
        onClose={() => setShowTransfer(false)}
      />
    </>
  );
}
