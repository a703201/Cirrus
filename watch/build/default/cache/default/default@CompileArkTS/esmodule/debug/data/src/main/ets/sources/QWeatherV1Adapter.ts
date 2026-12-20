import http from "@ohos:net.http";
import { DateTimeUtil, Log } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import type { LocationInfo, WeatherData, HourlyPoint, DailyPoint, WeatherAlert, MinutelyPoint } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import { QWeatherConfig } from "@bundle:com.Lumio.Cirrus/watch@data/ets/sources/QWeatherConfig";
import { qweatherIconToWmo } from "@bundle:com.Lumio.Cirrus/watch@data/ets/sources/QWeatherCodes";
import { weatherNumber } from "@bundle:com.Lumio.Cirrus/watch@data/ets/sources/WeatherNumbers";
interface QwV1Measure {
    value: number;
    unit?: string;
}
interface QwV1Condition {
    code: string;
    text?: string;
}
interface QwV1WindDirection {
    degree: number;
}
interface QwV1Wind {
    direction?: QwV1WindDirection;
    speed?: QwV1Measure;
}
interface QwV1Precipitation {
    amount?: QwV1Measure;
    probability?: number;
}
interface QwV1CurrentResponse {
    validTime: string;
    condition: QwV1Condition;
    temperature: QwV1Measure;
    feelsLike: QwV1Measure;
    humidity: number;
    wind?: QwV1Wind;
    precipitation?: QwV1Precipitation;
    pressure: QwV1Measure;
    visibility: QwV1Measure;
    cloudCover: number;
    uvIndex?: number;
    metadata?: QwV1Metadata;
}
interface QwV1Metadata {
    attributions?: string[];
    zeroResult?: boolean;
}
interface QwV1HourlyPoint {
    forecastTime: string;
    condition: QwV1Condition;
    temperature: QwV1Measure;
    precipitation?: QwV1Precipitation;
    wind?: QwV1Wind;
}
interface QwV1HourlyResponse {
    hours: QwV1HourlyPoint[];
}
interface QwV1DailyPeriod {
    forecastStartTime?: string;
    forecastEndTime?: string;
    condition: QwV1Condition;
    precipitation?: QwV1Precipitation;
}
interface QwV1Astro {
    sunrise?: string;
    sunset?: string;
}
interface QwV1DailyPoint {
    forecastStartTime: string;
    temperatureMax: QwV1Measure;
    temperatureMin: QwV1Measure;
    uvIndexMax?: number;
    astro?: QwV1Astro;
    daytime?: QwV1DailyPeriod;
    nighttime?: QwV1DailyPeriod;
    precipitation?: QwV1Precipitation;
}
interface QwV1DailyResponse {
    days: QwV1DailyPoint[];
}
interface QwV1GeoPoint {
    id: string;
    name: string;
    lat: string;
    lon: string;
    tz?: string;
    adm1?: string;
    adm2?: string;
    country?: string;
}
interface QwV1GeoResponse {
    location?: QwV1GeoPoint[];
}
interface QwV1AirIndex {
    code: string;
    aqi: number;
    category?: string;
}
interface QwV1PollutantConcentration {
    value: number;
}
interface QwV1Pollutant {
    code: string;
    concentration: QwV1PollutantConcentration;
}
interface QwV1AirResponse {
    indexes?: QwV1AirIndex[];
    pollutants?: QwV1Pollutant[];
}
interface QwV1AlertItem {
    id?: string;
    headline?: string;
    title?: string;
    description?: string;
    text?: string;
    severity?: string;
    level?: string;
    color?: QwV1AlertColor;
    severityColor?: string;
    onsetTime?: string;
    expireTime?: string;
    startTime?: string;
    endTime?: string;
    pubTime?: string;
    issuedTime?: string;
    urgency?: string;
    messageType?: QwV1AlertMessageType;
}
interface QwV1AlertColor {
    code?: string;
}
interface QwV1AlertMessageType {
    code?: string;
    supersedes?: string[];
}
interface QwV1AlertResponse {
    alerts?: QwV1AlertItem[];
    metadata?: QwV1Metadata;
}
interface QwV1MinutelyPoint {
    fxTime: string;
    precip: string;
}
interface QwV1MinutelyResponse {
    summary?: string;
    minutely?: QwV1MinutelyPoint[];
}
/** Versioned account-host adapter. Legacy API Key storage and adapter remain intact. */
export class QWeatherV1Adapter {
    private static readonly BASE_COORDINATE: string = '39.92/116.41';
    private host: string = QWeatherConfig.getApiHost();
    private token: string = QWeatherConfig.getAccessToken();
    static async verify(host: string, token: string): Promise<boolean> {
        const cleanHost: string = host.trim().toLowerCase();
        const cleanToken: string = token.trim().startsWith('Bearer ')
            ? token.trim().substring(7).trim() : token.trim();
        if (!QWeatherConfig.isValidApiHost(cleanHost) || cleanToken.length === 0) {
            return false;
        }
        const request: http.HttpRequest = http.createHttp();
        try {
            const response: http.HttpResponse = await request.request(`https://${cleanHost}/weather/v1/current/${QWeatherV1Adapter.BASE_COORDINATE}`, {
                method: http.RequestMethod.GET,
                connectTimeout: 5000,
                readTimeout: 10000,
                header: { 'Authorization': `Bearer ${cleanToken}`, 'Accept': 'application/json' }
            });
            if (response.responseCode !== 200) {
                return false;
            }
            const payload: QwV1CurrentResponse = JSON.parse(response.result as string) as QwV1CurrentResponse;
            return payload.condition !== undefined && payload.temperature !== undefined;
        }
        catch (error) {
            Log.w('QWeather account verification failed');
            return false;
        }
        finally {
            request.destroy();
        }
    }
    async getWeather(loc: LocationInfo, lang: string): Promise<WeatherData> {
        const coordinates: string = `${loc.latitude.toFixed(2)}/${loc.longitude.toFixed(2)}`;
        const language: string = encodeURIComponent(lang.split('-')[0]);
        if (QWeatherConfig.tokenStatus(this.token) !== 'ready') {
            throw new Error('qweather_token_expired_or_invalid');
        }
        const responses: string[] = await Promise.all<string>([
            this.request(`/weather/v1/current/${coordinates}?localTime=true&lang=${language}`),
            this.request(`/weather/v1/hourly/${coordinates}?hours=48&localTime=true&lang=${language}`),
            this.request(`/weather/v1/daily/${coordinates}?days=10&localTime=true&lang=${language}`)
        ]);
        const currentText: string = responses[0];
        const hourlyText: string = responses[1];
        const dailyText: string = responses[2];
        const current: QwV1CurrentResponse = JSON.parse(currentText) as QwV1CurrentResponse;
        const hourlyResponse: QwV1HourlyResponse = JSON.parse(hourlyText) as QwV1HourlyResponse;
        const dailyResponse: QwV1DailyResponse = JSON.parse(dailyText) as QwV1DailyResponse;
        this.validateForecast(current, hourlyResponse, dailyResponse);
        const now: number = new Date(current.validTime).getTime();
        if (!Number.isFinite(now) || now <= 0) {
            throw new Error('QWeather current observation time is invalid');
        }
        const timezone: string = loc.timezone.length > 0 ? loc.timezone : 'UTC';
        const daily: DailyPoint[] = this.normalizeDaily(dailyResponse.days, timezone, now);
        const today: string = DateTimeUtil.dateKey(now, timezone);
        const todayForecast: QwV1DailyPoint | undefined = dailyResponse.days.find((point: QwV1DailyPoint): boolean => this.dayKey(point, timezone) === today);
        const currentWind: QwV1Wind = current.wind ?? {};
        const currentSpeed: number | undefined = this.windKmh(currentWind.speed);
        const currentDay: boolean = this.isDay(now, todayForecast, timezone);
        const hourly: HourlyPoint[] = this.normalizeHourly(hourlyResponse.hours, now);
        const normalizedLocation: LocationInfo = this.copyLocation(loc, timezone);
        const result: WeatherData = {
            schemaVersion: 2,
            language: lang,
            observedAt: now,
            cacheState: 'network',
            alertsStatus: 'failed',
            location: normalizedLocation,
            current: {
                temperature: this.temperatureC(current.temperature) ?? NaN,
                apparent: this.temperatureC(current.feelsLike),
                humidity: this.optionalPercent(current.humidity),
                windSpeed: currentSpeed,
                windDir: weatherNumber(currentWind.direction?.degree, 0, 360),
                pressure: this.pressureHpa(current.pressure),
                cloud: this.optionalPercent(current.cloudCover),
                visibility: this.visibilityKm(current.visibility),
                uvIndex: this.optionalNonNegative(current.uvIndex),
                weatherCode: qweatherIconToWmo(current.condition.code),
                isDay: currentDay,
                precipProb: this.optionalPercent(current.precipitation?.probability)
            },
            hourly: hourly,
            daily: daily,
            source: 'qweather',
            fetchedAt: Date.now(),
            attributions: current.metadata?.attributions ?? []
        };
        await Promise.all<void>([this.attachAirQuality(coordinates, language, result),
            this.attachWarnings(coordinates, language, result), this.attachMinutely(loc, result)]);
        return result;
    }
    async searchLocation(query: string, lang: string): Promise<LocationInfo[]> {
        const locale: string = encodeURIComponent(lang.split('-')[0]);
        const path: string = `/geo/v2/city/lookup?location=${encodeURIComponent(query)}&lang=${locale}`;
        const response: QwV1GeoResponse = JSON.parse(await this.request(path)) as QwV1GeoResponse;
        const points: QwV1GeoPoint[] = response.location ?? [];
        return points.map((point: QwV1GeoPoint): LocationInfo => {
            const latitude: number = Number.parseFloat(point.lat);
            const longitude: number = Number.parseFloat(point.lon);
            return {
                id: `qw_${point.id}`,
                name: point.name,
                latitude: latitude,
                longitude: longitude,
                timezone: point.tz ?? 'UTC',
                admin1: point.adm1 ?? '',
                admin2: point.adm2 ?? '',
                country: point.country ?? ''
            };
        }).filter((point: LocationInfo): boolean => Number.isFinite(point.latitude) &&
            Number.isFinite(point.longitude));
    }
    private async request(path: string): Promise<string> {
        const request: http.HttpRequest = http.createHttp();
        try {
            const response: http.HttpResponse = await request.request(`https://${this.host}${path}`, {
                method: http.RequestMethod.GET,
                connectTimeout: 5000,
                readTimeout: 10000,
                header: { 'Authorization': `Bearer ${this.token}`, 'Accept': 'application/json' }
            });
            if (response.responseCode !== 200) {
                throw new Error(`QWeather HTTP ${response.responseCode}`);
            }
            return response.result as string;
        }
        catch (error) {
            // Preserve a bounded classification without request headers or URLs.
            const message: string = String(error);
            if (message.includes('401') || message.includes('403')) {
                throw new Error('qweather_auth_failed');
            }
            if (message.includes('429')) {
                throw new Error('qweather_rate_limited');
            }
            throw new Error('qweather_request_failed');
        }
        finally {
            request.destroy();
        }
    }
    private validateForecast(current: QwV1CurrentResponse, hourly: QwV1HourlyResponse, daily: QwV1DailyResponse): void {
        const validCurrent: boolean = current !== undefined && current.condition !== undefined &&
            this.temperatureC(current.temperature) !== undefined;
        if (!validCurrent || hourly === undefined || !Array.isArray(hourly.hours) ||
            daily === undefined || !Array.isArray(daily.days)) {
            throw new Error('QWeather returned an incomplete forecast response');
        }
    }
    private normalizeHourly(points: QwV1HourlyPoint[], now: number): HourlyPoint[] {
        const result: HourlyPoint[] = [];
        for (const point of points) {
            const time: number = new Date(point.forecastTime).getTime();
            if (!Number.isFinite(time) || time < now || time >= now + 48 * 3600000 ||
                this.temperatureC(point.temperature) === undefined || !point.condition) {
                continue;
            }
            const windSpeed: number | undefined = this.windKmh(point.wind?.speed);
            const probability: number | undefined = this.optionalPercent(point.precipitation?.probability);
            const precipitation: number | undefined = this.optionalNonNegative(point.precipitation?.amount?.value);
            result.push({
                time: time,
                temperature: this.temperatureC(point.temperature) ?? NaN,
                weatherCode: qweatherIconToWmo(point.condition.code),
                precipProb: probability,
                precip: precipitation,
                windSpeed: windSpeed
            });
        }
        return result;
    }
    private normalizeDaily(points: QwV1DailyPoint[], timezone: string, now: number): DailyPoint[] {
        const today: string = DateTimeUtil.dateKey(now, timezone);
        const result: DailyPoint[] = [];
        for (const point of points) {
            const date: string = this.dayKey(point, timezone);
            if (date.length === 0 || date < today || point.daytime === undefined || point.nighttime === undefined ||
                point.temperatureMax === undefined || point.temperatureMin === undefined ||
                this.temperatureC(point.temperatureMax) === undefined || this.temperatureC(point.temperatureMin) === undefined) {
                continue;
            }
            const dayCode: string = point.daytime.condition?.code ?? '';
            const nightCode: string = point.nighttime.condition?.code ?? '';
            if (dayCode.length === 0 || nightCode.length === 0) {
                continue;
            }
            const sunrise: number = this.parseOptionalInstant(point.astro?.sunrise);
            const sunset: number = this.parseOptionalInstant(point.astro?.sunset);
            result.push({
                date: date,
                tempMax: this.temperatureC(point.temperatureMax) ?? NaN,
                tempMin: this.temperatureC(point.temperatureMin) ?? NaN,
                weatherCodeDay: qweatherIconToWmo(dayCode),
                weatherCodeNight: qweatherIconToWmo(nightCode),
                precipProb: this.dailyProbability(point),
                sunrise: sunrise,
                sunset: sunset,
                uvIndexMax: this.optionalNonNegative(point.uvIndexMax)
            });
        }
        return result;
    }
    private dayKey(point: QwV1DailyPoint, timezone: string): string {
        const sunrise: number = this.parseOptionalInstant(point.astro?.sunrise);
        const anchor: number = sunrise > 0 ? sunrise : new Date(point.forecastStartTime).getTime();
        return Number.isFinite(anchor) && anchor > 0 ? DateTimeUtil.dateKey(anchor, timezone) : '';
    }
    private dailyProbability(point: QwV1DailyPoint): number | undefined {
        const day: number | undefined = this.optionalPercent(point.daytime?.precipitation?.probability);
        const night: number | undefined = this.optionalPercent(point.nighttime?.precipitation?.probability);
        const whole: number | undefined = this.optionalPercent(point.precipitation?.probability);
        if (whole !== undefined) {
            return whole;
        }
        if (day === undefined) {
            return night;
        }
        if (night === undefined) {
            return day;
        }
        return Math.max(day, night);
    }
    private isDay(now: number, point: QwV1DailyPoint | undefined, timezone: string): boolean {
        if (point?.daytime?.forecastStartTime === undefined || point.daytime.forecastEndTime === undefined) {
            const sunrise: number = this.parseOptionalInstant(point?.astro?.sunrise);
            const sunset: number = this.parseOptionalInstant(point?.astro?.sunset);
            if (sunrise > 0 && sunset > 0) {
                return now >= sunrise && now < sunset;
            }
            const hour: number = Number(DateTimeUtil.formatHour(now, timezone, 'en').substring(0, 2));
            return hour >= 6 && hour < 18;
        }
        const start: number = new Date(point.daytime.forecastStartTime).getTime();
        const end: number = new Date(point.daytime.forecastEndTime).getTime();
        return Number.isFinite(start) && Number.isFinite(end) && now >= start && now < end;
    }
    private async attachAirQuality(coordinates: string, language: string, data: WeatherData): Promise<void> {
        try {
            const response: QwV1AirResponse = JSON.parse(await this.request(`/airquality/v1/current/${coordinates}?lang=${language}`)) as QwV1AirResponse;
            const indexes: QwV1AirIndex[] = response.indexes ?? [];
            let index: QwV1AirIndex | undefined = indexes.find((item: QwV1AirIndex): boolean => item.code === 'us-epa');
            index = index ?? indexes[0];
            if (!index || !Number.isFinite(index.aqi) || index.aqi < 0) {
                return;
            }
            let pm25: number | undefined = undefined;
            let pm10: number | undefined = undefined;
            for (const item of response.pollutants ?? []) {
                if (item.code === 'pm2p5' && this.optionalNonNegative(item.concentration?.value) !== undefined) {
                    pm25 = item.concentration.value;
                }
                else if (item.code === 'pm10' && this.optionalNonNegative(item.concentration?.value) !== undefined) {
                    pm10 = item.concentration.value;
                }
            }
            data.airQuality = {
                aqi: index.aqi,
                pm25: pm25,
                pm10: pm10,
                category: index.category,
                standard: index.code,
                observedAt: data.observedAt
            };
        }
        catch (error) {
            Log.w(`QWeather air quality unavailable: ${error}`);
        }
    }
    private async attachWarnings(coordinates: string, language: string, data: WeatherData): Promise<void> {
        try {
            const path: string = `/weatheralert/v1/current/${coordinates}?lang=${language}`;
            const response: QwV1AlertResponse = JSON.parse(await this.request(path)) as QwV1AlertResponse;
            if (!Array.isArray(response.alerts) && response.metadata?.zeroResult !== true) {
                throw new Error('Invalid alerts response');
            }
            const superseded: Set<string> = new Set<string>();
            for (const item of response.alerts ?? []) {
                for (const previous of item.messageType?.supersedes ?? []) {
                    superseded.add(previous);
                }
            }
            data.alerts = (response.alerts ?? []).filter((item: QwV1AlertItem): boolean => item.messageType?.code !== 'cancel' && item.urgency !== 'past' && !superseded.has(item.id ?? ''))
                .map((item: QwV1AlertItem): WeatherAlert => {
                const onset: number = this.parseOptionalInstant(item.onsetTime ?? item.startTime ?? item.issuedTime ?? item.pubTime);
                return {
                    id: item.id ?? `${item.headline ?? item.title ?? ''}@${onset}`,
                    level: item.severity ?? item.level ?? item.color?.code ?? item.severityColor ?? '',
                    title: item.headline ?? item.title ?? '',
                    description: item.description ?? item.text ?? '',
                    onset: onset,
                    expires: this.parseOptionalInstant(item.expireTime ?? item.endTime)
                };
            }).filter((item: WeatherAlert): boolean => item.title.length > 0 &&
                (item.expires === 0 || item.expires > Date.now()));
            data.alertsStatus = 'ready';
            this.appendAttributions(data, response.metadata);
        }
        catch (error) {
            data.alertsStatus = 'failed';
            Log.w(`QWeather alerts unavailable: ${error}`);
        }
    }
    private async attachMinutely(loc: LocationInfo, data: WeatherData): Promise<void> {
        try {
            const coordinates: string = `${loc.longitude.toFixed(2)},${loc.latitude.toFixed(2)}`;
            const response: QwV1MinutelyResponse = JSON.parse(await this.request(`/v7/minutely/5m?location=${coordinates}`)) as QwV1MinutelyResponse;
            data.minutelySummary = response.summary ?? '';
            const normalized: MinutelyPoint[] = [];
            for (const point of response.minutely ?? []) {
                const time: number = this.parseOptionalInstant(point.fxTime);
                const precipitation: number = Number.parseFloat(point.precip);
                const anchor: number = data.observedAt ?? data.fetchedAt;
                if (time >= anchor && time < anchor + 2 * 3600000 && Number.isFinite(precipitation) && precipitation >= 0) {
                    normalized.push({ time: time, precip: precipitation, intervalMinutes: 5 });
                }
            }
            data.minutely = normalized;
        }
        catch (error) {
            Log.w(`QWeather minutely precipitation unavailable: ${error}`);
        }
    }
    private parseOptionalInstant(value: string | undefined): number {
        if (value === undefined || value.length === 0) {
            return 0;
        }
        const instant: number = new Date(value).getTime();
        return Number.isFinite(instant) && instant > 0 ? instant : 0;
    }
    private appendAttributions(data: WeatherData, metadata: QwV1Metadata | undefined): void {
        const combined: Set<string> = new Set<string>(data.attributions ?? []);
        for (const statement of metadata?.attributions ?? []) {
            combined.add(statement);
        }
        data.attributions = Array.from(combined);
    }
    private optionalPercent(value: number | undefined): number | undefined {
        if (value === undefined || !Number.isFinite(value) || value < 0 || value > 1) {
            return undefined;
        }
        return Math.round(value * 100);
    }
    private optionalNonNegative(value: number | undefined): number | undefined {
        return value !== undefined && Number.isFinite(value) && value >= 0 ? value : undefined;
    }
    private percent(value: number): number {
        return Number.isFinite(value) && value >= 0 && value <= 1 ? Math.round(value * 100) : 0;
    }
    private windKmh(measure: QwV1Measure | undefined): number | undefined {
        const speed: number | undefined = this.optionalNonNegative(measure?.value);
        if (speed === undefined) {
            return undefined;
        }
        const unit: string = measure?.unit ?? 'm/s';
        if (unit === 'm/s') {
            return speed * 3.6;
        }
        if (unit === 'km/h' || unit === 'kmh') {
            return speed;
        }
        return undefined;
    }
    private temperatureC(measure: QwV1Measure | undefined): number | undefined {
        const amount: number | undefined = weatherNumber(measure?.value);
        if (amount === undefined) {
            return undefined;
        }
        const unit: string = (measure?.unit ?? 'C').toLowerCase();
        if (['c', '°c', 'celsius', 'cel', 'degc'].includes(unit)) {
            return amount;
        }
        if (['f', '°f', 'fahrenheit', 'degf'].includes(unit)) {
            return (amount - 32) * 5 / 9;
        }
        if (unit === 'k' || unit === 'kelvin') {
            return amount - 273.15;
        }
        return undefined;
    }
    private pressureHpa(measure: QwV1Measure | undefined): number | undefined {
        const amount: number | undefined = weatherNumber(measure?.value, 0);
        if (amount === undefined) {
            return undefined;
        }
        const unit: string = (measure?.unit ?? 'hPa').toLowerCase();
        if (unit === 'hpa' || unit === 'mb') {
            return amount;
        }
        if (unit === 'pa') {
            return amount / 100;
        }
        if (unit === 'kpa') {
            return amount * 10;
        }
        return undefined;
    }
    private visibilityKm(measure: QwV1Measure | undefined): number | undefined {
        const amount: number | undefined = weatherNumber(measure?.value, 0);
        if (amount === undefined) {
            return undefined;
        }
        const unit: string = (measure?.unit ?? 'm').toLowerCase();
        if (unit === 'm') {
            return amount / 1000;
        }
        if (unit === 'km') {
            return amount;
        }
        return undefined;
    }
    private copyLocation(loc: LocationInfo, timezone: string): LocationInfo {
        return {
            id: loc.id,
            name: loc.name,
            latitude: loc.latitude,
            longitude: loc.longitude,
            timezone: timezone,
            admin1: loc.admin1,
            admin2: loc.admin2,
            country: loc.country,
            population: loc.population,
            featureCode: loc.featureCode
        };
    }
}
