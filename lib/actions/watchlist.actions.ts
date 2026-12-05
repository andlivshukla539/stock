"use server";

import { revalidatePath } from "next/cache";
import { rateLimit } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/server/session";
import {
    addWatchlistItem,
    getWatchlistSymbols,
    isSymbolInWatchlist,
    removeWatchlistItem,
} from "@/lib/data/watchlist";

const SYMBOL_PATTERN = /^[A-Z][A-Z0-9.\-]{0,9}$/;

/** Symbols for the signed-in user only — no user input required. */
export const getWatchlistSymbolsForCurrentUser = async (): Promise<string[]> => {
    const user = await getCurrentUser();
    if (!user) return [];

    try {
        return await getWatchlistSymbols(user.id);
    } catch (error) {
        console.error("getWatchlistSymbolsForCurrentUser failed", error);
        return [];
    }
};

export const isStockInWatchlist = async (symbol: string): Promise<boolean> => {
    const user = await getCurrentUser();
    if (!user) return false;

    return isSymbolInWatchlist(user.id, symbol.toUpperCase());
};

export const toggleWatchlistItem = async ({
    symbol,
    company,
}: {
    symbol: string;
    company?: string;
}): Promise<ActionResult<{ isInWatchlist: boolean }>> => {
    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Sign in to manage your watchlist" };

    const normalized = typeof symbol === "string" ? symbol.trim().toUpperCase() : "";
    if (!SYMBOL_PATTERN.test(normalized)) {
        return { success: false, error: "Invalid stock symbol" };
    }

    const limit = rateLimit(`watchlist:${user.id}`, 30, 60_000);
    if (!limit.success) {
        return {
            success: false,
            error: `Too many watchlist changes. Try again in ${limit.retryAfterSeconds}s.`,
        };
    }

    try {
        const alreadySaved = await isSymbolInWatchlist(user.id, normalized);

        if (alreadySaved) {
            await removeWatchlistItem(user.id, normalized);
        } else {
            await addWatchlistItem({
                userId: user.id,
                symbol: normalized,
                company: company?.trim() || normalized,
            });
        }

        revalidatePath("/watchlist");
        revalidatePath("/");
        revalidatePath(`/stocks/${normalized}`);

        return { success: true, data: { isInWatchlist: !alreadySaved } };
    } catch (error) {
        console.error("toggleWatchlistItem failed", error);
        return { success: false, error: "Could not update your watchlist" };
    }
};
