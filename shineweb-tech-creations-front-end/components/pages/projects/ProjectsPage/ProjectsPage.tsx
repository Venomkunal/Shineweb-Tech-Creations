
"use client";

import { useEffect, useMemo, useState } from "react";

import ProjectsHero from "../ProjectsHero/ProjectsHero";
import ProjectFilters from "../ProjectFilters/ProjectFilters";
import ProjectGrid from "../ProjectGrid/ProjectGrid";
import ProjectsCTA from "../ProjectsCTA/ProjectsCTA";

import type {
  Project,
  ProjectCategory,
  ProjectsResponse,
} from "@/types/project";

import styles from "./ProjectsPage.module.css";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeCategory, setActiveCategory] =
    useState<ProjectCategory>("All Projects");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProjects() {
      try {
        setLoading(true);
        setError("");

        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "";

        const response = await fetch(
          `${apiUrl}/api/projects`,
          {
            method: "GET",
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch projects.");
        }

        const result: ProjectsResponse =
          await response.json();

        if (!result.success || !Array.isArray(result.data)) {
          throw new Error("Invalid projects response.");
        }

        setProjects(result.data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProjects();

    return () => controller.abort();
  }, []);

  const filteredProjects = useMemo(() => {
    return projects
      .filter((project) => {
        return (
          activeCategory === "All Projects" ||
          project.category === activeCategory
        );
      })
      .sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          a.sortOrder - b.sortOrder
      );
  }, [projects, activeCategory]);

  return (
    <main className={styles.page}>
      <ProjectsHero />

      <section
        id="project-list"
        className={styles.projectsSection}
      >
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.eyebrow}>
                OUR PORTFOLIO
              </span>

              <h2>
                Explore Our <span>Projects.</span>
              </h2>

              <p>
                A showcase of digital solutions,
                development and technology.
              </p>
            </div>

            <div className={styles.projectCount}>
              <strong>
                {loading ? "—" : filteredProjects.length}
              </strong>
              <span>Projects</span>
            </div>
          </div>

          <ProjectFilters
            activeCategory={activeCategory}
            onChange={setActiveCategory}
          />

          <ProjectGrid
            projects={filteredProjects}
            loading={loading}
            error={error}
          />
        </div>
      </section>

      <ProjectsCTA />
    </main>
  );
}
