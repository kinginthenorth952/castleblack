import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { DashboardView } from './views/DashboardView';
import { InvestmentPlansView } from './views/InvestmentPlansView';
import { ManualDepositView } from './views/ManualDepositView';
import { InvestLogsView } from './views/InvestLogsView';
import { WithdrawView } from './views/WithdrawView';
import { ReferralsView } from './views/ReferralsView';
import { HistoryView } from './views/HistoryView';
import { ProfileView } from './views/ProfileView';
import { AuthView } from './views/AuthView';
import { AdminView } from './views/AdminView';
import { LandingPageView } from './views/LandingPageView';
import { BottomNav } from './components/BottomNav';
import { SessionExpiryModal } from './components/SessionExpiryModal';
import { LiveAnimatedBg } from './components/LiveAnimatedBg';
import { CheckCircle, Info, XCircle } from 'lucide-react';

function AppContent() {
  const { currentView, toasts, setCurrentView, currentUser, isAdminAuthenticated } = useApp();

  // Listen for hidden admin route (/my444controlcenter17822274) and keep /admin-login disabled
  useEffect(() => {
    const handleRoute = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();

      if (
        path === '/admin-login' ||
        path.startsWith('/admin-login/') ||
        hash === '#/admin-login' ||
        hash === '#admin-login'
      ) {
        try {
          window.history.replaceState(null, '', '/');
        } catch {
          // Ignore security errors in restricted iframe environments
        }
        return;
      }

      if (
        path === '/my444controlcenter17822274' ||
        path.startsWith('/my444controlcenter17822274/') ||
        hash === '#/my444controlcenter17822274' ||
        hash === '#my444controlcenter17822274' ||
        search.includes('my444controlcenter17822274')
      ) {
        setCurrentView('admin');
      }
    };

    handleRoute();
    window.addEventListener('popstate', handleRoute);
    window.addEventListener('hashchange', handleRoute);
    return () => {
      window.removeEventListener('popstate', handleRoute);
      window.removeEventListener('hashchange', handleRoute);
    };
  }, [setCurrentView]);

  // Listen for affiliate referral invitation link (?ref=..., ?invite=..., ?r=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const searchParams = new URLSearchParams(window.location.search);
      let refCode = searchParams.get('ref') || searchParams.get('invite') || searchParams.get('r');

      // Also support hash params if user opened a hash URL (e.g. #/?ref=username)
      if (!refCode && window.location.hash.includes('?')) {
        const hashQuery = window.location.hash.substring(window.location.hash.indexOf('?') + 1);
        const hashParams = new URLSearchParams(hashQuery);
        refCode = hashParams.get('ref') || hashParams.get('invite') || hashParams.get('r');
      }

      if (refCode) {
        const cleanRef = refCode.trim().toLowerCase();
        localStorage.setItem('trade_apex_ref', cleanRef);
        localStorage.setItem('prime_referral_code', cleanRef);
        // If not logged in, take the user directly to register with sponsor prefilled
        if (!currentUser) {
          setCurrentView('register');
        }
      }
    } catch (err) {
      // Ignore URL parsing errors
    }
  }, [currentUser, setCurrentView]);

  // Keep browser URL in sync when admin view is active or exited
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const currentPath = window.location.pathname.toLowerCase();
      if (currentView === 'admin') {
        const targetPath = '/my444controlcenter17822274';
        if (currentPath !== targetPath) {
          window.history.replaceState(null, '', targetPath);
        }
      } else {
        if (
          currentPath === '/my444controlcenter17822274' ||
          currentPath === '/admin-login'
        ) {
          window.history.replaceState(null, '', '/');
        }
      }
    } catch (err) {
      // Ignore security errors in restricted iframe environments
    }
  }, [currentView, isAdminAuthenticated]);

  const renderCurrentView = () => {
    switch (currentView) {
      case 'landing':
        return <LandingPageView />;
      case 'dashboard':
        return currentUser ? <DashboardView /> : <LandingPageView />;
      case 'plans':
        return currentUser ? <InvestmentPlansView /> : <LandingPageView />;
      case 'deposit-manual':
        return currentUser ? <ManualDepositView /> : <AuthView initialMode="login" />;
      case 'invest-logs':
        return currentUser ? <InvestLogsView /> : <AuthView initialMode="login" />;
      case 'withdraw':
        return currentUser ? <WithdrawView /> : <AuthView initialMode="login" />;
      case 'deposit-history':
        return currentUser ? <HistoryView defaultTab="DEPOSITS" /> : <AuthView initialMode="login" />;
      case 'withdraw-history':
        return currentUser ? <HistoryView defaultTab="WITHDRAWALS" /> : <AuthView initialMode="login" />;
      case 'referrals':
        return currentUser ? <ReferralsView /> : <AuthView initialMode="login" />;
      case 'profile':
        return currentUser ? <ProfileView /> : <AuthView initialMode="login" />;
      case 'login':
        return <AuthView initialMode="login" />;
      case 'register':
        return <AuthView initialMode="register" />;
      case 'admin':
        return <AdminView />;
      default:
        return currentUser ? <DashboardView /> : <LandingPageView />;
    }
  };

  const showBottomNav = currentUser && !['login', 'register', 'admin', 'landing'].includes(currentView);

  return (
    <div className="min-h-screen relative bg-transparent text-[#111827] dark:text-[#FAF7F2] selection:bg-[#EA580C] selection:text-white font-sans antialiased transition-colors duration-300">
      <LiveAnimatedBg />

      {/* Dynamic View */}
      {renderCurrentView()}

      {/* Persistent Bottom Navigation Dock (shown on authenticated investor screens) */}
      {showBottomNav && <BottomNav />}

      {/* Financial Session Expiry Safeguard Modal */}
      <SessionExpiryModal />

      {/* Global Toast Notification */}
      {toasts && toasts.length > 0 && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-3 rounded-xl border shadow-[0_10px_30px_rgba(234,88,12,0.16)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.55)] flex items-center gap-2.5 text-xs sm:text-[13px] font-medium max-w-sm pointer-events-auto animate-in fade-in slide-in-from-top-4 duration-200 ${
                toast.type === 'success'
                  ? 'bg-white dark:bg-[#140F0D] border-[#BCE3D0] dark:border-emerald-800/60 text-[#111827] dark:text-stone-100'
                  : toast.type === 'error'
                    ? 'bg-white dark:bg-[#140F0D] border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300'
                    : 'bg-white dark:bg-[#140F0D] border-[#EFE2D1] dark:border-[#2D2019] text-[#111827] dark:text-stone-100'
              }`}
            >
              {toast.type === 'success' && <CheckCircle className="w-4 h-4 shrink-0 text-[#15803D] dark:text-emerald-400" />}
              {toast.type === 'error' && <XCircle className="w-4 h-4 shrink-0 text-[#B91C1C] dark:text-red-400" />}
              {toast.type === 'info' && <Info className="w-4 h-4 shrink-0 text-[#EA580C] dark:text-[#FB923C]" />}
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
