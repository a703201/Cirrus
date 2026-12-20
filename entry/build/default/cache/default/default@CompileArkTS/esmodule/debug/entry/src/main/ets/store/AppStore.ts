import abilityAccessCtrl from "@ohos:abilityAccessCtrl";
import type common from "@ohos:app.ability.common";
import type { Permissions } from "@ohos:abilityAccessCtrl";
import i18n from "@ohos:i18n";
import { DEFAULT_SETTINGS, Log, applyThemeMode, applyAppLanguage, locationTitle } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { AppSettings, LocationInfo, TemperatureUnit, ThemeMode, WeatherData } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { WeatherRepository, settingsStore, rdbStore, locationProvider, distributedStore, shareCity, refreshScheduler, QWeatherConfig } from "@bundle:com.Lumio.Cirrus/entry@data/ets/data/Index";
import type { SyncRecord } from "@bundle:com.Lumio.Cirrus/entry@data/ets/data/Index";
import { FormRegistry } from "@bundle:com.Lumio.Cirrus/entry/ets/features/widget/FormRegistry";
import { themeModel } from "@bundle:com.Lumio.Cirrus/entry/ets/store/ThemeModel";
import { NotificationUtil } from "@bundle:com.Lumio.Cirrus/entry/ets/notify/NotificationUtil";
const LOCATION_PERMISSIONS: Permissions[] = ['ohos.permission.APPROXIMATELY_LOCATION', 'ohos.permission.LOCATION'];
export interface AppWeatherRepository {
    getWeather(loc: LocationInfo, lang: string, sourceId: string, forceRefresh?: boolean): Promise<WeatherData>;
    search(query: string, lang: string, sourceId: string): Promise<LocationInfo[]>;
}
/**
 * Global app state + orchestration (state management V2: @ObservedV2 / @Trace).
 * A single instance is shared across the UI (see `appStore` below).
 * 跨设备同步（P1-9）：变更后推送到 distributedStore，组网不可用时静默降级。
 */
