import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { 
  User, 
  InvestmentPlan, 
  UserActivePlan, 
  DepositRecord, 
  WithdrawRecord, 
  TransactionRecord, 
  SystemSettings,
  ThemeMode,
  AdminMember,
  CurrencyAccount,
  PackageCategory,
  TaskReward,
  PlatformExpense,
  WithdrawSlab,
  WeakPasswordUser,
  BlockedDevice,
  WeeklySalaryTier,
  SalaryClaim,
  SpinnerGameConfig,
  CoinFlipConfig
} from '../types';
import { INITIAL_PLANS, INITIAL_SETTINGS } from '../data/initialData';
import {
  INITIAL_ADMIN_MEMBERS,
  INITIAL_CURRENCY_ACCOUNTS,
  INITIAL_PACKAGE_CATEGORIES,
  INITIAL_TASKS_REWARDS,
  INITIAL_EXPENSES,
  INITIAL_WITHDRAW_SLABS,
  INITIAL_WEAK_PASSWORDS,
  INITIAL_BLOCKED_DEVICES,
  INITIAL_WEEKLY_SALARY_TIERS,
  INITIAL_SALARY_CLAIMS,
  INITIAL_SPINNER_CONFIG,
  INITIAL_COIN_FLIP_CONFIG
} from '../data/adminInitialData';
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  limit
} from 'firebase/firestore';
import {
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  auth,
  googleProvider,
  db,
  handleFirestoreError,
  OperationType,
  isFirestoreQuotaExceeded,
  isQuotaExceededError,
} from '../firebase';
import { isSafeImageUrl } from '../utils/imageUpload';
import {
  hashUserPassword,
  isHashedPassword,
  isSafeHttpUrl,
  isValidUsername,
  sanitizeMemberForClient,
  sanitizeUserForStorage,
  verifyUserPassword,
} from '../utils/security';

// Helper to sanitize any legacy site titles or branding to System Invest
export function sanitizeSettings(settings: any): SystemSettings {
  if (!settings) return { ...INITIAL_SETTINGS };
  const copy = { ...INITIAL_SETTINGS, ...settings };

  for (const key of Object.keys(copy)) {
    if (typeof copy[key] === 'string') {
      let val = copy[key];
      val = val.replace(/sikkapoultryfarm|systemshubpay/gi, 'systeminvest');
      val = val.replace(/hilalrozgar(?=official|channel|_support|_|\.|\/|$)/gi, 'systeminvest');
      val = val.replace(/HILALROZGAR|SYSTEMS?\s*HUB\s*PAY/g, 'SYSTEM INVEST');
      val = val.replace(/Systems?\s*Hub\s*Pay/gi, 'System Invest');
      val = val.replace(/Hilal\s*Rozgar/gi, 'System Invest');
      val = val.replace(/Sikka Poultry Farm/gi, 'System Invest');
      val = val.replace(/Sikka Poultry/gi, 'System Invest');
      val = val.replace(/SarmayaXProfit/gi, 'System Invest');
      val = val.replace(/Sarmaya Profit/gi, 'System Invest');
      val = val.replace(/Sarmaya/gi, 'System Invest');
      val = val.replace(/National Savings/gi, 'System Invest');
      val = val.replace(/Prime Invest/gi, 'System Invest');
      if (key === 'siteSubtitle' && /Secure Your Future, Grow Your Wealth/i.test(val)) {
        val = 'Online Investment Platform';
      }
      copy[key] = val;
    }
  }
  return copy as SystemSettings;
}

export function sanitizePlans(list: InvestmentPlan[]): InvestmentPlan[] {
  return list.map((plan) => {
    if (/sikka|poultry|broiler|hatchery|flock|shed|egg|feed mill|hilal|systems?\s*hub\s*pay/i.test(plan.name)) {
      const replacement = INITIAL_PLANS.find((p) => p.id === plan.id);
      return {
        ...plan,
        name: replacement
          ? replacement.name
          : plan.name
              .replace(/systems?\s*hub\s*pay/gi, 'SYSTEM INVEST')
              .replace(/sikka/gi, 'SYSTEM INVEST')
              .replace(/poultry/gi, 'GROWTH')
              .replace(/hilal/gi, 'SYSTEM INVEST'),
      };
    }
    return plan;
  });
}

export type AppView = 
  | 'landing'
  | 'dashboard' 
  | 'plans' 
  | 'deposit-manual' 
  | 'invest-logs' 
  | 'referrals' 
  | 'games'
  | 'withdraw' 
  | 'deposit-history' 
  | 'withdraw-history' 
  | 'transactions' 
  | 'profile' 
  | 'login' 
  | 'register' 
  | 'admin';

