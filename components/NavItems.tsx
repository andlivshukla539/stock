'use client'

import {NAV_ITEMS} from "@/lib/constants";
import Link from "next/link";
import {usePathname} from "next/navigation";
import SearchCommand from "@/components/SearchCommand";
import {cn} from "@/lib/utils";

const NavItems = ({initialStocks}: { initialStocks: StockWithWatchlistStatus[]}) => {
    const pathname = usePathname()

    const isActive = (path: string) => {
        if (path === '/') return pathname === '/';

        return pathname.startsWith(path);
    }

    return (
        <ul className="nav-list items-center">
            {NAV_ITEMS.map(({ href, label }) => {
                if(href === '/search') return (
                    <li key="search-trigger" className="flex items-center gap-2">
                        <SearchCommand
                            renderAs="text"
                            label="Search"
                            initialStocks={initialStocks}
                        />
                        <kbd className="kbd hidden lg:inline">⌘K</kbd>
                    </li>
                )

                const active = isActive(href)

                return <li key={href}>
                    <Link
                        href={href}
                        aria-current={active ? 'page' : undefined}
                        className={cn('nav-link', active && 'nav-link-active')}
                    >
                        {label}
                    </Link>
                </li>
            })}
        </ul>
    )
}
export default NavItems
