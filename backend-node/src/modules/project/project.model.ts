import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
  resources?: import('../../core/feasibility/estimate').Resources;
  evidence?:{id:string,note:string}[];
  priority?:'Balanced'|'Familiar tools'|'Low overhead'|'Fast delivery';
  workflow?:string;
  study?:import("./outcomes").Study;
  execution?:import("./execution").Boards;
  completedLessons?:string[];
  snapshot?: unknown;
  answers?: Record<string,string>;
  assumed?:string[];
  title: string;
  description: string;
  features: string[];
  projectType: 'Technical' | 'Non-Technical' | 'Research';
  domain: string;
  budget: number;
  timeline: string;
  teamSize: number;
  experienceLevel: string;
  targetUsers: string;
  expectedScale: string;
  existingSkills?: string[];
  requiredTechnologies?: string[];
  excludedTechnologies?: string[];
  preferredTechnologies: string[];
  constraints: string[];
  deploymentPreference: string;
  status: 'draft' | 'analyzed' | 'in_progress' | 'completed';
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    evidence:{type:[Schema.Types.Mixed],default:undefined},
    resources:Schema.Types.Mixed,
    study:{type:Schema.Types.Mixed,select:false},
    execution:{type:Schema.Types.Mixed,select:false},
    completedLessons:{type:[String],default:[]},
    priority:{type:String,default:'Balanced'},
    workflow:{type:String,default:"Auto"},
    snapshot: Schema.Types.Mixed,
    answers: Schema.Types.Mixed,
    assumed:{type:[String],default:undefined},
    title: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true },
    features: [{ type: String }],
    projectType: { type: String, enum: ['Technical', 'Non-Technical', 'Research'] },
    domain: { type: String, default: 'Auto', index: true },
    budget: { type: Number },
    timeline: { type: String },
    teamSize: { type: Number },
    experienceLevel: { type: String },
    targetUsers: { type: String },
    expectedScale: { type: String },
    existingSkills: [{ type:String }],
    requiredTechnologies: [{ type:String }],
    excludedTechnologies: [{ type:String }],
    preferredTechnologies: [{ type: String }],
    constraints: [{ type: String }],
    deploymentPreference: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'analyzed', 'in_progress', 'completed'], default: 'draft' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }
  },
  { timestamps: true }
);

projectSchema.index({ createdBy: 1, createdAt: -1 });

export const ProjectModel = mongoose.model<IProject>('Project', projectSchema);
