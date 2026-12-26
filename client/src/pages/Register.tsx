import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config/api';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthError } from '../redux/slices/authSlice';
import type { AppDispatch, RootState } from '../redux/store';
import { getPostAuthRedirect } from '../lib/authRedirect';
import { PageTransition } from '../components/layout/PageTransition';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Separator } from '../components/ui/separator';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Tag,
  User,
} from 'lucide-react';
import type { IRegister } from '../types/user.types';

function getPasswordStrength(value: string) {
  if (!value) return { score: 0, label: '', barColor: 'bg-muted', textColor: 'text-muted-foreground' };

  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[a-zA-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^a-zA-Z0-9]/.test(value)) score += 1;

  const levels: Record<number, { label: string; barColor: string; textColor: string }> = {
    1: { label: 'Weak', barColor: 'bg-red-500', textColor: 'text-red-600 dark:text-red-400' },
    2: { label: 'Fair', barColor: 'bg-amber-500', textColor: 'text-amber-600 dark:text-amber-400' },
    3: { label: 'Good', barColor: 'bg-blue-500', textColor: 'text-blue-600 dark:text-blue-400' },
    4: { label: 'Strong', barColor: 'bg-emerald-500', textColor: 'text-emerald-600 dark:text-emerald-400' },
  };

  return { score, ...levels[score] };
}

