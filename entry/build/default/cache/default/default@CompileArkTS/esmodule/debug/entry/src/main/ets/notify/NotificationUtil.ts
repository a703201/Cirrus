import notificationManager from "@ohos:notificationManager";
import preferences from "@ohos:data.preferences";
import type common from "@ohos:app.ability.common";
import wantAgent from "@ohos:app.ability.wantAgent";
import { Log, UnitUtil, DateTimeUtil, wmoDescription } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { WeatherAlert, WeatherData, TemperatureUnit } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
/**
 * 本地通知（P2-2, docs/12 §4）——每日摘要 + 气象预警，基于 @kit.NotificationKit。
 * 同一内容去重，避免高频重复打扰；失败静默降级。
 */
export class NotificationUtil {
    private static generation: number = 0;
    private static preference: preferences.Preferences | undefined = undefined;
    private static deliveries: Promise<void> = Promise.resolve();
    static async init(context: common.Context): Promise<void> {
        try {
            NotificationUtil.preference = await preferences.getPreferences(context, { name: 'cirrus_notifications' });
        }
        catch (_) {
            Log.w('Notification delivery history unavailable');
        }
    }
    /** Called only when the user enables alerts in Settings. */
    static async ensureEnabled(context: common.UIAbilityContext): Promise<void> {
        try {
            if (!await notificationManager.isNotificationEnabled()) {
                await notificationManager.requestEnableNotification(context);
            }
            if (!await notificationManager.isNotificationEnabled()) {
                throw new Error('notification_permission_denied');
            }
        }
        catch (_) {
            throw new Error('notification_permission_denied');
        }
    }
    private static queue(task: () => Promise<void>): Promise<void> {
        const pending: Promise<void> = NotificationUtil.deliveries.then(task);
        NotificationUtil.deliveries = pending.catch(() => { });
        return pending;
    }
    static invalidate(alerts: boolean, summary: boolean): Promise<void> {
        NotificationUtil.generation++;
        return NotificationUtil.queue(async (): Promise<void> => {
            if (alerts) {
                await notificationManager.cancel(2).catch(() => { });
            }
            if (summary) {
                await notificationManager.cancel(1).catch(() => { });
            }
        });
    }
    static publishAlerts(data: WeatherData): Promise<void> {
        if (data.cacheState === 'stale' || data.alertsStatus !== 'ready') {
            return Promise.resolve();
        }
        const generation: number = NotificationUtil.generation;
        return NotificationUtil.queue(async (): Promise<void> => {
            if (generation !== NotificationUtil.generation) {
                return;
            }
            const active: WeatherAlert[] = (data.alerts ?? []).filter((alert: WeatherAlert): boolean => alert.title.length > 0 && (!alert.expires || alert.expires > Date.now()));
            if (active.length === 0) {
                await notificationManager.cancel(2).catch(() => { });
                return;
            }
            // A single, replaceable bulletin retains all active headlines, regardless of response order.
            const identities: string[] = active.map((alert: WeatherAlert): string => JSON.stringify(alert)).sort();
            const identity: string = JSON.stringify(['alerts', data.source, data.location.id, identities]);
            const title: string = [data.location.name, active[0].title].filter((v: string): boolean => !!v).join(' · ');
            const text: string = active.length === 1 ? active[0].description :
                active.map((alert: WeatherAlert): string => alert.title).join(' · ');
            await NotificationUtil.deliver(2, identity, data.location.id, title, text, generation);
        }).catch(() => { Log.w('Weather bulletin delivery failed'); });
    }
    static publishSummary(data: WeatherData, lang: string, unit: TemperatureUnit): Promise<void> {
        if (data.cacheState !== 'network') {
            return Promise.resolve();
        }
        const generation: number = NotificationUtil.generation;
        const time: number = data.observedAt ?? data.fetchedAt;
        if (!Number.isFinite(time) || time > Date.now() + 300000 || Date.now() - time > 3 * 3600000) {
            return Promise.resolve();
        }
        const date: string = DateTimeUtil.dateKey(Date.now(), data.location.timezone);
        const identity: string = JSON.stringify(['summary', data.location.id, date]);
        const title: string = data.location.name + ' · ' + UnitUtil.convertTemp(data.current.temperature, unit) +
            UnitUtil.tempSymbol(unit);
        const text: string = wmoDescription(data.current.weatherCode, lang) + ' · ' +
            DateTimeUtil.localStamp(time, data.location.timezone, lang);
        return NotificationUtil.queue(() => NotificationUtil.deliver(1, identity, data.location.id, title, text, generation))
            .catch(() => { Log.w('Weather digest delivery failed'); });
    }
    private static async deliver(id: number, identity: string, city: string, title: string, text: string, generation: number): Promise<void> {
        try {
            const pref: preferences.Preferences | undefined = NotificationUtil.preference;
            if (!pref || generation !== NotificationUtil.generation || !await notificationManager.isNotificationEnabled()) {
                return;
            }
            const raw: string = await pref.get('delivered', '[]') as string;
            let delivered: string[] = [];
            try {
                delivered = JSON.parse(raw) as string[];
            }
            catch (_) {
                delivered = [];
            }
            if (!Array.isArray(delivered)) {
                delivered = [];
            }
            if (delivered.includes(identity)) {
                return;
            }
            const target = await wantAgent.getWantAgent({
                wants: [{ bundleName: 'com.Lumio.Cirrus', abilityName: 'EntryAbility', parameters: { locationId: city } }],
                operationType: wantAgent.OperationType.START_ABILITY,
                requestCode: id,
                wantAgentFlags: [wantAgent.WantAgentFlags.UPDATE_PRESENT_FLAG]
            });
            if (generation !== NotificationUtil.generation) {
                return;
            }
            await notificationManager.publish({
                wantAgent: target,
                id: id,
                content: {
                    notificationContentType: notificationManager.ContentType.NOTIFICATION_CONTENT_BASIC_TEXT,
                    normal: {
                        title: title,
                        text: text,
                        additionalText: ''
                    }
                }
            });
            delivered.push(identity);
            await pref.put('delivered', JSON.stringify(delivered.slice(-100)));
            await pref.flush();
        }
        catch (_) {
            throw new Error('notification_publish_failed');
        }
    }
    static async clearHistory(): Promise<void> {
        try {
            await NotificationUtil.invalidate(true, true);
            const pref: preferences.Preferences | undefined = NotificationUtil.preference;
            if (!pref) {
                throw new Error('notification_store_unavailable');
            }
            await pref.clear();
            await pref.flush();
        }
        catch (_) {
            throw new Error('notification_clear_failed');
        }
    }
}
