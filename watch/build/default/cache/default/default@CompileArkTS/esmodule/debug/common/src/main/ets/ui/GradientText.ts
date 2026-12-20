if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
export class GradientText extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.initParam("text", (params && "text" in params) ? params.text : '');
        this.initParam("fontSize", (params && "fontSize" in params) ? params.fontSize : 72);
        this.initParam("fontWeight", (params && "fontWeight" in params) ? params.fontWeight : FontWeight.Lighter);
        this.initParam("colors", (params && "colors" in params) ? params.colors : ['#F59E0B', '#3B82F6']);
        this.initParam("flip", (params && "flip" in params) ? params.flip : true);
        this.flipTransition = new NumericTextTransition({ enableBlur: true });
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
        this.resetParam("text", (params && "text" in params) ? params.text : '');
        this.resetParam("fontSize", (params && "fontSize" in params) ? params.fontSize : 72);
        this.resetParam("fontWeight", (params && "fontWeight" in params) ? params.fontWeight : FontWeight.Lighter);
        this.resetParam("colors", (params && "colors" in params) ? params.colors : ['#F59E0B', '#3B82F6']);
        this.resetParam("flip", (params && "flip" in params) ? params.flip : true);
    }
    @Param
    readonly text: string;
    @Param
    readonly fontSize: number;
    @Param
    readonly fontWeight: FontWeight;
    @Param
    readonly colors: ResourceColor[];
    @Param
    readonly flip: boolean;
    // 翻牌 transition 复用同一实例，避免 build 重跑时反复 new 卡在 blur 中间态。
    private flipTransition: NumericTextTransition;
    /** 主色 = colors 首色；单色实心填充，规避 shaderStyle 真机描边 bug。 */
    private inkColor(): ResourceColor {
        return this.colors.length > 0 ? this.colors[0] : '#111417';
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.text);
            Text.fontSize(this.fontSize);
            Text.fontWeight(this.fontWeight);
            Text.fontColor(this.inkColor());
            Text.contentTransition(this.flip ? this.flipTransition : undefined);
        }, Text);
        Text.pop();
    }
    public updateStateVars(params) {
        if (params === undefined) {
            return;
        }
        if ("text" in params) {
            this.updateParam("text", params.text);
        }
        if ("fontSize" in params) {
            this.updateParam("fontSize", params.fontSize);
        }
        if ("fontWeight" in params) {
            this.updateParam("fontWeight", params.fontWeight);
        }
        if ("colors" in params) {
            this.updateParam("colors", params.colors);
        }
        if ("flip" in params) {
            this.updateParam("flip", params.flip);
        }
    }
    rerender() {
        this.updateDirtyElements();
    }
}
