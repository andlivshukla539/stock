import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import TradingViewWidget from "@/components/TradingViewWidget";
import PageHeader from "@/components/PageHeader";
import { IndustryPicks, MarketNews, WatchlistSnapshot } from "@/components/StockSections";
import {
    HEATMAP_WIDGET_CONFIG,
    MARKET_DATA_WIDGET_CONFIG,
    MARKET_OVERVIEW_WIDGET_CONFIG,
    TOP_STORIES_WIDGET_CONFIG
} from "@/lib/constants";
import { getCurrentUser } from "@/lib/server/session";
import { getFormattedTodayDate } from "@/lib/utils";

const StripSkeleton = () => (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-hidden>
        {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="skeleton h-24" />
        ))}
    </div>
);

const NewsSkeleton = () => (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden>
        {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton h-32" />
        ))}
    </div>
);

const Home = async () => {
    const scriptUrl = `https://s3.tradingview.com/external-embedding/embed-widget-`;
    const user = await getCurrentUser();

    return (
        <div className="flex flex-col gap-8">
            <PageHeader
                eyebrow={getFormattedTodayDate()}
                title={user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Market overview'}
                subtitle="Live market context, your saved stocks and the headlines moving prices right now."
            >
                <Link
                    href="/watchlist"
                    className="group inline-flex items-center gap-1.5 rounded-lg border border-gray-600 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:border-yellow-500 hover:text-yellow-500"
                >
                    Your watchlist
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </Link>
            </PageHeader>

            <Suspense fallback={<StripSkeleton />}>
                <WatchlistSnapshot />
            </Suspense>

            <Suspense fallback={<StripSkeleton />}>
                <IndustryPicks />
            </Suspense>

            <Suspense fallback={<NewsSkeleton />}>
                <MarketNews />
            </Suspense>

            <section className="grid w-full gap-6 md:grid-cols-2 xl:grid-cols-3" aria-label="Market overview">
                <div className="panel p-4 md:p-5">
                    <TradingViewWidget
                        title="Market overview"
                        scriptUrl={`${scriptUrl}market-overview.js`}
                        config={MARKET_OVERVIEW_WIDGET_CONFIG}
                        height={560}
                    />
                </div>
                <div className="panel p-4 md:p-5 md:col-span-1 xl:col-span-2">
                    <TradingViewWidget
                        title="S&P 500 heatmap"
                        scriptUrl={`${scriptUrl}stock-heatmap.js`}
                        config={HEATMAP_WIDGET_CONFIG}
                        height={560}
                    />
                </div>
            </section>

            <section className="grid w-full gap-6 md:grid-cols-2 xl:grid-cols-3" aria-label="News and quotes">
                <div className="panel p-4 md:p-5">
                    <TradingViewWidget
                        title="Top stories"
                        scriptUrl={`${scriptUrl}timeline.js`}
                        config={TOP_STORIES_WIDGET_CONFIG}
                        height={560}
                    />
                </div>
                <div className="panel p-4 md:p-5 md:col-span-1 xl:col-span-2">
                    <TradingViewWidget
                        title="Market quotes"
                        scriptUrl={`${scriptUrl}market-quotes.js`}
                        config={MARKET_DATA_WIDGET_CONFIG}
                        height={560}
                    />
                </div>
            </section>
        </div>
    )
}

export default Home;
