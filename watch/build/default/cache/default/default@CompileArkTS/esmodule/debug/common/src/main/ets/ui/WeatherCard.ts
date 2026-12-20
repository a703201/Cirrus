if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
import { TemperatureUnit, MaterialTier } from "@bundle:com.Lumio.Cirrus/watch@common/ets/models/Settings";
import { Tokens } from "@bundle:com.Lumio.Cirrus/watch@common/ets/ui/DesignTokens";
import { MaterialUtil } from "@bundle:com.Lumio.Cirrus/watch@common/ets/ui/MaterialUtil";
import { GradientText } from "@bundle:com.Lumio.Cirrus/watch@common/ets/ui/GradientText";
import { wmoIconKey } from "@bundle:com.Lumio.Cirrus/watch@common/ets/models/WmoCode";
import { GestureStage, HeroInteractionState, GestureMapper } from "@bundle:com.Lumio.Cirrus/watch@common/ets/ui/HeroInteraction";
export class WeatherCard extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.initParam("temperature", (params && "temperature" in params) ? params.temperature : 0);
        this.initParam("unit", (params && "unit" in params) ? params.unit : TemperatureUnit.CELSIUS);
        this.initParam("condition", (params && "condition" in params) ? params.condition : '');
        this.initParam("locationName", (params && "locationName" in params) ? params.locationName : '');
        this.initParam("updatedAt", (params && "updatedAt" in params) ? params.updatedAt : '');
        this.initParam("weatherCode", (params && "weatherCode" in params) ? params.weatherCode : 0);
        this.initParam("isDay", (params && "isDay" in params) ? params.isDay : true);
        this.initParam("materialTier", (params && "materialTier" in params) ? params.materialTier : MaterialTier.AUTO);
        this.initParam("high", (params && "high" in params) ? params.high : -999);
        this.initParam("low", (params && "low" in params) ? params.low : -999);
        this.initParam("apparent", (params && "apparent" in params) ? params.apparent : -999);
        this.initParam("dark", (params && "dark" in params) ? params.dark : false);
        this.interaction = new HeroInteractionState();
        this.cardWidth = 1;
        this.cardHeight = 1;
        this.stage = GestureStage.IDLE;
        this.startY = 0;
        this.returnTimer = -1;
        this.pendingDistance = 0;
        this.pendingX = 0;
        this.pendingY = 0;
        this.frameTimer = -1;
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
        this.resetParam("temperature", (params && "temperature" in params) ? params.temperature : 0);
        this.resetParam("unit", (params && "unit" in params) ? params.unit : TemperatureUnit.CELSIUS);
        this.resetParam("condition", (params && "condition" in params) ? params.condition : '');
        this.resetParam("locationName", (params && "locationName" in params) ? params.locationName : '');
        this.resetParam("updatedAt", (params && "updatedAt" in params) ? params.updatedAt : '');
        this.resetParam("weatherCode", (params && "weatherCode" in params) ? params.weatherCode : 0);
        this.resetParam("isDay", (params && "isDay" in params) ? params.isDay : true);
        this.resetParam("materialTier", (params && "materialTier" in params) ? params.materialTier : MaterialTier.AUTO);
        this.resetParam("high", (params && "high" in params) ? params.high : -999);
        this.resetParam("low", (params && "low" in params) ? params.low : -999);
        this.resetParam("apparent", (params && "apparent" in params) ? params.apparent : -999);
        this.resetParam("dark", (params && "dark" in params) ? params.dark : false);
        this.interaction = new HeroInteractionState();
        this.cardWidth = 1;
        this.cardHeight = 1;
    }
    @Param
    readonly temperature: number;
    @Param
    readonly unit: TemperatureUnit;
    @Param
    readonly condition: string;
    @Param
    readonly locationName: ResourceStr;
    @Param
    readonly updatedAt: string;
    @Param
    readonly weatherCode: number;
    @Param
    readonly isDay: boolean;
    @Param
    readonly materialTier: MaterialTier;
    @Param
    readonly high: number;
    @Param
    readonly low: number;
    @Param
    readonly apparent: number;
    @Param
    readonly dark: boolean;
    @Local
    interaction: HeroInteractionState;
    @Local
    cardWidth: number;
    @Local
    cardHeight: number;
    private stage: GestureStage;
    private startY: number;
    private returnTimer: number;
    // 16ms 帧节流：Move 高频事件先缓存，按帧节奏合并成一次状态更新。
    private pendingDistance: number;
    private pendingX: number;
    private pendingY: number;
    private frameTimer: number;
    private convert(v: number): number {
        return this.unit === TemperatureUnit.FAHRENHEIT ? Math.round(v * 9 / 5 + 32) : Math.round(v);
    }
    private tempText(): string {
        return `${this.convert(this.temperature)}°`;
    }
    private iconResource(): Resource {
        return { get id() {
                return typeof __getResourceId__ === "function" ? __getResourceId__(this) : -1;
            }, "type": -1, params: ['common.media.' + wmoIconKey(this.weatherCode, this.isDay)], "bundleName": "com.Lumio.Cirrus", "moduleName": "watch" };
    }
    /**
     * 字色按主题深浅（dark）取，保证在卡片背景上始终可读；
     * isDay 只决定天气图标氛围，不决定数字颜色。
     * GradientText 取首色作实心字色：浅色主题=品牌蓝，深色主题=暖白。
     */
    private tempGradient(): ResourceColor[] {
        return this.dark ? ['#FFFFFF', '#9FC0FF'] : ['#2F6FED', '#111417'];
    }
    /** 光线勾勒：细描边。 */
    private edgeColor(): ResourceColor {
        return this.dark ? '#33FFFFFF' : '#1F2E7CF6';
    }
    /** 光斑中心色：随形变量增强亮度，两位 hex alpha 避免频繁构造对象。 */
    private glowCenterColor(): string {
        const alpha: number = Math.round((0.10 + this.interaction.deformRatio * 0.18) * 255);
        const hex: string = alpha.toString(16).padStart(2, '0');
        return this.dark ? `#${hex}FFFFFF` : `#${hex}2E7CF6`;
    }
    private clearReturnTimer(): void {
        if (this.returnTimer >= 0) {
            clearTimeout(this.returnTimer);
            this.returnTimer = -1;
        }
    }
    private clearFrameTimer(): void {
        if (this.frameTimer >= 0) {
            clearTimeout(this.frameTimer);
            this.frameTimer = -1;
        }
    }
    /** 缓存本帧触点，16ms 内多次 Move 合并成一次 apply，降低 build 重跑频率。 */
    private scheduleGestureUpdate(distance: number, x: number, y: number): void {
        this.pendingDistance = distance;
        this.pendingX = x;
        this.pendingY = y;
        if (this.frameTimer >= 0) {
            return;
        }
        this.frameTimer = setTimeout(() => {
            this.frameTimer = -1;
            const ratio: number = GestureMapper.mapDeform(this.pendingDistance);
            const lightX: number = GestureMapper.normalize(this.pendingX, this.cardWidth);
            const lightY: number = GestureMapper.normalize(this.pendingY, this.cardHeight);
            this.interaction.apply(1 + ratio * 0.018, 1 - ratio * 0.012, this.pendingDistance * 0.22, lightX, lightY, ratio);
        }, 16);
    }
    /** 手指抬起 → 形变与光点按不同节奏收拢（统一 animateTo 320ms Friction）。 */
    private resetInteraction(): void {
        const uiContext: UIContext | undefined = this.getUIContext();
        if (uiContext) {
            uiContext.animateTo({ duration: 320, curve: Curve.Friction }, () => {
                this.interaction.reset();
            });
        }
        else {
            this.interaction.reset();
        }
    }
    /** 四态状态机：回弹中忽略新按压，避免快速连点打断上一轮回弹。 */
    private handleTouch(event: TouchEvent): void {
        switch (event.type) {
            case TouchType.Down: {
                if (this.stage === GestureStage.RETURNING || event.touches.length === 0) {
                    break;
                }
                this.stage = GestureStage.PRESSED;
                this.startY = event.touches[0].windowY;
                break;
            }
            case TouchType.Move: {
                if ((this.stage !== GestureStage.PRESSED && this.stage !== GestureStage.DRAGGING)
                    || event.touches.length === 0) {
                    break;
                }
                this.stage = GestureStage.DRAGGING;
                const distance: number = event.touches[0].windowY - this.startY;
                this.scheduleGestureUpdate(distance, event.touches[0].x, event.touches[0].y);
                break;
            }
            case TouchType.Up:
            case TouchType.Cancel: {
                if (this.stage !== GestureStage.PRESSED && this.stage !== GestureStage.DRAGGING) {
                    break;
                }
                this.stage = GestureStage.RETURNING;
                this.clearFrameTimer();
                this.resetInteraction();
                this.clearReturnTimer();
                this.returnTimer = setTimeout(() => {
                    this.stage = GestureStage.IDLE;
                    this.returnTimer = -1;
                }, 320);
                break;
            }
            default:
                break;
        }
    }
    aboutToDisappear(): void {
        this.clearReturnTimer();
        this.clearFrameTimer();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.width('100%');
            Stack.backgroundColor(Tokens.cardBg(this.dark));
            Stack.radialGradient({
                center: [`${this.interaction.lightX * 100}%`, `${this.interaction.lightY * 100}%`],
                radius: '85%',
                colors: [[this.glowCenterColor(), 0.0], ['#00000000', 1.0]]
            });
            Stack.backgroundBlurStyle(MaterialUtil.cardBlurStyle(this.materialTier));
            Stack.borderRadius(Tokens.RADIUS_XL);
            Stack.border({ width: 1, color: this.edgeColor() });
            Stack.scale({ x: this.interaction.scaleX, y: this.interaction.scaleY });
            Stack.translate({ y: this.interaction.translateY });
            Stack.onTouch((event: TouchEvent) => {
                this.handleTouch(event);
            });
            Stack.onAreaChange((oldValue: Area, newValue: Area) => {
                this.cardWidth = Number(newValue.width);
                this.cardHeight = Number(newValue.height);
            });
            Stack.accessibilityGroup(true);
            Stack.accessibilityText(`${this.tempText()} ${this.condition}`);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 2 });
            Column.width('100%');
            Column.padding({ top: 26, bottom: 26, left: 20, right: 20 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.locationName);
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.ink(this.dark));
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 12 });
            Row.alignItems(VerticalAlign.Center);
            Row.margin({ top: 4 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(this.iconResource());
            Image.width(48);
            Image.height(48);
            Image.fillColor(this.dark ? '#9FC0FF' : '#2F6FED');
        }, Image);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new GradientText(this, {
                        text: this.tempText(),
                        fontSize: Tokens.FONT_DISPLAY,
                        fontWeight: FontWeight.Lighter,
                        colors: this.tempGradient()
                    }, undefined, elmtId, () => { }, { page: "common/src/main/ets/ui/WeatherCard.ets", line: 187, col: 11 });
                    ViewV2.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            text: this.tempText(),
                            fontSize: Tokens.FONT_DISPLAY,
                            fontWeight: FontWeight.Lighter,
                            colors: this.tempGradient()
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        text: this.tempText(),
                        fontSize: Tokens.FONT_DISPLAY,
                        fontWeight: FontWeight.Lighter,
                        colors: this.tempGradient()
                    });
                }
            }, { name: "GradientText" });
        }
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.condition);
            Text.fontSize(Tokens.FONT_BODY + 1);
            Text.fontColor(Tokens.subInk(this.dark));
            Text.letterSpacing(0.3);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.high > -900 && this.low > -900) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 12 });
                        Row.margin({ top: 10 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`↑ ${this.convert(this.high)}°`);
                        Text.fontSize(Tokens.FONT_CAPTION + 1);
                        Text.fontColor(Tokens.subInk(this.dark));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`↓ ${this.convert(this.low)}°`);
                        Text.fontSize(Tokens.FONT_CAPTION + 1);
                        Text.fontColor(Tokens.subInk(this.dark));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.apparent > -900) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(`｜ ${this.convert(this.apparent)}°`);
                                    Text.fontSize(Tokens.FONT_CAPTION + 1);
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
                    Row.pop();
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
            if (this.updatedAt.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.updatedAt);
                        Text.fontSize(11);
                        Text.fontColor(Tokens.subInk(this.dark));
                        Text.margin({ top: 8 });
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
        Column.pop();
        Stack.pop();
    }
    public updateStateVars(params) {
        if (params === undefined) {
            return;
        }
        if ("temperature" in params) {
            this.updateParam("temperature", params.temperature);
        }
        if ("unit" in params) {
            this.updateParam("unit", params.unit);
        }
        if ("condition" in params) {
            this.updateParam("condition", params.condition);
        }
        if ("locationName" in params) {
            this.updateParam("locationName", params.locationName);
        }
        if ("updatedAt" in params) {
            this.updateParam("updatedAt", params.updatedAt);
        }
        if ("weatherCode" in params) {
            this.updateParam("weatherCode", params.weatherCode);
        }
        if ("isDay" in params) {
            this.updateParam("isDay", params.isDay);
        }
        if ("materialTier" in params) {
            this.updateParam("materialTier", params.materialTier);
        }
        if ("high" in params) {
            this.updateParam("high", params.high);
        }
        if ("low" in params) {
            this.updateParam("low", params.low);
        }
        if ("apparent" in params) {
            this.updateParam("apparent", params.apparent);
        }
        if ("dark" in params) {
            this.updateParam("dark", params.dark);
        }
    }
    rerender() {
        this.updateDirtyElements();
    }
}
