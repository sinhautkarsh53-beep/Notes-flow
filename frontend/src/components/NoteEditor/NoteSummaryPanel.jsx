import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Loader2,
  AlertCircle,
  RefreshCw,
  Copy,
  Check,
} from "lucide-react";
import { summarizeNoteById } from "../../services/api";

function formatSummaryError(err) {
  if (!err) return "Unable to generate summary right now.";
  if (err.status === 401) {
    return "Unauthorized: Your session is missing or expired. Please sign in to use AI summarization.";
  }
  if (err.status === 404) {
    return "Note not found: It may have been deleted or belongs to a different account.";
  }
  if (err.status >= 500) {
    return err.message || "Server error while generating the summary. Please try again.";
  }
  return err.message || "Unable to generate summary.";
}

function renderInlineBold(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function SummaryContent({ text }) {
  const lines = (text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const blocks = [];
  let currentList = [];

  const flushList = () => {
    if (currentList.length > 0) {
      blocks.push({ type: "list", items: currentList });
      currentList = [];
    }
  };

  for (const line of lines) {
    const bulletMatch = line.match(/^([-*•]|\d+\.)\s+(.*)$/);
    if (bulletMatch) {
      currentList.push(bulletMatch[2]);
    } else {
      flushList();
      blocks.push({ type: "paragraph", text: line });
    }
  }
  flushList();

  return (
    <div className="ai-summary__content">
      {blocks.map((block, index) =>
        block.type === "list" ? (
          <ul key={index} className="ai-summary__list">
            {block.items.map((item, itemIdx) => (
              <li key={itemIdx}>{renderInlineBold(item)}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className="ai-summary__paragraph">
            {renderInlineBold(block.text)}
          </p>
        )
      )}
    </div>
  );
}

export default function NoteSummaryPanel({
  noteId,
  hasUnsavedChanges = false,
  disabled = false,
}) {
  const [summariesByNote, setSummariesByNote] = useState({});
  const [loadingIds, setLoadingIds] = useState({});
  const [copiedNoteId, setCopiedNoteId] = useState(null);
  const inFlightRef = useRef(new Set());

  const entry = summariesByNote[noteId] || {};
  const isLoading = Boolean(loadingIds[noteId]);
  const summaryText = entry.summary || "";
  const errorMessage = entry.error || "";
  const errorStatus = entry.errorStatus;

  const handleSummarize = async () => {
    if (!noteId || disabled || inFlightRef.current.has(noteId)) {
      return;
    }

    inFlightRef.current.add(noteId);
    setLoadingIds((prev) => ({ ...prev, [noteId]: true }));
    setSummariesByNote((prev) => ({
      ...prev,
      [noteId]: {
        ...(prev[noteId] || {}),
        error: "",
        errorStatus: null,
      },
    }));

    try {
      const data = await summarizeNoteById(noteId);
      const generated =
        typeof data?.summary === "string" ? data.summary.trim() : "";

      if (!generated) {
        throw new Error("The AI service returned an empty summary.");
      }

      setSummariesByNote((prev) => ({
        ...prev,
        [noteId]: {
          summary: generated,
          error: "",
          errorStatus: null,
        },
      }));
    } catch (err) {
      setSummariesByNote((prev) => ({
        ...prev,
        [noteId]: {
          ...(prev[noteId] || {}),
          error: formatSummaryError(err),
          errorStatus: err?.status ?? null,
        },
      }));
    } finally {
      inFlightRef.current.delete(noteId);
      setLoadingIds((prev) => {
        const next = { ...prev };
        delete next[noteId];
        return next;
      });
    }
  };

  const handleCopy = async () => {
    if (!summaryText) return;
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedNoteId(noteId);
      setTimeout(() => {
        setCopiedNoteId((current) => (current === noteId ? null : current));
      }, 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  return (
    <section
      className="ai-summary"
      aria-label="AI Note Summary"
      aria-busy={isLoading}
    >
      <div className="ai-summary__header">
        <div className="ai-summary__title-group">
          <span className="ai-summary__icon-badge" aria-hidden="true">
            <Sparkles size={15} />
          </span>
          <div>
            <h3 className="ai-summary__title">AI Summary</h3>
            <p className="ai-summary__subtitle">
              {hasUnsavedChanges
                ? "Summarizes the saved version of this note"
                : "Powered by Gemini AI"}
            </p>
          </div>
        </div>

        <div className="ai-summary__controls">
          {summaryText && !isLoading && (
            <button
              type="button"
              className="ai-summary__copy-btn"
              onClick={handleCopy}
              title="Copy summary"
              aria-label="Copy summary"
            >
              {copiedNoteId === noteId ? (
                <>
                  <Check size={14} />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            className="ai-summary__trigger-btn"
            onClick={handleSummarize}
            disabled={isLoading || disabled}
          >
            {isLoading ? (
              <>
                <Loader2 size={15} className="spin" />
                <span>Summarizing...</span>
              </>
            ) : summaryText ? (
              <>
                <RefreshCw size={14} />
                <span>Regenerate</span>
              </>
            ) : (
              <>
                <Sparkles size={15} />
                <span>Summarize with AI</span>
              </>
            )}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="ai-summary__loading" role="status">
          <div className="ai-summary__shimmer ai-summary__shimmer--lg" />
          <div className="ai-summary__shimmer ai-summary__shimmer--md" />
          <div className="ai-summary__shimmer ai-summary__shimmer--sm" />
          <span className="ai-summary__loading-label">
            Generating concise bullet points and takeaways...
          </span>
        </div>
      ) : errorMessage ? (
        <div className="ai-summary__error" role="alert">
          <AlertCircle size={16} className="ai-summary__error-icon" />
          <div className="ai-summary__error-body">
            <p>{errorMessage}</p>
            <div className="ai-summary__error-actions">
              <button
                type="button"
                className="ai-summary__retry-btn"
                onClick={handleSummarize}
                disabled={disabled}
              >
                Try Again
              </button>
              {errorStatus === 401 && (
                <Link to="/login" className="ai-summary__login-link">
                  Go to Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : summaryText ? (
        <SummaryContent text={summaryText} />
      ) : (
        <div className="ai-summary__empty">
          <p>
            Click <strong>Summarize with AI</strong> to extract 4–6 concise
            bullet points and key takeaways from this note.
          </p>
        </div>
      )}
    </section>
  );
}
