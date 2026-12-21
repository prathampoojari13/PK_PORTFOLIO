import { lazy, Suspense, useState } from 'react';
import { Navbar } from './components/Navbar';
import { CrtOverlay } from './components/CrtOverlay';
import { HeroSection } from './sections/HeroSection';
import { OpenSourceSection } from './sections/OpenSourceSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { AboutSection } from './sections/AboutSection';
import { ResumeSection } from './sections/ResumeSection';
import { ContactSection } from './sections/ContactSection';
import type { ProjectId } from './components/3d/ProjectsShowcase3D';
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

      <CrtOverlay />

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

        <AboutSection />

        <ResumeSection />

        <ContactSection />
      </main>
    </>
  );
}

export default App;
