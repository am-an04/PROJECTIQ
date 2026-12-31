export interface PreprocessedText {
  raw: string;
  normalized: string;
  tokens: string[];
  keywords: string[];
  entities: string[];
}

export interface RawProjectInput {
  resources?: import('../../core/feasibility/estimate').Resources;
  evidence?:{id:string,note:string}[];
  priority?:'Balanced'|'Familiar tools'|'Low overhead'|'Fast delivery';
  workflow?:string;
  answers?: Record<string,string>;
  assumed?:string[];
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
  existingSkills?: string[];
  requiredTechnologies?: string[];
  excludedTechnologies?: string[];
  preferredTechnologies?: string[];
  constraints?: string[];
  deploymentPreference?: string;
}
