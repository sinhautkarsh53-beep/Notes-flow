import { Link } from "react-router-dom";
import { Layers, ArrowLeft } from "lucide-react";
import "../../styles/Auth.css";

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}) {
  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden="true">
        <div className="auth-bg__glow auth-bg__glow--primary" />
        <div className="auth-bg__glow auth-bg__glow--secondary" />
        <div className="auth-bg__grid" />
      </div>

      <header className="auth-topbar">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={16} />
          <span>Back to Workspace</span>
        </Link>
      </header>

      <main className="auth-main">
        <section className="auth-card" aria-labelledby="auth-heading">
          <div className="auth-brand">
            <div className="auth-brand__logo" aria-hidden="true">
              <Layers size={21} strokeWidth={2.2} />
            </div>
            <div className="auth-brand__text">
              <span className="auth-brand__name">NotesFlow</span>
              <span className="auth-brand__tag">Smart Workspace</span>
            </div>
          </div>

          <div className="auth-card__header">
            <h1 id="auth-heading" className="auth-card__title">
              {title}
            </h1>
            {subtitle && <p className="auth-card__subtitle">{subtitle}</p>}
          </div>

          {children}

          {footer && <div className="auth-card__footer">{footer}</div>}
        </section>
      </main>
    </div>
  );
}
