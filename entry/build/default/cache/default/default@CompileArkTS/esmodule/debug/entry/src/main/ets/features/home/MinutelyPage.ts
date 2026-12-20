if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
import { Tokens, DateTimeUtil } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { MinutelyPoint } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
export class MinutelyPage extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.initParam("minutely", (params && "minutely" in params) ? params.minutely : undefined);
        this.initParam("summary", (params && "summary" in params) ? params.summary : '');
        this.initParam("dark", (params && "dark" in params) ? params.dark : false);
        this.initParam("timezone", (params && "timezone" in params) ? params.timezone : 'UTC');
        this.initParam("lang", (params && "lang" in params) ? params.lang : 'en');
        this.expanded = false;
        this.selected = 0;
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
        this.resetParam("minutely", (params && "minutely" in params) ? params.minutely : undefined);
        this.resetParam("summary", (params && "summary" in params) ? params.summary : '');
        this.resetParam("dark", (params && "dark" in params) ? params.dark : false);
        this.resetParam("timezone", (params && "timezone" in params) ? params.timezone : 'UTC');
        this.resetParam("lang", (params && "lang" in params) ? params.lang : 'en');
        this.expanded = false;
        this.selected = 0;
    }
    @Param
    readonly minutely: MinutelyPoint[] | undefined;
    @Param
    readonly summary: string;
    @Param
    readonly dark: boolean;
    @Param
    readonly timezone: string;
    @Param
    readonly lang: string;
    @Local
    expanded: boolean;
    @Local
    selected: number;
    private amount(point: MinutelyPoint): string {
        return point.precip + ' mm' + (point.intervalMinutes ? ' / ' + point.intervalMinutes + ' min' : '');
    }
    private active(): MinutelyPoint {
        const points: MinutelyPoint[] = this.minutely ?? [];
        return points.find((point: MinutelyPoint): boolean => point.time === this.selected) ?? points[0];
    }
    private scaleMax(): number {
        const maximum: number = this.maxPrecip();
        if (maximum <= 1) {
            return 1;
        }
        if (maximum <= 5) {
            return 5;
        }
        if (maximum <= 10) {
            return 10;
        }
        return Math.ceil(maximum / 10) * 10;
    }
    private timeLabel(last: boolean): string {
        const points: MinutelyPoint[] = this.minutely ?? [];
        const point: MinutelyPoint | undefined = points[last ? points.length - 1 : 0];
        return point ? DateTimeUtil.formatHour(point.time, this.timezone, this.lang) : '';
    }
    private maxPrecip(): number {
        let m: number = 0;
        const list: MinutelyPoint[] = this.minutely ?? [];
        for (let i = 0; i < list.length; i++) {
            if (list[i].precip > m) {
                m = list[i].precip;
            }
        }
        return m;
    }
    private barHeight(p: number): number {
        if (p <= 0) {
            return 0;
        }
        return Math.max(1, Math.round(64 * p / this.scaleMax()));
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if ((this.minutely?.length ?? 0) > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create({ space: 10 });
                        Column.width('100%');
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331672, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_CAPTION + 1);
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(Tokens.sectionTitle(this.dark));
                        Text.letterSpacing(0.4);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create({ space: 8 });
                        Column.width('100%');
                        Column.padding(14);
                        Column.backgroundColor(Tokens.cardBg(this.dark));
                        Column.borderRadius(Tokens.RADIUS_LG);
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.summary.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(this.summary);
                                    Text.fontSize(Tokens.FONT_CAPTION + 1);
                                    Text.fontColor(Tokens.subInk(this.dark));
                                }, Text);
                                Text.pop();
                            });
                        }
                        else if (this.maxPrecip() <= 0) {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create({ "id": 50331683, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                                    Text.fontSize(Tokens.FONT_CAPTION + 1);
                                    Text.fontColor(Tokens.subInk(this.dark));
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(2, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331837, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_CAPTION);
                        Text.fontColor(Tokens.subInk(this.dark));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(DateTimeUtil.localStamp(this.active().time, this.timezone, this.lang) + '  ·  ' + this.amount(this.active()));
                        Text.fontSize(Tokens.FONT_BODY);
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(Tokens.ink(this.dark));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create();
                        Text.fontSize(Tokens.FONT_CAPTION);
                        Text.fontColor(Tokens.subInk(this.dark));
                    }, Text);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Span.create({ "id": 50331838, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                    }, Span);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Span.create('  0 – ' + this.scaleMax() + ' mm');
                    }, Span);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 3 });
                        Row.width('100%');
                        Row.height(64);
                        Row.alignItems(VerticalAlign.Bottom);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Repeat<MinutelyPoint>(this.minutely ?? [], this).each((ri: RepeatItem<MinutelyPoint>) => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.layoutWeight(1);
                                Column.height(this.barHeight(ri.item.precip));
                                Column.backgroundColor(ri.item.time === this.active().time ? Tokens.ink(this.dark) : Tokens.accent(this.dark));
                                Column.borderRadius(3);
                                Column.accessibilityLevel('no');
                            }, Column);
                            Column.pop();
                        })
                            .key((m: MinutelyPoint) => m.time.toString()).render(isInitialRender);
                    }, Repeat);
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.color(Tokens.hairline(this.dark));
                    }, Divider);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.timeLabel(false));
                        Text.layoutWeight(1);
                        Text.fontSize(Tokens.FONT_CAPTION);
                        Text.fontColor(Tokens.subInk(this.dark));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('mm');
                        Text.fontSize(Tokens.FONT_CAPTION);
                        Text.fontColor(Tokens.subInk(this.dark));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.timeLabel(true));
                        Text.layoutWeight(1);
                        Text.textAlign(TextAlign.End);
                        Text.fontSize(Tokens.FONT_CAPTION);
                        Text.fontColor(Tokens.subInk(this.dark));
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel(this.expanded ? { "id": 50331844, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : { "id": 50331836, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.buttonStyle(ButtonStyleMode.TEXTUAL);
                        Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                        Button.fontColor(Tokens.accent(this.dark));
                        Button.onClick(() => { this.expanded = !this.expanded; });
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.expanded) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Repeat<MinutelyPoint>(this.minutely ?? [], this).each((ri: RepeatItem<MinutelyPoint>) => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Button.createWithChild({ type: ButtonType.Normal });
                                            Button.width('100%');
                                            Button.accessibilityGroup(true);
                                            Button.borderRadius(Tokens.RADIUS_SM);
                                            Button.accessibilitySelected(ri.item.time === this.active().time);
                                            Button.backgroundColor(ri.item.time === this.active().time ? Tokens.surfaceBg(this.dark) : Color.Transparent);
                                            Button.onClick(() => { this.selected = ri.item.time; });
                                        }, Button);
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Row.create({ space: 8 });
                                            Row.width('100%');
                                            Row.padding(8);
                                            Row.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                                        }, Row);
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(DateTimeUtil.formatHour(ri.item.time, this.timezone, this.lang));
                                            Text.fontColor(Tokens.ink(this.dark));
                                            Text.fontSize(Tokens.FONT_BODY);
                                            Text.layoutWeight(1);
                                        }, Text);
                                        Text.pop();
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(this.amount(ri.item));
                                            Text.fontSize(Tokens.FONT_BODY);
                                            Text.fontColor(Tokens.ink(this.dark));
                                            Text.constraintSize({ maxWidth: '65%' });
                                        }, Text);
                                        Text.pop();
                                        Row.pop();
                                        Button.pop();
                                    }).key((point: MinutelyPoint): string => point.time.toString()).render(isInitialRender);
                                }, Repeat);
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
    }
    public updateStateVars(params) {
        if (params === undefined) {
            return;
        }
        if ("minutely" in params) {
            this.updateParam("minutely", params.minutely);
        }
        if ("summary" in params) {
            this.updateParam("summary", params.summary);
        }
        if ("dark" in params) {
            this.updateParam("dark", params.dark);
        }
        if ("timezone" in params) {
            this.updateParam("timezone", params.timezone);
        }
        if ("lang" in params) {
            this.updateParam("lang", params.lang);
        }
    }
    rerender() {
        this.updateDirtyElements();
    }
}
