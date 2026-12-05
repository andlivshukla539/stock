import { cache } from "react";
import { UserPreference } from "@/database/models/preference.model";

/** Server-only user preferences (onboarding answers + digest opt-in). */

const DEFAULTS: UserPreferences = {
    country: "US",
    investmentGoals: "Growth",
    riskTolerance: "Medium",
    preferredIndustry: "Technology",
    digestEnabled: true,
};

export const getPreferences = cache(async (userId: string): Promise<UserPreferences> => {
    if (!userId) return DEFAULTS;

    const doc = await UserPreference.findOne({ userId }).lean();

    if (!doc) return DEFAULTS;

    return {
        country: String(doc.country ?? DEFAULTS.country),
        investmentGoals: String(doc.investmentGoals ?? DEFAULTS.investmentGoals),
        riskTolerance: String(doc.riskTolerance ?? DEFAULTS.riskTolerance),
        preferredIndustry: String(doc.preferredIndustry ?? DEFAULTS.preferredIndustry),
        digestEnabled: doc.digestEnabled !== false,
    };
});

export const savePreferences = async (userId: string, preferences: UserPreferences): Promise<void> => {
    await UserPreference.updateOne(
        { userId },
        { $set: { ...preferences, updatedAt: new Date() } },
        { upsert: true }
    );
};
