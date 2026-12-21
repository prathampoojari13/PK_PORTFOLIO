import { Download, Eye, FileText, FolderInput } from 'lucide-react';
import { PROFILE } from '../data/profile';
import './ResumeSection.css';

export function ResumeSection() {
  const { isSupplied, fileName, publicPath } = PROFILE.resume;

  return (
    <section
      id="resume"
      className="section-shell resume-section"
      aria-labelledby="resume-heading"
    >
      <div className="container">
        <div className="resume-card glass-panel">
          <div className="resume-info">
            <p className="type-eyebrow">04 · Curriculum Vitae</p>
            <h2 id="resume-heading" className="type-section resume-title">
              Resume
            </h2>
            <p className="type-body resume-desc">
              {isSupplied
                ? 'View the PDF directly in your browser or download a copy for offline review.'
                : 'A verified PDF resume has not been added to this repository yet. Once supplied, View and Download actions will activate automatically.'}
            </p>

            {!isSupplied && (
              <div className="resume-setup-box" role="note">
                <FolderInput size={16} aria-hidden="true" className="resume-setup-icon" />
                <div className="type-meta">
                  <strong>Setup Placeholder:</strong> Place your actual PDF at{' '}
                  <code>public/resume/{fileName}</code> and set{' '}
                  <code>PROFILE.resume.isSupplied = true</code> in{' '}
                  <code>src/data/profile.ts</code>.
                </div>
              </div>
            )}
          </div>

          <div className="resume-actions">
            {isSupplied ? (
              <>
                <a
                  href={publicPath}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn-primary"
                >
                  <Eye size={15} aria-hidden="true" />
                  <span>View Resume</span>
                </a>
                <a href={publicPath} download={fileName} className="btn-secondary">
                  <Download size={15} aria-hidden="true" />
                  <span>Download Resume</span>
                </a>
              </>
            ) : (
              <div className="resume-disabled-group" aria-label="Resume actions awaiting PDF">
                <button type="button" className="btn-secondary resume-btn-disabled" disabled>
                  <FileText size={15} aria-hidden="true" />
                  <span>View Resume (PDF Pending)</span>
                </button>
                <button type="button" className="btn-secondary resume-btn-disabled" disabled>
                  <Download size={15} aria-hidden="true" />
                  <span>Download Resume (PDF Pending)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
