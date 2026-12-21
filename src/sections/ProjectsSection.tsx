import { ArrowLeft, ArrowUpRight, Layers, MapPin, ShieldCheck, Route } from 'lucide-react';
import { PROJECTS, type ProjectShowcase } from '../data/projects';
import type { ProjectId } from '../components/3d/ProjectsShowcase3D';
import './ProjectsSection.css';

interface ProjectsSectionProps {
  activeProjectId: ProjectId | null;
  onSelectProject: (id: ProjectId | null) => void;
}

function getProjectIcon(id: ProjectId) {
  switch (id) {
    case 'nammaclean':
      return Route;
    case 'nammafix':
      return MapPin;
    case 'migrationguard':
      return ShieldCheck;
  }
}

function getProjectThemeClass(id: ProjectId): string {
  switch (id) {
    case 'nammaclean':
      return 'project-stage--clean';
    case 'nammafix':
      return 'project-stage--fix';
    case 'migrationguard':
      return 'project-stage--guard';
  }
}

export function ProjectsSection({ activeProjectId, onSelectProject }: ProjectsSectionProps) {
  const focusedProject: ProjectShowcase | undefined = activeProjectId
    ? PROJECTS.find((p) => p.id === activeProjectId)
    : undefined;

  return (
    <section
      id="projects"
      className="section-shell projects-section"
      aria-labelledby="projects-heading"
    >
      <div className="container">
        <header className="projects-header">
          <div>
            <p className="type-eyebrow">02 · Selected Systems</p>
            <h2 id="projects-heading" className="type-section projects-title">
              Selected Projects
            </h2>
            <p className="type-body projects-subtitle">
              Three distinct engineering environments: municipal waste operations, civic issue
              reporting, and automated database migration safety.
            </p>
          </div>

          {focusedProject && (
            <button
              type="button"
              className="btn-secondary projects-back-btn"
              onClick={() => onSelectProject(null)}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Return to Overview</span>
            </button>
          )}
        </header>

        {focusedProject ? (
          /* Focused Deep-Dive View */
          <article
            className={`project-focus-panel glass-panel ${getProjectThemeClass(focusedProject.id)}`}
            aria-live="polite"
          >
            <div className="project-focus-top">
              <div>
                <span className="type-eyebrow">{focusedProject.tagline}</span>
                <h3 className="type-section project-focus-title">{focusedProject.title}</h3>
              </div>

              {focusedProject.id === 'migrationguard' && (
                <div className="mg-verdicts" aria-label="Decision engine verdicts">
                  <span className="mg-badge mg-badge--go">GO</span>
                  <span className="mg-badge mg-badge--warn">WARN</span>
                  <span className="mg-badge mg-badge--nogo">NO-GO</span>
                </div>
              )}
            </div>

            <div className="project-focus-grid">
              <div className="project-focus-col">
                <h4 className="project-block-label">System Overview</h4>
                <p className="type-body">{focusedProject.description}</p>

                <h4 className="project-block-label" style={{ marginTop: '1.25rem' }}>
                  Problem Addressed
                </h4>
                <p className="type-body">{focusedProject.problemAddressed}</p>
              </div>

              <div className="project-focus-col">
                <h4 className="project-block-label">Architecture &amp; Capabilities</h4>
                <ul className="project-highlights">
                  {focusedProject.architectureHighlights.map((item) => (
                    <li key={item} className="type-body">
                      {item}
                    </li>
                  ))}
                </ul>

                <h4 className="project-block-label" style={{ marginTop: '1.25rem' }}>
                  Role
                </h4>
                <p className="type-meta">{focusedProject.role}</p>
              </div>
            </div>

            <div className="project-focus-footer">
              <ul className="project-tech-list" aria-label="Technologies">
                {focusedProject.technologies.map((tech) => (
                  <li key={tech} className="project-tech-chip">
                    {tech}
                  </li>
                ))}
              </ul>

              <div className="project-links">
                {focusedProject.repoUrl && (
                  <a
                    href={focusedProject.repoUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn-primary"
                  >
                    <span>
                      {focusedProject.hasUnverifiedDetails
                        ? 'GitHub Profile (Placeholder)'
                        : 'View Repository'}
                    </span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                )}
                {!focusedProject.liveUrl && (
                  <span className="type-meta project-demo-note">
                    Live demo: Not deployed / placeholder
                  </span>
                )}
              </div>
            </div>
          </article>
        ) : (
          /* Three Distinct Architectural Showcases */
          <div className="projects-chambers">
            {PROJECTS.map((project, index) => {
              const Icon = getProjectIcon(project.id);
              return (
                <article
                  key={project.id}
                  className={`project-chamber glass-panel ${getProjectThemeClass(project.id)}`}
                >
                  <div className="project-chamber-meta">
                    <span className="project-index">0{index + 1}</span>
                    <span className="project-icon-wrap" aria-hidden="true">
                      <Icon size={16} />
                    </span>
                  </div>

                  <div className="project-chamber-body">
                    <p className="type-eyebrow">{project.tagline}</p>
                    <h3 className="type-title project-chamber-title">{project.title}</h3>
                    <p className="type-body project-chamber-desc">{project.description}</p>

                    {project.id === 'migrationguard' && (
                      <div className="mg-verdicts" aria-label="Decision engine verdicts">
                        <span className="mg-badge mg-badge--go">GO</span>
                        <span className="mg-badge mg-badge--warn">WARN</span>
                        <span className="mg-badge mg-badge--nogo">NO-GO</span>
                      </div>
                    )}

                    <ul className="project-tech-list" aria-label={`${project.title} stack`}>
                      {project.technologies.map((tech) => (
                        <li key={tech} className="project-tech-chip">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="project-chamber-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onSelectProject(project.id)}
                    >
                      <Layers size={14} aria-hidden="true" />
                      <span>Explore Architecture</span>
                    </button>

                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="project-repo-link"
                      >
                        <span>{project.hasUnverifiedDetails ? 'GitHub Profile' : 'GitHub'}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
