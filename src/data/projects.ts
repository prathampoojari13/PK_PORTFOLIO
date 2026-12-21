export interface ProjectShowcase {
  id: 'nammaclean' | 'nammafix' | 'migrationguard';
  title: string;
  tagline: string;
  description: string;
  problemAddressed: string;
  architectureHighlights: string[];
  technologies: string[];
  role: string;
  repoUrl?: string;
  liveUrl?: string;
  hasUnverifiedDetails: boolean;
}

/**
 * Strictly limited to the three approved projects:
 * NammaClean, NammaFix, and MigrationGuard.
 */
export const PROJECTS: ProjectShowcase[] = [
  {
    id: 'nammaclean',
    title: 'NammaClean',
    tagline: 'Municipal Solid-Waste Management Prototype',
    description:
      '[Placeholder — Verify Exact Scope] A municipal solid-waste management prototype focused on structured civic waste operations, collection routing, and workflow visibility.',
    problemAddressed:
      '[Placeholder] Specific repository documentation for NammaClean was not publicly indexed; supply verified problem statement and metrics here.',
    architectureHighlights: [
      '[Placeholder] Verify core service architecture and database schema',
      '[Placeholder] Verify municipal workflow & citizen/operator modules',
    ],
    technologies: ['React', 'FastAPI', 'PostgreSQL'],
    role: '[Placeholder — Verify Role & Specific Contributions]',
    repoUrl: 'https://github.com/prathampoojari13',
    hasUnverifiedDetails: true,
  },
  {
    id: 'nammafix',
    title: 'NammaFix',
    tagline: 'Bengaluru Civic-Tech & Waste Visibility Platform',
    description:
      'A Bengaluru-focused civic-tech platform designed to improve waste collection visibility, track collection vehicles and routes, and enable citizens to report illegal dumping with location-aware media evidence.',
    problemAddressed:
      'Lack of real-time visibility into municipal waste collection routes and fragmented reporting channels for illegal dumping across urban wards.',
    architectureHighlights: [
      'Location-aware incident reporting with photo/video evidence capture',
      'AI-assisted issue analysis paired with interactive map integrations',
      'Full-stack React frontend backed by FastAPI services',
    ],
    technologies: ['React', 'FastAPI', 'Python', 'Maps Integration', 'AI Analysis'],
    role: 'Creator & Full-Stack Developer (verified on GitHub profile)',
    repoUrl: 'https://github.com/prathampoojari13',
    hasUnverifiedDetails: false,
  },
  {
    id: 'migrationguard',
    title: 'MigrationGuard',
    tagline: 'AI-Assisted Database Migration Safety Engine',
    description:
      'An AI-powered developer tool that evaluates database migrations before they reach production using automated safety checks, shadow-database validation, and a GO / WARN / NO-GO decision engine.',
    problemAddressed:
      'Risky schema migrations causing table locks, data loss, or production downtime when deployed without automated pre-flight validation.',
    architectureHighlights: [
      'Automated static & shadow-database migration validation workflows',
      'Structured GO / WARN / NO-GO risk classification engine',
      'Google ADK & Gemini integration for AI-assisted remediation guidance',
    ],
    technologies: ['Python', 'PostgreSQL', 'Google ADK', 'Gemini'],
    role: 'Creator & Systems Developer (verified on GitHub profile)',
    repoUrl: 'https://github.com/prathampoojari13',
    hasUnverifiedDetails: false,
  },
];
