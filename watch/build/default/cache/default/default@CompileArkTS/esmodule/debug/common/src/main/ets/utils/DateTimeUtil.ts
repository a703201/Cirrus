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
    static formatDate(dateStr: string): string {
        return dateStr;
    }
}
