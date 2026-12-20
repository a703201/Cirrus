import relationalStore from "@ohos:data.relationalStore";
import type common from "@ohos:app.ability.common";
import { Log } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import type { LocationInfo, WeatherData } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
const DB_NAME: string = 'cirrus.db';
const TABLE_LOCATION: string = 'location';
const TABLE_CACHE: string = 'weather_cache';
const STORE_CONFIG: relationalStore.StoreConfig = {
    name: DB_NAME,
    securityLevel: relationalStore.SecurityLevel.S1
};
const SQL_LOCATION: string = 'CREATE TABLE IF NOT EXISTS ' + TABLE_LOCATION + ' (' +
    'id TEXT PRIMARY KEY, name TEXT NOT NULL, latitude REAL NOT NULL, longitude REAL NOT NULL, ' +
    'timezone TEXT NOT NULL, is_default INTEGER NOT NULL DEFAULT 0, sort_order INTEGER NOT NULL DEFAULT 0)';
const SQL_CACHE: string = 'CREATE TABLE IF NOT EXISTS ' + TABLE_CACHE + ' (' +
    'cache_key TEXT PRIMARY KEY, payload TEXT NOT NULL, fetched_at INTEGER NOT NULL)';
/**
 * RDB persistence (@kit.ArkData): saved locations + latest weather snapshot.
 * Serializes operations so reads cannot observe a partially applied transaction.
 * Location failures propagate. Weather cache failures remain recoverable.
 */
