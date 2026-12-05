"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { MailCheck } from "lucide-react";
import InputField from "@/components/forms/InputField";
import FooterLink from "@/components/forms/FooterLink";
import { requestPasswordReset } from "@/lib/actions/auth.actions";

type ForgotPasswordValues = {
    email: string;
};

const ForgotPassword = () => {
    const [sent, setSent] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ForgotPasswordValues>({
        defaultValues: { email: "" },
        mode: "onBlur",
    });

    const onSubmit = async ({ email }: ForgotPasswordValues) => {
        await requestPasswordReset(email);
        // Same message whether or not the account exists.
        setSent(true);
    };

    if (sent) {
        return (
            <>
                <h1 className="form-title">Check your inbox</h1>
                <p className="form-subtitle">
                    If an account exists for that email, we’ve sent a link to reset your password. It expires in one
                    hour.
                </p>

                <div className="panel flex items-start gap-3 p-4 text-sm text-gray-400">
                    <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" aria-hidden />
                    <p>Didn’t get it? Check spam, then try again in a few minutes.</p>
                </div>

                <FooterLink text="Remembered it?" linkText="Back to sign in" href="/sign-in" />
            </>
        );
    }

    return (
        <>
            <h1 className="form-title">Forgot your password?</h1>
            <p className="form-subtitle">
                Enter the email you signed up with and we’ll send you a link to choose a new password.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <InputField
                    name="email"
                    label="Email"
                    placeholder="you@example.com"
                    type="email"
                    autoComplete="email"
                    register={register}
                    error={errors.email}
                    validation={{
                        required: "Email is required",
                        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: "Enter a valid email address" },
                    }}
                />

                <button type="submit" disabled={isSubmitting} className="yellow-btn mt-5 w-full">
                    {isSubmitting ? "Sending…" : "Send reset link"}
                </button>

                <FooterLink text="Remembered your password?" linkText="Sign in" href="/sign-in" />
            </form>
        </>
    );
};

export default ForgotPassword;
