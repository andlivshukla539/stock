const SYMBOL_PATTERN = /^[A-Z][A-Z0-9.\-]{0,9}$/;

/** Tickers we accept: 1–10 chars, uppercase letters, digits, dots and dashes. */
export const isValidSymbol = (symbol: string) => SYMBOL_PATTERN.test(symbol);

export const normalizeSymbol = (symbol: string) =>
    typeof symbol === "string" ? symbol.trim().toUpperCase() : "";
