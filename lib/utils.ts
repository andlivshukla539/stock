import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Removes HTML entities/tags so summaries render as plain text. */
export const stripHtml = (value: string) =>
  value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();

export const formatTimeAgo = (timestamp: number) => {
  const diffInSeconds = Math.max(0, Math.floor(Date.now() / 1000 - timestamp));

  if (diffInSeconds < 60) return 'just now';

  const minutes = Math.floor(diffInSeconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

// Formatted string like "$3.10T", "$900.00B", "$25.00M" or "$999,999.99"
export function formatMarketCapValue(marketCapUsd?: number): string {
  if (!marketCapUsd || !Number.isFinite(marketCapUsd) || marketCapUsd <= 0) return 'N/A';

  if (marketCapUsd >= 1e12) return `$${(marketCapUsd / 1e12).toFixed(2)}T`;
  if (marketCapUsd >= 1e9) return `$${(marketCapUsd / 1e9).toFixed(2)}B`;
  if (marketCapUsd >= 1e6) return `$${(marketCapUsd / 1e6).toFixed(2)}M`;

  return `$${marketCapUsd.toFixed(2)}`;
}

export const getDateRange = (days: number) => {
  const toDate = new Date();
  const fromDate = new Date();
  fromDate.setDate(toDate.getDate() - days);

  return {
    to: toDate.toISOString().split('T')[0],
    from: fromDate.toISOString().split('T')[0],
  };
};

/** Narrowing predicate used by the news pipeline. */
export const validateArticle = (article: RawNewsArticle): article is RawNewsArticle & {
  headline: string;
  summary: string;
  url: string;
  datetime: number;
} =>
  Boolean(
    article &&
      typeof article.headline === 'string' &&
      article.headline.trim() &&
      typeof article.summary === 'string' &&
      article.summary.trim() &&
      typeof article.url === 'string' &&
      article.url.trim() &&
      typeof article.datetime === 'number'
  );

const truncate = (value: string, maxLength: number) => {
  const clean = stripHtml(value);
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trimEnd()}…`;
};

export const formatArticle = (
  article: RawNewsArticle,
  isCompanyNews: boolean,
  symbol?: string,
  index: number = 0
): MarketNewsArticle => ({
  id: typeof article.id === 'number' ? article.id + index : index,
  headline: article.headline!.trim(),
  summary: truncate(article.summary!, isCompanyNews ? 200 : 150),
  source: article.source || (isCompanyNews ? 'Company News' : 'Market News'),
  url: article.url!,
  datetime: article.datetime!,
  image: article.image || '',
  category: isCompanyNews ? 'company' : article.category || 'general',
  related: isCompanyNews ? symbol! : article.related || '',
});

export const formatChangePercent = (changePercent?: number) => {
  if (typeof changePercent !== 'number' || Number.isNaN(changePercent)) return '—';

  const sign = changePercent > 0 ? '+' : '';
  return `${sign}${changePercent.toFixed(2)}%`;
};

export const getChangeColorClass = (changePercent?: number) => {
  if (typeof changePercent !== 'number' || changePercent === 0) return 'text-gray-400';
  return changePercent > 0 ? 'text-teal-400' : 'text-red-500';
};

export const formatPrice = (price?: number) => {
  if (typeof price !== 'number' || !Number.isFinite(price)) return 'N/A';

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(price);
};

export const getFormattedTodayDate = () =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
