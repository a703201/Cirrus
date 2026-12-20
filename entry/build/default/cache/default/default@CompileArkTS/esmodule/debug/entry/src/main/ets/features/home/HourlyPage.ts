if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
import { wmoDescription, DateTimeUtil, TemperatureUnit, UnitUtil, Tokens } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { WeatherData, HourlyPoint } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
export class HourlyPage extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.initParam("weather", (params && "weather" in params) ? params.weather : undefined);
        this.initParam("unit", (params && "unit" in params) ? params.unit : TemperatureUnit.CELSIUS);
        this.initParam("lang", (params && "lang" in params) ? params.lang : 'en');
        this.initParam("dark", (params && "dark" in params) ? params.dark : false);
        this.selected = 0;
        this.metric = 0;
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
        this.resetParam("weather", (params && "weather" in params) ? params.weather : undefined);
        this.resetParam("unit", (params && "unit" in params) ? params.unit : TemperatureUnit.CELSIUS);
        this.resetParam("lang", (params && "lang" in params) ? params.lang : 'en');
        this.resetParam("dark", (params && "dark" in params) ? params.dark : false);
        this.selected = 0;
        this.metric = 0;
    }
    @Param
    readonly weather: WeatherData | undefined;
    @Param
    readonly unit: TemperatureUnit;
    @Param
    readonly lang: string;
    @Param
    readonly dark: boolean;
    @Local
    selected: number;
    @Local
    metric: number;
    private active(): HourlyPoint {
        const hours: HourlyPoint[] = this.weather?.hourly ?? [];
        return hours.find((h: HourlyPoint): boolean => h.time === this.selected) ?? hours[0];
    }
    private reading(hour: HourlyPoint): string {
        if (this.metric === 1) {
            return hour.precipProb === undefined ? '—' : hour.precipProb + '%';
        }
        if (this.metric === 2) {
            return hour.windSpeed === undefined ? '—' : UnitUtil.round1(hour.windSpeed) + ' km/h';
        }
        return UnitUtil.convertTemp(hour.temperature, this.unit) + UnitUtil.tempSymbol(this.unit);
    }
    choice(index: number, title: Resource, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(title);
            Button.fontSize(Tokens.FONT_CAPTION);
            Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
            Button.backgroundColor(index === this.metric ? Tokens.accent(this.dark) : Tokens.surfaceBg(this.dark));
            Button.fontColor(index === this.metric ? Tokens.cardBg(this.dark) : Tokens.ink(this.dark));
            Button.accessibilitySelected(index === this.metric);
            Button.onClick(() => { this.metric = index; });
        }, Button);
        Button.pop();
    }
    details(point: HourlyPoint, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 6 });
            Column.alignItems(HorizontalAlign.Start);
            Column.width('100%');
            Column.accessibilityGroup(true);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(DateTimeUtil.localStamp(point.time, this.weather?.location.timezone ?? 'UTC', this.lang));
            Text.fontSize(Tokens.FONT_CAPTION);
            Text.fontColor(Tokens.subInk(this.dark));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(wmoDescription(point.weatherCode, this.lang) + ' · ' +
                UnitUtil.convertTemp(point.temperature, this.unit) + UnitUtil.tempSymbol(this.unit));
            Text.fontSize(Tokens.FONT_TITLE);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.ink(this.dark));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create();
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.ink(this.dark));
        }, Text);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Span.create({ "id": 50331848, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        }, Span);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Span.create(point.precipProb === undefined ? '  —' : '  ' + point.precipProb + '%');
        }, Span);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (point.precip !== undefined) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Span.create('  ·  ' + point.precip + ' mm');
                    }, Span);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create();
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.ink(this.dark));
        }, Text);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Span.create({ "id": 50331676, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        }, Span);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Span.create(point.windSpeed === undefined ? '  —' : '  ' + UnitUtil.round1(point.windSpeed) + ' km/h');
        }, Span);
        Text.pop();
        Column.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 10 });
            Column.width('100%');
            Column.padding(Tokens.SPACE_LG);
            Column.alignItems(HorizontalAlign.Start);
            Column.borderRadius(Tokens.RADIUS_LG);
            Column.backgroundColor(Tokens.cardBg(this.dark));
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331670, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.ink(this.dark));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if ((this.weather?.hourly.length ?? 0) > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.details.bind(this)(this.active());
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.scrollable(ScrollDirection.Horizontal);
                        Scroll.scrollBar(BarState.Off);
                        Scroll.width('100%');
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 6 });
                    }, Row);
                    this.choice.bind(this)(0, { "id": 50331851, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                    this.choice.bind(this)(1, { "id": 50331848, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                    this.choice.bind(this)(2, { "id": 50331676, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                    Row.pop();
                    Scroll.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.scrollable(ScrollDirection.Horizontal);
                        Scroll.scrollBar(BarState.Auto);
                        Scroll.width('100%');
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 6 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Repeat<HourlyPoint>(this.weather?.hourly ?? [], this).each((ri: RepeatItem<HourlyPoint>) => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Button.createWithChild({ type: ButtonType.Normal });
                                Button.borderRadius(Tokens.RADIUS_MD);
                                Button.backgroundColor(Tokens.surfaceBg(this.dark));
                                Button.border({ width: ri.item.time === this.active().time ? 2 : 0, color: Tokens.accent(this.dark) });
                                Button.accessibilitySelected(ri.item.time === this.active().time);
                                Button.accessibilityText(DateTimeUtil.localStamp(ri.item.time, this.weather?.location.timezone ?? 'UTC', this.lang) + ' ' + this.reading(ri.item));
                                Button.onClick(() => { this.selected = ri.item.time; });
                            }, Button);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create({ space: 6 });
                                Column.padding(12);
                            }, Column);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(DateTimeUtil.formatHour(ri.item.time, this.weather?.location.timezone ?? 'UTC', this.lang));
                                Text.fontSize(Tokens.FONT_CAPTION);
                                Text.fontColor(Tokens.subInk(this.dark));
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(this.reading(ri.item));
                                Text.fontSize(Tokens.FONT_HEADLINE);
                                Text.fontWeight(FontWeight.Medium);
                                Text.fontColor(Tokens.ink(this.dark));
                            }, Text);
                            Text.pop();
                            Column.pop();
                            Button.pop();
                        }).key((h: HourlyPoint): string => h.time.toString()).render(isInitialRender);
                    }, Repeat);
                    Row.pop();
                    Scroll.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331688, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_BODY);
                        Text.fontColor(Tokens.subInk(this.dark));
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    public updateStateVars(params) {
        if (params === undefined) {
            return;
        }
        if ("weather" in params) {
            this.updateParam("weather", params.weather);
        }
        if ("unit" in params) {
            this.updateParam("unit", params.unit);
        }
        if ("lang" in params) {
            this.updateParam("lang", params.lang);
        }
        if ("dark" in params) {
            this.updateParam("dark", params.dark);
        }
    }
    rerender() {
        this.updateDirtyElements();
    }
}
