"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/better-auth/auth";
import { inngest } from "@/lib/inngest/client";
import { rateLimit } from "@/lib/rate-limit";
import { savePreferences } from "@/lib/data/preferences";

const getAttemptKey = async (scope: string, email: string) => {
    const headerList = await headers();
    const ip =
        headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        headerList.get("x-real-ip") ||
        "local";

    return `${scope}:${ip}:${email.toLowerCase()}`;
};

const errorMessage = (error: unknown, fallback: string) => {
    if (error instanceof Error && error.message) return error.message;
    return fallback;
};

export const signUpWithEmail = async ({
    email,
    password,
    fullName,
    country,
    investmentGoals,
    riskTolerance,
    preferredIndustry,
}: SignUpFormData): Promise<ActionResult<undefined>> => {
    const attemptKey = await getAttemptKey("sign-up", email);
    const limit = rateLimit(attemptKey, 5, 10 * 60_000);

    if (!limit.success) {
        return {
            success: false,
            error: `Too many sign-up attempts. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minutes.`,
        };
    }

    let userId: string | undefined;

    try {
        const result = await auth.api.signUpEmail({ body: { email, password, name: fullName } });
        userId = result?.user?.id;
    } catch (error) {
        console.error("Sign up failed", error);
        return { success: false, error: errorMessage(error, "Sign up failed. Please try again.") };
    }

    // Persist the onboarding answers so Settings can show and edit them.
    if (userId) {
        try {
            await savePreferences(userId, {
                country,
                investmentGoals,
                riskTolerance,
                preferredIndustry,
                digestEnabled: true,
            });
        } catch (error) {
            console.error("Could not store sign-up preferences", error);
        }
    }

    // The account exists at this point; a failed event must not fail the sign-up.
    try {
        await inngest.send({
            name: "app/user.created",
            data: { email, name: fullName, country, investmentGoals, riskTolerance, preferredIndustry },
        });
    } catch (error) {
        console.error("Could not queue the welcome email", error);
    }

    return { success: true, data: undefined };
};

export const signInWithEmail = async ({ email, password }: SignInFormData): Promise<ActionResult<undefined>> => {
    const attemptKey = await getAttemptKey("sign-in", email);
    const limit = rateLimit(attemptKey, 8, 5 * 60_000);

    if (!limit.success) {
        return {
            success: false,
            error: "Too many sign-in attempts. Please wait a few minutes and try again.",
        };
    }

    try {
        await auth.api.signInEmail({ body: { email, password } });
    } catch (error) {
        console.error("Sign in failed", error);
        return { success: false, error: errorMessage(error, "Invalid email or password.") };
    }

    return { success: true, data: undefined };
};

export const requestPasswordReset = async (email: string): Promise<ActionResult<undefined>> => {
    const attemptKey = await getAttemptKey("reset-request", email);
    const limit = rateLimit(attemptKey, 3, 10 * 60_000);

    if (!limit.success) {
        return {
            success: false,
            error: `Too many reset requests. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minutes.`,
        };
    }

    try {
        await auth.api.requestPasswordReset({ body: { email, redirectTo: "/reset-password" } });
    } catch (error) {
        // Answer the same either way so the form cannot be used to probe emails.
        console.error("requestPasswordReset failed", error);
    }

    return { success: true, data: undefined };
};

export const resetPassword = async ({
    token,
    password,
}: {
    token: string;
    password: string;
}): Promise<ActionResult<undefined>> => {
    if (!token) return { success: false, error: "This reset link is invalid or has expired" };

    if (typeof password !== "string" || password.length < 8) {
        return { success: false, error: "Your password must be at least 8 characters" };
    }

    const limit = rateLimit(await getAttemptKey("reset-submit", "token"), 5, 10 * 60_000);
    if (!limit.success) {
        return { success: false, error: "Too many attempts. Request a new reset link." };
    }

    try {
        await auth.api.resetPassword({ body: { newPassword: password, token } });
    } catch (error) {
        console.error("resetPassword failed", error);
        return {
            success: false,
            error: "This reset link is invalid or has expired. Request a new one.",
        };
    }

    return { success: true, data: undefined };
};

export const signOut = async (): Promise<ActionResult<undefined>> => {
    try {
        await auth.api.signOut({ headers: await headers() });
        return { success: true, data: undefined };
    } catch (error) {
        console.error("Sign out failed", error);
        return { success: false, error: "Sign out failed. Please try again." };
    }
};
