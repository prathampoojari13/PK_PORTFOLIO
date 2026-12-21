import { useState } from 'react';
import { GraduationCap, Code2, Cpu } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { INTERESTS, SKILL_GROUPS } from '../data/skills';
import './AboutSection.css';

export function AboutSection() {
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');

  const visibleGroups =
    selectedGroupId === 'all'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((group) => group.id === selectedGroupId);

  return (
    <section
      id="about"
      className="section-shell about-section"
      aria-labelledby="about-heading"
    >
      <div className="container">
        <div className="about-grid">
          {/* Editorial Background Column */}
          <div className="about-narrative">
            <p className="type-eyebrow">03 · Engineering Background</p>
            <h2 id="about-heading" className="type-section about-title">
              About &amp; Mindset
            </h2>

            <div className="about-edu-badge glass-panel">
              <GraduationCap size={17} aria-hidden="true" className="about-edu-icon" />
              <div>
                <p className="about-edu-school">{PROFILE.institution}</p>
                <p className="type-meta">
                  B.E. Computer Science &amp; Engineering · {PROFILE.location}
                </p>
              </div>
            </div>

            <p className="type-body about-paragraph">
              I am {PROFILE.name}, a Computer Science &amp; Engineering student focused on
              open-source software, backend systems, databases, and practical civic technology.
            </p>

            <p className="type-body about-paragraph">
              Across projects like <strong>NammaClean</strong>, <strong>NammaFix</strong>, and{' '}
              <strong>MigrationGuard</strong>, my engineering approach centers on solving concrete
              operational problems—whether improving civic waste-collection visibility or catching
              risky schema migrations before they reach production.
            </p>

            <div className="about-interests">
              <h3 className="about-sub-label">Core Focus Areas</h3>
              <ul className="about-interest-list" aria-label="Engineering interests">
                {INTERESTS.map((interest) => (
                  <li key={interest} className="about-interest-pill">
                    {interest}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Verified Skills Matrix */}
          <div className="skills-panel glass-panel">
            <div className="skills-panel-header">
              <div className="skills-title-row">
                <Code2 size={16} aria-hidden="true" className="skills-icon" />
                <h3 className="type-title skills-heading">Verified Technical Stack</h3>
              </div>
              <p className="type-meta">
                Filter by domain — structured without arbitrary proficiency scores.
              </p>
            </div>

            <div
              className="skills-filter-bar"
              role="tablist"
              aria-label="Filter skills by category"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedGroupId === 'all'}
                onClick={() => setSelectedGroupId('all')}
                className={`skills-tab ${selectedGroupId === 'all' ? 'is-active' : ''}`}
              >
                All
              </button>
              {SKILL_GROUPS.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedGroupId === group.id}
                  onClick={() => setSelectedGroupId(group.id)}
                  className={`skills-tab ${selectedGroupId === group.id ? 'is-active' : ''}`}
                >
                  {group.category}
                </button>
              ))}
            </div>

            <div className="skills-groups-grid">
              {visibleGroups.map((group) => (
                <div key={group.id} className="skill-group-card">
                  <div className="skill-group-title-row">
                    <Cpu size={13} aria-hidden="true" className="skill-group-icon" />
                    <h4 className="skill-group-title">{group.category}</h4>
                  </div>
                  <ul className="skill-chip-list">
                    {group.items.map((item) => (
                      <li key={item} className="skill-chip">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
