import Link from 'next/link';

export default function SkillNotFound() {
  return (
    <section className="skills-not-found">
      <div className="container skill-detail-container">
        <div className="skills-empty-state">
          <p className="skills-not-found__code skills-tabular">404</p>
          <h1 className="skills-empty-state__title">AI Skill Not Found</h1>
          <p className="skills-empty-state__desc">
            This skill does not exist, has been moved, or is not currently published. Explore our live library of free, copy-paste AI skills instead.
          </p>
          <div className="skills-not-found__actions">
            <Link href="/skills" className="skill-copy-btn skill-copy-btn--primary">
              Browse AI Skills Library
            </Link>
            <Link href="/" className="skill-copy-btn skill-copy-btn--secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
