import Link from "next/link";
import Image from "next/image";

/** Shared split-screen shell for every signed-out page. */
const AuthShell = ({ children }: { children: React.ReactNode }) => (
    <main className="auth-layout">
        <section className="auth-left-section scrollbar-hide-default">
            <Link href="/" className="auth-logo">
                <Image src="/assets/icons/logo.svg" alt="Signalist logo" width={140} height={32} className="h-8 w-auto" />
            </Link>

            <div className="flex flex-1 items-center py-6">
                <div className="w-full max-w-md">{children}</div>
            </div>

            <p className="pb-6 text-xs text-gray-500">
                Market data by Finnhub &amp; TradingView · Educational use only, not investment advice.
            </p>
        </section>

        <section className="auth-right-section">
            <div className="z-10 relative lg:mt-4 lg:mb-16">
                <blockquote className="auth-blockquote">
                    Signalist turned my watchlist into a winning list. Live prices, company fundamentals and the
                    news that matters — all in one place
                </blockquote>
                <div className="flex items-center justify-between">
                    <div>
                        <cite className="auth-testimonial-author">- Ethan R.</cite>
                        <p className="max-md:text-xs text-gray-500">Retail Investor</p>
                    </div>
                    <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Image
                                src="/assets/icons/star.svg"
                                alt=""
                                key={star}
                                width={20}
                                height={20}
                                className="w-5 h-5"
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div className="relative flex-1">
                <Image
                    src="/assets/images/dashboard.png"
                    alt=""
                    width={1440}
                    height={1150}
                    className="auth-dashboard-preview absolute top-0"
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden h-40 bg-gradient-to-t from-gray-800 to-transparent lg:block"
                />
            </div>
        </section>
    </main>
);

export default AuthShell;
