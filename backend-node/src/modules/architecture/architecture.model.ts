import mongoose, { Schema, Document } from 'mongoose';

export interface IArchitectureResult extends Document {
  projectId?: mongoose.Types.ObjectId;
  design?:unknown;
  architecturalPattern: string;
  frontendArchitecture: string;
  backendArchitecture: string;
  databaseArchitecture: string;
  apiArchitecture: string;
  authenticationArchitecture: string;
  deploymentArchitecture: string;
  folderStructure: string[];
  dataFlow: string[];
  createdAt: Date;
}

const architectureResultSchema = new Schema<IArchitectureResult>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    design:Schema.Types.Mixed,
    architecturalPattern: { type: String, required: true },
    frontendArchitecture: { type: String, required: true },
    backendArchitecture: { type: String, required: true },
    databaseArchitecture: { type: String, required: true },
    apiArchitecture: { type: String, required: true },
    authenticationArchitecture: { type: String, required: true },
    deploymentArchitecture: { type: String, required: true },
    folderStructure: [{ type: String }],
    dataFlow: [{ type: String }]
  },
  { timestamps: true }
);

export const ArchitectureModel = mongoose.model<IArchitectureResult>('ArchitectureResult', architectureResultSchema);
