import type common from "@ohos:app.ability.common";
import i18n from "@ohos:i18n";
import { DEFAULT_SETTINGS, applyAppLanguage, Log } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import type { AppSettings, LocationInfo, WeatherData } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import { rdbStore, settingsStore, WeatherRepository, QWeatherConfig } from "@bundle:com.Lumio.Cirrus/watch@data/ets/data/Index";
export interface WatchWeatherRepository {
    getWeather(loc: LocationInfo, lang: string, sourceId: string, forceRefresh?: boolean): Promise<WeatherData>;
    search(query: string, lang: string, sourceId: string): Promise<LocationInfo[]>;
}
@ObservedV2
export class WatchStore {
    @Trace
    initialized: boolean = false;
    @Trace
    loading: boolean = false;
    @Trace
    failed: boolean = false;
    @Trace
    storageFailed: boolean = false;
    @Trace
    searchFailed: boolean = false;
    @Trace
    searching: boolean = false;
    @Trace
    systemDark: boolean = false;
    @Trace
    settings: AppSettings = DEFAULT_SETTINGS;
    @Trace
    locations: LocationInfo[] = [];
    @Trace
    searchResults: LocationInfo[] = [];
    @Trace
    selectedId: string = '';
    @Trace
    weather: WeatherData | undefined = undefined;
    private repository: WatchWeatherRepository;
    private context: common.Context | undefined = undefined;
    private settingsWrite: Promise<void> = Promise.resolve();
    private weatherRevision: number = 0;
    private searchRevision: number = 0;
    constructor(repository: WatchWeatherRepository = new WeatherRepository()) { this.repository = repository; }
    async init(context: common.Context): Promise<void> {
        this.context = context;
        this.weatherRevision++;
        this.clearSearch();
        this.weather = undefined;
        this.loading = false;
        this.failed = false;
        this.initialized = false;
        this.storageFailed = false;
        try {
            await rdbStore.init(context);
            await settingsStore.init(context);
            this.settings = await settingsStore.load();
            applyAppLanguage(this.settings.language);
            QWeatherConfig.setApiKey(this.settings.qweatherApiKey);
            QWeatherConfig.setModernCredentials(this.settings.qweatherApiHost, this.settings.qweatherAccessToken);
            this.locations = await rdbStore.listLocations();
            const saved: string = await rdbStore.getDefaultLocationId();
            this.selectedId = this.locations.some((loc: LocationInfo): boolean => loc.id === saved)
                ? saved : this.locations[0]?.id ?? '';
        }
        catch (_) {
            this.storageFailed = true;
        }
        this.initialized = true;
        if (!this.storageFailed) {
            this.refresh();
        }
    }
    lang(): string {
        return this.settings.language === 'system' ? i18n.System.getSystemLocaleInstance().toString() : this.settings.language;
    }
    dark(): boolean { return this.settings.theme === 'dark' || (this.settings.theme === 'auto' && this.systemDark); }
    async refresh(force: boolean = false): Promise<void> {
        const revision: number = ++this.weatherRevision;
        const loc: LocationInfo | undefined = this.locations.find((saved: LocationInfo): boolean => saved.id === this.selectedId);
        if (!loc) {
            this.weather = undefined;
            this.loading = false;
            return;
        }
        this.loading = true;
        this.failed = false;
        try {
            const data: WeatherData = await this.repository.getWeather(loc, this.lang(), this.settings.sourceId, force);
            if (revision === this.weatherRevision) {
                this.weather = data;
            }
        }
        catch (_) {
            if (revision === this.weatherRevision) {
                this.failed = true;
            }
        }
        finally {
            if (revision === this.weatherRevision) {
                this.loading = false;
            }
        }
    }
    async select(id: string): Promise<void> {
        if (!this.locations.some((loc: LocationInfo): boolean => loc.id === id)) {
            return;
        }
        try {
            await rdbStore.setDefaultLocation(id);
            this.selectedId = id;
            this.weather = undefined;
            await this.refresh();
        }
        catch (_) {
            this.storageFailed = true;
        }
    }
    clearSearch(): void {
        this.searchRevision++;
        this.searchResults = [];
        this.searchFailed = false;
        this.searching = false;
    }
    async search(query: string): Promise<void> {
        const revision: number = ++this.searchRevision;
        this.searchResults = [];
        this.searchFailed = false;
        if (query.trim().length === 0) {
            this.searching = false;
            return;
        }
        this.searching = true;
        try {
            const found: LocationInfo[] = await this.repository.search(query.trim(), this.lang(), this.settings.sourceId);
            if (revision === this.searchRevision) {
                this.searchResults = found;
            }
        }
        catch (_) {
            if (revision === this.searchRevision) {
                this.searchFailed = true;
            }
        }
        finally {
            if (revision === this.searchRevision) {
                this.searching = false;
            }
        }
    }
    async add(loc: LocationInfo): Promise<void> {
        try {
            await rdbStore.addLocation(loc);
            this.locations = await rdbStore.listLocations();
            this.clearSearch();
            await this.select(loc.id);
        }
        catch (_) {
            this.storageFailed = true;
        }
    }
    async retry(): Promise<void> {
        if (this.context) {
            await this.init(this.context);
        }
    }
    async remove(id: string): Promise<void> {
        try {
            await rdbStore.removeLocation(id);
            this.locations = await rdbStore.listLocations();
            if (this.selectedId === id) {
                this.selectedId = await rdbStore.getDefaultLocationId();
                this.weather = undefined;
                this.failed = false;
                await this.refresh();
            }
        }
        catch (_) {
            this.storageFailed = true;
        }
    }
    updateSettings(patch: Partial<AppSettings>): Promise<void> {
        const pending: Promise<void> = this.settingsWrite.then(() => this.persistSettings(patch));
        this.settingsWrite = pending.catch(() => { });
        return pending;
    }
    private async persistSettings(patch: Partial<AppSettings>): Promise<void> {
        const next: AppSettings = {
            sourceId: this.settings.sourceId, language: this.settings.language,
            temperatureUnit: patch.temperatureUnit ?? this.settings.temperatureUnit,
            theme: patch.theme ?? this.settings.theme, materialLevel: this.settings.materialLevel,
            qweatherApiKey: this.settings.qweatherApiKey, qweatherApiHost: this.settings.qweatherApiHost,
            qweatherAccessToken: this.settings.qweatherAccessToken, reduceMotion: this.settings.reduceMotion,
            summaryHour: this.settings.summaryHour,
            alertNotifications: this.settings.alertNotifications, deviceSyncEnabled: this.settings.deviceSyncEnabled
        };
        try {
            await settingsStore.save(next);
            this.settings = next;
        }
        catch (_) {
            this.storageFailed = true;
            Log.w('Watch settings could not be saved');
        }
    }
}
export const watchStore: WatchStore = new WatchStore();
