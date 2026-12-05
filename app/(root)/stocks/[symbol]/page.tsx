import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import TradingViewWidget from "@/components/TradingViewWidget";
import WatchlistButton from "@/components/WatchlistButton";
import StockChart from "@/components/StockChart";
import StockKeyStats from "@/components/StockKeyStats";
import PriceAlertPanel from "@/components/PriceAlertPanel";
import { SymbolNews } from "@/components/StockSections";
import {
  COMPANY_PROFILE_WIDGET_CONFIG,
  COMPANY_FINANCIALS_WIDGET_CONFIG,
} from "@/lib/constants";
import { getStockProfile, getStockSnapshot } from "@/lib/actions/finnhub.actions";
import { isValidSymbol, normalizeSymbol } from "@/lib/validation";
import { isSymbolInWatchlist } from "@/lib/data/watchlist";
import { getAlerts } from "@/lib/data/alerts";
import { getCurrentUser } from "@/lib/server/session";
import { formatChangePercent, formatPrice, getChangeColorClass } from "@/lib/utils";

const normalize = (value: string) => normalizeSymbol(decodeURIComponent(value));

export async function generateMetadata({ params }: StockDetailsPageProps): Promise<Metadata> {
  const { symbol } = await params;
  const normalized = normalize(symbol);

  if (!isValidSymbol(normalized)) return { title: "Stock not found — Signalist" };

  const profile = await getStockProfile(normalized);

  return {
    title: `${profile?.name ?? normalized} (${normalized}) — Signalist`,
    description: profile?.industry
      ? `${profile.name} live chart, company profile and financials. ${profile.industry}.`
      : `Live chart and company data for ${normalized}.`,
  };
}

const NewsSkeleton = () => (
  <div className="flex flex-col gap-4" aria-hidden>
    <div className="panel h-28 animate-pulse bg-gray-700/40" />
    <div className="panel h-28 animate-pulse bg-gray-700/40" />
  </div>
);

export default async function StockDetails({ params }: StockDetailsPageProps) {
  const { symbol } = await params;
  const normalized = normalize(symbol);

  if (!isValidSymbol(normalized)) notFound();

  const scriptUrl = `https://s3.tradingview.com/external-embedding/embed-widget-`;

  const [profile, snapshot, user] = await Promise.all([
    getStockProfile(normalized),
    getStockSnapshot(normalized, { withMetrics: true }),
    getCurrentUser(),
  ]);

  const [inWatchlist, alerts] = user
    ? await Promise.all([isSymbolInWatchlist(user.id, normalized), getAlerts(user.id)])
    : [false, []];

  const symbolAlerts = alerts.filter((alert) => alert.symbol === normalized);
  const companyName = profile?.name ?? normalized;
  const meta = [profile?.exchange, profile?.industry].filter(Boolean).join(" · ");
  const changeClass = getChangeColorClass(snapshot?.changePercent);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/"
        className="flex w-fit items-center gap-2 text-sm text-gray-500 transition-colors hover:text-yellow-500"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to dashboard
      </Link>

      <header className="panel flex flex-col gap-6 p-5 md:flex-row md:items-center md:justify-between md:p-6">
        <div className="flex items-center gap-4">
          {profile?.logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- remote logo, sized box only
            <img
              src={profile.logo}
              alt=""
              width={56}
              height={56}
              className="h-14 w-14 shrink-0 rounded-lg border border-gray-600 bg-gray-900 object-contain p-1"
            />
          ) : (
            <div
              aria-hidden
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-gray-600 bg-gray-900 text-lg font-semibold text-yellow-500"
            >
              {normalized.slice(0, 2)}
            </div>
          )}

          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold text-gray-100 md:text-3xl">{companyName}</h1>
            <p className="mt-1 text-sm text-gray-500">
              {normalized}
              {meta ? ` · ${meta}` : ""}
            </p>
            {profile?.website && (
              <a
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-yellow-500 hover:text-yellow-400"
              >
                Company website
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 md:items-end">
          {snapshot ? (
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-3xl font-semibold text-gray-100">{formatPrice(snapshot.price)}</span>
              <span className={`text-base font-medium ${changeClass}`}>
                {formatChangePercent(snapshot.changePercent)}
              </span>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Live quote unavailable right now</p>
          )}

          {snapshot && (
            <p className="text-xs text-gray-500">
              <span className={changeClass}>
                {snapshot.change >= 0 ? "+" : ""}
                {snapshot.change.toFixed(2)}
              </span>{" "}
              today · previous close {formatPrice(snapshot.previousClose)}
            </p>
          )}

          <div className="w-full sm:w-56">
            <WatchlistButton
              symbol={normalized}
              company={companyName}
              isInWatchlist={inWatchlist}
              showTrashIcon
            />
          </div>
        </div>
      </header>

      <StockKeyStats snapshot={snapshot} />

      <section className="grid w-full gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <StockChart symbol={normalized} company={companyName} />

          <Suspense fallback={<NewsSkeleton />}>
            <SymbolNews symbol={normalized} company={companyName} />
          </Suspense>
        </div>

        <aside className="flex flex-col gap-6" aria-label="Company fundamentals">
          <PriceAlertPanel
            symbol={normalized}
            company={companyName}
            price={snapshot?.price}
            alerts={symbolAlerts}
          />

          <section className="panel p-4 md:p-5">
            <h2 className="panel-title mb-4">Company profile</h2>
            <TradingViewWidget
              scriptUrl={`${scriptUrl}company-profile.js`}
              config={COMPANY_PROFILE_WIDGET_CONFIG(normalized)}
              height={380}
            />
          </section>

          <section className="panel p-4 md:p-5">
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <h2 className="panel-title">Financials</h2>
              <span className="text-xs text-gray-500">Trailing twelve months</span>
            </div>
            <TradingViewWidget
              scriptUrl={`${scriptUrl}financials.js`}
              config={COMPANY_FINANCIALS_WIDGET_CONFIG(normalized)}
              height={464}
            />
          </section>
        </aside>
      </section>
    </div>
  );
}
