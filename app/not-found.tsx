import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
    return (
        <main className="flex min-h-screen items-center justify-center px-6">
            <div className="panel w-full max-w-md p-8 text-center">
                <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-700/60">
                    <SearchX className="h-6 w-6 text-yellow-500" aria-hidden />
                </span>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-yellow-500">404</p>
                <h1 className="text-2xl font-bold text-gray-100">We couldn’t find that page</h1>
                <p className="mt-2 text-sm text-gray-500">
                    The page or ticker you were looking for doesn’t exist. Try the dashboard or search for a company.
                </p>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <Link
                        href="/"
                        className="rounded-lg bg-yellow-500 px-4 py-2 text-sm font-semibold text-gray-900 transition-colors hover:bg-yellow-400"
                    >
                        Back to dashboard
                    </Link>
                    <Link
                        href="/watchlist"
                        className="rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:border-yellow-500 hover:text-yellow-500"
                    >
                        Your watchlist
                    </Link>
                </div>
            </div>
        </main>
    );
}
