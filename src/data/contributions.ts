export type ContributionType = 'pull_request' | 'issue';

export type ContributionStatus =
  | 'Merged'
  | 'Open'
  | 'Closed'
  | 'In Review'
  | 'Placeholder — Unverified';

export interface ContributionRecord {
  id: string;
  owner: string;
  repository: string;
  number: number | null;
  type: ContributionType;
  title: string;
  status: ContributionStatus;
  problem: string;
  implementation: string;
  technologies: string[];
  url: string;
  isPlaceholder: boolean;
}

/**
 * Typed open-source contribution records.
 * Note: No external PRs or issues have been verified yet from public sources.
 * Keep `isPlaceholder: true` until real, verifiable GitHub PR/issue URLs are supplied.
 */
export const CONTRIBUTIONS: ContributionRecord[] = [
  {
    id: 'oss-slot-01',
    owner: 'placeholder-org',
    repository: 'upstream-repository-one',
    number: null,
    type: 'pull_request',
    title: 'Sample Slot 01 — Verified Upstream Pull Request',
    status: 'Placeholder — Unverified',
    problem:
      'Placeholder: Add the verified issue or bug report context from the upstream repository.',
    implementation:
      'Placeholder: Summarize your actual implementation, design trade-offs, and test coverage.',
    technologies: ['TypeScript', 'React'],
    url: 'https://github.com/prathampoojari13',
    isPlaceholder: true,
  },
  {
    id: 'oss-slot-02',
    owner: 'placeholder-org',
    repository: 'upstream-repository-two',
    number: null,
    type: 'pull_request',
    title: 'Sample Slot 02 — Verified Backend or CLI Contribution',
    status: 'Placeholder — Unverified',
    problem:
      'Placeholder: Describe the verified performance, reliability, or API behavior issue addressed.',
    implementation:
      'Placeholder: Summarize the verified code changes and maintainer review iterations.',
    technologies: ['Python', 'FastAPI'],
    url: 'https://github.com/prathampoojari13',
    isPlaceholder: true,
  },
  {
    id: 'oss-slot-03',
    owner: 'placeholder-org',
    repository: 'upstream-repository-three',
    number: null,
    type: 'issue',
    title: 'Sample Slot 03 — Verified Issue Analysis or Tooling Fix',
    status: 'Placeholder — Unverified',
    problem:
      'Placeholder: Document the verified edge case, schema bug, or documentation gap.',
    implementation:
      'Placeholder: Summarize the proposed or merged fix and validation steps.',
    technologies: ['PostgreSQL', 'Git'],
    url: 'https://github.com/prathampoojari13',
    isPlaceholder: true,
  },
];
