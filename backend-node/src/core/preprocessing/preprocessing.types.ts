export interface PreprocessedText {
  raw: string;
  normalized: string;
  tokens: string[];
  keywords: string[];
  entities: string[];
}

export interface RawProjectInput {
  title: string;
  description: string;
  features?: string[];
  projectType?: string;
  domain?: string;
  budget?: number;
  timeline?: string;
  teamSize?: number;
  experienceLevel?: string;
  targetUsers?: string;
  expectedScale?: string;
  preferredTechnologies?: string[];
  constraints?: string[];
  deploymentPreference?: string;
}
