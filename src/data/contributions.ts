export type ContributionStatus =
  | 'Merged'
  | 'Open'
  | 'In Review'
  | 'Placeholder — Unverified';

export interface ContributionRecord {
  id: string;
  repository: string;
  title: string;
  problem: string;
  implementation: string;
  technologies: string[];
  status: ContributionStatus;
  url: string;
  isPlaceholder: boolean;
}

/**
 * Verified open-source contribution records.
 * Note: Specific external PRs/issues could not be verified from public search alone,
 * so clearly labeled placeholders are provided below until verified links are supplied.
 */
export const CONTRIBUTIONS: ContributionRecord[] = [
  {
    id: 'oss-slot-01',
    repository: '[Placeholder] organization/repository-name',
    title: '[Placeholder] Verified Open-Source Pull Request #1',
    problem:
      'Placeholder: Describe the upstream issue or edge case addressed in the repository.',
    implementation:
      'Placeholder: Summarize the actual code changes, tests, and architectural decisions.',
    technologies: ['TypeScript', 'Python'],
    status: 'Placeholder — Unverified',
    url: 'https://github.com/prathampoojari13',
    isPlaceholder: true,
  },
  {
    id: 'oss-slot-02',
    repository: '[Placeholder] organization/repository-name',
    title: '[Placeholder] Verified Open-Source Pull Request #2',
    problem:
      'Placeholder: Describe the bug, performance bottleneck, or feature gap resolved.',
    implementation:
      'Placeholder: Summarize the implementation details and review feedback addressed.',
    technologies: ['React', 'FastAPI'],
    status: 'Placeholder — Unverified',
    url: 'https://github.com/prathampoojari13',
    isPlaceholder: true,
  },
  {
    id: 'oss-slot-03',
    repository: '[Placeholder] organization/repository-name',
    title: '[Placeholder] Verified Open-Source Pull Request #3',
    problem:
      'Placeholder: Describe the upstream documentation, CLI, or core module improvement.',
    implementation:
      'Placeholder: Summarize the verified technical changes submitted upstream.',
    technologies: ['PostgreSQL', 'Git'],
    status: 'Placeholder — Unverified',
    url: 'https://github.com/prathampoojari13',
    isPlaceholder: true,
  },
];
