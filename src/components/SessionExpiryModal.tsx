import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ShieldAlert, Clock, RefreshCw, LogOut, Lock, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000;
const WARNING_THRESHOLD_MS = 2 * 60 * 1000;

export function SessionExpiryModal() {
  const { currentUser, isAdminAuthenticated, userLogout, adminLogout, showToast } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(120);
  const lastActivityRef = useRef<number>(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isAuthenticated = Boolean(currentUser || isAdminAuthenticated);

  const extendSession = useCallback(() => {
    lastActivityRef.current = Date.now();
    setShowModal(false);
    setSecondsRemaining(Math.floor(WARNING_THRESHOLD_MS / 1000));
    showToast('Session extended successfully. Your account is secure.', 'success');
  }, [showToast]);

  const handleLogout = useCallback(
    (isAutoTimeout = false) => {
      setShowModal(false);
      if (isAdminAuthenticated) {
        adminLogout();
      }
      if (currentUser) {
        userLogout();
      }
      if (isAutoTimeout) {
        showToast(
          'Your session has expired due to inactivity for security protection. Please log in again.',
          'info'
        );
      }
    },
    [isAdminAuthenticated, currentUser, adminLogout, userLogout, showToast]
  );

  useEffect(() => {
    if (!isAuthenticated) {
      setShowModal(false);
      return;
    }

    const resetActivity = () => {
      if (!showModal) {
        lastActivityRef.current = Date.now();
      }
    };

    const activityEvents = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];
    activityEvents.forEach((event) => {
      window.addEventListener(event, resetActivity, { passive: true });
    });

    const interval = setInterval(() => {
      if (!isAuthenticated) return;

      const elapsed = Date.now() - lastActivityRef.current;
      const timeLeft = INACTIVITY_TIMEOUT_MS - elapsed;

      if (timeLeft <= 0) {
        handleLogout(true);
      } else if (timeLeft <= WARNING_THRESHOLD_MS) {
        setSecondsRemaining(Math.max(1, Math.ceil(timeLeft / 1000)));
        setShowModal(true);
      } else {
        if (showModal) {
          setShowModal(false);
        }
      }
    }, 1000);

    timerRef.current = interval;

    return () => {
      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetActivity);
      });
      clearInterval(interval);
    };
  }, [isAuthenticated, showModal, handleLogout]);

  useEffect(() => {
    const handleTestTrigger = () => {
      if (isAuthenticated) {
        setSecondsRemaining(60);
        setShowModal(true);
      } else {
        showToast('Please sign in first to preview the session security warning.', 'info');
      }
    };

    window.addEventListener('trigger-session-warning-test', handleTestTrigger);
    return () => {
      window.removeEventListener('trigger-session-warning-test', handleTestTrigger);
    };
  }, [isAuthenticated, showToast]);

  if (!isAuthenticated || !showModal) {
    return null;
  }

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const progressPercent = Math.min(
    100,
    Math.max(0, (secondsRemaining / (WARNING_THRESHOLD_MS / 1000)) * 100)
  );

  const usernameDisplay =
    currentUser?.username || (isAdminAuthenticated ? 'Administrator' : 'Investor');

  return (
    <div
      id="session-expiry-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/45 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-warning-title"
    >
      <div
        id="session-expiry-modal-card"
        className="w-full max-w-md rounded-2xl bg-white border border-[rgba(28,27,25,0.08)] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.14)] relative overflow-hidden"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="w-11 h-11 rounded-[8px] bg-[#EFECE6] text-[#9A7B4F] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#9A7B4F]">
            <Lock className="w-3 h-3" />
            <span>Session Security Timeout</span>
          </div>
        </div>

        <div className="mt-4">
          <h3 id="session-warning-title" className="text-lg font-bold text-[#18181B] tracking-tight">
            Your Session is About to Expire
          </h3>
          <p className="text-xs text-[#52525B] mt-1.5 leading-relaxed">
            Hi <span className="font-semibold text-[#18181B]">{usernameDisplay}</span>, you have been inactive for a while. For your account security and protection of your funds, you will be automatically signed out soon.
          </p>
        </div>

        <div className="mt-5 p-4 rounded-xl bg-[#F9F8F6] border border-[rgba(28,27,25,0.08)] flex flex-col items-center justify-center gap-2">
          <div className="flex items-center gap-2 text-xs text-[#52525B] font-medium">
            <Clock className="w-4 h-4 text-[#0F4C81]" />
            <span>Time remaining to stay logged in:</span>
          </div>

          <div className="text-3xl font-bold font-mono tabular-nums text-[#0F4C81] tracking-wider py-1">
            {formattedTime}
          </div>

          <div className="w-full h-1.5 rounded-full bg-[#EFECE6] overflow-hidden mt-1">
            <div
              className={`h-full transition-all duration-1000 rounded-full ${
                secondsRemaining <= 30 ? 'bg-[#B91C1C]' : 'bg-[#0F4C81]'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between w-full text-[10px] text-[#52525B] font-mono pt-0.5 tabular-nums">
            <span>Auto-logout safeguard</span>
            <span>{secondsRemaining}s left</span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 px-3 py-2.5 rounded-[8px] bg-[#EFECE6] text-[11px] text-[#52525B]">
          <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>Active investments, daily profit returns, and balances remain unaffected.</span>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center gap-2.5">
          <button
            id="btn-stay-logged-in"
            type="button"
            onClick={extendSession}
            className="w-full sm:flex-1 py-2.5 px-4 rounded-[8px] bg-[#0F4C81] hover:bg-[#0A355C] text-white font-semibold text-xs transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Stay Logged In</span>
          </button>

          <button
            id="btn-session-logout-now"
            type="button"
            onClick={() => handleLogout(false)}
            className="w-full sm:w-auto py-2.5 px-4 rounded-[8px] bg-white hover:bg-[#EFECE6] border border-[rgba(28,27,25,0.12)] text-[#B91C1C] font-semibold text-xs transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}
