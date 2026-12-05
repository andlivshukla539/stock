export default function Loading() {
    return (
        <div className="flex flex-col gap-6" aria-busy="true" aria-live="polite">
            <div className="flex flex-col gap-3" aria-hidden>
                <div className="skeleton h-3 w-40" />
                <div className="skeleton h-8 w-64" />
                <div className="skeleton h-3 w-80" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-hidden>
                {Array.from({ length: 5 }).map((_, index) => (
                    <div key={index} className="skeleton h-24" />
                ))}
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3" aria-hidden>
                <div className="skeleton h-[420px]" />
                <div className="skeleton h-[420px] md:col-span-1 xl:col-span-2" />
            </div>

            <p className="sr-only">Loading market data…</p>
        </div>
    );
}
