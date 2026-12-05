"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <main className="flex min-h-screen items-center justify-center px-6">
            <div className="panel w-full max-w-md p-8 text-center">
                <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
                    <AlertTriangle className="h-6 w-6 text-red-500" aria-hidden />
                </span>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-yellow-500">Something broke</p>
                <h1 className="text-2xl font-bold text-gray-100">We couldn’t load this page</h1>
                <p className="mt-2 text-sm text-gray-500">
                    A market data provider or the database may be temporarily unavailable. Try again in a moment.
                </p>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                    <Button onClick={reset} className="yellow-btn h-11 w-full">
                        Try again
                    </Button>
                    <Link
                        href="/"
                        className="flex h-11 w-full items-center justify-center rounded-lg border border-gray-600 text-sm font-medium text-gray-300 transition-colors hover:border-yellow-500 hover:text-yellow-500"
                    >
                        Back to dashboard
                    </Link>
                </div>
            </div>
        </main>
    );
}
