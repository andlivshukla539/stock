"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import InputField from "@/components/forms/InputField";
import SelectField from "@/components/forms/SelectField";
import { CountrySelectField } from "@/components/forms/CountrySelectField";
import { changePassword, saveSettings } from "@/lib/actions/settings.actions";
import {
    INVESTMENT_GOALS,
    PREFERRED_INDUSTRIES,
    RISK_TOLERANCE_OPTIONS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

type SettingsValues = {
    name: string;
    country: string;
    investmentGoals: string;
    riskTolerance: string;
    preferredIndustry: string;
};

type PasswordValues = {
    currentPassword: string;
    newPassword: string;
};

const SettingsForm = ({
    user,
    preferences,
}: {
    user: User;
    preferences: UserPreferences;
}) => {
    const router = useRouter();
    const [digestEnabled, setDigestEnabled] = useState(preferences.digestEnabled);
    const [isSaving, startSaving] = useTransition();
    const [isChanging, startChanging] = useTransition();

    const profileForm = useForm<SettingsValues>({
        defaultValues: {
            name: user.name,
            country: preferences.country,
            investmentGoals: preferences.investmentGoals,
            riskTolerance: preferences.riskTolerance,
            preferredIndustry: preferences.preferredIndustry,
        },
        mode: "onBlur",
    });

    const passwordForm = useForm<PasswordValues>({
        defaultValues: { currentPassword: "", newPassword: "" },
        mode: "onBlur",
    });

    const onSubmitProfile = (values: SettingsValues) => {
        startSaving(async () => {
            const result = await saveSettings({ ...values, digestEnabled });

            if (!result.success) {
                toast.error(result.error);
                return;
            }

            toast.success("Settings saved");
            router.refresh();
        });
    };

    const onSubmitPassword = (values: PasswordValues) => {
        startChanging(async () => {
            const result = await changePassword(values);

            if (!result.success) {
                toast.error(result.error);
                return;
            }

            toast.success("Password updated", { description: "Other sessions were signed out." });
            passwordForm.reset();
        });
    };

    return (
        <div className="flex flex-col gap-6">
            <form onSubmit={profileForm.handleSubmit(onSubmitProfile)} className="panel flex flex-col gap-5 p-5 md:p-6">
                <div>
                    <h2 className="panel-title">Profile</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Your name and investing preferences shape the dashboard picks and digest.
                    </p>
                </div>

                <InputField
                    name="name"
                    label="Full name"
                    placeholder="Your name"
                    autoComplete="name"
                    register={profileForm.register}
                    error={profileForm.formState.errors.name}
                    validation={{ required: "Your name is required", minLength: { value: 2, message: "Name is too short" } }}
                />

                <div className="space-y-2">
                    <p className="form-label">Email</p>
                    <p className="text-sm text-gray-400">{user.email}</p>
                </div>

                <CountrySelectField
                    name="country"
                    label="Country"
                    control={profileForm.control}
                    error={profileForm.formState.errors.country}
                />

                <div className="grid gap-5 sm:grid-cols-2">
                    <SelectField
                        name="investmentGoals"
                        label="Investment goals"
                        placeholder="Select your investment goal"
                        options={INVESTMENT_GOALS}
                        control={profileForm.control}
                        error={profileForm.formState.errors.investmentGoals}
                    />
                    <SelectField
                        name="riskTolerance"
                        label="Risk tolerance"
                        placeholder="Select your risk level"
                        options={RISK_TOLERANCE_OPTIONS}
                        control={profileForm.control}
                        error={profileForm.formState.errors.riskTolerance}
                    />
                </div>

                <SelectField
                    name="preferredIndustry"
                    label="Preferred industry"
                    placeholder="Select your preferred industry"
                    options={PREFERRED_INDUSTRIES}
                    control={profileForm.control}
                    error={profileForm.formState.errors.preferredIndustry}
                />

                <button
                    type="button"
                    role="switch"
                    aria-checked={digestEnabled}
                    onClick={() => setDigestEnabled((value) => !value)}
                    className="flex items-center justify-between gap-4 rounded-lg border border-gray-600 bg-gray-800/60 px-4 py-3 text-left"
                >
                    <span>
                        <span className="block text-sm font-medium text-gray-100">Daily news digest</span>
                        <span className="block text-xs text-gray-500">
                            A personalized market summary by email each morning.
                        </span>
                    </span>
                    <span
                        className={cn(
                            "relative h-6 w-11 shrink-0 rounded-full transition-colors",
                            digestEnabled ? "bg-yellow-500" : "bg-gray-600"
                        )}
                    >
                        <span
                            className={cn(
                                "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform",
                                digestEnabled ? "translate-x-5" : "translate-x-0.5"
                            )}
                        />
                    </span>
                </button>

                <button
                    type="submit"
                    disabled={isSaving}
                    className="yellow-btn flex h-11 items-center justify-center gap-2"
                >
                    {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                    Save changes
                </button>
            </form>

            <form onSubmit={passwordForm.handleSubmit(onSubmitPassword)} className="panel flex flex-col gap-5 p-5 md:p-6">
                <div>
                    <h2 className="panel-title">Password</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Changing your password signs out every other device.
                    </p>
                </div>

                <InputField
                    name="currentPassword"
                    label="Current password"
                    placeholder="Enter your current password"
                    type="password"
                    autoComplete="current-password"
                    register={passwordForm.register}
                    error={passwordForm.formState.errors.currentPassword}
                    validation={{ required: "Your current password is required" }}
                />

                <InputField
                    name="newPassword"
                    label="New password"
                    placeholder="At least 8 characters"
                    type="password"
                    autoComplete="new-password"
                    register={passwordForm.register}
                    error={passwordForm.formState.errors.newPassword}
                    validation={{
                        required: "A new password is required",
                        minLength: { value: 8, message: "Use at least 8 characters" },
                    }}
                />

                <button
                    type="submit"
                    disabled={isChanging}
                    className="flex h-11 items-center justify-center gap-2 rounded-lg border border-gray-600 text-sm font-medium text-gray-200 transition-colors hover:border-yellow-500 hover:text-yellow-500 disabled:opacity-60"
                >
                    {isChanging && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                    Update password
                </button>
            </form>
        </div>
    );
};

export default SettingsForm;