@ObservedV2
export class AppStore {
    @Trace
    initialized: boolean = false;
    @Trace
    loading: boolean = false;
    @Trace
    refreshing: boolean = false;
    @Trace
    error: string = '';
    @Trace
    weather: WeatherData | undefined = undefined;
    @Trace
    locations: LocationInfo[] = [];
    @Trace
    currentId: string = '';
    /** 默认位置（启动时自动选中的那个）。与 currentId 分开：currentId 是"当前正在查看"，
     * 点别的位置会变；defaultId 才是持久化的"默认"，由「设为默认」改变且跨启动保留。 */
    @Trace
    defaultId: string = '';
    @Trace
    settings: AppSettings = DEFAULT_SETTINGS;
    @Trace
    searchResults: LocationInfo[] = [];
    @Trace
    searching: boolean = false;
    @Trace
    locating: boolean = false;
    @Trace
    searchError: boolean = false;
    @Trace
    locationError: string = '';
    @Trace
    syncUnavailable: boolean = false;
    private syncEpoch: number = 0;
    @Trace
    backgroundError: boolean = false;
    @Trace
    protectedStorageUnavailable: boolean = false;
    @Trace
    storageError: boolean = false;
    private context: common.UIAbilityContext | undefined = undefined;
    private readonly repo: AppWeatherRepository;
    private weatherRequestId: number = 0;
    private searchRequestId: number = 0;
    private configurationRevision: number = 0;
    private locationRequestId: number = 0;
    private clearing: boolean = false;
    private cityWrite: Promise<void> = Promise.resolve();
    private settingsWrite: Promise<void> = Promise.resolve();
    constructor(repository: AppWeatherRepository = new WeatherRepository()) {
        this.repo = repository;
    }
    async init(context: common.UIAbilityContext): Promise<void> {
        this.context = context;
        this.initialized = false;
        this.storageError = false;
        try {
            await rdbStore.init(context);
            await settingsStore.init(context);
        }
        catch (e) {
            this.storageError = true;
            this.initialized = true;
            Log.e('Local storage initialization failed');
            return;
        }
        this.settings = await settingsStore.load();
        this.protectedStorageUnavailable = settingsStore.protectedStorageUnavailable;
        await NotificationUtil.init(context);
        QWeatherConfig.setApiKey(this.settings.qweatherApiKey);
        QWeatherConfig.setModernCredentials(this.settings.qweatherApiHost, this.settings.qweatherAccessToken);
        applyAppLanguage(this.settings.language);
        themeModel.themeMode = this.settings.theme;
        applyThemeMode(this.settings.theme, this.context);
        try {
            await this.reloadLocations();
            this.defaultId = await this.resolveDefaultId();
        }
        catch (_) {
            this.storageError = true;
            this.initialized = true;
            return;
        }
        // Remote data is never imported just because the local list is empty.
        // Deleting the last city must remain an intentional, persistent empty state.
        this.currentId = this.defaultId;
        this.reconcileBackground();
        this.initialized = true;
        if (this.settings.deviceSyncEnabled) {
            this.retrySync();
        }
        this.refresh().catch(() => { Log.w('Initial weather refresh failed'); });
    }
    async retryInitialization(): Promise<void> {
        if (this.context) {
            await this.init(this.context);
        }
    }
    async setAlertNotifications(enabled: boolean): Promise<void> {
        if (enabled) {
            if (!this.context) {
                throw new Error('context_unavailable');
            }
            await NotificationUtil.ensureEnabled(this.context);
        }
        await this.updateSettings({ alertNotifications: enabled });
    }
    async setSummaryHour(hour: number): Promise<void> {
        if (![-1, 6, 12, 18].includes(hour)) {
            throw new Error('invalid_summary_hour');
        }
        if (hour >= 0) {
            if (!this.context) {
                throw new Error('context_unavailable');
            }
            await NotificationUtil.ensureEnabled(this.context);
        }
        await this.updateSettings({ summaryHour: hour });
    }
    async reconcileBackground(): Promise<void> {
        try {
            const enabled: boolean = (this.settings.summaryHour ?? -1) >= 0 ||
                (this.settings.alertNotifications && this.settings.sourceId === 'qweather');
            await refreshScheduler.reconcile(enabled && this.defaultId.length > 0);
            this.backgroundError = false;
        }
        catch (_) {
            this.backgroundError = true;
        }
    }
    private async resolveDefaultId(): Promise<string> {
        const def: string = await rdbStore.getDefaultLocationId();
        if (def.length > 0) {
            return def;
        }
        return this.locations.length > 0 ? this.locations[0].id : '';
    }
    private async reloadLocations(): Promise<void> {
        this.locations = await rdbStore.listLocations();
    }
    async setDeviceSync(enabled: boolean): Promise<void> {
        if (!this.context || this.clearing) {
            throw new Error('context_unavailable');
        }
        if (!enabled) {
            this.syncEpoch++;
            await this.updateSettings({ deviceSyncEnabled: false });
            await distributedStore.stop();
            this.syncUnavailable = false;
            return;
        }
        try {
            const manager = abilityAccessCtrl.createAtManager();
            const result = await manager.requestPermissionsFromUser(this.context, ['ohos.permission.DISTRIBUTED_DATASYNC']);
            if (result.authResults[0] !== 0) {
                throw new Error('sync_denied');
            }
        }
        catch (_) {
            throw new Error('sync_denied');
        }
        await this.updateSettings({ deviceSyncEnabled: true });
        await this.retrySync();
    }
    async retrySync(): Promise<void> {
        if (!this.context || !this.settings.deviceSyncEnabled || this.clearing) {
            return;
        }
        const epoch: number = this.syncEpoch;
        try {
            await distributedStore.init(this.context, () => {
                this.applyRemote(epoch).catch(() => { this.syncUnavailable = true; });
            });
            if (epoch !== this.syncEpoch || this.clearing) {
                await distributedStore.stop();
                return;
            }
            await distributedStore.putLocations(this.locations, true);
            await distributedStore.putSettings(this.settings, true);
            await this.applyRemote(epoch);
            this.syncUnavailable = !await distributedStore.exchange();
        }
        catch (_) {
            this.syncUnavailable = true;
        }
    }
    private applyRemote(epoch: number): Promise<void> {
        return this.cityOperation(async (): Promise<void> => {
            const records: SyncRecord[] = await distributedStore.records();
            for (const record of records) {
                if (this.clearing || epoch !== this.syncEpoch || !this.settings.deviceSyncEnabled) {
                    return;
                }
                if (record.appearance && record.entity === 'appearance') {
                    const style = record.appearance;
                    const next: Partial<AppSettings> = { theme: style.theme as ThemeMode,
                        temperatureUnit: style.temperatureUnit as TemperatureUnit, reduceMotion: style.reduceMotion };
                    const apply: Promise<void> = this.settingsWrite.then(async (): Promise<void> => {
                        if (epoch === this.syncEpoch && !this.clearing && this.settings.deviceSyncEnabled &&
                            (this.settings.theme !== style.theme || this.settings.temperatureUnit !== style.temperatureUnit ||
                                this.settings.reduceMotion !== style.reduceMotion)) {
                            await this.persistSettings(next, true);
                        }
                    });
                    this.settingsWrite = apply.catch(() => { });
                    await apply;
                }
                else if (record.deletedAt > 0) {
                    const id: string = record.entity.substring(5);
                    if (await rdbStore.hasLocation(id)) {
                        await rdbStore.removeLocation(id);
                    }
                }
                else if (record.location) {
                    const saved = await rdbStore.getLocation(record.location.id);
                    if (!saved || JSON.stringify(shareCity(saved)) !== JSON.stringify(shareCity(record.location))) {
                        await rdbStore.addLocation(shareCity(record.location));
                    }
                }
            }
            if (this.clearing || epoch !== this.syncEpoch) {
                return;
            }
            const before = this.currentLocation();
            await this.reloadLocations();
            await this.syncLocations();
            const after = this.currentLocation();
            if (!after || !before || JSON.stringify(before) !== JSON.stringify(after)) {
                if (!after) {
                    this.currentId = this.defaultId;
                }
                this.weather = undefined;
                this.refresh();
            }
        });
    }
    private async syncLocations(city?: LocationInfo, deletedId?: string): Promise<void> {
        const defaultId: string = await this.resolveDefaultId();
        if (defaultId !== this.defaultId) {
            this.defaultId = defaultId;
            try {
                await NotificationUtil.invalidate(true, true);
            }
            catch (_) {
                Log.w('Could not withdraw notifications');
            }
            await this.reconcileBackground();
        }
        if (!this.settings.deviceSyncEnabled || (!city && !deletedId)) {
            return;
        }
        try {
            if (deletedId) {
                await distributedStore.removeLocation(deletedId);
            }
            if (city) {
                await distributedStore.putLocations([city]);
            }
            this.syncUnavailable = !await distributedStore.exchange();
        }
        catch (_) {
            this.syncUnavailable = true;
            Log.w('Locations saved locally; device synchronization unavailable');
        }
    }
    currentLocation(): LocationInfo | undefined {
        return this.locations.find((l: LocationInfo) => l.id === this.currentId);
    }
    resolveLang(): string {
        if (this.settings.language === 'system') {
            // 返回完整标签（如 'zh-CN'）：wmoDescription 按短码/完整标签均可匹配，
            // 但 geocoding 的 language 参数用短码，故这里保持完整形态由各消费方自行 split。
            return i18n.System.getSystemLocaleInstance().toString();
        }
        return this.settings.language;
    }
    async refresh(forceRefresh: boolean = false): Promise<void> {
        if (this.clearing) {
            return;
        }
        const requestId: number = ++this.weatherRequestId;
        const loc: LocationInfo | undefined = this.currentLocation();
        if (!loc) {
            this.weather = undefined;
            this.error = '';
            this.loading = false;
            this.refreshing = false;
            return;
        }
        const lang: string = this.resolveLang();
        const sourceId: string = this.settings.sourceId;
        const configurationRevision: number = this.configurationRevision;
        this.loading = this.weather === undefined;
        this.refreshing = true;
        this.error = '';
        try {
            const data: WeatherData = await this.repo.getWeather(loc, lang, sourceId, forceRefresh);
            if (requestId !== this.weatherRequestId || this.currentId !== loc.id ||
                this.settings.sourceId !== sourceId || this.resolveLang() !== lang ||
                this.configurationRevision !== configurationRevision) {
                return;
            }
            this.weather = data;
            if (this.settings.alertNotifications && this.defaultId === loc.id && data.cacheState !== 'stale') {
                await NotificationUtil.publishAlerts(data);
            }
        }
        catch (e) {
            if (requestId === this.weatherRequestId && this.currentId === loc.id &&
                this.settings.sourceId === sourceId && this.resolveLang() === lang &&
                this.configurationRevision === configurationRevision) {
                this.error = `${e}`;
                Log.e(`refresh failed: ${this.error}`);
            }
        }
        finally {
            if (requestId === this.weatherRequestId) {
                this.loading = false;
                this.refreshing = false;
            }
        }
    }
    async selectLocation(id: string): Promise<void> {
        this.locationRequestId++;
        this.locating = false;
        if (!this.locations.some((loc: LocationInfo) => loc.id === id)) {
            return;
        }
        if (id === this.currentId) {
            return;
        }
        this.currentId = id;
        this.weather = undefined;
        await this.refresh();
    }
    async useCurrentLocation(): Promise<void> {
        if (this.clearing || !this.context) {
            return;
        }
        const locationRequestId: number = ++this.locationRequestId;
        this.locating = true;
        this.locationError = '';
        try {
            const atManager: abilityAccessCtrl.AtManager = abilityAccessCtrl.createAtManager();
            const result = await atManager.requestPermissionsFromUser(this.context, LOCATION_PERMISSIONS);
            const granted: boolean = result.authResults[0] === 0;
            if (locationRequestId !== this.locationRequestId) {
                return;
            }
            if (!granted) {
                this.locationError = 'permission_denied';
                return;
            }
            const raw: LocationInfo = await locationProvider.getCurrentLocation();
            if (locationRequestId !== this.locationRequestId) {
                return;
            }
            const loc: LocationInfo = {
                id: 'current',
                name: '',
                latitude: raw.latitude,
                longitude: raw.longitude,
                timezone: raw.timezone
            };
            await this.cityOperation(async (): Promise<void> => {
                if (locationRequestId !== this.locationRequestId) {
                    return;
                }
                const existing: LocationInfo | undefined = this.locations.find((l: LocationInfo) => l.id === loc.id);
                let locationChanged: boolean = false;
                if (existing) {
                    locationChanged = Math.abs(existing.latitude - loc.latitude) > 0.00001 ||
                        Math.abs(existing.longitude - loc.longitude) > 0.00001 || existing.timezone !== loc.timezone;
                    await rdbStore.updateLocation(loc);
                    if (locationChanged) {
                        await rdbStore.clearWeather(loc.id);
                        if (this.currentId === loc.id) {
                            this.weather = undefined;
                        }
                    }
                    await this.reloadLocations();
                    await this.syncLocations();
                }
                else {
                    await rdbStore.addLocation(loc);
                    await this.reloadLocations();
                    await this.syncLocations();
                }
            });
            if (locationRequestId !== this.locationRequestId) {
                return;
            }
            if (this.currentId === loc.id) {
                await this.refresh(true);
            }
            else {
                await this.selectLocation(loc.id);
            }
        }
        catch (e) {
            if (locationRequestId === this.locationRequestId) {
                this.locationError = 'location_unavailable';
                Log.e('Current location request failed');
            }
        }
        finally {
            if (locationRequestId === this.locationRequestId) {
                this.locating = false;
            }
        }
    }
    /** 规范化：去空白/转小写/去掉行政级别后缀（市省区县），使「上海」≈「上海市」。 */
    private normName(s: string): string {
        let v: string = (s ?? '').trim().toLowerCase();
        if (v.endsWith('市') || v.endsWith('省') || v.endsWith('区') || v.endsWith('县')) {
            v = v.substring(0, v.length - 1);
        }
        return v;
    }
    private score(l: LocationInfo, q: string): number {
        const n: string = this.normName(l.name);
        const a1: string = this.normName(l.admin1 ?? '');
        const a2: string = this.normName(l.admin2 ?? '');
        if (n === q) {
            return 3;
        }
        if (a1 === q || a2 === q) {
            return 2;
        }
        if (n.startsWith(q)) {
            return 1;
        }
        if (n.includes(q)) {
            return 0.5;
        }
        return 0;
    }
    /**
     * 搜索结果清洗与排序（替代旧的 substring 过滤）：
     * 1) 若存在城市级命中（admin1/admin2 ≈ 查询词），只保留这些 → 剔除「绍兴市上海」等同名异地；
     * 2) 打分：名称精确 3 / 城市精确 2 / 名称前缀 1 / 名称包含 0.5；
     * 3) 按分数、人口降序；按「标题+城市」去重；取前 10。
     */
    private rankAndClean(list: LocationInfo[], query: string): LocationInfo[] {
        const q: string = this.normName(query);
        if (q.length === 0) {
            return [];
        }
        const cityHit: boolean = list.some((l: LocationInfo) => this.normName(l.admin1 ?? '') === q || this.normName(l.admin2 ?? '') === q);
        const base: LocationInfo[] = cityHit
            ? list.filter((l: LocationInfo) => this.normName(l.admin1 ?? '') === q || this.normName(l.admin2 ?? '') === q)
            : list;
        const scored: LocationInfo[] = base.filter((l: LocationInfo) => this.score(l, q) > 0);
        scored.sort((a: LocationInfo, b: LocationInfo): number => {
            const sa: number = this.score(a, q);
            const sb: number = this.score(b, q);
            if (sa !== sb) {
                return sb - sa;
            }
            return (b.population ?? 0) - (a.population ?? 0);
        });
        const seen: Set<string> = new Set<string>();
        const out: LocationInfo[] = [];
        for (let i = 0; i < scored.length && out.length < 10; i++) {
            const key: string = `${locationTitle(scored[i])}|${scored[i].admin1 ?? ''}`;
            if (!seen.has(key)) {
                seen.add(key);
                out.push(scored[i]);
            }
        }
        return out;
    }
    async searchLocations(query: string): Promise<void> {
        if (this.clearing) {
            return;
        }
        const requestId: number = ++this.searchRequestId;
        this.searchError = false;
        const normalizedQuery: string = query.trim();
        if (normalizedQuery.length === 0) {
            this.searchResults = [];
            this.searching = false;
            return;
        }
        const lang: string = this.resolveLang();
        const sourceId: string = this.settings.sourceId;
        this.searching = true;
        try {
            const list: LocationInfo[] = await this.repo.search(normalizedQuery, lang, sourceId);
            if (requestId !== this.searchRequestId || this.settings.sourceId !== sourceId ||
                this.resolveLang() !== lang) {
                return;
            }
            this.searchResults = this.rankAndClean(list, normalizedQuery);
        }
        catch (e) {
            if (requestId === this.searchRequestId) {
                this.searchResults = [];
                this.searchError = true;
                Log.e('Location search failed');
            }
        }
        finally {
            if (requestId === this.searchRequestId) {
                this.searching = false;
            }
        }
    }
    clearSearch(): void {
        this.searchRequestId++;
        this.searchResults = [];
        this.searching = false;
        this.searchError = false;
    }
    private cityOperation(operation: () => Promise<void>): Promise<void> {
        if (this.clearing) {
            return Promise.reject(new Error('cleanup_busy'));
        }
        const pending: Promise<void> = this.cityWrite.then(operation);
        this.cityWrite = pending.catch(() => { });
        return pending;
    }
    async clearLocalData(): Promise<void> {
        if (!this.context || this.clearing) {
            throw new Error('cleanup_unavailable');
        }
        this.clearing = true;
        this.syncEpoch++;
        this.weatherRequestId++;
        this.locationRequestId++;
        this.locating = false;
        this.clearSearch();
        try {
            await this.settingsWrite;
            await this.cityWrite;
            this.weatherRequestId++;
            this.configurationRevision++;
            this.loading = false;
            this.refreshing = false;
            await settingsStore.clearLocal();
            this.settings = DEFAULT_SETTINGS;
            this.protectedStorageUnavailable = false;
            QWeatherConfig.setApiKey('');
            QWeatherConfig.setModernCredentials('', '');
            themeModel.themeMode = DEFAULT_SETTINGS.theme;
            applyThemeMode(DEFAULT_SETTINGS.theme, this.context);
            let incomplete: boolean = false;
            try {
                await distributedStore.clearLocal(this.context);
            }
            catch (_) {
                incomplete = true;
            }
            try {
                await refreshScheduler.reconcile(false);
            }
            catch (_) {
                incomplete = true;
            }
            try {
                await NotificationUtil.clearHistory();
            }
            catch (_) {
                incomplete = true;
            }
            await rdbStore.clearLocal(true);
            this.currentId = '';
            this.defaultId = '';
            this.locations = [];
            this.weather = undefined;
            this.error = '';
            this.locationError = '';
            this.backgroundError = false;
            this.storageError = false;
            try {
                const registry: FormRegistry = new FormRegistry();
                await registry.init(this.context);
                await registry.clearLocal();
            }
            catch (_) {
                incomplete = true;
            }
            if (incomplete) {
                throw new Error('cleanup_incomplete');
            }
            applyAppLanguage(DEFAULT_SETTINGS.language);
        }
        finally {
            this.clearing = false;
        }
    }
    addLocation(loc: LocationInfo): Promise<void> {
        return this.cityOperation(() => this.addLocationNow(loc));
    }
    private async addLocationNow(loc: LocationInfo): Promise<void> {
        await rdbStore.addLocation(loc);
        await this.reloadLocations();
        await this.syncLocations(loc);
        this.clearSearch();
        await this.selectLocation(loc.id);
    }
    removeLocation(id: string): Promise<void> {
        return this.cityOperation(() => this.removeLocationNow(id));
    }
    private async removeLocationNow(id: string): Promise<void> {
        await rdbStore.removeLocation(id);
        await this.reloadLocations();
        await this.syncLocations(undefined, id);
        if (id === this.currentId || this.currentLocation() === undefined) {
            if (this.locations.length > 0) {
                this.currentId = this.defaultId;
                this.weather = undefined;
                await this.refresh(true);
            }
            else {
                this.weatherRequestId++;
                this.currentId = '';
                this.weather = undefined;
                this.error = '';
                this.loading = false;
                this.refreshing = false;
            }
        }
    }
    setDefaultLocation(id: string): Promise<void> {
        return this.cityOperation(() => this.setDefaultLocationNow(id));
    }
    private async setDefaultLocationNow(id: string): Promise<void> {
        await rdbStore.setDefaultLocation(id);
        await this.reloadLocations();
        await this.syncLocations();
        // 设为默认即切到该位置：否则界面毫无变化，用户会以为"点击无效"。
        if (this.currentId !== id) {
            await this.selectLocation(id);
        }
        else {
            await this.refresh();
        }
    }
    renameLocation(id: string, name: string): Promise<void> {
        return this.cityOperation(() => this.renameLocationNow(id, name));
    }
    private async renameLocationNow(id: string, name: string): Promise<void> {
        const trimmed: string = name.trim();
        const loc: LocationInfo | undefined = this.locations.find((item: LocationInfo): boolean => item.id === id);
        if (!loc || trimmed.length === 0 || trimmed.length > 60) {
            throw new Error('location_name_invalid');
        }
        const renamed: LocationInfo = { id: loc.id, name: trimmed, latitude: loc.latitude, longitude: loc.longitude,
            timezone: loc.timezone, admin1: loc.admin1, admin2: loc.admin2, country: loc.country,
            population: loc.population, featureCode: loc.featureCode };
        await rdbStore.updateLocation(renamed);
        await this.reloadLocations();
        await this.syncLocations(renamed);
    }
    moveLocation(id: string, direction: number): Promise<void> {
        return this.cityOperation(() => this.moveLocationNow(id, direction));
    }
    private async moveLocationNow(id: string, direction: number): Promise<void> {
        const ids: string[] = this.locations.map((loc: LocationInfo): string => loc.id);
        const from: number = ids.indexOf(id);
        const to: number = from + direction;
        if (from < 0 || to < 0 || to >= ids.length || Math.abs(direction) !== 1) {
            return;
        }
        const other: string = ids[to];
        ids[to] = id;
        ids[from] = other;
        await rdbStore.reorderLocations(ids);
        await this.reloadLocations();
        await this.syncLocations();
    }
    async updateSettings(patch: Partial<AppSettings>): Promise<void> {
        if (this.clearing) {
            throw new Error('cleanup_busy');
        }
        const write: Promise<void> = this.settingsWrite.then(() => this.persistSettings(patch));
        this.settingsWrite = write.catch(() => { });
        return write;
    }
    private async persistSettings(patch: Partial<AppSettings>, remote: boolean = false): Promise<void> {
        const next: AppSettings = {
            sourceId: patch.sourceId ?? this.settings.sourceId,
            temperatureUnit: patch.temperatureUnit ?? this.settings.temperatureUnit,
            theme: patch.theme ?? this.settings.theme,
            language: patch.language ?? this.settings.language,
            materialLevel: patch.materialLevel ?? this.settings.materialLevel,
            qweatherApiKey: patch.qweatherApiKey ?? this.settings.qweatherApiKey,
            qweatherApiHost: patch.qweatherApiHost ?? this.settings.qweatherApiHost,
            qweatherAccessToken: patch.qweatherAccessToken ?? this.settings.qweatherAccessToken,
            summaryHour: patch.summaryHour ?? this.settings.summaryHour ?? -1,
            alertNotifications: patch.alertNotifications ?? this.settings.alertNotifications ?? false,
            reduceMotion: patch.reduceMotion ?? this.settings.reduceMotion ?? false,
            deviceSyncEnabled: patch.deviceSyncEnabled ?? this.settings.deviceSyncEnabled ?? false
        } as AppSettings;
        // 两种已验证的配置模式均保留。输入新版配置不会覆盖旧版 API Key。
        const hasModernCredentials: boolean = next.qweatherApiHost.trim().length > 0 &&
            next.qweatherAccessToken.trim().length > 0;
        if (next.sourceId === 'qweather' && next.qweatherApiKey.trim().length === 0 && !hasModernCredentials) {
            next.sourceId = 'open-meteo';
        }
        const appearanceChanged: boolean = next.theme !== this.settings.theme ||
            next.temperatureUnit !== this.settings.temperatureUnit || next.reduceMotion !== this.settings.reduceMotion;
        const alertsChanged: boolean = next.alertNotifications !== this.settings.alertNotifications;
        const summaryChanged: boolean = next.summaryHour !== this.settings.summaryHour;
        const sourceChanged: boolean = next.sourceId !== this.settings.sourceId;
        const keyChanged: boolean = next.qweatherApiKey !== this.settings.qweatherApiKey;
        const modernCredentialsChanged: boolean = next.qweatherApiHost !== this.settings.qweatherApiHost ||
            next.qweatherAccessToken !== this.settings.qweatherAccessToken;
        const languageChanged: boolean = next.language !== this.settings.language;
        // Commit durable settings before publishing new reactive state or changing
        // the request configuration. A failed save remains visible to the caller.
        await settingsStore.save(next);
        if (languageChanged || sourceChanged || keyChanged || modernCredentialsChanged) {
            this.searchRequestId++;
            this.searching = false;
            this.searchResults = [];
        }
        if (languageChanged || sourceChanged || keyChanged || modernCredentialsChanged) {
            this.configurationRevision++;
        }
        this.settings = next;
        if (alertsChanged || summaryChanged || sourceChanged) {
            try {
                await NotificationUtil.invalidate(alertsChanged || sourceChanged, summaryChanged || sourceChanged);
            }
            catch (_) {
                Log.w('Notification state unavailable');
            }
            await this.reconcileBackground();
        }
        QWeatherConfig.setApiKey(next.qweatherApiKey);
        QWeatherConfig.setModernCredentials(next.qweatherApiHost, next.qweatherAccessToken);
        themeModel.themeMode = next.theme;
        applyThemeMode(next.theme, this.context);
        // 资源语言按首选语言在**下次冷启动**加载（i18n 机制），此处只登记偏好。
        if (languageChanged) {
            applyAppLanguage(next.language);
        }
        try {
            if (next.deviceSyncEnabled && !remote && appearanceChanged) {
                await distributedStore.putSettings(next);
                this.syncUnavailable = !await distributedStore.exchange();
            }
        }
        catch (_) {
            this.syncUnavailable = true;
            Log.w('Settings saved locally; device synchronization unavailable');
        }
        if (sourceChanged || keyChanged || modernCredentialsChanged || languageChanged) {
            this.weather = undefined;
            await this.refresh(true);
        }
    }
}
export const appStore: AppStore = new AppStore();
