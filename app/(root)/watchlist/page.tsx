import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Download, Star, BarChart3 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SearchCommand from "@/components/SearchCommand";
import WatchlistTable from "@/components/WatchlistTable";
import NewsList from "@/components/NewsList";
import { getCurrentUser } from "@/lib/server/session";
import { getWatchlistItems } from "@/lib/data/watchlist";
import { getNews, getStockSnapshot } from "@/lib/actions/finnhub.actions";
import { POPULAR_STOCKS } from "@/lib/constants";

export const metadata = {
    title: "Your watchlist — Signalist",
    description: "The stocks you track, with live prices, fundamentals and the latest headlines.",
};

const WatchlistTableSection = async ({ items }: { items: WatchlistItemData[] }) => {
    const rows: WatchlistRow[] = await Promise.all(
        items.map(async (item, index) => ({
            ...item,
            // Fundamentals only for the first screenful; keeps upstream calls bounded.
            snapshot: await getStockSnapshot(item.symbol, { withMetrics: index < 12 }),
        }))
    );

    return <WatchlistTable rows={rows} />;
};

const WatchlistNews = async ({ symbols }: { symbols: string[] }) => {
    const news = await getNews(symbols.slice(0, 4));

    return (
        <section aria-labelledby="watchlist-news">
            <h2 id="watchlist-news" className="panel-title mb-4">Latest headlines</h2>
            <NewsList
                articles={news}
                emptyMessage="No fresh headlines for your watchlist right now."
                className="grid-cols-1"
            />
        </section>
    );
};

const TableSkeleton = () => (
    <div className="panel h-72 animate-pulse bg-gray-700/40" aria-hidden />
);

const NewsSkeleton = () => (
    <div className="flex flex-col gap-4" aria-hidden>
        <div className="panel h-24 animate-pulse bg-gray-700/40" />
        <div className="panel h-24 animate-pulse bg-gray-700/40" />
        <div className="panel h-24 animate-pulse bg-gray-700/40" />
    </div>
);

export default async function WatchlistPage() {
    const user = await getCurrentUser();
    if (!user) redirect("/sign-in");

    const items = await getWatchlistItems(user.id);
    const initialStocks: StockWithWatchlistStatus[] = POPULAR_STOCKS.map((stock) => ({
        ...stock,
        isInWatchlist: items.some((item) => item.symbol === stock.symbol),
    }));

    return (
        <div className="flex flex-col">
            <PageHeader
                eyebrow="Saved stocks"
                title="Your watchlist"
                subtitle="Live prices, key fundamentals and headlines for every stock you follow."
            >
                <span className="text-sm text-gray-500">
                    {items.length} {items.length === 1 ? "stock" : "stocks"} tracked
                </span>
                <Link
                    href="/compare"
                    className="inline-flex items-center gap-1.5 text-sm text-gray-400 transition-colors hover:text-yellow-500"
                >
                    <BarChart3 className="h-4 w-4" aria-hidden />
                    Compare
                </Link>
                {items.length > 0 && (
                    <a
                        href="/api/watchlist/export"
                        className="inline-flex items-center gap-1.5 text-sm text-gray-400 transition-colors hover:text-yellow-500"
                    >
                        <Download className="h-4 w-4" aria-hidden />
                        Export
                    </a>
                )}
                <SearchCommand renderAs="button" label="Add stock" initialStocks={initialStocks} />
            </PageHeader>

            {items.length === 0 ? (
                <div className="panel flex flex-col items-center gap-3 px-6 py-16 text-center">
                    <Star className="h-10 w-10 text-gray-600" aria-hidden />
                    <h2 className="text-lg font-semibold text-gray-100">Nothing here yet</h2>
                    <p className="max-w-md text-sm text-gray-500">
                        Search for a company and press “Add to Watchlist” to start tracking prices, fundamentals
                        and news for it.
                    </p>
                    <Link
                        href="/"
                        className="mt-2 rounded-lg bg-yellow-500 px-4 py-2 text-sm font-semibold text-gray-900 transition-colors hover:bg-yellow-400"
                    >
                        Find stocks on the dashboard
                    </Link>
                </div>
            ) : (
                <section className="grid gap-8 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <Suspense fallback={<TableSkeleton />}>
                            <WatchlistTableSection items={items} />
                        </Suspense>
                    </div>

                    <aside className="flex flex-col">
                        <Suspense fallback={<NewsSkeleton />}>
                            <WatchlistNews symbols={items.map((item) => item.symbol)} />
                        </Suspense>
                    </aside>
                </section>
            )}
        </div>
    );
}
