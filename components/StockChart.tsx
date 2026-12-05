"use client";

import { useState } from "react";
import TradingViewWidget from "@/components/TradingViewWidget";
import {
    STOCK_CHART_STYLES,
    STOCK_CHART_WIDGET_CONFIG,
    type StockChartStyle,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

const CHART_HEIGHT = 480;
const CHART_SCRIPT = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";

type StockChartProps = {
    symbol: string;
    company: string;
};

/**
 * Single chart with a style switcher. Previously the page mounted two 600px
 * chart widgets stacked on top of each other, which pushed the rest of the
 * page far below the fold.
 */
const StockChart = ({ symbol, company }: StockChartProps) => {
    const [active, setActive] = useState<StockChartStyle>("candles");
    const chart = STOCK_CHART_STYLES.find((item) => item.key === active) ?? STOCK_CHART_STYLES[0];

    return (
        <section className="panel p-4 md:p-5" aria-labelledby="price-chart">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 id="price-chart" className="panel-title">
                        Price chart
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">
                        {company} · daily candles · use the interval buttons above the chart to zoom
                    </p>
                </div>

                <div
                    role="group"
                    aria-label="Chart style"
                    className="flex gap-1 rounded-lg border border-gray-600 bg-gray-900/60 p-1"
                >
                    {STOCK_CHART_STYLES.map(({ key, label }) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => setActive(key)}
                            aria-pressed={active === key}
                            className={cn(
                                "cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                                active === key
                                    ? "bg-yellow-500 text-gray-900"
                                    : "text-gray-400 hover:text-gray-100"
                            )}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <TradingViewWidget
                key={active}
                scriptUrl={CHART_SCRIPT}
                config={STOCK_CHART_WIDGET_CONFIG(symbol, chart.style)}
                className="custom-chart"
                height={CHART_HEIGHT}
            />
        </section>
    );
};

export default StockChart;
