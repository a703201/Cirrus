import FormExtensionAbility from "@ohos:app.form.FormExtensionAbility";
import formBindingData from "@ohos:app.form.formBindingData";
import formProvider from "@ohos:app.form.formProvider";
import formInfo from "@ohos:app.form.formInfo";
import type Want from "@ohos:app.ability.Want";
import type common from "@ohos:app.ability.common";
import ConfigurationConstant from "@ohos:app.ability.ConfigurationConstant";
import i18n from "@ohos:i18n";
import type { BusinessError } from "@ohos:base";
import { Log, wmoDescription, wmoIconKey, UnitUtil, DateTimeUtil } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { DailyPoint } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { rdbStore, settingsStore, WeatherRepository, QWeatherConfig } from "@bundle:com.Lumio.Cirrus/entry@data/ets/data/Index";
import { FormRegistry } from "@bundle:com.Lumio.Cirrus/entry/ets/features/widget/FormRegistry";
const FORM_ID_KEY: string = formInfo.FormParam.IDENTITY_KEY;
/** 卡片数据契约：Ability 下发 → UI 经 @LocalStorageProp 接收（字段名一一对应）。 */
interface FormCardData {
    locationName: string;
    temperature: string;
    condition: string;
    tempMax: string;
    tempMin: string;
    updatedAt: string;
    iconKey: string;
    locationId: string;
    source: string;
    stale: boolean;
    dark: boolean;
}
/**
 * 桌面/锁屏服务卡片 Ability（P1-7, PRD F08, docs/03 §5）。
 *
 * 关键约束（来自「碰卡软件」经验）：Form 运行在**独立 form 进程**，无法访问主进程
 * AppStore 内存状态，必须**独立**从 RDB 缓存与 Preferences 设置读取真实数据。
 * - onAddForm 同步返回占位数据，随后异步刷新并 updateForm 推真实数据；
 * - onUpdateForm 由系统定时（form_config updateDuration / scheduledUpdateTime）触发，重新拉取并推送；
 * - 网络刷新失败/超时不阻塞，一律回退到最近一次 RDB 缓存（离线友好）。
 */
