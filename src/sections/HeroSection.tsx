import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE } from '../data/profile';
import './HeroSection.css';

export function HeroSection() {
  return (
    <section id="home" className="hero-section" aria-labelledby="hero-heading">
      <div className="hero-scrim" aria-hidden="true" />

      <div className="container hero-grid">
        <div className="hero-content">
          <div className="hero-hud-tag">
            <span className="hero-status-dot" aria-hidden="true" />
            <span className="type-eyebrow">
              SYS.01 // {PROFILE.institution} · {PROFILE.location}
            </span>
          </div>

          <h1 id="hero-heading" className="type-hero hero-title" data-text={PROFILE.name}>
            {PROFILE.name}
          </h1>

          <p className="hero-role">{PROFILE.headline}</p>

          <p className="type-body hero-intro">{PROFILE.intro}</p>

          <div className="hero-actions">
            <a href="#open-source" className="btn-primary">
              <span>Explore Open Source</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a href="#projects" className="btn-secondary">
              <span>View Projects</span>
            </a>
          </div>

          <div className="hero-socials" aria-label="External developer profiles">
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noreferrer noopener"
              className="hero-social-link"
              aria-label="GitHub profile"
            >
              <Github size={16} aria-hidden="true" />
              <span>GitHub</span>
            </a>
            <a
              href={PROFILE.links.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              className="hero-social-link"
              aria-label="LinkedIn profile"
            >
              <Linkedin size={16} aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
            <a
              href={PROFILE.links.mailto}
              className="hero-social-link"
              aria-label={`Email ${PROFILE.links.email}`}
            >
              <Mail size={16} aria-hidden="true" />
              <span>Email</span>
            </a>
          </div>
        </div>

        {/* Right column reserved for the procedural VoxelBust in the 3D scene */}
        <div className="hero-sculpture-spacer" aria-hidden="true" />
      </div>

      <a href="#open-source" className="hero-scroll-indicator" aria-label="Scroll to Open Source">
        <span className="hero-scroll-label">SCROLL // ENTER 3D ARCHIVE</span>
        <ArrowDown size={14} aria-hidden="true" className="hero-scroll-icon" />
      </a>
    </section>
  );
}
