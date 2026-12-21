import { lazy, Suspense, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './sections/HeroSection';
import { OpenSourceSection } from './sections/OpenSourceSection';
import { ProjectsSection } from './sections/ProjectsSection';
import type { ProjectId } from './components/3d/ProjectsShowcase3D';
import { PROFILE } from './data/profile';
import { CONTRIBUTIONS } from './data/contributions';

const PortfolioCanvas = lazy(() =>
  import('./components/3d/PortfolioCanvas').then((m) => ({ default: m.PortfolioCanvas }))
);

export function App() {
  const [activeContributionId, setActiveContributionId] = useState<string>(
    CONTRIBUTIONS[0]?.id ?? 'oss-slot-01'
  );
  const [activeProjectId, setActiveProjectId] = useState<ProjectId | null>(null);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Suspense fallback={null}>
        <PortfolioCanvas
          activeContributionId={activeContributionId}
          onSelectContribution={setActiveContributionId}
          activeProjectId={activeProjectId}
          onSelectProject={setActiveProjectId}
        />
      </Suspense>

      <Navbar />

      <main id="main-content" style={{ paddingTop: 'var(--nav-height)' }}>
        <HeroSection />

        <OpenSourceSection
          activeId={activeContributionId}
          onSelect={setActiveContributionId}
        />

        <ProjectsSection
          activeProjectId={activeProjectId}
          onSelectProject={setActiveProjectId}
        />

        <section id="about" className="section-shell" style={{ minHeight: '55vh' }}>
          <div className="container">
            <p className="type-eyebrow">03 · Background</p>
            <h2 className="type-section" style={{ marginTop: '0.6rem' }}>
              About &amp; Skills
            </h2>
            <p className="type-meta" style={{ marginTop: '0.75rem' }}>
              {PROFILE.institution} · {PROFILE.location} (Stage 6).
            </p>
          </div>
        </section>

        <section id="resume" className="section-shell" style={{ minHeight: '45vh' }}>
          <div className="container">
            <p className="type-eyebrow">04 · Curriculum Vitae</p>
            <h2 className="type-section" style={{ marginTop: '0.6rem' }}>
              Resume
            </h2>
            <p className="type-meta" style={{ marginTop: '0.75rem' }}>
              Target asset path: <code>public{PROFILE.resume.publicPath}</code> (Stage 6).
            </p>
          </div>
        </section>

        <section id="contact" className="section-shell" style={{ minHeight: '45vh' }}>
          <div className="container">
            <p className="type-eyebrow">05 · Connect</p>
            <h2 className="type-section" style={{ marginTop: '0.6rem' }}>
              Contact
            </h2>
            <p className="type-meta" style={{ marginTop: '0.75rem' }}>
              {PROFILE.links.email} (Stage 6).
            </p>
          </div>
        </section>
      </main>
    </>
  );
}

export default App;
