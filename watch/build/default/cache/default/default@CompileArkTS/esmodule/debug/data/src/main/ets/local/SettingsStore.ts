import preferences from "@ohos:data.preferences";
import type common from "@ohos:app.ability.common";
import { DEFAULT_SETTINGS, Log } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import type { AppSettings, TemperatureUnit, ThemeMode, MaterialTier } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import { credentialStore } from "@bundle:com.Lumio.Cirrus/watch@data/ets/local/CredentialStore";
import type { QWeatherCredentials } from "@bundle:com.Lumio.Cirrus/watch@data/ets/local/CredentialStore";
const STORE_NAME: string = 'cirrus_settings';
const KEY_SOURCE: string = 'sourceId';
const KEY_UNIT: string = 'temperatureUnit';
const KEY_THEME: string = 'theme';
const KEY_LANGUAGE: string = 'language';
const KEY_MATERIAL: string = 'materialLevel';
const KEY_QWEATHER_KEY: string = 'qweatherApiKey';
const KEY_QWEATHER_HOST: string = 'qweatherApiHost';
const KEY_QWEATHER_ACCESS_TOKEN: string = 'qweatherAccessToken';
const KEY_SUMMARY: string = 'summaryHour';
const KEY_ALERT_NOTIFICATIONS: string = 'alertNotifications';
const KEY_REDUCE_MOTION: string = 'reduceMotion';
const KEY_DEVICE_SYNC: string = 'deviceSyncEnabled';
interface SettingsPreferenceSnapshot {
    key: string;
    stored: preferences.ValueType;
}
/**
 * User settings persistence backed by Preferences (@kit.ArkData).
 * Public preferences and local-only Asset Store credentials are kept separate.
 */
