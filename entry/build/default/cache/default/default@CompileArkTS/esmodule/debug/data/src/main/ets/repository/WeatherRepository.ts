import { Log } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { LocationInfo, WeatherData } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { getSource } from "@bundle:com.Lumio.Cirrus/entry@data/ets/sources/registry";
import { rdbStore } from "@bundle:com.Lumio.Cirrus/entry@data/ets/local/RdbStore";
/** Weather freshness window (docs 接口文档 §5.2). */
const NOW_TTL_MS: number = 30 * 60 * 1000;
/**
 * Orchestrates source + cache + refresh policy (架构文档 §3).
 * Offline-first: serve RDB cache when fresh, else fetch & persist.
 */
export class WeatherRepository {
    async getWeather(loc: LocationInfo, lang: string, sourceId: string, forceRefresh: boolean = false): Promise<WeatherData> {
        const cached: WeatherData | undefined = await rdbStore.loadWeather(loc.id, sourceId);
        const needsOpenMeteoMigration: boolean = cached !== undefined && cached.source === 'open-meteo' &&
            cached.schemaVersion !== 2;
        if (!forceRefresh && !needsOpenMeteoMigration && cached && this.isFresh(cached.fetchedAt)) {
            Log.i(`cache hit for ${loc.name} via ${sourceId}`);
            cached.cacheState = 'fresh';
            return cached;
        }
        try {
            const data: WeatherData = await getSource(sourceId).getCurrentAndForecast(loc, lang);
            data.cacheState = 'network';
            await rdbStore.saveWeather(data);
            return data;
        }
        catch (error) {
            Log.e(`fetch failed for ${loc.name}: ${error}`);
            if (cached) {
                cached.cacheState = 'stale';
                return cached;
            }
            throw new Error(String(error));
        }
    }
    async search(query: string, lang: string, sourceId: string): Promise<LocationInfo[]> {
        return getSource(sourceId).searchLocation(query, lang);
    }
    private isFresh(fetchedAt: number, ttlMs: number = NOW_TTL_MS): boolean {
        const age: number = Date.now() - fetchedAt;
        return Number.isFinite(age) && age >= 0 && age < ttlMs;
    }
}
