import { cache } from "react";
import mongoose from "mongoose";
import { PriceAlert, type AlertCondition } from "@/database/models/alert.model";

/** Server-only persistence for price alerts. Never exposed as a server action. */

const toAlert = (doc: {
    _id: unknown;
    symbol: string;
    company: string;
    condition: AlertCondition;
    target: number;
    createdAt: Date;
    triggeredAt: Date | null;
}): PriceAlert => ({
    id: String(doc._id),
    symbol: String(doc.symbol),
    company: String(doc.company),
    condition: doc.condition,
    target: doc.target,
    createdAt: new Date(doc.createdAt).toISOString(),
    triggeredAt: doc.triggeredAt ? new Date(doc.triggeredAt).toISOString() : null,
});

export const getAlerts = cache(async (userId: string): Promise<PriceAlert[]> => {
    if (!userId) return [];

    const alerts = await PriceAlert.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();

    return alerts.map(toAlert);
});

export type AlertCheckItem = {
    id: string;
    email: string;
    symbol: string;
    company: string;
    condition: AlertCondition;
    target: number;
};

/** Active alerts across all users, used by the Inngest cron. */
export const getActiveAlerts = async (): Promise<AlertCheckItem[]> => {
    const alerts = await PriceAlert.find({ active: true }).limit(500).lean();

    return alerts.map((doc) => ({
        id: String(doc._id),
        email: String(doc.email),
        symbol: String(doc.symbol),
        company: String(doc.company),
        condition: doc.condition,
        target: doc.target,
    }));
};

export const createAlert = async ({
    userId,
    email,
    symbol,
    company,
    condition,
    target,
}: {
    userId: string;
    email: string;
    symbol: string;
    company: string;
    condition: AlertCondition;
    target: number;
}): Promise<string> => {
    const created = await PriceAlert.create({ userId, email, symbol, company, condition, target });

    return String(created._id);
};

export const deleteAlert = async (userId: string, alertId: string): Promise<boolean> => {
    if (!mongoose.Types.ObjectId.isValid(alertId)) return false;

    const result = await PriceAlert.deleteOne({ _id: alertId, userId });

    return result.deletedCount > 0;
};

export const markAlertTriggered = async (alertId: string): Promise<void> => {
    if (!mongoose.Types.ObjectId.isValid(alertId)) return;

    await PriceAlert.updateOne({ _id: alertId }, { active: false, triggeredAt: new Date() });
};
