export const PROJECT_TYPES = ['Technical', 'Non-Technical', 'Research'] as const;
export type ProjectType = typeof PROJECT_TYPES[number];

export const DOMAINS = [
  'Web Development',
  'Mobile Development',
  'Artificial Intelligence',
  'Machine Learning',
  'E-Commerce',
  'FinTech',
  'Healthcare',
  'Education',
  'IoT',
  'Blockchain',
  'Data Engineering',
  'Cloud',
  'Cybersecurity',
  'Research',
  'Non-Technical'
] as const;

export const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'] as const;
export const COMPLEXITY_LEVELS = ['Easy', 'Intermediate', 'Hard', 'Expert'] as const;

export const DEFAULT_SCORING_WEIGHTS = {
  requirements: 20, domain: 10, compatibility: 14, scale: 10, skills: 12,
  budget: 10, delivery: 8, deployment: 6, preference: 10
} as const;

export const KNOWLEDGE_VERSION = 'v3.0.0';
export const SYSTEM_MODEL_VERSION = 'v1.0.0-hybrid';
