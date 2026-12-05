import { ArrowUpRight } from "lucide-react";
import { cn, formatTimeAgo } from "@/lib/utils";

type NewsListProps = {
    articles: MarketNewsArticle[];
    emptyMessage?: string;
    className?: string;
};

/** Shared headline cards used on the dashboard, stock page and watchlist. */
const NewsList = ({ articles, emptyMessage, className }: NewsListProps) => {
    if (articles.length === 0) {
        return (
            <p className="panel px-4 py-6 text-sm text-gray-500">
                {emptyMessage ?? "No headlines available right now."}
            </p>
        );
    }

    return (
        <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
            {articles.map((article) => (
                <a
                    key={`${article.id}-${article.url}`}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="panel group flex flex-col gap-2 p-4 transition-colors hover:border-yellow-500/60"
                >
                    <span className="muted-label">{article.related || article.source}</span>
                    <span className="text-sm font-semibold leading-snug text-gray-100 group-hover:text-yellow-500">
                        {article.headline}
                    </span>
                    {article.summary && (
                        <span className="line-clamp-2 text-sm text-gray-500">{article.summary}</span>
                    )}
                    <span className="mt-auto flex items-center justify-between text-xs text-gray-500">
                        {formatTimeAgo(article.datetime)}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                </a>
            ))}
        </div>
    );
};

export default NewsList;
