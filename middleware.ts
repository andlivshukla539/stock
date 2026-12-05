import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/** Reachable while signed in (a reset link often opens in a logged-in browser). */
const ALWAYS_OPEN = new Set(["/forgot-password", "/reset-password"]);
const SIGNED_OUT_ONLY = new Set(["/sign-in", "/sign-up"]);

export function middleware(request: NextRequest) {
    const { pathname, search } = request.nextUrl;
    const sessionCookie = getSessionCookie(request);

    if (ALWAYS_OPEN.has(pathname)) return NextResponse.next();

    // Auth pages must stay reachable while signed out, or this would loop.
    if (SIGNED_OUT_ONLY.has(pathname)) {
        return sessionCookie
            ? NextResponse.redirect(new URL("/", request.url))
            : NextResponse.next();
    }

    if (!sessionCookie) {
        const signInUrl = new URL("/sign-in", request.url);
        const nextPath = `${pathname}${search}`;
        if (nextPath !== "/") signInUrl.searchParams.set("next", nextPath);
        return NextResponse.redirect(signInUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        // Everything except API routes, Next internals, static files and asset requests.
        "/((?!api|_next/static|_next/image|favicon.ico|assets|.*\\..*).*)",
    ],
};
