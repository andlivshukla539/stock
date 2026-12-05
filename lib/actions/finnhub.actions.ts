"use server";

import { headers } from "next/headers";
import { POPULAR_STOCKS } from "@/lib/constants";
import { formatArticle, getDateRange, validateArticle } from "@/lib/utils";
import { rateLimit } from "@/lib/rate-limit";
import { isValidSymbol, normalizeSymbol } from "@/lib/validation";

const FINNHUB_BASE_URL = (process.env.FINNHUB_BASE_URL || "https://finnhub.io/api/v1").replace(/\/$/, "");

type FinnhubProfile = {
    name?: string;
    ticker?: string;
    exchange?: string;
    finnhubIndustry?: string;
    industry?: string;
    currency?: string;
    logo?: string;
    weburl?: string;
};

type FinnhubQuote = {
    c?: number;
    d?: number;
    dp?: number;
    h?: number;
    l?: number;
    o?: number;
    pc?: number;
    t?: number;
};

type FinnhubMetrics = {
    metric?: Record<string, number>;
};

type FinnhubSearchData = {
    count?: number;
    result?: FinnhubSearchResult[];
};

const POPULAR_BY_SYMBOL = new Map(POPULAR_STOCKS.map((stock) => [stock.symbol, stock]));

const getToken = () => {
    // `FINNHUB_API_KEY` is the server-only name; the public fallback keeps
    // existing deployments working while the env var is renamed.
    const token = process.env.FINNHUB_API_KEY ?? process.env.NEXT_PUBLIC_FINNHUB_API_KEY;
    if (!token) throw new Error("FINNHUB API key is not configured");
    return token;
};

const buildUrl = (path: string, params: Record<string, string>) => {
    const search = new URLSearchParams({ ...params, token: getToken() });
    return `${FINNHUB_BASE_URL}${path}?${search.toString()}`;
};

async function fetchJSON<T>(url: string, revalidateSeconds?: number): Promise<T> {
    const options: RequestInit & { next?: { revalidate?: number } } = revalidateSeconds
        ? { cache: "force-cache", next: { revalidate: revalidateSeconds } }
        : { cache: "no-store" };

    const response = await fetch(url, options);

    if (!response.ok) {
        throw new Error(`Finnhub request failed (${response.status})`);
    }

    return (await response.json()) as T;
}

const getClientIp = async () => {
    const headerList = await headers();
    return (
        headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        headerList.get("x-real-ip") ||
        "local"
    );
};

export async function searchStocks(query?: string): Promise<StockWithWatchlistStatus[]> {
    const trimmed = typeof query === "string" ? query.trim() : "";

    if (!trimmed) {
        // Popular list is static: no upstream calls on every page render.
        return POPULAR_STOCKS.slice(0, 10).map((stock) => ({ ...stock, isInWatchlist: false }));
    }

    const limit = rateLimit(`search:${await getClientIp()}`, 30, 60_000);
    if (!limit.success) return [];

    try {
        const data = await fetchJSON<FinnhubSearchData>(
            buildUrl("/search", { q: trimmed }),
            1800
        );

        const results = Array.isArray(data?.result) ? data.result : [];

        return results
            .filter((item) => Boolean(item?.symbol))
            .map((item) => {
                const symbol = item.symbol.toUpperCase();

                return {
                    symbol,
                    name: item.description || symbol,
                    exchange: POPULAR_BY_SYMBOL.get(symbol)?.exchange ?? "US",
                    type: item.type || "Stock",
                    isInWatchlist: false,
                };
            })
            .slice(0, 15);
    } catch (error) {
        console.error("searchStocks failed", error);
        return [];
    }
}

export async function getStockProfile(symbol: string): Promise<StockProfile | null> {
    const normalized = normalizeSymbol(symbol);
    if (!isValidSymbol(normalized)) return null;

    try {
        const profile = await fetchJSON<FinnhubProfile>(
            buildUrl("/stock/profile2", { symbol: normalized }),
            86_400
        );

        if (!profile?.name) return null;

        return {
            symbol: normalized,
            name: profile.name,
            exchange: profile.exchange ?? "US",
            industry: profile.finnhubIndustry ?? profile.industry ?? "",
            currency: profile.currency ?? "USD",
            logo: profile.logo ?? "",
            website: profile.weburl ?? "",
        };
    } catch (error) {
        console.error("getStockProfile failed", symbol, error);
        return null;
    }
}

