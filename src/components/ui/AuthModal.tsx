import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Sparkles, Lock, Mail, User, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useModalScrollLock } from '../../hooks/useLenis';

export function AuthModal() {
  const {
    isAuthModalOpen,
    authTab,
    authReason,
    setAuthTab,
    closeAuthModal,
    login,
    register,
    loginDemo,
  } = useAuth();
  const { t } = useLanguage();
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalScrollLock(isAuthModalOpen, dialogRef);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthModalOpen) {
      setError('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (authTab === 'login') {
      const res = login(email, password);
      if (!res.ok) setError(res.error ?? 'Đăng nhập thất bại.');
    } else {
      const res = register(name, email, password);
      if (!res.ok) setError(res.error ?? 'Đăng ký thất bại.');
    }
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeAuthModal}
          className="fixed inset-0 z-[110] flex items-center justify-center overscroll-contain bg-[#111111]/55 p-4 backdrop-blur-sm"
        >
          <motion.div
            data-lenis-prevent
            data-modal-scroll
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto overscroll-contain rounded-3xl border border-[#111111]/12 bg-white p-6 text-[#111111] shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label={t('Đóng cửa sổ tài khoản', 'Close account dialog')}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#111111]/12 text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
            >
              <X size={16} />
            </button>

            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#9E1B24]">
              SKYBOX · VIP CLUB
            </p>
            <h2 id="auth-modal-title" className="mt-1 font-display text-2xl font-bold text-[#111111]">
              {authTab === 'login'
                ? t('Đăng nhập tài khoản', 'Sign in to Skybox')
                : t('Đăng ký thành viên mới', 'Create an account')}
            </h2>

            {authReason && (
              <p className="mt-2.5 rounded-2xl border border-[#9E1B24]/25 bg-[#F4F4F5] px-3.5 py-2.5 text-xs font-medium text-[#111111]">
                {authReason}
              </p>
            )}

            {/* Animated Pill Tab Switcher */}
            <div className="mt-5 grid grid-cols-2 rounded-full bg-[#F4F4F5] p-1">
              {(
                [
                  { id: 'login', label: t('Đăng nhập', 'Sign In') },
                  { id: 'register', label: t('Đăng ký', 'Register') },
                ] as const
              ).map((item) => {
                const active = authTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setAuthTab(item.id);
                      setError('');
                    }}
                    className="relative rounded-full py-2 text-xs font-semibold transition-colors"
                  >
                    {active && (
                      <motion.span
                        layoutId="authModalTabPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#111111] shadow-xs"
                      />
                    )}
                    <span className={`relative z-10 ${active ? 'text-white' : 'text-[#52525B]'}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {authTab === 'register' && (
                <div>
                  <label htmlFor="auth-fullname" className="mb-1 block text-xs font-medium text-[#111111]">
                    {t('Họ và tên', 'Full name')}
                  </label>
                  <div className="relative">
                    <User size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]" />
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('Nguyễn Minh Anh', 'Alex Nguyen')}
                      className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-white pl-10 pr-3.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="mb-1 block text-xs font-medium text-[#111111]">
                  {t('Email', 'Email address')}
                </label>
                <div className="relative">
                  <Mail size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="minhanh@skybox.vn"
                    className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-white pl-10 pr-3.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="mb-1 block text-xs font-medium text-[#111111]">
                  {t('Mật khẩu', 'Password')}
                </label>
                <div className="relative">
                  <Lock size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]" />
                  <input
                    id="auth-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('Tối thiểu 6 ký tự', 'At least 6 characters')}
                    className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-white pl-10 pr-3.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#9E1B24]/30 bg-[#FFF5F6] px-3.5 py-2 text-xs font-medium text-[#9E1B24]"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-all hover:bg-[#9E1B24] active:scale-[0.98]"
              >
                <span>
                  {authTab === 'login' ? t('Đăng nhập', 'Sign in') : t('Tạo tài khoản', 'Create account')}
                </span>
                <ArrowRight size={14} />
              </button>
            </form>

            <div className="mt-4 border-t border-[#111111]/10 pt-4">
              <button
                type="button"
                onClick={loginDemo}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-[#111111]/18 bg-[#F4F4F5] px-4 py-2 text-xs font-semibold text-[#111111] transition-all hover:border-[#111111] hover:bg-white active:scale-[0.98]"
              >
                <Sparkles size={14} className="text-[#9E1B24]" />
                <span>
                  {t('Đăng nhập nhanh (Minh Anh · VIP Demo)', 'Instant Demo Sign-in (VIP)')}
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
