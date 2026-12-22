
import styles from "./ProjectsHero.module.css";

export default function ProjectsHero() {
  return (
    <section className={styles.hero}>
      <div className={styles.gridOverlay} />

      <div className={styles.container}>
        <span className={styles.eyebrow}>
          <span className={styles.dot} />
          OUR WORK / PROJECTS
        </span>

        <h1>
          Ideas Into
          <br />
          <span>Digital Reality.</span>
        </h1>

        <p className={styles.description}>
          Explore our digital solutions, software,
          websites and technology infrastructure.
          We turn complex challenges into practical
          digital experiences.
        </p>

        <div className={styles.actions}>
          <a href="#project-list" className={styles.primaryButton}>
            Explore Projects <span>↗</span>
          </a>

          <a href="/contact" className={styles.secondaryButton}>
            Start a Project
          </a>
        </div>

        <div className={styles.bottom}>
          <span>DESIGN. DEVELOP. DELIVER.</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>
      </div>
    </section>
  );
}
