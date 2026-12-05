import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/session";
import { getWatchlistItems } from "@/lib/data/watchlist";

const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;

export async function GET() {
    const user = await getCurrentUser();

    if (!user) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    let items: WatchlistItemData[] = [];

    try {
        items = await getWatchlistItems(user.id);
    } catch (error) {
        console.error("watchlist export failed", error);
        return new NextResponse("Could not export your watchlist", { status: 500 });
    }

    const header = ["Symbol", "Company", "Added"].join(",");
    const rows = items.map((item) =>
        [item.symbol, item.company, item.addedAt].map((cell) => escapeCsv(String(cell))).join(",")
    );

    const csv = [header, ...rows].join("\n");

    return new NextResponse(csv, {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="signalist-watchlist.csv"`,
            "Cache-Control": "private, no-store",
        },
    });
}
