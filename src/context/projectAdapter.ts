import type { Project, DbTable, ApiEndpoint } from './ProjectContext'

interface Technology {
  name: string
  strengths: string[]
  weaknesses: string[]
  popularity: number
  scalability: string
  learningCurve: string
}
interface Rating {
  score:number
  factors:Record<string,number>
  evidence:Record<string,string>
}
interface Comparison extends Rating {
  id:string
  name:string
  stackScore:number
  reason:string
  tradeoff:string
}
type Scenario={name:string,days:number,capacity:number,effort:number,gap:number,total:number,balance:number,status:string}
export type Graph={title:string,nodes:{id:string,label:string,detail:string,level:number}[],edges:{from:string,to:string,label:string}[]}
type EvidenceCheck={id:string,title:string,source:string,met:boolean,evidence:string,priority:string,action:string}
export type CareerProfile={role:string,contribution?:string,tools?:string,result?:string,proof?:{skill:string,note:string}[],repository?:string,flags?:string[]}
type Criterion={id:string,name:string,task:string}
type Check={label:string,met:boolean}
export type Career={role:string,roles:string[],profile:CareerProfile,choices:Record<string,Criterion[]>,
 criteria:(Criterion & {familiar:boolean,note?:string})[],roadmap:{step:number,topic:string,exercise:string,tools:string}[],
 expectations:Check[],resumeChecks:Check[],portfolio:{id:string,action:string,found:boolean}[],portfolioScore:number|null,
 resumeScore:number,roleScore:number,questions:{question:string,hint:string}[],bullets:string[],disclaimer:string,markdown:string}
export interface Snapshot {
  career?:Career
  workflow?: {
    track:string, software:boolean, design:string, owner:string, method?:string, source?:string,
    audience:string,scope:string,outcome:string,scale:string,budget:number,timeline:string,teamSize:number,
    stages:{phaseIndex:number,name:string,deliverable:string,owner:string,dependsOn:number[],description:string,dueWeek:number}[],
    metrics:string[],resources:string[],risk:string,mitigation:string, checks:{name:string,met:boolean,action:string}[],
    readiness:number,scheduleNote:string,markdown:string
  }
  requirement: {
    detectedDomain: string
    allDomains: { domain: string }[]
    projectComplexity: string
    keywords: string[]
    functionalRequirements: string[]
    technicalRequirements: string[]
    nonFunctionalRequirements?: string[]
    successCriteria?: string
    completeness?: number
    missingInformation: string[]
    confidence: number
  }
  recommendations: (Partial<Rating> & { technology: Technology, category: string, reasons: string[], alternatives: Technology[], comparisons?:Comparison[] })[]
  explanation: {
    version?:string, stackScore?:number, weights?:Record<string,number>, evaluated?:number,
    warnings?:string[], exclusions?:string[], summary: string, details: {technologyName: string, tradeoffs: string[]}[] }
  architecture: {
    design?:{diagrams:Graph[],entities:DbTable[],endpoints:ApiEndpoint[],storage:string,openapi?:Record<string,unknown>,markdown:string}
    architecturalPattern: string
    frontendArchitecture: string
    backendArchitecture: string
    databaseArchitecture: string
    apiArchitecture: string
    deploymentArchitecture: string
    authenticationArchitecture: string
    dataFlow: string[]
    folderStructure: string[]
  }
  planning: {
    feasibility?:{
      current:Scenario & {labor:number|null,fixed:number|null,recurring:number|null,contingency:number}
      alternatives:Scenario[],budget:number,requiredTeam:number,neededDays:number,complete:boolean,markdown:string,
      assumptions:string[],allocation:{stage:string,owner:string,hours:number}[],risks:Project['planning']['riskAnalysis']
    }
    milestones: {title: string, dueWeek: number}[]
    weeklyPlan: {weekNumber: number, focusArea: string, tasks: string[]}[]
    learningPath: {technology: string, steps: string[]}[]
    risks: string[]
    estimatedWeeks: number
  }
  evaluation: {
    review?:{
      summary:{version:string,track:string,met:string[],overall:number}
      groups:{key:string,label:string,score:number,items:EvidenceCheck[]}[]
      actions:EvidenceCheck[],status:string,disclaimer:string,markdown:string
      comparison:null|{before:number,delta:number,rows:{label:string,before:number,after:number}[],gained:string[],lost:string[]}
    }
    overallScore: number
    categoryScores: Record<'complexity'|'innovation'|'maintainability'|'scalability'|'security'|'feasibility'|'technicalQuality', number>
    resumeImpactScore: number
    placementReadinessScore: number
    improvements: string[]
    weaknesses: string[]
    strengths: string[]
  }
  mlPredictions: {
    applicable?: boolean
    lateRisk?:number
    inputs?:Record<string,number>
    warnings?:string[]
    markdown?:string
    sensitivity?:{field:string,before:number,after:number,acceptance:number,risk:number,weeks:number,cost:number}[]
    intervals?:Record<string,number[]>
    benchmark?:{source:string,train:number,validation:number,calibration?:number,test:number,results:Record<string,{selected:string,metric:string,baseline:number,coverage?:number,reliability?:{index:number,n:number,forecast:number,observed:number}[],models:{name:string,validationLoss:number,testLoss:number,rawBrier?:number,accuracy?:number,auc?:number,r2?:number}[]}>}
    successProbability: number
    complexityScore: number
    timelineWeeks: number
    estimatedMonthlyCost: number
    modelVersion: string
    isFallback: boolean
  }
}
export type SavedProject = Pick<Project,'title'|'description'|'domain'|'projectType'|'features'|'teamSize'|'timeline'|
  'experienceLevel'|'expectedScale'|'deploymentPreference'|'constraints'> & {
  _id: string, createdAt: string, targetUsers: string, preferredTechnologies: string[], budget: number, snapshot: Snapshot
}

