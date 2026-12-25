import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Layers,
  ArrowLeft,
  ArrowRight,
  Loader2,
  CheckCircle2,
  PenTool,
  Sparkles,
} from "lucide-react";
import AuthInput from "../../components/Auth/AuthInput";
import AuthAlert from "../../components/Auth/AuthAlert";
import { loginUser } from "../../services/api";
import "../../styles/Auth.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REMEMBER_EMAIL_KEY = "notesflow_remembered_email";

function NoteIllustration() {
  return (
    <div className="login-illustration" aria-hidden="true">
      <div className="login-illustration__glow" />

      <div className="login-illustration__card">
        <div className="login-illustration__bar">
          <div className="login-illustration__dots">
            <span />
            <span />
            <span />
          </div>
          <span className="login-illustration__chip">
            <Sparkles size={12} />
            Synced Workspace
          </span>
        </div>

        <div className="login-illustration__note">
          <div className="login-illustration__note-header">
            <span className="login-illustration__badge">Architecture</span>
            <span className="login-illustration__meta">Updated just now</span>
          </div>
          <h3 className="login-illustration__note-title">
            Q4 Product Roadmap &amp; Sketch
          </h3>
          <div className="login-illustration__lines">
            <span className="login-illustration__line login-illustration__line--lg" />
            <span className="login-illustration__line login-illustration__line--md" />
          </div>

          <div className="login-illustration__sketch">
            <svg
              viewBox="0 0 280 96"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="login-illustration__svg"
            >
              <rect
                x="14"
                y="18"
                width="74"
                height="44"
                rx="10"
                stroke="url(#nfStrokeA)"
                strokeWidth="2"
                fill="rgba(59, 130, 246, 0.1)"
              />
              <rect
                x="184"
                y="18"
                width="82"
                height="44"
                rx="10"
                stroke="url(#nfStrokeB)"
                strokeWidth="2"
                fill="rgba(139, 92, 246, 0.12)"
              />
              <path
                d="M92 40 C122 40, 146 40, 180 40"
                stroke="url(#nfStrokeA)"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              <path
                d="M174 34 L181 40 L174 46"
                stroke="#818cf8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M28 78 Q72 64 118 78 T214 75 T262 72"
                stroke="url(#nfStrokeB)"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.85"
              />
              <defs>
                <linearGradient id="nfStrokeA" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#818cf8" />
                </linearGradient>
                <linearGradient id="nfStrokeB" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#c084fc" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        <div className="login-illustration__float login-illustration__float--check">
          <CheckCircle2 size={15} />
          <span>PostgreSQL &amp; JWT Ready</span>
        </div>

        <div className="login-illustration__float login-illustration__float--draw">
          <PenTool size={14} />
          <span>Drawing Notes</span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const remembered = localStorage.getItem(REMEMBER_EMAIL_KEY);
      if (remembered) {
        setEmail(remembered);
        setRememberMe(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const validate = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleForgotPassword = () => {
    setAlert({
      type: "info",
      message:
        "Password reset is not yet configured on the backend. Contact your administrator or register a new account.",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (!validate()) {
      return;
    }

    const trimmedEmail = email.trim();
    setLoading(true);

    try {
      await loginUser(trimmedEmail, password);

      try {
        if (rememberMe) {
          localStorage.setItem(REMEMBER_EMAIL_KEY, trimmedEmail);
        } else {
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // Ignore storage preference errors
      }

      navigate("/");
    } catch (err) {
      setAlert({
        type: "error",
        message: err?.message || "Login failed. Please check your credentials.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page login-page">
      <div className="auth-bg" aria-hidden="true">
        <div className="login-bg__glow login-bg__glow--blue" />
        <div className="login-bg__glow login-bg__glow--purple" />
        <div className="auth-bg__grid" />
      </div>

      <header className="auth-topbar login-topbar">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={16} />
          <span>Back to Workspace</span>
        </Link>
      </header>

      <main className="login-main">
        <div className="login-grid">
          {/* Left Section: Branding, Headline, Description & Illustration */}
          <section className="login-showcase" aria-label="About NotesFlow">
            <div className="auth-brand login-brand">
              <div className="auth-brand__logo login-brand__logo" aria-hidden="true">
                <Layers size={21} strokeWidth={2.2} />
              </div>
              <div className="auth-brand__text">
                <span className="auth-brand__name">NotesFlow</span>
                <span className="auth-brand__tag">Smart Workspace</span>
              </div>
            </div>

            <h1 className="login-showcase__title">
              Your thoughts,{" "}
              <span className="login-showcase__highlight">organized.</span>
            </h1>

            <p className="login-showcase__desc">
              A calm, fast workspace for structured notes, visual sketches, and
              ideas that stay effortlessly synced across your workflow.
            </p>

            <NoteIllustration />
          </section>

          {/* Right Section: Glass-style Login Card */}
          <section className="login-panel" aria-labelledby="login-heading">
            <div className="auth-card login-card">
              <div className="auth-card__header">
                <h2 id="login-heading" className="auth-card__title">
                  Welcome back
                </h2>
                <p className="auth-card__subtitle">
                  Sign in to continue to your NotesFlow workspace.
                </p>
              </div>

              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                <AuthAlert
                  type={alert?.type}
                  message={alert?.message}
                  onDismiss={() => setAlert(null)}
                />

                <AuthInput
                  id="login-email"
                  label="Email address"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: "" }));
                    }
                  }}
                  placeholder="you@company.com"
                  autoComplete="email"
                  icon={Mail}
                  error={fieldErrors.email}
                  disabled={loading}
                  required
                />

                <AuthInput
                  id="login-password"
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: "" }));
                    }
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  icon={Lock}
                  error={fieldErrors.password}
                  disabled={loading}
                  required
                />

                <div className="auth-options">
                  <label className="auth-checkbox">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      disabled={loading}
                    />
                    <span className="auth-checkbox__box" aria-hidden="true" />
                    <span className="auth-checkbox__label">Remember me</span>
                  </label>

                  <button
                    type="button"
                    className="auth-text-btn"
                    onClick={handleForgotPassword}
                    disabled={loading}
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="auth-submit-btn login-submit-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 size={17} className="spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>

              <div className="auth-card__footer">
                <p className="auth-switch">
                  Don&apos;t have an account?{" "}
                  <Link to="/register" className="auth-link">
                    Create one.
                  </Link>
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
