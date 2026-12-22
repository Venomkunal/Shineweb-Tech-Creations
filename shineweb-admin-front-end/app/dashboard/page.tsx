
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  FileText,
  FolderKanban,
  Inbox,
  Layers3,
  MessageSquare,
  Newspaper,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Tags,
  Users,
  Factory,
  Handshake,
  MessageSquareQuote,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import AdminShell from "../../components/AdminShell";
import { apiRequest, TOKEN_KEY } from "../../lib/api";
import styles from "./dashboard.module.css";

type EnquiryStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "won"
  | "lost";

type Enquiry = {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  service?: string;
  subject?: string;
  message?: string;
  status?: EnquiryStatus;
  createdAt?: string;
};

type TrendPoint = {
  date?: string;
  month?: string;
  label: string;
  total: number;
};

type DashboardData = {
  generatedAt: string;
  counts: {
    enquiries: number;
    newEnquiries: number;
    contactedEnquiries: number;
    qualifiedEnquiries: number;
    wonEnquiries: number;
    lostEnquiries: number;
    products: number;
    services: number;
    projects: number;
    solutions: number;
    blogs: number;
    industries: number;
    offers: number;
    partners: number;
    testimonials: number;
    totalContent: number;
  };
  enquiryStatuses: Record<string, number>;
  analytics: {
    conversionRate: number;
    totalLast7Days: number;
    dailyTrend: TrendPoint[];
    monthlyTrend: TrendPoint[];
  };
  recentEnquiries: Enquiry[];
};

type ApiResponse = {
  success: boolean;
  data: DashboardData;
};

type Module = {
  label: string;
  href: string;
  countKey: keyof DashboardData["counts"];
  icon: LucideIcon;
  description: string;
};

const modules: Module[] = [
  {
    label: "Products",
    href: "/products",
    countKey: "products",
    icon: Package,
    description: "Product catalogue",
  },
  {
    label: "Services",
    href: "/services",
    countKey: "services",
    icon: BriefcaseBusiness,
    description: "Service pages",
  },
  {
    label: "Projects",
    href: "/projects",
    countKey: "projects",
    icon: FolderKanban,
    description: "Portfolio projects",
  },
  {
    label: "Solutions",
    href: "/solutions",
    countKey: "solutions",
    icon: Layers3,
    description: "Solution pages",
  },
  {
    label: "Blogs",
    href: "/blogs",
    countKey: "blogs",
    icon: Newspaper,
    description: "Articles and updates",
  },
  {
    label: "Industries",
    href: "/industries",
    countKey: "industries",
    icon: Factory,
    description: "Industry pages",
  },
  {
    label: "Offers",
    href: "/offers",
    countKey: "offers",
    icon: Tags,
    description: "Promotions and offers",
  },
  {
    label: "Partners",
    href: "/partners",
    countKey: "partners",
    icon: Handshake,
    description: "Business partners",
  },
  {
    label: "Testimonials",
    href: "/testimonials",
    countKey: "testimonials",
    icon: MessageSquareQuote,
    description: "Customer feedback",
  },
];

const statusLabels: EnquiryStatus[] = [
  "new",
  "contacted",
  "qualified",
  "won",
  "lost",
];

const statusNames: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  won: "Won",
  lost: "Lost",
};

function getStatus(value?: string): EnquiryStatus {
  return statusLabels.includes(value as EnquiryStatus)
    ? (value as EnquiryStatus)
    : "new";
}

function formatDate(value?: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getInitials(name?: string) {
  if (!name?.trim()) return "?";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  href,
  tone,
}: {
  label: string;
  value: number | undefined;
  description: string;
  icon: LucideIcon;
  href: string;
  tone: string;
}) {
  return (
    <Link href={href} className={styles.statCard}>
      <div className={styles.statTop}>
        <div className={`${styles.statIcon} ${styles[tone]}`}>
          <Icon size={19} />
        </div>
        <ArrowUpRight size={16} className={styles.statArrow} />
      </div>

      <strong>{value ?? "—"}</strong>
      <span>{label}</span>
      <small>{description}</small>
    </Link>
  );
}

