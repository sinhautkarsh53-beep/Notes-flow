import { useState } from "react";
import { Link } from "react-router-dom";
import { User, Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import AuthLayout from "../../components/Auth/AuthLayout";
import AuthInput from "../../components/Auth/AuthInput";
import AuthAlert from "../../components/Auth/AuthAlert";
import{registerUser} from "../../services/api";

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

export default function RegisterPage({ onSubmit }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const strength = getPasswordStrength(password);

  const validate = () => {
    const errors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      errors.fullName = "Full name is required.";
    } else if (trimmedName.length < 2) {
      errors.fullName = "Full name must be at least 2 characters.";
    }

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
        message: "Please fix the highlighted fields before creating your account.",
      });
      return;
    }

    setIsLoading(true);
    try {
      await registerUser(email.trim(),password);
   
      
      setStatus({
        type: "success",
        message:
          "Account Created Succesfully",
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
      title="Create your account"
      subtitle="Start organizing notes and ideas with NotesFlow."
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
          id="register-name"
          label="Full name"
          type="text"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            if (fieldErrors.fullName) {
              setFieldErrors((prev) => ({ ...prev, fullName: "" }));
            }
          }}
          placeholder="Alex Rivera"
          autoComplete="name"
          icon={User}
          error={fieldErrors.fullName}
          disabled={isLoading}
          required
        />

        <AuthInput
          id="register-email"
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
            placeholder="Create a strong password"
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
              <span className="auth-strength__label">{strength.label}</span>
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
              setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
            }
          }}
          placeholder="Re-enter your password"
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
              <Loader2 size={17} className="spin" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create account</span>
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
