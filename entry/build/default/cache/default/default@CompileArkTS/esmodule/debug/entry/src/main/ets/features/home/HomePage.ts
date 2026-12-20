if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
import { WeatherCard, wmoDescription, DateTimeUtil, Tokens, sourceSupportsAlerts } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { DailyPoint, SkyPalette } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { appStore } from "@bundle:com.Lumio.Cirrus/entry/ets/store/AppStore";
import { themeModel } from "@bundle:com.Lumio.Cirrus/entry/ets/store/ThemeModel";
import { HourlyPage } from "@bundle:com.Lumio.Cirrus/entry/ets/features/home/HourlyPage";
import { DailyPage } from "@bundle:com.Lumio.Cirrus/entry/ets/features/home/DailyPage";
import { DetailsPage } from "@bundle:com.Lumio.Cirrus/entry/ets/features/home/DetailsPage";
import { MinutelyPage } from "@bundle:com.Lumio.Cirrus/entry/ets/features/home/MinutelyPage";
export class HomePage extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.initParam("scroller", (params && "scroller" in params) ? params.scroller : new Scroller());
        this.initParam("pageStack", (params && "pageStack" in params) ? params.pageStack : new NavPathStack());
        this.refreshing = false;
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
        this.resetParam("scroller", (params && "scroller" in params) ? params.scroller : new Scroller());
        this.resetParam("pageStack", (params && "pageStack" in params) ? params.pageStack : new NavPathStack());
        this.refreshing = false;
    }
    @Param
    readonly scroller: Scroller;
    @Param
    readonly pageStack: NavPathStack;
    @Local
    refreshing: boolean;
    private dark(): boolean {
        return themeModel.resolveDark();
    }
    private palette(): SkyPalette {
        const code: number = appStore.weather?.current.weatherCode ?? 0;
        const isDay: boolean = appStore.weather?.current.isDay ?? true;
        return themeModel.palette(code, isDay);
    }
    private today(): DailyPoint | undefined {
        const data = appStore.weather;
        if (!data) {
            return undefined;
        }
        const date: string = DateTimeUtil.dateKey(Date.now(), data.location.timezone);
        return data.daily.find((day: DailyPoint): boolean => day.date === date);
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Refresh.create({ refreshing: { value: this.refreshing, changeEvent: newValue => { this.refreshing = newValue; } } });
            Refresh.onRefreshing(() => {
                appStore.refresh(true).then(() => {
                    this.refreshing = false;
                });
            });
            Refresh.width('100%');
            Refresh.height('100%');
            Refresh.linearGradient({
                angle: 180,
                colors: [[this.palette().bgTop, 0.0], [this.palette().bgBottom, 1.0]]
            });
        }, Refresh);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create(this.scroller);
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.scrollBar(BarState.Off);
            Scroll.edgeEffect(EdgeEffect.Spring);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: Tokens.SPACE_LG });
            Column.padding({ top: 16, left: 16, right: 16, bottom: 108 });
            Column.width('100%');
            Column.constraintSize({ maxWidth: 760 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel((appStore.currentLocation()?.name ?? '').length > 0
                ? (appStore.currentLocation()?.name ?? '') : { "id": 50331752, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Button.buttonStyle(ButtonStyleMode.NORMAL);
            Button.fontColor(Tokens.ink(this.dark()));
            Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
            Button.layoutWeight(1);
            Button.onClick(() => {
                this.pageStack.pushPath({ name: 'Locations' });
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel({ "id": 50331816, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Button.buttonStyle(ButtonStyleMode.TEXTUAL);
            Button.enabled(!appStore.refreshing && appStore.currentId.length > 0);
            Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
            Button.onClick(() => { appStore.refresh(true); });
        }, Button);
        Button.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (appStore.weather && (appStore.weather.cacheState === 'stale' || appStore.error.length > 0)) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331834, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_CAPTION);
                        Text.fontColor(Tokens.danger(this.dark()));
                        Text.width('100%');
                        Text.textAlign(TextAlign.Center);
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (appStore.storageError) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create({ space: 16 });
                        Column.padding(24);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331843, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_BODY);
                        Text.fontColor(Tokens.ink(this.dark()));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331816, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                        Button.onClick(() => { appStore.retryInitialization(); });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else if (appStore.loading || !appStore.initialized) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.height(220);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331685, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_BODY);
                        Text.fontColor(Tokens.subInk(this.dark()));
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (appStore.weather) {
                this.ifElseBranchUpdateFunction(2, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new WeatherCard(this, {
                                    temperature: appStore.weather.current.temperature,
                                    unit: appStore.settings.temperatureUnit,
                                    condition: wmoDescription(appStore.weather.current.weatherCode, appStore.resolveLang()),
                                    locationName: (appStore.currentLocation()?.name ?? '').length > 0
                                        ? (appStore.currentLocation()?.name ?? '')
                                        : { "id": 50331661, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" },
                                    updatedAt: DateTimeUtil.formatHour(appStore.weather.observedAt ?? appStore.weather.fetchedAt, appStore.weather.location.timezone, appStore.resolveLang()),
                                    weatherCode: appStore.weather.current.weatherCode,
                                    isDay: appStore.weather.current.isDay,
                                    materialTier: appStore.settings.materialLevel,
                                    high: this.today()?.tempMax ?? -999,
                                    low: this.today()?.tempMin ?? -999,
                                    apparent: appStore.weather.current.apparent ?? -999,
                                    reduceMotion: appStore.settings.reduceMotion,
                                    dark: this.dark()
                                }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/features/home/HomePage.ets", line: 77, col: 13 });
                                ViewV2.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        temperature: appStore.weather.current.temperature,
                                        unit: appStore.settings.temperatureUnit,
                                        condition: wmoDescription(appStore.weather.current.weatherCode, appStore.resolveLang()),
                                        locationName: (appStore.currentLocation()?.name ?? '').length > 0
                                            ? (appStore.currentLocation()?.name ?? '')
                                            : { "id": 50331661, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" },
                                        updatedAt: DateTimeUtil.formatHour(appStore.weather.observedAt ?? appStore.weather.fetchedAt, appStore.weather.location.timezone, appStore.resolveLang()),
                                        weatherCode: appStore.weather.current.weatherCode,
                                        isDay: appStore.weather.current.isDay,
                                        materialTier: appStore.settings.materialLevel,
                                        high: this.today()?.tempMax ?? -999,
                                        low: this.today()?.tempMin ?? -999,
                                        apparent: appStore.weather.current.apparent ?? -999,
                                        reduceMotion: appStore.settings.reduceMotion,
                                        dark: this.dark()
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    temperature: appStore.weather.current.temperature,
                                    unit: appStore.settings.temperatureUnit,
                                    condition: wmoDescription(appStore.weather.current.weatherCode, appStore.resolveLang()),
                                    locationName: (appStore.currentLocation()?.name ?? '').length > 0
                                        ? (appStore.currentLocation()?.name ?? '')
                                        : { "id": 50331661, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" },
                                    updatedAt: DateTimeUtil.formatHour(appStore.weather.observedAt ?? appStore.weather.fetchedAt, appStore.weather.location.timezone, appStore.resolveLang()),
                                    weatherCode: appStore.weather.current.weatherCode,
                                    isDay: appStore.weather.current.isDay,
                                    materialTier: appStore.settings.materialLevel,
                                    high: this.today()?.tempMax ?? -999,
                                    low: this.today()?.tempMin ?? -999,
                                    apparent: appStore.weather.current.apparent ?? -999,
                                    reduceMotion: appStore.settings.reduceMotion,
                                    dark: this.dark()
                                });
                            }
                        }, { name: "WeatherCard" });
                    }
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`${appStore.weather.source} · ${DateTimeUtil.localStamp(appStore.weather.observedAt ??
                            appStore.weather.fetchedAt, appStore.weather.location.timezone, appStore.resolveLang())}`);
                        Text.fontSize(Tokens.FONT_CAPTION);
                        Text.fontColor(Tokens.subInk(this.dark()));
                        Text.width('100%');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 预警入口（二级页）——共享元素转场
                        Row.create({ space: 8 });
                        // 预警入口（二级页）——共享元素转场
                        Row.width('100%');
                        // 预警入口（二级页）——共享元素转场
                        Row.padding({ left: 16, right: 16, top: 14, bottom: 14 });
                        // 预警入口（二级页）——共享元素转场
                        Row.backgroundColor(Tokens.cardBg(this.dark()));
                        // 预警入口（二级页）——共享元素转场
                        Row.borderRadius(Tokens.RADIUS_LG);
                        // 预警入口（二级页）——共享元素转场
                        Row.accessibilityGroup(true);
                        // 预警入口（二级页）——共享元素转场
                        Row.geometryTransition('geo-alerts');
                        // 预警入口（二级页）——共享元素转场
                        Row.onClick(() => {
                            this.pageStack.pushPath({ name: 'Alerts' });
                        });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331750, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_HEADLINE);
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(Tokens.ink(this.dark()));
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(appStore.weather.alertsStatus === 'failed'
                            ? { "id": 50331688, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : (appStore.weather.alertsStatus === 'unsupported' ||
                            (!appStore.weather.alertsStatus && !sourceSupportsAlerts(appStore.settings.sourceId))
                            ? { "id": 50331660, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : `${appStore.weather.alerts?.length ?? 0}`));
                        Text.fontSize(appStore.weather.alertsStatus === 'ready' ? Tokens.FONT_BODY : Tokens.FONT_CAPTION);
                        Text.fontColor(appStore.weather.alertsStatus === 'ready' && (appStore.weather.alerts?.length ?? 0) > 0
                            ? Tokens.danger(this.dark()) : Tokens.subInk(this.dark()));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('›');
                        Text.fontSize(16);
                        Text.fontColor(Tokens.sectionTitle(this.dark()));
                        Text.accessibilityLevel('no');
                    }, Text);
                    Text.pop();
                    // 预警入口（二级页）——共享元素转场
                    Row.pop();
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new MinutelyPage(this, {
                                    minutely: appStore.weather.minutely,
                                    summary: appStore.weather.minutelySummary ?? '',
                                    dark: this.dark(),
                                    timezone: appStore.weather.location.timezone,
                                    lang: appStore.resolveLang()
                                }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/features/home/HomePage.ets", line: 130, col: 13 });
                                ViewV2.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        minutely: appStore.weather.minutely,
                                        summary: appStore.weather.minutelySummary ?? '',
                                        dark: this.dark(),
                                        timezone: appStore.weather.location.timezone,
                                        lang: appStore.resolveLang()
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    minutely: appStore.weather.minutely,
                                    summary: appStore.weather.minutelySummary ?? '',
                                    dark: this.dark(),
                                    timezone: appStore.weather.location.timezone,
                                    lang: appStore.resolveLang()
                                });
                            }
                        }, { name: "MinutelyPage" });
                    }
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new HourlyPage(this, {
                                    weather: appStore.weather,
                                    unit: appStore.settings.temperatureUnit,
                                    lang: appStore.resolveLang(),
                                    dark: this.dark()
                                }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/features/home/HomePage.ets", line: 137, col: 13 });
                                ViewV2.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        weather: appStore.weather,
                                        unit: appStore.settings.temperatureUnit,
                                        lang: appStore.resolveLang(),
                                        dark: this.dark()
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    weather: appStore.weather,
                                    unit: appStore.settings.temperatureUnit,
                                    lang: appStore.resolveLang(),
                                    dark: this.dark()
                                });
                            }
                        }, { name: "HourlyPage" });
                    }
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new DailyPage(this, {
                                    weather: appStore.weather,
                                    unit: appStore.settings.temperatureUnit,
                                    lang: appStore.resolveLang(),
                                    dark: this.dark()
                                }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/features/home/HomePage.ets", line: 143, col: 13 });
                                ViewV2.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        weather: appStore.weather,
                                        unit: appStore.settings.temperatureUnit,
                                        lang: appStore.resolveLang(),
                                        dark: this.dark()
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    weather: appStore.weather,
                                    unit: appStore.settings.temperatureUnit,
                                    lang: appStore.resolveLang(),
                                    dark: this.dark()
                                });
                            }
                        }, { name: "DailyPage" });
                    }
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new DetailsPage(this, {
                                    current: appStore.weather.current,
                                    airQuality: appStore.weather.airQuality,
                                    unit: appStore.settings.temperatureUnit,
                                    dark: this.dark()
                                }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/features/home/HomePage.ets", line: 149, col: 13 });
                                ViewV2.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        current: appStore.weather.current,
                                        airQuality: appStore.weather.airQuality,
                                        unit: appStore.settings.temperatureUnit,
                                        dark: this.dark()
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    current: appStore.weather.current,
                                    airQuality: appStore.weather.airQuality,
                                    unit: appStore.settings.temperatureUnit,
                                    dark: this.dark()
                                });
                            }
                        }, { name: "DetailsPage" });
                    }
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if ((appStore.weather.attributions?.length ?? 0) > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create({ space: 8 });
                                    Column.width('100%');
                                    Column.alignItems(HorizontalAlign.Start);
                                }, Column);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create({ "id": 50331820, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                                    Text.fontSize(Tokens.FONT_CAPTION);
                                    Text.fontColor(Tokens.subInk(this.dark()));
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const statement = _item;
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(statement);
                                            Text.fontSize(Tokens.FONT_CAPTION);
                                            Text.fontColor(Tokens.subInk(this.dark()));
                                            Text.copyOption(CopyOptions.LocalDevice);
                                        }, Text);
                                        Text.pop();
                                    };
                                    this.forEachUpdateFunction(elmtId, appStore.weather.attributions ?? [], forEachItemGenFunction, (statement: string): string => statement, false, false);
                                }, ForEach);
                                ForEach.pop();
                                Column.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                });
            }
            else if (appStore.error.length > 0) {
                this.ifElseBranchUpdateFunction(3, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.height(220);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331833, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_BODY);
                        Text.fontColor(Tokens.subInk(this.dark()));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331816, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.margin({ top: 16 });
                        Button.onClick(() => { appStore.refresh(true); });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(4, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create({ space: 16 });
                        Column.width('100%');
                        Column.constraintSize({ minHeight: 280 });
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331832, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(28);
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(Tokens.ink(this.dark()));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331831, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_BODY);
                        Text.fontColor(Tokens.subInk(this.dark()));
                        Text.textAlign(TextAlign.Center);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331650, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                        Button.onClick(() => { this.pageStack.pushPath({ name: 'Locations' }); });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Scroll.pop();
        Refresh.pop();
    }
    public updateStateVars(params) {
        if (params === undefined) {
            return;
        }
        if ("scroller" in params) {
            this.updateParam("scroller", params.scroller);
        }
        if ("pageStack" in params) {
            this.updateParam("pageStack", params.pageStack);
        }
    }
    rerender() {
        this.updateDirtyElements();
    }
}