export async function getStockSnapshot(
    symbol: string,
    options: { withMetrics?: boolean } = {}
): Promise<StockSnapshot | null> {
    const normalized = normalizeSymbol(symbol);
    if (!isValidSymbol(normalized)) return null;

    try {
        const [quote, metrics] = await Promise.all([
            fetchJSON<FinnhubQuote>(buildUrl("/quote", { symbol: normalized }), 60),
            options.withMetrics
                ? fetchJSON<FinnhubMetrics>(
                      buildUrl("/stock/metric", { symbol: normalized, metric: "all" }),
                      3600
                  ).catch(() => ({ metric: {} }) as FinnhubMetrics)
                : Promise.resolve<FinnhubMetrics>({ metric: {} }),
        ]);

        if (typeof quote?.c !== "number" || quote.c <= 0) return null;

        const metric = metrics.metric ?? {};
        const marketCapMillions = metric.marketCapitalization;
        const peRatio = metric.peTTM;
        const positive = (value: number | undefined) =>
            typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;

        return {
            symbol: normalized,
            price: quote.c,
            change: quote.d ?? 0,
            changePercent: quote.dp ?? 0,
            previousClose: quote.pc ?? 0,
            open: positive(quote.o),
            high: positive(quote.h),
            low: positive(quote.l),
            yearHigh: options.withMetrics ? positive(metric["52WeekHigh"]) : undefined,
            yearLow: options.withMetrics ? positive(metric["52WeekLow"]) : undefined,
            marketCap:
                options.withMetrics && typeof marketCapMillions === "number"
                    ? marketCapMillions * 1_000_000
                    : undefined,
            peRatio: options.withMetrics ? positive(peRatio) : undefined,
        };
    } catch (error) {
        console.error("getStockSnapshot failed", symbol, error);
        return null;
    }
}

export async function getNews(symbols?: string[]): Promise<MarketNewsArticle[]> {
    try {
        const range = getDateRange(5);
        const cleanSymbols = (symbols ?? [])
            .map((symbol) => symbol?.trim().toUpperCase())
            .filter((symbol): symbol is string => Boolean(symbol) && isValidSymbol(symbol));

        const maxArticles = 6;

        if (cleanSymbols.length > 0) {
            const perSymbolArticles = new Map<string, RawNewsArticle[]>();

            await Promise.all(
                cleanSymbols.map(async (symbol) => {
                    try {
                        const articles = await fetchJSON<RawNewsArticle[]>(
                            buildUrl("/company-news", {
                                symbol,
                                from: range.from,
                                to: range.to,
                            }),
                            300
                        );

                        perSymbolArticles.set(symbol, (articles ?? []).filter(validateArticle));
                    } catch (error) {
                        console.error("Company news failed for", symbol, error);
                        perSymbolArticles.set(symbol, []);
                    }
                })
            );

            const collected: MarketNewsArticle[] = [];
            const queues = cleanSymbols.map((symbol) => ({ symbol, articles: perSymbolArticles.get(symbol) ?? [] }));

            for (let round = 0; collected.length < maxArticles && round < maxArticles; round++) {
                for (const queue of queues) {
                    const article = queue.articles.shift();
                    if (!article) continue;

                    collected.push(formatArticle(article, true, queue.symbol, round));
                    if (collected.length >= maxArticles) break;
                }
            }

            if (collected.length > 0) {
                return collected.sort((a, b) => b.datetime - a.datetime).slice(0, maxArticles);
            }
        }

        const general = await fetchJSON<RawNewsArticle[]>(buildUrl("/news", { category: "general" }), 300);

        const seen = new Set<string>();
        const unique: RawNewsArticle[] = [];

        for (const article of general ?? []) {
            if (!validateArticle(article)) continue;

            const key = article.url || `${article.id}-${article.headline}`;
            if (seen.has(key)) continue;

            seen.add(key);
            unique.push(article);

            if (unique.length >= maxArticles) break;
        }

        return unique.map((article, index) => formatArticle(article, false, undefined, index));
    } catch (error) {
        console.error("getNews failed", error);
        return [];
    }
}
