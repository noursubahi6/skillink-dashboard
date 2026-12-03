import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowLeft } from 'lucide-react';
import { Logo } from '../../components/shared/brand/Logo';
import { authApi } from '../../api/auth.api';
import { useAuthStore } from '../../store/auth.store';
import { getHomePathByRole } from '../../utils/roles';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      remember: true,
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const data = await authApi.login({
        email: values.email,
        password: values.password,
      });

      const token = data?.token || data?.access_token;
      const user = data?.user || data?.data?.user || null;
      const role = user?.role || data?.role || null;

      setSession({ user, role, token });
      navigate(getHomePathByRole(role), { replace: true });
    } catch (err) {
      setServerError(err?.message || 'تعذر تسجيل الدخول، يرجى التحقق من البيانات');
    }
  };

  return (
    <div className="min-h-dvh bg-bg-neutral text-text-primary flex items-center justify-center p-4 lg:p-6">
      <div className="w-full max-w-6xl bg-surface-elevated border border-border-subtle rounded-3xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        {/* الجهة الأولى: الخلفية باللون الأساسي + اللوغو + السلوغن */}
        <div className="lg:col-span-6 relative bg-primary-blue text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between overflow-hidden">
          {/* لمسات زخرفية بألوان الهوية */}
          <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-secondary-blue/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-golden-yellow/15 blur-2xl" />

          {/* اللوغو */}
          <div className="relative z-10 flex items-center justify-between">
            <Logo brandName="SkillLink" inverted />
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-secondary-blue border border-white/15">
              بوابة المنصة
            </span>
          </div>

          {/* السلوغن والرسالة التعريفية */}
          <div className="relative z-10 my-10 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-golden-yellow">
              <span className="w-2 h-2 rounded-full bg-golden-yellow" />
              <span>مساحة عمل وإدارة متكاملة</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-snug text-white">
              نربط المهارات بالفرص، ونبسط إدارة أعمالك في مكان واحد
            </h1>

            <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-md">
              سجّل دخولك للوصول إلى لوحة التحكم الخاصة بحسابك ومتابعة طلباتك، اتفاقياتك، وعملياتك بكل وضوح وسلاسة.
            </p>
          </div>

          {/* شريط سفلي خفيف يعزز الهوية */}
          <div className="relative z-10 pt-6 border-t border-white/15 flex items-center justify-between text-xs text-white/75">
            <span>SkillLink Platform</span>
            <span className="text-accent-orange font-semibold">تجربة موحدة وآمنة</span>
          </div>
        </div>

        {/* الجهة الثانية: فورم تسجيل الدخول */}
        <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-surface-elevated">
          <div className="w-full max-w-md mx-auto">
            <div className="mb-8">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary">
                أهلاً بعودتك
              </h2>
              <p className="text-sm text-text-muted mt-1.5">
                أدخل بيانات حسابك للمتابعة إلى لوحة التحكم
              </p>
            </div>

            {serverError && (
              <div className="mb-5 p-3.5 rounded-xl text-xs sm:text-sm font-semibold bg-error/10 text-error border border-error/25">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              {/* البريد الإلكتروني */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-text-primary mb-2">
                  البريد الإلكتروني
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-text-muted absolute top-1/2 -translate-y-1/2 right-3.5" />
                  <input
                    type="email"
                    placeholder="name@example.com"
                    {...register('email', {
                      required: 'البريد الإلكتروني مطلوب',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'يرجى إدخال بريد إلكتروني صحيح',
                      },
                    })}
                    className="w-full pr-10 pl-4 py-3 rounded-xl bg-bg-neutral border border-border-subtle text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-blue transition"
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-error mt-1.5 font-medium">{errors.email.message}</p>
                )}
              </div>

              {/* كلمة المرور */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs sm:text-sm font-bold text-text-primary">
                    كلمة المرور
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-primary-blue hover:underline"
                  >
                    نسيت كلمة المرور؟
                  </Link>
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-text-muted absolute top-1/2 -translate-y-1/2 right-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    {...register('password', {
                      required: 'كلمة المرور مطلوبة',
                      minLength: {
                        value: 6,
                        message: 'كلمة المرور يجب ألا تقل عن 6 أحرف',
                      },
                    })}
                    className="w-full pr-10 pl-11 py-3 rounded-xl bg-bg-neutral border border-border-subtle text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-blue transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="إظهار أو إخفاء كلمة المرور"
                    className="text-text-muted hover:text-text-primary absolute top-1/2 -translate-y-1/2 left-3.5 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-error mt-1.5 font-medium">{errors.password.message}</p>
                )}
              </div>

              {/* تذكرني */}
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-text-secondary cursor-pointer select-none">
                  <input
                    type="checkbox"
                    {...register('remember')}
                    className="rounded border-border-strong text-primary-blue focus:ring-primary-blue"
                  />
                  <span>تذكرني على هذا الجهاز</span>
                </label>
              </div>

              {/* زر تسجيل الدخول */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-primary-blue hover:opacity-95 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>{isSubmitting ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}</span>
                {!isSubmitting && <ArrowLeft className="w-4 h-4" />}
              </button>
            </form>

            {/* إنشاء حساب جديد */}
            <div className="mt-7 pt-6 border-t border-border-subtle text-center text-xs sm:text-sm text-text-muted">
              ليس لديك حساب بعد؟{' '}
              <Link to="/register" className="font-bold text-primary-blue hover:underline">
                إنشاء حساب جديد
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}