import { DateTimeUtil } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
export interface RefreshWindow {
    date: string;
    slot: number;
    summary: boolean;
}
/** At most one network attempt per local six-hour slot and four per rolling day. */
export function refreshWindow(now: number, zone: string, summaryHour: number, alerts: boolean, attempts: number[]): RefreshWindow | undefined {
    const hour: number = Number(DateTimeUtil.formatHour(now, zone, 'en').substring(0, 2));
    if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
        return undefined;
    }
    const slot: number = Math.floor(hour / 6) * 6;
    const summary: boolean = slot === summaryHour;
    if (!summary && !alerts) {
        return undefined;
    }
    const date: string = DateTimeUtil.dateKey(now, zone);
    let recent: number = 0;
    for (const previous of attempts) {
        if (!Number.isFinite(previous) || previous <= now - 86400000) {
            continue;
        }
        if (previous > now || ++recent >= 4) {
            return undefined;
        }
        if (DateTimeUtil.dateKey(previous, zone) === date &&
            Math.floor(Number(DateTimeUtil.formatHour(previous, zone, 'en').substring(0, 2)) / 6) * 6 === slot) {
            return undefined;
        }
    }
    return { date: date, slot: slot, summary: summary };
}
