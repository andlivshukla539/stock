declare global {
    type ActionResult<T = undefined> =
        | { success: true; data: T }
        | { success: false; error: string };

    type SignInFormData = {
        email: string;
        password: string;
    };

    type SignUpFormData = {
        fullName: string;
        email: string;
        password: string;
        country: string;
        investmentGoals: string;
        riskTolerance: string;
        preferredIndustry: string;
    };

    type FormInputProps = {
        name: string;
        label: string;
        placeholder: string;
        type?: string;
        register: UseFormRegister<never>;
        error?: FieldError;
        validation?: RegisterOptions;
        disabled?: boolean;
        value?: string;
        autoComplete?: string;
    };

    type Option = {
        value: string;
        label: string;
    };

    type SelectFieldProps = {
        name: string;
        label: string;
        placeholder: string;
        options: readonly Option[];
        control: Control<never>;
        error?: FieldError;
        required?: boolean;
    };

    type FooterLinkProps = {
        text: string;
        linkText: string;
        href: string;
    };

    type SearchCommandProps = {
        renderAs?: 'button' | 'text';
        label?: string;
        initialStocks: StockWithWatchlistStatus[];
    };

    type WelcomeEmailData = {
        email: string;
        name: string;
        intro: string;
    };

    type User = {
        id: string;
        name: string;
        email: string;
    };

    type UserForNewsEmail = {
        id: string;
        email: string;
        name: string;
    };

    type Stock = {
        symbol: string;
        name: string;
        exchange: string;
        type: string;
    };

    type StockWithWatchlistStatus = Stock & {
        isInWatchlist: boolean;
    };

    type StockProfile = {
        symbol: string;
        name: string;
        exchange: string;
        industry: string;
        currency: string;
        logo: string;
        website: string;
    };

    type StockSnapshot = {
        symbol: string;
        price: number;
        change: number;
        changePercent: number;
        previousClose: number;
        open?: number;
        high?: number;
        low?: number;
        yearHigh?: number;
        yearLow?: number;
        marketCap?: number;
        peRatio?: number;
    };

    type WatchlistItemData = {
        symbol: string;
        company: string;
        addedAt: string;
    };

    type PriceAlert = {
        id: string;
        symbol: string;
        company: string;
        condition: 'above' | 'below';
        target: number;
        createdAt: string;
        triggeredAt: string | null;
    };

    type UserPreferences = {
        country: string;
        investmentGoals: string;
        riskTolerance: string;
        preferredIndustry: string;
        digestEnabled: boolean;
    };

    type WatchlistRow = WatchlistItemData & {
        snapshot: StockSnapshot | null;
    };

    type FinnhubSearchResult = {
        symbol: string;
        description: string;
        displaySymbol?: string;
        type: string;
    };

    type FinnhubSearchResponse = {
        count: number;
        result: FinnhubSearchResult[];
    };

    type StockDetailsPageProps = {
        params: Promise<{
            symbol: string;
        }>;
    };

    type WatchlistButtonProps = {
        symbol: string;
        company: string;
        isInWatchlist: boolean;
        showTrashIcon?: boolean;
        type?: 'button' | 'icon';
        onWatchlistChange?: (symbol: string, isAdded: boolean) => void;
    };

    type MarketNewsArticle = {
        id: number;
        headline: string;
        summary: string;
        source: string;
        url: string;
        datetime: number;
        category: string;
        related: string;
        image?: string;
    };

    type RawNewsArticle = {
        id: number;
        headline?: string;
        summary?: string;
        source?: string;
        url?: string;
        datetime?: number;
        image?: string;
        category?: string;
        related?: string;
    };
}

export {};
