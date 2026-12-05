"use server";

import { revalidatePath } from "next/cache";
import { rateLimit } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/server/session";
import { createAlert, deleteAlert } from "@/lib/data/alerts";
import { isValidSymbol, normalizeSymbol } from "@/lib/validation";

const parseTarget = (value: unknown) => {
    const target = typeof value === "number" ? value : Number(value);

    if (!Number.isFinite(target) || target <= 0 || target > 1_000_000) return null;

    return Math.round(target * 100) / 100;
};

export const createPriceAlert = async ({
    symbol,
    company,
    condition,
    target,
}: {
    symbol: string;
    company?: string;
    condition: "above" | "below";
    target: number;
}): Promise<ActionResult<{ id: string }>> => {
    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Sign in to create alerts" };

    const normalized = normalizeSymbol(symbol);
    if (!isValidSymbol(normalized)) return { success: false, error: "Invalid stock symbol" };

    if (condition !== "above" && condition !== "below") {
        return { success: false, error: "Choose whether the price should go above or below your target" };
    }

    const parsedTarget = parseTarget(target);
    if (parsedTarget === null) {
        return { success: false, error: "Enter a target price greater than 0" };
    }

    const limit = rateLimit(`alerts:${user.id}`, 15, 60_000);
    if (!limit.success) {
        return {
            success: false,
            error: `Too many alert changes. Try again in ${limit.retryAfterSeconds}s.`,
        };
    }

    try {
        const id = await createAlert({
            userId: user.id,
            email: user.email,
            symbol: normalized,
            company: company?.trim() || normalized,
            condition,
            target: parsedTarget,
        });

        revalidatePath(`/stocks/${normalized}`);

        return { success: true, data: { id } };
    } catch (error) {
        console.error("createPriceAlert failed", error);
        return { success: false, error: "Could not save the alert" };
    }
};

export const removePriceAlert = async (alertId: string): Promise<ActionResult<undefined>> => {
    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Sign in to manage alerts" };

    if (typeof alertId !== "string" || alertId.length === 0) {
        return { success: false, error: "Invalid alert" };
    }

    try {
        const removed = await deleteAlert(user.id, alertId);

        if (!removed) return { success: false, error: "That alert no longer exists" };

        return { success: true, data: undefined };
    } catch (error) {
        console.error("removePriceAlert failed", error);
        return { success: false, error: "Could not delete the alert" };
    }
};
