
"use client";

import type { ProjectCategory } from "@/types/project";
import styles from "./ProjectFilters.module.css";

interface Props {
  activeCategory: ProjectCategory;
  onChange: (category: ProjectCategory) => void;
}

const categories: ProjectCategory[] = [
  "All Projects",
  "Web Development",
  "Business Software",
  "IT Infrastructure",
];

export default function ProjectFilters({
  activeCategory,
  onChange,
}: Props) {
  return (
    <div className={styles.filters}>
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => onChange(category)}
          className={`${styles.filter} ${
            activeCategory === category ? styles.active : ""
          }`}
          aria-pressed={activeCategory === category}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
