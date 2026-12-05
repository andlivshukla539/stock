"use client";

import { useState, useTransition } from "react";
import { BellRing, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createPriceAlert, removePriceAlert } from "@/lib/actions/alert.actions";
import { cn, formatPrice } from "@/lib/utils";

type PriceAlertPanelProps = {
    symbol: string;
    company: string;
    price?: number;
    alerts: PriceAlert[];
};

const PriceAlertPanel = ({ symbol, company, price, alerts }: PriceAlertPanelProps) => {
    const [items, setItems] = useState<PriceAlert[]>(alerts);
    const [condition, setCondition] = useState<"above" | "below">("above");
    const [target, setTarget] = useState(price ? price.toFixed(2) : "");
    const [isPending, startTransition] = useTransition();
    const [removingId, setRemovingId] = useState<string | null>(null);

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const value = Number(target);
        if (!Number.isFinite(value) || value <= 0) {
            toast.error("Enter a target price greater than 0");
            return;
        }

        startTransition(async () => {
            const result = await createPriceAlert({ symbol, company, condition, target: value });

            if (!result.success) {
                toast.error(result.error);
                return;
            }

            setItems((current) => [
                {
                    id: result.data.id,
                    symbol,
                    company,
                    condition,
                    target: value,
                    createdAt: new Date().toISOString(),
                    triggeredAt: null,
                },
                ...current,
            ]);
            toast.success(`Alert saved: ${symbol} ${condition} ${formatPrice(value)}`);
        });
    };

    const remove = (id: string) => {
        setRemovingId(id);

        startTransition(async () => {
            const result = await removePriceAlert(id);

            if (!result.success) {
                toast.error(result.error);
                setRemovingId(null);
                return;
            }

            setItems((current) => current.filter((item) => item.id !== id));
            setRemovingId(null);
        });
    };

    return (
        <section className="panel p-4 md:p-5" aria-labelledby="price-alerts">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 id="price-alerts" className="panel-title flex items-center gap-2">
                    <BellRing className="h-4 w-4 text-yellow-500" aria-hidden />
                    Price alerts
                </h2>
                <span className="text-xs text-gray-500">Email when hit</span>
            </div>

            <form onSubmit={submit} className="flex flex-col gap-3">
                <div role="group" aria-label="Alert direction" className="flex gap-1 rounded-lg border border-gray-600 bg-gray-900/60 p-1">
                    {(["above", "below"] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            onClick={() => setCondition(option)}
                            aria-pressed={condition === option}
                            className={cn(
                                "flex-1 cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                                condition === option
                                    ? "bg-yellow-500 text-gray-900"
                                    : "text-gray-400 hover:text-gray-100"
                            )}
                        >
                            {option}
                        </button>
                    ))}
                </div>

                <label className="flex flex-col gap-1">
                    <span className="muted-label">Target price (USD)</span>
                    <input
                        type="number"
                        inputMode="decimal"
                        min="0.01"
                        step="0.01"
                        value={target}
                        onChange={(event) => setTarget(event.target.value)}
                        placeholder="250.00"
                        className="form-input tabnum"
                        required
                    />
                </label>

                <button
                    type="submit"
                    disabled={isPending}
                    className="flex h-11 items-center justify-center gap-2 rounded-lg bg-yellow-500 text-sm font-semibold text-gray-900 transition-colors hover:bg-yellow-400 disabled:opacity-60"
                >
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
                    Set alert
                </button>
            </form>

            {items.length > 0 && (
                <ul className="mt-4 flex flex-col gap-2 border-t border-gray-600/60 pt-4">
                    {items.map((alert) => (
                        <li
                            key={alert.id}
                            className="flex items-center justify-between gap-3 rounded-lg bg-gray-700/40 px-3 py-2 text-sm"
                        >
                            <span className="min-w-0">
                                <span className="font-medium text-gray-100">
                                    {alert.condition === "above" ? "Above" : "Below"} {formatPrice(alert.target)}
                                </span>
                                <span className="block text-xs text-gray-500">
                                    {new Date(alert.createdAt).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                    })}
                                </span>
                            </span>
                            <button
                                type="button"
                                onClick={() => remove(alert.id)}
                                aria-label={`Delete alert for ${alert.symbol} at ${alert.target}`}
                                className="rounded p-1.5 text-gray-500 transition-colors hover:bg-red-500/10 hover:text-red-500"
                            >
                                {removingId === alert.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                                ) : (
                                    <Trash2 className="h-4 w-4" aria-hidden />
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
};

export default PriceAlertPanel;
