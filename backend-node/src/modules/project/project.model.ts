import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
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
    title: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true },
    features: [{ type: String }],
    projectType: { type: String, enum: ['Technical', 'Non-Technical', 'Research'], default: 'Technical' },
    domain: { type: String, required: true, index: true },
    budget: { type: Number, default: 5000 },
    timeline: { type: String, default: '8 Weeks' },
    teamSize: { type: Number, default: 2 },
    experienceLevel: { type: String, default: 'Intermediate' },
    targetUsers: { type: String, default: 'General Public' },
    expectedScale: { type: String, default: 'Medium' },
    preferredTechnologies: [{ type: String }],
    constraints: [{ type: String }],
    deploymentPreference: { type: String, default: 'Docker Cloud' },
    status: { type: String, enum: ['draft', 'analyzed', 'in_progress', 'completed'], default: 'draft' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }
  },
  { timestamps: true }
);

projectSchema.index({ createdBy: 1, createdAt: -1 });

export const ProjectModel = mongoose.model<IProject>('Project', projectSchema);
