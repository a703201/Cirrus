if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
import { DateTimeUtil, wmoDescription, TemperatureUnit, UnitUtil, Tokens } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { WeatherData, HourlyPoint, DailyPoint } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
export class DailyPage extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.initParam("weather", (params && "weather" in params) ? params.weather : undefined);
        this.initParam("unit", (params && "unit" in params) ? params.unit : TemperatureUnit.CELSIUS);
        this.initParam("lang", (params && "lang" in params) ? params.lang : 'en');
        this.initParam("dark", (params && "dark" in params) ? params.dark : false);
        this.expanded = '';
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
        this.resetParam("weather", (params && "weather" in params) ? params.weather : undefined);
        this.resetParam("unit", (params && "unit" in params) ? params.unit : TemperatureUnit.CELSIUS);
        this.resetParam("lang", (params && "lang" in params) ? params.lang : 'en');
        this.resetParam("dark", (params && "dark" in params) ? params.dark : false);
        this.expanded = '';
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
    expanded: string;
    private keyFor(day: DailyPoint): string {
        return (this.weather?.location.id ?? '') + '@' + day.date;
    }
    private hours(date: string): HourlyPoint[] {
        const zone: string = this.weather?.location.timezone ?? 'UTC';
        return (this.weather?.hourly ?? []).filter((hour: HourlyPoint): boolean => DateTimeUtil.dateKey(hour.time, zone) === date);
    }
    valueLine(label: Resource, value: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 12 });
            Row.width('100%');
            Row.accessibilityGroup(true);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.layoutWeight(1);
            Text.fontSize(Tokens.FONT_CAPTION);
            Text.fontColor(Tokens.subInk(this.dark));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.ink(this.dark));
            Text.constraintSize({ maxWidth: '60%' });
        }, Text);
        Text.pop();
        Row.pop();
    }
    detail(day: DailyPoint, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 12 });
            Column.padding(12);
            Column.width('100%');
            Column.borderRadius(Tokens.RADIUS_MD);
            Column.backgroundColor(Tokens.surfaceBg(this.dark));
        }, Column);
        this.valueLine.bind(this)({ "id": 50331846, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, wmoDescription(day.weatherCodeDay, this.lang));
        this.valueLine.bind(this)({ "id": 50331847, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, wmoDescription(day.weatherCodeNight, this.lang));
        this.valueLine.bind(this)({ "id": 50331848, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, day.precipProb === undefined ? '—' : day.precipProb + '%');
        this.valueLine.bind(this)({ "id": 50331849, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, DateTimeUtil.formatHour(day.sunrise, this.weather?.location.timezone ?? 'UTC', this.lang));
        this.valueLine.bind(this)({ "id": 50331850, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, DateTimeUtil.formatHour(day.sunset, this.weather?.location.timezone ?? 'UTC', this.lang));
        this.valueLine.bind(this)({ "id": 50331674, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, day.uvIndexMax === undefined ? '—' : day.uvIndexMax.toString());
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.hours(day.date).length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.scrollable(ScrollDirection.Horizontal);
                        Scroll.width('100%');
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 16 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Repeat<HourlyPoint>(this.hours(day.date), this).each((item: RepeatItem<HourlyPoint>) => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create({ space: 4 });
                                Column.accessibilityGroup(true);
                            }, Column);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(DateTimeUtil.formatHour(item.item.time, this.weather?.location.timezone ?? 'UTC', this.lang));
                                Text.fontSize(Tokens.FONT_CAPTION);
                                Text.fontColor(Tokens.subInk(this.dark));
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(UnitUtil.convertTemp(item.item.temperature, this.unit) + UnitUtil.tempSymbol(this.unit));
                                Text.fontSize(Tokens.FONT_BODY);
                                Text.fontColor(Tokens.ink(this.dark));
                            }, Text);
                            Text.pop();
                            Column.pop();
                        }).key((item: HourlyPoint): string => item.time.toString()).render(isInitialRender);
                    }, Repeat);
                    Row.pop();
                    Scroll.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 8 });
            Column.width('100%');
            Column.padding(Tokens.SPACE_LG);
            Column.alignItems(HorizontalAlign.Start);
            Column.backgroundColor(Tokens.cardBg(this.dark));
            Column.borderRadius(Tokens.RADIUS_LG);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331667, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.ink(this.dark));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if ((this.weather?.daily.length ?? 0) === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331688, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontColor(Tokens.subInk(this.dark));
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
            Repeat<DailyPoint>(this.weather?.daily ?? [], this).each((ri: RepeatItem<DailyPoint>) => {
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.width('100%');
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Button.createWithChild({ type: ButtonType.Normal });
                    Button.width('100%');
                    Button.backgroundColor(Color.Transparent);
                    Button.borderRadius(Tokens.RADIUS_SM);
                    Button.accessibilityGroup(true);
                    Button.accessibilitySelected(this.expanded === this.keyFor(ri.item));
                    Button.accessibilityDescription(this.expanded === this.keyFor(ri.item) ? { "id": 50331844, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : { "id": 50331836, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                    Button.onClick(() => { this.expanded = this.expanded === this.keyFor(ri.item) ? '' : this.keyFor(ri.item); });
                }, Button);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create({ space: 8 });
                    Row.width('100%');
                    Row.padding({ top: 10, bottom: 10 });
                    Row.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create({ space: 4 });
                    Column.alignItems(HorizontalAlign.Start);
                    Column.layoutWeight(1);
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(DateTimeUtil.formatDate(ri.item.date, this.lang));
                    Text.fontSize(Tokens.FONT_BODY);
                    Text.fontColor(Tokens.ink(this.dark));
                    Text.fontWeight(FontWeight.Medium);
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(wmoDescription(ri.item.weatherCodeDay, this.lang));
                    Text.fontSize(Tokens.FONT_CAPTION);
                    Text.fontColor(Tokens.subInk(this.dark));
                }, Text);
                Text.pop();
                Column.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(UnitUtil.convertTemp(ri.item.tempMin, this.unit) + '° / ' +
                        UnitUtil.convertTemp(ri.item.tempMax, this.unit) + UnitUtil.tempSymbol(this.unit));
                    Text.fontSize(Tokens.FONT_BODY);
                    Text.fontColor(Tokens.ink(this.dark));
                    Text.constraintSize({ maxWidth: '45%' });
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(this.expanded === this.keyFor(ri.item) ? '−' : '+');
                    Text.fontSize(20);
                    Text.fontColor(Tokens.accent(this.dark));
                    Text.accessibilityLevel('no');
                }, Text);
                Text.pop();
                Row.pop();
                Button.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (this.expanded === this.keyFor(ri.item)) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.detail.bind(this)(ri.item);
                        });
                    }
                    else {
                        this.ifElseBranchUpdateFunction(1, () => {
                        });
                    }
                }, If);
                If.pop();
                Column.pop();
            }).key((day: DailyPoint): string => this.keyFor(day)).render(isInitialRender);
        }, Repeat);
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
