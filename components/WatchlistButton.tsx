"use client";

import { useState, useTransition } from "react";
import { Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { toggleWatchlistItem } from "@/lib/actions/watchlist.actions";
import { cn } from "@/lib/utils";

type WatchlistButtonProps = {
    symbol: string;
    company: string;
    isInWatchlist: boolean;
    showTrashIcon?: boolean;
    type?: "button" | "icon";
    onWatchlistChange?: (symbol: string, isAdded: boolean) => void;
};

/**
 * Persisted watchlist toggle: optimistically updates the UI, calls the
 * `toggleWatchlistItem` server action and rolls back if the call fails.
 */
const WatchlistButton = ({
    symbol,
    company,
    isInWatchlist,
    showTrashIcon = false,
    type = "button",
    onWatchlistChange,
}: WatchlistButtonProps) => {
    const [added, setAdded] = useState(isInWatchlist);
    const [isPending, startTransition] = useTransition();

    const toggle = () => {
        if (isPending) return;

        const next = !added;
        setAdded(next);
        onWatchlistChange?.(symbol, next);

        startTransition(async () => {
            const result = await toggleWatchlistItem({ symbol, company });

            if (!result.success) {
                setAdded(!next);
                onWatchlistChange?.(symbol, !next);
                toast.error(result.error);
                return;
            }

            setAdded(result.data.isInWatchlist);
            toast.success(
                result.data.isInWatchlist
                    ? `${symbol} added to your watchlist`
                    : `${symbol} removed from your watchlist`
            );
        });
    };

    const label = added ? "Remove from Watchlist" : "Add to Watchlist";

    if (type === "icon") {
        return (
            <button
                type="button"
                onClick={toggle}
                disabled={isPending}
                aria-pressed={added}
                aria-label={label}
                title={`${label} — ${symbol}`}
                className={cn("watchlist-icon-btn", added && "watchlist-icon-added")}
            >
                {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                    <Star className={cn("h-4 w-4", added && "fill-current")} aria-hidden />
                )}
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={toggle}
            disabled={isPending}
            aria-pressed={added}
            className={cn("watchlist-btn flex items-center justify-center gap-2", added && "watchlist-remove")}
        >
            {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : showTrashIcon && added ? (
                <Trash2 className="h-4 w-4" aria-hidden />
            ) : (
                <Star className={cn("h-4 w-4", added && "fill-current")} aria-hidden />
            )}
            <span>{label}</span>
        </button>
    );
};

export default WatchlistButton;
