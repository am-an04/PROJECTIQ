import mongoose, { Schema, Document } from 'mongoose';

export interface IEvaluationResult extends Document {
  projectId?: mongoose.Types.ObjectId;
  review?:unknown;
  overallScore: number;
  categoryScores: Record<string, number>;
  resumeImpactScore: number|null;
  placementReadinessScore: number|null;
  strengths: string[];
  weaknesses: string[];
  risks: string[];
  improvements: string[];
  createdAt: Date;
}

const evaluationResultSchema = new Schema<IEvaluationResult>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    review:Schema.Types.Mixed,
    overallScore: { type: Number, required: true },
    categoryScores: { type: Schema.Types.Mixed, required: true },
    resumeImpactScore: { type: Number, default:null },
    placementReadinessScore: { type: Number, default:null },
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    risks: [{ type: String }],
    improvements: [{ type: String }]
  },
  { timestamps: true }
);

export const EvaluationModel = mongoose.model<IEvaluationResult>('EvaluationResult', evaluationResultSchema);
