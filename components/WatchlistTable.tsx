"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import WatchlistButton from "@/components/WatchlistButton";
import {
    cn,
    formatChangePercent,
    formatMarketCapValue,
    formatPrice,
    getChangeColorClass,
} from "@/lib/utils";

type SortKey = "company" | "price" | "change" | "marketCap" | "pe";
type SortDirection = "asc" | "desc";

const COLUMNS: Array<{ key: SortKey; label: string }> = [
    { key: "company", label: "Company" },
    { key: "price", label: "Price" },
    { key: "change", label: "Change" },
    { key: "marketCap", label: "Market cap" },
    { key: "pe", label: "P/E" },
];

const sortValue = (row: WatchlistRow, key: SortKey): string | number => {
    switch (key) {
        case "price":
            return row.snapshot?.price ?? Number.NEGATIVE_INFINITY;
        case "change":
            return row.snapshot?.changePercent ?? Number.NEGATIVE_INFINITY;
        case "marketCap":
            return row.snapshot?.marketCap ?? Number.NEGATIVE_INFINITY;
        case "pe":
            return row.snapshot?.peRatio ?? Number.NEGATIVE_INFINITY;
        default:
            return row.company.toLowerCase();
    }
};

const WatchlistTable = ({ rows }: { rows: WatchlistRow[] }) => {
    const [sortKey, setSortKey] = useState<SortKey>("company");
    const [direction, setDirection] = useState<SortDirection>("asc");

    const sortedRows = useMemo(() => {
        const copy = [...rows];

        copy.sort((a, b) => {
            const aValue = sortValue(a, sortKey);
            const bValue = sortValue(b, sortKey);

            if (typeof aValue === "string" && typeof bValue === "string") {
                return direction === "asc"
                    ? aValue.localeCompare(bValue)
                    : bValue.localeCompare(aValue);
            }

            return direction === "asc"
                ? Number(aValue) - Number(bValue)
                : Number(bValue) - Number(aValue);
        });

        return copy;
    }, [rows, sortKey, direction]);

    const toggleSort = (key: SortKey) => {
        if (key === sortKey) {
            setDirection((current) => (current === "asc" ? "desc" : "asc"));
            return;
        }

        setSortKey(key);
        setDirection(key === "company" ? "asc" : "desc");
    };

    return (
        <div className="panel overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <caption className="sr-only">Stocks in your watchlist, sortable by column</caption>
                    <thead>
                        <tr className="border-b border-gray-600 text-xs uppercase tracking-wider text-gray-500">
                            {COLUMNS.map(({ key, label }) => {
                                const isActive = sortKey === key;

                                return (
                                    <th
                                        key={key}
                                        scope="col"
                                        aria-sort={isActive ? (direction === "asc" ? "ascending" : "descending") : "none"}
                                        className="px-4 py-3 font-medium"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggleSort(key)}
                                            className={cn(
                                                "flex items-center gap-1 transition-colors hover:text-gray-300",
                                                isActive && "text-yellow-500"
                                            )}
                                        >
                                            {label}
                                            {isActive ? (
                                                direction === "asc" ? (
                                                    <ArrowUp className="h-3 w-3" aria-hidden />
                                                ) : (
                                                    <ArrowDown className="h-3 w-3" aria-hidden />
                                                )
                                            ) : (
                                                <ChevronsUpDown className="h-3 w-3 opacity-60" aria-hidden />
                                            )}
                                        </button>
                                    </th>
                                );
                            })}
                            <th scope="col" className="px-4 py-3 text-right font-medium">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedRows.map(({ symbol, company, snapshot }) => (
                            <tr key={symbol} className="border-b border-gray-600/60 last:border-b-0 hover:bg-gray-700/40">
                                <td className="px-4 py-4">
                                    <Link href={`/stocks/${symbol}`} className="group flex flex-col">
                                        <span className="font-semibold text-gray-100 group-hover:text-yellow-500">
                                            {company}
                                        </span>
                                        <span className="text-xs text-gray-500">{symbol}</span>
                                    </Link>
                                </td>
                                <td className="px-4 py-4 font-medium text-gray-100">
                                    {snapshot ? formatPrice(snapshot.price) : "—"}
                                </td>
                                <td className={`px-4 py-4 font-medium ${getChangeColorClass(snapshot?.changePercent)}`}>
                                    {snapshot ? formatChangePercent(snapshot.changePercent) : "—"}
                                </td>
                                <td className="px-4 py-4 text-gray-400">
                                    {snapshot ? formatMarketCapValue(snapshot.marketCap) : "—"}
                                </td>
                                <td className="px-4 py-4 text-gray-400">
                                    {snapshot?.peRatio ? snapshot.peRatio.toFixed(2) : "—"}
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex justify-end">
                                        <WatchlistButton
                                            symbol={symbol}
                                            company={company}
                                            isInWatchlist
                                            type="icon"
                                        />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="border-t border-gray-600/60 px-4 py-3 text-xs text-gray-500">
                Quotes refresh every 60 seconds. Sort any column to reorder.
            </p>
        </div>
    );
};

export default WatchlistTable;
