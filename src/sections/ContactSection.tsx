import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import './ContactSection.css';

type CopyState = 'idle' | 'copied' | 'error';

export function ContactSection() {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    if (!navigator.clipboard) {
      setCopyState('error');
      timerRef.current = window.setTimeout(() => setCopyState('idle'), 3000);
      return;
    }
    try {
      await navigator.clipboard.writeText(PROFILE.links.email);
      setCopyState('copied');
      timerRef.current = window.setTimeout(() => setCopyState('idle'), 2400);
    } catch {
      setCopyState('error');
      timerRef.current = window.setTimeout(() => setCopyState('idle'), 3000);
    }
  };

  return (
    <footer
      id="contact"
      className="section-shell contact-section"
      aria-labelledby="contact-heading"
    >
      <div className="container">
        <div className="contact-panel glass-panel">
          <div className="contact-lead">
            <p className="type-eyebrow">05 · Connect</p>
            <h2 id="contact-heading" className="type-section contact-title">
              Let&apos;s Build &amp; Collaborate
            </h2>
            <p className="type-body contact-desc">
              Open to open-source collaboration, software engineering discussions, and building
              dependable systems. Reach out directly via email or developer profiles below.
            </p>
          </div>

          <div className="contact-links-grid">
            <a
              href={PROFILE.links.mailto}
              className="contact-card glass-panel"
              aria-label={`Send email to ${PROFILE.links.email}`}
            >
              <div className="contact-card-top">
                <Mail size={18} aria-hidden="true" className="contact-icon" />
                <ArrowUpRight size={15} aria-hidden="true" className="contact-arrow" />
              </div>
              <span className="contact-card-label">Email</span>
              <span className="contact-card-value">{PROFILE.links.email}</span>
            </a>

            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noreferrer noopener"
              className="contact-card glass-panel"
              aria-label="Visit GitHub profile"
            >
              <div className="contact-card-top">
                <Github size={18} aria-hidden="true" className="contact-icon" />
                <ArrowUpRight size={15} aria-hidden="true" className="contact-arrow" />
              </div>
              <span className="contact-card-label">GitHub</span>
              <span className="contact-card-value">@prathampoojari13</span>
            </a>

            <a
              href={PROFILE.links.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              className="contact-card glass-panel"
              aria-label="Visit LinkedIn profile"
            >
              <div className="contact-card-top">
                <Linkedin size={18} aria-hidden="true" className="contact-icon" />
                <ArrowUpRight size={15} aria-hidden="true" className="contact-arrow" />
              </div>
              <span className="contact-card-label">LinkedIn</span>
              <span className="contact-card-value">Pratham K.</span>
            </a>
          </div>

          <div className="contact-actions-row">
            <button
              type="button"
              className="btn-secondary"
              onClick={handleCopyEmail}
              aria-live="polite"
            >
              {copyState === 'copied' ? (
                <>
                  <Check size={14} aria-hidden="true" />
                  <span>Email Copied</span>
                </>
              ) : copyState === 'error' ? (
                <>
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>Clipboard Unavailable — Use Email Link</span>
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" />
                  <span>Copy Email Address</span>
                </>
              )}
            </button>

            {PROFILE.resume.isSupplied ? (
              <a
                href={PROFILE.resume.publicPath}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-primary"
              >
                <FileText size={14} aria-hidden="true" />
                <span>View Resume PDF</span>
              </a>
            ) : (
              <a href="#resume" className="btn-secondary">
                <FileText size={14} aria-hidden="true" />
                <span>Resume Setup</span>
              </a>
            )}
          </div>
        </div>

        <div className="footer-bar">
          <p className="type-meta">
            {PROFILE.name} · {PROFILE.institution} · {PROFILE.location}
          </p>
          <a href="#home" className="footer-top-link" aria-label="Back to top">
            <span>Back to top</span>
            <ArrowUp size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
