import http from "@ohos:net.http";
import { Log, DateTimeUtil } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import type { LocationInfo, WeatherData, HourlyPoint, DailyPoint, MinutelyPoint, AirQuality, WeatherAlert } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import type { WeatherSource } from './WeatherSource';
import { qweatherIconToWmo } from "@bundle:com.Lumio.Cirrus/watch@data/ets/sources/QWeatherCodes";
import { QWeatherConfig } from "@bundle:com.Lumio.Cirrus/watch@data/ets/sources/QWeatherConfig";
import { QWeatherV1Adapter } from "@bundle:com.Lumio.Cirrus/watch@data/ets/sources/QWeatherV1Adapter";
import { weatherNumber } from "@bundle:com.Lumio.Cirrus/watch@data/ets/sources/WeatherNumbers";
const QW_API_ROOT: string = 'https://devapi.qweather.com/v7';
const QW_GEO_ROOT: string = 'https://geoapi.qweather.com/v2';
interface QwNow {
    obsTime: string;
    temp: string;
    feelsLike: string;
    humidity: string;
    windSpeed: string;
    wind360: string;
    pressure: string;
    vis: string;
    cloud: string;
    uvIndex?: string;
    icon: string;
}
interface QwResponseStatus {
    code?: string;
}
interface QwNowResponse {
    code?: string;
    now: QwNow;
}
interface QwHourlyPoint {
    fxTime: string;
    temp: string;
    icon: string;
    pop: string;
    precip: string;
    windSpeed: string;
    windDir: string;
}
interface QwHourlyResponse {
    hourly: QwHourlyPoint[];
}
interface QwDailyPoint {
    fxDate: string;
    tempMax: string;
    tempMin: string;
    iconDay: string;
    iconNight?: string;
    pop: string;
    uvIndex: string;
    sunrise: string;
    sunset: string;
}
interface QwDailyResponse {
    daily: QwDailyPoint[];
}
interface QwGeoPoint {
    id: string;
    name: string;
    lat: string;
    lon: string;
    tz: string;
    adm1?: string;
    adm2?: string;
    country?: string;
}
interface QwGeoResponse {
    location?: QwGeoPoint[];
}
interface QwMinutelyPoint {
    fxTime: string;
    precip: string;
}
interface QwMinutelyResponse {
    summary: string;
    minutely: QwMinutelyPoint[];
}
/**
 * 和风天气源（可选）。
 * 个人开发者场景：API Key 由**用户在设置页自行填入**并仅存本机；
 * 未配置 Key 时 `isAvailable()` 为 false，不出现在可选数据源列表。
 */