export function Register() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isLoading, error, isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordStrength = getPasswordStrength(password);
  const hasConfirmInput = confirmPassword.length > 0;
  const passwordsMatch = hasConfirmInput && password === confirmPassword;

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getPostAuthRedirect(user), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }
    dispatch(clearAuthError());
    const registration: IRegister = {
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      confirmPassword,
    };
    const result = await dispatch(registerUser(registration));
    if (registerUser.fulfilled.match(result)) {
      navigate(getPostAuthRedirect(result.payload.user));
    }
  };

  return (
    <PageTransition>
      <div className="relative min-h-[calc(100vh-4rem)] w-full flex flex-col justify-center overflow-hidden px-4 py-10 sm:px-6 sm:py-14">
        {/* Ambient background layers */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(#2563eb_0.75px,transparent_0.75px)] [background-size:24px_24px] opacity-[0.04] dark:opacity-[0.08]" />
          <div className="absolute -top-32 left-1/4 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-blue-600/10 blur-3xl dark:bg-blue-600/15" />
          <div className="absolute -bottom-32 right-1/4 h-[26rem] w-[26rem] translate-x-1/2 rounded-full bg-blue-400/10 blur-3xl dark:bg-blue-500/10" />
        </div>

        <div className="w-full max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-border/70 bg-card shadow-2xl shadow-blue-950/5 dark:shadow-black/40 overflow-hidden">
            {/* Desktop brand showcase panel */}
            <aside className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-10 xl:p-12 bg-blue-600 bg-gradient-to-br from-blue-600 via-blue-600 to-blue-700 text-white overflow-hidden">
              {/* Decorative geometric rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full border border-white/15 bg-white/5"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full border border-white/10 bg-blue-400/15 blur-sm"
              />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-white/15 backdrop-blur-sm ring-1 ring-white/25 flex items-center justify-center shadow-sm">
                    <span className="text-white font-bold text-lg leading-none">
                      N
                    </span>
                  </div>
                  <span className="font-bold text-2xl tracking-tight">
                    Sheger Gebeya
                  </span>
                </div>
              </div>

              <div className="relative z-10 my-10 space-y-8">
                <div className="space-y-3">
                  <h2 className="text-3xl font-bold tracking-tight leading-tight">
                    A smarter way to shop starts here.
                  </h2>
                  <p className="text-sm leading-relaxed text-blue-100/90 max-w-xs">
                    Join thousands of shoppers for a premium experience.
                  </p>
                </div>

                <ul className="space-y-4">
                  <li className="flex items-start gap-3.5">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                      <Sparkles className="h-4 w-4 text-blue-100" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Early access to drops</p>
                      <p className="text-xs text-blue-100/80 mt-0.5 leading-relaxed">
                        Be the first to explore new arrivals and curated collections.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3.5">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                      <Tag className="h-4 w-4 text-blue-100" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Exclusive member offers</p>
                      <p className="text-xs text-blue-100/80 mt-0.5 leading-relaxed">
                        Unlock subscriber discounts and fashion inspiration.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3.5">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                      <ShieldCheck className="h-4 w-4 text-blue-100" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Protected account</p>
                      <p className="text-xs text-blue-100/80 mt-0.5 leading-relaxed">
                        Your data is protected by industry-standard encryption.
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-sm ring-1 ring-white/20 px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-blue-50">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  SECURE CONNECTION
                </div>
              </div>
            </aside>

            {/* Registration form panel */}
            <div className="lg:col-span-7 p-6 sm:p-10 xl:p-12 flex flex-col justify-center">
              <form
                onSubmit={handleRegister}
                className="w-full max-w-md mx-auto"
              >
                {/* Mobile / tablet brand header */}
                <div className="flex flex-col items-center lg:items-start text-center lg:text-left mb-7">
                  <div className="flex lg:hidden items-center gap-2.5 mb-5">
                    <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm shadow-blue-600/30">
                      <span className="text-white font-bold text-base leading-none">
                        N
                      </span>
                    </div>
                    <span className="font-bold text-xl tracking-tight text-blue-600 dark:text-blue-400">
                      Sheger Gebeya
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                    Create an account
                  </h1>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Join thousands of shoppers for a premium experience.
                  </p>
                </div>

                {/* Error feedback banners */}
                {error && (
                  <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/90 dark:bg-red-950/40 px-3.5 py-3 text-sm text-red-700 dark:text-red-300">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}
                {formError && (
                  <div
                    className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/90 dark:bg-red-950/40 px-3.5 py-3 text-sm text-red-700 dark:text-red-300"
                    role="alert"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Social auth buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-11 rounded-xl border-border/80 bg-background/60 hover:bg-muted/70 text-sm font-medium transition-all duration-200 active:scale-[0.99] shadow-sm"
                    onClick={() => {
                      window.location.href = `${API_BASE_URL}/auth/google`;
                    }}
                  >
                    <svg
                      className="mr-2 h-4 w-4 shrink-0"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
                    </svg>
                    Google
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-11 rounded-xl border-border/80 bg-background/60 hover:bg-muted/70 text-sm font-medium transition-all duration-200 active:scale-[0.99] shadow-sm"
                    onClick={() => {
                      window.location.href = `${API_BASE_URL}/auth/google`;
                    }}
                  >
                    <svg
                      className="mr-2 h-4 w-4 shrink-0"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V15.33H7.898v-3.33h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562v1.876h2.773l-.443 3.33h-2.33v6.549C18.343 21.128 22 16.991 22 12c0-5.523-4.477-10-10-10z" />
                    </svg>
                    Apple
                  </Button>
                </div>

                {/* Divider */}
                <div className="flex items-center gap-3 mb-6">
                  <Separator className="flex-1" />
                  <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                    Or continue with email
                  </span>
                  <Separator className="flex-1" />
                </div>

                {/* Form inputs */}
                <div className="space-y-4 mb-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="fullName"
                      className="text-sm font-medium text-foreground block text-left"
                    >
                      Full Name
                    </label>
                    <div className="relative group">
                      <User
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400"
                      />
                      <Input
                        id="fullName"
                        name="fullName"
                        autoComplete="name"
                        className="h-11 pl-10 rounded-xl border-border/80 bg-background/50 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-blue-600/20 focus-visible:border-blue-600"
                        placeholder="Alex Johnson"
                        required
                        minLength={5}
                        maxLength={50}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="email"
                      className="text-sm font-medium text-foreground block text-left"
                    >
                      Email Address
                    </label>
                    <div className="relative group">
                      <Mail
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400"
                      />
                      <Input
                        id="email"
                        name="email"
                        autoComplete="email"
                        type="email"
                        className="h-11 pl-10 rounded-xl border-border/80 bg-background/50 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-blue-600/20 focus-visible:border-blue-600"
                        placeholder="alex@example.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="password"
                        className="text-sm font-medium text-foreground block text-left"
                      >
                        Password
                      </label>
                      {password && (
                        <span className={`text-[11px] font-medium transition-colors ${passwordStrength.textColor}`}>
                          {passwordStrength.label}
                        </span>
                      )}
                    </div>
                    <div className="relative group">
                      <Lock
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400"
                      />
                      <Input
                        id="password"
                        name="password"
                        autoComplete="new-password"
                        type={showPassword ? 'text' : 'password'}
                        className="h-11 pl-10 pr-10 rounded-xl border-border/80 bg-background/50 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-blue-600/20 focus-visible:border-blue-600"
                        placeholder="••••••••"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {/* Visual password strength indicator */}
                    {password && (
                      <div
                        className="grid grid-cols-4 gap-1.5 pt-1"
                        aria-hidden="true"
                      >
                        {[1, 2, 3, 4].map((step) => (
                          <div
                            key={step}
                            className={`h-1 rounded-full transition-all duration-300 ${
                              passwordStrength.score >= step
                                ? passwordStrength.barColor
                                : 'bg-muted'
                            }`}
                          />
                        ))}
                      </div>
                    )}

                    <p className="text-[11px] text-muted-foreground leading-relaxed pt-0.5">
                      Must be at least 8 characters with a mix of letters, numbers, and symbols.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="confirmPassword"
                      className="text-sm font-medium text-foreground block text-left"
                    >
                      Confirm Password
                    </label>
                    <div className="relative group">
                      <Lock
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400"
                      />
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        autoComplete="new-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        aria-invalid={hasConfirmInput && !passwordsMatch}
                        className={`h-11 pl-10 pr-10 rounded-xl bg-background/50 transition-all duration-200 focus-visible:ring-2 ${
                          hasConfirmInput && !passwordsMatch
                            ? 'border-red-400 dark:border-red-500/80 focus-visible:ring-red-500/20 focus-visible:border-red-500'
                            : passwordsMatch
                              ? 'border-emerald-400 dark:border-emerald-500/70 focus-visible:ring-emerald-500/20 focus-visible:border-emerald-500'
                              : 'border-border/80 focus-visible:ring-blue-600/20 focus-visible:border-blue-600'
                        }`}
                        placeholder="Re-enter your password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {hasConfirmInput && (
                      <p
                        className={`flex items-center gap-1.5 text-[11px] font-medium pt-0.5 transition-colors ${
                          passwordsMatch
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {passwordsMatch ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            Passwords match
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            Passwords do not match yet
                          </>
                        )}
                      </p>
                    )}
                  </div>
                </div>

                {/* Newsletter opt-in card */}
                <label
                  htmlFor="newsletter"
                  className="flex items-start gap-3 mb-6 cursor-pointer rounded-xl border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/60 dark:bg-blue-950/30 hover:bg-blue-50 dark:hover:bg-blue-950/50 p-3.5 text-left transition-colors duration-200"
                >
                  <input
                    type="checkbox"
                    id="newsletter"
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-blue-300 dark:border-blue-700 accent-blue-600 cursor-pointer"
                    defaultChecked
                  />
                  <span className="leading-snug">
                    <span className="block text-sm font-medium text-blue-950 dark:text-blue-100">
                      Subscribe to our newsletter
                    </span>
                    <span className="block text-xs text-blue-700/90 dark:text-blue-300/90 mt-0.5">
                      Get early access to drops, exclusive discounts, and fashion inspiration.
                    </span>
                  </span>
                </label>

                {/* Primary submit button */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="group w-full h-11 sm:h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base font-semibold shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all duration-200 active:scale-[0.99] disabled:opacity-70"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </>
                  )}
                </Button>

                {/* Sign in prompt */}
                <div className="mt-6 pt-6 border-t border-border/70 text-center text-sm">
                  <span className="text-muted-foreground">
                    Already have an account?{' '}
                  </span>
                  <Link
                    to="/login"
                    className="font-semibold text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 transition-colors"
                  >
                    Sign In
                  </Link>
                </div>

                {/* Security footnote */}
                <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground text-center">
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>Your data is protected by industry-standard encryption.</span>
                </div>
              </form>
            </div>
          </div>

          {/* Page footer */}
          <div className="mt-6 px-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground text-center sm:text-left">
            <p className="leading-relaxed">
              By creating an account, you agree to Nexa{' '}
              <a
                href="#"
                className="font-medium underline underline-offset-2 hover:text-foreground transition-colors"
              >
                Terms of Service
              </a>{' '}
              and{' '}
              <a
                href="#"
                className="font-medium underline underline-offset-2 hover:text-foreground transition-colors"
              >
                Privacy Policy
              </a>
              .
            </p>
            <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border/70 bg-card/80 backdrop-blur-sm px-3 py-1.5 text-[11px] font-medium tracking-wide shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              SECURE CONNECTION
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