function TrendChart({
  title,
  description,
  data,
  mode,
}: {
  title: string;
  description: string;
  data: TrendPoint[];
  mode: "daily" | "monthly";
}) {
  const max = Math.max(1, ...data.map((item) => item.total));

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <span className={styles.chartLegend}>
          <i />
          Enquiries
        </span>
      </div>

      {data.length === 0 ? (
        <div className={styles.chartEmpty}>
          No trend data available yet.
        </div>
      ) : (
        <div className={styles.chart}>
          {data.map((item, index) => {
            const height = Math.max(
              item.total > 0 ? 7 : 3,
              (item.total / max) * 100
            );

            return (
              <div className={styles.chartColumn} key={`${item.label}-${index}`}>
                <div className={styles.barArea}>
                  <span className={styles.barValue}>
                    {item.total}
                  </span>
                  <div
                    className={`${styles.bar} ${
                      mode === "monthly" ? styles.monthBar : ""
                    }`}
                    style={{ height: `${height}%` }}
                    title={`${item.label}: ${item.total} enquiries`}
                  />
                </div>
                <span className={styles.barLabel}>{item.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const token = localStorage.getItem(TOKEN_KEY) || "";

      if (!token) {
        throw new Error("Admin session not found. Please sign in again.");
      }

      const result = await apiRequest<ApiResponse>(
        "/api/admin/overview",
        token
      );

      if (!result?.success || !result.data) {
        throw new Error("The dashboard returned an invalid response.");
      }

      setData(result.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard."
      );
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredEnquiries = useMemo(() => {
    const items = data?.recentEnquiries ?? [];
    const keyword = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !keyword ||
        [
          item.name,
          item.email,
          item.phone,
          item.company,
          item.service,
          item.subject,
        ].some((value) =>
          String(value || "").toLowerCase().includes(keyword)
        );

      const matchesStatus =
        statusFilter === "all" ||
        getStatus(item.status) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [data, search, statusFilter]);

  const counts = data?.counts;
  const analytics = data?.analytics;

  const totalStatusCount = statusLabels.reduce(
    (sum, status) =>
      sum + (data?.enquiryStatuses?.[status] ?? 0),
    0
  );

  return (
    <AdminShell
      title="Dashboard overview"
      eyebrow="SHINEWEB / ADMINISTRATION"
    >
      <div className={styles.dashboard}>

        {/* WELCOME */}

        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <div className={styles.heroEyebrow}>
              <Sparkles size={14} />
              BUSINESS CONTROL CENTRE
            </div>

            <h2>Your business, at a glance.</h2>

            <p>
              Monitor enquiries, track website activity, and manage
              every section of your Shineweb website from one place.
            </p>

            <div className={styles.heroMeta}>
              <span>
                <ShieldCheck size={14} />
                Secure admin workspace
              </span>
              <span>
                <Activity size={14} />
                Live database statistics
              </span>
            </div>
          </div>

          <div className={styles.heroActions}>
            <div className={styles.updated}>
              <span>LAST UPDATED</span>
              <strong>
                {lastUpdated
                  ? lastUpdated.toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "—"}
              </strong>
            </div>

            <button
              type="button"
              className={styles.refreshButton}
              onClick={() => void load()}
              disabled={busy}
            >
              <RefreshCw
                size={15}
                className={busy ? styles.spin : ""}
              />
              {busy ? "Refreshing" : "Refresh data"}
            </button>
          </div>
        </section>

        {error && (
          <div className={styles.error}>
            <Bell size={17} />
            <span>{error}</span>
            <button type="button" onClick={() => void load()}>
              Retry
            </button>
          </div>
        )}

        {/* KPI CARDS */}

        <section className={styles.section}>
          <div className={styles.sectionTitle}>
            <div>
              <span>PERFORMANCE</span>
              <h3>Business overview</h3>
              <p>Current records from your database.</p>
            </div>
          </div>

          <div className={styles.statsGrid}>
            <StatCard
              label="Total enquiries"
              value={counts?.enquiries}
              description="All customer requests"
              icon={Inbox}
              href="/enquiries"
              tone="cyan"
            />

            <StatCard
              label="New enquiries"
              value={counts?.newEnquiries}
              description="Awaiting follow-up"
              icon={Bell}
              href="/enquiries"
              tone="orange"
            />

            <StatCard
              label="Qualified enquiries"
              value={counts?.qualifiedEnquiries}
              description="Potential opportunities"
              icon={CheckCircle2}
              href="/enquiries"
              tone="green"
            />

            <StatCard
              label="Won enquiries"
              value={counts?.wonEnquiries}
              description="Converted enquiries"
              icon={ArrowUpRight}
              href="/enquiries"
              tone="purple"
            />

            <StatCard
              label="Website content"
              value={counts?.totalContent}
              description="Across all modules"
              icon={Layers3}
              href="/products"
              tone="blue"
            />

            <StatCard
              label="Conversion rate"
              value={undefined}
              description={`${analytics?.conversionRate ?? 0}% won enquiries`}
              icon={Activity}
              href="/enquiries"
              tone="pink"
            />
          </div>
        </section>

        {/* CHARTS */}

        <section className={styles.chartGrid}>
          <TrendChart
            title="Weekly enquiry activity"
            description="Enquiries received during the last seven days."
            data={analytics?.dailyTrend ?? []}
            mode="daily"
          />

          <TrendChart
            title="Monthly enquiry activity"
            description="Enquiries received over the last six months."
            data={analytics?.monthlyTrend ?? []}
            mode="monthly"
          />
        </section>

        {/* STATUS PIPELINE */}

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h3>Enquiry pipeline</h3>
              <p>Distribution of enquiries by current status.</p>
            </div>

            <Link href="/enquiries" className={styles.textLink}>
              Manage enquiries <ArrowRight size={14} />
            </Link>
          </div>

          <div className={styles.pipeline}>
            {statusLabels.map((status) => {
              const value = data?.enquiryStatuses?.[status] ?? 0;
              const percentage =
                totalStatusCount > 0
                  ? (value / totalStatusCount) * 100
                  : 0;

              return (
                <div className={styles.pipelineItem} key={status}>
                  <div className={styles.pipelineTop}>
                    <span className={styles.pipelineName}>
                      <i className={styles[`${status}Dot`]} />
                      {statusNames[status]}
                    </span>
                    <strong>{value}</strong>
                  </div>

                  <div className={styles.progressTrack}>
                    <div
                      className={styles[`${status}Progress`]}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <small>{percentage.toFixed(1)}% of enquiries</small>
                </div>
              );
            })}
          </div>

          <div className={styles.pipelineFooter}>
            <span>Total tracked enquiries</span>
            <strong>{totalStatusCount}</strong>
          </div>
        </section>

        {/* LOWER CONTENT */}

        <div className={styles.lowerGrid}>

          {/* RECENT ENQUIRIES */}

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <span className={styles.panelEyebrow}>
                  CUSTOMER ACTIVITY
                </span>
                <h3>Recent enquiries</h3>
                <p>Latest eight customer requests.</p>
              </div>

              <Link href="/enquiries" className={styles.textLink}>
                View all <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className={styles.filters}>
              <div className={styles.searchBox}>
                <Search size={15} />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search enquiries..."
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                aria-label="Filter enquiries by status"
              >
                <option value="all">All statuses</option>
                {statusLabels.map((status) => (
                  <option key={status} value={status}>
                    {statusNames[status]}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.enquiryList}>
              {!data && busy ? (
                <div className={styles.empty}>Loading enquiries...</div>
              ) : filteredEnquiries.length === 0 ? (
                <div className={styles.empty}>
                  <Inbox size={28} />
                  <strong>No enquiries found</strong>
                  <span>Try changing your search or filter.</span>
                  {(search || statusFilter !== "all") && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setStatusFilter("all");
                      }}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                filteredEnquiries.map((item) => {
                  const status = getStatus(item.status);

                  return (
                    <Link
                      href="/enquiries"
                      className={styles.enquiryRow}
                      key={item._id}
                    >
                      <div className={styles.avatar}>
                        {getInitials(item.name)}
                      </div>

                      <div className={styles.enquiryInfo}>
                        <strong>{item.name || "Unknown customer"}</strong>
                        <span>
                          {item.service ||
                            item.subject ||
                            item.email ||
                            "General enquiry"}
                        </span>
                        <small>{formatDate(item.createdAt)}</small>
                      </div>

                      <span
                        className={`${styles.status} ${styles[`status_${status}`]}`}
                      >
                        {statusNames[status]}
                      </span>

                      <ArrowUpRight
                        size={15}
                        className={styles.rowArrow}
                      />
                    </Link>
                  );
                })
              )}
            </div>

            <div className={styles.panelFooter}>
              <span>
                Showing {filteredEnquiries.length} of{" "}
                {data?.recentEnquiries.length ?? 0} recent records
              </span>
              <Link href="/enquiries">
                Open enquiry manager <ArrowRight size={13} />
              </Link>
            </div>
          </section>

          {/* WEBSITE MODULES */}

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <span className={styles.panelEyebrow}>
                  WEBSITE MANAGEMENT
                </span>
                <h3>Content modules</h3>
                <p>Manage your website sections.</p>
              </div>

              <span className={styles.moduleBadge}>
                {modules.length} modules
              </span>
            </div>

            <div className={styles.moduleList}>
              {modules.map((module) => {
                const Icon = module.icon;

                return (
                  <Link
                    href={module.href}
                    className={styles.moduleItem}
                    key={module.href}
                  >
                    <div className={styles.moduleIcon}>
                      <Icon size={17} />
                    </div>

                    <div className={styles.moduleText}>
                      <strong>{module.label}</strong>
                      <small>{module.description}</small>
                    </div>

                    <span className={styles.moduleCount}>
                      {counts?.[module.countKey] ?? "—"}
                    </span>

                    <ArrowUpRight
                      size={14}
                      className={styles.rowArrow}
                    />
                  </Link>
                );
              })}
            </div>

            <div className={styles.panelFooter}>
              <span>Website content administration</span>
              <span className={styles.secure}>
                <ShieldCheck size={13} /> Protected
              </span>
            </div>
          </section>
        </div>

        {/* QUICK ACTIONS */}

        <section className={styles.quickSection}>
          <div className={styles.sectionTitle}>
            <div>
              <span>QUICK ACCESS</span>
              <h3>Administration shortcuts</h3>
              <p>Go directly to frequently used sections.</p>
            </div>
          </div>

          <div className={styles.quickGrid}>
            <Link href="/enquiries" className={styles.quickCard}>
              <Inbox size={19} />
              <div>
                <strong>Enquiries</strong>
                <small>Review customer requests</small>
              </div>
              <ArrowUpRight size={15} />
            </Link>

            <Link href="/products" className={styles.quickCard}>
              <Package size={19} />
              <div>
                <strong>Products</strong>
                <small>Manage product catalogue</small>
              </div>
              <ArrowUpRight size={15} />
            </Link>

            <Link href="/projects" className={styles.quickCard}>
              <FolderKanban size={19} />
              <div>
                <strong>Projects</strong>
                <small>Update portfolio projects</small>
              </div>
              <ArrowUpRight size={15} />
            </Link>

            <Link href="/blogs" className={styles.quickCard}>
              <FileText size={19} />
              <div>
                <strong>Blog manager</strong>
                <small>Manage website articles</small>
              </div>
              <ArrowUpRight size={15} />
            </Link>

            <Link href="/users" className={styles.quickCard}>
              <Users size={19} />
              <div>
                <strong>Admin users</strong>
                <small>Manage administrator access</small>
              </div>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </section>

        <div className={styles.dashboardFooter}>
          <span>
            <ShieldCheck size={14} />
            Shineweb Tech Creations · Administration
          </span>
          <span>
            <Clock3 size={13} />
            {lastUpdated
              ? `Data refreshed ${formatDate(lastUpdated.toISOString())}`
              : "Waiting for dashboard data"}
          </span>
        </div>
      </div>
    </AdminShell>
  );
}
