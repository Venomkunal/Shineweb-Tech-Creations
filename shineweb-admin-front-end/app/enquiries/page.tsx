
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  Activity, CalendarClock, Download, Filter, Mail, MessageSquare,
  Pencil, Plus, RefreshCw, Search, Trash2, Users, X, Save,
} from "lucide-react";

import AdminShell from "../../components/AdminShell";
import { apiRequest, TOKEN_KEY } from "../../lib/api";
import styles from "./enquiries.module.css";

type Status = "new" | "contacted" | "qualified" | "won" | "lost";
type Source = "contact" | "quotation";
type Priority = "low" | "normal" | "high" | "urgent";

type Enquiry = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service?: string;
  subject?: string;
  message: string;
  status: Status;
  source: Source;
  priority?: Priority;
  budget?: string;
  timeline?: string;
  adminNotes?: string;
  followUpAt?: string | null;
  createdAt: string;
};

type FormValues = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  subject: string;
  message: string;
  status: Status;
  source: Source;
  priority: Priority;
  budget: string;
  timeline: string;
  adminNotes: string;
  followUpAt: string;
};

type Pagination = {
  page: number;
  pages: number;
  total: number;
};

const statuses: Status[] = [
  "new", "contacted", "qualified", "won", "lost",
];

const blank: FormValues = {
  name: "",
  email: "",
  phone: "",
  company: "",
  service: "",
  subject: "",
  message: "",
  status: "new",
  source: "contact",
  priority: "normal",
  budget: "",
  timeline: "",
  adminNotes: "",
  followUpAt: "",
};

const dateLabel = (value?: string | null) =>
  value ? new Date(value).toLocaleString("en-IN") : "Not scheduled";

