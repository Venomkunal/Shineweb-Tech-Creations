"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Inbox,
  Package,
  BriefcaseBusiness,
  FolderKanban,
  Newspaper,
  Layers3,
  RefreshCw,
} from "lucide-react";
import AdminShell from "../../components/AdminShell";
import { apiRequest, TOKEN_KEY } from "../../lib/api";
import styles from "./dashboard.module.css";
type Data = { counts: Record<string, number>; recentEnquiries: any[] };
const modules = [
  ["Products", "products", Package],
  ["Services", "services", BriefcaseBusiness],
  ["Projects", "projects", FolderKanban],
  ["Solutions", "solutions", Layers3],
  ["Blogs", "blogs", Newspaper],
] as const;
export default function Dashboard() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    setBusy(true);
    try {
      const token = localStorage.getItem(TOKEN_KEY) || "";
      const result = await apiRequest<any>("/api/admin/overview", token);
      setData(result.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load overview");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <AdminShell title="Dashboard overview" eyebrow="YOUR BUSINESS AT A GLANCE">
      <div className={styles.welcome}>
        <div>
          <small>OVERVIEW</small>
          <h2>Welcome to your workspace.</h2>
          <p>Monitor your website content and incoming customer requests.</p>
        </div>
        <button onClick={load} disabled={busy}>
          <RefreshCw size={15} />
          {busy ? "Refreshing…" : "Refresh data"}
        </button>
      </div>
      {error && <div className={styles.error}>{error}</div>}
      <div className={styles.stats}>
        {[
          ["Enquiries", data?.counts.enquiries ?? "—", Inbox],
          ["New enquiries", data?.counts.newEnquiries ?? "—", Inbox],
          ["Products", data?.counts.products ?? "—", Package],
          ["Services", data?.counts.services ?? "—", BriefcaseBusiness],
          ["Projects", data?.counts.projects ?? "—", FolderKanban],
          ["Blog articles", data?.counts.blogs ?? "—", Newspaper],
        ].map(([label, value, Icon]: any) => (
          <article key={label}>
            <div>
              <span>{label}</span>
              <Icon size={18} />
            </div>
            <b>{value}</b>
            <small>Database records</small>
          </article>
        ))}
      </div>
      <div className={styles.columns}>
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <div>
              <h3>Recent enquiries</h3>
              <p>Latest customer messages</p>
            </div>
            <Link href="/enquiries">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          {!data?.recentEnquiries?.length ? (
            <div className={styles.empty}>No enquiries received yet.</div>
          ) : (
            <div className={styles.leads}>
              {data.recentEnquiries.map((item: any) => (
                <div key={item._id}>
                  <div className={styles.leadAvatar}>
                    {String(item.name || "?")
                      .slice(0, 1)
                      .toUpperCase()}
                  </div>
                  <div className={styles.leadText}>
                    <b>{item.name}</b>
                    <small>{item.service || item.subject || item.email}</small>
                  </div>
                  <span
                    className={`${styles.status} ${styles[item.status] || ""}`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <div>
              <h3>Website content</h3>
              <p>Manage each section separately</p>
            </div>
          </div>
          <div className={styles.moduleList}>
            {modules.map(([label, href, Icon]) => (
              <Link href={`/${href}`} key={href}>
                <Icon size={17} />
                <span>{label}</span>
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
