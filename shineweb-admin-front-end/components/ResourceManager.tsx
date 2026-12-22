"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import AdminShell from "./AdminShell";
import { apiRequest, TOKEN_KEY } from "../lib/api";
import styles from "./manager.module.css";

type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "select"
  | "array"
  | "json";
type Field = {
  key: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  help?: string;
  defaultValue?: any;
};
type ResourceConfig = {
  key: string;
  title: string;
  description: string;
  fields: Field[];
  columns: string[];
};
type RecordItem = { _id: string; [key: string]: any };
const configs: Record<string, ResourceConfig> = {
  products: {
    key: "products",
    title: "Products",
    description: "Manage catalogue items, prices, images and availability.",
    columns: ["name", "category", "price", "active"],
    fields: [
      { key: "name", label: "Product name", required: true },
      {
        key: "slug",
        label: "URL slug",
        required: true,
        help: "Use lowercase letters, numbers and hyphens.",
      },
      {
        key: "category",
        label: "Category",
        type: "select",
        required: true,
        options: [
          "Laptops",
          "Desktops",
          "Servers",
          "Networking",
          "Software",
          "CCTV",
          "Accessories",
        ],
      },
      { key: "description", label: "Description", type: "textarea" },
      {
        key: "price",
        label: "Price (INR)",
        type: "number",
        required: true,
        defaultValue: 0,
      },
      { key: "oldPrice", label: "Previous price (INR)", type: "number" },
      { key: "rating", label: "Rating (0–5)", type: "number", defaultValue: 0 },
      {
        key: "reviews",
        label: "Review count",
        type: "number",
        defaultValue: 0,
      },
      { key: "image", label: "Image URL", required: true },
      { key: "badge", label: "Badge" },
      { key: "featured", label: "Featured product", type: "boolean" },
      { key: "active", label: "Active", type: "boolean", defaultValue: true },
    ],
  },
  services: {
    key: "services",
    title: "Services",
    description: "Create and maintain service landing pages.",
    columns: ["title", "slug", "featured", "published"],
    fields: [
      { key: "title", label: "Service title", required: true },
      { key: "slug", label: "URL slug", required: true },
      { key: "summary", label: "Summary", type: "textarea", required: true },
      { key: "description", label: "Full description", type: "textarea" },
      { key: "icon", label: "Icon name" },
      { key: "imageUrl", label: "Image URL" },
      { key: "featured", label: "Featured", type: "boolean" },
      {
        key: "published",
        label: "Published",
        type: "boolean",
        defaultValue: true,
      },
      {
        key: "sortOrder",
        label: "Sort order",
        type: "number",
        defaultValue: 0,
      },
    ],
  },
  projects: {
    key: "projects",
    title: "Projects",
    description: "Publish case studies and portfolio projects.",
    columns: ["title", "category", "status", "featured"],
    fields: [
      { key: "title", label: "Project title", required: true },
      { key: "slug", label: "URL slug", required: true },
      {
        key: "category",
        label: "Category",
        type: "select",
        required: true,
        options: ["Web Development", "Business Software", "IT Infrastructure"],
      },
      { key: "categoryLabel", label: "Category label", required: true },
      {
        key: "description",
        label: "Description",
        type: "textarea",
        required: true,
      },
      { key: "image", label: "Cover image URL" },
      { key: "tags", label: "Tags (one per line)", type: "array" },
      {
        key: "visual",
        label: "Visual type",
        type: "select",
        options: ["hospital", "bakery", "commerce", "network"],
        defaultValue: "commerce",
      },
      { key: "number", label: "Display number", defaultValue: "01" },
      { key: "href", label: "Project page URL", defaultValue: "/projects" },
      { key: "liveUrl", label: "Live website URL" },
      { key: "featured", label: "Featured", type: "boolean" },
      {
        key: "sortOrder",
        label: "Sort order",
        type: "number",
        defaultValue: 0,
      },
      {
        key: "status",
        label: "Publication status",
        type: "select",
        options: ["draft", "published"],
        defaultValue: "draft",
      },
    ],
  },
  solutions: {
    key: "solutions",
    title: "Solutions",
    description:
      "Manage dynamic solution pages and their page sections. Structured fields accept valid JSON.",
    columns: ["title", "type", "active", "order"],
    fields: [
      { key: "number", label: "Display number" },
      { key: "title", label: "Solution title", required: true },
      { key: "slug", label: "URL slug", required: true },
      {
        key: "description",
        label: "Description",
        type: "textarea",
        required: true,
      },
      { key: "href", label: "Page URL", required: true },
      { key: "icon", label: "Icon name", defaultValue: "Layers" },
      { key: "tags", label: "Tags (one per line)", type: "array" },
      {
        key: "type",
        label: "Solution type",
        type: "select",
        required: true,
        options: ["industry", "capability"],
      },
      { key: "order", label: "Sort order", type: "number", defaultValue: 0 },
      { key: "active", label: "Active", type: "boolean", defaultValue: true },
      {
        key: "hero",
        label: "Hero section (JSON)",
        type: "json",
        defaultValue: {
          eyebrow: "OUR SOLUTIONS",
          heading: "",
          subheading: "",
          image: "",
          primaryButtonText: "Request a Consultation",
          primaryButtonHref: "/contact",
          secondaryButtonText: "Explore Our Services",
          secondaryButtonHref: "/services",
        },
      },
      {
        key: "overview",
        label: "Overview section (JSON)",
        type: "json",
        defaultValue: { title: "", description: "", highlights: [] },
      },
      {
        key: "challenges",
        label: "Challenges (JSON array)",
        type: "json",
        defaultValue: [],
      },
      {
        key: "features",
        label: "Features (JSON array)",
        type: "json",
        defaultValue: [],
      },
      {
        key: "process",
        label: "Process steps (JSON array)",
        type: "json",
        defaultValue: [],
      },
      {
        key: "relatedSlugs",
        label: "Related solution slugs (one per line)",
        type: "array",
      },
      {
        key: "seo",
        label: "SEO metadata (JSON)",
        type: "json",
        defaultValue: { title: "", description: "" },
      },
    ],
  },
  blogs: {
    key: "blogs",
    title: "Blogs",
    description: "Write, edit and publish articles with SEO metadata.",
    columns: ["title", "category", "status", "isFeatured"],
    fields: [
      { key: "title", label: "Article title", required: true },
      { key: "slug", label: "URL slug", required: true },
      { key: "excerpt", label: "Excerpt", type: "textarea", required: true },
      {
        key: "content",
        label: "Article content",
        type: "textarea",
        required: true,
      },
      { key: "category", label: "Category", required: true },
      { key: "coverImage", label: "Cover image URL" },
      { key: "imageAlt", label: "Image alt text" },
      {
        key: "authorName",
        label: "Author",
        defaultValue: "Shineweb Tech Creations",
      },
      {
        key: "readingTime",
        label: "Reading time (minutes)",
        type: "number",
        defaultValue: 5,
      },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["draft", "published", "archived"],
        defaultValue: "draft",
      },
      { key: "isFeatured", label: "Featured article", type: "boolean" },
      { key: "publishedAt", label: "Published date (ISO format)" },
      { key: "tags", label: "Tags (one per line)", type: "array" },
      {
        key: "seo",
        label: "SEO metadata (JSON)",
        type: "json",
        defaultValue: { metaTitle: "", metaDescription: "", canonicalUrl: "" },
      },
    ],
  },
  industries: {
    key: "industries",
    title: "Industries",
    description: "Maintain industry pages and their display order.",
    columns: ["title", "slug", "isPublished", "sortOrder"],
    fields: [
      { key: "title", label: "Industry title", required: true },
      { key: "slug", label: "URL slug", required: true },
      {
        key: "description",
        label: "Description",
        type: "textarea",
        required: true,
      },
      { key: "image", label: "Image URL", required: true },
      { key: "number", label: "Display number", defaultValue: "01" },
      { key: "href", label: "Target URL", defaultValue: "/solutions" },
      {
        key: "isPublished",
        label: "Published",
        type: "boolean",
        defaultValue: true,
      },
      {
        key: "sortOrder",
        label: "Sort order",
        type: "number",
        defaultValue: 0,
      },
    ],
  },
  offers: {
    key: "offers",
    title: "Offers",
    description: "Control promotions and featured offers on the website.",
    columns: ["title", "highlight", "active", "priority"],
    fields: [
      { key: "title", label: "Offer title", required: true },
      { key: "highlight", label: "Highlight text" },
      {
        key: "description",
        label: "Description",
        type: "textarea",
        required: true,
      },
      { key: "eyebrow", label: "Eyebrow", defaultValue: "BUSINESS SOLUTIONS" },
      { key: "features", label: "Features (one per line)", type: "array" },
      { key: "buttonText", label: "Button text", defaultValue: "Learn more" },
      { key: "buttonLink", label: "Button URL", defaultValue: "/contact" },
      { key: "footnote", label: "Footnote" },
      { key: "active", label: "Active", type: "boolean", defaultValue: true },
      { key: "priority", label: "Priority", type: "number", defaultValue: 0 },
    ],
  },
  partners: {
    key: "partners",
    title: "Partners",
    description: "Manage partner names, logos and external links.",
    columns: ["name", "category", "status", "featured"],
    fields: [
      { key: "name", label: "Partner name", required: true },
      { key: "slug", label: "URL slug", required: true },
      { key: "category", label: "Category", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "logoUrl", label: "Logo URL" },
      { key: "websiteUrl", label: "Website URL" },
      {
        key: "sortOrder",
        label: "Sort order",
        type: "number",
        defaultValue: 0,
      },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["active", "inactive"],
        defaultValue: "active",
      },
      {
        key: "featured",
        label: "Featured",
        type: "boolean",
        defaultValue: true,
      },
    ],
  },
  testimonials: {
    key: "testimonials",
    title: "Testimonials",
    description: "Publish and organize customer reviews.",
    columns: ["name", "company", "rating", "isPublished"],
    fields: [
      { key: "name", label: "Customer name", required: true },
      { key: "role", label: "Role / designation" },
      { key: "company", label: "Company" },
      { key: "category", label: "Category", required: true },
      { key: "text", label: "Testimonial", type: "textarea", required: true },
      { key: "rating", label: "Rating (1–5)", type: "number", defaultValue: 5 },
      { key: "avatarUrl", label: "Avatar image URL" },
      {
        key: "isPublished",
        label: "Published",
        type: "boolean",
        defaultValue: false,
      },
      {
        key: "sortOrder",
        label: "Sort order",
        type: "number",
        defaultValue: 0,
      },
    ],
  },
};
function getToken() {
  return typeof window === "undefined"
    ? ""
    : localStorage.getItem(TOKEN_KEY) || "";
}
function labelValue(value: any) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
function makeInitial(config: ResourceConfig) {
  return Object.fromEntries(
    config.fields.map((f) => [
      f.key,
      f.defaultValue ??
        (f.type === "boolean"
          ? false
          : f.type === "array"
            ? []
            : f.type === "json"
              ? {}
              : ""),
    ]),
  );
}
export default function ResourceManager({ resource }: { resource: string }) {
  const config = configs[resource];
  const [items, setItems] = useState<RecordItem[]>([]);
  const [token, setToken] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<RecordItem | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const load = useCallback(
    async (t: string, q = "", p = 1) => {
      setLoading(true);
      setError("");
      try {
        const result = await apiRequest<any>(
          `/api/admin/content/${resource}?page=${p}&limit=25&search=${encodeURIComponent(q)}`,
          t,
        );
        setItems(result.data || []);
        setTotal(result.pagination?.total || 0);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load records");
      } finally {
        setLoading(false);
      }
    },
    [resource],
  );
  useEffect(() => {
    const t = getToken();
    setToken(t);
    if (t) load(t, "", 1);
  }, [load]);
  function openCreate() {
    setEditing(null);
    setForm(makeInitial(config));
    setModal(true);
    setError("");
  }
  function openEdit(item: RecordItem) {
    setEditing(item);
    const values = makeInitial(config);
    for (const field of config.fields)
      if (item[field.key] !== undefined) values[field.key] = item[field.key];
    setForm(values);
    setModal(true);
    setError("");
  }
  function updateField(key: string, value: any) {
    setForm((old) => ({ ...old, [key]: value }));
  }
  function serialize() {
    const out: Record<string, any> = {};
    for (const field of config.fields) {
      let value = form[field.key];
      if (field.type === "array" && typeof value === "string")
        value = value
          .split("\n")
          .map((x: string) => x.trim())
          .filter(Boolean);
      if (field.type === "json" && typeof value === "string") {
        try {
          value = JSON.parse(value);
        } catch {
          throw new Error(`${field.label} must contain valid JSON.`);
        }
      }
      if (field.type === "number" && value !== "" && value !== null)
        value = Number(value);
      if (field.type === "boolean") value = Boolean(value);
      if (value !== "" && value !== undefined) out[field.key] = value;
      else if (field.required) throw new Error(`${field.label} is required.`);
    }
    return out;
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = serialize();
      await apiRequest(
        `/api/admin/content/${resource}${editing ? `/${editing._id}` : ""}`,
        token,
        { method: editing ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      setNotice(
        `${config.title.slice(0, -1) || config.title} ${editing ? "updated" : "created"} successfully.`,
      );
      setModal(false);
      await load(token, search, page);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }
  async function remove(item: RecordItem) {
    if (
      !window.confirm(
        `Delete “${item.name || item.title || item.slug || "this record"}”? This action cannot be undone.`,
      )
    )
      return;
    try {
      await apiRequest(`/api/admin/content/${resource}/${item._id}`, token, {
        method: "DELETE",
      });
      setNotice("Record deleted successfully.");
      await load(token, search, page);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  }
  const heading = useMemo(() => config.title, [config.title]);
  return (
    <AdminShell title={heading} eyebrow="WEBSITE CONTENT / MANAGEMENT">
      <div className={styles.managerIntro}>
        <div>
          <p>{config.description}</p>
          <span>{total} records in database</span>
        </div>
        <button className={styles.primary} onClick={openCreate}>
          <Plus size={17} /> Add {config.title.replace(/s$/, "")}
        </button>
      </div>
      {notice && (
        <div className={styles.notice}>
          {notice}
          <button onClick={() => setNotice("")}>
            <X size={15} />
          </button>
        </div>
      )}
      {error && <div className={styles.error}>{error}</div>}
      <section className={styles.panel}>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${config.title.toLowerCase()}…`}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setPage(1);
                  load(token, search, 1);
                }
              }}
            />
          </div>
          <button
            className={styles.secondary}
            onClick={() => load(token, search, page)}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
        {loading ? (
          <div className={styles.empty}>Loading records…</div>
        ) : items.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>◇</div>
            <b>No {config.title.toLowerCase()} found</b>
            <p>Create your first record to populate this section.</p>
            <button className={styles.primary} onClick={openCreate}>
              <Plus size={16} /> Add first record
            </button>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  {config.columns.map((c) => (
                    <th key={c}>{c.replace(/([A-Z])/g, " $1")}</th>
                  ))}
                  <th>Updated</th>
                  <th className={styles.actionHead}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    {config.columns.map((col) => (
                      <td key={col}>
                        {col === "image" ||
                        col === "coverImage" ||
                        col === "logoUrl" ||
                        col === "imageUrl" ? (
                          <span className={styles.linkCell}>
                            {item[col] ? (
                              <a
                                href={item[col]}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <ExternalLink size={13} /> Open
                              </a>
                            ) : (
                              "—"
                            )}
                          </span>
                        ) : (
                          <span
                            className={
                              typeof item[col] === "boolean"
                                ? item[col]
                                  ? styles.published
                                  : styles.draft
                                : ""
                            }
                          >
                            {labelValue(item[col])}
                          </span>
                        )}
                      </td>
                    ))}
                    <td>
                      {item.updatedAt
                        ? new Date(item.updatedAt).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <button
                          onClick={() => openEdit(item)}
                          aria-label="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className={styles.delete}
                          onClick={() => remove(item)}
                          aria-label="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {total > 25 && (
          <div className={styles.pagination}>
            <span>
              Page {page} · {total} records
            </span>
            <div>
              <button
                disabled={page <= 1}
                onClick={() => {
                  const p = page - 1;
                  setPage(p);
                  load(token, search, p);
                }}
              >
                Previous
              </button>
              <button
                disabled={page * 25 >= total}
                onClick={() => {
                  const p = page + 1;
                  setPage(p);
                  load(token, search, p);
                }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
      {modal && (
        <div
          className={styles.modalBackdrop}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(false);
          }}
        >
          <form className={styles.modal} onSubmit={save}>
            <div className={styles.modalHead}>
              <div>
                <small>{editing ? "UPDATE RECORD" : "NEW RECORD"}</small>
                <h2>
                  {editing ? "Edit" : "Create"} {config.title.replace(/s$/, "")}
                </h2>
              </div>
              <button
                type="button"
                className={styles.close}
                onClick={() => setModal(false)}
              >
                <X />
              </button>
            </div>
            <div className={styles.formGrid}>
              {config.fields.map((field) => (
                <label
                  key={field.key}
                  className={`${styles.field} ${field.type === "textarea" || field.type === "json" ? styles.wide : ""}`}
                >
                  <span>
                    {field.label}
                    {field.required && <i> *</i>}
                  </span>
                  {field.type === "boolean" ? (
                    <span className={styles.checkWrap}>
                      <input
                        type="checkbox"
                        checked={Boolean(form[field.key])}
                        onChange={(e) =>
                          updateField(field.key, e.target.checked)
                        }
                      />{" "}
                      Enabled
                    </span>
                  ) : field.type === "select" ? (
                    <select
                      required={field.required}
                      value={form[field.key] ?? ""}
                      onChange={(e) => updateField(field.key, e.target.value)}
                    >
                      <option value="">Select…</option>
                      {field.options?.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      rows={5}
                      required={field.required}
                      value={form[field.key] ?? ""}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      placeholder={field.placeholder}
                    />
                  ) : field.type === "array" ? (
                    <textarea
                      rows={3}
                      value={
                        Array.isArray(form[field.key])
                          ? form[field.key].join("\n")
                          : (form[field.key] ?? "")
                      }
                      onChange={(e) => updateField(field.key, e.target.value)}
                      placeholder="One item per line"
                    />
                  ) : field.type === "json" ? (
                    <textarea
                      rows={7}
                      spellCheck={false}
                      value={
                        typeof form[field.key] === "string"
                          ? form[field.key]
                          : JSON.stringify(form[field.key] ?? {}, null, 2)
                      }
                      onChange={(e) => updateField(field.key, e.target.value)}
                      placeholder="{}"
                    />
                  ) : (
                    <input
                      type={field.type === "number" ? "number" : "text"}
                      required={field.required}
                      value={form[field.key] ?? ""}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      step={field.type === "number" ? "any" : undefined}
                    />
                  )}
                  {field.help && <small>{field.help}</small>}
                </label>
              ))}
            </div>
            {error && <div className={styles.error}>{error}</div>}
            <div className={styles.modalFoot}>
              <button
                type="button"
                className={styles.secondary}
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button className={styles.primary} disabled={saving}>
                <Save size={16} />
                {saving
                  ? "Saving…"
                  : editing
                    ? "Save changes"
                    : "Create record"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
