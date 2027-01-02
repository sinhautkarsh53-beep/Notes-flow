import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

export default function AuthAlert({ type = "error", message, onDismiss }) {
  if (!message) return null;
  const Icon = ICONS[type] || AlertCircle;

  return (
    <div
      className={`auth-alert auth-alert--${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      <Icon
        size={16}
        strokeWidth={1.5}
        className="auth-alert__icon"
        aria-hidden="true"
      />
      <span className="auth-alert__text">{message}</span>
      {onDismiss && (
        <button
          type="button"
          className="auth-alert__close"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}
