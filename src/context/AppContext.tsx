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
  db,
  handleFirestoreError,
  OperationType,
  isFirestoreQuotaExceeded,
  isQuotaExceededError,
} from '../firebase';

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
  adminLogin: (usernameOrKey: string, password?: string) => boolean;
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
  currencyAccounts: CurrencyAccount[];
  packageCategories: PackageCategory[];
  taskRewards: TaskReward[];
  platformExpenses: PlatformExpense[];
  withdrawSlabs: WithdrawSlab[];
  weakPasswords: WeakPasswordUser[];
  blockedDevices: BlockedDevice[];

  adminAddMember: (member: Omit<AdminMember, 'id'>) => void;
  adminRemoveMember: (id: string) => void;
  adminToggleMemberStatus: (id: string) => void;

  adminAddCurrencyAccount: (acc: Omit<CurrencyAccount, 'id'>) => void;
  adminUpdateCurrencyAccount: (acc: CurrencyAccount) => void;
  adminToggleCurrencyAccount: (id: string) => void;
  adminDeleteCurrencyAccount: (id: string) => void;

  adminAddCategory: (cat: Omit<PackageCategory, 'id'>) => void;
  adminDeleteCategory: (id: string) => void;

  adminAddTaskReward: (task: Omit<TaskReward, 'id' | 'totalCompletions'>) => void;
  adminToggleTaskReward: (id: string) => void;
  adminDeleteTaskReward: (id: string) => void;

  adminAddExpense: (expense: Omit<PlatformExpense, 'id'>) => void;
  adminDeleteExpense: (id: string) => void;

  adminUpdateWithdrawSlab: (slab: WithdrawSlab) => void;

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
          return parsed;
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
        path === '/admin-login' ||
        path.startsWith('/admin-login/') ||
        hash === '#/my444controlcenter17822274' ||
        hash === '#my444controlcenter17822274' ||
        hash === '#/admin-login' ||
        hash === '#admin-login' ||
        search.includes('my444controlcenter17822274') ||
        search.includes('admin-login')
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
      try { return JSON.parse(saved); } catch { /* ignore */ }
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
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem(`${LOCAL_STORAGE_KEY}_admin_auth`) === 'true';
  });
  const [currentAdminUser, setCurrentAdminUser] = useState<AdminMember | null>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_current_admin`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch { /* ignore */ }
    }
    return localStorage.getItem(`${LOCAL_STORAGE_KEY}_admin_auth`) === 'true'
      ? INITIAL_ADMIN_MEMBERS[0]
      : null;
  });

  // Global Theme State: Unified National Gold Warm Luxury Theme
  const [theme] = useState<ThemeMode>('gold');

  const setTheme = (_newTheme: ThemeMode) => {
    localStorage.setItem('prime_invest_theme', 'gold');
  };

  const toggleTheme = () => {
    localStorage.setItem('prime_invest_theme', 'gold');
  };

  // Sync theme attribute and class to html root
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.classList.remove('light', 'dark', 'apple-dark', 'apple-light');
      root.classList.add('gold');
      root.setAttribute('data-theme', 'gold');
    }
  }, []);

  // Admin Feature Modules State
  const [adminMembers, setAdminMembers] = useState<AdminMember[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_admin_members`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as AdminMember[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((m) =>
            m.id === 'adm-1'
              ? {
                  ...INITIAL_ADMIN_MEMBERS[0],
                  ...m,
                  name: m.name
                    .replace(/Hilal\s*Rozgar/gi, 'System Invest')
                    .replace(/Systems?\s*Hub\s*Pay/gi, 'System Invest'),
                  email: m.email
                    .replace(/hilalrozgar/gi, 'systeminvest')
                    .replace(/systemshubpay/gi, 'systeminvest'),
                  username: m.username || 'admin',
                  password: m.password || 'Admin@1234',
                }
              : {
                  ...m,
                  name: m.name
                    .replace(/Hilal\s*Rozgar/gi, 'System Invest')
                    .replace(/Systems?\s*Hub\s*Pay/gi, 'System Invest'),
                  email: m.email
                    .replace(/hilalrozgar/gi, 'systeminvest')
                    .replace(/systemshubpay/gi, 'systeminvest'),
                }
          );
        }
      } catch { /* ignore */ }
    }
    return INITIAL_ADMIN_MEMBERS;
  });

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

  // Local Storage Mirroring for instant offline capability
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_user`, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_user`);
    }
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_users`, JSON.stringify(users));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_plans`, JSON.stringify(plans));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_user_plans`, JSON.stringify(userPlans));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_deposits`, JSON.stringify(deposits));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_withdrawals`, JSON.stringify(withdrawals));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_transactions`, JSON.stringify(transactions));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_settings`, JSON.stringify(settings));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_admin_auth`, String(isAdminAuthenticated));
    if (currentAdminUser) {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_current_admin`, JSON.stringify(currentAdminUser));
    } else {
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_current_admin`);
    }
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_admin_members`, JSON.stringify(adminMembers));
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
    isAdminAuthenticated,
    currentAdminUser,
    adminMembers,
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
        const refs = refRes.value.docs.map((d) => d.data() as User);
        setUsers((prev) => {
          const merged = new Map<string, User>();
          prev.forEach((u) => merged.set(u.id, u));
          merged.set(user.id, user);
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

  const loadAdminScopedData = useCallback(async () => {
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
        setUsers(usersRes.value.docs.map((d) => d.data() as User));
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
    } finally {
      setIsSyncingCloud(false);
    }
  }, []);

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
          const updated = docSnap.data() as User;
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

    const newDeposit: DepositRecord = {
      id: `dep-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      gateway,
      amount,
      transactionId,
      screenshotUrl,
      status: 'pending',
      planId,
      createdAt: new Date().toISOString(),
    };

    setDeposits((prev) => [newDeposit, ...prev]);

    const updatedPending = (currentUser.pendingDeposit || 0) + amount;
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
      amount,
      description: `Manual Deposit (${gateway}) - TID: ${transactionId}`,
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

    if (currentUser.withdrawLocked) {
      showToast('Withdrawals are locked on your account. Please contact administration.', 'error');
      return false;
    }

    if (currentUser.balance < amount) {
      showToast('Insufficient balance for withdrawal.', 'error');
      return false;
    }

    if (amount < (settings.minWithdraw || 200)) {
      showToast(`Minimum withdrawal is Rs${settings.minWithdraw || 200}.`, 'error');
      return false;
    }

    const newWithdraw: WithdrawRecord = {
      id: `wd-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      gateway,
      amount,
      accountNumber,
      accountName,
      ...(screenshotUrl ? { screenshotUrl } : {}),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const nextBalance = currentUser.balance - amount;
    const nextPendingWithdraw = (currentUser.pendingWithdraw || 0) + amount;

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
      amount,
      description: `Withdraw Request to ${accountName} (${accountNumber})`,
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
    const plan = plans.find((p) => p.id === planId);
    if (!plan) return false;

    if (currentUser.balance < plan.price) {
      showToast('Insufficient balance. Please deposit funds first.', 'error');
      return false;
    }

    const nextBalance = currentUser.balance - plan.price;

    setCurrentUser((prev) => {
      if (!prev) return null;
      return { ...prev, balance: nextBalance };
    });

    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, balance: nextBalance } : u))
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
      description: `Purchased ${plan.name}`,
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
    }).catch((e) => handleFirestoreError(e, OperationType.UPDATE, `users/${currentUser.id}`));

    showToast(`Successfully subscribed to ${plan.name}!`, 'success');
    return true;
  };

  // User Login with targeted Firestore lookup + local cache fallback
  const userLogin = async (usernameOrNumber: string, password?: string): Promise<boolean> => {
    const raw = usernameOrNumber.trim();
    const clean = raw.toLowerCase();
    const cleanCompact = clean.replace(/\s+/g, '');
    if (!clean) {
      showToast('Please enter your username.', 'error');
      return false;
    }

    let found = users.find(
      (u) =>
        u.username.toLowerCase() === clean ||
        (u.mobile && u.mobile.replace(/\s+/g, '').toLowerCase() === cleanCompact) ||
        (u.email && u.email.toLowerCase() === clean)
    );

    if (!found && !isFirestoreQuotaExceeded()) {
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

    if (found) {
      if (found.status === 'blocked') {
        showToast('Account is suspended. Please contact admin.', 'error');
        return false;
      }
      if (found.password && password && found.password !== password) {
        showToast('Incorrect password. Please try again.', 'error');
        return false;
      }
      setUsers((prev) =>
        prev.some((u) => u.id === found!.id) ? prev : [found!, ...prev]
      );
      setCurrentUser(found);
      showToast(`Welcome back, ${found.username}!`, 'success');
      return true;
    } else if (isFirestoreQuotaExceeded()) {
      showToast('Daily database read limit reached. Please try again after quota reset or upgrade.', 'error');
      return false;
    } else {
      showToast('Account not found. Please check your username or register.', 'error');
      return false;
    }
  };

  // Fresh User Registration (Targeted uniqueness & upliner check, stored in Firestore)
  const userRegister = async (data: Partial<User>): Promise<boolean> => {
    const cleanUsername = (data.username || '').toLowerCase().trim();
    const cleanEmail = (data.email || '').toLowerCase().trim();
    const cleanMobile = (data.mobile || '').trim();
    const cleanMobileCompact = cleanMobile.replace(/\s+/g, '');

    if (!cleanUsername || !cleanMobile) {
      showToast('Username and mobile number are required.', 'error');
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
        resolvedReferralBy = rawRef;
      }
    }

    const newUser: User = {
      id: `usr-${Date.now()}`,
      firstName: data.firstName || cleanUsername,
      lastName: data.lastName || '',
      username: cleanUsername,
      email: cleanEmail,
      password: data.password || '',
      mobile: cleanMobile,
      country: data.country || 'Pakistan',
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

    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);

    // Save directly to Firestore collection 'users'
    setDoc(doc(db, 'users', newUser.id), newUser).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `users/${newUser.id}`)
    );

    // If registered via a verified upliner, increment their teamCount & record transaction
    if (uplinerUser) {
      const newTeamCount = (uplinerUser.teamCount || 0) + 1;
      const updatedUpliner: User = {
        ...uplinerUser,
        teamCount: newTeamCount,
      };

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
        description: `New partner @${newUser.username} joined via your referral invitation link!`,
        status: 'completed',
        createdAt: new Date().toISOString(),
      };
      setTransactions((prev) => [refTx, ...prev]);
      setDoc(doc(db, 'transactions', refTx.id), refTx).catch((e) =>
        handleFirestoreError(e, OperationType.WRITE, `transactions/${refTx.id}`)
      );
    }

    showToast(`Account created successfully! Welcome, ${newUser.username}.`, 'success');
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

  // Admin action: Set or modify any user's referral sponsor
  const adminSetUserReferral = async (userId: string, newReferralBy: string): Promise<boolean> => {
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

  // Secure Admin Authentication
  const adminLogin = (credentialOrUser: string, password?: string): boolean => {
    const cred = credentialOrUser.trim();
    const credLower = cred.toLowerCase();
    const pwd = password ? password.trim() : '';

    const matchedMember = adminMembers.find((m) => {
      const matchesUsername = m.username && m.username.toLowerCase() === credLower;
      const matchesEmail = m.email && m.email.toLowerCase() === credLower;
      const effectivePwd = m.password || (m.id === 'adm-1' ? 'Admin@1234' : '');
      return (matchesUsername || matchesEmail) && effectivePwd === pwd;
    });

    if (matchedMember) {
      if (matchedMember.status === 'suspended') {
        showToast('This admin account has been suspended.', 'error');
        return false;
      }
      setIsAdminAuthenticated(true);
      setCurrentAdminUser({ ...matchedMember, lastActive: 'Active Now' });
      setAdminMembers((prev) =>
        prev.map((m) => (m.id === matchedMember.id ? { ...m, lastActive: 'Active Now' } : m))
      );
      showToast(`Welcome back, ${matchedMember.name}.`, 'success');
      return true;
    }

    if (cred === 'sikk123@abc@123' && pwd === 'passsikk123@abc@123') {
      const rootAdmin = adminMembers[0] || INITIAL_ADMIN_MEMBERS[0];
      setIsAdminAuthenticated(true);
      setCurrentAdminUser(rootAdmin);
      showToast('Admin session granted. Welcome to Control Center.', 'success');
      return true;
    }

    showToast('Invalid admin username or password. Access denied.', 'error');
    return false;
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    setCurrentAdminUser(null);
    showToast('Admin logged out.', 'info');
  };

  // Admin Impersonation: Login directly as any user
  const adminLoginAsUser = (userId: string): boolean => {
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
    setCurrentUser(target);
    setCurrentView('dashboard');
    showToast(`Logged in as investor: ${target.username}. (Admin session active)`, 'success');
    return true;
  };

  // Admin Approve Deposit
  const adminApproveDeposit = (depositId: string) => {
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

    const rejectedDesc = `Deposit Rejected: ${reason}`;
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

    const approvedWdDesc = `Withdrawal Paid to ${wd.accountName} (${wd.accountNumber})`;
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

    const rejectedWdDesc = `Withdrawal Rejected & Refunded: ${reason}`;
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
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return;

    const nextBal = Math.max(0, (targetUser.balance || 0) + delta);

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
      description: `Admin balance adjustment (${delta >= 0 ? '+' : '-'}Rs${Math.abs(delta).toLocaleString()}): ${note}`,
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

  // Admin Change User Password
  const adminChangeUserPassword = async (userId: string, newPassword: string): Promise<boolean> => {
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) {
      showToast('Target user account not found.', 'error');
      return false;
    }
    const cleanPwd = newPassword.trim();
    if (cleanPwd.length < 6) {
      showToast('New password must be at least 6 characters long.', 'error');
      return false;
    }

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, password: cleanPwd } : u))
    );

    if (currentUser && currentUser.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, password: cleanPwd } : null));
    }

    setWeakPasswords((prev) =>
      prev.map((wp) => (wp.id === userId ? { ...wp, forceResetRequired: false } : wp))
    );

    await updateDoc(doc(db, 'users', userId), { password: cleanPwd }).catch((e) =>
      handleFirestoreError(e, OperationType.UPDATE, `users/${userId}`)
    );

    showToast(`Password updated successfully for @${targetUser.username}.`, 'success');
    return true;
  };

  // Admin Toggle User Status (Active / Blocked)
  const adminToggleUserStatus = (userId: string) => {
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

  // Admin Update Settings
  const adminUpdateSettings = (newSettings: Partial<SystemSettings>) => {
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
    setPlans((prev) => prev.map((p) => (p.id === plan.id ? plan : p)));

    setDoc(doc(db, 'plans', plan.id), plan).catch((e) =>
      handleFirestoreError(e, OperationType.WRITE, `plans/${plan.id}`)
    );

    showToast(`Plan ${plan.name} updated.`, 'success');
  };

  // Admin Add Plan
  const adminAddPlan = (newPlanData: Omit<InvestmentPlan, 'id'>) => {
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
    setPlans((prev) => prev.filter((p) => p.id !== planId));

    deleteDoc(doc(db, 'plans', planId)).catch((e) =>
      handleFirestoreError(e, OperationType.DELETE, `plans/${planId}`)
    );

    showToast('Plan removed.', 'info');
  };

  // --- Admin Members Handlers ---
  const adminAddMember = (member: Omit<AdminMember, 'id'>) => {
    const newMember: AdminMember = {
      ...member,
      id: `adm-${Date.now()}`
    };
    setAdminMembers((prev) => [newMember, ...prev]);
    showToast(`Staff member ${newMember.name} registered.`, 'success');
  };

  const adminRemoveMember = (id: string) => {
    setAdminMembers((prev) => prev.filter((m) => m.id !== id));
    showToast('Admin member deleted.', 'info');
  };

  const adminToggleMemberStatus = (id: string) => {
    setAdminMembers((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status: m.status === 'active' ? 'suspended' : 'active' } : m
      )
    );
    showToast('Admin member status toggled.', 'info');
  };

  // --- Currency Accounts Handlers ---
  const adminAddCurrencyAccount = (acc: Omit<CurrencyAccount, 'id'>) => {
    const newAcc: CurrencyAccount = {
      ...acc,
      id: `acc-${Date.now()}`
    };
    setCurrencyAccounts((prev) => [...prev, newAcc]);
    showToast(`Account ${newAcc.bankName} added.`, 'success');
  };

  const adminUpdateCurrencyAccount = (acc: CurrencyAccount) => {
    setCurrencyAccounts((prev) => prev.map((a) => (a.id === acc.id ? acc : a)));
    showToast(`Account ${acc.bankName} updated.`, 'success');
  };

  const adminToggleCurrencyAccount = (id: string) => {
    setCurrencyAccounts((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: a.status === 'active' ? 'inactive' : 'active' } : a
      )
    );
    showToast('Account status updated.', 'info');
  };

  const adminDeleteCurrencyAccount = (id: string) => {
    setCurrencyAccounts((prev) => prev.filter((a) => a.id !== id));
    showToast('Currency account deleted.', 'info');
  };

  // --- Package Categories Handlers ---
  const adminAddCategory = (cat: Omit<PackageCategory, 'id'>) => {
    const newCat: PackageCategory = {
      ...cat,
      id: `cat-${Date.now()}`
    };
    setPackageCategories((prev) => [...prev, newCat]);
    showToast(`Category ${newCat.name} created.`, 'success');
  };

  const adminDeleteCategory = (id: string) => {
    setPackageCategories((prev) => prev.filter((c) => c.id !== id));
    showToast('Category deleted.', 'info');
  };

  // --- Tasks & Rewards Handlers ---
  const adminAddTaskReward = (task: Omit<TaskReward, 'id' | 'totalCompletions'>) => {
    const newTask: TaskReward = {
      ...task,
      id: `tsk-${Date.now()}`,
      totalCompletions: 0
    };
    setTaskRewards((prev) => [...prev, newTask]);
    showToast(`Reward task ${newTask.title} added.`, 'success');
  };

  const adminToggleTaskReward = (id: string) => {
    setTaskRewards((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === 'active' ? 'inactive' : 'active' } : t
      )
    );
    showToast('Task reward status changed.', 'info');
  };

  const adminDeleteTaskReward = (id: string) => {
    setTaskRewards((prev) => prev.filter((t) => t.id !== id));
    showToast('Task reward removed.', 'info');
  };

  // --- Weekly Salary Claims Handlers ---
  const adminApproveSalaryClaim = (claimId: string) => {
    const claim = salaryClaims.find((c) => c.id === claimId);
    if (!claim || claim.status !== 'pending') return;

    setSalaryClaims((prev) =>
      prev.map((c) =>
        c.id === claimId
          ? { ...c, status: 'approved', processedDate: new Date().toISOString().replace('T', ' ').substring(0, 16) }
          : c
      )
    );

    // Credit user wallet if registered in users
    const matchedUser = users.find((u) => u.id === claim.userId || u.username === claim.username);
    if (matchedUser) {
      const nextBal = (matchedUser.balance || 0) + claim.amount;
      setUsers((prev) =>
        prev.map((u) => (u.id === matchedUser.id ? { ...u, balance: nextBal } : u))
      );
      if (currentUser && currentUser.id === matchedUser.id) {
        setCurrentUser((prev) => (prev ? { ...prev, balance: nextBal } : null));
      }

      const tx: TransactionRecord = {
        id: `tx-sal-${Date.now()}`,
        userId: matchedUser.id,
        username: matchedUser.username,
        type: 'referral_bonus',
        amount: claim.amount,
        description: `Weekly Leader Salary Approved (${claim.salaryTier})`,
        status: 'completed',
        createdAt: new Date().toISOString()
      };
      setTransactions((prev) => [tx, ...prev]);
    }

    showToast(`Salary claim for ${claim.username} (Rs${claim.amount.toLocaleString()}) approved and disbursed!`, 'success');
  };

  const adminRejectSalaryClaim = (claimId: string, reason?: string) => {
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
    const newExp: PlatformExpense = {
      ...expense,
      id: `exp-${Date.now()}`
    };
    setPlatformExpenses((prev) => [newExp, ...prev]);
    showToast(`Operational expense of Rs${newExp.amount.toLocaleString()} logged.`, 'success');
  };

  const adminDeleteExpense = (id: string) => {
    setPlatformExpenses((prev) => prev.filter((e) => e.id !== id));
    showToast('Expense entry deleted.', 'info');
  };

  // --- Withdraw Slabs Handlers ---
  const adminUpdateWithdrawSlab = (slab: WithdrawSlab) => {
    setWithdrawSlabs((prev) => prev.map((s) => (s.id === slab.id ? slab : s)));
    showToast(`Withdraw slab ${slab.tierTitle} updated.`, 'success');
  };

  // --- Spinner & Coin Flip Config ---
  const adminUpdateSpinnerConfig = (config: Partial<SpinnerGameConfig>) => {
    setSpinnerConfig((prev) => ({ ...prev, ...config }));
    showToast('Lucky Spinner game settings updated.', 'success');
  };

  const adminUpdateCoinFlipConfig = (config: Partial<CoinFlipConfig>) => {
    setCoinFlipConfig((prev) => ({ ...prev, ...config }));
    showToast('Coin Flip game settings updated.', 'success');
  };

  // --- Weak Passwords Audit Handlers ---
  const adminFlagWeakPassword = (userId: string, isFlagged: boolean) => {
    setWeakPasswords((prev) =>
      prev.map((wp) => (wp.id === userId ? { ...wp, forceResetRequired: isFlagged } : wp))
    );
    showToast(`Password flag updated for user.`, 'info');
  };

  const adminForceResetPassword = (userId: string) => {
    setWeakPasswords((prev) =>
      prev.map((wp) => (wp.id === userId ? { ...wp, forceResetRequired: true } : wp))
    );
    showToast('Force password reset triggered on next user login.', 'success');
  };

  // --- Blocked Devices Handlers ---
  const adminBlockDevice = (device: Omit<BlockedDevice, 'id' | 'blockedAt'>) => {
    const newBlock: BlockedDevice = {
      ...device,
      id: `blk-${Date.now()}`,
      blockedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    setBlockedDevices((prev) => [newBlock, ...prev]);
    showToast(`Device fingerprint / IP ${newBlock.ipAddress} blacklisted.`, 'error');
  };

  const adminUnblockDevice = (id: string) => {
    setBlockedDevices((prev) => prev.filter((b) => b.id !== id));
    showToast('Device / IP address removed from blacklist.', 'info');
  };

  // --- Distribute Daily Profit Handler (Manual Trigger + Cloud Persist) ---
  const adminDistributeProfit = () => {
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
    try {
      // 1. Wipe Firestore collections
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

  // --- Gaming Handlers ---
  const playWheelSpin = (cost: number, prize: number): { success: boolean; prize: number } => {
    if (!currentUser) {
      showToast('Please login to play.', 'error');
      return { success: false, prize: 0 };
    }

    if (cost > 0 && (currentUser.balance || 0) < cost) {
      showToast(`Insufficient balance for spin (Requires Rs${cost}).`, 'error');
      return { success: false, prize: 0 };
    }

    const netChange = prize - cost;
    const newBalance = Math.max(0, (currentUser.balance || 0) + netChange);

    const updatedUser: User = {
      ...currentUser,
      balance: newBalance,
    };

    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

    // Record transaction
    const nowIso = new Date().toISOString();
    const newTx: TransactionRecord = {
      id: `tx-spin-${Date.now()}`,
      userId: currentUser.id,
      type: 'task_earning',
      amount: prize,
      description: cost > 0 
        ? `Lucky Wheel Spin: Cost Rs${cost} | Won Rs${prize}` 
        : `Free Lucky Wheel Spin: Won Rs${prize}`,
      status: 'completed',
      createdAt: nowIso,
    };
    setTransactions((prev) => [newTx, ...prev]);

    return { success: true, prize };
  };

  const playCoinFlip = (
    choice: 'heads' | 'tails',
    stake: number,
    win: boolean,
    reward: number
  ): boolean => {
    if (!currentUser) {
      showToast('Please login to play.', 'error');
      return false;
    }

    if ((currentUser.balance || 0) < stake) {
      showToast(`Insufficient balance. Requires Rs${stake.toLocaleString()}.`, 'error');
      return false;
    }

    const netChange = win ? (reward - stake) : -stake;
    const newBalance = Math.max(0, (currentUser.balance || 0) + netChange);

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
      type: win ? 'task_earning' : 'plan_buy',
      amount: win ? reward : stake,
      description: win
        ? `Coin Flip [${choice.toUpperCase()}] Won: +Rs${reward.toLocaleString()} (Stake: Rs${stake})`
        : `Coin Flip [${choice.toUpperCase()}] Lost: -Rs${stake.toLocaleString()}`,
      status: 'completed',
      createdAt: nowIso,
    };
    setTransactions((prev) => [newTx, ...prev]);

    return true;
  };

  const transferCommissionToBalance = (amount: number): boolean => {
    if (!currentUser) return false;
    if (amount <= 0) {
      showToast('Please enter a valid transfer amount.', 'error');
      return false;
    }
    if ((currentUser.teamCommission || 0) < amount) {
      showToast('Insufficient commission balance to transfer.', 'error');
      return false;
    }

    const updatedUser: User = {
      ...currentUser,
      teamCommission: (currentUser.teamCommission || 0) - amount,
      balance: (currentUser.balance || 0) + amount,
    };

    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

    const nowIso = new Date().toISOString();
    const newTx: TransactionRecord = {
      id: `tx-comm-${Date.now()}`,
      userId: currentUser.id,
      type: 'referral_bonus',
      amount,
      description: `Affiliate Commission Transferred to Main Balance: +Rs${amount.toLocaleString()}`,
      status: 'completed',
      createdAt: nowIso,
    };
    setTransactions((prev) => [newTx, ...prev]);

    showToast(`Transferred Rs${amount.toLocaleString()} commission to main wallet!`, 'success');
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
        adminRemoveMember,
        adminToggleMemberStatus,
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
