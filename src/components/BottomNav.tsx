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
        <nav className="pointer-events-auto w-full h-16 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_8px_28px_rgba(2,132,199,0.2)] text-[#0F172A] flex items-center justify-around px-1.5 gap-1">
          {/* Home */}
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[46px] h-12 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
              currentView === 'dashboard'
                ? 'bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white font-bold shadow-sm'
                : 'text-[#475569] hover:text-[#0284C7] hover:bg-[#E0F2FE]/70'
            }`}
          >
            <Home className={`w-4 h-4 ${currentView === 'dashboard' ? 'text-white' : 'text-[#0284C7]'}`} />
            <span className="text-[11px] mt-0.5">Home</span>
          </button>

          {/* Plans */}
          <button
            type="button"
            onClick={() => setCurrentView('plans')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[46px] h-12 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
              currentView === 'plans'
                ? 'bg-gradient-to-b from-[#34D399] to-[#059669] text-white font-bold shadow-sm'
                : 'text-[#475569] hover:text-[#059669] hover:bg-[#ECFDF5]'
            }`}
          >
            <Layers className={`w-4 h-4 ${currentView === 'plans' ? 'text-white' : 'text-[#10B981]'}`} />
            <span className="text-[11px] mt-0.5">Plans</span>
          </button>

          {/* Center Quick Actions */}
          <button
            type="button"
            onClick={() => setShowQuickSheet(true)}
            className="mx-1 w-12 h-12 rounded-xl bg-gradient-to-b from-[#FB923C] via-[#F59E0B] to-[#EA580C] hover:from-[#F97316] hover:to-[#C2410C] border border-white/60 text-white flex items-center justify-center transition-transform active:scale-95 cursor-pointer shrink-0 shadow-[0_4px_14px_rgba(234,88,12,0.32)]"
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
                ? 'bg-gradient-to-b from-[#60A5FA] to-[#2563EB] text-white font-bold shadow-sm'
                : 'text-[#475569] hover:text-[#2563EB] hover:bg-[#EFF6FF]'
            }`}
            title="My Active Plans"
          >
            <FileText className={`w-4 h-4 ${currentView === 'invest-logs' ? 'text-white' : 'text-[#2563EB]'}`} />
            <span className="text-[11px] mt-0.5">My Plans</span>
          </button>

          {/* Profile */}
          <button
            type="button"
            onClick={() => setCurrentView('profile')}
            className={`flex-1 flex flex-col items-center justify-center min-h-[46px] h-12 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
              currentView === 'profile'
                ? 'bg-gradient-to-b from-[#A78BFA] to-[#7C3AED] text-white font-bold shadow-sm'
                : 'text-[#475569] hover:text-[#7C3AED] hover:bg-[#F5F3FF]'
            }`}
          >
            <User className={`w-4 h-4 ${currentView === 'profile' ? 'text-white' : 'text-[#7C3AED]'}`} />
            <span className="text-[11px] mt-0.5">Profile</span>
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
