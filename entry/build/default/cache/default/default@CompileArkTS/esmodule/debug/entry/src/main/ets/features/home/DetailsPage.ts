if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
import { TemperatureUnit, Tokens } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { AirQuality, CurrentWeather } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
export class DetailsPage extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.initParam("current", (params && "current" in params) ? params.current : undefined);
        this.initParam("airQuality", (params && "airQuality" in params) ? params.airQuality : undefined);
        this.initParam("unit", (params && "unit" in params) ? params.unit : TemperatureUnit.CELSIUS);
        this.initParam("dark", (params && "dark" in params) ? params.dark : false);
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
        this.resetParam("current", (params && "current" in params) ? params.current : undefined);
        this.resetParam("airQuality", (params && "airQuality" in params) ? params.airQuality : undefined);
        this.resetParam("unit", (params && "unit" in params) ? params.unit : TemperatureUnit.CELSIUS);
        this.resetParam("dark", (params && "dark" in params) ? params.dark : false);
    }
    @Param
    readonly current: CurrentWeather | undefined;
    @Param
    readonly airQuality: AirQuality | undefined;
    @Param
    readonly unit: TemperatureUnit;
    @Param
    readonly dark: boolean;
    private aqiLabel(): string {
        return this.airQuality?.category ?? '—';
    }
    private measurement(amount: number | undefined, suffix: string): string {
        return amount === undefined || !Number.isFinite(amount) ? '—' : `${Math.round(amount * 10) / 10}${suffix}`;
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 10 });
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331669, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_CAPTION + 1);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.sectionTitle(this.dark));
            Text.letterSpacing(0.4);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.current) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create({ space: 10 });
                        Column.width('100%');
                        Column.padding(16);
                        Column.backgroundColor(Tokens.cardBg(this.dark));
                        Column.borderRadius(Tokens.RADIUS_LG);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 10 });
                    }, Row);
                    this.metric.bind(this)({ "id": 50331671, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, this.measurement(this.current.humidity, '%'));
                    this.metric.bind(this)({ "id": 50331676, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, this.current.windSpeed === undefined ? '—'
                        : `${Math.round(this.current.windSpeed * 10) / 10} km/h`);
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 10 });
                    }, Row);
                    this.metric.bind(this)({ "id": 50331673, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, this.measurement(this.current.pressure, ' hPa'));
                    this.metric.bind(this)({ "id": 50331674, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, this.current.uvIndex === undefined
                        ? '—' : `${this.current.uvIndex}`);
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 10 });
                    }, Row);
                    this.metric.bind(this)({ "id": 50331675, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, this.measurement(this.current.visibility, ' km'));
                    this.metric.bind(this)({ "id": 50331666, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, this.measurement(this.current.cloud, '%'));
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.airQuality) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(this.airQuality.standard ?? '—');
                                    Text.fontSize(Tokens.FONT_CAPTION);
                                    Text.fontColor(Tokens.subInk(this.dark));
                                    Text.width('100%');
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create({ space: 10 });
                                }, Row);
                                this.metric.bind(this)({ "id": 50331665, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, `${this.airQuality.aqi}`);
                                this.metric.bind(this)('PM2.5', this.airQuality.pm25 === undefined ? '—' : `${this.airQuality.pm25} μg/m³`);
                                Row.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create({ space: 10 });
                                }, Row);
                                this.metric.bind(this)('PM10', this.airQuality.pm10 === undefined ? '—' : `${this.airQuality.pm10} μg/m³`);
                                this.metric.bind(this)({ "id": 50331664, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, this.aqiLabel());
                                Row.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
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
    metric(label: Resource | string, value: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 4 });
            Column.padding(12);
            Column.layoutWeight(1);
            Column.borderRadius(Tokens.RADIUS_SM);
            Column.alignItems(HorizontalAlign.Start);
            Column.accessibilityGroup(true);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.fontSize(Tokens.FONT_CAPTION);
            Text.fontColor(Tokens.subInk(this.dark));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.fontSize(Tokens.FONT_HEADLINE + 1);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.ink(this.dark));
        }, Text);
        Text.pop();
        Column.pop();
    }
    public updateStateVars(params) {
        if (params === undefined) {
            return;
        }
        if ("current" in params) {
            this.updateParam("current", params.current);
        }
        if ("airQuality" in params) {
            this.updateParam("airQuality", params.airQuality);
        }
        if ("unit" in params) {
            this.updateParam("unit", params.unit);
        }
        if ("dark" in params) {
            this.updateParam("dark", params.dark);
        }
    }
    rerender() {
        this.updateDirtyElements();
    }
}
