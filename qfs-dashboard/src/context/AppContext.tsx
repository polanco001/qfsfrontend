import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { API_URL } from '../api';

const PASSCODE_TIMEOUT = 5 * 60 * 1000;

interface User {
  _id: string;
  email: string;
  fullName: string;
  role: string;
  balance: number;
  kycCompleted: boolean;
  hasPasscode?: boolean;
  emailNotifications?: boolean;
  avatar?: string;
}

interface Transaction {
  _id: string;
  type: string;
  amount: number;
  currency?: string;
  details: string;
  timestamp: string;
}

interface Notification {
  _id: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface Assets {
  BTC: number;
  ETH: number;
  SOL: number;
  USDT: number;
  ADA: number;
  XRP: number;
  DOGE: number;
  BNB: number;
  LTC: number;
  DOT: number;
  TRX: number;
  LINK: number;
  MATIC: number;
  SHIB: number;
}

interface Stake {
  _id: string;
  asset: string;
  amount: number;
  startDate: string;
  apy: number;
  stakingPeriod: string;
  status: string;
}

interface AppContextType {
  user: User | null;
  token: string | null;
  transactions: Transaction[];
  notifications: Notification[];
  assets: Assets;
  livePrices: Record<string, number>;
  passcodeVerified: boolean;
  setPasscodeVerified: (v: boolean) => void;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  setPasscode: (passcode: string) => Promise<boolean>;
  verifyPasscode: (passcode: string) => Promise<boolean>;
  changePasscode: (oldPasscode: string, newPasscode: string) => Promise<boolean>;
  hasPasscode: () => boolean;
  fetchPasscodeStatus: () => Promise<void>;
  updateProfile: (fullName: string, avatarFile?: File) => Promise<boolean>;
  fetchUser: () => Promise<void>;
  fetchTransactions: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  fetchAssets: () => Promise<void>;
  fetchLivePrices: () => Promise<void>;
  swapAssets: (fromAsset: string, toAsset: string, amount: number) => Promise<boolean>;
  convertToAsset: (asset: string, amountUSD: number) => Promise<boolean>;
  sellAsset: (asset: string, amount: number) => Promise<boolean>;
  markNotificationRead: (id: string) => Promise<void>;
  clearAllNotifications: () => Promise<boolean>;
  fetchStakes: () => Promise<Stake[]>;
  stake: (asset: string, amount: number, period: string) => Promise<boolean>;
  unstake: (id: string) => Promise<boolean>;
  saveWalletBackup: (phrase: string) => Promise<boolean>;
  getWalletBackup: () => Promise<string>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const EMPTY_ASSETS: Assets = {
  BTC: 0, ETH: 0, SOL: 0, USDT: 0, ADA: 0, XRP: 0,
  DOGE: 0, BNB: 0, LTC: 0, DOT: 0, TRX: 0, LINK: 0, MATIC: 0, SHIB: 0,
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [assets, setAssets] = useState<Assets>({ ...EMPTY_ASSETS });
  const [livePrices, setLivePrices] = useState<Record<string, number>>({});
  const [passcodeVerified, setPasscodeVerified] = useState(false);
  const [lastActivity, setLastActivity] = useState<number>(Date.now());

  useEffect(() => {
    if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    else delete axios.defaults.headers.common['Authorization'];
  }, [token]);

  useEffect(() => {
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    const update = () => setLastActivity(Date.now());
    events.forEach(e => window.addEventListener(e, update));
    return () => events.forEach(e => window.removeEventListener(e, update));
  }, []);

  useEffect(() => {
    if (!user?.hasPasscode) return;
    const interval = setInterval(() => {
      if (Date.now() - lastActivity > PASSCODE_TIMEOUT) setPasscodeVerified(false);
    }, 1000);
    return () => clearInterval(interval);
  }, [user?.hasPasscode, lastActivity]);

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setTransactions([]);
    setNotifications([]);
    setAssets({ ...EMPTY_ASSETS });
    setLivePrices({});
    setPasscodeVerified(false);
    delete axios.defaults.headers.common['Authorization'];
  };

