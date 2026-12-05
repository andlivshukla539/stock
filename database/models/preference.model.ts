import { Schema, model, models, type Document, type Model } from 'mongoose';

export interface UserPreferenceItem extends Document {
  userId: string;
  country: string;
  investmentGoals: string;
  riskTolerance: string;
  preferredIndustry: string;
  digestEnabled: boolean;
  updatedAt: Date;
}

const UserPreferenceSchema = new Schema<UserPreferenceItem>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    country: { type: String, default: 'US' },
    investmentGoals: { type: String, default: 'Growth' },
    riskTolerance: { type: String, default: 'Medium' },
    preferredIndustry: { type: String, default: 'Technology' },
    digestEnabled: { type: Boolean, default: true },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export const UserPreference: Model<UserPreferenceItem> =
  (models?.UserPreference as Model<UserPreferenceItem>) ||
  model<UserPreferenceItem>('UserPreference', UserPreferenceSchema);