export class RdbStore {
    private store: relationalStore.RdbStore | undefined = undefined;
    private operations: Promise<void> = Promise.resolve();
    private enqueue<T>(operation: () => Promise<T>): Promise<T> {
        const pending: Promise<T> = this.operations.then<T>(operation);
        this.operations = pending.then<void>(() => { }).catch(() => { });
        return pending;
    }
    listLocations(): Promise<LocationInfo[]> {
        return this.enqueue<LocationInfo[]>(() => this.listLocationsNow());
    }
    addLocation(loc: LocationInfo): Promise<void> {
        return this.enqueue<void>(() => this.addLocationNow(loc));
    }
    updateLocation(loc: LocationInfo): Promise<void> {
        return this.enqueue<void>(() => this.updateLocationNow(loc));
    }
    hasLocation(id: string): Promise<boolean> {
        return this.enqueue<boolean>(async (): Promise<boolean> => (await this.getLocationNow(id)) !== undefined);
    }
    getLocation(id: string): Promise<LocationInfo | undefined> {
        return this.enqueue<LocationInfo | undefined>(() => this.getLocationNow(id));
    }
    removeLocation(id: string): Promise<void> {
        return this.enqueue<void>(() => this.removeLocationNow(id));
    }
    getDefaultLocationId(): Promise<string> {
        return this.enqueue<string>(() => this.getDefaultLocationIdNow());
    }
    setDefaultLocation(id: string): Promise<void> {
        return this.enqueue<void>(() => this.setDefaultLocationNow(id));
    }
    reorderLocations(ids: string[]): Promise<void> {
        const requested: string[] = ids.slice();
        return this.enqueue<void>(() => this.reorderLocationsNow(requested));
    }
    loadWeather(loc: LocationInfo, sourceId: string): Promise<WeatherData | undefined> {
        return this.enqueue<WeatherData | undefined>(() => this.loadWeatherNow(loc, sourceId));
    }
    saveWeather(data: WeatherData): Promise<void> {
        return this.enqueue<void>(() => this.saveWeatherNow(data));
    }
    clearWeather(locId: string): Promise<void> {
        return this.enqueue<void>(() => this.clearWeatherNow(locId));
    }
    private cacheRevision: number = 0;
    cacheVersion(): number { return this.cacheRevision; }
    cacheBytes(): Promise<number> {
        return this.enqueue<number>(async (): Promise<number> => {
            if (!this.store) {
                throw new Error('database_unavailable');
            }
            let rs: relationalStore.ResultSet | undefined = undefined;
            try {
                rs = await this.store.querySql('SELECT COALESCE(SUM(length(CAST(payload AS BLOB))), 0) FROM weather_cache');
                return rs.goToFirstRow() ? rs.getLong(0) : 0;
            }
            finally {
                rs?.close();
            }
        });
    }
    clearLocal(includeCities: boolean): Promise<void> {
        this.cacheRevision++;
        return this.enqueue<void>(async (): Promise<void> => {
            if (!this.store) {
                throw new Error('database_unavailable');
            }
            let started: boolean = false;
            try {
                this.store.beginTransaction();
                started = true;
                await this.store.delete(new relationalStore.RdbPredicates(TABLE_CACHE));
                if (includeCities) {
                    await this.store.delete(new relationalStore.RdbPredicates(TABLE_LOCATION));
                }
                this.store.commit();
            }
            catch (_) {
                if (started) {
                    this.rollbackSafely();
                }
                throw new Error('local_clear_failed');
            }
        });
    }
    private rollbackSafely(): void {
        try {
            this.store?.rollBack();
        }
        catch (_) {
            Log.e('Database transaction recovery failed');
        }
    }
    init(context: common.Context): Promise<void> {
        return this.enqueue<void>(() => this.initialize(context));
    }
    private async initialize(context: common.Context): Promise<void> {
        try {
            this.store = await relationalStore.getRdbStore(context, STORE_CONFIG);
            await this.store.executeSql(SQL_LOCATION);
            await this.ensureLocationColumns();
            await this.store.executeSql(SQL_CACHE);
            // Repair legacy databases with missing or duplicate defaults in one statement.
            await this.store.executeSql('UPDATE location SET is_default = CASE WHEN id = ' +
                '(SELECT id FROM location ORDER BY is_default DESC, sort_order, id LIMIT 1) THEN 1 ELSE 0 END ' +
                'WHERE (SELECT COUNT(*) FROM location WHERE is_default = 1) <> 1');
            Log.i('RdbStore ready');
        }
        catch (e) {
            this.store = undefined;
            throw new Error('database_unavailable');
        }
    }
    private async ensureLocationColumns(): Promise<void> {
        if (!this.store) {
            return;
        }
        const existing: Set<string> = new Set<string>();
        let result: relationalStore.ResultSet | undefined = undefined;
        try {
            result = await this.store.querySql(`PRAGMA table_info(${TABLE_LOCATION})`);
            while (result.goToNextRow()) {
                existing.add(result.getString(result.getColumnIndex('name')));
            }
        }
        catch (_) {
            throw new Error('location_schema_read_failed');
        }
        finally {
            try {
                result?.close();
            }
            catch (_) {
                Log.w('Could not release schema result');
            }
        }
        const names: string[] = ['admin1', 'admin2', 'country', 'population', 'feature_code'];
        const definitions: string[] = [
            'admin1 TEXT NOT NULL DEFAULT \'\'',
            'admin2 TEXT NOT NULL DEFAULT \'\'',
            'country TEXT NOT NULL DEFAULT \'\'',
            'population REAL',
            'feature_code TEXT NOT NULL DEFAULT \'\''
        ];
        for (let index = 0; index < names.length; index++) {
            if (!existing.has(names[index])) {
                try {
                    await this.store.executeSql(`ALTER TABLE ${TABLE_LOCATION} ADD COLUMN ${definitions[index]}`);
                }
                catch (_) {
                    throw new Error('location_schema_upgrade_failed');
                }
            }
        }
    }
    // ---- locations ----
    private async listLocationsNow(): Promise<LocationInfo[]> {
        const result: LocationInfo[] = [];
        if (!this.store) {
            throw new Error('database_unavailable');
        }
        let rs: relationalStore.ResultSet | undefined = undefined;
        try {
            const predicates: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_LOCATION);
            predicates.orderByAsc('sort_order');
            const columns: string[] = ['id', 'name', 'latitude', 'longitude', 'timezone', 'admin1', 'admin2',
                'country', 'population', 'feature_code'];
            rs = await this.store.query(predicates, columns);
            while (rs.goToNextRow()) {
                const loc: LocationInfo = {
                    id: rs.getString(rs.getColumnIndex('id')),
                    name: rs.getString(rs.getColumnIndex('name')),
                    latitude: rs.getDouble(rs.getColumnIndex('latitude')),
                    longitude: rs.getDouble(rs.getColumnIndex('longitude')),
                    timezone: rs.getString(rs.getColumnIndex('timezone')),
                    admin1: rs.getString(rs.getColumnIndex('admin1')),
                    admin2: rs.getString(rs.getColumnIndex('admin2')),
                    country: rs.getString(rs.getColumnIndex('country'))
                };
                const population: number = rs.getDouble(rs.getColumnIndex('population'));
                const featureCode: string = rs.getString(rs.getColumnIndex('feature_code'));
                if (population > 0) {
                    loc.population = population;
                }
                if (featureCode.length > 0) {
                    loc.featureCode = featureCode;
                }
                result.push(loc);
            }
        }
        catch (e) {
            throw new Error('locations_read_failed');
        }
        finally {
            if (rs) {
                try {
                    rs.close();
                }
                catch (e) {
                    Log.e(`listLocations close failed: ${e}`);
                }
            }
        }
        return result;
    }
    private async addLocationNow(loc: LocationInfo): Promise<void> {
        if (!this.store) {
            throw new Error('database_unavailable');
        }
        if (await this.getLocationNow(loc.id)) {
            await this.updateLocationNow(loc);
            return;
        }
        try {
            const first: boolean = (await this.listLocationsNow()).length === 0;
            const bucket: relationalStore.ValuesBucket = {
                'id': loc.id,
                'name': loc.name,
                'latitude': loc.latitude,
                'longitude': loc.longitude,
                'timezone': loc.timezone,
                'admin1': loc.admin1 ?? '',
                'admin2': loc.admin2 ?? '',
                'country': loc.country ?? '',
                'population': loc.population ?? 0,
                'feature_code': loc.featureCode ?? '',
                'is_default': first ? 1 : 0,
                'sort_order': Date.now()
            };
            await this.store.insert(TABLE_LOCATION, bucket, relationalStore.ConflictResolution.ON_CONFLICT_IGNORE);
        }
        catch (e) {
            throw new Error('location_save_failed');
        }
    }
    private async updateLocationNow(loc: LocationInfo): Promise<void> {
        if (!this.store) {
            throw new Error('database_unavailable');
        }
        try {
            const predicates: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_LOCATION);
            predicates.equalTo('id', loc.id);
            const values: relationalStore.ValuesBucket = {
                'name': loc.name,
                'latitude': loc.latitude,
                'longitude': loc.longitude,
                'timezone': loc.timezone,
                'admin1': loc.admin1 ?? '',
                'admin2': loc.admin2 ?? '',
                'country': loc.country ?? '',
                'population': loc.population ?? 0,
                'feature_code': loc.featureCode ?? ''
            };
            await this.store.update(values, predicates);
        }
        catch (e) {
            throw new Error('location_save_failed');
        }
    }
    private async getLocationNow(id: string): Promise<LocationInfo | undefined> {
        if (!this.store) {
            throw new Error('database_unavailable');
        }
        let rs: relationalStore.ResultSet | undefined = undefined;
        let loc: LocationInfo | undefined = undefined;
        try {
            const predicates: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_LOCATION);
            predicates.equalTo('id', id);
            const columns: string[] = ['id', 'name', 'latitude', 'longitude', 'timezone', 'admin1', 'admin2',
                'country', 'population', 'feature_code'];
            rs = await this.store.query(predicates, columns);
            if (rs.goToFirstRow()) {
                loc = {
                    id: rs.getString(rs.getColumnIndex('id')),
                    name: rs.getString(rs.getColumnIndex('name')),
                    latitude: rs.getDouble(rs.getColumnIndex('latitude')),
                    longitude: rs.getDouble(rs.getColumnIndex('longitude')),
                    timezone: rs.getString(rs.getColumnIndex('timezone')),
                    admin1: rs.getString(rs.getColumnIndex('admin1')),
                    admin2: rs.getString(rs.getColumnIndex('admin2')),
                    country: rs.getString(rs.getColumnIndex('country')),
                    population: rs.getDouble(rs.getColumnIndex('population')),
                    featureCode: rs.getString(rs.getColumnIndex('feature_code'))
                };
            }
        }
        catch (e) {
            throw new Error('locations_read_failed');
        }
        finally {
            if (rs) {
                try {
                    rs.close();
                }
                catch (e) {
                    Log.e(`getLocation close failed: ${e}`);
                }
            }
        }
        return loc;
    }
    private async removeLocationNow(id: string): Promise<void> {
        if (!this.store) {
            throw new Error('database_unavailable');
        }
        let started: boolean = false;
        try {
            this.store.beginTransaction();
            started = true;
            const predicates: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_LOCATION);
            predicates.equalTo('id', id);
            await this.store.delete(predicates);
            const cache: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_CACHE);
            cache.greaterThanOrEqualTo('cache_key', id + '@').lessThan('cache_key', id + 'A');
            await this.store.delete(cache);
            const remaining: LocationInfo[] = await this.listLocationsNow();
            const defaultId: string = await this.getDefaultLocationIdNow();
            if (remaining.length > 0 && defaultId.length === 0) {
                const target: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_LOCATION);
                target.equalTo('id', remaining[0].id);
                const one: relationalStore.ValuesBucket = { 'is_default': 1 };
                await this.store.update(one, target);
            }
            this.store.commit();
            started = false;
        }
        catch (e) {
            if (started) {
                this.rollbackSafely();
            }
            throw new Error('location_delete_failed');
        }
    }
    private async getDefaultLocationIdNow(): Promise<string> {
        if (!this.store) {
            throw new Error('database_unavailable');
        }
        let rs: relationalStore.ResultSet | undefined = undefined;
        let id: string = '';
        try {
            const predicates: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_LOCATION);
            predicates.equalTo('is_default', 1);
            rs = await this.store.query(predicates, ['id']);
            if (rs.goToFirstRow()) {
                id = rs.getString(rs.getColumnIndex('id'));
            }
        }
        catch (e) {
            throw new Error('locations_read_failed');
        }
        finally {
            if (rs) {
                try {
                    rs.close();
                }
                catch (e) {
                    Log.e(`getDefaultLocationId close failed: ${e}`);
                }
            }
        }
        return id;
    }
    private async setDefaultLocationNow(id: string): Promise<void> {
        if (!this.store || !await this.getLocationNow(id)) {
            throw new Error('location_not_available');
        }
        let transactionStarted: boolean = false;
        try {
            this.store.beginTransaction();
            transactionStarted = true;
            const clearAll: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_LOCATION);
            const zero: relationalStore.ValuesBucket = { 'is_default': 0 };
            await this.store.update(zero, clearAll);
            const target: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_LOCATION);
            target.equalTo('id', id);
            const one: relationalStore.ValuesBucket = { 'is_default': 1 };
            await this.store.update(one, target);
            this.store.commit();
            transactionStarted = false;
        }
        catch (e) {
            if (transactionStarted) {
                this.rollbackSafely();
            }
            throw new Error('location_default_failed');
        }
    }
    private async reorderLocationsNow(ids: string[]): Promise<void> {
        if (!this.store) {
            throw new Error('database_unavailable');
        }
        const locations: LocationInfo[] = await this.listLocationsNow();
        if (ids.length !== locations.length || new Set<string>(ids).size !== ids.length ||
            locations.some((loc: LocationInfo): boolean => !ids.includes(loc.id))) {
            throw new Error('location_order_invalid');
        }
        let started: boolean = false;
        try {
            this.store.beginTransaction();
            started = true;
            for (let index: number = 0; index < ids.length; index++) {
                const predicate: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_LOCATION);
                predicate.equalTo('id', ids[index]);
                const bucket: relationalStore.ValuesBucket = { 'sort_order': index };
                await this.store.update(bucket, predicate);
            }
            this.store.commit();
            started = false;
        }
        catch (_) {
            if (started) {
                this.rollbackSafely();
            }
            throw new Error('location_order_failed');
        }
    }
    // ---- weather cache ----
    private async loadWeatherNow(loc: LocationInfo, sourceId: string): Promise<WeatherData | undefined> {
        if (!this.store) {
            return undefined;
        }
        const key: string = this.weatherCacheKey(loc, sourceId);
        let rs: relationalStore.ResultSet | undefined = undefined;
        let data: WeatherData | undefined = undefined;
        try {
            const predicates: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_CACHE);
            predicates.equalTo('cache_key', key);
            rs = await this.store.query(predicates, ['payload', 'fetched_at']);
            if (rs.goToFirstRow()) {
                const payload: string = rs.getString(rs.getColumnIndex('payload'));
                try {
                    const decoded: WeatherData = JSON.parse(payload) as WeatherData;
                    if (this.sameCoordinates(decoded.location, loc)) {
                        data = decoded;
                    }
                }
                catch (e) {
                    Log.w('corrupted weather cache, ignoring');
                }
            }
        }
        catch (e) {
            Log.e(`loadWeather failed: ${e}`);
        }
        finally {
            if (rs) {
                try {
                    rs.close();
                }
                catch (e) {
                    Log.e(`loadWeather close failed: ${e}`);
                }
            }
        }
        return data;
    }
    private async saveWeatherNow(data: WeatherData): Promise<void> {
        if (!this.store) {
            return;
        }
        try {
            const saved: LocationInfo | undefined = await this.getLocationNow(data.location.id);
            if (!saved || !this.sameCoordinates(saved, data.location)) {
                return;
            }
            const bucket: relationalStore.ValuesBucket = {
                'cache_key': this.weatherCacheKey(data.location, data.source),
                'payload': JSON.stringify(data),
                'fetched_at': data.fetchedAt
            };
            await this.store.insert(TABLE_CACHE, bucket, relationalStore.ConflictResolution.ON_CONFLICT_REPLACE);
        }
        catch (e) {
            Log.e(`saveWeather failed: ${e}`);
        }
    }
    private async clearWeatherNow(locId: string): Promise<void> {
        if (!this.store) {
            return;
        }
        try {
            const predicates: relationalStore.RdbPredicates = new relationalStore.RdbPredicates(TABLE_CACHE);
            predicates.greaterThanOrEqualTo('cache_key', locId + '@').lessThan('cache_key', locId + 'A');
            await this.store.delete(predicates);
        }
        catch (e) {
            Log.e(`clearWeather failed: ${e}`);
        }
    }
    private weatherCacheKey(loc: LocationInfo, sourceId: string): string {
        return `${loc.id}@${sourceId}@${loc.latitude.toFixed(5)},${loc.longitude.toFixed(5)}`;
    }
    private sameCoordinates(cached: LocationInfo, requested: LocationInfo): boolean {
        return Math.abs(cached.latitude - requested.latitude) < 0.000005 &&
            Math.abs(cached.longitude - requested.longitude) < 0.000005;
    }
}
/** Shared singleton so repositories/callers can stay no-arg. */
export const rdbStore: RdbStore = new RdbStore();
