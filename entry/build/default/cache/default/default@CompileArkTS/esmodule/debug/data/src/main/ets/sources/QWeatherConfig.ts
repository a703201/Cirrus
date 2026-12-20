import util from "@ohos:util";
interface QWeatherTokenClaims {
    exp?: number;
    nbf?: number;
}
/**
 * 和风天气（QWeather）API Key 运行时持有者。
 *
 * 个人开发者场景，用户输入的凭据由本机 Asset Store 保存，
 * 不入库、不上传。AppStore 在启动与设置变更时写入；QWeatherSource 读取。
 */
export class QWeatherConfig {
    private static apiKey: string = '';
    private static apiHost: string = '';
    private static accessToken: string = '';
    static setApiKey(key: string): void {
        QWeatherConfig.apiKey = key.trim();
    }
    static getApiKey(): string {
        return QWeatherConfig.apiKey;
    }
    static hasApiKey(): boolean {
        return QWeatherConfig.apiKey.length > 0;
    }
    static setModernCredentials(host: string, token: string): void {
        QWeatherConfig.apiHost = host.trim().toLowerCase();
        const trimmedToken: string = token.trim();
        QWeatherConfig.accessToken = trimmedToken.startsWith('Bearer ')
            ? trimmedToken.substring(7).trim() : trimmedToken;
    }
    static usesModernApi(): boolean {
        return QWeatherConfig.isValidApiHost(QWeatherConfig.apiHost) &&
            QWeatherConfig.accessToken.length > 0;
    }
    /** Decode expiry for local UX only. The service verifies JWT authenticity. */
    static tokenStatus(token: string, now: number = Date.now()): string {
        const clean: string = token.trim().replace(/^Bearer\s+/i, '');
        const parts: string[] = clean.split('.');
        if (parts.length !== 3 || parts.some((part: string): boolean => !/^[A-Za-z0-9_-]+$/.test(part))) {
            return 'invalid';
        }
        try {
            const decoded: Uint8Array = new util.Base64Helper().decodeSync(parts[1], util.Type.BASIC_URL_SAFE);
            const claims: QWeatherTokenClaims = JSON.parse(new util.TextDecoder().decodeToString(decoded)) as QWeatherTokenClaims;
            if (!Number.isFinite(claims.exp) || (claims.exp ?? 0) <= 0) {
                return 'invalid';
            }
            if ((claims.exp ?? 0) * 1000 <= now) {
                return 'expired';
            }
            if (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf * 1000 > now)) {
                return 'not_yet_valid';
            }
            return 'ready';
        }
        catch (_) {
            return 'invalid';
        }
    }
    static isValidApiHost(host: string): boolean {
        const value: string = host.trim().toLowerCase();
        if (!value.endsWith('.qweatherapi.com') || value.includes('..') || value.includes('/') ||
            value.includes('@') || value.includes(':') || value.includes('?') || value.includes('#')) {
            return false;
        }
        if (value.length > 253 || value.split('.').some((label: string): boolean => label.length === 0 || label.length > 63 || label.startsWith('-') || label.endsWith('-'))) {
            return false;
        }
        for (let index = 0; index < value.length; index++) {
            const code: number = value.charCodeAt(index);
            const valid: boolean = (code >= 97 && code <= 122) || (code >= 48 && code <= 57) || code === 45 || code === 46;
            if (!valid) {
                return false;
            }
        }
        return value.length > '.qweatherapi.com'.length;
    }
    static isValidModernHost(host: string): boolean {
        return QWeatherConfig.isValidApiHost(host);
    }
    static getApiHost(): string {
        return QWeatherConfig.apiHost;
    }
    static getAccessToken(): string {
        return QWeatherConfig.accessToken;
    }
}
