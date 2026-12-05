import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, BarChart3, Layers } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SearchCommand from "@/components/SearchCommand";
import { INDUSTRY_SYMBOLS, POPULAR_STOCKS } from "@/lib/constants";
import { getCurrentUser } from "@/lib/server/session";
import { getWatchlistItems } from "@/lib/data/watchlist";

export const metadata = {
    title: "Search",
    description: "Find a company, browse popular stocks or start a comparison.",
};

export default async function SearchPage() {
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
                eyebrow="Discover"
                title="Search the market"
                subtitle="Look up any listed company by name or ticker, or start from the lists below."
            >
                <SearchCommand renderAs="button" label="Open search" initialStocks={initialStocks} />
            </PageHeader>

            {items.length > 0 && (
                <section aria-labelledby="saved-heading" className="mb-10">
                    <h2 id="saved-heading" className="panel-title mb-4">In your watchlist</h2>
                    <ul className="flex flex-wrap gap-2">
                        {items.map((item) => (
                            <li key={item.symbol}>
                                <Link
                                    href={`/stocks/${item.symbol}`}
                                    className="flex items-center gap-2 rounded-lg border border-gray-600 px-3 py-2 text-sm text-gray-300 transition-colors hover:border-yellow-500 hover:text-yellow-500"
                                >
                                    <span className="font-semibold">{item.symbol}</span>
                                    <span className="hidden text-gray-500 sm:inline">{item.company}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <section aria-labelledby="popular-heading" className="mb-10">
                <div className="mb-4 flex items-end justify-between gap-4">
                    <h2 id="popular-heading" className="panel-title">Popular stocks</h2>
                    <span className="text-xs text-gray-500">Most viewed this week</span>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {POPULAR_STOCKS.map((stock) => (
                        <Link
                            key={stock.symbol}
                            href={`/stocks/${stock.symbol}`}
                            className="panel panel-interactive group flex items-center justify-between gap-3 p-4"
                        >
                            <span className="min-w-0">
                                <span className="block truncate font-semibold text-gray-100 group-hover:text-yellow-500">
                                    {stock.name}
                                </span>
                                <span className="block text-xs text-gray-500">
                                    {stock.symbol} · {stock.exchange}
                                </span>
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-gray-600 group-hover:text-yellow-500" aria-hidden />
                        </Link>
                    ))}
                </div>
            </section>

            <section aria-labelledby="industries-heading">
                <div className="mb-4 flex items-end justify-between gap-4">
                    <h2 id="industries-heading" className="panel-title flex items-center gap-2">
                        <Layers className="h-4 w-4 text-yellow-500" aria-hidden />
                        Browse by industry
                    </h2>
                    <Link
                        href="/compare"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 transition-colors hover:text-yellow-500"
                    >
                        <BarChart3 className="h-3.5 w-3.5" aria-hidden />
                        Compare stocks
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {Object.entries(INDUSTRY_SYMBOLS).map(([industry, symbols]) => (
                        <div key={industry} className="panel p-4">
                            <h3 className="mb-3 text-sm font-semibold text-gray-100">{industry}</h3>
                            <ul className="flex flex-wrap gap-2">
                                {symbols.map((symbol) => (
                                    <li key={symbol}>
                                        <Link
                                            href={`/stocks/${symbol}`}
                                            className="rounded-md bg-gray-700/60 px-2.5 py-1 text-xs font-medium text-gray-300 transition-colors hover:bg-yellow-500 hover:text-gray-900"
                                        >
                                            {symbol}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
