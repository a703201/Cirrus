/**
 * App-level settings model (persisted via SettingsStore / Preferences).
 * Kept source-agnostic; UI reads these to drive units / theme / source / language / material tier.
 */
export enum TemperatureUnit {
    CELSIUS = "celsius",
    FAHRENHEIT = "fahrenheit"
}
export enum ThemeMode {
    AUTO = "auto",
    LIGHT = "light",
    DARK = "dark"
}
/** 沉浸光感档位（卷云·气象拟真 §4.1）。AUTO 跟随设备算力。 */
export enum MaterialTier {
    AUTO = "auto",
    EXQUISITE = "exquisite",
    GENTLE = "gentle",
    SMOOTH = "smooth"
}
export interface AppSettings {
    sourceId: string;
    temperatureUnit: TemperatureUnit;
    theme: ThemeMode;
    /** 'system' follows the OS language; otherwise an explicit locale like 'zh-CN'. */
    language: string;
    /** 沉浸光感材质档位。 */
    materialLevel: MaterialTier;
    /** 旧版和风 API Key，升级设置时保留，仅本机持久化。 */
    qweatherApiKey: string;
    /** 账号专属和风 API Host，空值时继续保留旧版连接方式。 */
    qweatherApiHost: string;
    /** 用户提供的短期访问令牌，仅本机持久化，不同步。 */
    qweatherAccessToken: string;
    /** Local start of a six-hour delivery window. -1 disables the daily digest. */
    summaryHour: number;
    alertNotifications: boolean;
    reduceMotion: boolean;
    deviceSyncEnabled: boolean;
}
export const DEFAULT_SETTINGS: AppSettings = {
    sourceId: 'open-meteo',
    temperatureUnit: TemperatureUnit.CELSIUS,
    theme: ThemeMode.AUTO,
    language: 'system',
    materialLevel: MaterialTier.AUTO,
    qweatherApiKey: '',
    qweatherApiHost: '',
    qweatherAccessToken: '',
    summaryHour: -1,
    alertNotifications: false,
    reduceMotion: false,
    deviceSyncEnabled: false
};
/**
 * 数据源是否提供天气预警。
 * Open-Meteo 公开 API 无预警字段也无预警端点；和风天气有 /warning/now。
 * UI 据此区分「无预警」与「数据源不支持预警」，避免显示误导性的 0。
 */
export function sourceSupportsAlerts(sourceId: string): boolean {
    return sourceId === 'qweather';
}
