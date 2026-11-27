import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  tier: 'Thành viên' | 'VIP Skybox';
  avatarBg: string;
}

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  tier: 'Thành viên' | 'VIP Skybox';
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  authTab: 'login' | 'register';
  authReason: string | null;
  setAuthTab: (tab: 'login' | 'register') => void;
  openAuthModal: (
    tab?: 'login' | 'register',
    reason?: string | null,
    onAuthenticated?: (user: AuthUser) => void
  ) => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (name: string, email: string, password: string) => { ok: boolean; error?: string };
  loginDemo: () => AuthUser;
  logout: () => void;
}

const AUTH_USER_KEY = 'aurelia_auth_user_v1';
const AUTH_ACCOUNTS_KEY = 'aurelia_auth_accounts_v1';

const DEFAULT_DEMO_ACCOUNT: StoredAccount = {
  id: 'usr-vip-01',
  name: 'Minh Anh Nguyễn',
  email: 'minhanh@skybox.vn',
  password: 'skybox2026',
  tier: 'VIP Skybox',
};

const AuthContext = createContext<AuthContextValue | null>(null);

function loadStoredUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function loadAccounts(): StoredAccount[] {
  try {
    const raw = window.localStorage.getItem(AUTH_ACCOUNTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as StoredAccount[]) : [];
    if (!parsed.some((a) => a.email.toLowerCase() === DEFAULT_DEMO_ACCOUNT.email)) {
      return [DEFAULT_DEMO_ACCOUNT, ...parsed];
    }
    return parsed;
  } catch {
    return [DEFAULT_DEMO_ACCOUNT];
  }
}

export function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadStoredUser);
  const [accounts, setAccounts] = useState<StoredAccount[]>(loadAccounts);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authReason, setAuthReason] = useState<string | null>(null);
  const pendingActionRef = useRef<((u: AuthUser) => void) | null>(null);

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(AUTH_USER_KEY);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [user]);

  useEffect(() => {
    try {
      window.localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage restrictions
    }
  }, [accounts]);

  const openAuthModal = useCallback(
    (
      tab: 'login' | 'register' = 'login',
      reason: string | null = null,
      onAuthenticated?: (u: AuthUser) => void
    ) => {
      setAuthTab(tab);
      setAuthReason(reason);
      pendingActionRef.current = onAuthenticated ?? null;
      setIsAuthModalOpen(true);
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
    setAuthReason(null);
    pendingActionRef.current = null;
  }, []);

  const completeSignIn = useCallback((nextUser: AuthUser) => {
    setUser(nextUser);
    const cb = pendingActionRef.current;
    pendingActionRef.current = null;
    setIsAuthModalOpen(false);
    setAuthReason(null);
    if (cb) {
      window.setTimeout(() => cb(nextUser), 60);
    }
  }, []);

  const login = useCallback(
    (emailInput: string, password: string): { ok: boolean; error?: string } => {
      const normalized = emailInput.trim().toLowerCase();
      if (!normalized || !password.trim()) {
        return { ok: false, error: 'Vui lòng nhập đầy đủ Email và Mật khẩu.' };
      }
      const matched = accounts.find((a) => a.email.toLowerCase() === normalized);
      if (!matched) {
        return {
          ok: false,
          error: 'Email chưa được đăng ký. Hãy chuyển sang tab Đăng ký hoặc dùng tài khoản Demo.',
        };
      }
      if (matched.password !== password) {
        return { ok: false, error: 'Mật khẩu chưa chính xác. Vui lòng thử lại.' };
      }
      const signed: AuthUser = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        tier: matched.tier,
        avatarBg: '#9E1B24',
      };
      completeSignIn(signed);
      return { ok: true };
    },
    [accounts, completeSignIn]
  );

  const register = useCallback(
    (nameInput: string, emailInput: string, password: string): { ok: boolean; error?: string } => {
      const name = nameInput.trim();
      const email = emailInput.trim().toLowerCase();
      if (name.length < 2) {
        return { ok: false, error: 'Vui lòng nhập họ và tên tối thiểu 2 ký tự.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: 'Email chưa đúng định dạng (ví dụ: ten@gmail.com).' };
      }
      if (password.length < 6) {
        return { ok: false, error: 'Mật khẩu cần tối thiểu 6 ký tự để bảo mật tài khoản.' };
      }
      if (accounts.some((a) => a.email.toLowerCase() === email)) {
        return { ok: false, error: 'Email này đã tồn tại. Vui lòng chọn Đăng nhập.' };
      }
      const createdAccount: StoredAccount = {
        id: `usr-${Date.now().toString(36)}`,
        name,
        email,
        password,
        tier: 'Thành viên',
      };
      setAccounts((prev) => [createdAccount, ...prev]);
      const signed: AuthUser = {
        id: createdAccount.id,
        name: createdAccount.name,
        email: createdAccount.email,
        tier: createdAccount.tier,
        avatarBg: '#111111',
      };
      completeSignIn(signed);
      return { ok: true };
    },
    [accounts, completeSignIn]
  );

  const loginDemo = useCallback((): AuthUser => {
    const demoUser: AuthUser = {
      id: DEFAULT_DEMO_ACCOUNT.id,
      name: DEFAULT_DEMO_ACCOUNT.name,
      email: DEFAULT_DEMO_ACCOUNT.email,
      tier: DEFAULT_DEMO_ACCOUNT.tier,
      avatarBg: '#9E1B24',
    };
    completeSignIn(demoUser);
    return demoUser;
  }, [completeSignIn]);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAuthModalOpen,
        authTab,
        authReason,
        setAuthTab,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        loginDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
