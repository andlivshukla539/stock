'use client';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {useRouter} from "next/navigation";
import {Button} from "@/components/ui/button";
import {Loader2, LogOut, Settings} from "lucide-react";
import NavItems from "@/components/NavItems";
import {signOut} from "@/lib/actions/auth.actions";
import {toast} from "sonner";
import {useState} from "react";

/**
 * Deterministic "market identity" avatar.
 *
 * Each account gets its own palette, candlestick pattern, trend line and
 * glow — derived from the name + email, so it is stable across sessions and
 * identical on every device without storing an image.
 */
const AVATAR_PALETTES = [
    { from: '#0f2c24', to: '#07110e', accent: '#34d399', line: '#E8BA40', glow: '#34d399' },
    { from: '#211d52', to: '#0c0b20', accent: '#818cf8', line: '#38bdf8', glow: '#6366f1' },
    { from: '#331f10', to: '#160d06', accent: '#FDD458', line: '#34d399', glow: '#f59e0b' },
    { from: '#12233a', to: '#080f19', accent: '#E8BA40', line: '#0FEDBE', glow: '#3b82f6' },
    { from: '#33122c', to: '#170814', accent: '#D13BFF', line: '#FDD458', glow: '#d946ef' },
    { from: '#231a3d', to: '#0e0a18', accent: '#0FEDBE', line: '#818cf8', glow: '#22d3ee' },
];

const hashString = (value: string) => {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index++) {
        hash ^= value.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash);
};

