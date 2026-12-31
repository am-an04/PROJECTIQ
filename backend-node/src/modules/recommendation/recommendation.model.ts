import mongoose, { Schema, Document } from 'mongoose';

export interface IRecommendation extends Document {
  projectId?: mongoose.Types.ObjectId;
  recommendations: any[];
  explanation: any;
  confidence: number;
  knowledgeVersion: string;
  createdAt: Date;
}

const recommendationSchema = new Schema<IRecommendation>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    recommendations: [{ type: Schema.Types.Mixed }],
    explanation: { type: Schema.Types.Mixed },
    confidence: { type: Number, default: 0.9 },
    knowledgeVersion: { type: String, default: 'v1.0.0' }
  },
  { timestamps: true }
);

export const RecommendationModel = mongoose.model<IRecommendation>('Recommendation', recommendationSchema);
