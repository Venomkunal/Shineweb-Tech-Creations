
"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import {
  LayoutDashboard,
  Inbox,
  Package,
  BriefcaseBusiness,
  FolderKanban,
  Layers3,
  Newspaper,
  Factory,
  Tags,
  Handshake,
  MessageSquareQuote,
  Users,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

import { AdminUser, TOKEN_KEY, USER_KEY } from "../lib/api";
import styles from "./admin.module.css";

const nav = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    group: "WORKSPACE",
  },
  {
    label: "Enquiries",
    href: "/enquiries",
    icon: Inbox,
    group: "WORKSPACE",
  },
  {
    label: "Products",
    href: "/products",
    icon: Package,
    group: "WEBSITE CONTENT",
  },
  {
    label: "Services",
    href: "/services",
    icon: BriefcaseBusiness,
    group: "WEBSITE CONTENT",
  },
  {
    label: "Projects",
    href: "/projects",
    icon: FolderKanban,
    group: "WEBSITE CONTENT",
  },
  {
    label: "Solutions",
    href: "/solutions",
    icon: Layers3,
    group: "WEBSITE CONTENT",
  },
  {
    label: "Blogs",
    href: "/blogs",
    icon: Newspaper,
    group: "WEBSITE CONTENT",
  },
  {
    label: "Industries",
    href: "/industries",
    icon: Factory,
    group: "WEBSITE CONTENT",
  },
  {
    label: "Offers",
    href: "/offers",
    icon: Tags,
    group: "WEBSITE CONTENT",
  },
  {
    label: "Partners",
    href: "/partners",
    icon: Handshake,
    group: "WEBSITE CONTENT",
  },
  {
    label: "Testimonials",
    href: "/testimonials",
    icon: MessageSquareQuote,
    group: "WEBSITE CONTENT",
  },
  {
    label: "Admin users",
    href: "/users",
    icon: Users,
    group: "SYSTEM",
  },
];

interface AdminShellProps {
  children: ReactNode;
  title: string;
  eyebrow?: string;
}

export default function AdminShell({
  children,
  title,
  eyebrow = "ADMINISTRATION",
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);

    if (!token || !rawUser) {
      router.replace("/login");
      return;
    }

    try {
      const parsed = JSON.parse(rawUser) as AdminUser;

      if (
        parsed.role !== "admin" ||
        typeof parsed.name !== "string" ||
        !parsed.name.trim()
      ) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        router.replace("/login");
        return;
      }

      setUser(parsed);
      setReady(true);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobile) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMobile(false);
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [mobile]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    router.replace("/login");
  }, [router]);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const groups = [...new Set(nav.map((item) => item.group))];

  const initials = user?.name
    ? user.name.trim().charAt(0).toUpperCase()
    : "A";

  if (!ready || !user) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingCard}>
          <span className={styles.loadingSpinner} />
          <p>Securing your workspace</p>
          <small>Please wait...</small>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <aside
        id="admin-sidebar"
        className={`${styles.sidebar} ${
          mobile ? styles.sidebarOpen : ""
        }`}
        aria-label="Admin navigation"
      >
        <div className={styles.brand}>
          <Link
            href="/dashboard"
            className={styles.brandLink}
            aria-label="Shineweb Admin Dashboard"
          >
            <div className={styles.brandLogo}>
              <Image
                src="/shineweb_icon.png"
                alt="Shineweb Tech Creations logo"
                width={52}
                height={52}
                priority
              />
            </div>

            <div className={styles.brandText}>
              <strong>SHINEWEB</strong>
              <span>TECH CREATIONS</span>
              <small>ADMIN CONSOLE</small>
            </div>
          </Link>

          <button
            type="button"
            className={styles.mobileClose}
            onClick={() => setMobile(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className={styles.workspaceLabel}>
          <span className={styles.workspaceDot} />
          MANAGEMENT WORKSPACE
        </div>

        <nav className={styles.sideScroll}>
          {groups.map((group) => (
            <section className={styles.navGroup} key={group}>
              <p className={styles.navLabel}>{group}</p>

              <div className={styles.navList}>
                {nav
                  .filter((item) => item.group === group)
                  .map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`${styles.navItem} ${
                          active ? styles.navActive : ""
                        }`}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setMobile(false)}
                      >
                        <span className={styles.navIcon}>
                          <Icon size={18} strokeWidth={1.8} />
                        </span>

                        <span className={styles.navText}>
                          {item.label}
                        </span>

                        {active && (
                          <ChevronRight
                            size={15}
                            className={styles.activeArrow}
                          />
                        )}
                      </Link>
                    );
                  })}
              </div>
            </section>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.securityNote}>
            <ShieldCheck size={17} />
            <div>
              <strong>Protected workspace</strong>
              <span>Administrator access</span>
            </div>
          </div>

          <div className={styles.userCard}>
            <div className={styles.avatar}>{initials}</div>

            <div className={styles.userInfo}>
              <strong>{user.name}</strong>
              <span>Administrator</span>
            </div>

            <span className={styles.userOnline} />
          </div>

          <button
            type="button"
            className={styles.logout}
            onClick={logout}
          >
            <LogOut size={17} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {mobile && (
        <button
          type="button"
          className={styles.scrim}
          onClick={() => setMobile(false)}
          aria-label="Close navigation overlay"
        />
      )}

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              type="button"
              className={styles.mobileMenu}
              onClick={() => setMobile(true)}
              aria-label="Open navigation"
              aria-expanded={mobile}
              aria-controls="admin-sidebar"
            >
              <Menu size={22} />
            </button>

            <div className={styles.pageHeading}>
              <div className={styles.breadcrumb}>
                <span>SHINEWEB</span>
                <ChevronRight size={12} />
                <span>{eyebrow}</span>
              </div>

              <h1>{title}</h1>
            </div>
          </div>

          <div className={styles.topRight}>
            <div className={styles.apiStatus}>
              <span className={styles.statusDot} />
              <span>API workspace</span>
            </div>

            <div className={styles.topDivider} />

            <div className={styles.topUser}>
              <div className={styles.topAvatar}>{initials}</div>
              <div className={styles.topUserInfo}>
                <strong>{user.name}</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <div className={styles.content}>{children}</div>

        <footer className={styles.footer}>
          <span>
            © {new Date().getFullYear()} Shineweb Tech Creations
          </span>

          <span className={styles.footerSecurity}>
            <ShieldCheck size={14} />
            Secure administration
          </span>
        </footer>
      </main>
    </div>
  );
}
