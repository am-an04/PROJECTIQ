export interface DomainConfidence {
  domain: string;
  confidence: number;
}

export interface RequirementAnalysisResult {
  detectedDomain: string;
  allDomains: DomainConfidence[];
  domainConfidence: number;
  keywords: string[];
  projectComplexity: 'Easy' | 'Intermediate' | 'Hard' | 'Expert';
  complexityScore: number;
  scale: string;
  functionalRequirements: string[];
  technicalRequirements: string[];
  constraints: string[];
  risks: string[];
  successCriteria?: string;
  nonFunctionalRequirements: string[];
  completeness: number;
  missingInformation: string[];
  confidence: number;
}