export class SettingsStore {
    private pref: preferences.Preferences | undefined = undefined;
    private writes: Promise<void> = Promise.resolve();
    protectedStorageUnavailable: boolean = false;
    async init(context: common.Context): Promise<void> {
        try {
            const options: preferences.Options = { name: STORE_NAME };
            this.pref = await preferences.getPreferences(context, options);
            Log.i('SettingsStore ready');
        }
        catch (e) {
            throw new Error('settings_store_unavailable');
        }
    }
    async load(): Promise<AppSettings> {
        if (!this.pref) {
            return DEFAULT_SETTINGS;
        }
        let sourceId: string = DEFAULT_SETTINGS.sourceId;
        let unit: string = DEFAULT_SETTINGS.temperatureUnit;
        let theme: string = DEFAULT_SETTINGS.theme;
        let language: string = DEFAULT_SETTINGS.language;
        let material: string = DEFAULT_SETTINGS.materialLevel;
        let qweatherKey: string = DEFAULT_SETTINGS.qweatherApiKey;
        let qweatherHost: string = DEFAULT_SETTINGS.qweatherApiHost;
        let qweatherAccessToken: string = DEFAULT_SETTINGS.qweatherAccessToken;
        let summaryHour: number = -1;
        let alertNotifications: boolean = false;
        let reduceMotion: boolean = false;
        let deviceSyncEnabled: boolean = false;
        this.protectedStorageUnavailable = false;
        try {
            sourceId = await this.pref.get(KEY_SOURCE, DEFAULT_SETTINGS.sourceId) as string;
            unit = await this.pref.get(KEY_UNIT, DEFAULT_SETTINGS.temperatureUnit) as string;
            theme = await this.pref.get(KEY_THEME, DEFAULT_SETTINGS.theme) as string;
            language = await this.pref.get(KEY_LANGUAGE, DEFAULT_SETTINGS.language) as string;
            material = await this.pref.get(KEY_MATERIAL, DEFAULT_SETTINGS.materialLevel) as string;
            const hour: number = await this.pref.get(KEY_SUMMARY, -1) as number;
            if ([6, 12, 18].includes(hour)) {
                summaryHour = hour;
            }
            alertNotifications = await this.pref.get(KEY_ALERT_NOTIFICATIONS, false) === true;
            reduceMotion = await this.pref.get(KEY_REDUCE_MOTION, false) === true;
            deviceSyncEnabled = await this.pref.get(KEY_DEVICE_SYNC, false) === true;
            qweatherKey = await this.pref.get(KEY_QWEATHER_KEY, DEFAULT_SETTINGS.qweatherApiKey) as string;
            qweatherHost = await this.pref.get(KEY_QWEATHER_HOST, DEFAULT_SETTINGS.qweatherApiHost) as string;
            qweatherAccessToken = await this.pref.get(KEY_QWEATHER_ACCESS_TOKEN, DEFAULT_SETTINGS.qweatherAccessToken) as string;
            if (typeof qweatherKey !== 'string' || typeof qweatherHost !== 'string' ||
                typeof qweatherAccessToken !== 'string') {
                throw new Error('invalid_legacy_credentials');
            }
            const hasLegacySecrets: boolean = qweatherKey.length > 0 || qweatherAccessToken.length > 0;
            let credentials: QWeatherCredentials | undefined = await credentialStore.load();
            if (!credentials && (qweatherKey.length > 0 || qweatherAccessToken.length > 0)) {
                credentials = { apiKey: qweatherKey, apiHost: qweatherHost, accessToken: qweatherAccessToken };
                // Remove old plaintext only after the protected write has succeeded.
                await credentialStore.save(credentials);
            }
            qweatherKey = credentials?.apiKey ?? '';
            qweatherHost = credentials?.apiHost ?? qweatherHost;
            qweatherAccessToken = credentials?.accessToken ?? '';
            if (hasLegacySecrets) {
                await this.removeLegacySecrets();
            }
        }
        catch (_) {
            this.protectedStorageUnavailable = true;
            // Keep ordinary weather available if the device is locked or Asset Store
            // is unavailable. Never silently use plaintext credentials as a fallback.
            qweatherKey = '';
            qweatherAccessToken = '';
            if (sourceId === 'qweather') {
                sourceId = 'open-meteo';
            }
            Log.w('Protected settings could not be loaded; credentials were not used');
        }
        return {
            sourceId: sourceId === 'qweather' ? sourceId : DEFAULT_SETTINGS.sourceId,
            temperatureUnit: ['fahrenheit', 'celsius'].includes(unit) ? unit as TemperatureUnit : DEFAULT_SETTINGS.temperatureUnit,
            theme: ['auto', 'light', 'dark'].includes(theme) ? theme as ThemeMode : DEFAULT_SETTINGS.theme,
            language: typeof language === 'string' && /^(system|(?:en|zh|ko|ja|fr|es|de)(?:-[A-Za-z]{2})?)$/.test(language)
                ? language : DEFAULT_SETTINGS.language,
            materialLevel: ['auto', 'exquisite', 'gentle', 'smooth'].includes(material)
                ? material as MaterialTier : DEFAULT_SETTINGS.materialLevel,
            qweatherApiKey: qweatherKey,
            qweatherApiHost: typeof qweatherHost === 'string' ? qweatherHost : '',
            qweatherAccessToken: qweatherAccessToken,
            summaryHour: summaryHour,
            alertNotifications: alertNotifications,
            reduceMotion: reduceMotion,
            deviceSyncEnabled: deviceSyncEnabled
        };
    }
    clearLocal(): Promise<void> {
        const pending: Promise<void> = this.writes.then(async (): Promise<void> => {
            if (!this.pref) {
                throw new Error('settings_store_unavailable');
            }
            try {
                await credentialStore.clear();
                await this.pref.clear();
                await this.pref.flush();
                this.protectedStorageUnavailable = false;
            }
            catch (_) {
                throw new Error('settings_clear_failed');
            }
        });
        this.writes = pending.catch(() => { });
        return pending;
    }
    save(settings: AppSettings): Promise<void> {
        const pending: Promise<void> = this.writes.then(() => this.saveNow(settings));
        this.writes = pending.catch(() => { });
        return pending;
    }
    private async saveNow(settings: AppSettings): Promise<void> {
        if (!this.pref) {
            throw new Error('settings_store_unavailable');
        }
        const previous: QWeatherCredentials | undefined = await credentialStore.load();
        const keys: string[] = [KEY_SOURCE, KEY_UNIT, KEY_THEME, KEY_LANGUAGE, KEY_MATERIAL,
            KEY_QWEATHER_HOST, KEY_ALERT_NOTIFICATIONS, KEY_REDUCE_MOTION, KEY_DEVICE_SYNC, KEY_SUMMARY];
        const defaults: preferences.ValueType[] = [DEFAULT_SETTINGS.sourceId, DEFAULT_SETTINGS.temperatureUnit,
            DEFAULT_SETTINGS.theme, DEFAULT_SETTINGS.language, DEFAULT_SETTINGS.materialLevel, '', false, false, false, -1];
        const snapshot: SettingsPreferenceSnapshot[] = [];
        for (let index: number = 0; index < keys.length; index++) {
            try {
                snapshot.push({ key: keys[index], stored: await this.pref.get(keys[index], defaults[index]) });
            }
            catch (_) {
                throw new Error('settings_snapshot_failed');
            }
        }
        const nextCredentials: QWeatherCredentials = { apiKey: settings.qweatherApiKey,
            apiHost: settings.qweatherApiHost, accessToken: settings.qweatherAccessToken };
        const changed: boolean = (previous?.apiKey ?? '') !== nextCredentials.apiKey ||
            (previous?.apiHost ?? '') !== nextCredentials.apiHost ||
            (previous?.accessToken ?? '') !== nextCredentials.accessToken;
        if (changed) {
            await credentialStore.save(nextCredentials);
        }
        try {
            await this.pref.put(KEY_SOURCE, settings.sourceId);
            await this.pref.put(KEY_UNIT, settings.temperatureUnit);
            await this.pref.put(KEY_THEME, settings.theme);
            await this.pref.put(KEY_LANGUAGE, settings.language);
            await this.pref.put(KEY_MATERIAL, settings.materialLevel);
            await this.pref.put(KEY_QWEATHER_HOST, settings.qweatherApiHost);
            await this.pref.put(KEY_SUMMARY, settings.summaryHour ?? -1);
            await this.pref.put(KEY_ALERT_NOTIFICATIONS, settings.alertNotifications ?? false);
            await this.pref.put(KEY_REDUCE_MOTION, settings.reduceMotion ?? false);
            await this.pref.put(KEY_DEVICE_SYNC, settings.deviceSyncEnabled ?? false);
            await this.pref.delete(KEY_QWEATHER_KEY);
            await this.pref.delete(KEY_QWEATHER_ACCESS_TOKEN);
            await this.pref.flush();
        }
        catch (_) {
            // Restore Preferences' in-memory values too. Otherwise an unrelated later
            // flush could persist changes which the UI correctly reported as failed.
            let restored: boolean = true;
            try {
                for (const item of snapshot) {
                    await this.pref.put(item.key, item.stored);
                }
                await this.pref.flush();
            }
            catch (_) {
                restored = false;
            }
            if (changed) {
                try {
                    if (previous) {
                        await credentialStore.save(previous);
                    }
                    else {
                        await credentialStore.clear();
                    }
                }
                catch (_) {
                    restored = false;
                }
            }
            throw new Error(restored ? 'settings_save_failed' : 'settings_save_failed_recovery_required');
        }
    }
    private async removeLegacySecrets(): Promise<void> {
        try {
            if (!this.pref) {
                return;
            }
            await this.pref.delete(KEY_QWEATHER_KEY);
            await this.pref.delete(KEY_QWEATHER_ACCESS_TOKEN);
            await this.pref.flush();
        }
        catch (_) {
            throw new Error('legacy_cleanup_failed');
        }
    }
}
export const settingsStore: SettingsStore = new SettingsStore();
