import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AuthInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  icon: Icon,
  error,
  disabled = false,
  required = false,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  return (
    <div className="auth-field">
      <label htmlFor={id} className="auth-field__label">
        {label}
      </label>

      <div
        className={`auth-input-wrap ${error ? "auth-input-wrap--error" : ""}`}
      >
        {Icon && (
          <span className="auth-input-wrap__icon" aria-hidden="true">
            <Icon size={16} strokeWidth={1.5} />
          </span>
        )}

        <input
          id={id}
          type={resolvedType}
          className={`auth-input ${Icon ? "auth-input--with-icon" : ""} ${
            isPassword ? "auth-input--with-toggle" : ""
          }`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />

        {isPassword && (
          <button
            type="button"
            className="auth-password-toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={disabled}
            aria-label={showPassword ? "Hide password" : "Show password"}
            title={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff size={16} strokeWidth={1.5} />
            ) : (
              <Eye size={16} strokeWidth={1.5} />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={`${id}-error`} className="auth-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
