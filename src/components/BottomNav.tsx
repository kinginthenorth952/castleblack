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
        <nav className="pointer-events-auto w-full h-16 rounded-2xl bg-white/95 dark:bg-[#140F0D]/95 backdrop-blur-md border border-[#EFE2D1] dark:border-[#2D2019] shadow-[0_12px_32px_rgba(234,88,12,0.16)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.6)] text-[#111827] dark:text-stone-100 flex items-center justify-around px-1.5 gap-1 transition-colors duration-300">
          {/* Home */}
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[46px] h-12 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
              currentView === 'dashboard'
                ? 'bg-gradient-to-b from-[#EA580C] to-[#9A3412] text-white font-bold shadow-[0_4px_14px_rgba(234,88,12,0.3)]'
                : 'text-[#374151] dark:text-stone-300 hover:text-[#C2410C] dark:hover:text-[#FB923C] hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511]'
            }`}
          >
            <Home className={`w-4 h-4 ${currentView === 'dashboard' ? 'text-[#FEF08A]' : 'text-[#C2410C] dark:text-[#FB923C]'}`} />
            <span className="text-[11px] font-semibold mt-0.5">Home</span>
          </button>

          {/* Plans */}
          <button
            type="button"
            onClick={() => setCurrentView('plans')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[46px] h-12 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
              currentView === 'plans'
                ? 'bg-gradient-to-b from-[#EA580C] to-[#9A3412] text-white font-bold shadow-[0_4px_14px_rgba(234,88,12,0.3)]'
                : 'text-[#374151] dark:text-stone-300 hover:text-[#C2410C] dark:hover:text-[#FB923C] hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511]'
            }`}
          >
            <Layers className={`w-4 h-4 ${currentView === 'plans' ? 'text-[#FEF08A]' : 'text-[#EA580C] dark:text-[#FB923C]'}`} />
            <span className="text-[11px] font-semibold mt-0.5">Plans</span>
          </button>

          {/* Center Quick Actions */}
          <button
            type="button"
            onClick={() => setShowQuickSheet(true)}
            className="mx-1 w-12 h-12 rounded-xl bg-gradient-to-b from-[#FB923C] via-[#F97316] to-[#C2410C] hover:brightness-110 border-2 border-white dark:border-[#2D2019] text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 shadow-[0_6px_22px_rgba(249,115,22,0.42)]"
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
                ? 'bg-gradient-to-b from-[#EA580C] to-[#9A3412] text-white font-bold shadow-[0_4px_14px_rgba(234,88,12,0.3)]'
                : 'text-[#374151] dark:text-stone-300 hover:text-[#C2410C] dark:hover:text-[#FB923C] hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511]'
            }`}
            title="My Active Plans"
          >
            <FileText className={`w-4 h-4 ${currentView === 'invest-logs' ? 'text-[#FEF08A]' : 'text-[#D97706] dark:text-amber-400'}`} />
            <span className="text-[11px] font-semibold mt-0.5">My Plans</span>
          </button>

          {/* Profile */}
          <button
            type="button"
            onClick={() => setCurrentView('profile')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[46px] h-12 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
              currentView === 'profile'
                ? 'bg-gradient-to-b from-[#EA580C] to-[#9A3412] text-white font-bold shadow-[0_4px_14px_rgba(234,88,12,0.3)]'
                : 'text-[#374151] dark:text-stone-300 hover:text-[#C2410C] dark:hover:text-[#FB923C] hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511]'
            }`}
          >
            <User className={`w-4 h-4 ${currentView === 'profile' ? 'text-[#FEF08A]' : 'text-[#C2410C] dark:text-[#FB923C]'}`} />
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
