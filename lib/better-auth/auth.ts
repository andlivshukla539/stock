import { betterAuth } from "better-auth";
import { mongodbAdapter} from "better-auth/adapters/mongodb";
import type { Db } from "mongodb";
import { connectToDatabase} from "@/database/mongoose";
import { nextCookies} from "better-auth/next-js";
import { sendPasswordResetEmail } from "@/lib/nodemailer";

const createAuth = async () => {
    if(!process.env.BETTER_AUTH_SECRET) {
        throw new Error('BETTER_AUTH_SECRET must be set within .env');
    }

    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;

    if(!db) throw new Error('MongoDB connection not found');

    return betterAuth({
        // Mongoose ships its own nested `mongodb` build, so this Db instance has
        // duplicate-but-identical driver types. Cast through `unknown` instead of `any`.
        database: mongodbAdapter(db as unknown as Db),
        secret: process.env.BETTER_AUTH_SECRET,
        baseURL: process.env.BETTER_AUTH_URL,
        emailAndPassword: {
            enabled: true,
            disableSignUp: false,
            requireEmailVerification: false,
            minPasswordLength: 8,
            maxPasswordLength: 128,
            autoSignIn: true,
            resetPasswordTokenExpiresIn: 60 * 60,
            // A reset should not leave old sessions alive on other devices.
            revokeSessionsOnPasswordReset: true,
            sendResetPassword: async ({ user, token }) => {
                // better-auth's default link points at its own /reset-password/:token
                // endpoint, which this app does not mount (it uses server actions).
                // Send people straight to our form with the token instead.
                const origin = (process.env.BETTER_AUTH_URL || "http://localhost:3000")
                    .replace(/\/api\/auth\/?$/, "")
                    .replace(/\/$/, "");
                const url = `${origin}/reset-password?token=${encodeURIComponent(token)}`;

                await sendPasswordResetEmail({ email: user.email, name: user.name, url });
            },
        },
        plugins: [nextCookies()],
    });
};

type AuthInstance = Awaited<ReturnType<typeof createAuth>>;
type AuthApi = AuthInstance["api"];

let authPromise: Promise<AuthInstance> | null = null;

/** Builds the better-auth instance once, on first use. */
export const getAuth = () => (authPromise ??= createAuth());

/**
 * Lazy facade so importing this module never needs a database connection.
 * Next.js imports route modules during `next build`; connecting eagerly there
 * would make the build depend on MongoDB being reachable.
 */
export const auth = {
    api: new Proxy({} as AuthApi, {
        get(_target, method) {
            if (method === "then") return undefined;

            return (...args: unknown[]) =>
                getAuth().then((instance) => {
                    const fn = instance.api[method as keyof AuthApi] as unknown as (
                        ...params: unknown[]
                    ) => unknown;
                    return fn.apply(instance.api, args);
                });
        },
    }),
} as unknown as AuthInstance;
