import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getReadableErrorMessage } from '../../config/errorHandler';
import { Modal } from '../ui/Modal';
import { Mail, Lock, User, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react';

export type AuthTab = 'login' | 'register' | 'admin' | 'forgot';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: AuthTab;
  onSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'login',
  onSuccess,
}) => {
  const [tab, setTab] = useState<AuthTab>(initialTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    loginCustomer,
    loginAdmin,
    registerCustomer,
    initializeFixedAdmin,
    resetPassword,
    isAdminInitialized,
  } = useAuth();

  const { success, error: toastError } = useToast();

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setErrorMsg(null);
  };

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      resetForm();
    }
  }, [isOpen, initialTab]);

  const handleTabChange = (newTab: AuthTab) => {
    setTab(newTab);
    resetForm();
  };

  const validate = (): boolean => {
    setErrorMsg(null);
    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }

    if (tab === 'forgot') return true;

    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return false;
    }

    const isInitiatingAdmin = tab === 'admin' && !isAdminInitialized;
    if (tab === 'register' || isInitiatingAdmin) {
      if (!name.trim()) {
        setErrorMsg('Please enter a full name.');
        return false;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      if (tab === 'login') {
        await loginCustomer(email, password);
        success('Welcome Back!', 'Successfully logged in to your ShopFlow account.');
      } else if (tab === 'admin') {
        if (!isAdminInitialized) {
          await initializeFixedAdmin(name, email, password);
          success(
            'Admin Account Established!',
            'Administrator credentials have been successfully saved.'
          );
        } else {
          await loginAdmin(email, password);
          success('Admin Verified', 'Authenticated with administrative privileges.');
        }
      } else if (tab === 'register') {
        await registerCustomer(name, email, password);
        success('Account Created', 'Welcome to ShopFlow! Your customer account is ready.');
      } else if (tab === 'forgot') {
        await resetPassword(email);
        success('Password Reset Sent', 'Check your email for the password reset link.');
        handleTabChange('login');
        return;
      }

      onClose();
      resetForm();
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      const msg = getReadableErrorMessage(err) || 'Authentication failed. Please check credentials.';
      setErrorMsg(msg);
      toastError('Authentication Error', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isInitiatingAdmin = tab === 'admin' && !isAdminInitialized;

  const titles: Record<AuthTab, string> = {
    login: 'Customer Sign In',
    register: 'Create Customer Account',
    admin: isInitiatingAdmin ? 'Initiate Administrator Account' : 'Administrator Sign In',
    forgot: 'Reset Password',
  };

  const subtitles: Record<AuthTab, string> = {
    login: 'Access your order history, saved addresses, and active orders.',
    register: 'Join ShopFlow to track orders and checkout effortlessly.',
    admin: isInitiatingAdmin
      ? 'Provide your email and password to set up the store administrator.'
      : 'Sign in to the administrative console with your credentials.',
    forgot: 'Enter your email to receive a password recovery link.',
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={titles[tab]}
      subtitle={subtitles[tab]}
      maxWidth="md"
    >
      <div className="flex border-b border-slate-800 mb-6 pb-2 gap-4">
        <button
          type="button"
          onClick={() => handleTabChange('login')}
          className={`pb-2 text-sm font-semibold transition-all relative ${
            tab === 'login' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Customer Login
          {tab === 'login' && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-500 rounded-full" />
          )}
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('register')}
          className={`pb-2 text-sm font-semibold transition-all relative ${
            tab === 'register' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Register
          {tab === 'register' && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-500 rounded-full" />
          )}
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('admin')}
          className={`pb-2 text-sm font-semibold transition-all relative ml-auto flex items-center gap-1.5 ${
            tab === 'admin' ? 'text-amber-400' : 'text-slate-500 hover:text-amber-300'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Admin
          {tab === 'admin' && (
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-amber-400 rounded-full" />
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {(tab === 'register' || isInitiatingAdmin) && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isInitiatingAdmin ? 'Lead Administrator' : 'Alex Morgan'}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            {isInitiatingAdmin ? 'Desired Admin Email Address' : 'Email Address'}
          </label>
          <div className="relative">
            <Mail className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>
        </div>

        {tab !== 'forgot' && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Password
              </label>
              {tab === 'login' && (
                <button
                  type="button"
                  onClick={() => handleTabChange('forgot')}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>
        )}

        {(tab === 'register' || isInitiatingAdmin) && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <KeyRound className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white transition-all shadow-lg mt-6 ${
            tab === 'admin'
              ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/20'
              : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/20'
          } ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.01] active:scale-[0.99]'}`}
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              {tab === 'login' && 'Sign In to Storefront'}
              {tab === 'register' && 'Create Customer Account'}
              {tab === 'admin' &&
                (isInitiatingAdmin
                  ? 'Save Administrator Account'
                  : 'Sign In as Administrator')}
              {tab === 'forgot' && 'Send Recovery Email'}
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        {tab === 'forgot' && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => handleTabChange('login')}
              className="text-xs text-slate-400 hover:text-white"
            >
              Back to customer sign in
            </button>
          </div>
        )}
      </form>
    </Modal>
  );
};
