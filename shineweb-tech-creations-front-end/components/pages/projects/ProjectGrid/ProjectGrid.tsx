
"use client";

import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/types/project";
import styles from "./ProjectGrid.module.css";

interface Props {
  projects: Project[];
  loading: boolean;
  error: string;
}

export default function ProjectGrid({
  projects,
  loading,
  error,
}: Props) {
  if (loading) {
    return (
      <div className={styles.state}>
        <div className={styles.loader} />
        <p>Loading projects...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.state}>
        <h3>Unable to load projects</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!projects.length) {
    return (
      <div className={styles.state}>
        <h3>No projects found</h3>
        <p>Check back soon for our latest work.</p>
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {projects.map((project, index) => (
        <article className={styles.card} key={project._id}>
          <div className={styles.imageWrapper}>
            {project.image ? (
              <Image
                src={project.image}
                alt={project.title}
                fill
                sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
                className={styles.image}
              />
            ) : (
              <div className={styles.imageFallback}>
                SHINEWEB
              </div>
            )}

            <span className={styles.number}>
              {String(index + 1).padStart(2, "0")}
            </span>

            {project.featured && (
              <span className={styles.featured}>
                FEATURED
              </span>
            )}
          </div>

          <div className={styles.content}>
            <span className={styles.category}>
              {project.category}
            </span>

            <h3>{project.title}</h3>

            <p className={styles.description}>
              {project.description}
            </p>

            <div className={styles.tags}>
              {project.tags?.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>

            <div className={styles.footer}>
              <Link
                href={`/projects/${project.slug}`}
                className={styles.explore}
              >
                Explore Project <span>↗</span>
              </Link>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.liveLink}
                  aria-label={`Visit ${project.title} live website`}
                >
                  Live Site ↗
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
