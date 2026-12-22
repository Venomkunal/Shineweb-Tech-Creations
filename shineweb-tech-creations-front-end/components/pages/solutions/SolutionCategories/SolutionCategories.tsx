"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  GraduationCap,
  HeartPulse,
  MonitorCog,
  Network,
  Server,
  ShieldCheck,
  ShoppingBag,
  Workflow,
  RefreshCw,
} from "lucide-react";

import { getSolutions } from "@/lib/api/solutions/solutions";

import type {
  IndustrySolution,
  SolutionIcon,
  SolutionsPageData,
  TechnologyCapability,
} from "@/types/solutions";

import SolutionCategoriesSkeleton from "./SolutionCategoriesSkeleton/SolutionCategoriesSkeleton";

import styles from "./SolutionCategories.module.css";

const iconMap = {
  HeartPulse,
  GraduationCap,
  ShoppingBag,
  Building2,
  MonitorCog,
  Workflow,
  Network,
  ShieldCheck,
  Server,
} satisfies Record<SolutionIcon, typeof HeartPulse>;

const EMPTY_DATA: SolutionsPageData = {
  industries: [],
  capabilities: [],
};

type LoadState = "loading" | "success" | "error";

function getIcon(name: SolutionIcon) {
  return iconMap[name] ?? Building2;
}

function IndustryCard({
  solution,
}: {
  solution: IndustrySolution;
}) {
  const Icon = getIcon(solution.icon);

  return (
    <article className={styles.industryCard}>
      <div className={styles.cardTop}>
        <div className={styles.iconBox}>
          <Icon
            size={25}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </div>

        <span className={styles.cardNumber}>
          {solution.number}
        </span>
      </div>

      <h4 className={styles.cardTitle}>
        {solution.title}
      </h4>

      <p className={styles.cardDescription}>
        {solution.description}
      </p>

      {solution.tags.length > 0 && (
        <div
          className={styles.tags}
          aria-label="Solution examples"
        >
          {solution.tags.map((tag) => (
            <span key={tag} className={styles.tag}>
              {tag}
            </span>
          ))}
        </div>
      )}

      <Link
        href={`/solutions/${encodeURIComponent(solution.slug)}`}
        className={styles.cardLink}
        aria-label={`Explore ${solution.title} solutions`}
      >
        <span>Explore solutions</span>

        <ArrowUpRight
          size={17}
          aria-hidden="true"
        />
      </Link>
    </article>
  );
}

