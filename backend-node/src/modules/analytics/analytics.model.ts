import mongoose, { Schema, Document } from 'mongoose';

export interface IAnalytics extends Document {
  eventType: string;
  projectId?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  meta: any;
  createdAt: Date;
}

const analyticsSchema = new Schema<IAnalytics>(
  {
    eventType: { type: String, required: true, index: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    meta: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
);

export const AnalyticsModel = mongoose.model<IAnalytics>('Analytics', analyticsSchema);
