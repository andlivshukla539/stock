"use client";

import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import InputField from "@/components/forms/InputField";
import FooterLink from "@/components/forms/FooterLink";
import { resetPassword } from "@/lib/actions/auth.actions";

type ResetPasswordValues = {
    password: string;
    confirmPassword: string;
};

const ResetPasswordForm = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token") ?? "";

    const {
        register,
        handleSubmit,
        getValues,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordValues>({
        defaultValues: { password: "", confirmPassword: "" },
        mode: "onBlur",
    });

    const onSubmit = async ({ password }: ResetPasswordValues) => {
        const result = await resetPassword({ token, password });

        if (!result.success) {
            toast.error("Could not reset your password", { description: result.error });
            return;
        }

        toast.success("Password updated", { description: "Sign in with your new password." });
        router.replace("/sign-in");
    };

    if (!token) {
        return (
            <>
                <h1 className="form-title">Link not valid</h1>
                <p className="form-subtitle">
                    This password reset link is missing or has expired. Request a fresh one to continue.
                </p>
                <FooterLink text="Need a new link?" linkText="Request a reset" href="/forgot-password" />
            </>
        );
    }

    return (
        <>
            <h1 className="form-title">Choose a new password</h1>
            <p className="form-subtitle">Pick something you haven’t used before. You’ll be signed out everywhere else.</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <InputField
                    name="password"
                    label="New password"
                    placeholder="At least 8 characters"
                    type="password"
                    autoComplete="new-password"
                    register={register}
                    error={errors.password}
                    validation={{
                        required: "A new password is required",
                        minLength: { value: 8, message: "Use at least 8 characters" },
                    }}
                />

                <InputField
                    name="confirmPassword"
                    label="Confirm password"
                    placeholder="Repeat your new password"
                    type="password"
                    autoComplete="new-password"
                    register={register}
                    error={errors.confirmPassword}
                    validation={{
                        required: "Please confirm your password",
                        validate: (value) => value === getValues("password") || "Passwords do not match",
                    }}
                />

                <button type="submit" disabled={isSubmitting} className="yellow-btn mt-5 w-full">
                    {isSubmitting ? "Updating…" : "Update password"}
                </button>

                <FooterLink text="Changed your mind?" linkText="Back to sign in" href="/sign-in" />
            </form>
        </>
    );
};

/** `useSearchParams` needs a Suspense boundary when the page is prerendered. */
const ResetPassword = () => (
    <Suspense fallback={<div className="skeleton h-64" aria-hidden />}>
        <ResetPasswordForm />
    </Suspense>
);

export default ResetPassword;