function exportCsv(items: Enquiry[]) {
  const columns: (keyof Enquiry)[] = [
    "name", "email", "phone", "company", "service",
    "source", "status", "priority", "budget", "timeline",
    "message", "adminNotes", "createdAt",
  ];

  const escape = (value: unknown) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const csv = [
    columns.join(","),
    ...items.map((item) =>
      columns.map((key) => escape(item[key])).join(",")
    ),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `shineweb-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function EnquiriesPage() {
  const [token, setToken] = useState("");
  const [items, setItems] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [source, setSource] = useState("all");
  const [priority, setPriority] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    pages: 1,
    total: 0,
  });

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Enquiry | null>(null);
  const [form, setForm] = useState<FormValues>(blank);

  const load = useCallback(async (authToken: string) => {
    if (!authToken) return;

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });

      if (status !== "all") params.set("status", status);
      if (source !== "all") params.set("source", source);
      if (priority !== "all") params.set("priority", priority);
      if (search.trim()) params.set("search", search.trim());

      const result = await apiRequest<any>(
        `/api/admin/enquiries?${params.toString()}`,
        authToken
      );

      setItems(Array.isArray(result.data) ? result.data : []);
      setPagination(result.pagination || {
        page: 1,
        pages: 1,
        total: 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load enquiries.");
    } finally {
      setLoading(false);
    }
  }, [page, status, source, priority, search]);

  useEffect(() => {
    const authToken = localStorage.getItem(TOKEN_KEY) || "";
    setToken(authToken);
    if (authToken) void load(authToken);
  }, [load]);

  const stats = useMemo(() => ({
    total: pagination.total,
    loaded: items.length,
    new: items.filter((x) => x.status === "new").length,
    quotations: items.filter((x) => x.source === "quotation").length,
    contacts: items.filter((x) => x.source === "contact").length,
  }), [items, pagination.total]);

  function openEditor(item?: Enquiry) {
    setEditing(item || null);

    if (!item) {
      setForm({ ...blank });
    } else {
      setForm({
        name: item.name,
        email: item.email,
        phone: item.phone || "",
        company: item.company || "",
        service: item.service || "",
        subject: item.subject || "",
        message: item.message,
        status: item.status,
        source: item.source,
        priority: item.priority || "normal",
        budget: item.budget || "",
        timeline: item.timeline || "",
        adminNotes: item.adminNotes || "",
        followUpAt: item.followUpAt
          ? item.followUpAt.slice(0, 10)
          : "",
      });
    }

    setError("");
    setModal(true);
  }

  function updateField<K extends keyof FormValues>(
    key: K,
    value: FormValues[K]
  ) {
    setForm((old) => ({ ...old, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || saving) return;

    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        followUpAt: form.followUpAt || null,
      };

      await apiRequest(
        `/api/admin/enquiries${editing ? `/${editing._id}` : ""}`,
        token,
        {
          method: editing ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setModal(false);
      await load(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save enquiry.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: Enquiry) {
    if (!token || !window.confirm(`Delete the enquiry from ${item.name}?`)) {
      return;
    }

    try {
      await apiRequest(
        `/api/admin/enquiries/${item._id}`,
        token,
        { method: "DELETE" }
      );
      await load(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  }

  return (
    <AdminShell title="Customer enquiries" eyebrow="WORKSPACE / SALES CRM">
      <div className={styles.page}>
        <div className={styles.heading}>
          <div>
            <span className={styles.kicker}>CUSTOMER RELATIONSHIP MANAGEMENT</span>
            <h2>Enquiry management</h2>
            <p>Manage incoming leads, quotation requests and customer follow-ups.</p>
          </div>

          <div className={styles.actions}>
            <button onClick={() => void load(token)} disabled={loading}>
              <RefreshCw size={16}/> Refresh
            </button>
            <button onClick={() => exportCsv(items)}>
              <Download size={16}/> Export loaded records
            </button>
            <button className={styles.primary} onClick={() => openEditor()}>
              <Plus size={16}/> New enquiry
            </button>
          </div>
        </div>

        {error && !modal && <div className={styles.error}>{error}</div>}

        <div className={styles.stats}>
          <article><span><Users size={16}/> Total records</span><strong>{stats.total}</strong></article>
          <article><span><Activity size={16}/> New on this page</span><strong>{stats.new}</strong></article>
          <article><span><FileIcon/> Quotations on this page</span><strong>{stats.quotations}</strong></article>
          <article><span><MessageSquare size={16}/> Contacts on this page</span><strong>{stats.contacts}</strong></article>
        </div>

        <section className={styles.panel}>
          <div className={styles.toolbar}>
            <div className={styles.search}>
              <Search size={17}/>
              <input
                value={search}
                onChange={(e) => { setPage(1); setSearch(e.target.value); }}
                placeholder="Search customer, email, company or service..."
              />
            </div>

            <div className={styles.filters}>
              <Filter size={16}/>
              <select value={source} onChange={(e) => {setPage(1);setSource(e.target.value);}}>
                <option value="all">All sources</option>
                <option value="contact">Contact</option>
                <option value="quotation">Quotation</option>
              </select>
              <select value={status} onChange={(e) => {setPage(1);setStatus(e.target.value);}}>
                <option value="all">All statuses</option>
                {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={priority} onChange={(e) => {setPage(1);setPriority(e.target.value);}}>
                <option value="all">All priorities</option>
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className={styles.empty}>Loading enquiries...</div>
          ) : !items.length ? (
            <div className={styles.empty}>
              <MessageSquare size={30}/>
              <h3>No enquiries found</h3>
              <p>Try changing your filters or add a new enquiry.</p>
            </div>
          ) : (
            <div className={styles.list}>
              {items.map((item) => (
                <article className={styles.card} key={item._id}>
                  <div className={styles.cardTop}>
                    <div className={styles.customer}>
                      <div className={styles.avatar}>{item.name.slice(0,1).toUpperCase()}</div>
                      <div>
                        <h3>{item.name}</h3>
                        <p><Mail size={13}/> {item.email}</p>
                        <small>{item.company || "Individual customer"} {item.phone ? `· ${item.phone}` : ""}</small>
                      </div>
                    </div>
                    <time>{dateLabel(item.createdAt)}</time>
                  </div>

                  <div className={styles.badges}>
                    <span className={`${styles.badge} ${styles[item.status]}`}>{item.status}</span>
                    <span className={styles.source}>{item.source}</span>
                    <span className={`${styles.priority} ${styles[item.priority || "normal"]}`}>{item.priority || "normal"} priority</span>
                  </div>

                  <div className={styles.details}>
                    <strong>{item.service || item.subject || "General enquiry"}</strong>
                    <p>{item.message}</p>
                    <div className={styles.meta}>
                      <span>Budget: {item.budget || "Not specified"}</span>
                      <span>Timeline: {item.timeline || "Not specified"}</span>
                      <span><CalendarClock size={13}/> Follow-up: {dateLabel(item.followUpAt)}</span>
                    </div>
                  </div>

                  {item.adminNotes && (
                    <div className={styles.notes}>
                      <b>Internal notes</b>
                      <p>{item.adminNotes}</p>
                    </div>
                  )}

                  <div className={styles.cardActions}>
                    <button onClick={() => openEditor(item)}><Pencil size={14}/> Edit / Follow up</button>
                    <button className={styles.danger} onClick={() => void remove(item)}><Trash2 size={14}/> Delete</button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <footer className={styles.pagination}>
            <span>
              Page {pagination.page} of {Math.max(1, pagination.pages)} · {pagination.total} records
            </span>
            <div>
              <button disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>Previous</button>
              <button disabled={page >= pagination.pages || loading} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </footer>
        </section>
      </div>

      {modal && (
        <div className={styles.backdrop} onMouseDown={(e) => {
          if (e.target === e.currentTarget && !saving) setModal(false);
        }}>
          <form className={styles.modal} onSubmit={submit}>
            <header>
              <div>
                <span>{editing ? "UPDATE CUSTOMER RECORD" : "CREATE CUSTOMER RECORD"}</span>
                <h2>{editing ? "Edit enquiry" : "New enquiry"}</h2>
              </div>
              <button type="button" onClick={() => setModal(false)} disabled={saving}><X/></button>
            </header>

            <div className={styles.formGrid}>
              <label>Customer name *
                <input required minLength={2} maxLength={100} value={form.name} onChange={(e)=>updateField("name",e.target.value)}/>
              </label>
              <label>Email *
                <input type="email" required value={form.email} onChange={(e)=>updateField("email",e.target.value)}/>
              </label>
              <label>Phone
                <input value={form.phone} onChange={(e)=>updateField("phone",e.target.value)}/>
              </label>
              <label>Company
                <input value={form.company} onChange={(e)=>updateField("company",e.target.value)}/>
              </label>
              <label>Service
                <input value={form.service} onChange={(e)=>updateField("service",e.target.value)}/>
              </label>
              <label>Source
                <select value={form.source} onChange={(e)=>updateField("source",e.target.value as Source)}>
                  <option value="contact">Contact</option>
                  <option value="quotation">Quotation</option>
                </select>
              </label>
              <label>Status
                <select value={form.status} onChange={(e)=>updateField("status",e.target.value as Status)}>
                  {statuses.map(s=><option key={s}>{s}</option>)}
                </select>
              </label>
              <label>Priority
                <select value={form.priority} onChange={(e)=>updateField("priority",e.target.value as Priority)}>
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </label>
              <label>Budget
                <input value={form.budget} onChange={(e)=>updateField("budget",e.target.value)}/>
              </label>
              <label>Timeline
                <input value={form.timeline} onChange={(e)=>updateField("timeline",e.target.value)}/>
              </label>
              <label>Follow-up date
                <input type="date" value={form.followUpAt} onChange={(e)=>updateField("followUpAt",e.target.value)}/>
              </label>
              <label>Subject
                <input value={form.subject} onChange={(e)=>updateField("subject",e.target.value)}/>
              </label>
              <label className={styles.wide}>Customer message *
                <textarea required minLength={10} rows={4} value={form.message} onChange={(e)=>updateField("message",e.target.value)}/>
              </label>
              <label className={styles.wide}>Private admin notes
                <textarea rows={3} value={form.adminNotes} onChange={(e)=>updateField("adminNotes",e.target.value)}/>
              </label>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            <footer>
              <button type="button" onClick={()=>setModal(false)} disabled={saving}>Cancel</button>
              <button className={styles.primary} disabled={saving}>
                <Save size={15}/>{saving ? "Saving..." : "Save enquiry"}
              </button>
            </footer>
          </form>
        </div>
      )}
    </AdminShell>
  );
}

function FileIcon() {
  return <MessageSquare size={16}/>;
}
