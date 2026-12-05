"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/better-auth/auth";
import { getCurrentUser } from "@/lib/server/session";
import { savePreferences } from "@/lib/data/preferences";
import { rateLimit } from "@/lib/rate-limit";

export const saveSettings = async ({
    name,
    country,
    investmentGoals,
    riskTolerance,
    preferredIndustry,
    digestEnabled,
}: {
    name: string;
    country: string;
    investmentGoals: string;
    riskTolerance: string;
    preferredIndustry: string;
    digestEnabled: boolean;
}): Promise<ActionResult<undefined>> => {
    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Sign in to update your settings" };

    const trimmedName = typeof name === "string" ? name.trim() : "";

    if (trimmedName.length < 2 || trimmedName.length > 80) {
        return { success: false, error: "Your name should be between 2 and 80 characters" };
    }

    const limit = rateLimit(`settings:${user.id}`, 20, 60_000);
    if (!limit.success) {
        return { success: false, error: "Too many changes. Please wait a moment." };
    }

    try {
        await auth.api.updateUser({
            body: { name: trimmedName },
            headers: await headers(),
        });
    } catch (error) {
        console.error("updateUser failed", error);
        return { success: false, error: "Could not update your profile" };
    }

    try {
        await savePreferences(user.id, {
            country,
            investmentGoals,
            riskTolerance,
            preferredIndustry,
            digestEnabled: Boolean(digestEnabled),
        });
    } catch (error) {
        console.error("savePreferences failed", error);
        return { success: false, error: "Profile saved, but your preferences could not be stored" };
    }

    revalidatePath("/settings");
    revalidatePath("/");

    return { success: true, data: undefined };
};

export const changePassword = async ({
    currentPassword,
    newPassword,
}: {
    currentPassword: string;
    newPassword: string;
}): Promise<ActionResult<undefined>> => {
    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Sign in to change your password" };

    if (typeof newPassword !== "string" || newPassword.length < 8) {
        return { success: false, error: "Your new password must be at least 8 characters" };
    }

    const limit = rateLimit(`password:${user.id}`, 5, 10 * 60_000);
    if (!limit.success) {
        return { success: false, error: "Too many attempts. Try again in a few minutes." };
    }

    try {
        await auth.api.changePassword({
            body: { currentPassword, newPassword, revokeOtherSessions: true },
            headers: await headers(),
        });
    } catch (error) {
        console.error("changePassword failed", error);
        return {
            success: false,
            error: "Could not change your password. Check your current password and try again.",
        };
    }

    return { success: true, data: undefined };
};