interface ToastInfo {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  currentUser: User | null;
  users: User[];
  plans: InvestmentPlan[];
  userPlans: UserActivePlan[];
  deposits: DepositRecord[];
  withdrawals: WithdrawRecord[];
  transactions: TransactionRecord[];
  settings: SystemSettings;
  selectedPlanForDeposit: InvestmentPlan | null;
  setSelectedPlanForDeposit: (plan: InvestmentPlan | null) => void;
  isAdminAuthenticated: boolean;
  adminNeedsSetup: boolean;
  adminEnvConfigured: boolean;
  isAdminAuthLoading: boolean;
  adminAuthError: string | null;
  clearAdminAuthError: () => void;
  trustedAdminDevice: { name: string; role: string } | null;
  currentAdminUser: AdminMember | null;
  isDbConnected: boolean;
  isQuotaExceeded: boolean;
  isSyncingCloud: boolean;
  refreshCloudData: () => Promise<void>;
  toasts: ToastInfo[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  
  // System Theme
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;

  // User Actions
  submitDeposit: (gateway: string, amount: number, transactionId: string, screenshotUrl?: string, planId?: string) => Promise<boolean>;
  submitWithdraw: (gateway: string, amount: number, accountNumber: string, accountName: string, screenshotUrl?: string) => Promise<boolean>;
  buyPlanWithBalance: (planId: string) => Promise<boolean>;
  playWheelSpin: (cost: number, prize: number) => { success: boolean; prize: number };
  playCoinFlip: (choice: 'heads' | 'tails', stake: number, win: boolean, reward: number) => boolean;
  transferCommissionToBalance: (amount: number) => boolean;
  userLogin: (usernameOrEmail: string, password?: string) => Promise<boolean>;
  userRegister: (data: Partial<User>) => Promise<boolean>;
  userLogout: () => void;
  linkUserReferral: (uplinerUsername: string) => Promise<boolean>;

  // Admin Actions
  adminLogin: (usernameOrKey: string, password?: string, rememberDevice?: boolean) => Promise<boolean>;
  adminLoginWithGoogle: (rememberDevice?: boolean) => Promise<boolean>;
  connectAdminDatabaseWithGoogle: () => Promise<boolean>;
  adminLoginWithTrustedDevice: () => Promise<boolean>;
  adminForgetTrustedDevice: () => Promise<void>;
  adminSetupFirstRun: (
    data:
      | { name: string; username: string; email: string; password: string; rememberDevice?: boolean }
      | {
          accounts: Array<{
            name: string;
            username: string;
            email: string;
            password: string;
            role: AdminMember['role'];
            phone?: string;
          }>;
          rememberDevice?: boolean;
        }
  ) => Promise<boolean>;
  adminLogout: () => void;
  adminLoginAsUser: (userId: string) => boolean;
  adminSetUserReferral: (userId: string, newReferralBy: string) => Promise<boolean>;
  adminApproveDeposit: (depositId: string) => void;
  adminRejectDeposit: (depositId: string, reason?: string) => void;
  adminApproveWithdraw: (withdrawId: string) => void;
  adminRejectWithdraw: (withdrawId: string, reason?: string) => void;
  adminUpdateUserBalance: (userId: string, delta: number, note: string) => void;
  adminSetUserBalance: (userId: string, exactBalance: number, note: string) => void;
  adminChangeUserPassword: (userId: string, newPassword: string) => Promise<boolean>;
  adminToggleUserStatus: (userId: string) => void;
  adminToggleUserWithdrawLock: (userId: string) => void;
  adminUpdateSettings: (newSettings: Partial<SystemSettings>) => void;
  adminUpdatePlan: (plan: InvestmentPlan) => void;
  adminAddPlan: (plan: Omit<InvestmentPlan, 'id'>) => void;
  adminDeletePlan: (planId: string) => void;

  // New Admin Panel Features
  adminMembers: AdminMember[];
  adminDbSyncStatus: 'synced' | 'signin_required' | 'rules_required';
  currencyAccounts: CurrencyAccount[];
  packageCategories: PackageCategory[];
  taskRewards: TaskReward[];
  weeklySalaryTiers: WeeklySalaryTier[];
  salaryClaims: SalaryClaim[];
  platformExpenses: PlatformExpense[];
  withdrawSlabs: WithdrawSlab[];
  spinnerConfig: SpinnerGameConfig;
  coinFlipConfig: CoinFlipConfig;
  weakPasswords: WeakPasswordUser[];
  blockedDevices: BlockedDevice[];

  adminAddMember: (member: Omit<AdminMember, 'id'>) => Promise<boolean>;
  adminAddMemberBatch: (
    accounts: Array<{
      name: string;
      username: string;
      email: string;
      password: string;
      role: AdminMember['role'];
      phone?: string;
    }>
  ) => Promise<boolean>;
  adminRemoveMember: (id: string) => Promise<boolean>;
  adminToggleMemberStatus: (id: string) => Promise<boolean>;
  adminUpdateMemberPassword: (id: string, newPassword: string) => Promise<boolean>;

  adminAddCurrencyAccount: (acc: Omit<CurrencyAccount, 'id'>) => void;
  adminUpdateCurrencyAccount: (acc: CurrencyAccount) => void;
  adminToggleCurrencyAccount: (id: string) => void;
  adminDeleteCurrencyAccount: (id: string) => void;

  adminAddCategory: (cat: Omit<PackageCategory, 'id'>) => void;
  adminDeleteCategory: (id: string) => void;

  adminAddTaskReward: (task: Omit<TaskReward, 'id' | 'totalCompletions'>) => void;
  adminToggleTaskReward: (id: string) => void;
  adminDeleteTaskReward: (id: string) => void;

  adminApproveSalaryClaim: (claimId: string) => void;
  adminRejectSalaryClaim: (claimId: string, reason?: string) => void;

  adminAddExpense: (expense: Omit<PlatformExpense, 'id'>) => void;
  adminDeleteExpense: (id: string) => void;

  adminUpdateWithdrawSlab: (slab: WithdrawSlab) => void;
  adminUpdateSpinnerConfig: (config: Partial<SpinnerGameConfig>) => void;
  adminUpdateCoinFlipConfig: (config: Partial<CoinFlipConfig>) => void;

  adminFlagWeakPassword: (userId: string, isFlagged: boolean) => void;
  adminForceResetPassword: (userId: string) => void;

  adminBlockDevice: (device: Omit<BlockedDevice, 'id' | 'blockedAt'>) => void;
  adminUnblockDevice: (id: string) => void;

  adminDistributeProfit: () => { totalDistributed: number; usersCredited: number; plansCredited: number };
  adminFactoryReset: () => Promise<boolean>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'prime_invest_app_state_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_user`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id) {
          return sanitizeUserForStorage(parsed as User);
        }
      } catch { /* ignore */ }
    }
    return null;
  });

  const [currentView, setCurrentView] = useState<AppView>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();
      if (
        path === '/my444controlcenter17822274' ||
        path.startsWith('/my444controlcenter17822274/') ||
        hash === '#/my444controlcenter17822274' ||
        hash === '#my444controlcenter17822274' ||
        search.includes('my444controlcenter17822274')
      ) {
        return 'admin';
      }
    }
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_user`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id) {
          return 'dashboard';
        }
      } catch {}
    }
    return 'landing';
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_users`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((u) => sanitizeUserForStorage(u as User));
        }
      } catch { /* ignore */ }
    }
    return [];
  });

  const [plans, setPlans] = useState<InvestmentPlan[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_plans`);
    if (saved) {
      try { return sanitizePlans(JSON.parse(saved)); } catch { /* ignore */ }
    }
    return INITIAL_PLANS;
  });

  const [userPlans, setUserPlans] = useState<UserActivePlan[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_user_plans`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return [];
  });

  const [deposits, setDeposits] = useState<DepositRecord[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_deposits`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return [];
  });

  const [withdrawals, setWithdrawals] = useState<WithdrawRecord[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_withdrawals`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return [];
  });

  const [transactions, setTransactions] = useState<TransactionRecord[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_transactions`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return [];
  });

  const [settings, setSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_settings`);
    if (saved) {
      try { 
        return sanitizeSettings(JSON.parse(saved));
      } catch { /* ignore */ }
    }
    return sanitizeSettings(INITIAL_SETTINGS);
  });

  const [selectedPlanForDeposit, setSelectedPlanForDeposit] = useState<InvestmentPlan | null>(null);
  // Admin auth token & session live strictly in React/JS memory (never trusted from localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminNeedsSetup, setAdminNeedsSetup] = useState<boolean>(false);
  const [adminEnvConfigured, setAdminEnvConfigured] = useState<boolean>(false);
  const [isAdminAuthLoading, setIsAdminAuthLoading] = useState<boolean>(true);
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [trustedAdminDevice, setTrustedAdminDevice] = useState<{ name: string; role: string } | null>(null);
  const [currentAdminUser, setCurrentAdminUser] = useState<AdminMember | null>(null);
  const adminTokenRef = useRef<string | null>(null);
  const isAdminAuthRef = useRef<boolean>(false);
  const userPasswordCacheRef = useRef<Map<string, string>>(new Map());
  const clearAdminAuthError = useCallback(() => setAdminAuthError(null), []);

  useEffect(() => {
    adminTokenRef.current = adminToken;
    isAdminAuthRef.current = isAdminAuthenticated;
  }, [adminToken, isAdminAuthenticated]);

  // Global Theme State: Seamless Light & Dark Mode persisted in localStorage
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('prime_invest_theme');
      if (saved === 'dark' || saved === 'apple-dark') return 'dark';
    }
    return 'light';
  });

  const setTheme = (newTheme: ThemeMode) => {
    const normalized: ThemeMode =
      newTheme === 'dark' || newTheme === 'apple-dark' ? 'dark' : 'light';
    setThemeState(normalized);
    localStorage.setItem('prime_invest_theme', normalized);
  };

  const toggleTheme = () => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' || prev === 'apple-dark' ? 'light' : 'dark';
      localStorage.setItem('prime_invest_theme', next);
      return next;
    });
  };

  // Sync theme attribute and class to html root (keep admin console on light theme)
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      const isDarkActive =
        (theme === 'dark' || theme === 'apple-dark') && currentView !== 'admin';
      root.classList.remove('gold', 'apple-dark', 'apple-light');
      if (isDarkActive) {
        root.classList.add('dark');
        root.classList.remove('light');
        root.setAttribute('data-theme', 'dark');
        root.style.colorScheme = 'dark';
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
        root.setAttribute('data-theme', 'light');
        root.style.colorScheme = 'light';
      }
    }
  }, [theme, currentView]);

  // Admin Feature Modules State (loaded from server API & Firestore upon verified admin session)
  const [adminMembers, setAdminMembers] = useState<AdminMember[]>(INITIAL_ADMIN_MEMBERS);
  const [adminDbSyncStatus, setAdminDbSyncStatus] = useState<
    'synced' | 'signin_required' | 'rules_required'
  >('signin_required');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser || !fbUser.emailVerified) {
        setAdminDbSyncStatus((prev) => (prev === 'rules_required' ? prev : 'signin_required'));
        return;
      }

      // Silently restore admin session after page refresh if user is signed in with verified owner Google account
      if (
        !isAdminAuthRef.current &&
        sessionStorage.getItem('admin_manual_logout') !== '1' &&
        (fbUser.email || '').trim().toLowerCase() === 'kinginthenorth952@gmail.com'
      ) {
        try {
          const idToken = await fbUser.getIdToken();
          const res = await fetch('/api/admin/firebase-login', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken, rememberDevice: true }),
          });
          const json = await res.json().catch(() => ({}));
          if (res.ok && json.token && json.admin) {
            adminTokenRef.current = json.token;
            isAdminAuthRef.current = true;
            setAdminToken(json.token);
            setIsAdminAuthenticated(true);
            setAdminNeedsSetup(false);
            setAdminAuthError(null);
            setTrustedAdminDevice({ name: json.admin.name, role: json.admin.role });
            setCurrentAdminUser(sanitizeMemberForClient(json.admin));
            if (Array.isArray(json.members)) {
              setAdminMembers(json.members.map(sanitizeMemberForClient));
            }
          }
        } catch {
          // Ignore silent restore errors; login gate stays usable
        }
      }
    });
    return () => unsub();
  }, []);

  // Purge any legacy client-stored admin flags/credentials & query server setup status
  useEffect(() => {
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_admin_auth`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_current_admin`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_admin_members`);

    let active = true;
    fetch('/api/admin/status', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setAdminNeedsSetup(Boolean(data.needsSetup));
        setAdminEnvConfigured(Boolean(data.envConfigured));
        setTrustedAdminDevice(data.trustedDevice || null);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsAdminAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const [currencyAccounts, setCurrencyAccounts] = useState<CurrencyAccount[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_currency_accounts`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as CurrencyAccount[];
        return parsed.map((acc) => ({
          ...acc,
          accountTitle: acc.accountTitle
            .replace(/SIKKA POULTRY FARM/gi, 'SYSTEM INVEST')
            .replace(/SIKKA POULTRY/gi, 'SYSTEM INVEST')
            .replace(/HILAL\s*ROZGAR/gi, 'SYSTEM INVEST')
            .replace(/SYSTEMS?\s*HUB\s*PAY/gi, 'SYSTEM INVEST'),
        }));
      } catch { /* ignore */ }
    }
    return INITIAL_CURRENCY_ACCOUNTS;
  });

  const [packageCategories, setPackageCategories] = useState<PackageCategory[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_package_categories`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_PACKAGE_CATEGORIES;
  });

  const [taskRewards, setTaskRewards] = useState<TaskReward[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_task_rewards`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as TaskReward[];
        return parsed.map((t) => ({
          ...t,
          linkUrl: t.linkUrl
            .replace(/sikkapoultryfarm/gi, 'systeminvest')
            .replace(/hilalrozgar/gi, 'systeminvest')
            .replace(/systemshubpay/gi, 'systeminvest'),
        }));
      } catch { /* ignore */ }
    }
    return INITIAL_TASKS_REWARDS;
  });

  const [weeklySalaryTiers, setWeeklySalaryTiers] = useState<WeeklySalaryTier[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_salary_tiers`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_WEEKLY_SALARY_TIERS;
  });

  const [salaryClaims, setSalaryClaims] = useState<SalaryClaim[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_salary_claims`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_SALARY_CLAIMS;
  });

  const [platformExpenses, setPlatformExpenses] = useState<PlatformExpense[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_expenses`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_EXPENSES;
  });

  const [withdrawSlabs, setWithdrawSlabs] = useState<WithdrawSlab[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_withdraw_slabs`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_WITHDRAW_SLABS;
  });

  const [spinnerConfig, setSpinnerConfig] = useState<SpinnerGameConfig>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_spinner_config`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_SPINNER_CONFIG;
  });

  const [coinFlipConfig, setCoinFlipConfig] = useState<CoinFlipConfig>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_coin_flip_config`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_COIN_FLIP_CONFIG;
  });

  const [weakPasswords, setWeakPasswords] = useState<WeakPasswordUser[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_weak_passwords`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_WEAK_PASSWORDS;
  });

  const [blockedDevices, setBlockedDevices] = useState<BlockedDevice[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_blocked_devices`);
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_BLOCKED_DEVICES;
  });

  const [isDbConnected, setIsDbConnected] = useState<boolean>(false);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState<boolean>(() => isFirestoreQuotaExceeded());
  const [isSyncingCloud, setIsSyncingCloud] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  // Local Storage Mirroring (strictly stripping passwords and excluding admin session secrets)
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_user`, JSON.stringify(sanitizeUserForStorage(currentUser)));
    } else {
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_user`);
    }
    localStorage.setItem(
      `${LOCAL_STORAGE_KEY}_users`,
      JSON.stringify(users.map((u) => sanitizeUserForStorage(u)))
    );
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_plans`, JSON.stringify(plans));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_user_plans`, JSON.stringify(userPlans));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_deposits`, JSON.stringify(deposits));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_withdrawals`, JSON.stringify(withdrawals));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_transactions`, JSON.stringify(transactions));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_settings`, JSON.stringify(settings));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_currency_accounts`, JSON.stringify(currencyAccounts));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_package_categories`, JSON.stringify(packageCategories));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_task_rewards`, JSON.stringify(taskRewards));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_salary_tiers`, JSON.stringify(weeklySalaryTiers));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_salary_claims`, JSON.stringify(salaryClaims));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_expenses`, JSON.stringify(platformExpenses));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_withdraw_slabs`, JSON.stringify(withdrawSlabs));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_spinner_config`, JSON.stringify(spinnerConfig));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_coin_flip_config`, JSON.stringify(coinFlipConfig));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_weak_passwords`, JSON.stringify(weakPasswords));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_blocked_devices`, JSON.stringify(blockedDevices));
  }, [
    currentUser, 
    users, 
    plans, 
    userPlans, 
    deposits, 
    withdrawals, 
    transactions, 
    settings, 
    currencyAccounts,
    packageCategories,
    taskRewards,
    weeklySalaryTiers,
    salaryClaims,
    platformExpenses,
    withdrawSlabs,
    spinnerConfig,
    coinFlipConfig,
    weakPasswords,
    blockedDevices
  ]);

  // Quota-efficient Cloud Firestore loaders
  const loadPublicConfig = useCallback(async () => {
    if (isFirestoreQuotaExceeded()) {
      setIsQuotaExceeded(true);
      return;
    }
    try {
      const [settingsRes, plansRes] = await Promise.allSettled([
        getDoc(doc(db, 'settings', 'global')),
        getDocs(query(collection(db, 'plans'), limit(50))),
      ]);

      if (settingsRes.status === 'fulfilled') {
        setIsDbConnected(true);
        if (settingsRes.value.exists()) {
          setSettings(sanitizeSettings(settingsRes.value.data()));
        }
      } else {
        handleFirestoreError(settingsRes.reason, OperationType.GET, 'settings/global');
        if (isQuotaExceededError(settingsRes.reason)) setIsQuotaExceeded(true);
      }

      if (plansRes.status === 'fulfilled') {
        setIsDbConnected(true);
        if (!plansRes.value.empty) {
          const loadedPlans = plansRes.value.docs.map((d) => d.data() as InvestmentPlan);
          setPlans(sanitizePlans(loadedPlans));
        } else if (!localStorage.getItem(`${LOCAL_STORAGE_KEY}_plans_seeded_v1`)) {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_plans_seeded_v1`, 'true');
          INITIAL_PLANS.forEach((p) => {
            setDoc(doc(db, 'plans', p.id), p).catch((e) =>
              handleFirestoreError(e, OperationType.WRITE, `plans/${p.id}`)
            );
          });
        }
      } else {
        handleFirestoreError(plansRes.reason, OperationType.LIST, 'plans');
        if (isQuotaExceededError(plansRes.reason)) setIsQuotaExceeded(true);
      }
    } catch (e) {
      if (isQuotaExceededError(e) || isFirestoreQuotaExceeded()) setIsQuotaExceeded(true);
    }
  }, []);

  const loadUserScopedData = useCallback(async (user: User) => {
    if (isFirestoreQuotaExceeded()) {
      setIsQuotaExceeded(true);
      return;
    }
    try {
      const [upRes, depRes, wdRes, txRes, refRes] = await Promise.allSettled([
        getDocs(query(collection(db, 'user_plans'), where('userId', '==', user.id), limit(50))),
        getDocs(query(collection(db, 'deposits'), where('userId', '==', user.id), limit(50))),
        getDocs(query(collection(db, 'withdrawals'), where('userId', '==', user.id), limit(50))),
        getDocs(query(collection(db, 'transactions'), where('userId', '==', user.id), limit(100))),
        getDocs(query(collection(db, 'users'), where('referralBy', '==', user.username), limit(100))),
      ]);

      const checkErr = (res: PromiseSettledResult<unknown>, op: OperationType, path: string) => {
        if (res.status === 'rejected') {
          handleFirestoreError(res.reason, op, path);
          if (isQuotaExceededError(res.reason)) setIsQuotaExceeded(true);
        }
      };

      if (upRes.status === 'fulfilled') {
        setUserPlans(upRes.value.docs.map((d) => d.data() as UserActivePlan));
      } else {
        checkErr(upRes, OperationType.LIST, 'user_plans');
      }

      if (depRes.status === 'fulfilled') {
        const loaded = depRes.value.docs.map((d) => d.data() as DepositRecord);
        loaded.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setDeposits(loaded);
      } else {
        checkErr(depRes, OperationType.LIST, 'deposits');
      }

      if (wdRes.status === 'fulfilled') {
        const loaded = wdRes.value.docs.map((d) => d.data() as WithdrawRecord);
        loaded.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setWithdrawals(loaded);
      } else {
        checkErr(wdRes, OperationType.LIST, 'withdrawals');
      }

      if (txRes.status === 'fulfilled') {
        const loaded = txRes.value.docs.map((d) => d.data() as TransactionRecord);
        loaded.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setTransactions(loaded);
      } else {
        checkErr(txRes, OperationType.LIST, 'transactions');
      }

      if (refRes.status === 'fulfilled') {
        const refs = refRes.value.docs.map((d) => sanitizeUserForStorage(d.data() as User));
        setUsers((prev) => {
          const merged = new Map<string, User>();
          prev.forEach((u) => merged.set(u.id, sanitizeUserForStorage(u)));
          merged.set(user.id, sanitizeUserForStorage(user));
          refs.forEach((r) => merged.set(r.id, r));
          return Array.from(merged.values());
        });
      } else {
        checkErr(refRes, OperationType.LIST, 'users');
      }
    } catch (e) {
      if (isQuotaExceededError(e) || isFirestoreQuotaExceeded()) setIsQuotaExceeded(true);
    }
  }, []);

  const persistAdminMemberToFirestore = useCallback(async (member: AdminMember): Promise<boolean> => {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified || isFirestoreQuotaExceeded()) {
      setAdminDbSyncStatus('signin_required');
      return false;
    }
    if (member.id === 'adm-env-root') return false;

    const cleanUsername = (member.username || member.email.split('@')[0] || 'admin')
      .toLowerCase()
      .replace(/[^a-z0-9_.-]/g, '')
      .slice(0, 32);
    const cleanEmail = member.email.trim().toLowerCase().slice(0, 128);
    const nowDate = new Date().toISOString().split('T')[0];

    const accountDoc = {
      id: member.id,
      name: member.name.trim().slice(0, 80),
      username: cleanUsername.length >= 3 ? cleanUsername : `adm_${cleanUsername}`.slice(0, 32),
      email: cleanEmail,
      role: member.role,
      status: member.status,
      phone: (member.phone || '').slice(0, 32),
      createdAt: (member.createdAt || nowDate).slice(0, 64),
      lastActive: (member.lastActive || 'Active').slice(0, 64),
    };

    const emailDoc = {
      email: cleanEmail,
      adminId: member.id,
      name: accountDoc.name,
      username: accountDoc.username,
      role: member.role,
      status: member.status,
      updatedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'admin_accounts', member.id), accountDoc, { merge: true });
      await setDoc(doc(db, 'admin_emails', cleanEmail), emailDoc, { merge: true });
      setAdminDbSyncStatus('synced');
      return true;
    } catch (err) {
      const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
      if (msg.includes('permission') || msg.includes('insufficient')) {
        setAdminDbSyncStatus('rules_required');
      } else if (isQuotaExceededError(err)) {
        setIsQuotaExceeded(true);
      }
      return false;
    }
  }, []);

  const syncAdminDirectoryWithFirestore = useCallback(
    async (serverMembers?: AdminMember[]) => {
      if (!isAdminAuthRef.current || !adminTokenRef.current) return;
      const fbUser = auth.currentUser;
      if (!fbUser || !fbUser.emailVerified) {
        setAdminDbSyncStatus('signin_required');
        return;
      }
      if (isFirestoreQuotaExceeded()) {
        setIsQuotaExceeded(true);
        return;
      }

      try {
        const snap = await getDocs(query(collection(db, 'admin_accounts'), limit(100)));
        const cloudMembers = snap.docs.map((d) => sanitizeMemberForClient(d.data() as AdminMember));

        // Ensure owner Super Admin record exists in Firestore when owner connects
        const fbEmail = (fbUser.email || '').trim().toLowerCase();
        if (
          fbEmail === 'kinginthenorth952@gmail.com' &&
          !cloudMembers.some((m) => m.email.toLowerCase() === fbEmail || m.id === 'adm-owner-root')
        ) {
          const ownerRecord: AdminMember = {
            id: 'adm-owner-root',
            name: fbUser.displayName?.trim() || 'Platform Owner',
            username: 'owner_admin',
            email: fbEmail,
            role: 'Super Admin',
            status: 'active',
            phone: '',
            createdAt: new Date().toISOString().split('T')[0],
            lastActive: 'Active Now',
          };
          const ok = await persistAdminMemberToFirestore(ownerRecord);
          if (ok) {
            cloudMembers.unshift(ownerRecord);
          }
        }

        // Persist any newly created server-side accounts that aren't in Firestore yet
        for (const srv of serverMembers || []) {
          if (
            srv.id !== 'adm-env-root' &&
            !cloudMembers.some(
              (c) => c.id === srv.id || c.email.toLowerCase() === srv.email.toLowerCase()
            )
          ) {
            const ok = await persistAdminMemberToFirestore(srv);
            if (ok) cloudMembers.push(sanitizeMemberForClient(srv));
          }
        }

        if (cloudMembers.length > 0) {
          const syncRes = await fetch('/api/admin/members/sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${adminTokenRef.current}`,
            },
            body: JSON.stringify({ members: cloudMembers }),
          });
          if (syncRes.ok) {
            const syncJson = await syncRes.json().catch(() => ({}));
            if (Array.isArray(syncJson.members)) {
              setAdminMembers(syncJson.members.map(sanitizeMemberForClient));
            } else {
              setAdminMembers(cloudMembers);
            }
          } else {
            setAdminMembers(cloudMembers);
          }
        }
        setAdminDbSyncStatus('synced');
      } catch (err) {
        const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
        if (msg.includes('permission') || msg.includes('insufficient')) {
          setAdminDbSyncStatus('rules_required');
        } else if (isQuotaExceededError(err)) {
          setIsQuotaExceeded(true);
        }
      }
    },
    [persistAdminMemberToFirestore]
  );

  const loadAdminScopedData = useCallback(async () => {
    if (!isAdminAuthRef.current || !adminTokenRef.current) return;
    if (isFirestoreQuotaExceeded()) {
      setIsQuotaExceeded(true);
      return;
    }
    setIsSyncingCloud(true);
    try {
      const [usersRes, upRes, depRes, wdRes, txRes, settingsRes, plansRes] = await Promise.allSettled([
        getDocs(query(collection(db, 'users'), limit(500))),
        getDocs(query(collection(db, 'user_plans'), limit(300))),
        getDocs(query(collection(db, 'deposits'), limit(200))),
        getDocs(query(collection(db, 'withdrawals'), limit(200))),
        getDocs(query(collection(db, 'transactions'), limit(300))),
        getDoc(doc(db, 'settings', 'global')),
        getDocs(query(collection(db, 'plans'), limit(50))),
      ]);

      const checkErr = (res: PromiseSettledResult<unknown>, op: OperationType, path: string) => {
        if (res.status === 'rejected') {
          handleFirestoreError(res.reason, op, path);
          if (isQuotaExceededError(res.reason)) setIsQuotaExceeded(true);
        }
      };

      if (usersRes.status === 'fulfilled') {
        setIsDbConnected(true);
        setUsers(
          usersRes.value.docs.map((d) => {
            const rawUser = d.data() as User;
            if (rawUser.password) {
              userPasswordCacheRef.current.set(rawUser.id, rawUser.password);
            }
            return sanitizeUserForStorage(rawUser);
          })
        );
      } else {
        checkErr(usersRes, OperationType.LIST, 'users');
      }

      if (upRes.status === 'fulfilled') {
        setUserPlans(upRes.value.docs.map((d) => d.data() as UserActivePlan));
      } else {
        checkErr(upRes, OperationType.LIST, 'user_plans');
      }

      if (depRes.status === 'fulfilled') {
        const loaded = depRes.value.docs.map((d) => d.data() as DepositRecord);
        loaded.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setDeposits(loaded);
      } else {
        checkErr(depRes, OperationType.LIST, 'deposits');
      }

      if (wdRes.status === 'fulfilled') {
        const loaded = wdRes.value.docs.map((d) => d.data() as WithdrawRecord);
        loaded.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setWithdrawals(loaded);
      } else {
        checkErr(wdRes, OperationType.LIST, 'withdrawals');
      }

      if (txRes.status === 'fulfilled') {
        const loaded = txRes.value.docs.map((d) => d.data() as TransactionRecord);
        loaded.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setTransactions(loaded);
      } else {
        checkErr(txRes, OperationType.LIST, 'transactions');
      }

      if (settingsRes.status === 'fulfilled' && settingsRes.value.exists()) {
        setSettings(sanitizeSettings(settingsRes.value.data()));
      } else if (settingsRes.status === 'rejected') {
        checkErr(settingsRes, OperationType.GET, 'settings/global');
      }

      if (plansRes.status === 'fulfilled' && !plansRes.value.empty) {
        setPlans(sanitizePlans(plansRes.value.docs.map((d) => d.data() as InvestmentPlan)));
      } else if (plansRes.status === 'rejected') {
        checkErr(plansRes, OperationType.LIST, 'plans');
      }

      await syncAdminDirectoryWithFirestore();
    } finally {
      setIsSyncingCloud(false);
    }
  }, [syncAdminDirectoryWithFirestore]);

  const refreshCloudData = useCallback(async () => {
    await loadPublicConfig();
    if (isAdminAuthenticated) {
      await loadAdminScopedData();
    } else if (currentUserRef.current) {
      await loadUserScopedData(currentUserRef.current);
    }
  }, [isAdminAuthenticated, loadAdminScopedData, loadPublicConfig, loadUserScopedData]);

  // 1. One-time public config load on boot (no continuous whole-DB listeners for visitors)
  useEffect(() => {
    void loadPublicConfig();
  }, [loadPublicConfig]);

  // 2. Scoped user sync (1 live user doc + bounded user-owned one-time queries)
  const currentUserId = currentUser?.id;
  const currentUserName = currentUser?.username;
  useEffect(() => {
    if (!currentUserId || isAdminAuthenticated) return;
    if (isFirestoreQuotaExceeded()) {
      setIsQuotaExceeded(true);
      return;
    }

    if (currentUserRef.current) {
      void loadUserScopedData(currentUserRef.current);
    }

    const unsubSelf = onSnapshot(
      doc(db, 'users', currentUserId),
      (docSnap) => {
        setIsDbConnected(true);
        if (docSnap.exists()) {
          const updated = sanitizeUserForStorage(docSnap.data() as User);
          setCurrentUser(updated);
          setUsers((prev) => {
            const exists = prev.some((u) => u.id === updated.id);
            return exists ? prev.map((u) => (u.id === updated.id ? updated : u)) : [updated, ...prev];
          });
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `users/${currentUserId}`);
        if (isQuotaExceededError(err) || isFirestoreQuotaExceeded()) {
          setIsQuotaExceeded(true);
        }
      }
    );

    return () => {
      unsubSelf();
    };
  }, [currentUserId, currentUserName, isAdminAuthenticated, loadUserScopedData]);

  // 3. Admin-only bounded sync when admin signs in
  useEffect(() => {
    if (!isAdminAuthenticated) return;
    void loadAdminScopedData();
  }, [isAdminAuthenticated, loadAdminScopedData]);

  // Keep fresh refs for the automated ROI engine
  const usersRef = useRef<User[]>(users);
  const userPlansRef = useRef<UserActivePlan[]>(userPlans);
  const transactionsRef = useRef<TransactionRecord[]>(transactions);
  const settingsRef = useRef<SystemSettings>(settings);
  const currentUserRef = useRef<User | null>(currentUser);
  const autoProfitLockRef = useRef(false);

  useEffect(() => {
    usersRef.current = users;
  }, [users]);

  useEffect(() => {
    userPlansRef.current = userPlans;
  }, [userPlans]);

  useEffect(() => {
    transactionsRef.current = transactions;
  }, [transactions]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  // Automated 24h ROI profit distribution framework (idempotent across sessions & reloads)
  const runAutomatedProfitCycle = useCallback(() => {
    if (autoProfitLockRef.current) return;
    const activeSettings = settingsRef.current;
    if (activeSettings.autoProfitEnabled === false) return;

    const currentPlans = userPlansRef.current;
    const currentUsers = usersRef.current;
    const currentTxs = transactionsRef.current;
    if (currentPlans.length === 0 || currentUsers.length === 0) return;

    const nowMs = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const todayIsoDate = new Date(nowMs).toISOString().split('T')[0];

    const planUpdates: Array<{
      planId: string;
      earnedSoFar: number;
      daysPassed: number;
      lastClaimDate: string;
      status: 'active' | 'completed';
    }> = [];
    const userCredits = new Map<string, number>();
    const newTxs: TransactionRecord[] = [];

    for (const plan of currentPlans) {
      if (plan.status !== 'active') continue;
      const startMs = new Date(plan.startDate).getTime();
      if (isNaN(startMs)) continue;

      const elapsedDays = Math.floor((nowMs - startMs) / dayMs);
      const targetDays = Math.min(plan.durationDays, Math.max(0, elapsedDays));
      const alreadyPassed = plan.daysPassed || 0;

      if (targetDays <= alreadyPassed) continue;

      const deterministicTxId = `tx-autoroi-${plan.id}-day-${targetDays}`.slice(0, 128);
      if (currentTxs.some((tx) => tx.id === deterministicTxId)) continue;

      const daysDelta = targetDays - alreadyPassed;
      const remainingCap = Math.max(0, plan.totalEarningTarget - (plan.earnedSoFar || 0));
      const creditAmount = Math.min(daysDelta * plan.dailyEarning, remainingCap);
      const nextEarned = (plan.earnedSoFar || 0) + creditAmount;
      const isCompleted = targetDays >= plan.durationDays || nextEarned >= plan.totalEarningTarget;

      planUpdates.push({
        planId: plan.id,
        earnedSoFar: nextEarned,
        daysPassed: targetDays,
        lastClaimDate: todayIsoDate,
        status: isCompleted ? 'completed' : 'active',
      });

      if (creditAmount > 0) {
        userCredits.set(plan.userId, (userCredits.get(plan.userId) || 0) + creditAmount);
        const owner = currentUsers.find((u) => u.id === plan.userId);
        newTxs.push({
          id: deterministicTxId,
          userId: plan.userId,
          username: owner?.username || '',
          type: 'task_earning',
          amount: creditAmount,
          description: `Automated Daily ROI (${daysDelta}d): ${plan.planName}`.slice(0, 256),
          status: 'completed',
          createdAt: new Date(nowMs).toISOString(),
        });
      }
    }

    if (planUpdates.length === 0) return;

    autoProfitLockRef.current = true;
    try {
      const updateMap = new Map(planUpdates.map((u) => [u.planId, u]));
      setUserPlans((prev) =>
        prev.map((p) => {
          const upd = updateMap.get(p.id);
          return upd
            ? {
                ...p,
                earnedSoFar: upd.earnedSoFar,
                daysPassed: upd.daysPassed,
                lastClaimDate: upd.lastClaimDate,
                status: upd.status,
              }
            : p;
        })
      );

      planUpdates.forEach((upd) => {
        updateDoc(doc(db, 'user_plans', upd.planId), {
          earnedSoFar: upd.earnedSoFar,
          daysPassed: upd.daysPassed,
          lastClaimDate: upd.lastClaimDate,
          status: upd.status,
        }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `user_plans/${upd.planId}`));
      });

      if (userCredits.size > 0) {
        setUsers((prev) =>
          prev.map((u) => {
            const credit = userCredits.get(u.id);
            if (!credit) return u;
            const nextBal = (u.balance || 0) + credit;
            updateDoc(doc(db, 'users', u.id), { balance: nextBal }).catch((e) =>
              handleFirestoreError(e, OperationType.UPDATE, `users/${u.id}`)
            );
            return { ...u, balance: nextBal };
          })
        );

        const activeCurr = currentUserRef.current;
        if (activeCurr && userCredits.has(activeCurr.id)) {
          const credit = userCredits.get(activeCurr.id) || 0;
          setCurrentUser((prev) => (prev ? { ...prev, balance: (prev.balance || 0) + credit } : null));
        }
      }

      if (newTxs.length > 0) {
        setTransactions((prev) => {
          const existingIds = new Set(prev.map((t) => t.id));
          const uniqueNew = newTxs.filter((t) => !existingIds.has(t.id));
          return [...uniqueNew, ...prev];
        });
        newTxs.forEach((tx) => {
          setDoc(doc(db, 'transactions', tx.id), tx).catch((e) =>
            handleFirestoreError(e, OperationType.WRITE, `transactions/${tx.id}`)
          );
        });
      }
    } finally {
      setTimeout(() => {
        autoProfitLockRef.current = false;
      }, 2000);
    }
  }, []);

  // Run automated profit cycle when logged in & every 60 seconds
  useEffect(() => {
    if (!isDbConnected || (!currentUserId && !isAdminAuthenticated)) return;
    const timer = setTimeout(() => {
      runAutomatedProfitCycle();
    }, 1200);
    return () => clearTimeout(timer);
  }, [isDbConnected, currentUserId, isAdminAuthenticated, userPlans.length, users.length, settings.autoProfitEnabled, runAutomatedProfitCycle]);

  useEffect(() => {
    if (!currentUserId && !isAdminAuthenticated) return;
    const interval = setInterval(() => {
      runAutomatedProfitCycle();
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, [currentUserId, isAdminAuthenticated, runAutomatedProfitCycle]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Submit Manual Deposit (Cloud + Local)
  const submitDeposit = async (
    gateway: string,
    amount: number,
    transactionId: string,
    screenshotUrl?: string,
    planId?: string
  ): Promise<boolean> => {
    if (!currentUser) return false;
    if (currentUser.status === 'blocked') {
      showToast('Account is suspended. Deposits are disabled.', 'error');
      return false;
    }
    if (settings.enableDeposits === false) {
      showToast('Deposits are temporarily paused for maintenance.', 'error');
      return false;
    }

    const cleanGateway = gateway.trim().slice(0, 64);
    const cleanTrxId = transactionId.trim().slice(0, 128);
    const minDep = Math.max(100, Number(settings.minDeposit) || 100);
    const maxDep = Math.max(minDep, Number(settings.maxDeposit) || 5000000);

    if (!cleanGateway || !cleanTrxId) {
      showToast('Gateway and transaction ID are required.', 'error');
      return false;
    }
    if (!Number.isFinite(amount) || amount < minDep || amount > maxDep) {
      showToast(`Deposit amount must be between Rs${minDep.toLocaleString()} and Rs${maxDep.toLocaleString()}.`, 'error');
      return false;
    }
    if (screenshotUrl && !isSafeImageUrl(screenshotUrl)) {
      showToast('Invalid deposit receipt image format.', 'error');
      return false;
    }

    const cleanAmount = Math.round(amount * 100) / 100;

    const newDeposit: DepositRecord = {
      id: `dep-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      gateway: cleanGateway,
      amount: cleanAmount,
      transactionId: cleanTrxId,
      screenshotUrl,
      status: 'pending',
      planId,
      createdAt: new Date().toISOString(),
    };

    setDeposits((prev) => [newDeposit, ...prev]);

    const updatedPending = (currentUser.pendingDeposit || 0) + cleanAmount;
    setCurrentUser((prev) => {
      if (!prev) return null;
      return { ...prev, pendingDeposit: updatedPending };
    });

    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, pendingDeposit: updatedPending } : u))
    );

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      type: 'deposit',
      amount: cleanAmount,
      description: `Manual Deposit (${cleanGateway}) - TID: ${cleanTrxId}`.slice(0, 256),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);

    // Asynchronous Cloud Firestore Persistence
    setDoc(doc(db, 'deposits', newDeposit.id), newDeposit).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `deposits/${newDeposit.id}`)
    );
    setDoc(doc(db, 'transactions', newTx.id), newTx).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `transactions/${newTx.id}`)
    );
    updateDoc(doc(db, 'users', currentUser.id), {
      pendingDeposit: updatedPending,
    }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${currentUser.id}`));

    showToast('Deposit submitted successfully! Waiting for admin approval.', 'success');
    return true;
  };

  // Submit Withdrawal Request (Cloud + Local)
  const submitWithdraw = async (
    gateway: string,
    amount: number,
    accountNumber: string,
    accountName: string,
    screenshotUrl?: string
  ): Promise<boolean> => {
    if (!currentUser) return false;
    if (currentUser.status === 'blocked') {
      showToast('Account is suspended. Withdrawals are disabled.', 'error');
      return false;
    }
    if (settings.enableWithdrawals === false) {
      showToast('Withdrawals are temporarily paused for maintenance.', 'error');
      return false;
    }

    if (currentUser.withdrawLocked) {
      showToast('Withdrawals are locked on your account. Please contact administration.', 'error');
      return false;
    }

    const minWd = Math.max(100, Number(settings.minWithdraw) || 200);
    const maxWd = Math.max(minWd, Number(settings.maxWithdraw) || 500000);
    const cleanAmount = Math.round(amount * 100) / 100;

    if (!Number.isFinite(amount) || cleanAmount < minWd || cleanAmount > maxWd) {
      showToast(`Withdrawal amount must be between Rs${minWd.toLocaleString()} and Rs${maxWd.toLocaleString()}.`, 'error');
      return false;
    }

    if (currentUser.balance < cleanAmount) {
      showToast('Insufficient balance for withdrawal.', 'error');
      return false;
    }

    const cleanGateway = gateway.trim().slice(0, 64);
    const cleanAccNum = accountNumber.trim().slice(0, 64);
    const cleanAccName = accountName.trim().slice(0, 64);
    if (!cleanGateway || !cleanAccNum || !cleanAccName) {
      showToast('Please enter valid payout gateway and account details.', 'error');
      return false;
    }
    if (screenshotUrl && !isSafeImageUrl(screenshotUrl)) {
      showToast('Invalid verification attachment image.', 'error');
      return false;
    }

    const newWithdraw: WithdrawRecord = {
      id: `wd-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      gateway: cleanGateway,
      amount: cleanAmount,
      accountNumber: cleanAccNum,
      accountName: cleanAccName,
      ...(screenshotUrl ? { screenshotUrl } : {}),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const nextBalance = Math.round((currentUser.balance - cleanAmount) * 100) / 100;
    const nextPendingWithdraw = Math.round(((currentUser.pendingWithdraw || 0) + cleanAmount) * 100) / 100;

    setWithdrawals((prev) => [newWithdraw, ...prev]);

    setCurrentUser((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        balance: nextBalance,
        pendingWithdraw: nextPendingWithdraw,
      };
    });

    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              balance: nextBalance,
              pendingWithdraw: nextPendingWithdraw,
            }
          : u
      )
    );

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      type: 'withdraw',
      amount: cleanAmount,
      description: `Withdraw Request to ${cleanAccName} (${cleanAccNum})`.slice(0, 256),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);

    // Firestore write
    setDoc(doc(db, 'withdrawals', newWithdraw.id), newWithdraw).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `withdrawals/${newWithdraw.id}`)
    );
    setDoc(doc(db, 'transactions', newTx.id), newTx).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `transactions/${newTx.id}`)
    );
    updateDoc(doc(db, 'users', currentUser.id), {
      balance: nextBalance,
      pendingWithdraw: nextPendingWithdraw,
    }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${currentUser.id}`));

    showToast('Withdrawal request submitted! Processing soon.', 'success');
    return true;
  };

  // Buy Plan with Available Balance
  const buyPlanWithBalance = async (planId: string): Promise<boolean> => {
    if (!currentUser) return false;
    if (currentUser.status === 'blocked') {
      showToast('Account is suspended. Plan purchases are disabled.', 'error');
      return false;
    }
    const plan = plans.find((p) => p.id === planId);
    if (!plan || !plan.isActive || !Number.isFinite(plan.price) || plan.price < 0) {
      showToast('Selected investment plan is unavailable.', 'error');
      return false;
    }

    if (currentUser.balance < plan.price) {
      showToast('Insufficient balance. Please deposit funds first.', 'error');
      return false;
    }

    const nextBalance = Math.round((currentUser.balance - plan.price) * 100) / 100;
    const nextInvested = Math.round(((currentUser.totalInvested || 0) + plan.price) * 100) / 100;

    setCurrentUser((prev) => {
      if (!prev) return null;
      return { ...prev, balance: nextBalance, totalInvested: nextInvested };
    });

    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id ? { ...u, balance: nextBalance, totalInvested: nextInvested } : u
      )
    );

    const newActivePlan: UserActivePlan = {
      id: `usr-plan-${Date.now()}`,
      userId: currentUser.id,
      planId: plan.id,
      planName: plan.name,
      price: plan.price,
      dailyEarning: plan.dailyEarning,
      totalEarningTarget: plan.totalEarning,
      earnedSoFar: 0,
      durationDays: plan.durationDays,
      daysPassed: 0,
      startDate: new Date().toISOString(),
      status: 'active',
    };

    setUserPlans((prev) => [newActivePlan, ...prev]);

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      type: 'plan_buy',
      amount: plan.price,
      description: `Purchased ${plan.name}`.slice(0, 256),
      status: 'completed',
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);

    // Firestore write
    setDoc(doc(db, 'user_plans', newActivePlan.id), newActivePlan).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `user_plans/${newActivePlan.id}`)
    );
    setDoc(doc(db, 'transactions', newTx.id), newTx).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `transactions/${newTx.id}`)
    );
    updateDoc(doc(db, 'users', currentUser.id), {
      balance: nextBalance,
      totalInvested: nextInvested,
    }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${currentUser.id}`));

    showToast(`Successfully subscribed to ${plan.name}!`, 'success');
    return true;
  };

  // User Login with targeted Firestore lookup + PBKDF2 password verification & transparent upgrade
  const userLogin = async (usernameOrNumber: string, password?: string): Promise<boolean> => {
    const raw = usernameOrNumber.trim();
    const clean = raw.toLowerCase();
    const cleanCompact = clean.replace(/\s+/g, '');
    const cleanPassword = (password || '').trim();

    if (!clean) {
      showToast('Please enter your username.', 'error');
      return false;
    }
    if (!cleanPassword) {
      showToast('Please enter your password.', 'error');
      return false;
    }

    let found: User | undefined;

    if (!isFirestoreQuotaExceeded()) {
      try {
        const byUsername = await getDocs(
          query(collection(db, 'users'), where('username', '==', clean), limit(1))
        );
        if (!byUsername.empty) {
          found = byUsername.docs[0].data() as User;
        } else {
          const byMobile = await getDocs(
            query(collection(db, 'users'), where('mobile', '==', raw), limit(1))
          );
          if (!byMobile.empty) {
            found = byMobile.docs[0].data() as User;
          } else {
            const byEmail = await getDocs(
              query(collection(db, 'users'), where('email', '==', clean), limit(1))
            );
            if (!byEmail.empty) {
              found = byEmail.docs[0].data() as User;
            }
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'users');
        if (isQuotaExceededError(err) || isFirestoreQuotaExceeded()) {
          setIsQuotaExceeded(true);
        }
      }
    }

    if (!found) {
      found = users.find(
        (u) =>
          u.username.toLowerCase() === clean ||
          (u.mobile && u.mobile.replace(/\s+/g, '').toLowerCase() === cleanCompact) ||
          (u.email && u.email.toLowerCase() === clean)
      );
    }

    if (found) {
      if (found.status === 'blocked') {
        showToast('Account is suspended. Please contact admin.', 'error');
        return false;
      }

      const storedHash = found.password || userPasswordCacheRef.current.get(found.id);
      if (!storedHash) {
        showToast(
          isFirestoreQuotaExceeded()
            ? 'Daily database read limit reached. Please retry after quota reset.'
            : 'Unable to verify account credentials. Please retry.',
          'error'
        );
        return false;
      }

      const isValidPwd = await verifyUserPassword(cleanPassword, storedHash);
      if (!isValidPwd) {
        showToast('Incorrect password. Please try again.', 'error');
        return false;
      }

      // Transparently upgrade legacy plaintext password to salted PBKDF2 hash
      if (!isHashedPassword(storedHash)) {
        try {
          const upgradedHash = await hashUserPassword(cleanPassword);
          userPasswordCacheRef.current.set(found.id, upgradedHash);
          updateDoc(doc(db, 'users', found.id), { password: upgradedHash }).catch((e) =>
            handleFirestoreError(e, OperationType.UPDATE, `users/${found.id}`)
          );
        } catch { /* ignore hash migration errors */ }
      } else {
        userPasswordCacheRef.current.set(found.id, storedHash);
      }

      const safeUser = sanitizeUserForStorage(found);
      setUsers((prev) =>
        prev.some((u) => u.id === safeUser.id)
          ? prev.map((u) => (u.id === safeUser.id ? safeUser : u))
          : [safeUser, ...prev]
      );
      setCurrentUser(safeUser);
      showToast(`Welcome back, ${safeUser.username}!`, 'success');
      return true;
    } else if (isFirestoreQuotaExceeded()) {
      showToast('Daily database read limit reached. Please try again after quota reset or upgrade.', 'error');
      return false;
    } else {
      showToast('Account not found. Please check your username or register.', 'error');
      return false;
    }
  };

  // Fresh User Registration (Targeted uniqueness, strong validation & PBKDF2 password hashing)
  const userRegister = async (data: Partial<User>): Promise<boolean> => {
    const cleanUsername = (data.username || '').toLowerCase().trim().replace(/\s+/g, '');
    const cleanEmail = (data.email || '').toLowerCase().trim();
    const cleanMobile = (data.mobile || '').trim();
    const cleanMobileCompact = cleanMobile.replace(/\s+/g, '');
    const cleanPassword = (data.password || '').trim();

    if (!isValidUsername(cleanUsername)) {
      showToast('Username must be 3-32 characters (letters, numbers, dots, underscores, or hyphens).', 'error');
      return false;
    }
    if (!cleanMobile || cleanMobile.replace(/\D/g, '').length < 10 || cleanMobile.length > 20) {
      showToast('Please enter a valid mobile number (at least 10 digits).', 'error');
      return false;
    }
    if (cleanPassword.length < 6 || cleanPassword.length > 128) {
      showToast('Password must be between 6 and 128 characters.', 'error');
      return false;
    }

    let existing = users.find(
      (u) =>
        u.username.toLowerCase() === cleanUsername ||
        (cleanMobileCompact && u.mobile && u.mobile.replace(/\s+/g, '') === cleanMobileCompact) ||
        (cleanEmail && u.email && u.email.toLowerCase() === cleanEmail)
    );

    if (!existing && !isFirestoreQuotaExceeded()) {
      try {
        const dupUser = await getDocs(
          query(collection(db, 'users'), where('username', '==', cleanUsername), limit(1))
        );
        if (!dupUser.empty) {
          existing = dupUser.docs[0].data() as User;
        } else if (cleanMobile) {
          const dupMob = await getDocs(
            query(collection(db, 'users'), where('mobile', '==', cleanMobile), limit(1))
          );
          if (!dupMob.empty) {
            existing = dupMob.docs[0].data() as User;
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'users');
        if (isQuotaExceededError(err) || isFirestoreQuotaExceeded()) {
          setIsQuotaExceeded(true);
        }
      }
    }

    if (existing) {
      showToast('An account with this username or number already exists. Please sign in.', 'error');
      return false;
    }

    // Resolve sponsor / upliner from provided referral code or username
    const rawRef = (data.referralBy || '').trim().replace(/^@/, '');
    let resolvedReferralBy = 'Direct User';
    let uplinerUser: User | undefined;

    if (rawRef && rawRef.toLowerCase() !== 'direct user' && rawRef.toLowerCase() !== 'direct') {
      uplinerUser = users.find(
        (u) =>
          u.username.toLowerCase() === rawRef.toLowerCase() ||
          u.id.toLowerCase() === rawRef.toLowerCase() ||
          (u.email && u.email.toLowerCase() === rawRef.toLowerCase())
      );
      if (!uplinerUser && !isFirestoreQuotaExceeded()) {
        try {
          const refSnap = await getDocs(
            query(collection(db, 'users'), where('username', '==', rawRef.toLowerCase()), limit(1))
          );
          if (!refSnap.empty) {
            uplinerUser = refSnap.docs[0].data() as User;
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'users');
        }
      }
      if (uplinerUser && uplinerUser.username.toLowerCase() !== cleanUsername) {
        resolvedReferralBy = uplinerUser.username;
      } else if (rawRef.toLowerCase() !== cleanUsername) {
        resolvedReferralBy = rawRef.slice(0, 64);
      }
    }

    let hashedPassword: string;
    try {
      hashedPassword = await hashUserPassword(cleanPassword);
    } catch {
      showToast('Unable to initialize secure registration. Please retry.', 'error');
      return false;
    }

    const newUserForCloud: User = {
      id: `usr-${Date.now()}`,
      firstName: (data.firstName || cleanUsername).slice(0, 64),
      lastName: (data.lastName || '').slice(0, 64),
      username: cleanUsername,
      email: cleanEmail.slice(0, 128),
      password: hashedPassword,
      mobile: cleanMobile,
      country: (data.country || 'Pakistan').slice(0, 64),
      referralBy: resolvedReferralBy,
      balance: 0,
      pendingDeposit: 0,
      totalDeposit: 0,
      pendingWithdraw: 0,
      totalWithdraw: 0,
      teamCount: 0,
      teamInvestment: 0,
      teamCommission: 0,
      withdrawLocked: false,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    userPasswordCacheRef.current.set(newUserForCloud.id, hashedPassword);
    const safeNewUser = sanitizeUserForStorage(newUserForCloud);

    setUsers((prev) => [...prev, safeNewUser]);
    setCurrentUser(safeNewUser);

    // Save directly to Firestore collection 'users' (with salted PBKDF2 hash)
    setDoc(doc(db, 'users', newUserForCloud.id), newUserForCloud).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `users/${newUserForCloud.id}`)
    );

    // If registered via a verified upliner, increment their teamCount & record transaction
    if (uplinerUser) {
      const newTeamCount = (uplinerUser.teamCount || 0) + 1;
      const updatedUpliner = sanitizeUserForStorage({
        ...uplinerUser,
        teamCount: newTeamCount,
      });

      setUsers((prev) => prev.map((u) => (u.id === uplinerUser!.id ? updatedUpliner : u)));

      updateDoc(doc(db, 'users', uplinerUser.id), {
        teamCount: newTeamCount,
      }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${uplinerUser!.id}`));

      const refTx: TransactionRecord = {
        id: `tx-ref-${Date.now()}`,
        userId: uplinerUser.id,
        username: uplinerUser.username,
        type: 'referral_bonus',
        amount: 0,
        description: `New partner @${safeNewUser.username} joined via your referral invitation link!`.slice(0, 256),
        status: 'completed',
        createdAt: new Date().toISOString(),
      };
      setTransactions((prev) => [refTx, ...prev]);
      setDoc(doc(db, 'transactions', refTx.id), refTx).catch((e) =>
        handleFirestoreError(e, OperationType.WRITE, `transactions/${refTx.id}`)
      );
    }

    showToast(`Account created successfully! Welcome, ${safeNewUser.username}.`, 'success');
    return true;
  };

  // Link an existing account to a sponsor/upliner (for users who signed up before invite was linked)
  const linkUserReferral = async (uplinerUsername: string): Promise<boolean> => {
    if (!currentUser) {
      showToast('Please sign in to link a sponsor.', 'error');
      return false;
    }

    const cleanUpliner = uplinerUsername.trim().replace(/^@/, '').toLowerCase();
    if (!cleanUpliner) {
      showToast('Please enter your sponsor\'s username.', 'error');
      return false;
    }

    if (cleanUpliner === currentUser.username.toLowerCase()) {
      showToast('You cannot use your own username as your referral sponsor.', 'error');
      return false;
    }

    let upliner = users.find(
      (u) =>
        u.username.toLowerCase() === cleanUpliner ||
        u.id.toLowerCase() === cleanUpliner ||
        (u.email && u.email.toLowerCase() === cleanUpliner)
    );

    if (!upliner && !isFirestoreQuotaExceeded()) {
      try {
        const snap = await getDocs(
          query(collection(db, 'users'), where('username', '==', cleanUpliner), limit(1))
        );
        if (!snap.empty) {
          upliner = snap.docs[0].data() as User;
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'users');
      }
    }

    if (!upliner) {
      showToast(`Sponsor username "${uplinerUsername}" not found. Please verify spelling.`, 'error');
      return false;
    }

    const updatedCurrent: User = {
      ...currentUser,
      referralBy: upliner.username,
    };
    setCurrentUser(updatedCurrent);
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updatedCurrent : u)));

    // Increment upliner's teamCount
    const newTeamCount = (upliner.teamCount || 0) + 1;
    const updatedUpliner: User = {
      ...upliner,
      teamCount: newTeamCount,
    };
    setUsers((prev) => prev.map((u) => (u.id === upliner.id ? updatedUpliner : u)));

    // Update in Firestore
    await updateDoc(doc(db, 'users', currentUser.id), { referralBy: upliner.username }).catch((e) =>
      handleFirestoreError(e, OperationType.UPDATE, `users/${currentUser.id}`)
    );
    await updateDoc(doc(db, 'users', upliner.id), { teamCount: newTeamCount }).catch((e) =>
      handleFirestoreError(e, OperationType.UPDATE, `users/${upliner.id}`)
    );

    // Add activity record
    const refTx: TransactionRecord = {
      id: `tx-ref-link-${Date.now()}`,
      userId: upliner.id,
      username: upliner.username,
      type: 'referral_bonus',
      amount: 0,
      description: `Partner @${currentUser.username} linked your invitation referral!`,
      status: 'completed',
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [refTx, ...prev]);
    setDoc(doc(db, 'transactions', refTx.id), refTx).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `transactions/${refTx.id}`)
    );

    showToast(`Successfully linked to sponsor @${upliner.username}!`, 'success');
    return true;
  };

  const ensureAdminSession = (): boolean => {
    if (!isAdminAuthRef.current || !adminTokenRef.current) {
      showToast('Administrator authentication is required for this action.', 'error');
      return false;
    }
    return true;
  };

  // Admin action: Set or modify any user's referral sponsor
  const adminSetUserReferral = async (userId: string, newReferralBy: string): Promise<boolean> => {
    if (!ensureAdminSession()) return false;
    const target = users.find((u) => u.id === userId);
    if (!target) {
      showToast('User not found.', 'error');
      return false;
    }

    const cleanRef = newReferralBy.trim().replace(/^@/, '');
    const oldUpliner = users.find(
      (u) => target.referralBy && u.username.toLowerCase() === target.referralBy.toLowerCase()
    );
    const newUpliner = users.find(
      (u) => cleanRef && u.username.toLowerCase() === cleanRef.toLowerCase()
    );

    const resolvedRef = newUpliner ? newUpliner.username : (cleanRef || 'Direct User');
    const updatedTarget: User = {
      ...target,
      referralBy: resolvedRef,
    };

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === target.id) return updatedTarget;
        if (oldUpliner && u.id === oldUpliner.id && newUpliner?.id !== oldUpliner.id) {
          return { ...u, teamCount: Math.max(0, (u.teamCount || 0) - 1) };
        }
        if (newUpliner && u.id === newUpliner.id && oldUpliner?.id !== newUpliner.id) {
          return { ...u, teamCount: (u.teamCount || 0) + 1 };
        }
        return u;
      })
    );

    if (currentUser && currentUser.id === target.id) {
      setCurrentUser(updatedTarget);
    }

    await updateDoc(doc(db, 'users', target.id), { referralBy: resolvedRef }).catch((e) =>
      handleFirestoreError(e, OperationType.UPDATE, `users/${target.id}`)
    );

    if (newUpliner && newUpliner.id !== oldUpliner?.id) {
      await updateDoc(doc(db, 'users', newUpliner.id), { teamCount: (newUpliner.teamCount || 0) + 1 }).catch((e) =>
        handleFirestoreError(e, OperationType.UPDATE, `users/${newUpliner.id}`)
      );
    }
    if (oldUpliner && oldUpliner.id !== newUpliner?.id) {
      await updateDoc(doc(db, 'users', oldUpliner.id), { teamCount: Math.max(0, (oldUpliner.teamCount || 0) - 1) }).catch((e) =>
        handleFirestoreError(e, OperationType.UPDATE, `users/${oldUpliner.id}`)
      );
    }

    showToast(`Referral sponsor updated for @${target.username}.`, 'success');
    return true;
  };

  const userLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_user`);
    setCurrentView('landing');
    showToast('Logged out of user account.', 'info');
  };

  // Server-Verified First-Time Super Admin Bootstrap
  const adminSetupFirstRun = async (
    data:
      | { name: string; username: string; email: string; password: string; rememberDevice?: boolean }
      | {
          accounts: Array<{
            name: string;
            username: string;
            email: string;
            password: string;
            role: AdminMember['role'];
            phone?: string;
          }>;
          rememberDevice?: boolean;
        }
  ): Promise<boolean> => {
    setAdminAuthError(null);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.token || !json.admin) {
        const msg = json.error || 'Failed to complete administrator setup.';
        setAdminAuthError(msg);
        showToast(msg, 'error');
        return false;
      }
      sessionStorage.removeItem('admin_manual_logout');
      adminTokenRef.current = json.token;
      isAdminAuthRef.current = true;
      setAdminToken(json.token);
      setIsAdminAuthenticated(true);
      setAdminNeedsSetup(false);
      if (data.rememberDevice !== false) {
        setTrustedAdminDevice({ name: json.admin.name, role: json.admin.role });
      }
      setCurrentAdminUser(sanitizeMemberForClient(json.admin));
      if (Array.isArray(json.members)) {
        setAdminMembers(json.members.map(sanitizeMemberForClient));
      }
      showToast(`Super Admin @${json.admin.username} configured and signed in.`, 'success');
      return true;
    } catch {
      const msg = 'Unable to reach authentication server.';
      setAdminAuthError(msg);
      showToast(msg, 'error');
      return false;
    }
  };

  // Server-Verified Admin Authentication (No hardcoded client credentials)
  const adminLogin = async (
    credentialOrUser: string,
    password?: string,
    rememberDevice: boolean = true
  ): Promise<boolean> => {
    const credential = credentialOrUser.trim();
    const pwd = password ? password.trim() : '';
    setAdminAuthError(null);

    if (!credential || !pwd) {
      const msg = 'Please enter admin username and password.';
      setAdminAuthError(msg);
      showToast(msg, 'error');
      return false;
    }

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential, password: pwd, rememberDevice }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.token || !json.admin) {
        const msg = json.error || 'Invalid admin username or password. Access denied.';
        setAdminAuthError(msg);
        showToast(msg, 'error');
        return false;
      }
      sessionStorage.removeItem('admin_manual_logout');
      adminTokenRef.current = json.token;
      isAdminAuthRef.current = true;
      setAdminToken(json.token);
      setIsAdminAuthenticated(true);
      setAdminNeedsSetup(false);
      setAdminAuthError(null);
      if (rememberDevice) {
        setTrustedAdminDevice({ name: json.admin.name, role: json.admin.role });
      }
      setCurrentAdminUser(sanitizeMemberForClient(json.admin));
      if (Array.isArray(json.members)) {
        setAdminMembers(json.members.map(sanitizeMemberForClient));
      }
      showToast(`Welcome back, ${json.admin.name}.`, 'success');
      return true;
    } catch {
      const msg = 'Unable to verify credentials with authentication server.';
      setAdminAuthError(msg);
      showToast(msg, 'error');
      return false;
    }
  };

  // Verified Firebase Google Admin Sign-In
  const adminLoginWithGoogle = async (rememberDevice: boolean = true): Promise<boolean> => {
    setAdminAuthError(null);
    sessionStorage.removeItem('admin_manual_logout');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      if (!fbUser || !fbUser.email) {
        const msg = 'Google account email is required to verify admin access.';
        setAdminAuthError(msg);
        showToast(msg, 'error');
        return false;
      }

      const idToken = await fbUser.getIdToken();
      const res = await fetch('/api/admin/firebase-login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, rememberDevice }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.token || !json.admin) {
        await firebaseSignOut(auth).catch(() => {});
        const msg = json.error || 'This Google account is not authorized as an administrator.';
        setAdminAuthError(msg);
        showToast(msg, 'error');
        return false;
      }

      adminTokenRef.current = json.token;
      isAdminAuthRef.current = true;
      setAdminToken(json.token);
      setIsAdminAuthenticated(true);
      setAdminNeedsSetup(false);
      setAdminAuthError(null);
      if (rememberDevice) {
        setTrustedAdminDevice({ name: json.admin.name, role: json.admin.role });
      }
      setCurrentAdminUser(sanitizeMemberForClient(json.admin));
      const initialMembers = Array.isArray(json.members)
        ? json.members.map(sanitizeMemberForClient)
        : [];
      setAdminMembers(initialMembers);
      await syncAdminDirectoryWithFirestore(initialMembers);
      showToast(`Signed in as ${json.admin.name} (${json.admin.role}).`, 'success');
      return true;
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        const msg = 'Google sign-in popup was closed before completing.';
        setAdminAuthError(msg);
        showToast(msg, 'info');
      } else if (code === 'auth/popup-blocked') {
        const msg = 'Popups are blocked in this browser/iframe. Allow popups for this site or sign in with admin username & password.';
        setAdminAuthError(msg);
        showToast(msg, 'error');
      } else if (code === 'auth/unauthorized-domain') {
        const msg = `This preview domain (${window.location.hostname}) must be added under Firebase Console -> Authentication -> Settings -> Authorized domains.`;
        setAdminAuthError(msg);
        showToast(msg, 'error');
      } else {
        const msg = err?.message || 'Unable to verify Google administrator account.';
        setAdminAuthError(msg);
        showToast(msg, 'error');
      }
      return false;
    }
  };

  // Connect existing credential-authenticated admin session to Firestore admin_accounts via Google
  const connectAdminDatabaseWithGoogle = async (): Promise<boolean> => {
    if (!ensureAdminSession()) return false;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      if (!fbUser || !fbUser.emailVerified) {
        showToast('Please verify with an authorized admin Google account.', 'error');
        return false;
      }
      await syncAdminDirectoryWithFirestore(adminMembers);
      showToast('Admin accounts synced with Cloud Firestore database!', 'success');
      return true;
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        showToast('Database link popup was closed.', 'info');
      } else {
        showToast(err?.message || 'Unable to link Firestore database sync.', 'error');
      }
      return false;
    }
  };

  // 1-Click Trusted Device Sign-In (verifies server-signed HttpOnly cookie)
  const adminLoginWithTrustedDevice = async (): Promise<boolean> => {
    setAdminAuthError(null);
    sessionStorage.removeItem('admin_manual_logout');
    try {
      const res = await fetch('/api/admin/trusted-login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({}),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.token || !json.admin) {
        setTrustedAdminDevice(null);
        const msg =
          json.error || 'Trusted browser session expired. Please sign in with credentials or Google.';
        setAdminAuthError(msg);
        showToast(msg, 'error');
        return false;
      }

      adminTokenRef.current = json.token;
      isAdminAuthRef.current = true;
      setAdminToken(json.token);
      setIsAdminAuthenticated(true);
      setAdminNeedsSetup(false);
      setAdminAuthError(null);
      setTrustedAdminDevice({ name: json.admin.name, role: json.admin.role });
      setCurrentAdminUser(sanitizeMemberForClient(json.admin));
      if (Array.isArray(json.members)) {
        setAdminMembers(json.members.map(sanitizeMemberForClient));
      }
      showToast(`Signed in as ${json.admin.name}.`, 'success');
      return true;
    } catch {
      const msg = 'Unable to verify trusted browser session.';
      setAdminAuthError(msg);
      showToast(msg, 'error');
      return false;
    }
  };

  const adminForgetTrustedDevice = async (): Promise<void> => {
    try {
      await fetch('/api/admin/forget-device', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({}),
      });
    } catch {
      // Ignore network errors
    } finally {
      setTrustedAdminDevice(null);
      showToast('Trusted browser removed. Credentials will be required next time.', 'info');
    }
  };

  const adminLogout = () => {
    sessionStorage.setItem('admin_manual_logout', '1');
    const token = adminTokenRef.current;
    adminTokenRef.current = null;
    isAdminAuthRef.current = false;
    setAdminToken(null);
    setIsAdminAuthenticated(false);
    setCurrentAdminUser(null);
    setAdminMembers([]);
    if (token) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    firebaseSignOut(auth).catch(() => {});
    showToast('Admin logged out.', 'info');
  };

  // Admin Impersonation: Login directly as any user
  const adminLoginAsUser = (userId: string): boolean => {
    if (!ensureAdminSession()) return false;
    const target = users.find(
      (u) =>
        u.id === userId ||
        u.username.toLowerCase() === userId.toLowerCase() ||
        (u.email && u.email.toLowerCase() === userId.toLowerCase())
    );
    if (!target) {
      showToast('Target user account not found.', 'error');
      return false;
    }
    setCurrentUser(sanitizeUserForStorage(target));
    setCurrentView('dashboard');
    showToast(`Logged in as investor: ${target.username}. (Admin session active)`, 'success');
    return true;
  };

  // Admin Approve Deposit
  const adminApproveDeposit = (depositId: string) => {
    if (!ensureAdminSession()) return;
    const dep = deposits.find((d) => d.id === depositId);
    if (!dep || dep.status !== 'pending') return;

    const updatedDeposit: DepositRecord = {
      ...dep,
      status: 'approved',
      reviewedAt: new Date().toISOString(),
    };

    setDeposits((prev) => prev.map((d) => (d.id === depositId ? updatedDeposit : d)));

    const targetUser = users.find((u) => u.id === dep.userId);
    const plan = dep.planId ? plans.find((p) => p.id === dep.planId) : null;

    if (targetUser) {
      const nextPending = Math.max(0, (targetUser.pendingDeposit || 0) - dep.amount);
      const nextTotal = (targetUser.totalDeposit || 0) + dep.amount;
      let nextBal = targetUser.balance || 0;
      let nextInvested = targetUser.totalInvested || 0;

      if (plan) {
        // Deposit is specifically to purchase/subscribe to a plan
        // The deposit payment pays for the plan subscription!
        const excess = dep.amount - plan.price;
        if (excess > 0) {
          nextBal += excess; // Add leftover excess amount to wallet balance if payment was higher than plan cost
        }
        nextInvested += plan.price;

        const newActivePlan: UserActivePlan = {
          id: `usr-plan-${Date.now()}`,
          userId: dep.userId,
          planId: plan.id,
          planName: plan.name,
          price: plan.price,
          dailyEarning: plan.dailyEarning,
          totalEarningTarget: plan.totalEarning,
          earnedSoFar: 0,
          durationDays: plan.durationDays,
          daysPassed: 0,
          startDate: new Date().toISOString(),
          status: 'active',
        };

        setUserPlans((prev) => [newActivePlan, ...prev]);
        setDoc(doc(db, 'user_plans', newActivePlan.id), newActivePlan).catch((e) =>
          handleFirestoreError(e, OperationType.WRITE, `user_plans/${newActivePlan.id}`)
        );

        // Record a transaction for the plan subscription
        const planTx: TransactionRecord = {
          id: `tx-plan-${Date.now()}`,
          userId: dep.userId,
          username: dep.username,
          type: 'plan_buy',
          amount: plan.price,
          description: `Subscribed ${plan.name} (Deposit TRX: ${dep.transactionId})`,
          status: 'completed',
          createdAt: new Date().toISOString(),
        };
        setTransactions((prev) => [planTx, ...prev]);
        setDoc(doc(db, 'transactions', planTx.id), planTx).catch((e) =>
          handleFirestoreError(e, OperationType.WRITE, `transactions/${planTx.id}`)
        );
      } else {
        // General wallet deposit -> credit full deposit amount to balance
        nextBal += dep.amount;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === dep.userId
            ? {
                ...u,
                balance: nextBal,
                pendingDeposit: nextPending,
                totalDeposit: nextTotal,
                totalInvested: nextInvested,
              }
            : u
        )
      );

      if (currentUser && currentUser.id === dep.userId) {
        setCurrentUser((prev) =>
          prev
            ? {
                ...prev,
                balance: nextBal,
                pendingDeposit: nextPending,
                totalDeposit: nextTotal,
                totalInvested: nextInvested,
              }
            : null
        );
      }

      // Update Firestore user document
      updateDoc(doc(db, 'users', dep.userId), {
        balance: nextBal,
        pendingDeposit: nextPending,
        totalDeposit: nextTotal,
        totalInvested: nextInvested,
      }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${dep.userId}`));

      // Award 15% Tier 1 Referral Commission to upliner sponsor
      if (targetUser.referralBy && targetUser.referralBy !== 'Direct User' && targetUser.referralBy !== 'Direct') {
        const upliner = users.find(
          (u) => u.username.toLowerCase() === targetUser.referralBy!.toLowerCase()
        );
        if (upliner) {
          const commissionRate = 0.15; // 15% tier 1 direct affiliate commission
          const commAmount = Math.round(dep.amount * commissionRate * 100) / 100;
          const nextTeamInv = (upliner.teamInvestment || 0) + dep.amount;
          const nextTeamComm = (upliner.teamCommission || 0) + commAmount;

          setUsers((prev) =>
            prev.map((u) =>
              u.id === upliner.id
                ? { ...u, teamInvestment: nextTeamInv, teamCommission: nextTeamComm }
                : u
            )
          );

          if (currentUser && currentUser.id === upliner.id) {
            setCurrentUser((prev) =>
              prev ? { ...prev, teamInvestment: nextTeamInv, teamCommission: nextTeamComm } : null
            );
          }

          updateDoc(doc(db, 'users', upliner.id), {
            teamInvestment: nextTeamInv,
            teamCommission: nextTeamComm,
          }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${upliner.id}`));

          const bonusTx: TransactionRecord = {
            id: `tx-refbon-${Date.now()}`,
            userId: upliner.id,
            username: upliner.username,
            type: 'referral_bonus',
            amount: commAmount,
            description: `15% Referral Commission from @${dep.username}'s approved deposit of Rs${dep.amount.toLocaleString()}`,
            status: 'completed',
            createdAt: new Date().toISOString(),
          };
          setTransactions((prev) => [bonusTx, ...prev]);
          setDoc(doc(db, 'transactions', bonusTx.id), bonusTx).catch((e) =>
            handleFirestoreError(e, OperationType.WRITE, `transactions/${bonusTx.id}`)
          );
        }
      }
    }

    // Update Firestore deposit
    updateDoc(doc(db, 'deposits', depositId), {
      status: 'approved',
      reviewedAt: updatedDeposit.reviewedAt,
    }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `deposits/${depositId}`));

    // Update transaction log
    const approvedDesc = plan
      ? `Plan Deposit Approved (${dep.gateway}) - Subscribed ${plan.name} (Rs${plan.price.toLocaleString()})`
      : `Deposit Approved (${dep.gateway}) - Rs${dep.amount.toLocaleString()}`;

    setTransactions((prev) =>
      prev.map((t) =>
        t.description.includes(dep.transactionId)
          ? { ...t, status: 'completed', description: approvedDesc }
          : t
      )
    );

    const matchingTx = transactions.find((t) => t.description && t.description.includes(dep.transactionId));
    if (matchingTx) {
      updateDoc(doc(db, 'transactions', matchingTx.id), {
        status: 'completed',
        description: approvedDesc,
      }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `transactions/${matchingTx.id}`));
    }

    showToast(
      plan
        ? `Deposit approved & ${plan.name} subscribed for ${dep.username}!`
        : `Deposit of Rs${dep.amount.toLocaleString()} approved for ${dep.username}.`,
      'success'
    );
  };

  // Admin Reject Deposit
  const adminRejectDeposit = (depositId: string, reason = 'Invalid payment proof') => {
    if (!ensureAdminSession()) return;
    const dep = deposits.find((d) => d.id === depositId);
    if (!dep || dep.status !== 'pending') return;

    setDeposits((prev) =>
      prev.map((d) =>
        d.id === depositId
          ? { ...d, status: 'rejected', rejectionReason: reason, reviewedAt: new Date().toISOString() }
          : d
      )
    );

    const targetUser = users.find((u) => u.id === dep.userId);
    if (targetUser) {
      const nextPending = Math.max(0, (targetUser.pendingDeposit || 0) - dep.amount);
      setUsers((prev) =>
        prev.map((u) => (u.id === dep.userId ? { ...u, pendingDeposit: nextPending } : u))
      );

      if (currentUser && currentUser.id === dep.userId) {
        setCurrentUser((prev) => (prev ? { ...prev, pendingDeposit: nextPending } : null));
      }

      updateDoc(doc(db, 'users', dep.userId), {
        pendingDeposit: nextPending,
      }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${dep.userId}`));
    }

    updateDoc(doc(db, 'deposits', depositId), {
      status: 'rejected',
      rejectionReason: reason,
      reviewedAt: new Date().toISOString(),
    }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `deposits/${depositId}`));

    const rejectedDesc = `Deposit Rejected: ${reason}`.slice(0, 256);
    setTransactions((prev) =>
      prev.map((t) =>
        t.description.includes(dep.transactionId)
          ? { ...t, status: 'rejected', description: rejectedDesc }
          : t
      )
    );

    const matchingTx = transactions.find((t) => t.description && t.description.includes(dep.transactionId));
    if (matchingTx) {
      updateDoc(doc(db, 'transactions', matchingTx.id), {
        status: 'rejected',
        description: rejectedDesc,
      }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `transactions/${matchingTx.id}`));
    }

    showToast(`Deposit rejected: ${reason}`, 'info');
  };

  // Admin Approve Withdraw
  const adminApproveWithdraw = (withdrawId: string) => {
    if (!ensureAdminSession()) return;
    const wd = withdrawals.find((w) => w.id === withdrawId);
    if (!wd || wd.status !== 'pending') return;

    setWithdrawals((prev) =>
      prev.map((w) =>
        w.id === withdrawId ? { ...w, status: 'approved', reviewedAt: new Date().toISOString() } : w
      )
    );

    const targetUser = users.find((u) => u.id === wd.userId);
    if (targetUser) {
      const nextPending = Math.max(0, (targetUser.pendingWithdraw || 0) - wd.amount);
      const nextTotal = (targetUser.totalWithdraw || 0) + wd.amount;

      setUsers((prev) =>
        prev.map((u) =>
          u.id === wd.userId
            ? { ...u, pendingWithdraw: nextPending, totalWithdraw: nextTotal }
            : u
        )
      );

      if (currentUser && currentUser.id === wd.userId) {
        setCurrentUser((prev) =>
          prev ? { ...prev, pendingWithdraw: nextPending, totalWithdraw: nextTotal } : null
        );
      }

      updateDoc(doc(db, 'users', wd.userId), {
        pendingWithdraw: nextPending,
        totalWithdraw: nextTotal,
      }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${wd.userId}`));
    }

    updateDoc(doc(db, 'withdrawals', withdrawId), {
      status: 'approved',
      reviewedAt: new Date().toISOString(),
    }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `withdrawals/${withdrawId}`));

    const approvedWdDesc = `Withdrawal Paid to ${wd.accountName} (${wd.accountNumber})`.slice(0, 256);
    setTransactions((prev) =>
      prev.map((t) =>
        t.userId === wd.userId && t.type === 'withdraw' && t.status === 'pending'
          ? { ...t, status: 'completed', description: approvedWdDesc }
          : t
      )
    );

    const matchingTx = transactions.find(
      (t) => t.userId === wd.userId && t.type === 'withdraw' && t.status === 'pending'
    );
    if (matchingTx) {
      updateDoc(doc(db, 'transactions', matchingTx.id), {
        status: 'completed',
        description: approvedWdDesc,
      }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `transactions/${matchingTx.id}`));
    }

    showToast(`Withdrawal of Rs${wd.amount.toLocaleString()} marked as paid!`, 'success');
  };

  // Admin Reject Withdraw (Refunds to user)
  const adminRejectWithdraw = (withdrawId: string, reason = 'Incorrect account details') => {
    if (!ensureAdminSession()) return;
    const wd = withdrawals.find((w) => w.id === withdrawId);
    if (!wd || wd.status !== 'pending') return;

    setWithdrawals((prev) =>
      prev.map((w) =>
        w.id === withdrawId
          ? { ...w, status: 'rejected', rejectionReason: reason, reviewedAt: new Date().toISOString() }
          : w
      )
    );

    const targetUser = users.find((u) => u.id === wd.userId);
    if (targetUser) {
      const nextBal = (targetUser.balance || 0) + wd.amount;
      const nextPending = Math.max(0, (targetUser.pendingWithdraw || 0) - wd.amount);

      setUsers((prev) =>
        prev.map((u) =>
          u.id === wd.userId
            ? { ...u, balance: nextBal, pendingWithdraw: nextPending }
            : u
        )
      );

      if (currentUser && currentUser.id === wd.userId) {
        setCurrentUser((prev) => (prev ? { ...prev, balance: nextBal, pendingWithdraw: nextPending } : null));
      }

      updateDoc(doc(db, 'users', wd.userId), {
        balance: nextBal,
        pendingWithdraw: nextPending,
      }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${wd.userId}`));
    }

    updateDoc(doc(db, 'withdrawals', withdrawId), {
      status: 'rejected',
      rejectionReason: reason,
      reviewedAt: new Date().toISOString(),
    }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `withdrawals/${withdrawId}`));

    const rejectedWdDesc = `Withdrawal Rejected & Refunded: ${reason}`.slice(0, 256);
    setTransactions((prev) =>
      prev.map((t) =>
        t.userId === wd.userId && t.type === 'withdraw' && t.status === 'pending'
          ? { ...t, status: 'rejected', description: rejectedWdDesc }
          : t
      )
    );

    const matchingTx = transactions.find(
      (t) => t.userId === wd.userId && t.type === 'withdraw' && t.status === 'pending'
    );
    if (matchingTx) {
      updateDoc(doc(db, 'transactions', matchingTx.id), {
        status: 'rejected',
        description: rejectedWdDesc,
      }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `transactions/${matchingTx.id}`));
    }

    showToast(`Withdrawal rejected and Rs${wd.amount.toLocaleString()} refunded to user.`, 'info');
  };

  // Admin Update User Balance (Credit/Debit)
  const adminUpdateUserBalance = (userId: string, delta: number, note: string) => {
    if (!ensureAdminSession()) return;
    if (!Number.isFinite(delta)) return;
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return;

    const nextBal = Math.max(0, Math.round(((targetUser.balance || 0) + delta) * 100) / 100);

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, balance: nextBal } : u))
    );

    if (currentUser && currentUser.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, balance: nextBal } : null));
    }

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      userId,
      username: targetUser.username,
      type: 'admin_adjustment',
      amount: Math.abs(delta),
      description: `Admin balance adjustment (${delta >= 0 ? '+' : '-'}Rs${Math.abs(delta).toLocaleString()}): ${note}`.slice(0, 256),
      status: 'completed',
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);

    // Firestore writes
    updateDoc(doc(db, 'users', userId), { balance: nextBal }).catch((e) =>
      handleFirestoreError(e, OperationType.UPDATE, `users/${userId}`)
    );
    setDoc(doc(db, 'transactions', newTx.id), newTx).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `transactions/${newTx.id}`)
    );

    showToast('User balance updated successfully.', 'success');
  };

  // Admin Set Exact User Balance
  const adminSetUserBalance = (userId: string, exactBalance: number, note: string) => {
    if (!ensureAdminSession()) return;
    if (!Number.isFinite(exactBalance) || exactBalance < 0) return;
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return;

    const prevBal = targetUser.balance || 0;
    const nextBal = Math.max(0, Math.round(exactBalance * 100) / 100);
    const delta = nextBal - prevBal;

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, balance: nextBal } : u))
    );

    if (currentUser && currentUser.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, balance: nextBal } : null));
    }

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      userId,
      username: targetUser.username,
      type: 'admin_adjustment',
      amount: Math.abs(delta),
      description: `Admin set balance to Rs${nextBal.toLocaleString()} (${delta >= 0 ? '+' : '-'}Rs${Math.abs(delta).toLocaleString()}): ${note || 'Direct balance update'}`.slice(0, 256),
      status: 'completed',
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);

    updateDoc(doc(db, 'users', userId), { balance: nextBal }).catch((e) =>
      handleFirestoreError(e, OperationType.UPDATE, `users/${userId}`)
    );
    setDoc(doc(db, 'transactions', newTx.id), newTx).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `transactions/${newTx.id}`)
    );

    showToast(`@${targetUser.username} balance set to Rs ${nextBal.toLocaleString()}.`, 'success');
  };

  // Admin Change User Password (hashed with PBKDF2-SHA256)
  const adminChangeUserPassword = async (userId: string, newPassword: string): Promise<boolean> => {
    if (!ensureAdminSession()) return false;
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) {
      showToast('Target user account not found.', 'error');
      return false;
    }
    const cleanPwd = newPassword.trim();
    if (cleanPwd.length < 6 || cleanPwd.length > 128) {
      showToast('New password must be between 6 and 128 characters long.', 'error');
      return false;
    }

    let hashedPwd: string;
    try {
      hashedPwd = await hashUserPassword(cleanPwd);
    } catch {
      showToast('Unable to hash password securely.', 'error');
      return false;
    }

    userPasswordCacheRef.current.set(userId, hashedPwd);
    setWeakPasswords((prev) =>
      prev.map((wp) => (wp.id === userId ? { ...wp, forceResetRequired: false } : wp))
    );

    await updateDoc(doc(db, 'users', userId), { password: hashedPwd }).catch((e) =>
      handleFirestoreError(e, OperationType.UPDATE, `users/${userId}`)
    );

    showToast(`Password updated successfully for @${targetUser.username}.`, 'success');
    return true;
  };

  // Admin Toggle User Status (Active / Blocked)
  const adminToggleUserStatus = (userId: string) => {
    if (!ensureAdminSession()) return;
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const nextStatus = target.status === 'active' ? 'blocked' : 'active';

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u))
    );

    if (currentUser && currentUser.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }

    updateDoc(doc(db, 'users', userId), { status: nextStatus }).catch((e) =>
      handleFirestoreError(e, OperationType.UPDATE, `users/${userId}`)
    );

    showToast(
      nextStatus === 'blocked'
        ? `User @${target.username} has been blocked.`
        : `User @${target.username} has been unblocked.`,
      nextStatus === 'blocked' ? 'info' : 'success'
    );
  };

  // Admin Toggle User Withdraw Lock / Unlock
  const adminToggleUserWithdrawLock = (userId: string) => {
    if (!ensureAdminSession()) return;
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const nextLocked = !Boolean(target.withdrawLocked);

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, withdrawLocked: nextLocked } : u))
    );

    if (currentUser && currentUser.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, withdrawLocked: nextLocked } : null));
    }

    updateDoc(doc(db, 'users', userId), { withdrawLocked: nextLocked }).catch((e) =>
      handleFirestoreError(e, OperationType.UPDATE, `users/${userId}`)
    );

    showToast(
      nextLocked
        ? `Withdrawals locked for @${target.username}.`
        : `Withdrawals unlocked for @${target.username}.`,
      nextLocked ? 'info' : 'success'
    );
  };

  // Admin Update Settings (validating image and link URLs)
  const adminUpdateSettings = (newSettings: Partial<SystemSettings>) => {
    if (!ensureAdminSession()) return;

    const imageKeys: Array<keyof SystemSettings> = [
      'logoUrl',
      'qrCodeUrl',
      'depositMethodLogoUrl',
      'withdrawMethodLogoUrl',
      'easypaisaLogoUrl',
      'jazzcashLogoUrl',
      'bankLogoUrl',
    ];
    for (const key of imageKeys) {
      const val = newSettings[key];
      if (typeof val === 'string' && val.trim() !== '' && !isSafeImageUrl(val)) {
        showToast(`Invalid or unsafe image URL rejected for ${String(key)}.`, 'error');
        return;
      }
    }

    const linkKeys: Array<keyof SystemSettings> = [
      'whatsappGroup',
      'whatsappChannel',
      'telegramSupport',
      'appDownloadUrl',
    ];
    for (const key of linkKeys) {
      const val = newSettings[key];
      if (typeof val === 'string' && val.trim() !== '' && val.trim() !== '#' && !isSafeHttpUrl(val)) {
        showToast(`Link URL for ${String(key)} must start with https:// or http://`, 'error');
        return;
      }
    }

    const merged = { ...settings, ...newSettings };
    setSettings(merged);
    if (newSettings.defaultTheme) {
      setTheme(newSettings.defaultTheme);
    }

    setDoc(doc(db, 'settings', 'global'), merged, { merge: true }).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, 'settings/global')
    );

    showToast('System settings saved and synced to database.', 'success');
  };

  // Admin Update Plan
  const adminUpdatePlan = (plan: InvestmentPlan) => {
    if (!ensureAdminSession()) return;
    if (!plan.name.trim() || plan.price < 0 || plan.dailyEarning <= 0 || plan.totalEarning <= 0 || plan.durationDays <= 0) {
      showToast('Invalid plan parameters. Prices and earnings must be positive.', 'error');
      return;
    }
    setPlans((prev) => prev.map((p) => (p.id === plan.id ? plan : p)));

    setDoc(doc(db, 'plans', plan.id), plan).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `plans/${plan.id}`)
    );

    showToast(`Plan ${plan.name} updated.`, 'success');
  };

  // Admin Add Plan
  const adminAddPlan = (newPlanData: Omit<InvestmentPlan, 'id'>) => {
    if (!ensureAdminSession()) return;
    if (!newPlanData.name.trim() || newPlanData.price < 0 || newPlanData.dailyEarning <= 0 || newPlanData.totalEarning <= 0 || newPlanData.durationDays <= 0) {
      showToast('Invalid plan parameters. Earnings and duration must be positive.', 'error');
      return;
    }
    const newPlan: InvestmentPlan = {
      ...newPlanData,
      id: `plan-${Date.now()}`,
    };
    setPlans((prev) => [...prev, newPlan]);

    setDoc(doc(db, 'plans', newPlan.id), newPlan).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `plans/${newPlan.id}`)
    );

    showToast(`New plan ${newPlan.name} created.`, 'success');
  };

  // Admin Delete Plan
  const adminDeletePlan = (planId: string) => {
    if (!ensureAdminSession()) return;
    setPlans((prev) => prev.filter((p) => p.id !== planId));

    deleteDoc(doc(db, 'plans', planId)).catch((e) =>
      handleFirestoreError(e, OperationType.DELETE, `plans/${planId}`)
    );

    showToast('Plan removed.', 'info');
  };

  // --- Admin Members Handlers (Server-backed via /api/admin/members + Firestore sync) ---
  const adminAddMember = async (member: Omit<AdminMember, 'id'>): Promise<boolean> => {
    if (!ensureAdminSession()) return false;
    try {
      const res = await fetch('/api/admin/members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminTokenRef.current}`,
        },
        body: JSON.stringify(member),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error || 'Failed to register admin member.', 'error');
        return false;
      }
      if (Array.isArray(json.members)) {
        setAdminMembers(json.members.map(sanitizeMemberForClient));
      }
      let dbSaved = false;
      if (json.member) {
        dbSaved = await persistAdminMemberToFirestore(sanitizeMemberForClient(json.member));
      }
      showToast(
        dbSaved
          ? `Admin account @${json.member?.username || member.username} created and saved to Firestore database.`
          : `Admin account @${json.member?.username || member.username} created with hashed credentials.`,
        'success'
      );
      return true;
    } catch {
      showToast('Server error creating admin account.', 'error');
      return false;
    }
  };

  const adminAddMemberBatch = async (
    accounts: Array<{
      name: string;
      username: string;
      email: string;
      password: string;
      role: AdminMember['role'];
      phone?: string;
    }>
  ): Promise<boolean> => {
    if (!ensureAdminSession()) return false;
    try {
      const res = await fetch('/api/admin/members/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminTokenRef.current}`,
        },
        body: JSON.stringify({ accounts }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error || 'Failed to create admin accounts.', 'error');
        return false;
      }
      if (Array.isArray(json.members)) {
        setAdminMembers(json.members.map(sanitizeMemberForClient));
      }
      let savedCount = 0;
      if (Array.isArray(json.created)) {
        for (const acc of json.created) {
          const ok = await persistAdminMemberToFirestore(sanitizeMemberForClient(acc));
          if (ok) savedCount += 1;
        }
      }
      showToast(
        savedCount > 0
          ? `${accounts.length} admin accounts created and synced with Firestore!`
          : `${accounts.length} admin accounts created with unique hashed passwords!`,
        'success'
      );
      return true;
    } catch {
      showToast('Server error creating multiple admin accounts.', 'error');
      return false;
    }
  };

  const adminRemoveMember = async (id: string): Promise<boolean> => {
    if (!ensureAdminSession()) return false;
    const targetMember = adminMembers.find((m) => m.id === id);
    try {
      const res = await fetch(`/api/admin/members/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminTokenRef.current}` },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error || 'Failed to remove admin member.', 'error');
        return false;
      }
      if (Array.isArray(json.members)) {
        setAdminMembers(json.members.map(sanitizeMemberForClient));
      }
      if (auth.currentUser?.emailVerified && targetMember) {
        await deleteDoc(doc(db, 'admin_accounts', id)).catch(() => {});
        if (targetMember.email) {
          await deleteDoc(doc(db, 'admin_emails', targetMember.email.toLowerCase())).catch(() => {});
        }
      }
      showToast('Admin member deleted.', 'info');
      return true;
    } catch {
      showToast('Server error removing admin account.', 'error');
      return false;
    }
  };

  const adminToggleMemberStatus = async (id: string): Promise<boolean> => {
    if (!ensureAdminSession()) return false;
    try {
      const res = await fetch(`/api/admin/members/${encodeURIComponent(id)}/toggle`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${adminTokenRef.current}` },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error || 'Failed to update admin status.', 'error');
        return false;
      }
      if (Array.isArray(json.members)) {
        const sanitizedList = json.members.map(sanitizeMemberForClient);
        setAdminMembers(sanitizedList);
        const updatedMember = sanitizedList.find((m: AdminMember) => m.id === id);
        if (updatedMember) {
          await persistAdminMemberToFirestore(updatedMember);
        }
      }
      showToast('Admin member status updated.', 'info');
      return true;
    } catch {
      showToast('Server error toggling admin status.', 'error');
      return false;
    }
  };

  const adminUpdateMemberPassword = async (id: string, newPassword: string): Promise<boolean> => {
    if (!ensureAdminSession()) return false;
    try {
      const res = await fetch(`/api/admin/members/${encodeURIComponent(id)}/password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminTokenRef.current}`,
        },
        body: JSON.stringify({ password: newPassword.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(json.error || 'Failed to update admin password.', 'error');
        return false;
      }
      showToast('Admin login password updated.', 'success');
      return true;
    } catch {
      showToast('Server error updating admin password.', 'error');
      return false;
    }
  };

  // --- Currency Accounts Handlers ---
  const adminAddCurrencyAccount = (acc: Omit<CurrencyAccount, 'id'>) => {
    if (!ensureAdminSession()) return;
    if (acc.qrCodeUrl && !isSafeImageUrl(acc.qrCodeUrl)) {
      showToast('Invalid or unsafe QR code image URL.', 'error');
      return;
    }
    const newAcc: CurrencyAccount = {
      ...acc,
      id: `acc-${Date.now()}`
    };
    setCurrencyAccounts((prev) => [...prev, newAcc]);
    showToast(`Account ${newAcc.bankName} added.`, 'success');
  };

  const adminUpdateCurrencyAccount = (acc: CurrencyAccount) => {
    if (!ensureAdminSession()) return;
    if (acc.qrCodeUrl && !isSafeImageUrl(acc.qrCodeUrl)) {
      showToast('Invalid or unsafe QR code image URL.', 'error');
      return;
    }
    setCurrencyAccounts((prev) => prev.map((a) => (a.id === acc.id ? acc : a)));
    showToast(`Account ${acc.bankName} updated.`, 'success');
  };

  const adminToggleCurrencyAccount = (id: string) => {
    if (!ensureAdminSession()) return;
    setCurrencyAccounts((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: a.status === 'active' ? 'inactive' : 'active' } : a
      )
    );
    showToast('Account status updated.', 'info');
  };

  const adminDeleteCurrencyAccount = (id: string) => {
    if (!ensureAdminSession()) return;
    setCurrencyAccounts((prev) => prev.filter((a) => a.id !== id));
    showToast('Currency account deleted.', 'info');
  };

  // --- Package Categories Handlers ---
  const adminAddCategory = (cat: Omit<PackageCategory, 'id'>) => {
    if (!ensureAdminSession()) return;
    const newCat: PackageCategory = {
      ...cat,
      id: `cat-${Date.now()}`
    };
    setPackageCategories((prev) => [...prev, newCat]);
    showToast(`Category ${newCat.name} created.`, 'success');
  };

  const adminDeleteCategory = (id: string) => {
    if (!ensureAdminSession()) return;
    setPackageCategories((prev) => prev.filter((c) => c.id !== id));
    showToast('Category deleted.', 'info');
  };

  // --- Tasks & Rewards Handlers ---
  const adminAddTaskReward = (task: Omit<TaskReward, 'id' | 'totalCompletions'>) => {
    if (!ensureAdminSession()) return;
    const newTask: TaskReward = {
      ...task,
      id: `tsk-${Date.now()}`,
      totalCompletions: 0
    };
    setTaskRewards((prev) => [...prev, newTask]);
    showToast(`Reward task ${newTask.title} added.`, 'success');
  };

  const adminToggleTaskReward = (id: string) => {
    if (!ensureAdminSession()) return;
    setTaskRewards((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === 'active' ? 'inactive' : 'active' } : t
      )
    );
    showToast('Task reward status changed.', 'info');
  };

  const adminDeleteTaskReward = (id: string) => {
    if (!ensureAdminSession()) return;
    setTaskRewards((prev) => prev.filter((t) => t.id !== id));
    showToast('Task reward removed.', 'info');
  };

  // --- Weekly Salary Claims Handlers ---
  const adminApproveSalaryClaim = (claimId: string) => {
    if (!ensureAdminSession()) return;
    const claim = salaryClaims.find((c) => c.id === claimId);
    if (!claim || claim.status !== 'pending') return;

    const salaryPayout = Number(claim.amount ?? claim.salaryAmount ?? 0);
    if (!Number.isFinite(salaryPayout) || salaryPayout <= 0) return;

    setSalaryClaims((prev) =>
      prev.map((c) =>
        c.id === claimId
          ? { ...c, status: 'approved', processedDate: new Date().toISOString().replace('T', ' ').substring(0, 16) }
          : c
      )
    );

    const targetUsername = claim.username || claim.leaderUsername;
    const matchedUser = users.find((u) => (claim.userId && u.id === claim.userId) || u.username === targetUsername);
    if (matchedUser) {
      const nextBal = (matchedUser.balance || 0) + salaryPayout;
      setUsers((prev) =>
        prev.map((u) => (u.id === matchedUser.id ? { ...u, balance: nextBal } : u))
      );
      if (currentUser && currentUser.id === matchedUser.id) {
        setCurrentUser((prev) => (prev ? { ...prev, balance: nextBal } : null));
      }

      updateDoc(doc(db, 'users', matchedUser.id), { balance: nextBal }).catch((e) =>
        handleFirestoreError(e, OperationType.UPDATE, `users/${matchedUser.id}`)
      );

      const tx: TransactionRecord = {
        id: `tx-sal-${Date.now()}`,
        userId: matchedUser.id,
        username: matchedUser.username,
        type: 'referral_bonus',
        amount: salaryPayout,
        description: `Weekly Leader Salary Approved (${claim.salaryTier || claim.tierName})`.slice(0, 256),
        status: 'completed',
        createdAt: new Date().toISOString()
      };
      setTransactions((prev) => [tx, ...prev]);
      setDoc(doc(db, 'transactions', tx.id), tx).catch((e) =>
        handleFirestoreError(e, OperationType.WRITE, `transactions/${tx.id}`)
      );
    }

    showToast(`Salary claim for ${targetUsername} (Rs${salaryPayout.toLocaleString()}) approved and disbursed!`, 'success');
  };

  const adminRejectSalaryClaim = (claimId: string, reason?: string) => {
    if (!ensureAdminSession()) return;
    setSalaryClaims((prev) =>
      prev.map((c) =>
        c.id === claimId
          ? { ...c, status: 'rejected', notes: reason || 'Requirements not satisfied' }
          : c
      )
    );
    showToast('Salary claim rejected.', 'info');
  };

  // --- Expenses Handlers ---
  const adminAddExpense = (expense: Omit<PlatformExpense, 'id'>) => {
    if (!ensureAdminSession()) return;
    if (!Number.isFinite(expense.amount) || expense.amount <= 0) {
      showToast('Enter a valid positive expense amount.', 'error');
      return;
    }
    const newExp: PlatformExpense = {
      ...expense,
      id: `exp-${Date.now()}`
    };
    setPlatformExpenses((prev) => [newExp, ...prev]);
    showToast(`Operational expense of Rs${newExp.amount.toLocaleString()} logged.`, 'success');
  };

  const adminDeleteExpense = (id: string) => {
    if (!ensureAdminSession()) return;
    setPlatformExpenses((prev) => prev.filter((e) => e.id !== id));
    showToast('Expense entry deleted.', 'info');
  };

  // --- Withdraw Slabs Handlers ---
  const adminUpdateWithdrawSlab = (slab: WithdrawSlab) => {
    if (!ensureAdminSession()) return;
    setWithdrawSlabs((prev) => prev.map((s) => (s.id === slab.id ? slab : s)));
    showToast(`Withdraw slab ${slab.tierTitle} updated.`, 'success');
  };

  // --- Spinner & Coin Flip Config ---
  const adminUpdateSpinnerConfig = (config: Partial<SpinnerGameConfig>) => {
    if (!ensureAdminSession()) return;
    setSpinnerConfig((prev) => ({ ...prev, ...config }));
    showToast('Lucky Spinner game settings updated.', 'success');
  };

  const adminUpdateCoinFlipConfig = (config: Partial<CoinFlipConfig>) => {
    if (!ensureAdminSession()) return;
    setCoinFlipConfig((prev) => ({ ...prev, ...config }));
    showToast('Coin Flip game settings updated.', 'success');
  };

  // --- Weak Passwords Audit Handlers ---
  const adminFlagWeakPassword = (userId: string, isFlagged: boolean) => {
    if (!ensureAdminSession()) return;
    setWeakPasswords((prev) =>
      prev.map((wp) => (wp.id === userId ? { ...wp, forceResetRequired: isFlagged } : wp))
    );
    showToast(`Password flag updated for user.`, 'info');
  };

  const adminForceResetPassword = (userId: string) => {
    if (!ensureAdminSession()) return;
    setWeakPasswords((prev) =>
      prev.map((wp) => (wp.id === userId ? { ...wp, forceResetRequired: true } : wp))
    );
    showToast('Force password reset triggered on next user login.', 'success');
  };

  // --- Blocked Devices Handlers ---
  const adminBlockDevice = (device: Omit<BlockedDevice, 'id' | 'blockedAt'>) => {
    if (!ensureAdminSession()) return;
    const newBlock: BlockedDevice = {
      ...device,
      id: `blk-${Date.now()}`,
      blockedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    setBlockedDevices((prev) => [newBlock, ...prev]);
    showToast(`Device fingerprint / IP ${newBlock.ipAddress} blacklisted.`, 'error');
  };

  const adminUnblockDevice = (id: string) => {
    if (!ensureAdminSession()) return;
    setBlockedDevices((prev) => prev.filter((b) => b.id !== id));
    showToast('Device / IP address removed from blacklist.', 'info');
  };

  // --- Distribute Daily Profit Handler (Manual Trigger + Cloud Persist) ---
  const adminDistributeProfit = () => {
    if (!ensureAdminSession()) {
      return { totalDistributed: 0, usersCredited: 0, plansCredited: 0 };
    }
    const activePackages = userPlans.filter((p) => p.status === 'active');

    if (activePackages.length === 0) {
      showToast('No active investment plans found to distribute.', 'info');
      return {
        totalDistributed: 0,
        usersCredited: 0,
        plansCredited: 0,
      };
    }

    let totalDistributed = 0;
    const userYieldMap = new Map<string, number>();
    const todayDate = new Date().toISOString().split('T')[0];

    const updatedPlans = userPlans.map((p) => {
      if (p.status !== 'active') return p;
      const remainingCap = Math.max(0, p.totalEarningTarget - (p.earnedSoFar || 0));
      const credit = Math.min(p.dailyEarning, remainingCap);
      totalDistributed += credit;
      userYieldMap.set(p.userId, (userYieldMap.get(p.userId) || 0) + credit);

      const nextEarned = (p.earnedSoFar || 0) + credit;
      const nextDays = (p.daysPassed || 0) + 1;
      const isCompleted = nextDays >= p.durationDays || nextEarned >= p.totalEarningTarget;
      const nextStatus = isCompleted ? ('completed' as const) : ('active' as const);

      updateDoc(doc(db, 'user_plans', p.id), {
        earnedSoFar: nextEarned,
        daysPassed: nextDays,
        lastClaimDate: todayDate,
        status: nextStatus,
      }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `user_plans/${p.id}`));

      return {
        ...p,
        earnedSoFar: nextEarned,
        daysPassed: nextDays,
        lastClaimDate: todayDate,
        status: nextStatus,
      };
    });

    setUserPlans(updatedPlans);

    setUsers((prev) =>
      prev.map((u) => {
        const yieldAmount = userYieldMap.get(u.id);
        if (!yieldAmount) return u;
        const nextBal = (u.balance || 0) + yieldAmount;
        updateDoc(doc(db, 'users', u.id), { balance: nextBal }).catch((e) =>
          handleFirestoreError(e, OperationType.UPDATE, `users/${u.id}`)
        );
        return { ...u, balance: nextBal };
      })
    );

    if (currentUser && userYieldMap.has(currentUser.id)) {
      const yieldAmount = userYieldMap.get(currentUser.id) || 0;
      setCurrentUser((prev) => (prev ? { ...prev, balance: (prev.balance || 0) + yieldAmount } : null));
    }

    const nowIso = new Date().toISOString();
    const newTxs: TransactionRecord[] = activePackages.map((pkg, idx) => {
      const owner = users.find((u) => u.id === pkg.userId);
      const tx: TransactionRecord = {
        id: `tx-roi-${Date.now()}-${idx}-${pkg.id}`.slice(0, 128),
        userId: pkg.userId,
        username: owner?.username || '',
        type: 'task_earning',
        amount: pkg.dailyEarning,
        description: `Automated Daily ROI Yield: ${pkg.planName}`.slice(0, 256),
        status: 'completed',
        createdAt: nowIso,
      };
      setDoc(doc(db, 'transactions', tx.id), tx).catch((e) =>
        handleFirestoreError(e, OperationType.WRITE, `transactions/${tx.id}`)
      );
      return tx;
    });
    setTransactions((prev) => [...newTxs, ...prev]);

    showToast(
      `Daily yield distributed! Rs${totalDistributed.toLocaleString()} credited across ${userYieldMap.size} investors.`,
      'success'
    );
    return {
      totalDistributed,
      usersCredited: userYieldMap.size,
      plansCredited: activePackages.length,
    };
  };

  // --- Factory Reset Function (Securely wipe all users, deposits, withdrawals, transactions, plans, and history) ---
  const adminFactoryReset = async (): Promise<boolean> => {
    if (!ensureAdminSession()) return false;
    try {
      // 1. Wipe Firestore collections where permitted
      const collectionsToWipe = ['users', 'deposits', 'withdrawals', 'transactions', 'user_plans'];
      for (const colName of collectionsToWipe) {
        try {
          const colRef = collection(db, colName);
          const snap = await getDocs(query(colRef, limit(500)));
          for (const docSnap of snap.docs) {
            await deleteDoc(doc(db, colName, docSnap.id)).catch(() => {});
          }
        } catch (e) {
          console.error(`Error wiping collection ${colName}:`, e);
        }
      }

      // 2. Clear state variables
      setCurrentUser(null);
      setUsers([]);
      setDeposits([]);
      setWithdrawals([]);
      setTransactions([]);
      setUserPlans([]);
      setSalaryClaims([]);
      setPlatformExpenses([]);
      setWeakPasswords([]);
      setBlockedDevices([]);

      // Reset collection metrics on accounts and rewards
      setCurrencyAccounts((prev) => prev.map((acc) => ({ ...acc, totalCollected: 0 })));
      setTaskRewards((prev) => prev.map((tsk) => ({ ...tsk, totalCompletions: 0 })));

      // 3. Clear LocalStorage
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_user`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_users`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_deposits`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_withdrawals`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_transactions`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_user_plans`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_salary_claims`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_expenses`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_weak_passwords`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_blocked_devices`);
      localStorage.removeItem('tradeapex_ref');

      showToast('System Factory Reset complete: all user accounts, transactions, and logs safely erased.', 'success');
      return true;
    } catch (err: any) {
      console.error('Factory reset failed:', err);
      showToast(`Factory reset failed: ${err?.message || err}`, 'error');
      return false;
    }
  };

  // --- Gaming Handlers (with validation & Firestore persistence) ---
  const playWheelSpin = (cost: number, prize: number): { success: boolean; prize: number } => {
    if (!currentUser || currentUser.status === 'blocked') {
      showToast('Please login with an active account to play.', 'error');
      return { success: false, prize: 0 };
    }
    if (!spinnerConfig.enabled) {
      showToast('Lucky Spinner is currently disabled.', 'info');
      return { success: false, prize: 0 };
    }
    if (!Number.isFinite(cost) || cost < 0 || !Number.isFinite(prize) || prize < 0 || prize > spinnerConfig.maxPrize) {
      showToast('Invalid spin parameters.', 'error');
      return { success: false, prize: 0 };
    }

    if (cost > 0 && (currentUser.balance || 0) < cost) {
      showToast(`Insufficient balance for spin (Requires Rs${cost}).`, 'error');
      return { success: false, prize: 0 };
    }

    const netChange = prize - cost;
    const newBalance = Math.max(0, Math.round(((currentUser.balance || 0) + netChange) * 100) / 100);

    const updatedUser: User = {
      ...currentUser,
      balance: newBalance,
    };

    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

    const nowIso = new Date().toISOString();
    const newTx: TransactionRecord = {
      id: `tx-spin-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      type: 'task_earning',
      amount: prize,
      description: cost > 0 
        ? `Lucky Wheel Spin: Cost Rs${cost} | Won Rs${prize}` 
        : `Free Lucky Wheel Spin: Won Rs${prize}`,
      status: 'completed',
      createdAt: nowIso,
    };
    setTransactions((prev) => [newTx, ...prev]);

    updateDoc(doc(db, 'users', currentUser.id), { balance: newBalance }).catch((e) =>
      handleFirestoreError(e, OperationType.UPDATE, `users/${currentUser.id}`)
    );
    setDoc(doc(db, 'transactions', newTx.id), newTx).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `transactions/${newTx.id}`)
    );

    return { success: true, prize };
  };

  const playCoinFlip = (
    choice: 'heads' | 'tails',
    stake: number,
    win: boolean,
    reward: number
  ): boolean => {
    if (!currentUser || currentUser.status === 'blocked') {
      showToast('Please login with an active account to play.', 'error');
      return false;
    }
    if (!coinFlipConfig.enabled) {
      showToast('Coin Flip is currently disabled.', 'info');
      return false;
    }
    if (
      !Number.isFinite(stake) ||
      stake < coinFlipConfig.minStake ||
      stake > coinFlipConfig.maxStake ||
      !Number.isFinite(reward) ||
      reward < 0 ||
      reward > Math.ceil(stake * coinFlipConfig.multiplier + 1)
    ) {
      showToast(`Stake must be between Rs${coinFlipConfig.minStake} and Rs${coinFlipConfig.maxStake}.`, 'error');
      return false;
    }

    if ((currentUser.balance || 0) < stake) {
      showToast(`Insufficient balance. Requires Rs${stake.toLocaleString()}.`, 'error');
      return false;
    }

    const netChange = win ? (reward - stake) : -stake;
    const newBalance = Math.max(0, Math.round(((currentUser.balance || 0) + netChange) * 100) / 100);

    const updatedUser: User = {
      ...currentUser,
      balance: newBalance,
    };

    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

    const nowIso = new Date().toISOString();
    const newTx: TransactionRecord = {
      id: `tx-coin-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      type: win ? 'task_earning' : 'plan_buy',
      amount: win ? reward : stake,
      description: win
        ? `Coin Flip [${choice.toUpperCase()}] Won: +Rs${reward.toLocaleString()} (Stake: Rs${stake})`
        : `Coin Flip [${choice.toUpperCase()}] Lost: -Rs${stake.toLocaleString()}`,
      status: 'completed',
      createdAt: nowIso,
    };
    setTransactions((prev) => [newTx, ...prev]);

    updateDoc(doc(db, 'users', currentUser.id), { balance: newBalance }).catch((e) =>
      handleFirestoreError(e, OperationType.UPDATE, `users/${currentUser.id}`)
    );
    setDoc(doc(db, 'transactions', newTx.id), newTx).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `transactions/${newTx.id}`)
    );

    return true;
  };

  const transferCommissionToBalance = (amount: number): boolean => {
    if (!currentUser || currentUser.status === 'blocked') return false;
    const cleanAmount = Math.round(amount * 100) / 100;
    if (!Number.isFinite(amount) || cleanAmount <= 0) {
      showToast('Please enter a valid transfer amount.', 'error');
      return false;
    }
    if ((currentUser.teamCommission || 0) < cleanAmount) {
      showToast('Insufficient commission balance to transfer.', 'error');
      return false;
    }

    const nextCommission = Math.round(((currentUser.teamCommission || 0) - cleanAmount) * 100) / 100;
    const nextBalance = Math.round(((currentUser.balance || 0) + cleanAmount) * 100) / 100;

    const updatedUser: User = {
      ...currentUser,
      teamCommission: nextCommission,
      balance: nextBalance,
    };

    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

    const nowIso = new Date().toISOString();
    const newTx: TransactionRecord = {
      id: `tx-comm-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      type: 'referral_bonus',
      amount: cleanAmount,
      description: `Affiliate Commission Transferred to Main Balance: +Rs${cleanAmount.toLocaleString()}`,
      status: 'completed',
      createdAt: nowIso,
    };
    setTransactions((prev) => [newTx, ...prev]);

    updateDoc(doc(db, 'users', currentUser.id), {
      teamCommission: nextCommission,
      balance: nextBalance,
    }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${currentUser.id}`));
    setDoc(doc(db, 'transactions', newTx.id), newTx).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `transactions/${newTx.id}`)
    );

    showToast(`Transferred Rs${cleanAmount.toLocaleString()} commission to main wallet!`, 'success');
    return true;
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        currentUser,
        users,
        plans,
        userPlans,
        deposits,
        withdrawals,
        transactions,
        settings,
        selectedPlanForDeposit,
        setSelectedPlanForDeposit,
        isAdminAuthenticated,
        adminNeedsSetup,
        adminEnvConfigured,
        isAdminAuthLoading,
        adminAuthError,
        clearAdminAuthError,
        trustedAdminDevice,
        currentAdminUser,
        isDbConnected,
        isQuotaExceeded,
        isSyncingCloud,
        refreshCloudData,
        toasts,
        showToast,
        theme,
        toggleTheme,
        setTheme,
        submitDeposit,
        submitWithdraw,
        buyPlanWithBalance,
        playWheelSpin,
        playCoinFlip,
        transferCommissionToBalance,
        userLogin,
        userRegister,
        userLogout,
        linkUserReferral,
        adminLogin,
        adminLoginWithGoogle,
        connectAdminDatabaseWithGoogle,
        adminLoginWithTrustedDevice,
        adminForgetTrustedDevice,
        adminSetupFirstRun,
        adminLogout,
        adminLoginAsUser,
        adminSetUserReferral,
        adminApproveDeposit,
        adminRejectDeposit,
        adminApproveWithdraw,
        adminRejectWithdraw,
        adminUpdateUserBalance,
        adminSetUserBalance,
        adminChangeUserPassword,
        adminToggleUserStatus,
        adminToggleUserWithdrawLock,
        adminUpdateSettings,
        adminUpdatePlan,
        adminAddPlan,
        adminDeletePlan,
        adminMembers,
        adminDbSyncStatus,
        currencyAccounts,
        packageCategories,
        taskRewards,
        weeklySalaryTiers,
        salaryClaims,
        platformExpenses,
        withdrawSlabs,
        spinnerConfig,
        coinFlipConfig,
        weakPasswords,
        blockedDevices,
        adminAddMember,
        adminAddMemberBatch,
        adminRemoveMember,
        adminToggleMemberStatus,
        adminUpdateMemberPassword,
        adminAddCurrencyAccount,
        adminUpdateCurrencyAccount,
        adminToggleCurrencyAccount,
        adminDeleteCurrencyAccount,
        adminAddCategory,
        adminDeleteCategory,
        adminAddTaskReward,
        adminToggleTaskReward,
        adminDeleteTaskReward,
        adminApproveSalaryClaim,
        adminRejectSalaryClaim,
        adminAddExpense,
        adminDeleteExpense,
        adminUpdateWithdrawSlab,
        adminUpdateSpinnerConfig,
        adminUpdateCoinFlipConfig,
        adminFlagWeakPassword,
        adminForceResetPassword,
        adminBlockDevice,
        adminUnblockDevice,
        adminDistributeProfit,
        adminFactoryReset,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
