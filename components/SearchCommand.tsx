"use client";

import { useEffect, useState } from "react";
import { CommandDialog, CommandEmpty, CommandInput, CommandList } from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Loader2, Star, TrendingUp } from "lucide-react";
import Link from "next/link";
import { searchStocks } from "@/lib/actions/finnhub.actions";
import { getWatchlistSymbolsForCurrentUser } from "@/lib/actions/watchlist.actions";
import { cn } from "@/lib/utils";

type SearchCommandProps = {
    renderAs?: "button" | "text";
    label?: string;
    initialStocks: StockWithWatchlistStatus[];
};

export default function SearchCommand({ renderAs = "button", label = "Add stock", initialStocks }: SearchCommandProps) {
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(false);
    const [stocks, setStocks] = useState<StockWithWatchlistStatus[]>(initialStocks);
    const [savedSymbols, setSavedSymbols] = useState<string[]>(
        initialStocks.filter((stock) => stock.isInWatchlist).map((stock) => stock.symbol)
    );

    const isSearchMode = Boolean(searchTerm.trim());
    const displayStocks = isSearchMode ? stocks : stocks.slice(0, 10);
    const saved = new Set(savedSymbols);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                setOpen((value) => !value);
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    // Refresh saved symbols each time the palette opens so the stars stay accurate.
    useEffect(() => {
        if (!open) return;

        let active = true;

        getWatchlistSymbolsForCurrentUser()
            .then((symbols) => {
                if (active) setSavedSymbols(symbols);
            })
            .catch(() => undefined);

        return () => {
            active = false;
        };
    }, [open]);

    useEffect(() => {
        const term = searchTerm.trim();

        if (!term) {
            setStocks(initialStocks);
            setLoading(false);
            return;
        }

        let active = true;
        setLoading(true);

        const timeout = setTimeout(async () => {
            try {
                const results = await searchStocks(term);
                if (active) setStocks(results);
            } catch {
                if (active) setStocks([]);
            } finally {
                if (active) setLoading(false);
            }
        }, 300);

        return () => {
            active = false;
            clearTimeout(timeout);
        };
    }, [searchTerm, initialStocks]);

    const handleSelectStock = () => {
        setOpen(false);
        setSearchTerm("");
        setStocks(initialStocks);
    };

    return (
        <>
            {renderAs === "text" ? (
                <button type="button" onClick={() => setOpen(true)} className="search-text" aria-label="Search stocks">
                    {label}
                </button>
            ) : (
                <Button type="button" onClick={() => setOpen(true)} className="search-btn">
                    {label}
                </Button>
            )}

            <CommandDialog open={open} onOpenChange={setOpen} className="search-dialog">
                <div className="search-field">
                    <CommandInput
                        value={searchTerm}
                        onValueChange={setSearchTerm}
                        placeholder="Search by company or ticker…"
                        className="search-input"
                    />
                    {loading && <Loader2 className="search-loader" aria-hidden />}
                </div>

                <CommandList className="search-list">
                    {loading ? (
                        <CommandEmpty className="search-list-empty">Searching stocks…</CommandEmpty>
                    ) : displayStocks.length === 0 ? (
                        <div className="search-list-indicator">
                            {isSearchMode ? "No stocks matched your search." : "No stocks available right now."}
                        </div>
                    ) : (
                        <ul>
                            <div className="search-count">
                                {isSearchMode ? "Search results" : "Popular stocks"}
                                {` (${displayStocks.length})`}
                            </div>
                            {displayStocks.map((stock) => (
                                <li key={stock.symbol} className="search-item">
                                    <Link
                                        href={`/stocks/${stock.symbol}`}
                                        onClick={handleSelectStock}
                                        className="search-item-link"
                                    >
                                        <TrendingUp className="h-4 w-4 shrink-0 text-gray-500" aria-hidden />
                                        <div className="min-w-0 flex-1">
                                            <div className="search-item-name truncate">{stock.name}</div>
                                            <div className="truncate text-sm text-gray-500">
                                                {stock.symbol} · {stock.exchange} · {stock.type}
                                            </div>
                                        </div>
                                        <Star
                                            className={cn(
                                                "h-4 w-4 shrink-0",
                                                saved.has(stock.symbol)
                                                    ? "fill-yellow-500 text-yellow-500"
                                                    : "text-gray-600"
                                            )}
                                            aria-hidden
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </CommandList>

                <div className="flex items-center justify-between border-t border-gray-600 px-4 py-2 text-xs text-gray-500">
                    <span>Tip: press ⌘K / Ctrl+K anywhere to search</span>
                    <span>Esc to close</span>
                </div>
            </CommandDialog>
        </>
    );
}
