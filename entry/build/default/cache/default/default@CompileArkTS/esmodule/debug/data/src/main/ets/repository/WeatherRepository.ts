import { Log } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { LocationInfo, WeatherData } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { getSource } from "@bundle:com.Lumio.Cirrus/entry@data/ets/sources/registry";
import { rdbStore } from "@bundle:com.Lumio.Cirrus/entry@data/ets/local/RdbStore";
/** Weather freshness window (docs 接口文档 §5.2). */
const NOW_TTL_MS: number = 30 * 60 * 1000;
export interface WeatherCachePort {
    cacheVersion?(): number;
    loadWeather(loc: LocationInfo, sourceId: string): Promise<WeatherData | undefined>;
    saveWeather(data: WeatherData): Promise<void>;
}
export interface WeatherSourcePort {
    getCurrentAndForecast(loc: LocationInfo, lang: string): Promise<WeatherData>;
    searchLocation(query: string, lang: string): Promise<LocationInfo[]>;
}
/**
 * Orchestrates source + cache + refresh policy (架构文档 §3).
 * Offline-first: serve RDB cache when fresh, else fetch & persist.
 */
export class WeatherRepository {
    private cache: WeatherCachePort;
    private source: (id: string) => WeatherSourcePort;
    private clock: () => number;
    constructor(cache: WeatherCachePort = rdbStore, source: (id: string) => WeatherSourcePort = getSource, clock: () => number = Date.now) {
        this.cache = cache;
        this.source = source;
        this.clock = clock;
    }
    async getWeather(loc: LocationInfo, lang: string, sourceId: string, forceRefresh: boolean = false): Promise<WeatherData> {
        const cacheVersion: number = this.cache.cacheVersion?.() ?? 0;
        const stored: WeatherData | undefined = await this.cache.loadWeather(loc, sourceId);
        // Language, coordinates and schema are part of the cache identity. Never
        // return a previous city's payload or translated text in another locale.
        const cached: WeatherData | undefined = stored && stored.schemaVersion === 2 &&
            stored.language === lang && stored.source === sourceId && stored.location?.id === loc.id &&
            Math.abs(stored.location.latitude - loc.latitude) < 0.000005 &&
            Math.abs(stored.location.longitude - loc.longitude) < 0.000005 ? stored : undefined;
        if (!forceRefresh && cached && this.isFresh(cached.fetchedAt)) {
            Log.i('Weather cache hit');
            cached.location.name = loc.name;
            cached.cacheState = 'fresh';
            return cached;
        }
        try {
            const data: WeatherData = await this.source(sourceId).getCurrentAndForecast(loc, lang);
            data.cacheState = 'network';
            // A failed cache write must not discard a successful network response.
            try {
                if ((this.cache.cacheVersion?.() ?? 0) === cacheVersion) {
                    await this.cache.saveWeather(data);
                }
            }
            catch (_) {
                Log.w('Weather cache write failed');
            }
            return data;
        }
        catch (error) {
            Log.w('Weather request failed');
            if (cached) {
                cached.location.name = loc.name;
                cached.cacheState = 'stale';
                return cached;
            }
            throw new Error(String(error));
        }
    }
    async search(query: string, lang: string, sourceId: string): Promise<LocationInfo[]> {
        return this.source(sourceId).searchLocation(query, lang);
    }
    private isFresh(fetchedAt: number, ttlMs: number = NOW_TTL_MS): boolean {
        const age: number = this.clock() - fetchedAt;
        return Number.isFinite(age) && age >= 0 && age < ttlMs;
    }
}
