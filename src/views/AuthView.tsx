import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  LogIn,
  UserPlus,
  User,
  Lock,
  Eye,
  EyeOff,
  Shield,
  Phone,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PrimeInvestLogo } from '../components/PrimeInvestLogo';

export function AuthView({ initialMode }: { initialMode?: 'login' | 'register' }) {
  const { currentView, setCurrentView, userLogin, userRegister, showToast, settings } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode || 'login');

  // Registration states (strictly 3 input boxes: username, number, password)
  const [regUsername, setRegUsername] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regReferral, setRegReferral] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Login states (strictly 2 input boxes: username, password)
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const siteName = settings?.siteName || 'Systems Hub Pay';

  useEffect(() => {
    if (currentView === 'register') {
      setMode('register');
    } else if (currentView === 'login') {
      setMode('login');
    }
  }, [currentView]);

  // Check URL parameter or localStorage for referral code
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const refParam = urlParams.get('ref') || urlParams.get('invite');
      if (refParam) {
        setRegReferral(refParam);
      } else {
        const stored = localStorage.getItem('prime_referral_code') || localStorage.getItem('trade_apex_ref');
        if (stored) setRegReferral(stored);
      }
    }
  }, []);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername.trim()) {
      showToast('Please enter a username.', 'error');
      return;
    }
    if (!regNumber.trim()) {
      showToast('Please enter your mobile number.', 'error');
      return;
    }
    if (regPassword.length < 6) {
      showToast('Password must be at least 6 characters long.', 'error');
      return;
    }

    const cleanUsername = regUsername.trim().toLowerCase().replace(/\s+/g, '');
    const cleanNumber = regNumber.trim();
    const cleanRef = regReferral.trim();

    const success = userRegister({
      username: cleanUsername,
      firstName: cleanUsername,
      email: '',
      mobile: cleanNumber,
      password: regPassword,
      referralBy: cleanRef || 'Direct User',
    });

    if (success) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('trade_apex_ref');
        localStorage.removeItem('prime_referral_code');
      }
      setCurrentView('dashboard');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername.trim()) {
      showToast('Please enter your username.', 'error');
      return;
    }
    if (!loginPassword) {
      showToast('Please enter your password.', 'error');
      return;
    }

    const success = userLogin(loginUsername.trim(), loginPassword);
    if (success) {
      setCurrentView('dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[#0F172A] flex flex-col justify-between font-sans antialiased selection:bg-[#0284C7] selection:text-white">
      {/* Glossy Sky-Blue Header */}
      <header className="sticky top-0 z-30 w-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#0369A1] text-white border-b border-white/25 shadow-[0_4px_18px_rgba(2,132,199,0.28)]">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setCurrentView('landing')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
            <span className="font-jakarta text-lg font-bold tracking-tight text-white drop-shadow-xs">
              {siteName}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('landing')}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-white/35 bg-white/20 hover:bg-white/30 text-white text-xs font-bold flex items-center gap-1.5 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Home</span>
          </button>
        </div>
      </header>

      {/* Center Authentication Card */}
      <main className="w-full max-w-md mx-auto my-auto px-3 sm:px-4 py-8 sm:py-12">
        <div className="w-full bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-2xl p-6 sm:p-8 border border-white shadow-[0_14px_36px_rgba(2,132,199,0.16)] text-center">
          <div className="flex justify-center mb-3">
            <PrimeInvestLogo size="lg" customLogoUrl={settings?.logoUrl} />
          </div>

          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0284C7] mb-1">
            {mode === 'login' ? 'Member Access' : 'New Account'}
          </p>
          <h2 className="font-jakarta text-2xl sm:text-[26px] font-bold text-[#0F172A] tracking-tight leading-tight">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-relaxed">
            {mode === 'login'
              ? 'Enter your username and password to continue.'
              : 'Enter your username, number, and password to register.'}
          </p>

          {/* LOGIN FORM — Strictly 2 Entry Boxes */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="mt-6 text-left space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Username
                </label>
                <div className="relative flex items-center border border-[#BAE6FD] focus-within:border-[#0284C7] focus-within:ring-2 focus-within:ring-[#0284C7]/15 rounded-xl bg-white px-3 py-3 transition-all duration-200">
                  <User className="w-4 h-4 text-[#0284C7] shrink-0" />
                  <input
                    type="text"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="Enter username"
                    required
                    className="w-full bg-transparent pl-2.5 pr-2 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Password
                </label>
                <div className="relative flex items-center border border-[#BAE6FD] focus-within:border-[#0284C7] focus-within:ring-2 focus-within:ring-[#0284C7]/15 rounded-xl bg-white px-3 py-3 transition-all duration-200">
                  <Lock className="w-4 h-4 text-[#0284C7] shrink-0" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                    className="w-full bg-transparent pl-2.5 pr-2 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="p-1 text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] mt-4 py-3 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:from-[#2563EB] hover:to-[#1E40AF] text-white font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer shadow-[0_6px_16px_rgba(29,78,216,0.28)]"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>

              <div className="text-center text-xs text-[#475569] pt-2">
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-[#15803D] font-bold hover:underline cursor-pointer"
                >
                  Registration
                </button>
              </div>
            </form>
          )}

          {/* REGISTER FORM — Strictly 3 Entry Boxes: Username, Number, Password */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="mt-6 text-left space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Username
                </label>
                <div className="relative flex items-center border border-[#BAE6FD] focus-within:border-[#10B981] focus-within:ring-2 focus-within:ring-[#10B981]/15 rounded-xl bg-white px-3 py-3 transition-all duration-200">
                  <UserCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                  <input
                    type="text"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="Choose username"
                    required
                    className="w-full bg-transparent pl-2.5 pr-2 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Number
                </label>
                <div className="relative flex items-center border border-[#BAE6FD] focus-within:border-[#10B981] focus-within:ring-2 focus-within:ring-[#10B981]/15 rounded-xl bg-white px-3 py-3 transition-all duration-200">
                  <Phone className="w-4 h-4 text-[#10B981] shrink-0" />
                  <input
                    type="tel"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    placeholder="03XX XXXXXXX"
                    required
                    className="w-full bg-transparent pl-2.5 pr-2 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Password
                </label>
                <div className="relative flex items-center border border-[#BAE6FD] focus-within:border-[#10B981] focus-within:ring-2 focus-within:ring-[#10B981]/15 rounded-xl bg-white px-3 py-3 transition-all duration-200">
                  <Lock className="w-4 h-4 text-[#10B981] shrink-0" />
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    required
                    className="w-full bg-transparent pl-2.5 pr-2 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="p-1 text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showRegPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] mt-4 py-3 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer shadow-[0_6px_16px_rgba(21,128,61,0.28)]"
              >
                <UserPlus className="w-4 h-4" />
                <span>Registration</span>
              </button>

              <div className="text-center text-xs text-[#475569] pt-2">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-[#0284C7] font-bold hover:underline cursor-pointer"
                >
                  Login
                </button>
              </div>
            </form>
          )}

          {/* Subtle Security Note */}
          <div className="mt-6 py-2.5 px-4 rounded-xl bg-white/85 border border-[#BAE6FD] flex items-center justify-center gap-2 text-xs text-[#475569]">
            <Shield className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Secure access to your account</span>
          </div>
        </div>
      </main>

      <footer className="w-full border-t border-white/60 bg-white/40 backdrop-blur-xs py-5 text-center text-xs text-[#475569]">
        <p>© {new Date().getFullYear()} {siteName}. All rights reserved.</p>
      </footer>
    </div>
  );
}
