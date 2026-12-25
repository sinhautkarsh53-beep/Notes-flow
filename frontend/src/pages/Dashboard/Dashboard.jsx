import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  LayoutGrid,
  List,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  FileText,
  Sparkles,
  BookOpen,
  Server,
} from "lucide-react";
import {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
  BACKEND_URL_DISPLAY,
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

export default function Dashboard({ isAuthenticated, onLogout }) {
  const [notes, setNotes] = useState([]);
  const [activeNav, setActiveNav] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [sortOrder, setSortOrder] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("syncing");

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
    setConnectionStatus("syncing");
    setLoadError("");

    try {
      const data = await getNotes();
      setNotes(data);
      setConnectionStatus("connected");
    } catch (err) {
      setLoadError(err.message || "Failed to load notes from the server.");
      setConnectionStatus("error");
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
        showToast("Note updated in PostgreSQL.");
      } else {
        const created = await createNote(payload);
        setNotes((prev) => [created, ...prev]);
        showToast("New note created in PostgreSQL.");
      }
      setConnectionStatus("connected");
      setEditorState({ isOpen: false, note: null });
    } catch (err) {
      setEditorError(err.message || "Unable to save note.");
      if (err.status === 0) setConnectionStatus("error");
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
      setConnectionStatus("connected");
      showToast(`Deleted "${noteToDelete.title}".`);
      setNoteToDelete(null);
    } catch (err) {
      setDeleteError(err.message || "Unable to delete note.");
      if (err.status === 0) setConnectionStatus("error");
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

  const baseList = activeNav === "recent" ? recentNotes : sortedNotes;

  const normalizedQuery = searchQuery.trim().toLowerCase();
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

  return (
    <div className="app-shell">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        totalNotes={notes.length}
        recentCount={recentNotes.length}
        connectionStatus={connectionStatus}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isAuthenticated={isAuthenticated}
onLogout={onLogout}
      />

      <div className="app-main">
        <Navbar
          activeNav={activeNav}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onNewNote={openCreateEditor}
          onRefresh={() => fetchNotes({ silent: true })}
          isRefreshing={isRefreshing}
          connectionStatus={connectionStatus}
        />

        <main className="dashboard-content">
          {activeNav === "settings" ? (
            <section className="settings-section">
              <div className="dashboard-hero">
                <div>
                  <h1 className="dashboard-hero__title">Workspace Settings</h1>
                  <p className="dashboard-hero__subtitle">
                    Configure layout defaults and inspect your live Express +
                    PostgreSQL integration.
                  </p>
                </div>
              </div>

              <div className="settings-grid">
                <div className="settings-card">
                  <h2 className="settings-card__title">Display Preferences</h2>
                  <p className="settings-card__desc">
                    Customize how notes appear in your workspace.
                  </p>

                  <div className="settings-row">
                    <div>
                      <div className="settings-row__label">Default Layout</div>
                      <div className="settings-row__hint">
                        Switch between multi-column cards and compact rows.
                      </div>
                    </div>
                    <div className="view-toggle" role="group" aria-label="Default layout">
                      <button
                        type="button"
                        className={`view-toggle__btn ${
                          viewMode === "grid" ? "view-toggle__btn--active" : ""
                        }`}
                        onClick={() => setViewMode("grid")}
                      >
                        <LayoutGrid size={15} />
                        <span>Grid</span>
                      </button>
                      <button
                        type="button"
                        className={`view-toggle__btn ${
                          viewMode === "list" ? "view-toggle__btn--active" : ""
                        }`}
                        onClick={() => setViewMode("list")}
                      >
                        <List size={15} />
                        <span>List</span>
                      </button>
                    </div>
                  </div>

                  <div className="settings-row">
                    <div>
                      <div className="settings-row__label">Sort Order</div>
                      <div className="settings-row__hint">
                        Choose how All Notes are ordered by default.
                      </div>
                    </div>
                    <select
                      className="settings-select"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                      aria-label="Sort order"
                    >
                      <option value="newest">Newest First (ID Desc)</option>
                      <option value="oldest">Oldest First (ID Asc)</option>
                      <option value="title">Alphabetical (A–Z)</option>
                    </select>
                  </div>
                </div>

                <div className="settings-card">
                  <div className="settings-card__header-row">
                    <h2 className="settings-card__title">Backend Connection</h2>
                    <span
                      className={`connection-badge connection-badge--${connectionStatus}`}
                    >
                      {connectionStatus === "connected" && "Connected"}
                      {connectionStatus === "syncing" && "Checking..."}
                      {connectionStatus === "error" && "Disconnected"}
                    </span>
                  </div>
                  <p className="settings-card__desc">
                    All CRUD actions communicate directly with your Express API
                    and PostgreSQL database.
                  </p>

                  <div className="settings-meta-list">
                    <div className="settings-meta-item">
                      <span className="settings-meta-item__key">
                        API Target
                      </span>
                      <code className="settings-meta-item__val">
                        {BACKEND_URL_DISPLAY}
                      </code>
                    </div>
                    <div className="settings-meta-item">
                      <span className="settings-meta-item__key">
                        Endpoints
                      </span>
                      <code className="settings-meta-item__val">
                        GET / POST / PUT / DELETE /notes
                      </code>
                    </div>
                    <div className="settings-meta-item">
                      <span className="settings-meta-item__key">
                        Stored Notes
                      </span>
                      <span className="settings-meta-item__val">
                        {notes.length} rows in PostgreSQL
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => fetchNotes({ silent: true })}
                    disabled={isRefreshing}
                  >
                    <Server size={16} />
                    <span>
                      {isRefreshing
                        ? "Testing Connection..."
                        : "Test Backend & Resync"}
                    </span>
                  </button>
                </div>
              </div>
            </section>
          ) : (
            <>
              <section className="dashboard-hero">
                <div className="dashboard-hero__text">
                  <h1 className="dashboard-hero__title">
                    {activeNav === "recent"
                      ? "Recent Notes"
                      : "Welcome to NotesFlow"}
                  </h1>
                  <p className="dashboard-hero__subtitle">
                    {activeNav === "recent"
                      ? `Showing your ${recentNotes.length} most recently added notes from PostgreSQL.`
                      : "Capture ideas, organize knowledge, and manage every note seamlessly."}
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn--primary dashboard-hero__cta"
                  onClick={openCreateEditor}
                >
                  <Plus size={18} strokeWidth={2.3} />
                  <span>Create New Note</span>
                </button>
              </section>

              <section className="stats-grid" aria-label="Notes statistics">
                <div className="stat-card">
                  <div className="stat-card__icon stat-card__icon--indigo">
                    <FileText size={18} />
                  </div>
                  <div>
                    <div className="stat-card__label">Total Notes</div>
                    <div className="stat-card__value">{notes.length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-card__icon stat-card__icon--emerald">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <div className="stat-card__label">
                      {normalizedQuery ? "Matching Search" : "Visible Now"}
                    </div>
                    <div className="stat-card__value">{visibleNotes.length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-card__icon stat-card__icon--amber">
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <div className="stat-card__label">Total Words</div>
                    <div className="stat-card__value">{totalWords}</div>
                  </div>
                </div>
              </section>

              <section className="dashboard-toolbar">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onClear={() => setSearchQuery("")}
                  resultCount={visibleNotes.length}
                  totalCount={baseList.length}
                />

                <div className="toolbar-controls">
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

                  <div
                    className="view-toggle"
                    role="group"
                    aria-label="View mode"
                  >
                    <button
                      type="button"
                      className={`view-toggle__btn ${
                        viewMode === "grid" ? "view-toggle__btn--active" : ""
                      }`}
                      onClick={() => setViewMode("grid")}
                      aria-pressed={viewMode === "grid"}
                      title="Grid view"
                    >
                      <LayoutGrid size={16} />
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
                      <List size={16} />
                      <span className="view-toggle__label">List</span>
                    </button>
                  </div>
                </div>
              </section>

              {loadError && (
                <div className="error-banner" role="alert">
                  <div className="error-banner__content">
                    <AlertCircle size={18} />
                    <div>
                      <strong>Could not sync notes</strong>
                      <p>{loadError}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => fetchNotes()}
                  >
                    <RefreshCw size={14} />
                    <span>Retry</span>
                  </button>
                </div>
              )}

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
                      <div className="skeleton-line skeleton-line--sm" />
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
                <section
                  className={`notes-container ${
                    viewMode === "list"
                      ? "notes-container--list"
                      : "notes-container--grid"
                  }`}
                  aria-label="Notes list"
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
                </section>
              )}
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
          <CheckCircle2 size={17} />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
