import type { AppSettings, LocationInfo } from 'common';
export interface SharedAppearance {
    temperatureUnit: string;
    theme: string;
    reduceMotion: boolean;
}
export interface SyncRecord {
    schemaVersion: number;
    revision: number;
    deviceId: string;
    updatedAt: number;
    deletedAt: number;
    entity: string;
    location?: LocationInfo;
    appearance?: SharedAppearance;
}
export function shareAppearance(settings: AppSettings): SharedAppearance {
    return { temperatureUnit: settings.temperatureUnit, theme: settings.theme, reduceMotion: settings.reduceMotion };
}
export function shareCity(city: LocationInfo): LocationInfo {
    return { id: city.id, name: city.name, latitude: city.latitude, longitude: city.longitude,
        timezone: city.timezone, admin1: city.admin1, admin2: city.admin2, country: city.country };
}
function validText(value: string | undefined, limit: number): boolean {
    return typeof value === 'string' && value.length > 0 && value.length <= limit;
}
export function validRecord(row: SyncRecord): boolean {
    if (!row || row.schemaVersion !== 1 || !Number.isSafeInteger(row.revision) ||
        row.revision < 1 || row.revision > 1000000000000 || !validText(row.deviceId, 64) ||
        !Number.isSafeInteger(row.updatedAt) || row.updatedAt <= 0 ||
        !Number.isSafeInteger(row.deletedAt) || row.deletedAt < 0 || !validText(row.entity, 165)) {
        return false;
    }
    if (row.entity === 'appearance') {
        const style = row.appearance;
        return !!style && row.deletedAt === 0 && ['auto', 'dark', 'light'].includes(style.theme) &&
            ['celsius', 'fahrenheit'].includes(style.temperatureUnit) && typeof style.reduceMotion === 'boolean';
    }
    if (!row.entity.startsWith('city:') || row.entity === 'city:current' ||
        !/^[a-zA-Z0-9_.:-]{1,160}$/.test(row.entity.substring(5))) {
        return false;
    }
    if (row.deletedAt > 0) {
        return !row.location;
    }
    const loc = row.location;
    if (!loc || row.entity !== 'city:' + loc.id || !validText(loc.name, 160) || !validText(loc.timezone, 80) ||
        !Number.isFinite(loc.latitude) || Math.abs(loc.latitude) > 90 ||
        !Number.isFinite(loc.longitude) || Math.abs(loc.longitude) > 180) {
        return false;
    }
    for (const field of [loc.admin1, loc.admin2, loc.country]) {
        if (field !== undefined && (typeof field !== 'string' || field.length > 160)) {
            return false;
        }
    }
    try {
        new Intl.DateTimeFormat('en', { timeZone: loc.timezone });
    }
    catch (_) {
        return false;
    }
    return true;
}
/** Each author owns a separate KV key. Revisions dominate wall clocks.
 * A concurrent deletion wins an edit, then the stable installation ID breaks ties. */
export function mergeRecords(records: SyncRecord[]): Map<string, SyncRecord> {
    const result = new Map<string, SyncRecord>();
    for (const row of records) {
        if (!validRecord(row)) {
            continue;
        }
        const old = result.get(row.entity);
        if (!old || row.revision > old.revision || (row.revision === old.revision &&
            ((row.deletedAt > 0 && old.deletedAt === 0) ||
                ((row.deletedAt > 0) === (old.deletedAt > 0) && row.deviceId > old.deviceId)))) {
            result.set(row.entity, row);
        }
    }
    return result;
}