export class QWeatherSource implements WeatherSource {
    readonly id: string = 'qweather';
    readonly displayName: string = '和风天气 QWeather';
    readonly needApiKey: boolean = true;
    readonly enabledByDefault: boolean = false;
    isAvailable(): boolean {
        return QWeatherConfig.usesModernApi() || QWeatherConfig.hasApiKey();
    }
    static async verifyModern(host: string, token: string): Promise<boolean> {
        return QWeatherV1Adapter.verify(host, token);
    }
    static isValidModernHost(host: string): boolean {
        return QWeatherConfig.isValidModernHost(host);
    }
    /** 校验 API Key（调用一次轻量接口），供设置页「保存」时即时反馈。 */
    static async verify(apiKey: string): Promise<boolean> {
        const key: string = apiKey.trim();
        if (key.length === 0) {
            return false;
        }
        const req: http.HttpRequest = http.createHttp();
        try {
            const resp: http.HttpResponse = await req.request(`${QW_API_ROOT}/weather/now?location=101010100`, {
                method: http.RequestMethod.GET,
                connectTimeout: 5000,
                readTimeout: 10000,
                header: { 'X-QW-Api-Key': key, 'Content-Type': 'application/json' }
            });
            const payload: QwNowResponse = JSON.parse(resp.result as string) as QwNowResponse;
            return resp.responseCode === 200 && payload.code === '200' && payload.now !== undefined &&
                weatherNumber(payload.now.temp) !== undefined;
        }
        catch (e) {
            Log.w('QWeather legacy verification failed');
            return false;
        }
        finally {
            req.destroy();
        }
    }
    async getCurrentAndForecast(loc: LocationInfo, lang: string): Promise<WeatherData> {
        if (QWeatherConfig.usesModernApi()) {
            const adapter: QWeatherV1Adapter = new QWeatherV1Adapter();
            return adapter.getWeather(loc, lang);
        }
        if (!QWeatherConfig.hasApiKey()) {
            throw new Error('QWeather API key not configured');
        }
        const ll: string = `${loc.longitude},${loc.latitude}`;
        const locale: string = encodeURIComponent(lang.split('-')[0]);
        const responses: string[] = await Promise.all<string>([
            this.request(`${QW_API_ROOT}/weather/now?location=${ll}&lang=${locale}`),
            this.request(`${QW_API_ROOT}/weather/24h?location=${ll}&lang=${locale}`),
            this.request(`${QW_API_ROOT}/weather/7d?location=${ll}&lang=${locale}`)
        ]);
        const now: string = responses[0];
        const hourlyRaw: string = responses[1];
        const dailyRaw: string = responses[2];
        const data: WeatherData = this.toNormalized(loc, now, hourlyRaw, dailyRaw);
        data.language = lang;
        data.airQuality = await this.fetchAir();
        const warnings: WeatherAlert[] | undefined = await this.fetchWarnings();
        data.alerts = warnings;
        data.alertsStatus = warnings === undefined ? 'failed' : 'ready';
        await this.fillMinutely(ll, data);
        return data;
    }
    async searchLocation(query: string, lang: string): Promise<LocationInfo[]> {
        if (QWeatherConfig.usesModernApi()) {
            const adapter: QWeatherV1Adapter = new QWeatherV1Adapter();
            return adapter.searchLocation(query, lang);
        }
        const raw: string = await this.request(`${QW_GEO_ROOT}/city/lookup?location=${encodeURIComponent(query)}`);
        const obj: QwGeoResponse = JSON.parse(raw) as QwGeoResponse;
        const list: QwGeoPoint[] = obj.location ?? [];
        return list.map((r: QwGeoPoint): LocationInfo => {
            return {
                id: `qw_${r.id}`,
                name: r.name,
                latitude: Number.parseFloat(r.lat),
                longitude: Number.parseFloat(r.lon),
                timezone: r.tz,
                admin1: r.adm1 ?? '',
                admin2: r.adm2 ?? '',
                country: r.country ?? ''
            };
        });
    }
    private async fillMinutely(ll: string, data: WeatherData): Promise<void> {
        try {
            const raw: string = await this.request(`${QW_API_ROOT}/minutely/5m?location=${ll}`);
            const r: QwMinutelyResponse = JSON.parse(raw) as QwMinutelyResponse;
            data.minutelySummary = r.summary;
            data.minutely = (r.minutely ?? []).map((p: QwMinutelyPoint): MinutelyPoint => {
                return { time: new Date(p.fxTime).getTime(), precip: Number.parseFloat(p.precip), intervalMinutes: 5 };
            }).filter((p: MinutelyPoint): boolean => p.time >= (data.observedAt ?? data.fetchedAt) &&
                p.time < (data.observedAt ?? data.fetchedAt) + 2 * 3600000 && Number.isFinite(p.precip) && p.precip >= 0);
        }
        catch (e) {
            Log.w(`QWeather minutely failed: ${e}`);
        }
    }
    private async fetchAir(): Promise<AirQuality | undefined> {
        // The legacy API-Key air endpoint was retired. The current endpoint requires
        // the account-host/JWT API, so keep this optional field absent in legacy mode.
        Log.w('QWeather legacy air quality is unavailable. Configure account-host access to enable it.');
        return undefined;
    }
    private async fetchWarnings(): Promise<WeatherAlert[] | undefined> {
        // The legacy warning endpoint was retired. Leave alerts undefined so callers
        // preserve alertsStatus='failed' instead of presenting an empty success.
        Log.w('QWeather legacy warnings are unavailable. Configure account-host access to enable them.');
        return undefined;
    }
    private async request(url: string): Promise<string> {
        const req: http.HttpRequest = http.createHttp();
        try {
            const resp: http.HttpResponse = await req.request(url, {
                method: http.RequestMethod.GET,
                connectTimeout: 5000,
                readTimeout: 10000,
                header: { 'X-QW-Api-Key': QWeatherConfig.getApiKey(), 'Content-Type': 'application/json' }
            });
            if (resp.responseCode !== 200) {
                throw new Error(`QWeather HTTP ${resp.responseCode}`);
            }
            const status: QwResponseStatus = JSON.parse(resp.result as string) as QwResponseStatus;
            if (status.code !== '200') {
                throw new Error('qweather_business_error');
            }
            return resp.result as string;
        }
        catch (e) {
            const msg: string = 'qweather_request_failed';
            Log.e(msg);
            throw new Error(msg);
        }
        finally {
            req.destroy();
        }
    }
    private toNormalized(loc: LocationInfo, nowRaw: string, hourlyRaw: string, dailyRaw: string): WeatherData {
        const nowResp: QwNowResponse = JSON.parse(nowRaw) as QwNowResponse;
        const hResp: QwHourlyResponse = JSON.parse(hourlyRaw) as QwHourlyResponse;
        const dResp: QwDailyResponse = JSON.parse(dailyRaw) as QwDailyResponse;
        const c: QwNow = nowResp.now;
        const observed: number = c?.obsTime ? new Date(c.obsTime).getTime() : NaN;
        if (!c || !Number.isFinite(observed) || weatherNumber(c.temp) === undefined ||
            !Array.isArray(hResp.hourly) || !Array.isArray(dResp.daily)) {
            throw new Error('qweather_invalid_forecast');
        }
        const today: string = DateTimeUtil.dateKey(observed, loc.timezone);
        const hourly: HourlyPoint[] = hResp.hourly.map((p: QwHourlyPoint): HourlyPoint => {
            return {
                time: new Date(p.fxTime).getTime(),
                temperature: weatherNumber(p.temp) ?? NaN,
                weatherCode: qweatherIconToWmo(p.icon),
                precipProb: weatherNumber(p.pop, 0, 100),
                precip: weatherNumber(p.precip, 0),
                windSpeed: weatherNumber(p.windSpeed, 0)
            };
        }).filter((p: HourlyPoint): boolean => p.time >= observed && p.time < observed + 48 * 3600000 &&
            Number.isFinite(p.temperature));
        const daily: DailyPoint[] = dResp.daily.map((p: QwDailyPoint): DailyPoint => {
            return {
                date: p.fxDate,
                tempMax: weatherNumber(p.tempMax) ?? NaN,
                tempMin: weatherNumber(p.tempMin) ?? NaN,
                weatherCodeDay: qweatherIconToWmo(p.iconDay),
                weatherCodeNight: qweatherIconToWmo(p.iconNight ?? p.iconDay),
                precipProb: weatherNumber(p.pop, 0, 100),
                sunrise: DateTimeUtil.parseLocalTime(p.fxDate, p.sunrise, loc.timezone),
                sunset: DateTimeUtil.parseLocalTime(p.fxDate, p.sunset, loc.timezone),
                uvIndexMax: weatherNumber(p.uvIndex, 0)
            };
        }).filter((p: DailyPoint): boolean => p.date >= today && Number.isFinite(p.tempMin) && Number.isFinite(p.tempMax));
        const todayData: DailyPoint | undefined = daily.find((p: DailyPoint): boolean => p.date === today);
        const hour: number = Number(DateTimeUtil.formatHour(observed, loc.timezone, 'en').substring(0, 2));
        const day: boolean = todayData && todayData.sunrise > 0 && todayData.sunset > 0
            ? observed >= todayData.sunrise && observed < todayData.sunset : hour >= 6 && hour < 18;
        return {
            schemaVersion: 2,
            observedAt: observed,
            location: loc,
            current: {
                temperature: Number(c.temp),
                apparent: weatherNumber(c.feelsLike),
                humidity: weatherNumber(c.humidity, 0, 100),
                windSpeed: weatherNumber(c.windSpeed, 0),
                windDir: weatherNumber(c.wind360, 0, 360),
                pressure: weatherNumber(c.pressure, 0),
                cloud: weatherNumber(c.cloud, 0, 100),
                visibility: weatherNumber(c.vis, 0),
                uvIndex: weatherNumber(c.uvIndex, 0),
                weatherCode: qweatherIconToWmo(c.icon),
                isDay: day,
            },
            hourly: hourly,
            daily: daily,
            source: this.id,
            fetchedAt: Date.now(),
            alertsStatus: 'failed'
        };
    }
}
