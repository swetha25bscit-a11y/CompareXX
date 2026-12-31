import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sun,
  Moon,
  KeyRound,
  Activity,
  Award,
  Sparkles,
  User,
  Briefcase,
  Check,
  X,
} from 'lucide-react';
import { SaforaLogo } from '../components/layout/Sidebar';
import { Modal } from '../components/ui/Badges';
import {
  AuthSession,
  DEMO_EMAIL,
  DEMO_PASS,
  DEMO_USER_EMAIL,
  DEMO_USER_PASS,
  UserRole,
  authenticateUser,
  ensureDemoUser,
  evaluatePasswordStrength,
  getRemainingLockoutSeconds,
  registerUser,
} from '../utils/auth';

export type AuthUser = AuthSession;

interface LoginViewProps {
  onLogin: (session: AuthSession) => void;
  darkMode: boolean;
  onToggleDark: () => void;
}

const ROLES: UserRole[] = [
  'EHS Manager',
  'Safety Officer',
  'Site Supervisor',
  'Compliance Auditor',
  'Field Worker',
];

export const LoginView: React.FC<LoginViewProps> = ({
  onLogin,
  darkMode,
  onToggleDark,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Shared fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('EHS Manager');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Status
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(0);

  // Forgot password modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const strength = evaluatePasswordStrength(password);

  useEffect(() => {
    void ensureDemoUser();
    setLockoutSeconds(getRemainingLockoutSeconds());
  }, []);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      const next = getRemainingLockoutSeconds();
      setLockoutSeconds(next);
      if (next <= 0) setError(null);
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError(null);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
  };

  const fillDemo = (kind: 'admin' | 'user' = 'admin') => {
    setMode('login');
    if (kind === 'admin') {
      setEmail(DEMO_EMAIL);
      setPassword(DEMO_PASS);
    } else {
      setEmail(DEMO_USER_EMAIL);
      setPassword(DEMO_USER_PASS);
    }
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'login') {
      if (lockoutSeconds > 0) {
        setError(`Too many failed attempts. Try again in ${lockoutSeconds}s.`);
        return;
      }
      setLoading(true);
      const res = await authenticateUser({ email, password, remember });
      setLoading(false);
      if (!res.ok) {
        setError(res.error);
        if (res.lockedSeconds) setLockoutSeconds(res.lockedSeconds);
        return;
      }
      onLogin(res.session);
      return;
    }

    // Registration flow
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Safora security & usage policy to create an account.');
      return;
    }

    setLoading(true);
    const res = await registerUser({
      name: fullName,
      email,
      password,
      role,
      remember,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onLogin(res.session);
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
  };

  const strengthColor = [
    'bg-rose-500',
    'bg-rose-500',
    'bg-amber-500',
    'bg-emerald-500',
    'bg-brand-500',
  ][strength.score];

  return (
    <div className="relative flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Left Enterprise Brand Panel */}
      <div className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:flex xl:w-[48%] xl:p-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-[420px] w-[420px] rounded-full bg-teal-500/20 blur-3xl" />

        {/* Top brand */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 via-brand-600 to-teal-800 shadow-glow">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight">Safora</span>
              <span className="rounded bg-brand-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-300">
                EHS Cloud
              </span>
            </div>
            <p className="text-xs text-slate-400">Enterprise Safety Management System</p>
          </div>
        </div>

        {/* Center copy + live telemetry card */}
        <div className="relative z-10 my-auto max-w-lg py-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            PBKDF2-SHA256 Salted Authentication
          </div>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight xl:text-[42px]">
            Protect every team.{' '}
            <span className="bg-gradient-to-r from-brand-300 to-teal-200 bg-clip-text text-transparent">
              Predict every risk.
            </span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Unified command center for incident reporting, digital inspections, permit-to-work
            approvals, 5×5 hazard registers, and CAPA closure across every industrial site.
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Live Network Safety Pulse
              </span>
              <span className="text-[11px] font-medium text-brand-300">4 Active Sites</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3">
                <Activity className="h-4 w-4 text-brand-400" />
                <p className="mt-2 text-xl font-extrabold tabular-nums">0.42</p>
                <p className="text-[11px] text-slate-400">TRIR Rate</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <p className="mt-2 text-xl font-extrabold tabular-nums">96.0%</p>
                <p className="text-[11px] text-slate-400">Compliance</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3">
                <Award className="h-4 w-4 text-amber-400" />
                <p className="mt-2 text-xl font-extrabold tabular-nums">342</p>
                <p className="text-[11px] text-slate-400">Days LTI-Free</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer trust indicators */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-brand-400" /> Salted Hashes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-brand-400" /> Session Tokens
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-brand-400" /> Brute-Force Lock
            </span>
          </div>
          <span>© 2026 Safora Safety</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="relative flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <button
          onClick={onToggleDark}
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Toggle theme"
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="w-full max-w-[450px]">
          <div className="mb-7 flex justify-center lg:hidden">
            <SaforaLogo />
          </div>

          <div className="safora-card p-6 sm:p-8">
            {/* Mode Switcher */}
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-5">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {mode === 'login'
                  ? 'Sign in with your verified credentials to access Safora.'
                  : 'Register for secure access to the Safora EHS platform.'}
              </p>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'register' && (
                <>
                  <div>
                    <label htmlFor="reg-name" className="safora-label">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="reg-name"
                        type="text"
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="e.g., Marcus Thorne"
                        className="safora-input pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-role" className="safora-label">
                      Safety Role
                    </label>
                    <div className="relative">
                      <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        id="reg-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                        className="safora-input pl-10"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="auth-email" className="safora-label">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="name@company.com"
                    className="safora-input pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                  >
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setResetEmail(email);
                        setResetSent(false);
                        setForgotOpen(true);
                      }}
                      className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={mode === 'login' ? 'Enter your password' : 'Create a strong password'}
                    className="safora-input pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {/* Live Password Strength Meter on Registration */}
                {mode === 'register' && password.length > 0 && (
                  <div className="mt-2.5 space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-slate-500 dark:text-slate-400">Password strength</span>
                      <span className="text-slate-800 dark:text-slate-200">{strength.label}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-full transition ${
                            strength.score >= step
                              ? strengthColor
                              : 'bg-slate-200 dark:bg-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-1 pt-0.5 text-[11px]">
                      {[
                        { ok: strength.checks.length, label: '8+ characters' },
                        { ok: strength.checks.upper && strength.checks.lower, label: 'Upper & lower case' },
                        { ok: strength.checks.number, label: 'At least 1 number' },
                        { ok: strength.checks.special, label: '1 special symbol' },
                      ].map((req) => (
                        <span
                          key={req.label}
                          className={`inline-flex items-center gap-1 ${
                            req.ok
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {req.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                          {req.label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {mode === 'register' && (
                <div>
                  <label htmlFor="reg-confirm" className="safora-label">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="reg-confirm"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Re-enter your password"
                      className="safora-input pl-10"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2.5 pt-0.5">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  Keep me signed in (7-day expiring token)
                </label>

                {mode === 'register' && (
                  <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span>
                      I agree to follow Safora’s safety data security & acceptable use guidelines.
                    </span>
                  </label>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || (mode === 'login' && lockoutSeconds > 0)}
                className="safora-btn-primary mt-2 w-full py-3 text-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {mode === 'login' ? 'Verifying credentials...' : 'Securing account...'}
                  </>
                ) : mode === 'login' && lockoutSeconds > 0 ? (
                  <>Locked — wait {lockoutSeconds}s</>
                ) : (
                  <>
                    {mode === 'login' ? 'Sign in to Safora' : 'Create Secure Account'}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {mode === 'login' && (
              <div className="mt-5 space-y-2 rounded-xl border border-brand-200/70 bg-brand-50/70 p-3.5 dark:border-brand-500/25 dark:bg-brand-500/10">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-800 dark:text-brand-300">
                  <Sparkles className="h-3.5 w-3.5" /> Seeded Demo Accounts (RBAC)
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => fillDemo('admin')}
                    className="rounded-lg border border-amber-300/80 bg-white px-3 py-2 text-left transition hover:bg-amber-50 dark:border-amber-500/30 dark:bg-slate-900 dark:hover:bg-amber-950/20"
                  >
                    <span className="inline-block rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-700 dark:text-amber-300">
                      Admin
                    </span>
                    <p className="mt-1 truncate font-mono text-[10px] text-slate-600 dark:text-slate-300">
                      {DEMO_EMAIL}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('user')}
                    className="rounded-lg border border-sky-300/80 bg-white px-3 py-2 text-left transition hover:bg-sky-50 dark:border-sky-500/30 dark:bg-slate-900 dark:hover:bg-sky-950/20"
                  >
                    <span className="inline-block rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-sky-700 dark:text-sky-300">
                      User
                    </span>
                    <p className="mt-1 truncate font-mono text-[10px] text-slate-600 dark:text-slate-300">
                      {DEMO_USER_EMAIL}
                    </p>
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
            Passwords are salted and hashed with PBKDF2-SHA256 (100,000 iterations).
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset your password"
        subtitle="Enter your work email and we will send a secure recovery link."
        maxWidth="max-w-md"
      >
        {resetSent ? (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Recovery link sent
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                If an account exists for <span className="font-semibold">{resetEmail}</span>, check
                your inbox for instructions.
              </p>
            </div>
            <button onClick={() => setForgotOpen(false)} className="safora-btn-primary w-full">
              Back to Sign in
            </button>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="safora-label">Work Email</label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  required
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="safora-input pl-10"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="safora-btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="safora-btn-primary">
                Send Reset Link
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
