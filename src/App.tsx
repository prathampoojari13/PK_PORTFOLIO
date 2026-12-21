import { lazy, Suspense } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './sections/HeroSection';
import { PROFILE } from './data/profile';
import { CONTRIBUTIONS } from './data/contributions';
import { PROJECTS } from './data/projects';

const PortfolioCanvas = lazy(() =>
  import('./components/3d/PortfolioCanvas').then((m) => ({ default: m.PortfolioCanvas }))
);

export function App() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Suspense fallback={null}>
        <PortfolioCanvas />
      </Suspense>

      <Navbar />

      <main id="main-content" style={{ paddingTop: 'var(--nav-height)' }}>
        <HeroSection />

        <section id="open-source" className="section-shell" style={{ minHeight: '70vh' }}>
          <div className="container">
            <p className="type-eyebrow">01 · Primary Highlight</p>
            <h2 className="type-section" style={{ marginTop: '0.6rem' }}>
              Open-Source Engineering
            </h2>
            <p className="type-meta" style={{ marginTop: '0.75rem' }}>
              {CONTRIBUTIONS.length} spatial gallery slots configured (Stage 4 centerpiece).
            </p>
          </div>
        </section>

        <section id="projects" className="section-shell" style={{ minHeight: '70vh' }}>
          <div className="container">
            <p className="type-eyebrow">02 · Selected Systems</p>
            <h2 className="type-section" style={{ marginTop: '0.6rem' }}>
              Selected Projects
            </h2>
            <p className="type-meta" style={{ marginTop: '0.75rem' }}>
              {PROJECTS.map((p) => p.title).join(' · ')} (Stage 5).
            </p>
          </div>
        </section>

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
