import mongoose, { Schema, Document } from 'mongoose';

export interface IFeedback extends Document {
  projectId?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  technologyId?: string;
  feedbackType: 'accepted' | 'rejected' | 'useful' | 'not_useful' | 'timeline_accurate' | 'timeline_inaccurate';
  comments?: string;
  createdAt: Date;
}

const feedbackSchema = new Schema<IFeedback>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    technologyId: { type: String, index: true },
    feedbackType: {
      type: String,
      enum: ['accepted', 'rejected', 'useful', 'not_useful', 'timeline_accurate', 'timeline_inaccurate'],
      required: true
    },
    comments: { type: String }
  },
  { timestamps: true }
);

export const FeedbackModel = mongoose.model<IFeedback>('Feedback', feedbackSchema);
