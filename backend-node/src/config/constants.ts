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
  requirementMatch: 0.25,
  domainMatch: 0.20,
  compatibility: 0.15,
  scalability: 0.15,
  experienceFit: 0.10,
  deploymentFit: 0.10,
  popularity: 0.05
};

export const KNOWLEDGE_VERSION = 'v1.0.0';
export const SYSTEM_MODEL_VERSION = 'v1.0.0-hybrid';
