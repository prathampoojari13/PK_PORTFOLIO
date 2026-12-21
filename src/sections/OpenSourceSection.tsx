import { useRef } from 'react';
import { ArrowUpRight, GitPullRequest, CircleDot, Info, ChevronRight } from 'lucide-react';
import { CONTRIBUTIONS, type ContributionRecord } from '../data/contributions';
import './OpenSourceSection.css';

interface OpenSourceSectionProps {
  activeId: string;
  onSelect: (id: string) => void;
}

function getStatusClass(status: ContributionRecord['status']): string {
  switch (status) {
    case 'Merged':
      return 'oss-status--merged';
    case 'Open':
    case 'In Review':
      return 'oss-status--open';
    case 'Closed':
      return 'oss-status--closed';
    default:
      return 'oss-status--placeholder';
  }
}

export function OpenSourceSection({ activeId, onSelect }: OpenSourceSectionProps) {
  const listRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeItem =
    CONTRIBUTIONS.find((item) => item.id === activeId) ?? CONTRIBUTIONS[0];
  const hasPlaceholders = CONTRIBUTIONS.some((item) => item.isPlaceholder);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (index + 1) % CONTRIBUTIONS.length;
      onSelect(CONTRIBUTIONS[next].id);
      listRefs.current[next]?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (index - 1 + CONTRIBUTIONS.length) % CONTRIBUTIONS.length;
      onSelect(CONTRIBUTIONS[prev].id);
      listRefs.current[prev]?.focus();
    }
  };

  return (
    <section
      id="open-source"
      className="section-shell oss-section"
      aria-labelledby="oss-heading"
    >
      <div className="container">
        <header className="oss-header">
          <p className="type-eyebrow">01 · Primary Highlight</p>
          <h2 id="oss-heading" className="type-section oss-title">
            Open Source / Engineering in the Open
          </h2>
          <p className="type-body oss-subtitle">
            Spatial archive of upstream contributions, technical problem-solving, and collaborative
            engineering. Select any monolith to inspect its architecture and implementation.
          </p>
        </header>

        {hasPlaceholders && (
          <div className="oss-placeholder-notice glass-panel" role="note">
            <Info size={16} aria-hidden="true" className="oss-notice-icon" />
            <p className="type-meta oss-notice-text">
              <strong>Verification Notice:</strong> No external pull requests or issues have been
              verified yet. Slots below are clearly labeled sample layouts in{' '}
              <code>src/data/contributions.ts</code>—supply verified GitHub PR/issue URLs to
              populate live records.
            </p>
          </div>
        )}

        <div className="oss-archive-grid">
          {/* Spatial Index Selector */}
          <div
            className="oss-index-rail"
            role="listbox"
            aria-label="Open-source contribution entries"
          >
            {CONTRIBUTIONS.map((item, index) => {
              const isSelected = item.id === activeItem.id;
              const TypeIcon = item.type === 'pull_request' ? GitPullRequest : CircleDot;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    listRefs.current[index] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => onSelect(item.id)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className={[
                    'oss-index-card',
                    'glass-panel',
                    isSelected ? 'is-selected' : '',
                    item.isPlaceholder ? 'is-placeholder' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="oss-index-top">
                    <span className="oss-repo-tag">
                      <TypeIcon size={13} aria-hidden="true" />
                      <span>
                        {item.owner}/{item.repository}
                        {item.number !== null ? ` #${item.number}` : ''}
                      </span>
                    </span>
                    <ChevronRight size={15} aria-hidden="true" className="oss-chevron" />
                  </div>

                  <p className="oss-index-title">{item.title}</p>

                  <div className="oss-index-meta">
                    <span className={`oss-status-badge ${getStatusClass(item.status)}`}>
                      {item.status}
                    </span>
                    <span className="oss-type-label">
                      {item.type === 'pull_request' ? 'Pull Request' : 'Issue'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Focused Contribution Detail Reader */}
          <article
            className={[
              'oss-detail-panel',
              'glass-panel',
              activeItem.isPlaceholder ? 'is-placeholder' : 'glass-panel--accent',
            ].join(' ')}
            aria-live="polite"
          >
            <div className="oss-detail-header">
              <div className="oss-detail-repo-row">
                <span className="type-eyebrow">
                  {activeItem.owner}/{activeItem.repository}
                  {activeItem.number !== null ? ` · #${activeItem.number}` : ''}
                </span>
                <span className={`oss-status-badge ${getStatusClass(activeItem.status)}`}>
                  {activeItem.status}
                </span>
              </div>

              <h3 className="type-title oss-detail-title">{activeItem.title}</h3>
            </div>

            <div className="oss-detail-body">
              <div className="oss-detail-block">
                <h4 className="oss-block-label">Problem Addressed</h4>
                <p className="type-body">{activeItem.problem}</p>
              </div>

              <div className="oss-detail-block">
                <h4 className="oss-block-label">Implementation &amp; Solution</h4>
                <p className="type-body">{activeItem.implementation}</p>
              </div>

              {activeItem.technologies.length > 0 && (
                <div className="oss-detail-block">
                  <h4 className="oss-block-label">Technologies</h4>
                  <ul className="oss-tech-list" aria-label="Technologies used">
                    {activeItem.technologies.map((tech) => (
                      <li key={tech} className="oss-tech-chip">
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="oss-detail-footer">
              <span className="type-meta">
                {activeItem.type === 'pull_request' ? 'Pull Request' : 'Issue'} ·{' '}
                {activeItem.isPlaceholder ? 'Awaiting verified URL' : 'Verified record'}
              </span>

              <a
                href={activeItem.url}
                target="_blank"
                rel="noreferrer noopener"
                className={activeItem.isPlaceholder ? 'btn-secondary' : 'btn-primary'}
              >
                <span>
                  {activeItem.isPlaceholder ? 'View GitHub Profile' : 'View on GitHub'}
                </span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
