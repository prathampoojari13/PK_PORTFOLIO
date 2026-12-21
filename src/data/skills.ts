export interface SkillGroup {
  category: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Languages',
    items: ['C', 'C++', 'Python', 'TypeScript', 'HTML / CSS'],
  },
  {
    category: 'Frameworks & Web',
    items: ['React', 'FastAPI'],
  },
  {
    category: 'Databases & Tooling',
    items: ['PostgreSQL', 'MySQL', 'Git', 'GitHub'],
  },
  {
    category: 'Core & AI',
    items: ['Data Structures & Algorithms', 'Google ADK', 'Gemini'],
  },
];

export const INTERESTS: string[] = [
  'Open-Source Engineering',
  'Full-Stack Systems',
  'Developer Tooling',
  'Applied AI & Agents',
];
