import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Loader2,
  MailCheck,
} from 'lucide-react';
import { supabase } from '../utils/supabase';

export function mapSupabaseAuthError(error) {
  const raw = String(error?.message || '').trim();
  const lower = raw.toLowerCase();

  if (!raw) {
    return 'حدث خطأ غير متوقع أثناء الاتصال بخدمة الحسابات. يرجى المحاولة مرة أخرى.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  }
  if (lower.includes('email not confirmed')) {
    return 'لم يتم تأكيد البريد الإلكتروني بعد. يرجى فتح بريدك الإلكتروني والضغط على رابط التأكيد قبل تسجيل الدخول.';
  }
  if (lower.includes('user already registered')) {
    return 'هذا البريد الإلكتروني مسجل مسبقاً. يمكنك تسجيل الدخول أو استعادة كلمة المرور.';
  }
  if (lower.includes('password should be at least')) {
    return 'يجب أن تتكون كلمة المرور من 6 أحرف أو أرقام على الأقل.';
  }
  if (lower.includes('new password should be different')) {
    return 'يجب أن تختلف كلمة المرور الجديدة عن كلمة المرور السابقة.';
  }
  if (
    lower.includes('rate limit') ||
    lower.includes('only request this after') ||
    lower.includes('too many requests')
  ) {
    return 'تم إرسال عدة طلبات متتالية. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.';
  }
  if (
    lower.includes('invalid email') ||
    lower.includes('unable to validate email address')
  ) {
    return 'صيغة البريد الإلكتروني غير صحيحة.';
  }
  if (
    lower.includes('auth session missing') ||
    lower.includes('expired') ||
    lower.includes('invalid token')
  ) {
    return 'انتهت صلاحية رابط الاستعادة أو لا توجد جلسة نشطة. يرجى طلب رابط إعادة تعيين جديد.';
  }
  if (lower.includes('fetch') || lower.includes('network')) {
    return 'تعذر الاتصال بالخادم. يرجى التحقق من اتصالك بالإنترنت والمحاولة مجدداً.';
  }

  return `تعذر إتمام العملية: ${raw}`;
}

export default function AuthPage({
  mode = 'login', // 'login' | 'signup' | 'forgot' | 'reset'
  initialError = '',
  hasRecoverySession = false,
  onChangeMode,
  onAuthSuccess,
  onBack,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(initialError || '');
  const [successMsg, setSuccessMsg] = useState('');
  const [pendingConfirmationEmail, setPendingConfirmationEmail] = useState('');

  useEffect(() => {
    setErrorMsg(initialError || '');
    setSuccessMsg('');
    setPendingConfirmationEmail('');
    setPassword('');
    setConfirmPassword('');
  }, [mode, initialError]);

  const validateEmailFormat = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMsg('');
    setSuccessMsg('');

    if (!supabase) {
      setErrorMsg('خدمة Supabase Auth غير مهيأة حالياً.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!validateEmailFormat(cleanEmail)) {
      setErrorMsg('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (!password) {
      setErrorMsg('يرجى إدخال كلمة المرور.');
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        setErrorMsg(mapSupabaseAuthError(error));
        return;
      }

      if (!data?.session || !data?.user) {
        setErrorMsg(
          'تعذر إنشاء جلسة الدخول. إذا كان حسابك جديداً فيرجى تأكيد البريد الإلكتروني أولاً.'
        );
        return;
      }

      if (!data.user.email_confirmed_at && !data.user.confirmed_at) {
        await supabase.auth.signOut();
        setErrorMsg(
          'هذا الحساب يتطلب تأكيد البريد الإلكتروني قبل تسجيل الدخول. يرجى فحص بريدك الإلكتروني.'
        );
        return;
      }

      setPassword('');
      onAuthSuccess?.();
    } catch (err) {
      setErrorMsg(mapSupabaseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMsg('');
    setSuccessMsg('');
    setPendingConfirmationEmail('');

    if (!supabase) {
      setErrorMsg('خدمة Supabase Auth غير مهيأة حالياً.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!validateEmailFormat(cleanEmail)) {
      setErrorMsg('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('يجب أن تتكون كلمة المرور من 6 أحرف أو أرقام على الأقل.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('كلمتا المرور غير متطابقتين. يرجى التأكد من تطابق كلمة المرور وتأكيدها.');
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) {
        setErrorMsg(mapSupabaseAuthError(error));
        return;
      }

      // Supabase returns empty identities array when email is already registered (enumeration protection)
      if (Array.isArray(data?.user?.identities) && data.user.identities.length === 0) {
        setErrorMsg(
          'هذا البريد الإلكتروني مسجل مسبقاً. يمكنك تسجيل الدخول أو استخدام خيار نسيت كلمة المرور.'
        );
        return;
      }

      setPassword('');
      setConfirmPassword('');

      const isConfirmed = Boolean(
        data?.session && (data?.user?.email_confirmed_at || data?.user?.confirmed_at)
      );

      if (!isConfirmed) {
        // Ensure no partial unconfirmed session considers the user signed in
        if (data?.session) {
          await supabase.auth.signOut();
        }
        setPendingConfirmationEmail(cleanEmail);
        return;
      }

      onAuthSuccess?.();
    } catch (err) {
      setErrorMsg(mapSupabaseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMsg('');
    setSuccessMsg('');

    if (!supabase) {
      setErrorMsg('خدمة Supabase Auth غير مهيأة حالياً.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!validateEmailFormat(cleanEmail)) {
      setErrorMsg('يرجى إدخال البريد الإلكتروني المسجل لإرسال رابط الاستعادة.');
      return;
    }

    setIsLoading(true);
    try {
      const redirectUrl = `${window.location.origin}/?auth=reset`;
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: redirectUrl,
      });

      if (error) {
        setErrorMsg(mapSupabaseAuthError(error));
        return;
      }

      setSuccessMsg(
        `تم إرسال رابط إعادة تعيين كلمة المرور إلى (${cleanEmail}). يرجى فتح البريد الإلكتروني والضغط على الرابط المرسل لتعيين كلمة مرور جديدة.`
      );
    } catch (err) {
      setErrorMsg(mapSupabaseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMsg('');
    setSuccessMsg('');

    if (!supabase) {
      setErrorMsg('خدمة Supabase Auth غير مهيأة حالياً.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('يجب أن تتكون كلمة المرور الجديدة من 6 أحرف أو أرقام على الأقل.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('كلمتا المرور غير متطابقتين. يرجى التأكد من تطابق كلمة المرور وتأكيدها.');
      return;
    }

    setIsLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session && !hasRecoverySession) {
        setErrorMsg(
          'لا توجد جلسة استعادة نشطة أو انتهت صلاحية الرابط. يرجى طلب رابط إعادة تعيين جديد من صفحة «نسيت كلمة المرور».'
        );
        return;
      }

      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(mapSupabaseAuthError(error));
        return;
      }

      setPassword('');
      setConfirmPassword('');
      if (window.location.search || window.location.hash) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      setSuccessMsg('تم تعيين كلمة المرور الجديدة بنجاح! يمكنك الآن متابعة استخدام حسابك.');
    } catch (err) {
      setErrorMsg(mapSupabaseAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const isLogin = mode === 'login';
  const isSignup = mode === 'signup';
  const isForgot = mode === 'forgot';
  const isReset = mode === 'reset';

  return (
    <div className="animate-fade-in mx-auto max-w-md px-4 py-10 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#E6D5BC] bg-white px-4 py-2 text-sm font-bold text-[#181D24] shadow-sm transition hover:border-[#C8963E] hover:bg-[#F3EADC]"
      >
        <ArrowRight className="h-4 w-4" />
        <span>العودة إلى الرئيسية</span>
      </button>

      <div className="overflow-hidden rounded-3xl border border-[#E6D5BC] bg-white shadow-lg">
        {/* Header */}
        <div className="bg-[#181D24] px-6 py-7 text-center text-white">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C8963E]/20 text-[#E6B865] ring-1 ring-[#C8963E]/40">
            {isLogin && <LogIn className="h-6 w-6" />}
            {isSignup && <UserPlus className="h-6 w-6" />}
            {(isForgot || isReset) && <KeyRound className="h-6 w-6" />}
          </div>
          <h1 className="text-xl font-black text-white sm:text-2xl">
            {isLogin && 'تسجيل الدخول'}
            {isSignup && 'إنشاء حساب جديد'}
            {isForgot && 'نسيت كلمة المرور'}
            {isReset && 'تعيين كلمة مرور جديدة'}
          </h1>
          <p className="mt-1.5 text-xs text-[#C7B8A1]">
            {isLogin && 'سجّل دخولك عبر بريدك الإلكتروني وكلمة المرور'}
            {isSignup && 'أنشئ حسابك الشخصي في منصة هنا بخطوات سريعة'}
            {isForgot && 'أدخل بريدك الإلكتروني لإرسال رابط إعادة تعيين كلمة المرور'}
            {isReset && 'أدخل كلمة المرور الجديدة وقم بتأكيدها لحفظ التغيير'}
          </p>
        </div>

        {/* Mode Switcher Tabs for Login / Signup */}
        {(isLogin || isSignup) && (
          <div className="grid grid-cols-2 gap-1.5 border-b border-[#F3EADC] bg-[#FAF6F0]/80 p-2">
            <button
              type="button"
              onClick={() => onChangeMode('login')}
              className={`rounded-xl py-2 text-xs font-extrabold transition ${
                isLogin
                  ? 'bg-[#181D24] text-[#E6B865] shadow-sm'
                  : 'text-[#4A5562] hover:bg-[#F3EADC]'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('signup')}
              className={`rounded-xl py-2 text-xs font-extrabold transition ${
                isSignup
                  ? 'bg-[#181D24] text-[#E6B865] shadow-sm'
                  : 'text-[#4A5562] hover:bg-[#F3EADC]'
              }`}
            >
              إنشاء حساب
            </button>
          </div>
        )}

        <div className="p-6">
          {/* Email Confirmation Required State */}
          {pendingConfirmationEmail && (
            <div
              role="status"
              className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-right text-xs leading-relaxed text-amber-950"
            >
              <div className="mb-1.5 flex items-center gap-2 font-extrabold text-amber-900">
                <MailCheck className="h-5 w-5 shrink-0 text-amber-700" />
                <span>مطلوب تأكيد البريد الإلكتروني</span>
              </div>
              <p className="font-semibold">
                تم تسجيل بيانات الحساب وإرسال رابط التفعيل إلى{' '}
                <strong dir="ltr" className="font-mono text-[#181D24]">
                  {pendingConfirmationEmail}
                </strong>
                . لن يتم تسجيل دخولك تلقائياً قبل فتح البريد والضغط على رابط التأكيد.
              </p>
              <button
                type="button"
                onClick={() => onChangeMode('login')}
                className="mt-3 rounded-xl bg-[#181D24] px-4 py-2 text-xs font-extrabold text-[#E6B865] transition hover:bg-[#252C35]"
              >
                الانتقال إلى تسجيل الدخول بعد التأكيد
              </button>
            </div>
          )}

          {/* Error Alert */}
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-bold leading-relaxed text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Success Alert */}
          {successMsg && (
            <div
              role="status"
              className="mb-5 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold leading-relaxed text-emerald-800"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
              {isReset && (
                <button
                  type="button"
                  onClick={onAuthSuccess}
                  className="w-full rounded-xl bg-[#181D24] py-2.5 text-xs font-extrabold text-[#E6B865] transition hover:bg-[#252C35]"
                >
                  المتابعة إلى الصفحة الرئيسية
                </button>
              )}
            </div>
          )}

          {/* LOGIN FORM */}
          {isLogin && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                  البريد الإلكتروني *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C96A2]" />
                  <input
                    type="email"
                    required
                    dir="ltr"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 py-2.5 pl-3.5 pr-10 text-left text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold text-[#4A5562]">كلمة المرور *</label>
                  <button
                    type="button"
                    onClick={() => onChangeMode('forgot')}
                    className="text-xs font-bold text-[#A97828] transition hover:text-[#181D24] hover:underline"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C96A2]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    dir="ltr"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 py-2.5 pl-10 pr-10 text-left text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8C96A2] hover:text-[#181D24]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] py-3 text-sm font-black text-[#181D24] shadow-md shadow-[#C8963E]/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جاري تسجيل الدخول...</span>
                  </>
                ) : (
                  <span>تسجيل الدخول</span>
                )}
              </button>
            </form>
          )}

          {/* SIGNUP FORM */}
          {isSignup && !pendingConfirmationEmail && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                  البريد الإلكتروني *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C96A2]" />
                  <input
                    type="email"
                    required
                    dir="ltr"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 py-2.5 pl-3.5 pr-10 text-left text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                  كلمة المرور (6 أحرف على الأقل) *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C96A2]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    dir="ltr"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 py-2.5 pl-10 pr-10 text-left text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8C96A2] hover:text-[#181D24]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                  تأكيد كلمة المرور *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C96A2]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    dir="ltr"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 py-2.5 pl-3.5 pr-10 text-left text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] py-3 text-sm font-black text-[#181D24] shadow-md shadow-[#C8963E]/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جاري إنشاء الحساب...</span>
                  </>
                ) : (
                  <span>إنشاء حساب</span>
                )}
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD FORM */}
          {isForgot && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                  البريد الإلكتروني المسجل *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C96A2]" />
                  <input
                    type="email"
                    required
                    dir="ltr"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 py-2.5 pl-3.5 pr-10 text-left text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] py-3 text-sm font-black text-[#181D24] shadow-md shadow-[#C8963E]/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جاري إرسال الرابط...</span>
                  </>
                ) : (
                  <span>إرسال رابط إعادة التعيين</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onChangeMode('login')}
                className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0] py-2.5 text-xs font-bold text-[#4A5562] transition hover:bg-[#F3EADC]"
              >
                العودة إلى تسجيل الدخول
              </button>
            </form>
          )}

          {/* RESET PASSWORD (SET NEW PASSWORD) FORM */}
          {isReset && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                  كلمة المرور الجديدة (6 أحرف على الأقل) *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C96A2]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    dir="ltr"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 py-2.5 pl-10 pr-10 text-left text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8C96A2] hover:text-[#181D24]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                  تأكيد كلمة المرور الجديدة *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C96A2]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    dir="ltr"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 py-2.5 pl-3.5 pr-10 text-left text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] py-3 text-sm font-black text-[#181D24] shadow-md shadow-[#C8963E]/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جاري حفظ كلمة المرور...</span>
                  </>
                ) : (
                  <span>حفظ كلمة المرور الجديدة</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onChangeMode('forgot')}
                className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0] py-2.5 text-xs font-bold text-[#4A5562] transition hover:bg-[#F3EADC]"
              >
                طلب رابط إعادة تعيين جديد
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
