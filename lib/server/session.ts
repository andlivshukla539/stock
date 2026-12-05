import { cache } from "react";
import { headers } from "next/headers";
import { auth } from "@/lib/better-auth/auth";

/**
 * Returns the signed-in user for the current request.
 * Wrapped in React `cache` so layouts, pages and header components
 * share a single session lookup per request.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session?.user) return null;

    return {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
    };
});
