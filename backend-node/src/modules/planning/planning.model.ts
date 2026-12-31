import mongoose, { Schema, Document } from 'mongoose';

export interface IPlanningResult extends Document {
  projectId?: mongoose.Types.ObjectId;
  developmentPhases: any[];
  milestones: any[];
  weeklyPlan: any[];
  estimatedWeeks: number;
  availableBudget?: number;
  estimatedCost: number | null;
  learningPath: any[];
  risks: string[];
  createdAt: Date;
}

const planningResultSchema = new Schema<IPlanningResult>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    developmentPhases: [{ type: Schema.Types.Mixed }],
    milestones: [{ type: Schema.Types.Mixed }],
    weeklyPlan: [{ type: Schema.Types.Mixed }],
    estimatedWeeks: { type: Number, default: 8 },
    availableBudget: Number,
    estimatedCost: { type:Number, default:null },
    learningPath: [{ type: Schema.Types.Mixed }],
    risks: [{ type: String }]
  },
  { timestamps: true }
);

export const PlanningModel = mongoose.model<IPlanningResult>('PlanningResult', planningResultSchema);
