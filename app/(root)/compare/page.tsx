import Link from "next/link";
import { BarChart3 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { getStockProfile, getStockSnapshot } from "@/lib/actions/finnhub.actions";
import { isValidSymbol, normalizeSymbol } from "@/lib/validation";
import {
    formatChangePercent,
    formatMarketCapValue,
    formatPrice,
    getChangeColorClass,
} from "@/lib/utils";

export const metadata = {
    title: "Compare stocks",
    description: "Compare price, market cap, valuation and 52-week range for up to four stocks.",
};

const DEFAULT_SYMBOLS = ["AAPL", "MSFT"];

const parseSymbols = (raw?: string) => {
    const parsed = (raw ?? "")
        .split(",")
        .map((symbol) => normalizeSymbol(symbol))
        .filter((symbol) => isValidSymbol(symbol));

    const unique = [...new Set(parsed)].slice(0, 4);

    return unique.length > 0 ? unique : DEFAULT_SYMBOLS;
};

const ComparePage = async ({
    searchParams,
}: {
    searchParams: Promise<{ symbols?: string }>;
}) => {
    const { symbols: raw } = await searchParams;
    const symbols = parseSymbols(raw);

    const rows = await Promise.all(
        symbols.map(async (symbol) => ({
            symbol,
            profile: await getStockProfile(symbol),
            snapshot: await getStockSnapshot(symbol, { withMetrics: true }),
        }))
    );

    return (
        <div className="flex flex-col">
            <PageHeader
                eyebrow="Research"
                title="Compare stocks"
                subtitle="Put up to four companies side by side: price, valuation, size and 52-week range."
            >
                <form action="/compare" method="get" className="flex items-center gap-2">
                    <label htmlFor="compare-symbols" className="sr-only">
                        Symbols, comma separated
                    </label>
                    <input
                        id="compare-symbols"
                        name="symbols"
                        defaultValue={symbols.join(",")}
                        placeholder="AAPL, MSFT, NVDA"
                        className="form-input w-56 uppercase placeholder:normal-case"
                    />
                    <button type="submit" className="search-btn h-12">
                        Compare
                    </button>
                </form>
            </PageHeader>

            <div className="panel overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-sm">
                        <caption className="sr-only">Comparison of selected stocks</caption>
                        <thead>
                            <tr className="border-b border-gray-600 text-xs uppercase tracking-wider text-gray-500">
                                <th scope="col" className="px-4 py-3 font-medium">Metric</th>
                                {rows.map(({ symbol }) => (
                                    <th key={symbol} scope="col" className="px-4 py-3 font-medium text-gray-100">
                                        {symbol}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="border-b border-gray-600/60">
                                <th scope="row" className="px-4 py-3 font-normal text-gray-500">Company</th>
                                {rows.map(({ symbol, profile }) => (
                                    <td key={symbol} className="px-4 py-3">
                                        <Link href={`/stocks/${symbol}`} className="font-medium text-gray-100 hover:text-yellow-500">
                                            {profile?.name ?? symbol}
                                        </Link>
                                    </td>
                                ))}
                            </tr>
                            <tr className="border-b border-gray-600/60">
                                <th scope="row" className="px-4 py-3 font-normal text-gray-500">Price</th>
                                {rows.map(({ symbol, snapshot }) => (
                                    <td key={symbol} className="tabnum px-4 py-3 font-medium text-gray-100">
                                        {snapshot ? formatPrice(snapshot.price) : "—"}
                                    </td>
                                ))}
                            </tr>
                            <tr className="border-b border-gray-600/60">
                                <th scope="row" className="px-4 py-3 font-normal text-gray-500">Today</th>
                                {rows.map(({ symbol, snapshot }) => (
                                    <td key={symbol} className={`tabnum px-4 py-3 font-medium ${getChangeColorClass(snapshot?.changePercent)}`}>
                                        {snapshot ? formatChangePercent(snapshot.changePercent) : "—"}
                                    </td>
                                ))}
                            </tr>
                            <tr className="border-b border-gray-600/60">
                                <th scope="row" className="px-4 py-3 font-normal text-gray-500">Market cap</th>
                                {rows.map(({ symbol, snapshot }) => (
                                    <td key={symbol} className="tabnum px-4 py-3 text-gray-300">
                                        {formatMarketCapValue(snapshot?.marketCap)}
                                    </td>
                                ))}
                            </tr>
                            <tr className="border-b border-gray-600/60">
                                <th scope="row" className="px-4 py-3 font-normal text-gray-500">P/E (TTM)</th>
                                {rows.map(({ symbol, snapshot }) => (
                                    <td key={symbol} className="tabnum px-4 py-3 text-gray-300">
                                        {snapshot?.peRatio ? snapshot.peRatio.toFixed(2) : "—"}
                                    </td>
                                ))}
                            </tr>
                            <tr className="border-b border-gray-600/60">
                                <th scope="row" className="px-4 py-3 font-normal text-gray-500">52-week range</th>
                                {rows.map(({ symbol, snapshot }) => (
                                    <td key={symbol} className="tabnum px-4 py-3 text-gray-300">
                                        {snapshot?.yearLow && snapshot?.yearHigh
                                            ? `${formatPrice(snapshot.yearLow)} – ${formatPrice(snapshot.yearHigh)}`
                                            : "—"}
                                    </td>
                                ))}
                            </tr>
                            <tr>
                                <th scope="row" className="px-4 py-3 font-normal text-gray-500">Industry</th>
                                {rows.map(({ symbol, profile }) => (
                                    <td key={symbol} className="px-4 py-3 text-gray-400">
                                        {profile?.industry || "—"}
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p className="flex items-center gap-2 border-t border-gray-600/60 px-4 py-3 text-xs text-gray-500">
                    <BarChart3 className="h-3.5 w-3.5" aria-hidden />
                    Edit the symbols above to compare different companies. Quotes refresh every 60 seconds.
                </p>
            </div>
        </div>
    );
};

export default ComparePage;
