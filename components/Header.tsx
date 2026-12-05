import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import NavItems from "@/components/NavItems";
import UserDropdown from "@/components/UserDropdown";
import SearchCommand from "@/components/SearchCommand";
import { POPULAR_STOCKS } from "@/lib/constants";

/**
 * Header is intentionally synchronous and database-free: it used to run a
 * Mongo query on every render, which added a round trip to every navigation.
 * Saved stars are fetched lazily by the search dialog when it opens.
 */
const Header = ({ user }: { user: User }) => {
    const initialStocks: StockWithWatchlistStatus[] = POPULAR_STOCKS.slice(0, 10).map((stock) => ({
        ...stock,
        isInWatchlist: false,
    }));

    return (
        <header className="header">
            <div className="container header-wrapper">
                <Link href="/" aria-label="Signalist home" className="shrink-0">
                    <Image
                        src="/assets/icons/logo.svg"
                        alt="Signalist logo"
                        width={140}
                        height={32}
                        className="h-8 w-auto"
                        priority
                    />
                </Link>

                <nav className="hidden sm:block" aria-label="Main navigation">
                    <NavItems initialStocks={initialStocks} />
                </nav>

                <div className="flex items-center gap-1 sm:gap-3">
                    <Link
                        href="/watchlist"
                        aria-label="Your watchlist"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-800 hover:text-yellow-500 sm:hidden"
                    >
                        <Star className="h-5 w-5" aria-hidden />
                    </Link>

                    <div className="sm:hidden">
                        <SearchCommand renderAs="button" label="Search" initialStocks={initialStocks} />
                    </div>

                    <UserDropdown user={user} initialStocks={initialStocks} />
                </div>
            </div>
        </header>
    );
};

export default Header;
