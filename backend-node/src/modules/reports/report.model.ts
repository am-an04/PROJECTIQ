import mongoose, { Schema, Document } from 'mongoose';

export interface IReport extends Document {
  projectId?: mongoose.Types.ObjectId;
  format: 'json' | 'markdown' | 'pdf';
  content: string;
  summary: any;
  createdAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    format: { type: String, enum: ['json', 'markdown', 'pdf'], default: 'json' },
    content: { type: String, required: true },
    summary: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
);

export const ReportModel = mongoose.model<IReport>('Report', reportSchema);
