import styles from "./SolutionCategoriesSkeleton.module.css";

interface SolutionCategoriesSkeletonProps {
  industryCount?: number;
  capabilityCount?: number;
}

export default function SolutionCategoriesSkeleton({
  industryCount = 6,
  capabilityCount = 4,
}: SolutionCategoriesSkeletonProps) {
  return (
    <section
      className={styles.section}
      aria-label="Loading technology solutions"
      aria-busy="true"
    >
      <div className={styles.container}>
        <div className={styles.heading}>
          <div className={styles.headingContent}>
            <div className={`${styles.line} ${styles.eyebrow}`} />

            <div className={`${styles.line} ${styles.title}`} />

            <div className={`${styles.line} ${styles.titleShort}`} />
          </div>

          <div className={styles.headingDescription}>
            <div className={`${styles.line} ${styles.description}`} />
            <div className={`${styles.line} ${styles.description}`} />
            <div
              className={`${styles.line} ${styles.descriptionShort}`}
            />
          </div>
        </div>

        <div className={styles.sectionHeading}>
          <div className={`${styles.line} ${styles.label}`} />
          <div className={`${styles.line} ${styles.subheading}`} />
        </div>

        <div className={styles.industryGrid}>
          {Array.from({ length: industryCount }).map((_, index) => (
            <article
              className={styles.industryCard}
              key={`industry-skeleton-${index}`}
            >
              <div className={styles.cardTop}>
                <div className={styles.icon} />
                <div className={styles.number} />
              </div>

              <div className={`${styles.line} ${styles.cardTitle}`} />

              <div className={`${styles.line} ${styles.cardText}`} />
              <div className={`${styles.line} ${styles.cardText}`} />
              <div
                className={`${styles.line} ${styles.cardTextShort}`}
              />

              <div className={styles.tags}>
                <div className={styles.tag} />
                <div className={styles.tag} />
              </div>

              <div className={styles.cardFooter}>
                <div className={`${styles.line} ${styles.link}`} />
                <div className={styles.arrow} />
              </div>
            </article>
          ))}
        </div>

        <div className={styles.contactStrip}>
          <div className={styles.contactText}>
            <div className={`${styles.line} ${styles.contactTitle}`} />
            <div
              className={`${styles.line} ${styles.contactDescription}`}
            />
          </div>

          <div className={styles.contactButton} />
        </div>

        <div className={styles.capabilitiesSection}>
          <div className={styles.capabilitiesHeading}>
            <div className={`${styles.line} ${styles.label}`} />
            <div className={`${styles.line} ${styles.subheading}`} />
          </div>

          <div className={styles.capabilitiesGrid}>
            {Array.from({ length: capabilityCount }).map(
              (_, index) => (
                <article
                  className={styles.capabilityCard}
                  key={`capability-skeleton-${index}`}
                >
                  <div className={styles.capabilityIcon} />

                  <div
                    className={`${styles.line} ${styles.capabilityTitle}`}
                  />

                  <div className={`${styles.line} ${styles.cardText}`} />
                  <div className={`${styles.line} ${styles.cardText}`} />
                  <div
                    className={`${styles.line} ${styles.cardTextShort}`}
                  />

                  <div className={styles.capabilityFooter}>
                    <div className={`${styles.line} ${styles.link}`} />
                  </div>
                </article>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}