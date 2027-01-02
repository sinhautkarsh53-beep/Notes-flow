import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  LayoutGrid,
  List,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  FileText,
  Clock,
  BookOpen,
  AlignLeft,
  PenTool,
  Plus,
  ArrowRight,
  Mic,
  Video,
} from "lucide-react";
import {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
  getCurrentUser,
} from "../../services/api";
import Sidebar from "../../components/Sidebar/Sidebar";
import Navbar from "../../components/Navbar/Navbar";
import SearchBar from "../../components/SearchBar/SearchBar";
import NoteCard from "../../components/NoteCard/NoteCard";
import NoteEditor from "../../components/NoteEditor/NoteEditor";
import DeleteConfirmModal from "../../components/DeleteConfirmModal/DeleteConfirmModal";
import EmptyState from "../../components/EmptyState/EmptyState";
import "../../styles/Dashboard.css";

const RECENT_LIMIT = 6;

function formatTodayLabel() {
  return new Date().toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function Dashboard({ isAuthenticated, onLogout }) {
  const currentUser = isAuthenticated ? getCurrentUser() : null;

  const [notes, setNotes] = useState([]);
  const [activeNav, setActiveNav] = useState("overview");
  const [viewMode, setViewMode] = useState("grid");
  const [sortOrder, setSortOrder] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [editorState, setEditorState] = useState({
    isOpen: false,
    note: null,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [editorError, setEditorError] = useState("");

  const [noteToDelete, setNoteToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchNotes = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setLoadError("");

    try {
      const data = await getNotes();
      setNotes(data);
    } catch (err) {
      setLoadError(
        err.message || "Something went wrong while loading your notes."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const openCreateEditor = () => {
    setEditorError("");
    setEditorState({ isOpen: true, note: null });
  };

  const openEditEditor = (note) => {
    setEditorError("");
    setEditorState({ isOpen: true, note });
  };

  const closeEditor = () => {
    if (isSaving) return;
    setEditorState({ isOpen: false, note: null });
    setEditorError("");
  };

  const handleSaveNote = async (payload) => {
    setIsSaving(true);
    setEditorError("");

    try {
      if (editorState.note) {
        const updated = await updateNote(editorState.note.id, payload);
        setNotes((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        showToast("Note updated");
      } else {
        const created = await createNote(payload);
        setNotes((prev) => [created, ...prev]);
        showToast("Note created");
      }
      setEditorState({ isOpen: false, note: null });
    } catch (err) {
      setEditorError(err.message || "Unable to save note.");
    } finally {
      setIsSaving(false);
    }
  };

  const requestDeleteNote = (note) => {
    setDeleteError("");
    setNoteToDelete(note);
  };

  const cancelDeleteNote = () => {
    if (isDeleting) return;
    setNoteToDelete(null);
    setDeleteError("");
  };

  const confirmDeleteNote = async () => {
    if (!noteToDelete) return;
    setIsDeleting(true);
    setDeleteError("");

    try {
      await deleteNote(noteToDelete.id);
      setNotes((prev) => prev.filter((item) => item.id !== noteToDelete.id));
      showToast(`Deleted "${noteToDelete.title}"`);
      setNoteToDelete(null);
    } catch (err) {
      setDeleteError(err.message || "Unable to delete note.");
    } finally {
      setIsDeleting(false);
    }
  };

  const sortedNotes = [...notes].sort((a, b) => {
    if (sortOrder === "oldest") return a.id - b.id;
    if (sortOrder === "title") {
      return (a.title || "").localeCompare(b.title || "");
    }
    return b.id - a.id;
  });

  const recentNotes = [...notes]
    .sort((a, b) => b.id - a.id)
    .slice(0, RECENT_LIMIT);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const baseList =
    activeNav === "recent" || (activeNav === "overview" && !normalizedQuery)
      ? recentNotes
      : sortedNotes;

  const visibleNotes = normalizedQuery
    ? baseList.filter(
        (note) =>
          (note.title || "").toLowerCase().includes(normalizedQuery) ||
          (note.content || "").toLowerCase().includes(normalizedQuery)
      )
    : baseList;

  const totalWords = notes.reduce((acc, note) => {
    const trimmed = (note.content || "").trim();
    return acc + (trimmed ? trimmed.split(/\s+/).length : 0);
  }, 0);

  const avgWords = notes.length > 0 ? Math.round(totalWords / notes.length) : 0;
  const todayLabel = formatTodayLabel();
  const userHandle = currentUser?.email ? currentUser.email.split("@")[0] : "";

  const renderUpcomingSection = (mode) => {
    const isAudio = mode === "audio";
    const Icon = isAudio ? Mic : Video;

    return (
      <section className="upcoming-section">
        <div className="dashboard-header">
          <div className="dashboard-header__text">
            <h1 className="dashboard-header__title">
              {isAudio ? "Audio Notes" : "Video Notes"}
            </h1>
            <p className="dashboard-header__subtitle">
              {isAudio
                ? "Voice recordings and spoken memos organized alongside your written notes."
                : "Video lectures, walkthroughs, and visual captures in one structured workspace."}
            </p>
          </div>
        </div>

        <div className="upcoming-card">
          <div className="upcoming-card__icon" aria-hidden="true">
            <Icon size={22} strokeWidth={1.65} />
          </div>
          <span className="upcoming-card__badge">Coming Soon</span>
          <h2 className="upcoming-card__title">
            {isAudio
              ? "Audio Notes are coming soon"
              : "Video Notes are coming soon"}
          </h2>
          <p className="upcoming-card__desc">
            {isAudio
              ? "Navigation and workspace layout are prepared for upcoming audio capture and AI transcription."
              : "Navigation and workspace layout are prepared for upcoming video note capture and AI summaries."}
          </p>
          <div className="upcoming-card__actions">
            <button
              type="button"
              className="dash-btn dash-btn--primary"
              onClick={() => setActiveNav("all")}
            >
              <span>Browse All Notes</span>
              <ArrowRight size={15} strokeWidth={1.7} />
            </button>
            <Link to="/drawing-notes" className="dash-btn dash-btn--secondary">
              <PenTool size={15} strokeWidth={1.65} />
              <span>Open Drawing Notes</span>
            </Link>
          </div>
        </div>
      </section>
    );
  };

  const renderNotesPanel = () => (
    <section className="notes-panel" aria-label="Notes overview">
      <div className="notes-panel__header">
        <div className="notes-panel__heading">
          <h2 className="notes-panel__title">
            {normalizedQuery
              ? "Search Results"
              : activeNav === "overview" || activeNav === "recent"
              ? "Recent Notes"
              : "All Notes"}
          </h2>
          <span className="notes-panel__count mono-meta">
            {visibleNotes.length}{" "}
            {visibleNotes.length === 1 ? "note" : "notes"}
          </span>
        </div>

        <div className="toolbar-controls">
          {activeNav === "overview" && !normalizedQuery && notes.length > 0 && (
            <button
              type="button"
              className="dash-btn dash-btn--ghost dash-btn--sm"
              onClick={() => setActiveNav("all")}
            >
              <span>View all</span>
              <ArrowRight size={14} strokeWidth={1.7} />
            </button>
          )}

          {activeNav === "all" && (
            <select
              className="toolbar-select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              aria-label="Sort notes"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="title">Title A–Z</option>
            </select>
          )}

          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`view-toggle__btn ${
                viewMode === "grid" ? "view-toggle__btn--active" : ""
              }`}
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              title="Grid view"
            >
              <LayoutGrid size={15} strokeWidth={1.6} />
              <span className="view-toggle__label">Grid</span>
            </button>
            <button
              type="button"
              className={`view-toggle__btn ${
                viewMode === "list" ? "view-toggle__btn--active" : ""
              }`}
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              title="List view"
            >
              <List size={15} strokeWidth={1.6} />
              <span className="view-toggle__label">List</span>
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div
          className={`notes-container ${
            viewMode === "list"
              ? "notes-container--list"
              : "notes-container--grid"
          }`}
          aria-busy="true"
          aria-label="Loading notes"
        >
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="note-skeleton">
              <div className="skeleton-line skeleton-line--tag" />
              <div className="skeleton-line skeleton-line--title" />
              <div className="skeleton-line" />
              <div className="skeleton-line skeleton-line--short" />
            </div>
          ))}
        </div>
      ) : visibleNotes.length === 0 ? (
        <EmptyState
          isSearchResult={Boolean(normalizedQuery)}
          searchQuery={searchQuery}
          onCreateNote={openCreateEditor}
          onClearSearch={() => setSearchQuery("")}
        />
      ) : (
        <div
          className={`notes-container ${
            viewMode === "list"
              ? "notes-container--list"
              : "notes-container--grid"
          }`}
        >
          {visibleNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              viewMode={viewMode}
              onEdit={openEditEditor}
              onDelete={requestDeleteNote}
            />
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="app-shell">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        totalNotes={notes.length}
        recentCount={recentNotes.length}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isAuthenticated={isAuthenticated}
        currentUser={currentUser}
        onLogout={onLogout}
      />

      <div className="app-main">
        <Navbar
          activeNav={activeNav}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onNewNote={openCreateEditor}
          onRefresh={() => fetchNotes({ silent: true })}
          isRefreshing={isRefreshing}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchClear={() => setSearchQuery("")}
          resultCount={visibleNotes.length}
          totalCount={baseList.length}
        />

        <main className="dashboard-content">
          {activeNav === "settings" ? (
            <section className="settings-section">
              <div className="dashboard-header">
                <div className="dashboard-header__text">
                  <h1 className="dashboard-header__title">Settings</h1>
                  <p className="dashboard-header__subtitle">
                    Customize display preferences and review your library
                    summary.
                  </p>
                </div>
              </div>

              <div className="settings-grid">
                <div className="settings-card">
                  <div className="settings-card__head">
                    <h2 className="settings-card__title">Display</h2>
                    <p className="settings-card__desc">
                      Default layout and ordering for your notes library.
                    </p>
                  </div>

                  <div className="settings-row">
                    <div>
                      <div className="settings-row__label">Default layout</div>
                      <div className="settings-row__hint">
                        Multi-column cards or compact rows
                      </div>
                    </div>
                    <div
                      className="view-toggle"
                      role="group"
                      aria-label="Default layout"
                    >
                      <button
                        type="button"
                        className={`view-toggle__btn ${
                          viewMode === "grid" ? "view-toggle__btn--active" : ""
                        }`}
                        onClick={() => setViewMode("grid")}
                      >
                        <LayoutGrid size={15} strokeWidth={1.6} />
                        <span>Grid</span>
                      </button>
                      <button
                        type="button"
                        className={`view-toggle__btn ${
                          viewMode === "list" ? "view-toggle__btn--active" : ""
                        }`}
                        onClick={() => setViewMode("list")}
                      >
                        <List size={15} strokeWidth={1.6} />
                        <span>List</span>
                      </button>
                    </div>
                  </div>

                  <div className="settings-row">
                    <div>
                      <div className="settings-row__label">Sort order</div>
                      <div className="settings-row__hint">
                        How All Notes are ordered by default
                      </div>
                    </div>
                    <select
                      className="settings-select"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                      aria-label="Sort order"
                    >
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                      <option value="title">Title A–Z</option>
                    </select>
                  </div>
                </div>

                <div className="settings-card">
                  <div className="settings-card__head">
                    <h2 className="settings-card__title">Account &amp; Library</h2>
                    <p className="settings-card__desc">
                      Overview of your active NotesFlow workspace.
                    </p>
                  </div>

                  <div className="settings-meta-list">
                    {currentUser?.email && (
                      <div className="settings-meta-item">
                        <span className="settings-meta-item__key">Account</span>
                        <span className="settings-meta-item__val">
                          {currentUser.email}
                        </span>
                      </div>
                    )}
                    <div className="settings-meta-item">
                      <span className="settings-meta-item__key">
                        Total notes
                      </span>
                      <span className="settings-meta-item__val mono-meta">
                        {notes.length}
                      </span>
                    </div>
                    <div className="settings-meta-item">
                      <span className="settings-meta-item__key">
                        Words written
                      </span>
                      <span className="settings-meta-item__val mono-meta">
                        {totalWords}
                      </span>
                    </div>
                    <div className="settings-meta-item">
                      <span className="settings-meta-item__key">
                        Average length
                      </span>
                      <span className="settings-meta-item__val mono-meta">
                        {avgWords} words
                      </span>
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      className="dash-btn dash-btn--secondary"
                      onClick={() => fetchNotes({ silent: true })}
                      disabled={isRefreshing}
                    >
                      <RefreshCw
                        size={15}
                        strokeWidth={1.6}
                        className={isRefreshing ? "spin" : ""}
                      />
                      <span>
                        {isRefreshing ? "Refreshing" : "Refresh library"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          ) : activeNav === "audio" || activeNav === "video" ? (
            renderUpcomingSection(activeNav)
          ) : (
            <>
              <section className="dashboard-header">
                <div className="dashboard-header__text">
                  <span className="dashboard-header__date mono-meta">
                    {todayLabel}
                  </span>
                  <h1 className="dashboard-header__title">
                    {activeNav === "overview"
                      ? userHandle
                        ? `Welcome back, ${userHandle}`
                        : "Workspace Overview"
                      : activeNav === "recent"
                      ? "Recent Notes"
                      : "All Notes"}
                  </h1>
                  <p className="dashboard-header__subtitle">
                    {activeNav === "overview"
                      ? "Capture ideas, organize knowledge, and generate concise AI summaries."
                      : activeNav === "recent"
                      ? `Showing your ${recentNotes.length} latest notes.`
                      : "Search, sort, and manage every note in your workspace."}
                  </p>
                </div>

                <div className="dashboard-header__actions">
                  <Link
                    to="/drawing-notes"
                    className="dash-btn dash-btn--secondary dashboard-header__link"
                  >
                    <PenTool size={15} strokeWidth={1.65} />
                    <span>Drawing Notes</span>
                  </Link>
                  <button
                    type="button"
                    className="dash-btn dash-btn--primary"
                    onClick={openCreateEditor}
                  >
                    <Plus size={15} strokeWidth={1.85} />
                    <span>New Note</span>
                  </button>
                </div>
              </section>

              <section className="mobile-search" aria-label="Search notes">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onClear={() => setSearchQuery("")}
                  resultCount={visibleNotes.length}
                  totalCount={baseList.length}
                />
              </section>

              {activeNav === "overview" && (
                <section className="kpi-grid" aria-label="Workspace overview">
                  <div className="kpi-card">
                    <div className="kpi-card__top">
                      <span className="kpi-card__label">Total notes</span>
                      <span className="kpi-card__icon" aria-hidden="true">
                        <FileText size={15} strokeWidth={1.65} />
                      </span>
                    </div>
                    <div className="kpi-card__value mono-meta">
                      {notes.length}
                    </div>
                    <div className="kpi-card__hint">Saved in workspace</div>
                  </div>

                  <div className="kpi-card">
                    <div className="kpi-card__top">
                      <span className="kpi-card__label">
                        {normalizedQuery ? "Matching" : "Recent notes"}
                      </span>
                      <span className="kpi-card__icon" aria-hidden="true">
                        <Clock size={15} strokeWidth={1.65} />
                      </span>
                    </div>
                    <div className="kpi-card__value mono-meta">
                      {normalizedQuery ? visibleNotes.length : recentNotes.length}
                    </div>
                    <div className="kpi-card__hint">
                      {normalizedQuery
                        ? `Out of ${baseList.length} notes`
                        : `Latest ${RECENT_LIMIT} items`}
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div className="kpi-card__top">
                      <span className="kpi-card__label">Words written</span>
                      <span className="kpi-card__icon" aria-hidden="true">
                        <BookOpen size={15} strokeWidth={1.65} />
                      </span>
                    </div>
                    <div className="kpi-card__value mono-meta">
                      {totalWords}
                    </div>
                    <div className="kpi-card__hint">Across all notes</div>
                  </div>

                  <div className="kpi-card">
                    <div className="kpi-card__top">
                      <span className="kpi-card__label">Average length</span>
                      <span className="kpi-card__icon" aria-hidden="true">
                        <AlignLeft size={15} strokeWidth={1.65} />
                      </span>
                    </div>
                    <div className="kpi-card__value mono-meta">{avgWords}</div>
                    <div className="kpi-card__hint">Words per note</div>
                  </div>
                </section>
              )}

              {loadError && (
                <div className="error-banner" role="alert">
                  <div className="error-banner__content">
                    <AlertCircle size={16} strokeWidth={1.6} />
                    <div>
                      <strong>Could not load notes</strong>
                      <p>{loadError}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="dash-btn dash-btn--secondary dash-btn--sm"
                    onClick={() => fetchNotes()}
                  >
                    <RefreshCw size={14} strokeWidth={1.6} />
                    <span>Try again</span>
                  </button>
                </div>
              )}

              {renderNotesPanel()}
            </>
          )}
        </main>
      </div>

      <NoteEditor
        isOpen={editorState.isOpen}
        note={editorState.note}
        onSave={handleSaveNote}
        onClose={closeEditor}
        isSaving={isSaving}
        serverError={editorError}
      />

      <DeleteConfirmModal
        note={noteToDelete}
        onConfirm={confirmDeleteNote}
        onCancel={cancelDeleteNote}
        isDeleting={isDeleting}
        error={deleteError}
      />

      {toast && (
        <div
          className={`toast toast--${toast.type}`}
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 size={16} strokeWidth={1.7} />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
