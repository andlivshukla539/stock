import Link from "next/link";
import Header from "@/components/Header";
import { getCurrentUser } from "@/lib/server/session";
import { redirect } from "next/navigation";

const Layout = async ({ children }: { children: React.ReactNode }) => {
    const user = await getCurrentUser();

    if (!user) redirect('/sign-in');

    return (
        <main className="flex min-h-screen flex-col text-gray-400">
            <Header user={user} />

            <div className="container flex-1 py-6 md:py-10">
                {children}
            </div>

            <footer className="container mt-6 border-t border-gray-600/60 py-6">
                <div className="flex flex-col gap-3 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        Market data provided by Finnhub and TradingView. Signalist is an educational tool and not
                        investment advice.
                    </p>
                    <nav aria-label="Footer" className="flex flex-wrap gap-4">
                        <Link href="/" className="transition-colors hover:text-yellow-500">Dashboard</Link>
                        <Link href="/search" className="transition-colors hover:text-yellow-500">Search</Link>
                        <Link href="/compare" className="transition-colors hover:text-yellow-500">Compare</Link>
                        <Link href="/watchlist" className="transition-colors hover:text-yellow-500">Watchlist</Link>
                        <Link href="/settings" className="transition-colors hover:text-yellow-500">Settings</Link>
                    </nav>
                </div>
            </footer>
        </main>
    )
}
export default Layout
