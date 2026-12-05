import { connectToDatabase } from "@/database/mongoose";

/**
 * Server-only data access for user records.
 *
 * Deliberately NOT a `'use server'` module: every export of a server-actions
 * file becomes a public HTTP endpoint, and this returns every user's email.
 */
export const getAllUsersForNewsEmail = async (): Promise<UserForNewsEmail[]> => {
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;

    if (!db) throw new Error("MongoDB connection not found");

    const users = await db
        .collection("user")
        .find(
            { email: { $exists: true, $ne: null } },
            { projection: { id: 1, email: 1, name: 1 } }
        )
        .toArray();

    return users.flatMap((user) => {
        const email = typeof user.email === "string" ? user.email : "";
        const name = typeof user.name === "string" ? user.name : "";

        if (!email || !name) return [];

        return [{ id: typeof user.id === "string" ? user.id : String(user._id), email, name }];
    });
};
