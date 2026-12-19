import { useEffect, useRef, useState } from 'react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { BrandLogo } from './BrandLogo';

interface LoginScreenProps {
  pendingUser: User | null;
  otpCode: string;
  onRegenerateOtp: () => void;
  onOtpVerified: () => void;
  onCancelPending: () => void;
}

export function LoginScreen({
  pendingUser,
  otpCode,
  onRegenerateOtp,
  onOtpVerified,
  onCancelPending,
}: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!pendingUser) return;
    setDigits(['', '', '', '', '', '']);
    setResendTimer(30);
    setError('');
    setTimeout(() => inputRefs.current[0]?.focus(), 80);
  }, [pendingUser, otpCode]);

  useEffect(() => {
    if (!pendingUser || resendTimer <= 0) return;
    const t = window.setTimeout(() => setResendTimer((r) => r - 1), 1000);
    return () => window.clearTimeout(t);
  }, [pendingUser, resendTimer]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter both your admin email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setError(
          'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method). Use Continue with Google below or enable it first.'
        );
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setError('Invalid admin email or password. Please verify your credentials.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a moment before trying again.');
      } else {
        setError('Unable to sign in right now. Try Continue with Google or check your connection.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code !== 'auth/popup-closed-by-user') {
        setError('Google sign-in could not complete. Please allow popups and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDigitChange = (index: number, value: string) => {
    const num = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = num;
    setDigits(next);
    setError('');
    if (num && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      e.preventDefault();
      setDigits(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = digits.join('');
    if (entered.length !== 6) {
      setError('Enter the full 6-digit verification code.');
      return;
    }
    if (entered !== otpCode) {
      setError('Verification code does not match. Please check and try again.');
      return;
    }
    onOtpVerified();
  };

  const handleSwitchAccount = async () => {
    await signOut(auth);
    onCancelPending();
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <aside className="lg:w-[46%] xl:w-[44%] bg-[#0A3D2A] text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <div
          className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#A8E063]/10 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-20 -left-16 w-48 h-48 rounded-full bg-[#115239]/60 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <BrandLogo darkSurface />
        </div>

        <div className="relative z-10 my-12 lg:my-0 max-w-md">
          <p className="text-xs font-semibold tracking-wider text-[#A8E063] mb-3">
            Separate Admin Portal
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-white [text-wrap:balance]">
            Manage WalkSuraksha growth, rewards, and protection leads.
          </h1>
          <p className="text-sm text-white/75 mt-4 leading-relaxed">
            Built exclusively for verified operators with role-based permissions, isolated mobile
            contact privacy, and a tamper-resistant activity log.
          </p>

          <div className="mt-8 space-y-3.5 text-sm text-white/85">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#115239] flex items-center justify-center shrink-0 text-[#A8E063]">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-white">Two-Step OTP Gate</div>
                <div className="text-xs text-white/65">
                  Every admin session requires credential sign-in plus a 6-digit OTP check.
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#115239] flex items-center justify-center shrink-0 text-[#A8E063]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-white">Role-Locked Controls</div>
                <div className="text-xs text-white/65">
                  Only Super Admin reads user phone numbers; only Admins edit reward rules or block
                  accounts.
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#115239] flex items-center justify-center shrink-0 text-[#A8E063]">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-white">Instant App Content Sync</div>
                <div className="text-xs text-white/65">
                  Toggle features ON/OFF directly from Firestore and track changes in real time.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-white/55">
          v2.4.1 • Secure Admin · WalkSuraksha RevInsure Suite
        </div>
      </aside>

      {/* Right Auth Form Panel */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-[440px] bg-white border border-[#E4EBE6] rounded-2xl p-8">
          {!pendingUser ? (
            <>
              <div className="mb-7">
                <h2 className="font-display text-2xl font-bold text-[#111E17]">Admin Sign In</h2>
                <p className="text-sm text-[#5A6B62] mt-1">
                  Enter your operator credentials to continue to OTP verification.
                </p>
              </div>

              <form onSubmit={handleEmailSignIn} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-[#111E17] mb-1.5"
                  >
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#5A6B62] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@walksuraksha.in"
                      className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] text-[#111E17] placeholder:text-[#8A9991] focus:bg-white focus:border-[#0A3D2A] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-[#111E17] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#5A6B62] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] text-[#111E17] placeholder:text-[#8A9991] focus:bg-white focus:border-[#0A3D2A] focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A6B62] hover:text-[#0A3D2A] p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 leading-relaxed"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <span>{submitting ? 'Verifying...' : 'Sign In & Send OTP'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="my-5 flex items-center gap-3 text-xs text-[#8A9991]">
                <div className="h-px bg-[#E4EBE6] flex-1" />
                <span>or continue with</span>
                <div className="h-px bg-[#E4EBE6] flex-1" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl border border-[#DCE5DE] bg-white hover:bg-[#F6F8F6] text-[#111E17] font-medium text-sm flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.5 12.27c0-.85-.07-1.68-.21-2.47H12v4.68h6.45a5.51 5.51 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.57-5.15 3.57-8.84z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11A12 12 0 0 0 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.13-1.56.37-2.28V6.61H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l4-3.11z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4 3.11C6.22 6.87 8.87 4.76 12 4.76z"
                  />
                </svg>
                <span>Continue with Google SSO</span>
              </button>

              <p className="text-[11px] text-[#7A8A81] mt-5 text-center leading-relaxed">
                Authorized admin accounts only. Protected by Firebase Authentication and 2FA OTP
                verification.
              </p>
            </>
          ) : (
            <>
              <div className="mb-6">
                <div className="w-11 h-11 rounded-xl bg-[#EBF5E0] text-[#0A3D2A] flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#111E17]">
                  Verify Security OTP
                </h2>
                <p className="text-sm text-[#5A6B62] mt-1">
                  Enter the 6-digit one-time code for{' '}
                  <span className="font-medium text-[#111E17]">{pendingUser.email}</span>
                </p>
              </div>

              {/* Transparent preview delivery notice */}
              <div className="mb-5 rounded-xl bg-[#F2F7F3] border border-[#DCE5DE] px-4 py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-medium text-[#5A6B62]">
                    Preview OTP Code (SMS/Email simulated)
                  </div>
                  <div className="font-mono font-bold text-lg tracking-[0.22em] text-[#0A3D2A] tabular-nums">
                    {otpCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDigits(otpCode.split(''))}
                  className="text-xs font-semibold text-[#0A3D2A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Auto-fill
                </button>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div className="flex items-center justify-between gap-2" onPaste={handlePaste}>
                  {digits.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        inputRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      aria-label={`OTP digit ${i + 1}`}
                      className="w-12 h-13 text-center text-lg font-mono font-semibold rounded-xl border border-[#DCE5DE] bg-[#FAFBF9] text-[#0A3D2A] focus:bg-white focus:border-[#0A3D2A] focus:outline-none tabular-nums"
                    />
                  ))}
                </div>

                {error && (
                  <div
                    role="alert"
                    className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#A8E063] hover:bg-[#97D252] text-[#0A3D2A] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Verify & Open Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-5 flex items-center justify-between text-xs text-[#5A6B62]">
                <button
                  type="button"
                  disabled={resendTimer > 0}
                  onClick={() => {
                    onRegenerateOtp();
                    setResendTimer(30);
                  }}
                  className="inline-flex items-center gap-1.5 font-medium hover:text-[#0A3D2A] disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  className="font-medium hover:text-[#0A3D2A] cursor-pointer"
                >
                  Switch account
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
