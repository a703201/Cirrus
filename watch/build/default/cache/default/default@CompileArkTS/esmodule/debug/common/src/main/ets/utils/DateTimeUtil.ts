/** Formats instants in the forecast location's IANA time zone. */
export class DateTimeUtil {
    static formatHour(ts: number, timezone: string = '', locale: string = 'en'): string {
        if (!Number.isFinite(ts) || ts <= 0) {
            return '—';
        }
        const options: Intl.DateTimeFormatOptions = {
            hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
        };
        if (timezone.length > 0) {
            options.timeZone = timezone;
        }
        try {
            return new Intl.DateTimeFormat(locale, options).format(new Date(ts));
        }
        catch (e) {
            return new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit',
                hourCycle: 'h23', timeZone: 'UTC' }).format(new Date(ts));
        }
    }
    static dateKey(ts: number, timezone: string): string {
        let parts: Intl.DateTimeFormatPart[] = [];
        try {
            parts = new Intl.DateTimeFormat('en-US', {
                year: 'numeric', month: '2-digit', day: '2-digit',
                calendar: 'gregory', numberingSystem: 'latn', timeZone: timezone
            }).formatToParts(new Date(ts));
        }
        catch (e) {
            parts = new Intl.DateTimeFormat('en-US', {
                year: 'numeric', month: '2-digit', day: '2-digit',
                calendar: 'gregory', numberingSystem: 'latn', timeZone: 'UTC'
            }).formatToParts(new Date(ts));
        }
        let year: string = '';
        let month: string = '';
        let day: string = '';
        for (const part of parts) {
            if (part.type === 'year') {
                year = part.value;
            }
            else if (part.type === 'month') {
                month = part.value;
            }
            else if (part.type === 'day') {
                day = part.value;
            }
        }
        return `${year}-${month}-${day}`;
    }
    static formatClock(ts: number): string {
        const date: Date = new Date(ts);
        const h: number = date.getHours();
        const m: number = date.getMinutes();
        const s: number = date.getSeconds();
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    /** Calendar-only provider dates must not shift to the device's previous day. */
    static formatDate(dateStr: string, locale: string = 'en'): string {
        const ts: number = Date.parse(dateStr + 'T12:00:00Z');
        if (!Number.isFinite(ts) || new Date(ts).toISOString().substring(0, 10) !== dateStr) {
            return '—';
        }
        try {
            return new Intl.DateTimeFormat(locale, {
                timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric'
            }).format(new Date(ts));
        }
        catch (_) {
            return dateStr;
        }
    }
    static localStamp(ts: number, timezone: string, locale: string): string {
        if (!Number.isFinite(ts) || ts <= 0) {
            return '—';
        }
        return DateTimeUtil.formatDate(DateTimeUtil.dateKey(ts, timezone), locale) + ' · ' +
            DateTimeUtil.formatHour(ts, timezone, locale);
    }
    /** Resolve a provider's local calendar clock without using the device zone. */
    static parseLocalTime(date: string, clock: string, timezone: string): number {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(clock)) {
            return 0;
        }
        const wall: number = Date.parse(`${date}T${clock}:00Z`);
        if (!Number.isFinite(wall)) {
            return 0;
        }
        if (new Date(wall).toISOString().substring(0, 16) !== `${date}T${clock}`) {
            return 0;
        }
        let candidate: number = wall;
        try {
            const formatter: Intl.DateTimeFormat = new Intl.DateTimeFormat('en-US', {
                timeZone: timezone, calendar: 'gregory', numberingSystem: 'latn',
                year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
                second: '2-digit', hourCycle: 'h23'
            });
            for (let attempt: number = 0; attempt < 4; attempt++) {
                const parts: Intl.DateTimeFormatPart[] = formatter.formatToParts(new Date(candidate));
                const fields: Record<string, number> = {};
                for (const part of parts) {
                    if (part.type !== 'literal') {
                        fields[part.type] = Number(part.value);
                    }
                }
                const rendered: number = Date.UTC(fields['year'], fields['month'] - 1, fields['day'], fields['hour'], fields['minute'], fields['second']);
                const difference: number = wall - rendered;
                if (difference === 0) {
                    return candidate;
                }
                candidate += difference;
            }
        }
        catch (_) {
            return 0;
        }
        return 0;
    }
}
