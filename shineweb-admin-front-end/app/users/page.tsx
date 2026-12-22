
"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  Mail,
  CalendarDays,
  Eye,
  EyeOff,
  LoaderCircle,
  UserRound,
} from "lucide-react";

import AdminShell from "../../components/AdminShell";
import { apiRequest, TOKEN_KEY } from "../../lib/api";
import styles from "./users.module.css";

/* =====================================================
   TYPES
===================================================== */

type AdminUser = {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  createdAt?: string;
};

type UserForm = {
  name: string;
  email: string;
  password: string;
  role: string;
  active: boolean;
};

type UsersResponse = {
  data?: AdminUser[];
};

const EMPTY_FORM: UserForm = {
  name: "",
  email: "",
  password: "",
  role: "admin",
  active: true,
};

/* =====================================================
   COMPONENT
===================================================== */

export default function UsersPage() {
  const [token, setToken] = useState("");

  const [items, setItems] = useState<AdminUser[]>([]);

  const [form, setForm] = useState<UserForm>(EMPTY_FORM);

  const [editing, setEditing] = useState<AdminUser | null>(null);

  const [modal, setModal] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [search, setSearch] = useState("");

  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);

  const [loading, setLoading] = useState(true);

  const [success, setSuccess] = useState("");

  /* =====================================================
     LOAD USERS
  ===================================================== */

  const load = useCallback(async (authToken: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest<UsersResponse>(
        "/api/admin/users",
        authToken
      );

      setItems(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load administrator accounts."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /* =====================================================
     INITIAL AUTHENTICATION
  ===================================================== */

  useEffect(() => {
    const authToken = localStorage.getItem(TOKEN_KEY) || "";

    setToken(authToken);

    if (authToken) {
      load(authToken);
    } else {
      setError("Authentication required. Please sign in again.");
      setLoading(false);
    }
  }, [load]);

  /* =====================================================
     SEARCH
  ===================================================== */

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return items;

    return items.filter((item) =>
      [
        item.name,
        item.email,
        item.role,
        item.active ? "active" : "disabled",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [items, search]);

  /* =====================================================
     STATISTICS
  ===================================================== */

  const activeCount = items.filter(
    (item) => item.active
  ).length;

  const disabledCount = items.length - activeCount;

  /* =====================================================
     OPEN MODAL
  ===================================================== */

  function openModal(item?: AdminUser) {
    setEditing(item || null);

    setForm(
      item
        ? {
            name: item.name,
            email: item.email,
            password: "",
            role: item.role,
            active: item.active,
          }
        : { ...EMPTY_FORM }
    );

    setError("");
    setSuccess("");
    setShowPassword(false);
    setModal(true);
  }

  function closeModal() {
    if (busy) return;

    setModal(false);
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setError("");
    setShowPassword(false);
  }

  /* =====================================================
     FORM INPUT
  ===================================================== */

  function updateForm<K extends keyof UserForm>(
    field: K,
    value: UserForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  /* =====================================================
     CREATE / UPDATE USER
  ===================================================== */

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy || !token) return;

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    if (name.length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (!editing && form.password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    if (editing && form.password && form.password.length < 12) {
      setError("New password must contain at least 12 characters.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const payload: Partial<UserForm> = {
        name,
        email,
        role: form.role,
        active: form.active,
      };

      if (form.password) {
        payload.password = form.password;
      }

      const endpoint = editing
        ? `/api/admin/users/${editing._id}`
        : "/api/admin/users";

      await apiRequest(endpoint, token, {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      setModal(false);
      setEditing(null);
      setForm({ ...EMPTY_FORM });

      setSuccess(
        editing
          ? "Administrator updated successfully."
          : "Administrator created successfully."
      );

      await load(token);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save administrator."
      );
    } finally {
      setBusy(false);
    }
  }

  /* =====================================================
     DELETE USER
  ===================================================== */

  async function removeUser(item: AdminUser) {
    const confirmed = window.confirm(
      `Are you sure you want to delete administrator "${item.name}"? This action cannot be undone.`
    );

    if (!confirmed || !token) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(
        `/api/admin/users/${item._id}`,
        token,
        {
          method: "DELETE",
        }
      );

      setSuccess("Administrator deleted successfully.");

      await load(token);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete administrator."
      );
    }
  }

  /* =====================================================
     REFRESH
  ===================================================== */

  function refreshUsers() {
    if (token) {
      setSuccess("");
      load(token);
    }
  }

  /* =====================================================
     UI
  ===================================================== */

  return (
    <AdminShell
      title="Admin users"
      eyebrow="SYSTEM / ACCESS CONTROL"
    >
      <div className={styles.page}>

        {/* PAGE HEADER */}

        <div className={styles.intro}>
          <div>
            <div className={styles.titleRow}>
              <div className={styles.titleIcon}>
                <ShieldCheck size={21} />
              </div>

              <div>
                <h2>Administrator management</h2>
                <p>
                  Manage administrator accounts and access permissions.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            className={styles.addButton}
            onClick={() => openModal()}
          >
            <Plus size={17} />
            Add administrator
          </button>
        </div>

        {/* NOTIFICATIONS */}

        {error && !modal && (
          <div className={styles.error}>
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className={styles.success}>
            <ShieldCheck size={17} />
            <span>{success}</span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <div className={styles.statsGrid}>

          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <Users size={20} />
            </div>

            <div>
              <span>Total administrators</span>
              <strong>{items.length}</strong>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.greenIcon}`}>
              <ShieldCheck size={20} />
            </div>

            <div>
              <span>Active accounts</span>
              <strong>{activeCount}</strong>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.redIcon}`}>
              <UserRound size={20} />
            </div>

            <div>
              <span>Disabled accounts</span>
              <strong>{disabledCount}</strong>
            </div>
          </div>

        </div>

        {/* USERS PANEL */}

        <section className={styles.panel}>

          <div className={styles.panelHeader}>
            <div>
              <h3>Administrator accounts</h3>
              <p>
                View and manage all registered administrators.
              </p>
            </div>

            <button
              type="button"
              className={styles.refreshButton}
              onClick={refreshUsers}
              disabled={loading}
              aria-label="Refresh users"
            >
              <RefreshCw
                size={16}
                className={loading ? styles.spinning : ""}
              />
            </button>
          </div>

          {/* TOOLBAR */}

          <div className={styles.toolbar}>

            <div className={styles.searchBox}>
              <Search size={17} />

              <input
                type="search"
                placeholder="Search name, email or role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search administrators"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <span className={styles.resultCount}>
              {filteredItems.length} of {items.length} users
            </span>

          </div>

          {/* TABLE */}

          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  <th>Administrator</th>
                  <th>Email address</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan={6}>
                      <div className={styles.loading}>
                        <LoaderCircle size={22} />
                        Loading administrators...
                      </div>
                    </td>
                  </tr>
                ) : filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className={styles.empty}>
                        <div className={styles.emptyIcon}>
                          <Users size={25} />
                        </div>

                        <strong>
                          {search
                            ? "No matching administrators"
                            : "No administrators found"}
                        </strong>

                        <p>
                          {search
                            ? "Try searching with a different name or email."
                            : "Create your first administrator account to get started."}
                        </p>

                        {!search && (
                          <button
                            type="button"
                            className={styles.addButton}
                            onClick={() => openModal()}
                          >
                            <Plus size={16} />
                            Add administrator
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item._id}>

                      <td>
                        <div className={styles.userCell}>
                          <div className={styles.avatar}>
                            {item.name.charAt(0).toUpperCase()}
                          </div>

                          <div className={styles.userInfo}>
                            <strong>{item.name}</strong>
                            <span>Administrator</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className={styles.emailCell}>
                          <Mail size={14} />
                          {item.email}
                        </div>
                      </td>

                      <td>
                        <span className={styles.role}>
                          <ShieldCheck size={12} />
                          {item.role}
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            item.active
                              ? styles.active
                              : styles.inactive
                          }
                        >
                          <span />
                          {item.active ? "Active" : "Disabled"}
                        </span>
                      </td>

                      <td>
                        <div className={styles.dateCell}>
                          <CalendarDays size={14} />

                          {item.createdAt
                            ? new Date(
                                item.createdAt
                              ).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "—"}
                        </div>
                      </td>

                      <td>
                        <div className={styles.actions}>

                          <button
                            type="button"
                            onClick={() => openModal(item)}
                            aria-label={`Edit ${item.name}`}
                            title="Edit administrator"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            className={styles.deleteButton}
                            onClick={() => removeUser(item)}
                            aria-label={`Delete ${item.name}`}
                            title="Delete administrator"
                          >
                            <Trash2 size={15} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))
                )}

              </tbody>
            </table>
          </div>

          {/* TABLE FOOTER */}

          <div className={styles.panelFooter}>
            <span>
              Showing {filteredItems.length} administrator
              {filteredItems.length !== 1 ? "s" : ""}
            </span>

            <span className={styles.footerSecure}>
              <ShieldCheck size={14} />
              Secure access management
            </span>
          </div>

        </section>

        {/* CREATE / EDIT MODAL */}

        {modal && (
          <div
            className={styles.backdrop}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <form
              className={styles.modal}
              onSubmit={submit}
              aria-labelledby="user-modal-title"
            >

              {/* MODAL HEADER */}

              <header className={styles.modalHeader}>
                <div className={styles.modalTitleIcon}>
                  {editing ? (
                    <Pencil size={20} />
                  ) : (
                    <Plus size={21} />
                  )}
                </div>

                <div className={styles.modalHeading}>
                  <h2 id="user-modal-title">
                    {editing
                      ? "Edit administrator"
                      : "Create administrator"}
                  </h2>

                  <p>
                    {editing
                      ? "Update administrator account information."
                      : "Add a new administrator to your website."}
                  </p>
                </div>

                <button
                  type="button"
                  className={styles.closeButton}
                  onClick={closeModal}
                  disabled={busy}
                  aria-label="Close modal"
                >
                  <X size={19} />
                </button>
              </header>

              {/* MODAL FORM */}

              <div className={styles.formBody}>

                <div className={styles.formField}>
                  <label htmlFor="user-name">
                    Full name <span>*</span>
                  </label>

                  <input
                    id="user-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Enter full name"
                    value={form.name}
                    onChange={(e) =>
                      updateForm("name", e.target.value)
                    }
                    disabled={busy}
                  />
                </div>

                <div className={styles.formField}>
                  <label htmlFor="user-email">
                    Email address <span>*</span>
                  </label>

                  <input
                    id="user-email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    placeholder="admin@shinewebtechcreations.in"
                    value={form.email}
                    onChange={(e) =>
                      updateForm("email", e.target.value)
                    }
                    disabled={busy}
                  />
                </div>

                <div className={styles.formField}>
                  <label htmlFor="user-password">
                    Password {!editing && <span>*</span>}
                  </label>

                  <div className={styles.passwordField}>
                    <input
                      id="user-password"
                      type={showPassword ? "text" : "password"}
                      required={!editing}
                      minLength={12}
                      autoComplete="new-password"
                      placeholder={
                        editing
                          ? "Leave blank to keep current password"
                          : "Minimum 12 characters"
                      }
                      value={form.password}
                      onChange={(e) =>
                        updateForm("password", e.target.value)
                      }
                      disabled={busy}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((previous) => !previous)
                      }
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      disabled={busy}
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  <small>
                    {editing
                      ? "Only enter a password if you want to change it."
                      : "Use a strong password with at least 12 characters."}
                  </small>
                </div>

                <div className={styles.formField}>
                  <label htmlFor="user-role">Administrator role</label>

                  <select
                    id="user-role"
                    value={form.role}
                    onChange={(e) =>
                      updateForm("role", e.target.value)
                    }
                    disabled
                  >
                    <option value="admin">Administrator</option>
                  </select>

                  <small>
                    Additional roles require corresponding backend permissions.
                  </small>
                </div>

                <label className={styles.activeToggle}>
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) =>
                      updateForm("active", e.target.checked)
                    }
                    disabled={busy}
                  />

                  <span className={styles.toggleVisual} />

                  <span className={styles.toggleText}>
                    <strong>Account active</strong>
                    <small>
                      Allow this administrator to access the admin panel.
                    </small>
                  </span>
                </label>

                {error && (
                  <div className={styles.error}>
                    {error}
                  </div>
                )}

              </div>

              {/* MODAL FOOTER */}

              <footer className={styles.modalFooter}>

                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={closeModal}
                  disabled={busy}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.saveButton}
                  disabled={busy}
                >
                  {busy ? (
                    <>
                      <LoaderCircle
                        size={16}
                        className={styles.spinning}
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      {editing ? "Update administrator" : "Create administrator"}
                    </>
                  )}
                </button>

              </footer>

            </form>
          </div>
        )}

      </div>
    </AdminShell>
  );
}
