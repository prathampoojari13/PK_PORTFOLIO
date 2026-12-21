export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    category: 'Programming Languages',
    items: ['C', 'C++', 'Python', 'TypeScript', 'HTML / CSS'],
  },
  {
    id: 'frontend',
    category: 'Frontend Development',
    items: ['React'],
  },
  {
    id: 'backend',
    category: 'Backend Development',
    items: ['FastAPI'],
  },
  {
    id: 'databases',
    category: 'Databases',
    items: ['PostgreSQL', 'MySQL'],
  },
  {
    id: 'tools',
    category: 'Tools & Version Control',
    items: ['Git', 'GitHub'],
  },
  {
    id: 'ai',
    category: 'AI & Agent Tooling',
    items: ['Google ADK', 'Gemini'],
  },
  {
    id: 'fundamentals',
    category: 'CS Fundamentals',
    items: ['Data Structures & Algorithms'],
  },
];

export const INTERESTS: string[] = [
  'Software Engineering',
  'Open-Source Contributions',
  'Backend Systems & Databases',
  'Civic Technology',
  'AI-Assisted Developer Tooling',
];
