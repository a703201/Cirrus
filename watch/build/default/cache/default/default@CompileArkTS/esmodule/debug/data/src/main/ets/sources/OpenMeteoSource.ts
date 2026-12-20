import http from "@ohos:net.http";
import { Log } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import type { LocationInfo, WeatherData, AirQuality } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import type { WeatherSource } from './WeatherSource';
import { normalizeOpenMeteo } from "@bundle:com.Lumio.Cirrus/watch@data/ets/sources/OpenMeteoNormalizer";
const BASE_URL: string = 'https://api.open-meteo.com/v1/forecast';
const GEO_URL: string = 'https://geocoding-api.open-meteo.com/v1/search';
const AIR_URL: string = 'https://air-quality-api.open-meteo.com/v1/air-quality';
interface OmGeoResult {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    timezone: string;
    admin1?: string;
    admin2?: string;
    country?: string;
    population?: number;
    feature_code?: string;
}
interface OmGeoResponse {
    results?: OmGeoResult[];
}
interface OmAirCurrent {
    us_aqi: number;
    pm2_5: number;
    pm10: number;
}
interface OmAirResponse {
    current: OmAirCurrent;
}
export class OpenMeteoSource implements WeatherSource {
    readonly id: string = 'open-meteo';
    readonly displayName: string = 'Open-Meteo';
    readonly needApiKey: boolean = false;
    readonly enabledByDefault: boolean = true;
    isAvailable(): boolean {
        return true;
    }
    async getCurrentAndForecast(loc: LocationInfo, lang: string): Promise<WeatherData> {
        // 坐标防御：NaN / 非有限值会让 Open-Meteo 直接返回 HTTP 400（已实测），先拦在本地。
        if (!Number.isFinite(loc.latitude) || !Number.isFinite(loc.longitude)) {
            throw new Error(`invalid coordinates: ${loc.latitude},${loc.longitude}`);
        }
        const url: string = this.buildForecastUrl(loc);
        const raw: string = await this.request(url);
        const data: WeatherData = this.toNormalized(loc, raw, lang);
        // P2-1: 空气质量（best-effort，失败不影响主流程）。
        data.airQuality = await this.fetchAirQuality(loc);
        return data;
    }
    async searchLocation(query: string, lang: string): Promise<LocationInfo[]> {
        const url: string = `${GEO_URL}?name=${encodeURIComponent(query)}&count=20&language=${this.langToGeo(lang)}&format=json`;
        const raw: string = await this.request(url);
        return this.parseGeo(raw);
    }
    private async fetchAirQuality(loc: LocationInfo): Promise<AirQuality | undefined> {
        try {
            const url: string = `${AIR_URL}?latitude=${loc.latitude}&longitude=${loc.longitude}&current=us_aqi,pm2_5,pm10`;
            const raw: string = await this.request(url);
            const r: OmAirResponse = JSON.parse(raw) as OmAirResponse;
            if (!r.current || !Number.isFinite(r.current.us_aqi) || r.current.us_aqi < 0) {
                return undefined;
            }
            return { aqi: r.current.us_aqi, pm25: Number.isFinite(r.current.pm2_5) ? r.current.pm2_5 : undefined,
                pm10: Number.isFinite(r.current.pm10) ? r.current.pm10 : undefined, standard: 'us-epa' };
        }
        catch (e) {
            Log.w(`air quality fetch failed: ${e}`);
            return undefined;
        }
    }
    private buildForecastUrl(loc: LocationInfo): string {
        const params: string = [
            `latitude=${loc.latitude}`,
            `longitude=${loc.longitude}`,
            'current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,' +
                'wind_speed_10m,wind_direction_10m,surface_pressure,cloud_cover,visibility,is_day,uv_index,' +
                'precipitation_probability',
            'hourly=temperature_2m,weather_code,precipitation_probability,precipitation,wind_speed_10m,uv_index',
            // 注意：daily 没有 precipitation_probability 变量（传了 Open-Meteo 直接 HTTP 400），
            // 日降水概率须用 precipitation_probability_max（单位 %）。hourly/current 的同名变量合法。
            'daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max',
            'minutely_15=precipitation',
            'timezone=auto',
            'timeformat=unixtime',
            'forecast_days=16',
            'past_days=0',
            'wind_speed_unit=kmh'
        ].join('&');
        return `${BASE_URL}?${params}`;
    }
    private async request(url: string): Promise<string> {
        const req: http.HttpRequest = http.createHttp();
        try {
            const resp: http.HttpResponse = await req.request(url, {
                method: http.RequestMethod.GET,
                connectTimeout: 10000,
                readTimeout: 10000,
                header: { 'Content-Type': 'application/json' }
            });
            if (resp.responseCode !== 200) {
                throw new Error(`Open-Meteo HTTP ${resp.responseCode}`);
            }
            return resp.result as string;
        }
        catch (e) {
            const msg: string = `Open-Meteo request failed: ${e}`;
            Log.e(msg);
            throw new Error(msg);
        }
        finally {
            req.destroy();
        }
    }
    private toNormalized(loc: LocationInfo, raw: string, lang: string): WeatherData {
        return normalizeOpenMeteo(loc, raw, lang);
    }
    private parseGeo(raw: string): LocationInfo[] {
        const obj: OmGeoResponse = JSON.parse(raw) as OmGeoResponse;
        const results: OmGeoResult[] = obj.results ?? [];
        return results.map((r: OmGeoResult): LocationInfo => {
            return {
                id: `om_${r.id}`,
                name: r.name,
                latitude: r.latitude,
                longitude: r.longitude,
                timezone: r.timezone,
                admin1: r.admin1 ?? '',
                admin2: r.admin2 ?? '',
                country: r.country ?? '',
                population: r.population ?? 0,
                featureCode: r.feature_code ?? ''
            };
        });
    }
    private langToGeo(lang: string): string {
        if (lang.startsWith('zh')) {
            return 'zh';
        }
        return lang.split('-')[0];
    }
}
