import { DateTimeUtil, UnitUtil } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { LocationInfo, WeatherData, HourlyPoint, DailyPoint, MinutelyPoint } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { weatherNumber } from "@bundle:com.Lumio.Cirrus/entry@data/ets/sources/WeatherNumbers";
interface OmEpochCurrent {
    time: number;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    surface_pressure: number;
    cloud_cover: number;
    visibility: number;
    weather_code: number;
    is_day: number;
    uv_index?: number;
    precipitation_probability?: number;
}
interface OmEpochHourly {
    time: number[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: number[];
    precipitation: number[];
    wind_speed_10m: number[];
    uv_index?: number[];
}
interface OmEpochDaily {
    time: number[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    sunrise: number[];
    sunset: number[];
    uv_index_max: number[];
}
interface OmEpochMinutely {
    time: number[];
    precipitation: number[];
}
interface OmEpochResponse {
    timezone: string;
    utc_offset_seconds?: number;
    current: OmEpochCurrent;
    hourly: OmEpochHourly;
    daily: OmEpochDaily;
    minutely_15?: OmEpochMinutely;
}
/** All provider instants are requested as Unix seconds, including across DST. */
export function normalizeOpenMeteo(loc: LocationInfo, raw: string, lang: string, fetchedAt: number = Date.now()): WeatherData {
    const om: OmEpochResponse = JSON.parse(raw) as OmEpochResponse;
    const c: OmEpochCurrent = om.current;
    if (!c || !Number.isFinite(c.time) || !Number.isFinite(c.temperature_2m) ||
        !om.hourly || !om.daily || !Array.isArray(om.hourly.time) || !Array.isArray(om.daily.time)) {
        throw new Error('Open-Meteo invalid forecast data');
    }
    const now: number = c.time * 1000;
    const timezone: string = om.timezone || loc.timezone || 'UTC';
    const today: string = DateTimeUtil.dateKey(now, timezone);
    // Open-Meteo daily epochs use the request-time UTC offset for day boundaries.
    // Reapply that returned offset to recover the provider's daily calendar key.
    const dailyOffsetMs: number = (om.utc_offset_seconds ?? 0) * 1000;
    const hourly: HourlyPoint[] = [];
    let uvIndex: number | undefined = Number.isFinite(c.uv_index) ? c.uv_index : undefined;
    let precipProb: number | undefined = Number.isFinite(c.precipitation_probability)
        ? c.precipitation_probability : undefined;
    for (let i = 0; i < om.hourly.time.length; i++) {
        const time: number = om.hourly.time[i] * 1000;
        if (!Number.isFinite(time)) {
            continue;
        }
        // The current hour supplies a valid instantaneous UV estimate and probability.
        if (time <= now && time + 3600000 > now) {
            const uv: number | undefined = om.hourly.uv_index?.[i];
            if (uv !== undefined && Number.isFinite(uv)) {
                uvIndex = uv;
            }
            const probability: number = om.hourly.precipitation_probability?.[i];
            if (precipProb === undefined && Number.isFinite(probability)) {
                precipProb = probability;
            }
        }
        if (time < now || time >= now + 48 * 3600000 || hourly.length >= 48 ||
            !Number.isFinite(om.hourly.temperature_2m[i])) {
            continue;
        }
        hourly.push({ time: time, temperature: om.hourly.temperature_2m[i],
            weatherCode: om.hourly.weather_code?.[i] ?? -1,
            precipProb: weatherNumber(om.hourly.precipitation_probability?.[i], 0, 100),
            precip: weatherNumber(om.hourly.precipitation?.[i], 0),
            windSpeed: weatherNumber(om.hourly.wind_speed_10m?.[i], 0) });
    }
    const daily: DailyPoint[] = [];
    for (let i = 0; i < om.daily.time.length && daily.length < 16; i++) {
        const time: number = om.daily.time[i] * 1000;
        if (!Number.isFinite(time)) {
            continue;
        }
        const date: string = DateTimeUtil.dateKey(time + dailyOffsetMs, 'UTC');
        if (date < today || !Number.isFinite(om.daily.temperature_2m_max[i]) ||
            !Number.isFinite(om.daily.temperature_2m_min[i])) {
            continue;
        }
        daily.push({ date: date, tempMax: om.daily.temperature_2m_max[i],
            tempMin: om.daily.temperature_2m_min[i], weatherCodeDay: om.daily.weather_code?.[i] ?? -1,
            weatherCodeNight: om.daily.weather_code?.[i] ?? -1,
            precipProb: weatherNumber(om.daily.precipitation_probability_max?.[i], 0, 100),
            sunrise: Number.isFinite(om.daily.sunrise?.[i]) ? om.daily.sunrise[i] * 1000 : 0,
            sunset: Number.isFinite(om.daily.sunset?.[i]) ? om.daily.sunset[i] * 1000 : 0,
            uvIndexMax: weatherNumber(om.daily.uv_index_max?.[i], 0) });
    }
    const minutely: MinutelyPoint[] = [];
    const minutes: OmEpochMinutely | undefined = om.minutely_15;
    if (minutes) {
        for (let i = 0; i < minutes.time.length && minutely.length < 8; i++) {
            const time: number = minutes.time[i] * 1000;
            const precip: number = minutes.precipitation[i];
            if (time >= now && time < now + 2 * 3600000 && Number.isFinite(precip) && precip >= 0) {
                minutely.push({ time: time, precip: precip, intervalMinutes: 15 });
            }
        }
    }
    const location: LocationInfo = { id: loc.id, name: loc.name, latitude: loc.latitude,
        longitude: loc.longitude, timezone: timezone, admin1: loc.admin1, admin2: loc.admin2,
        country: loc.country, population: loc.population, featureCode: loc.featureCode };
    return { schemaVersion: 2, language: lang, observedAt: now, cacheState: 'network',
        alertsStatus: 'unsupported', location: location,
        current: { temperature: c.temperature_2m, apparent: weatherNumber(c.apparent_temperature),
            humidity: weatherNumber(c.relative_humidity_2m, 0, 100), windSpeed: weatherNumber(c.wind_speed_10m, 0),
            windDir: weatherNumber(c.wind_direction_10m, 0, 360), pressure: weatherNumber(c.surface_pressure, 0),
            cloud: weatherNumber(c.cloud_cover, 0, 100),
            visibility: weatherNumber(c.visibility, 0) === undefined ? undefined : UnitUtil.visibilityMetersToKm(c.visibility),
            uvIndex: weatherNumber(uvIndex, 0),
            weatherCode: c.weather_code ?? -1, isDay: c.is_day === 1,
            precipProb: weatherNumber(precipProb, 0, 100) },
        hourly: hourly, daily: daily, minutely: minutely, source: 'open-meteo', fetchedAt: fetchedAt };
}