  const fetchUser = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/user/me`);
      setUser(res.data);
      if (!res.data.hasPasscode) setPasscodeVerified(true);
    } catch (err) {
      console.error('fetchUser failed:', err);
      logout();
    }
  };

  const fetchTransactions = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/user/transactions`);
      setTransactions(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/user/notifications`);
      setNotifications(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchAssets = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/user/assets`);
      setAssets({ ...EMPTY_ASSETS, ...res.data });
    } catch (err) { console.error(err); }
  };

  const fetchLivePrices = async () => {
    try {
      const res = await axios.get(`${API_URL}/user/prices`, { timeout: 15000 });
      if (res.data && typeof res.data === 'object' && !Array.isArray(res.data) && Object.keys(res.data).length > 0) {
        setLivePrices(res.data);
      }
    } catch (err) { console.error(err); }
  };

  const login = async (email: string, password: string): Promise<User> => {
    const authClient = axios.create();
    const sendLogin = () => authClient.post(
      `${API_URL}/auth/login`,
      new URLSearchParams({ email: email.trim(), password }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 30000,
      },
    );

    let res;
    try {
      try {
        res = await sendLogin();
      } catch (firstErr: any) {
        if (firstErr?.response) throw firstErr;
        await new Promise((resolve) => setTimeout(resolve, 1500));
        res = await sendLogin();
      }
    } catch (err: any) {
      const status = err?.response?.status;
      const serverError = err?.response?.data?.error;
      console.error('Login failed:', serverError || err?.message);
      if (!err?.response) {
        throw new Error('Could not reach the server. Check your internet connection and try again.');
      }
      if (status === 401) {
        throw new Error(serverError === 'Email not verified'
          ? 'Your email is not verified yet. Verify it first, then sign in.'
          : 'Invalid email or password.');
      }
      if (status === 429) {
        throw new Error(serverError || 'Too many attempts. Please wait a minute and try again.');
      }
      throw new Error(serverError || 'Server error. Please try again.');
    }

    try {
      const newToken = res.data.token;
      localStorage.setItem('token', newToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      setToken(newToken);
      const userRes = await axios.get(`${API_URL}/user/me`);
      const loggedInUser = userRes.data;
      setUser(loggedInUser);
      setPasscodeVerified(!loggedInUser.hasPasscode);
      fetchTransactions();
      fetchNotifications();
      fetchAssets();
      fetchLivePrices();
      return loggedInUser;
    } catch (err: any) {
      console.error('Load account after login failed:', err?.response?.data || err?.message);
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      setToken(null);
      throw new Error('Signed in, but could not load your account. Please try again.');
    }
  };

  const setPasscode = async (passcode: string): Promise<boolean> => {
    try {
      const res = await axios.post(`${API_URL}/user/passcode/set`, { passcode });
      if (res.data.success) {
        setUser(prev => prev ? { ...prev, hasPasscode: true } : prev);
        setPasscodeVerified(true);
        return true;
      }
      return false;
    } catch (err) { return false; }
  };

  const verifyPasscode = async (passcode: string): Promise<boolean> => {
    try {
      const res = await axios.post(`${API_URL}/user/passcode/verify`, { passcode });
      if (res.data.verified) {
        setPasscodeVerified(true);
        return true;
      }
      return false;
    } catch (err: any) {
      const status = err?.response?.status;
      const message = err?.response?.data?.error;
      if (status === 401 && /invalid passcode/i.test(message || '')) return false;
      if (status === 401) {
        logout();
        throw new Error('Session expired. Please log in again.');
      }
      if (!err?.response) {
        throw new Error('Cannot reach the server. Check your connection and try again.');
      }
      throw new Error(message || 'Verification failed. Try again.');
    }
  };

  const changePasscode = async (oldPasscode: string, newPasscode: string): Promise<boolean> => {
    try {
      const res = await axios.post(`${API_URL}/user/passcode/change`, { oldPasscode, newPasscode });
      if (res.data.success) {
        setPasscodeVerified(true);
        return true;
      }
      return false;
    } catch (err) { return false; }
  };

  const hasPasscode = (): boolean => user?.hasPasscode === true;

  const fetchPasscodeStatus = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/user/passcode/status`);
      setUser(prev => prev ? { ...prev, hasPasscode: !!res.data.hasPasscode } : prev);
    } catch (err) { console.error(err); }
  };

  const updateProfile = async (fullName: string, avatarFile?: File): Promise<boolean> => {
    try {
      const formData = new FormData();
      if (fullName) formData.append('fullName', fullName);
      if (avatarFile) formData.append('avatar', avatarFile);
      const res = await axios.patch(`${API_URL}/user/profile`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setUser(res.data);
      return true;
    } catch (err) { return false; }
  };

  const swapAssets = async (fromAsset: string, toAsset: string, amount: number): Promise<boolean> => {
    try {
      const res = await axios.post(`${API_URL}/user/swap`, { fromAsset, toAsset, amount });
      if (res.data.success) {
        setAssets(prev => ({ ...prev, ...res.data.assets }));
        return true;
      }
      return false;
    } catch (err) { return false; }
  };

  const convertToAsset = async (asset: string, amountUSD: number): Promise<boolean> => {
    try {
      const res = await axios.post(`${API_URL}/user/convert`, { asset, amount: amountUSD });
      if (res.data.success) {
        setUser(prev => prev ? { ...prev, balance: res.data.balance } : prev);
        setAssets(prev => ({ ...prev, ...res.data.assets }));
        return true;
      }
      return false;
    } catch (err) { return false; }
  };

  const sellAsset = async (asset: string, amount: number): Promise<boolean> => {
    try {
      const res = await axios.post(`${API_URL}/user/sell`, { asset, amount });
      if (res.data.success) {
        setUser(prev => prev ? { ...prev, balance: res.data.balance } : prev);
        setAssets(prev => ({ ...prev, ...res.data.assets }));
        return true;
      }
      return false;
    } catch (err) { return false; }
  };

  const markNotificationRead = async (id: string) => {
    try {
      await axios.put(`${API_URL}/user/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) { console.error(err); }
  };

  const clearAllNotifications = async (): Promise<boolean> => {
    try {
      await axios.delete(`${API_URL}/user/notifications`);
      setNotifications([]);
      return true;
    } catch (err) { return false; }
  };

  const fetchStakes = async (): Promise<Stake[]> => {
    try {
      const res = await axios.get(`${API_URL}/user/staking`);
      return res.data;
    } catch (err) { return []; }
  };

  const stake = async (asset: string, amount: number, period: string): Promise<boolean> => {
    try {
      const res = await axios.post(`${API_URL}/user/stake`, { asset, amount, stakingPeriod: period });
      if (res.data.success) {
        fetchAssets();
        return true;
      }
      return false;
    } catch (err) { return false; }
  };

  const unstake = async (id: string): Promise<boolean> => {
    try {
      const res = await axios.post(`${API_URL}/user/unstake/${id}`);
      if (res.data.success) {
        fetchAssets();
        return true;
      }
      return false;
    } catch (err) { return false; }
  };

  const saveWalletBackup = async (phrase: string): Promise<boolean> => {
    try {
      await axios.post(`${API_URL}/user/wallet-backup`, { phrase });
      return true;
    } catch (err) { return false; }
  };

  const getWalletBackup = async (): Promise<string> => {
    try {
      const res = await axios.get(`${API_URL}/user/wallet-backup`);
      return res.data.phrase || '';
    } catch (err) { return ''; }
  };

  useEffect(() => {
    if (!token) return;
    fetchUser();
    fetchTransactions();
    fetchNotifications();
    fetchAssets();
    fetchLivePrices();
    fetchPasscodeStatus();
  }, []);

  const value: AppContextType = {
    user, token, transactions, notifications, assets, livePrices,
    passcodeVerified, setPasscodeVerified,
    login, logout, setPasscode, verifyPasscode, changePasscode, hasPasscode, fetchPasscodeStatus,
    updateProfile,
    fetchUser, fetchTransactions, fetchNotifications, fetchAssets, fetchLivePrices,
    swapAssets, convertToAsset, sellAsset,
    markNotificationRead, clearAllNotifications,
    fetchStakes, stake, unstake, saveWalletBackup, getWalletBackup
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
