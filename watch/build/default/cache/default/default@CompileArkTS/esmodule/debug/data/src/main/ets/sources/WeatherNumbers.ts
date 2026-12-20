/** Parse provider numbers without turning null or an empty string into zero. */
export function weatherNumber(raw: string | number | null | undefined, minimum: number = -Infinity, maximum: number = Infinity): number | undefined {
    if (raw === null || raw === undefined || (typeof raw === 'string' && raw.trim().length === 0)) {
        return undefined;
    }
    const parsed: number = Number(raw);
    return Number.isFinite(parsed) && parsed >= minimum && parsed <= maximum ? parsed : undefined;
}
