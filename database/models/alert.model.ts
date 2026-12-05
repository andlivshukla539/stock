import { Schema, model, models, type Document, type Model } from 'mongoose';

export type AlertCondition = 'above' | 'below';

export interface PriceAlertItem extends Document {
  userId: string;
  email: string;
  symbol: string;
  company: string;
  condition: AlertCondition;
  target: number;
  active: boolean;
  createdAt: Date;
  triggeredAt: Date | null;
}

const PriceAlertSchema = new Schema<PriceAlertItem>(
  {
    userId: { type: String, required: true, index: true },
    email: { type: String, required: true },
    symbol: { type: String, required: true, uppercase: true, trim: true },
    company: { type: String, required: true, trim: true },
    condition: { type: String, enum: ['above', 'below'], required: true },
    target: { type: Number, required: true },
    active: { type: Boolean, default: true, index: true },
    createdAt: { type: Date, default: Date.now },
    triggeredAt: { type: Date, default: null },
  },
  { timestamps: false }
);

PriceAlertSchema.index({ userId: 1, symbol: 1 });

export const PriceAlert: Model<PriceAlertItem> =
  (models?.PriceAlert as Model<PriceAlertItem>) ||
  model<PriceAlertItem>('PriceAlert', PriceAlertSchema);
