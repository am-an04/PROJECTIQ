export interface TechnologyItem {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'DevOps' | 'Methodology' | 'AI/ML';
  description: string;
  tags: string[];
  bestUseCases: string[];
  supportedProjectTypes: ('Technical' | 'Non-Technical' | 'Research')[];
  strengths: string[];
  weaknesses: string[];
  alternatives: string[];
  compatibility: string[];
  learningCurve: 'Easy' | 'Moderate' | 'Steep';
  scalability: 'Low' | 'Moderate' | 'High' | 'Very High';
  popularity: number;
  enterpriseReady: boolean;
  openSource: boolean;
  license: string;
}

export interface PhaseTemplate {
  phaseIndex: number;
  name: string;
  description: string;
}

export interface MilestoneTemplate {
  title: string;
  dueWeek: number;
}
