import Link from "next/link";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SettingsForm from "@/components/SettingsForm";
import { getCurrentUser } from "@/lib/server/session";
import { getPreferences } from "@/lib/data/preferences";

export const metadata = {
    title: "Settings",
    description: "Update your profile, investing preferences and password.",
};

export default async function SettingsPage() {
    const user = await getCurrentUser();
    if (!user) redirect("/sign-in");

    const preferences = await getPreferences(user.id);

    return (
        <div className="flex flex-col">
            <PageHeader
                eyebrow="Account"
                title="Settings"
                subtitle="Your profile, investing preferences, notifications and password."
            >
                <Link
                    href="/api/watchlist/export"
                    prefetch={false}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:border-yellow-500 hover:text-yellow-500"
                >
                    <Download className="h-4 w-4" aria-hidden />
                    Export watchlist
                </Link>
            </PageHeader>

            <div className="max-w-3xl">
                <SettingsForm user={user} preferences={preferences} />
            </div>
        </div>
    );
}
