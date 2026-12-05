import { cache } from "react";
import { connectToDatabase } from "@/database/mongoose";
import { Watchlist } from "@/database/models/watchlist.model";

/**
 * Server-only watchlist persistence. Never exposed as a server action.
 * Read helpers are wrapped in React `cache` so several components on the
 * same request share one query.
 */

export const getUserIdByEmail = cache(async (email: string): Promise<string | null> => {
    if (!email) return null;

    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;

    if (!db) throw new Error("MongoDB connection not found");

    const user = await db
        .collection("user")
        .findOne<{ _id?: unknown; id?: string; email?: string }>({ email });

    if (!user) return null;

    return user.id ?? String(user._id);
});

export const getWatchlistSymbols = cache(async (userId: string): Promise<string[]> => {
    if (!userId) return [];

    const items = await Watchlist.find({ userId }, { symbol: 1 }).lean();

    return items.map((item) => String(item.symbol));
});

export const getWatchlistSymbolsByEmail = cache(async (email: string): Promise<string[]> => {
    const userId = await getUserIdByEmail(email);
    if (!userId) return [];

    return getWatchlistSymbols(userId);
});

export const getWatchlistItems = cache(async (userId: string): Promise<WatchlistItemData[]> => {
    if (!userId) return [];

    const items = await Watchlist.find({ userId }).sort({ addedAt: -1 }).lean();

    return items.map((item) => ({
        symbol: String(item.symbol),
        company: String(item.company),
        addedAt: new Date(item.addedAt).toISOString(),
    }));
});

export const isSymbolInWatchlist = cache(async (userId: string, symbol: string): Promise<boolean> => {
    if (!userId || !symbol) return false;

    const existing = await Watchlist.exists({ userId, symbol: symbol.toUpperCase() });

    return Boolean(existing);
});

export const addWatchlistItem = async ({
    userId,
    symbol,
    company,
}: {
    userId: string;
    symbol: string;
    company: string;
}): Promise<void> => {
    await Watchlist.updateOne(
        { userId, symbol },
        { $setOnInsert: { userId, symbol, company, addedAt: new Date() } },
        { upsert: true }
    );
};

export const removeWatchlistItem = async (userId: string, symbol: string): Promise<void> => {
    await Watchlist.deleteOne({ userId, symbol });
};
