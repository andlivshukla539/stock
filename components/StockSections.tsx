import Link from "next/link";
import NewsList from "@/components/NewsList";
import { getNews } from "@/lib/actions/finnhub.actions";
import { formatChangePercent, formatPrice, getChangeColorClass } from "@/lib/utils";
import { getCurrentUser } from "@/lib/server/session";
import { getWatchlistItems } from "@/lib/data/watchlist";
import { getStockSnapshot } from "@/lib/actions/finnhub.actions";
import { getPreferences } from "@/lib/data/preferences";
import { DEFAULT_INDUSTRY_PICKS, INDUSTRY_SYMBOLS } from "@/lib/constants";

/**
 * Streamed dashboard sections. Kept as async server components so the page
 * shell paints immediately and these fill in when Finnhub responds.
 */

export const WatchlistSnapshot = async () => {
    const user = await getCurrentUser();
    const watchlist = user ? await getWatchlistItems(user.id) : [];

    if (watchlist.length === 0) return null;

    const preview = await Promise.all(
        watchlist.slice(0, 5).map(async (item) => ({
            ...item,
            snapshot: await getStockSnapshot(item.symbol),
        }))
    );

    return (
        <section aria-label="Watchlist snapshot" className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {preview.map(({ symbol, company, snapshot }) => (
                <Link
                    key={symbol}
                    href={`/stocks/${symbol}`}
                    className="panel flex flex-col gap-1 p-4 transition-colors hover:border-yellow-500/60"
                >
                    <span className="text-sm font-semibold text-gray-100">{symbol}</span>
                    <span className="truncate text-xs text-gray-500">{company}</span>
                    <span className="mt-2 text-lg font-semibold text-gray-100">
                        {snapshot ? formatPrice(snapshot.price) : "—"}
                    </span>
                    <span className={`text-sm font-medium ${getChangeColorClass(snapshot?.changePercent)}`}>
                        {snapshot ? formatChangePercent(snapshot.changePercent) : "No quote"}
                    </span>
                </Link>
            ))}
        </section>
    );
};

export const IndustryPicks = async () => {
    const user = await getCurrentUser();
    if (!user) return null;

    const { preferredIndustry } = await getPreferences(user.id);
    const symbols = INDUSTRY_SYMBOLS[preferredIndustry] ?? DEFAULT_INDUSTRY_PICKS;

    const picks = await Promise.all(
        symbols.map(async (symbol) => ({
            symbol,
            snapshot: await getStockSnapshot(symbol),
        }))
    );

    return (
        <section aria-labelledby="industry-picks" className="w-full">
            <div className="mb-4 flex items-end justify-between gap-4">
                <h2 id="industry-picks" className="panel-title">
                    Because you follow {preferredIndustry}
                </h2>
                <Link href="/settings" className="text-xs font-medium text-gray-500 transition-colors hover:text-yellow-500">
                    Change industry
                </Link>
            </div>

            <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {picks.map(({ symbol, snapshot }) => (
                    <Link
                        key={symbol}
                        href={`/stocks/${symbol}`}
                        className="panel panel-interactive flex flex-col gap-1 p-4"
                    >
                        <span className="text-sm font-semibold text-gray-100">{symbol}</span>
                        <span className="mt-2 text-lg font-semibold text-gray-100">
                            {snapshot ? formatPrice(snapshot.price) : "—"}
                        </span>
                        <span className={`text-sm font-medium ${getChangeColorClass(snapshot?.changePercent)}`}>
                            {snapshot ? formatChangePercent(snapshot.changePercent) : "No quote"}
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
};

export const MarketNews = async () => {
    const articles = await getNews();

    return (
        <section aria-labelledby="market-news" className="w-full">
            <div className="mb-4 flex items-end justify-between gap-4">
                <h2 id="market-news" className="panel-title">Market headlines</h2>
                <span className="text-xs text-gray-500">Updated a few times an hour</span>
            </div>
            <NewsList articles={articles.slice(0, 6)} className="sm:grid-cols-2 xl:grid-cols-3" />
        </section>
    );
};

export const SymbolNews = async ({ symbol, company }: { symbol: string; company: string }) => {
    const articles = await getNews([symbol]);

    if (articles.length === 0) return null;

    return (
        <section aria-labelledby="symbol-news" className="w-full">
            <h2 id="symbol-news" className="panel-title mb-4">Latest {company} headlines</h2>
            <NewsList articles={articles.slice(0, 4)} />
        </section>
    );
};