const mulberry32 = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'S';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getAvatarDataUri = (name: string, email: string) => {
    const seed = hashString(`${name}|${email}`);
    const palette = AVATAR_PALETTES[seed % AVATAR_PALETTES.length];
    const random = mulberry32(seed);
    const initials = getInitials(name);

    const upColor = palette.accent;
    const downColor = '#FF495B';

    // Candlesticks along the lower third, sized pseudo-randomly per person.
    let candles = '';
    for (let index = 0; index < 7; index++) {
        const x = 13 + index * 10;
        const bodyHeight = 6 + random() * 19;
        const y = 86 - bodyHeight;
        const isUp = random() > 0.42;
        const color = isUp ? upColor : downColor;

        candles += `<rect x="${x}" y="${y.toFixed(1)}" width="5" height="${bodyHeight.toFixed(1)}" rx="1.5" fill="${color}" opacity="${isUp ? '0.75' : '0.55'}"/>`;
        candles += `<line x1="${x + 2.5}" y1="${(y - 3).toFixed(1)}" x2="${x + 2.5}" y2="${(y + bodyHeight + 2).toFixed(1)}" stroke="${color}" stroke-width="1" opacity="0.5"/>`;
    }

    // Trend line: climbs or falls depending on the same seed.
    const rising = random() > 0.4;
    let y = rising ? 46 : 26;
    const points: Array<[number, number]> = [];

    for (let index = 0; index < 6; index++) {
        points.push([13 + index * 14, y]);
        y += (rising ? -1 : 1) * (3 + random() * 6);
        y = Math.min(48, Math.max(20, y));
    }

    const polyline = points.map(([px, py]) => `${px},${py.toFixed(1)}`).join(' ');
    const [lastX, lastY] = points[points.length - 1];

    const fontSize = initials.length > 1 ? 30 : 34;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${palette.from}"/>
          <stop offset="100%" stop-color="${palette.to}"/>
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="18%" r="72%">
          <stop offset="0%" stop-color="${palette.glow}" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="${palette.glow}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="ring" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${palette.accent}"/>
          <stop offset="55%" stop-color="${palette.line}"/>
          <stop offset="100%" stop-color="${palette.accent}"/>
        </linearGradient>
      </defs>
      <rect width="96" height="96" rx="48" fill="url(#bg)"/>
      <rect width="96" height="96" rx="48" fill="url(#glow)"/>
      <g opacity="0.07" stroke="#F8FAFC" stroke-width="1">
        <line x1="6" y1="34" x2="90" y2="34"/>
        <line x1="6" y1="52" x2="90" y2="52"/>
        <line x1="6" y1="70" x2="90" y2="70"/>
      </g>
      ${candles}
      <polyline points="${polyline}" fill="none" stroke="${palette.line}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>
      <circle cx="${lastX}" cy="${lastY.toFixed(1)}" r="2" fill="${palette.line}" opacity="0.9"/>
      <text x="48" y="47" text-anchor="middle" dominant-baseline="central" fill="#F8FAFC" stroke="rgba(3,7,18,0.55)" stroke-width="3.4" paint-order="stroke" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="${fontSize}" font-weight="700" letter-spacing="0.5">${initials}</text>
      <circle cx="48" cy="48" r="45.5" fill="none" stroke="url(#ring)" stroke-width="2" opacity="0.85"/>
    </svg>`;

    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const UserDropdown = ({ user, initialStocks }: {user: User, initialStocks: StockWithWatchlistStatus[]}) => {
    const router = useRouter();
    const [isSigningOut, setIsSigningOut] = useState(false);
    const avatarSrc = getAvatarDataUri(user.name, user.email);
    const initials = getInitials(user.name);

    const handleSignOut = async () => {
        if (isSigningOut) return;
        setIsSigningOut(true);

        const result = await signOut();

        if (!result.success) {
            setIsSigningOut(false);
            toast.error(result.error);
            return;
        }

        router.replace("/sign-in");
        router.refresh();
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="group flex items-center gap-3 text-gray-400 hover:text-yellow-500">
                    <Avatar className="h-8 w-8 ring-1 ring-yellow-500/40 transition-transform duration-300 group-hover:scale-105 group-hover:ring-yellow-500/70">
                        <AvatarImage src={avatarSrc} alt="" />
                        <AvatarFallback className="bg-yellow-500 text-yellow-900 text-sm font-bold">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:flex flex-col items-start">
                        <span className='text-base font-medium text-gray-400'>
                            {user.name}
                        </span>
                    </span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="max-w-[calc(100vw-2rem)] text-gray-400">
                <DropdownMenuLabel>
                    <div className="flex relative items-center gap-3 py-2">
                        <Avatar className="h-10 w-10 ring-1 ring-yellow-500/40">
                            <AvatarImage src={avatarSrc} alt="" />
                            <AvatarFallback className="bg-yellow-500 text-yellow-900 text-sm font-bold">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex min-w-0 flex-col">
                            <span className='truncate text-base font-medium text-gray-400'>
                                {user.name}
                            </span>
                            <span className="truncate text-sm text-gray-500">{user.email}</span>
                        </div>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-gray-600"/>
                <DropdownMenuItem
                    onClick={() => router.push('/settings')}
                    className="text-gray-100 text-md font-medium focus:bg-transparent focus:text-yellow-500 transition-colors cursor-pointer"
                >
                    <Settings className="h-4 w-4 mr-2 hidden sm:block" aria-hidden />
                    Settings
                </DropdownMenuItem>
                <DropdownMenuItem
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className="text-gray-100 text-md font-medium focus:bg-transparent focus:text-yellow-500 transition-colors cursor-pointer"
                >
                    {isSigningOut ? (
                        <Loader2 className="h-4 w-4 mr-2 hidden sm:block animate-spin" />
                    ) : (
                        <LogOut className="h-4 w-4 mr-2 hidden sm:block" />
                    )}
                    {isSigningOut ? 'Signing out…' : 'Logout'}
                </DropdownMenuItem>
                <DropdownMenuSeparator className="hidden sm:block bg-gray-600"/>
                <nav className="sm:hidden" aria-label="Mobile navigation">
                    <NavItems initialStocks={initialStocks} />
                </nav>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
export default UserDropdown