function CapabilityCard({
  capability,
}: {
  capability: TechnologyCapability;
}) {
  const Icon = getIcon(capability.icon);

  return (
    <article className={styles.capabilityCard}>
      <div className={styles.capabilityIcon}>
        <Icon
          size={23}
          strokeWidth={1.7}
          aria-hidden="true"
        />
      </div>

      <h4>{capability.title}</h4>

      <p>{capability.description}</p>

      <Link
        href={`/solutions/${encodeURIComponent(capability.slug)}`}
        className={styles.capabilityLink}
        aria-label={`Explore ${capability.title}`}
      >
        Explore services

        <ArrowRight
          size={16}
          aria-hidden="true"
        />
      </Link>
    </article>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className={styles.emptyState}>
      <h3>{title}</h3>

      <p>{description}</p>

      <Link
        href="/contact"
        className={styles.viewAllLink}
      >
        Discuss your requirements

        <ArrowRight
          size={17}
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}

export default function SolutionCategories() {
  const [data, setData] =
    useState<SolutionsPageData>(EMPTY_DATA);

  const [status, setStatus] =
    useState<LoadState>("loading");

  const [errorMessage, setErrorMessage] =
    useState("");

  const loadSolutions = useCallback(
    async (signal?: AbortSignal) => {
      setStatus("loading");
      setErrorMessage("");

      try {
        const result = await getSolutions(signal);

        if (signal?.aborted) {
          return;
        }

        // Ignore records containing unsupported icon names
        // or missing essential navigation fields.
        const industries = result.industries.filter(
          (item) =>
            Object.prototype.hasOwnProperty.call(
              iconMap,
              item.icon
            ) &&
            typeof item.slug === "string" &&
            item.slug.trim().length > 0
        );

        const capabilities = result.capabilities.filter(
          (item) =>
            Object.prototype.hasOwnProperty.call(
              iconMap,
              item.icon
            ) &&
            typeof item.slug === "string" &&
            item.slug.trim().length > 0
        );

        setData({
          industries: [...industries].sort(
            (a, b) => a.order - b.order
          ),

          capabilities: [...capabilities].sort(
            (a, b) => a.order - b.order
          ),
        });

        setStatus("success");
      } catch (error) {
        if (signal?.aborted) {
          return;
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Something went wrong while loading solutions."
        );

        setStatus("error");
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();

    void loadSolutions(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadSolutions]);

  if (status === "loading") {
    return <SolutionCategoriesSkeleton />;
  }

  if (status === "error") {
    return (
      <section
        id="solution-categories"
        className={styles.section}
        aria-labelledby="solutions-heading"
      >
        <div className={styles.container}>
          <div
            className={styles.errorState}
            role="alert"
          >
            <div className={styles.errorIcon}>
              <RefreshCw
                size={22}
                aria-hidden="true"
              />
            </div>

            <h2 id="solutions-heading">
              We couldn&apos;t load our solutions.
            </h2>

            <p>
              {errorMessage ||
                "Please check your connection and try again."}
            </p>

            <button
              type="button"
              className={styles.retryButton}
              onClick={() => void loadSolutions()}
            >
              <RefreshCw
                size={16}
                aria-hidden="true"
              />

              Try again
            </button>
          </div>
        </div>
      </section>
    );
  }

  const industryCount = data.industries.length;

  return (
    <section
      id="solution-categories"
      className={styles.section}
      aria-labelledby="solutions-heading"
    >
      <div className={styles.container}>
        {/* Main heading */}

        <div className={styles.heading}>
          <div className={styles.headingContent}>
            <span className={styles.eyebrow}>
              <span
                className={styles.eyebrowDot}
                aria-hidden="true"
              />

              INDUSTRY-FOCUSED TECHNOLOGY
            </span>

            <h2
              id="solutions-heading"
              className={styles.title}
            >
              The right technology.
              <br />

              <span>
                Built for your industry.
              </span>
            </h2>
          </div>

          <p className={styles.intro}>
            Every industry has different challenges. We
            combine software, infrastructure, networking,
            and technical expertise to deliver solutions
            around your operational requirements.
          </p>
        </div>

        {/* Industry solutions */}

        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>
              INDUSTRY SOLUTIONS
            </span>

            <h3 className={styles.sectionTitle}>
              Technology for the way you work.
            </h3>
          </div>

          <span className={styles.sectionCount}>
            {String(industryCount).padStart(2, "0")}{" "}
            INDUSTRIES
          </span>
        </div>

        {industryCount > 0 ? (
          <div className={styles.industryGrid}>
            {data.industries.map((solution) => (
              <IndustryCard
                key={solution._id}
                solution={solution}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Industry solutions are being updated."
            description="Contact our team to discuss your business requirements."
          />
        )}

        {/* Contact strip */}

        <div className={styles.viewAll}>
          <div className={styles.viewAllContent}>
            <span className={styles.viewAllTitle}>
              Looking for a different solution?
            </span>

            <span className={styles.viewAllDescription}>
              Tell us about your industry and requirements.
            </span>
          </div>

          <Link
            href="/contact"
            className={styles.viewAllLink}
          >
            Discuss your requirements

            <ArrowRight
              size={17}
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Technology capabilities */}

        <div className={styles.capabilitiesSection}>
          <div className={styles.capabilitiesHeading}>
            <div>
              <span className={styles.sectionEyebrow}>
                OUR TECHNOLOGY CAPABILITIES
              </span>

              <h3 className={styles.sectionTitle}>
                The technology behind every solution.
              </h3>
            </div>

            <p className={styles.capabilitiesIntro}>
              Combine the right technologies to build,
              connect, secure, and manage your business
              operations.
            </p>
          </div>

          {data.capabilities.length > 0 ? (
            <div className={styles.capabilitiesGrid}>
              {data.capabilities.map((capability) => (
                <CapabilityCard
                  key={capability._id}
                  capability={capability}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Technology capabilities are being updated."
              description="Our team can help you identify the right services."
            />
          )}
        </div>
      </div>
    </section>
  );
}