export default class WeatherFormAbility extends FormExtensionAbility {
    private inited: boolean = false;
    private initializing: Promise<void> | undefined = undefined;
    private registry: FormRegistry = new FormRegistry();
    private revisions: Map<string, number> = new Map<string, number>();
    private removed: Set<string> = new Set<string>();
    onAddForm(want: Want): formBindingData.FormBindingData {
        const formId: string = (want.parameters?.[FORM_ID_KEY] as string) ?? '';
        this.removed.delete(formId);
        Log.i(`WeatherFormAbility.onAddForm ${formId}`);
        this.refreshForm(formId);
        return formBindingData.createFormBindingData(this.placeholder());
    }
    onUpdateForm(formId: string): void {
        Log.i(`WeatherFormAbility.onUpdateForm ${formId}`);
        this.refreshForm(formId);
    }
    onRemoveForm(formId: string): void {
        this.removed.add(formId);
        this.revisions.set(formId, (this.revisions.get(formId) ?? 0) + 1);
        this.ensureInit().then(() => this.registry.remove(formId))
            .catch(() => { Log.w('Form binding cleanup failed'); });
    }
    /** 异步拉取真实数据并推送到指定卡片（不阻塞生命周期回调）。 */
    private refreshForm(formId: string): void {
        if (formId.length === 0 || this.removed.has(formId)) {
            return;
        }
        const revision: number = (this.revisions.get(formId) ?? 0) + 1;
        this.revisions.set(formId, revision);
        this.buildCardData(formId, revision)
            .then((data: FormCardData) => {
            if (this.removed.has(formId) || this.revisions.get(formId) !== revision) {
                return;
            }
            formProvider.updateForm(formId, formBindingData.createFormBindingData(data))
                .then(() => Log.i(`form updated ${formId}`))
                .catch((e: BusinessError) => Log.e(`form update failed: ${e}`));
        })
            .catch((e: BusinessError) => Log.e(`buildCardData failed: ${e}`));
    }
    private systemDark(): boolean {
        return this.context.config.colorMode === ConfigurationConstant.ColorMode.COLOR_MODE_DARK;
    }
    private placeholder(locationName: string = ''): FormCardData {
        return {
            locationName: locationName,
            temperature: '--',
            condition: '',
            tempMax: '',
            tempMin: '',
            updatedAt: '',
            iconKey: '',
            locationId: '', source: '', stale: false, dark: this.systemDark()
        };
    }
    /** 独立读取真实天气（默认位置最新缓存 + 尽力而为的网络刷新）。 */
    private async buildCardData(formId: string, revision: number): Promise<FormCardData> {
        await this.ensureInit();
        const settings = await settingsStore.load();
        QWeatherConfig.setApiKey(settings.qweatherApiKey);
        QWeatherConfig.setModernCredentials(settings.qweatherApiHost, settings.qweatherAccessToken);
        let locId: string = await this.registry.locationId(formId);
        const bindingExists: boolean = locId.length > 0;
        if (!bindingExists) {
            locId = await rdbStore.getDefaultLocationId();
        }
        if (!locId) {
            const locs = await rdbStore.listLocations();
            if (locs.length === 0) {
                return this.placeholder();
            }
            locId = locs[0].id;
        }
        const loc = await rdbStore.getLocation(locId);
        if (!loc) {
            return this.placeholder();
        }
        if (!bindingExists && !this.removed.has(formId) && this.revisions.get(formId) === revision) {
            await this.registry.bind(formId, loc.id);
            if (this.removed.has(formId)) {
                await this.registry.remove(formId);
            }
        }
        const lang: string = this.resolveLang(settings.language);
        const repo: WeatherRepository = new WeatherRepository();
        const weather = await repo.getWeather(loc, lang, settings.sourceId).catch(() => undefined);
        if (!await rdbStore.hasLocation(loc.id) || await this.registry.locationId(formId) !== loc.id) {
            return this.placeholder();
        }
        if (!weather || !weather.current) {
            const failed: FormCardData = this.placeholder(loc.name);
            failed.locationId = loc.id;
            return failed;
        }
        const cur = weather.current;
        const temp: number = UnitUtil.convertTemp(cur.temperature, settings.temperatureUnit);
        const unitSym: string = UnitUtil.tempSymbol(settings.temperatureUnit);
        const date: string = DateTimeUtil.dateKey(Date.now(), weather.location.timezone);
        const today: DailyPoint | undefined = weather.daily.find((day: DailyPoint): boolean => day.date === date);
        const hi: number | undefined = today ? UnitUtil.convertTemp(today.tempMax, settings.temperatureUnit) : undefined;
        const lo: number | undefined = today ? UnitUtil.convertTemp(today.tempMin, settings.temperatureUnit) : undefined;
        const iconKey: string = wmoIconKey(cur.weatherCode, cur.isDay);
        return {
            locationName: loc?.name ?? '',
            temperature: `${temp}${unitSym}`,
            condition: wmoDescription(cur.weatherCode, lang),
            tempMax: hi !== undefined ? `↑${hi}°` : '',
            tempMin: lo !== undefined ? `↓${lo}°` : '',
            updatedAt: DateTimeUtil.formatHour(weather.observedAt ?? weather.fetchedAt, weather.location.timezone, lang),
            iconKey: iconKey,
            locationId: loc.id,
            stale: weather.cacheState === 'stale',
            source: weather.source,
            dark: settings.theme === 'dark' || (settings.theme === 'auto' && this.systemDark())
        };
    }
    private async ensureInit(): Promise<void> {
        if (this.inited) {
            return;
        }
        if (this.initializing) {
            return this.initializing;
        }
        this.initializing = this.initialize();
        try {
            await this.initializing;
        }
        finally {
            this.initializing = undefined;
        }
    }
    private async initialize(): Promise<void> {
        await rdbStore.init(this.context as common.Context);
        await settingsStore.init(this.context as common.Context);
        await this.registry.init(this.context as common.Context);
        this.inited = true;
    }
    /** 'system' → 系统区域（完整 locale，如 zh-CN）；显式 locale 原样返回。 */
    private resolveLang(language: string): string {
        if (language === 'system' || !language) {
            try {
                return i18n.System.getSystemLocaleInstance().toString();
            }
            catch (e) {
                return 'en-US';
            }
        }
        return language;
    }
}
