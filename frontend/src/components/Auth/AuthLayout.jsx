import { Link } from "react-router-dom";
import { Layers, ArrowLeft, Sparkles, FolderKanban, LayoutGrid } from "lucide-react";
import "../../styles/Auth.css";

const FEATURE_HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: "AI Notes & Summaries.",
    desc: "Distill long notes into clear, concise takeaways on demand.",
  },
  {
    icon: FolderKanban,
    title: "Knowledge Organisation.",
    desc: "Search, sort, and revisit ideas across your library effortlessly.",
  },
  {
    icon: LayoutGrid,
    title: "One Unified Workspace.",
    desc: "Keep written notes and freehand drawings together in one place.",
  },
];

function WorkspacePreview() {
  return (
    <div className="auth-visual" aria-hidden="true">
      <div className="auth-visual__header">
        <div className="auth-visual__dots">
          <span />
          <span />
          <span />
        </div>
        <span className="auth-visual__pill mono-meta">NotesFlow</span>
      </div>

      <div className="auth-visual__body">
        <div className="auth-visual__note">
          <span className="auth-visual__tag">Workspace Note</span>
          <div className="auth-visual__note-title">Product Architecture &amp; Goals</div>
          <div className="auth-visual__lines">
            <span className="auth-visual__line auth-visual__line--full" />
            <span className="auth-visual__line auth-visual__line--mid" />
          </div>
        </div>

        <div className="auth-visual__summary">
          <div className="auth-visual__summary-head">
            <Sparkles size={12} strokeWidth={1.8} />
            <span>AI Summary</span>
          </div>
          <ul className="auth-visual__summary-list">
            <li>Prioritize fast note capture and instant search</li>
            <li>Keep visual sketches beside written specs</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function AuthLayout({
  headline,
  description,
  title,
  subtitle,
  children,
  footer,
}) {
  return (
    <div className="auth-split">
      {/* Left Showcase Panel (Monochrome Black / Charcoal) */}
      <aside className="auth-showcase" aria-label="NotesFlow overview">
        <div className="auth-showcase__inner">
          <div className="auth-showcase__top">
            <Link to="/" className="auth-showcase__brand">
              <span className="auth-showcase__logo" aria-hidden="true">
                <Layers size={16} strokeWidth={1.75} />
              </span>
              <span className="auth-showcase__brand-name">NotesFlow</span>
            </Link>
          </div>

          <div className="auth-showcase__copy">
            <h1 className="auth-showcase__title">{headline}</h1>
            <p className="auth-showcase__desc">{description}</p>

            <ul className="auth-highlights">
              {FEATURE_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="auth-highlight">
                    <span className="auth-highlight__icon" aria-hidden="true">
                      <Icon size={15} strokeWidth={1.75} />
                    </span>
                    <div>
                      <div className="auth-highlight__title">{item.title}</div>
                      <div className="auth-highlight__desc">{item.desc}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <WorkspacePreview />
        </div>
      </aside>

      {/* Right Form Panel (Pure White) */}
      <main className="auth-form-panel">
        <div className="auth-form-panel__top">
          <Link to="/" className="auth-back-link">
            <ArrowLeft size={15} strokeWidth={1.6} />
            <span>Workspace</span>
          </Link>
        </div>

        <div className="auth-form-panel__center">
          <section className="auth-card" aria-labelledby="auth-heading">
            <div className="auth-card__brand">
              <span className="brand-mark" aria-hidden="true">
                <Layers size={16} strokeWidth={1.75} />
              </span>
              <span className="auth-card__brand-name">NotesFlow</span>
            </div>

            <div className="auth-card__header">
              <h2 id="auth-heading" className="auth-card__title">
                {title}
              </h2>
              {subtitle && <p className="auth-card__subtitle">{subtitle}</p>}
            </div>

            {children}

            {footer && <div className="auth-card__footer">{footer}</div>}
          </section>
        </div>
      </main>
    </div>
  );
}
