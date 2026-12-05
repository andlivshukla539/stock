import { betterAuth } from "better-auth";
import { mongodbAdapter} from "better-auth/adapters/mongodb";
import type { Db } from "mongodb";
import { connectToDatabase} from "@/database/mongoose";
import { nextCookies} from "better-auth/next-js";
import { sendPasswordResetEmail } from "@/lib/nodemailer";

let authInstance: ReturnType<typeof betterAuth> | null = null;

export const getAuth = async () => {
    if(authInstance) return authInstance;

    if(!process.env.BETTER_AUTH_SECRET) {
        throw new Error('BETTER_AUTH_SECRET must be set within .env');
    }

    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;

    if(!db) throw new Error('MongoDB connection not found');

    authInstance = betterAuth({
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

    return authInstance;
}

export const auth = await getAuth();
