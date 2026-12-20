import abilityAccessCtrl from "@ohos:abilityAccessCtrl";
import type common from "@ohos:app.ability.common";
import type { Permissions } from "@ohos:abilityAccessCtrl";
import i18n from "@ohos:i18n";
import { DEFAULT_SETTINGS, Log, applyThemeMode, applyAppLanguage, locationTitle } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { AppSettings, LocationInfo, WeatherData } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { WeatherRepository, settingsStore, rdbStore, locationProvider, distributedStore, QWeatherConfig } from "@bundle:com.Lumio.Cirrus/entry@data/ets/data/Index";
import { themeModel } from "@bundle:com.Lumio.Cirrus/entry/ets/store/ThemeModel";
import { NotificationUtil } from "@bundle:com.Lumio.Cirrus/entry/ets/notify/NotificationUtil";
const LOCATION_PERMISSIONS: Permissions[] = ['ohos.permission.APPROXIMATELY_LOCATION', 'ohos.permission.LOCATION'];
/** Seed location so the first launch always shows something (P0). TODO: onboarding. */
const SEED_LOCATION: LocationInfo = {
    id: 'city_shanghai',
    name: 'Shanghai',
    latitude: 31.23,
    longitude: 121.47,
    timezone: 'Asia/Shanghai'
};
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
    private context: common.UIAbilityContext | undefined = undefined;
    private readonly repo: WeatherRepository = new WeatherRepository();
    private weatherRequestId: number = 0;
    private searchRequestId: number = 0;
    async init(context: common.UIAbilityContext): Promise<void> {
        this.context = context;
        try {
            await rdbStore.init(context);
            await settingsStore.init(context);
            await distributedStore.init(context);
        }
        catch (e) {
            Log.e(`store init failed: ${e}`);
        }
        this.settings = await settingsStore.load();
        QWeatherConfig.setApiKey(this.settings.qweatherApiKey);
        applyAppLanguage(this.settings.language);
        themeModel.themeMode = this.settings.theme;
        applyThemeMode(this.settings.theme, this.context);
        await NotificationUtil.ensureEnabled(context);
        await this.reloadLocations();
        if (this.locations.length === 0) {
            const remote: LocationInfo[] = await distributedStore.getLocations();
            if (remote.length > 0) {
                for (const loc of remote) {
                    await rdbStore.addLocation(loc);
                }
                await this.reloadLocations();
            }
        }
        if (this.locations.length === 0) {
            await rdbStore.addLocation(SEED_LOCATION);
            await rdbStore.setDefaultLocation(SEED_LOCATION.id);
            await this.reloadLocations();
        }
        this.defaultId = await this.resolveDefaultId();
        this.currentId = this.defaultId;
        this.initialized = true;
        await this.refresh();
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
    private async syncLocations(): Promise<void> {
        await distributedStore.putLocations(this.locations);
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
        this.loading = this.weather === undefined;
        this.refreshing = true;
        this.error = '';
        try {
            const data: WeatherData = await this.repo.getWeather(loc, lang, sourceId, forceRefresh);
            if (requestId !== this.weatherRequestId || this.currentId !== loc.id ||
                this.settings.sourceId !== sourceId || this.resolveLang() !== lang) {
                return;
            }
            this.weather = data;
            await NotificationUtil.publishAlerts(data);
            await NotificationUtil.publishDailySummary(data);
        }
        catch (e) {
            if (requestId === this.weatherRequestId && this.currentId === loc.id &&
                this.settings.sourceId === sourceId && this.resolveLang() === lang) {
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
        if (!this.context) {
            return;
        }
        try {
            const atManager: abilityAccessCtrl.AtManager = abilityAccessCtrl.createAtManager();
            const result = await atManager.requestPermissionsFromUser(this.context, LOCATION_PERMISSIONS);
            const granted: boolean = result.authResults.every((code: number) => code === 0);
            if (!granted) {
                this.error = 'location permission denied';
                return;
            }
            const raw: LocationInfo = await locationProvider.getCurrentLocation();
            const loc: LocationInfo = {
                id: 'current',
                name: '',
                latitude: raw.latitude,
                longitude: raw.longitude,
                timezone: raw.timezone
            };
            const existing: LocationInfo | undefined = this.locations.find((l: LocationInfo) => l.id === loc.id);
            let locationChanged: boolean = false;
            if (existing) {
                locationChanged = Math.abs(existing.latitude - loc.latitude) > 0.00001 ||
                    Math.abs(existing.longitude - loc.longitude) > 0.00001 || existing.timezone !== loc.timezone;
                await rdbStore.updateLocation(loc);
                if (locationChanged) {
                    await rdbStore.clearWeather(loc.id);
                    this.weather = undefined;
                }
                await this.reloadLocations();
                await this.syncLocations();
            }
            else {
                await rdbStore.addLocation(loc);
                await this.reloadLocations();
                await this.syncLocations();
            }
            if (this.currentId === loc.id) {
                await this.refresh(true);
            }
            else {
                await this.selectLocation(loc.id);
            }
        }
        catch (e) {
            this.error = `${e}`;
            Log.e(`useCurrentLocation failed: ${this.error}`);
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
        const requestId: number = ++this.searchRequestId;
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
                this.error = `${e}`;
                Log.e(`search failed: ${this.error}`);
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
    }
    async addLocation(loc: LocationInfo): Promise<void> {
        await rdbStore.addLocation(loc);
        await this.reloadLocations();
        await this.syncLocations();
        this.searchResults = [];
        await this.selectLocation(loc.id);
    }
    async removeLocation(id: string): Promise<void> {
        await rdbStore.removeLocation(id);
        await this.reloadLocations();
        await this.syncLocations();
        if (id === this.defaultId) {
            // 删掉的正是默认位置：把默认顺延到列表首位，避免 defaultId 悬空指向已删项。
            this.defaultId = this.locations.length > 0 ? this.locations[0].id : '';
            if (this.defaultId.length > 0) {
                await rdbStore.setDefaultLocation(this.defaultId);
            }
        }
        if (id === this.currentId || this.currentLocation() === undefined) {
            if (this.locations.length > 0) {
                this.currentId = this.locations[0].id;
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
    async setDefaultLocation(id: string): Promise<void> {
        await rdbStore.setDefaultLocation(id);
        this.defaultId = id;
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
    async updateSettings(patch: Partial<AppSettings>): Promise<void> {
        const next: AppSettings = {
            sourceId: patch.sourceId ?? this.settings.sourceId,
            temperatureUnit: patch.temperatureUnit ?? this.settings.temperatureUnit,
            theme: patch.theme ?? this.settings.theme,
            language: patch.language ?? this.settings.language,
            materialLevel: patch.materialLevel ?? this.settings.materialLevel,
            qweatherApiKey: patch.qweatherApiKey ?? this.settings.qweatherApiKey
        } as AppSettings;
        // 未配置和风 Key 时该源不可用：自动回落到默认源。
        if (next.sourceId === 'qweather' && next.qweatherApiKey.trim().length === 0) {
            next.sourceId = 'open-meteo';
        }
        const sourceChanged: boolean = next.sourceId !== this.settings.sourceId;
        const keyChanged: boolean = next.qweatherApiKey !== this.settings.qweatherApiKey;
        const languageChanged: boolean = next.language !== this.settings.language;
        if (languageChanged || sourceChanged || keyChanged) {
            this.searchRequestId++;
            this.searching = false;
            this.searchResults = [];
        }
        this.settings = next;
        QWeatherConfig.setApiKey(next.qweatherApiKey);
        themeModel.themeMode = next.theme;
        applyThemeMode(next.theme, this.context);
        // 资源语言按首选语言在**下次冷启动**加载（i18n 机制），此处只登记偏好。
        if (languageChanged) {
            applyAppLanguage(next.language);
        }
        await settingsStore.save(next);
        await distributedStore.putSettings(next);
        if (sourceChanged || keyChanged || languageChanged) {
            this.weather = undefined;
            await this.refresh();
        }
    }
}
export const appStore: AppStore = new AppStore();
