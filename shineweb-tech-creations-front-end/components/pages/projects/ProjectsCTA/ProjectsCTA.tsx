
import Link from "next/link";
import styles from "./ProjectsCTA.module.css";

export default function ProjectsCTA() {
  return (
    <section className={styles.section}>
      <div className={styles.content}>
        <span className={styles.eyebrow}>
          HAVE AN IDEA?
        </span>

        <h2>
          Let's Build Something
          <span> Extraordinary.</span>
        </h2>

        <p>
          Have a project in mind? Let's discuss your
          requirements and create the right digital
          solution for your business.
        </p>

        <Link href="/contact" className={styles.button}>
          Discuss Your Project <span>↗</span>
        </Link>
      </div>
    </section>
  );
}
