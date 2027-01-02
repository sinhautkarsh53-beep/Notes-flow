import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import AuthLayout from "../../components/Auth/AuthLayout";
import AuthInput from "../../components/Auth/AuthInput";
import AuthAlert from "../../components/Auth/AuthAlert";
import { registerUser } from "../../services/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "" };

  let score = 0;

  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const labels = ["", "Weak", "Fair", "Good", "Strong"];

  return { score, label: labels[score] || "Weak" };
}

export default function RegisterPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const strength = getPasswordStrength(password);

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
    } else if (password.length < 8) {
      errors.password = "Password must be at least 8 characters.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!validate()) {
      setStatus({
        type: "error",
        message: "Fix the highlighted fields before continuing.",
      });
      return;
    }

    setIsLoading(true);

    try {
      const data = await registerUser(email.trim(), password);

      if (data?.token) {
        navigate("/", { replace: true });
        return;
      }

      setStatus({
        type: "success",
        message: "Account created. Sign in to continue.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err?.message || "Unable to create account right now.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      headline="Your ideas deserve a better space."
      description="Bring written notes, visual sketches, and AI-powered clarity together in one calm workspace."
      title="Create your account."
      subtitle="Start organising your knowledge."
      footer={
        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <AuthAlert
          type={status?.type}
          message={status?.message}
          onDismiss={() => setStatus(null)}
        />

        <AuthInput
          id="register-email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: "" }));
            }
          }}
          placeholder="you@domain.com"
          autoComplete="email"
          icon={Mail}
          error={fieldErrors.email}
          disabled={isLoading}
          required
        />

        <div className="auth-password-group">
          <AuthInput
            id="register-password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: "" }));
              }
            }}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            icon={Lock}
            error={fieldErrors.password}
            disabled={isLoading}
            required
          />

          {password && (
            <div className="auth-strength" aria-live="polite">
              <div className="auth-strength__bars">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={`auth-strength__bar ${
                      strength.score >= level
                        ? `auth-strength__bar--level-${strength.score}`
                        : ""
                    }`}
                  />
                ))}
              </div>
              <span className="auth-strength__label mono-meta">
                {strength.label}
              </span>
            </div>
          )}
        </div>

        <AuthInput
          id="register-confirm-password"
          label="Confirm password"
          type="password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({
                ...prev,
                confirmPassword: "",
              }));
            }
          }}
          placeholder="Repeat password"
          autoComplete="new-password"
          icon={Lock}
          error={fieldErrors.confirmPassword}
          disabled={isLoading}
          required
        />

        <button
          type="submit"
          className="auth-submit-btn"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 size={16} strokeWidth={1.7} className="spin" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight size={16} strokeWidth={1.7} />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
