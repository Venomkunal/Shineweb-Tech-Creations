
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import {
  LockKeyhole,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import { API, TOKEN_KEY, USER_KEY } from "../../lib/api";
import styles from "./login.module.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const router = useRouter();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy) return;

    setBusy(true);
    setError("");

    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Invalid email or password.");
      }

      if (result.data?.user?.role !== "admin") {
        throw new Error("Administrator access is required.");
      }

      if (!result.data?.token) {
        throw new Error("Authentication token was not received.");
      }

      localStorage.setItem(TOKEN_KEY, result.data.token);
      localStorage.setItem(
        USER_KEY,
        JSON.stringify(result.data.user)
      );

      router.replace("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.page}>
      {/* Background effects */}
      <div className={styles.background}>
        <div className={styles.glowOne} />
        <div className={styles.glowTwo} />
        <div className={styles.gridPattern} />
      </div>

      {/* LEFT BRAND SECTION */}
      <section className={styles.left}>
        <div className={styles.brand}>
          <div className={styles.brandLogo}>
            <Image
              src="/shineweb_icon.png"
              alt="Shineweb Tech Creations"
              width={76}
              height={76}
              priority
            />
          </div>

          <div className={styles.brandText}>
            <h2>SHINEWEB</h2>
            <span>TECH CREATIONS</span>
          </div>
        </div>

        <div className={styles.hero}>
          <div className={styles.heroBadge}>
            <Sparkles size={14} />
            <span>ADMIN CONTROL CENTER</span>
          </div>

          <h1>
            Your business.
            <br />
            Your control.
            <br />
            <span>One workspace.</span>
          </h1>

          <p className={styles.heroDescription}>
            Manage your digital presence, website content,
            customers and business operations from one
            powerful administration platform.
          </p>

          <div className={styles.features}>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <ShieldCheck size={19} />
              </div>

              <div>
                <strong>Secure Administration</strong>
                <span>Protected administrator access</span>
              </div>

              <CheckCircle2 className={styles.checkIcon} size={17} />
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <LockKeyhole size={19} />
              </div>

              <div>
                <strong>Centralized Management</strong>
                <span>Everything in one workspace</span>
              </div>

              <CheckCircle2 className={styles.checkIcon} size={17} />
            </div>
          </div>
        </div>

        <div className={styles.leftFooter}>
          <span>© {new Date().getFullYear()} Shineweb Tech Creations</span>
          <span className={styles.footerDot} />
          <span>All rights reserved</span>
        </div>
      </section>

      {/* RIGHT LOGIN SECTION */}
      <section className={styles.right}>
        <div className={styles.loginWrapper}>
          <div className={styles.mobileBrand}>
            <Image
              src="/shineweb_icon.png"
              alt="Shineweb logo"
              width={68}
              height={68}
              priority
            />
            <div>
              <strong>SHINEWEB</strong>
              <span>TECH CREATIONS</span>
            </div>
          </div>

          <div className={styles.loginCard}>
            <div className={styles.cardTop}>
              <div className={styles.loginIcon}>
                <LockKeyhole size={23} />
              </div>

              <div className={styles.secureBadge}>
                <span />
                SECURE LOGIN
              </div>
            </div>

            <div className={styles.heading}>
              <span className={styles.kicker}>WELCOME BACK</span>

              <h2>
                Admin <span>sign in.</span>
              </h2>

              <p>
                Enter your credentials to access your
                administration dashboard.
              </p>
            </div>

            <form onSubmit={submit} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="email">Email address</label>

                <div className={styles.inputWrapper}>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@yourdomain.com"
                    autoComplete="username"
                    required
                    disabled={busy}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <div className={styles.labelRow}>
                  <label htmlFor="password">Password</label>
                  <span>Administrator only</span>
                </div>

                <div className={styles.inputWrapper}>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={busy}
                  />

                  <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    disabled={busy}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className={styles.error}>
                  <span className={styles.errorIcon}>!</span>
                  <p>{error}</p>
                </div>
              )}

              <button
                type="submit"
                className={styles.submitButton}
                disabled={busy}
              >
                <span>
                  {busy ? "Authenticating..." : "Sign in to dashboard"}
                </span>

                <span className={styles.buttonIcon}>
                  <ArrowRight size={19} />
                </span>
              </button>
            </form>

            <div className={styles.cardDivider}>
              <span />
              <small>AUTHORIZED ACCESS ONLY</small>
              <span />
            </div>

            <div className={styles.securityInfo}>
              <ShieldCheck size={17} />

              <p>
                Your account is protected by secure
                authentication.
              </p>
            </div>
          </div>

          <div className={styles.loginFooter}>
            <span>POWERED BY SHINEWEB TECH CREATIONS</span>
            <span className={styles.footerVersion}>
              ADMIN PORTAL
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
