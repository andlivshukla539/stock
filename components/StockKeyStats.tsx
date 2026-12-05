import { formatMarketCapValue, formatPrice } from "@/lib/utils";

const MIN = 0;
const MAX = 100;

const clamp = (value: number) => Math.min(MAX, Math.max(MIN, value));

/** Position of the current price inside its 52-week range, as a percentage. */
const rangePosition = (price?: number, low?: number, high?: number) => {
    if (!price || !low || !high || high <= low) return null;

    return clamp(((price - low) / (high - low)) * 100);
};

const StatTile = ({
    label,
    value,
    hint,
    children,
}: {
    label: string;
    value: string;
    hint?: string;
    children?: React.ReactNode;
}) => (
    <div className="panel flex flex-col gap-1 p-4">
        <span className="muted-label">{label}</span>
        <span className="text-base font-semibold text-gray-100">{value}</span>
        {hint && <span className="text-xs text-gray-500">{hint}</span>}
        {children}
    </div>
);

const StockKeyStats = ({ snapshot }: { snapshot: StockSnapshot | null }) => {
    const position = rangePosition(snapshot?.price, snapshot?.yearLow, snapshot?.yearHigh);
    const dayRange =
        snapshot?.low && snapshot?.high
            ? `${formatPrice(snapshot.low)} – ${formatPrice(snapshot.high)}`
            : "—";
    const yearRange =
        snapshot?.yearLow && snapshot?.yearHigh
            ? `${formatPrice(snapshot.yearLow)} – ${formatPrice(snapshot.yearHigh)}`
            : "—";

    return (
        <section aria-label="Key statistics" className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            <StatTile label="Open" value={snapshot?.open ? formatPrice(snapshot.open) : "—"} />
            <StatTile label="Previous close" value={snapshot ? formatPrice(snapshot.previousClose) : "—"} />
            <StatTile label="Day range" value={dayRange} />
            <StatTile
                label="52-week range"
                value={yearRange}
                hint={position === null ? undefined : `Today at ${Math.round(position)}% of the range`}
            >
                {position !== null && (
                    <div
                        className="mt-1 h-1 w-full overflow-hidden rounded-full bg-gray-600"
                        role="img"
                        aria-label={`Price is ${Math.round(position)} percent of the 52-week range`}
                    >
                        <div
                            className="h-full rounded-full bg-yellow-500"
                            style={{ width: `${position}%` }}
                        />
                    </div>
                )}
            </StatTile>
            <StatTile label="Market cap" value={formatMarketCapValue(snapshot?.marketCap)} />
            <StatTile
                label="P/E ratio (TTM)"
                value={snapshot?.peRatio ? snapshot.peRatio.toFixed(2) : "—"}
            />
        </section>
    );
};

export default StockKeyStats;
