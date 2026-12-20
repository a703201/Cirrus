/**
 * Normalized weather data model (UI-consumed).
 * Mirrors 接口文档 §2. Every weather source maps its raw response into these types.
 */
export interface LocationInfo {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    timezone: string;
    /** 一级行政区（省/直辖市），用于消歧（可选）。 */
    admin1?: string;
    /** 二级行政区（市/区），用于消歧（可选）。 */
    admin2?: string;
    /** 国家/地区（可选）。 */
    country?: string;
    /** 人口（用于搜索排序，可选）。 */
    population?: number;
    /** 地点类型编码（如 PPLA2/PPLC，用于搜索排序，可选）。 */
    featureCode?: string;
}
/**
 * 位置主标题：城市 + 区县，如「北京市房山区」。
 * 关键修正：当城市名与地名互为包含关系（上海 / 上海市）时**不得再拼接**，
 * 否则会出现「上海市上海」这类重复标题。
 */
export function locationTitle(loc: LocationInfo): string {
    const city: string = (loc.admin2 ?? '').length > 0 ? (loc.admin2 ?? '') : (loc.admin1 ?? '');
    const name: string = loc.name;
    if (city.length === 0 || city === name) {
        return name;
    }
    if (city.startsWith(name) || name.startsWith(city)) {
        return name.length >= city.length ? name : city;
    }
    return `${city}${name}`;
}
/** 位置副标题：省 / 国家（与主标题中的城市去重）。 */
export function locationSubtitle(loc: LocationInfo): string {
    const parts: string[] = [];
    const a1: string = loc.admin1 ?? '';
    const a2: string = loc.admin2 ?? '';
    const c: string = loc.country ?? '';
    if (a1.length > 0 && a1 !== a2) {
        parts.push(a1);
    }
    if (c.length > 0) {
        parts.push(c);
    }
    return parts.join(' · ');
}
export interface CurrentWeather {
    temperature: number;
    apparent?: number;
    humidity?: number;
    windSpeed?: number;
    windDir?: number;
    pressure?: number;
    cloud?: number;
    visibility?: number;
    uvIndex?: number;
    weatherCode: number;
    isDay: boolean;
    precipProb?: number;
}
export interface HourlyPoint {
    time: number;
    temperature: number;
    weatherCode: number;
    precipProb?: number;
    precip?: number;
    windSpeed?: number;
}
export interface DailyPoint {
    date: string;
    tempMax: number;
    tempMin: number;
    weatherCodeDay: number;
    weatherCodeNight: number;
    precipProb?: number;
    sunrise: number;
    sunset: number;
    uvIndexMax?: number;
}
/** 分钟级降水点（P2-5）：未来 2 小时的短时降水强度（mm）。 */
export interface MinutelyPoint {
    time: number;
    /** Amount accumulated over this interval, in mm. */
    precip: number;
    intervalMinutes?: number;
}
export interface AirQuality {
    aqi: number;
    pm25?: number;
    pm10?: number;
    category?: string;
    observedAt?: number;
    /** Provider-specific index code, such as `us-epa`. */
    standard?: string;
}
export interface WeatherAlert {
    id?: string;
    level: string;
    title: string;
    description: string;
    onset: number;
    expires: number;
}
export interface WeatherData {
    schemaVersion?: number;
    language?: string;
    observedAt?: number;
    cacheState?: 'network' | 'fresh' | 'stale';
    alertsStatus?: 'ready' | 'failed' | 'unsupported';
    location: LocationInfo;
    current: CurrentWeather;
    hourly: HourlyPoint[];
    daily: DailyPoint[];
    airQuality?: AirQuality;
    alerts?: WeatherAlert[];
    /** 分钟级降水（源支持时提供）。 */
    minutely?: MinutelyPoint[];
    /** 源提供的分钟级降水自然语言摘要（如和风 minutely.summary）。 */
    minutelySummary?: string;
    source: string;
    fetchedAt: number;
    attributions?: string[];
}
