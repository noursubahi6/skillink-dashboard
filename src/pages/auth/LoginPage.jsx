import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

import { useAuth } from "../../hooks/useAuth.js";
import { homeFor, normalizeRole, ROLES } from "../../utils/roles.js";
import Brand from "../../components/shared/brand/Brand.jsx";
import Button from "../../components/shared/ui/Button.jsx";
import { getErrorMessage } from "../../api/http.js";

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, login, logout, loading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!authLoading && user && normalizeRole(user.role) === ROLES.ADMIN) {
    return <Navigate to={homeFor(user.role)} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("يرجى إدخال البريد الإلكتروني وكلمة المرور");
      return;
    }

    try {
      setSubmitting(true);
      const loggedUser = await login({
        email: email.trim(),
        password
      });

      if (normalizeRole(loggedUser?.role) !== ROLES.ADMIN) {
        await logout();
        setError("هذا الحساب لا يملك صلاحية الوصول إلى لوحة الأدمن");
        return;
      }

      navigate("/admin", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-visual">
        <Brand light to="/login" />

        <div className="auth-visual-content">
          <span className="auth-eyebrow">
            SKILLINK ADMIN
          </span>

          <h1>
            إدارة المنصة بكفاءة،
            <br />
            ومتابعة دقيقة لكل حركة.
          </h1>

          <p>
            لوحة تحكم مخصصة لإدارة المستخدمين، الشركات، التصنيفات، النزاعات، والإحصائيات.
          </p>

          <div className="auth-visual-decoration">
            <span>إدارة</span>
            <span>رقابة</span>
            <span>تحليلات</span>
          </div>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form">
          <div className="auth-mobile-brand">
            <Brand to="/login" />
          </div>

          <div className="auth-heading">
            <h1>تسجيل دخول الأدمن 👋</h1>
            <p>
              أدخل بيانات حساب الإدارة للوصول إلى لوحة التحكم
            </p>
          </div>

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                البريد الإلكتروني
              </label>

              <div className="input-with-icon">
                <Mail size={18} />

                <input
                  id="email"
                  className="form-control"
                  type="email"
                  dir="ltr"
                  placeholder="admin@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                كلمة المرور
              </label>

              <div className="input-with-icon password-input">
                <LockKeyhole size={18} />

                <input
                  id="password"
                  className="form-control"
                  type={showPassword ? "text" : "password"}
                  placeholder="أدخل كلمة المرور"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label="إظهار أو إخفاء كلمة المرور"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <Button
              type="submit"
              loading={submitting}
              className="w-full"
            >
              تسجيل الدخول
              <ArrowLeft size={17} />
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}