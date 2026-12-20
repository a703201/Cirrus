import type workScheduler from "@ohos:resourceschedule.workScheduler";
import WorkSchedulerExtensionAbility from "@ohos:WorkSchedulerExtensionAbility";
import preferences from "@ohos:data.preferences";
import i18n from "@ohos:i18n";
import { Log, sourceSupportsAlerts } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { AppSettings, LocationInfo, WeatherData } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { RefreshScheduler, QWeatherConfig, rdbStore, settingsStore, WeatherRepository } from "@bundle:com.Lumio.Cirrus/entry@data/ets/data/Index";
import { NotificationUtil } from "@bundle:com.Lumio.Cirrus/entry/ets/notify/NotificationUtil";
import { refreshWindow } from "@bundle:com.Lumio.Cirrus/entry/ets/notify/RefreshPolicy";
import type { RefreshWindow } from "@bundle:com.Lumio.Cirrus/entry/ets/notify/RefreshPolicy";
export default class WeatherRefreshAbility extends WorkSchedulerExtensionAbility {
    private generation: number = 0;
    private running: boolean = false;
    onWorkStart(work: workScheduler.WorkInfo): void {
        if (work.workId !== RefreshScheduler.WORK_ID || this.running) {
            return;
        }
        this.running = true;
        this.run(++this.generation).catch(() => { Log.w('Background refresh skipped'); })
            .finally(() => { this.running = false; });
    }
    onWorkStop(work: workScheduler.WorkInfo): void {
        if (work.workId === RefreshScheduler.WORK_ID) {
            this.generation++;
        }
    }
    private async run(generation: number): Promise<void> {
        try {
            await settingsStore.init(this.context);
            const settings: AppSettings = await settingsStore.load();
            const alerts: boolean = settings.alertNotifications && sourceSupportsAlerts(settings.sourceId);
            if ((!alerts && settings.summaryHour < 0) || settingsStore.protectedStorageUnavailable) {
                return;
            }
            await rdbStore.init(this.context);
            const id: string = await rdbStore.getDefaultLocationId();
            const loc: LocationInfo | undefined = id.length > 0 ? await rdbStore.getLocation(id) : undefined;
            if (!loc || generation !== this.generation) {
                return;
            }
            const pref: preferences.Preferences = await preferences.getPreferences(this.context, { name: 'cirrus_notifications' });
            const attempts: number[] = await pref.get('attempts', [] as number[]) as number[];
            const now: number = Date.now();
            const window: RefreshWindow | undefined = refreshWindow(now, loc.timezone, settings.summaryHour, alerts, attempts);
            if (!window || generation !== this.generation) {
                return;
            }
            // Reserve before network access, including when the provider fails.
            await pref.put('attempts', attempts.concat([now]).slice(-4));
            await pref.flush();
            if (generation !== this.generation) {
                return;
            }
            QWeatherConfig.setApiKey(settings.qweatherApiKey);
            QWeatherConfig.setModernCredentials(settings.qweatherApiHost, settings.qweatherAccessToken);
            const lang: string = settings.language === 'system' ? i18n.System.getSystemLocaleInstance().toString() : settings.language;
            const weather: WeatherData = await new WeatherRepository().getWeather(loc, lang, settings.sourceId, true);
            if (generation !== this.generation || weather.cacheState !== 'network') {
                return;
            }
            await NotificationUtil.init(this.context);
            const latest: AppSettings = await settingsStore.load();
            const saved: LocationInfo | undefined = await rdbStore.getLocation(id);
            if (!saved || saved.latitude !== loc.latitude || saved.longitude !== loc.longitude ||
                id !== await rdbStore.getDefaultLocationId() || generation !== this.generation ||
                latest.sourceId !== settings.sourceId || latest.language !== settings.language ||
                latest.qweatherApiHost !== settings.qweatherApiHost || latest.qweatherAccessToken !== settings.qweatherAccessToken ||
                latest.qweatherApiKey !== settings.qweatherApiKey) {
                return;
            }
            if (alerts && latest.alertNotifications) {
                await NotificationUtil.publishAlerts(weather);
            }
            if (generation === this.generation && window.summary && latest.summaryHour === window.slot &&
                refreshWindow(Date.now(), loc.timezone, latest.summaryHour, false, [])?.date === window.date) {
                await NotificationUtil.publishSummary(weather, lang, latest.temperatureUnit);
            }
        }
        catch (_) {
            throw new Error('background_refresh_failed');
        }
    }
}