export function fromServer(saved: SavedProject): Project {
  const {requirement:r, recommendations, explanation, planning:p, architecture:a, evaluation:e, mlPredictions:ml} = saved.snapshot
  return {
    ...saved, id: saved._id, domain: r.detectedDomain, difficulty: r.projectComplexity,
    expectedUsers: saved.targetUsers, preferredTech: saved.preferredTechnologies, budget: '$' + saved.budget,
    analysis: {
      summary: [...r.functionalRequirements, ...r.technicalRequirements, ...(r.nonFunctionalRequirements || [])].join(' • ') || saved.description,
      confidence: r.completeness ?? Math.round(r.confidence * 100), detectedDomains: r.allDomains.map(d => d.domain),
      keywords: r.keywords, suggestions: [...r.missingInformation, ...e.weaknesses]
    },
    recommendation: {
      recommendedStack: recommendations.map(t => ({name: t.technology.name, category:t.category, reason:t.reasons.join(' · ')})),
      alternatives: recommendations.flatMap(t => t.alternatives.map(alt => ({
        category:t.category, name:alt.name, fit:t.comparisons?.find(c=>c.name===alt.name)?.stackScore, pros:alt.strengths, cons:alt.weaknesses,
        popularity:alt.popularity, learningCurve:alt.learningCurve, scalability:alt.scalability
      }))),
      whySelected: explanation.summary
    },
    architecture: {
      folderStructure:a.folderStructure.join('\n'), databaseDesign:a.design?.entities??[], apiStructure:a.design?.endpoints??[],
      deploymentDiagram:[a.deploymentArchitecture], workflowDiagram:a.dataFlow
    },
    planning: {
      milestones:p.milestones.map((m,i) => ({id:i+1, name:m.title, duration:'Week '+m.dueWeek, status:'pending'})),
      sprintPlanning:p.weeklyPlan.map(w => ({sprint:'Week '+w.weekNumber, goals:[w.focusArea], tasks:w.tasks})),
      learningPath:p.learningPath.map(l => ({topic:l.technology, resource:l.steps.join(' → ')})),
      costEstimate:saved.snapshot.workflow?.software===false?[{category:'Project budget',cost:'$'+saved.budget,details:'Available budget'}]:[{category:'Monthly infrastructure', cost:ml.isFallback ? 'Unavailable' : '$'+ml.estimatedMonthlyCost+' / Month',
        details:ml.isFallback ? 'ML service used fallback values.' : ml.modelVersion}],
      riskAnalysis:p.feasibility?.risks??p.risks.map(risk => ({risk, impact:'Unrated', mitigation:'Mitigation pending review'}))
    },
    evaluation: {scores:{...e.categoryScores, overall:e.overallScore, resume:e.resumeImpactScore, placement:e.placementReadinessScore},
      suggestions:[...e.weaknesses,...e.improvements]}
  }
}
