if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
import bundleManager from "@ohos:bundle.bundleManager";
import { rdbStore } from "@bundle:com.Lumio.Cirrus/entry@data/ets/data/Index";
import { uiState } from "@bundle:com.Lumio.Cirrus/entry/ets/store/UiState";
import { appStore } from "@bundle:com.Lumio.Cirrus/entry/ets/store/AppStore";
import { Tokens } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { themeModel } from "@bundle:com.Lumio.Cirrus/entry/ets/store/ThemeModel";
export class PrivacyView extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.initParam("pageStack", (params && "pageStack" in params) ? params.pageStack : new NavPathStack());
        this.confirming = false;
        this.busy = false;
        this.failed = false;
        this.cacheSize = '—';
        this.version = '';
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
        this.resetParam("pageStack", (params && "pageStack" in params) ? params.pageStack : new NavPathStack());
        this.confirming = false;
        this.busy = false;
        this.failed = false;
        this.cacheSize = '—';
        this.version = '';
    }
    @Param
    readonly pageStack: NavPathStack;
    @Local
    confirming: boolean;
    @Local
    busy: boolean;
    @Local
    failed: boolean;
    @Local
    cacheSize: string;
    @Local
    version: string;
    aboutToAppear(): void {
        this.updateBytes();
        try {
            this.version = bundleManager.getBundleInfoForSelfSync(bundleManager.BundleFlag.GET_BUNDLE_INFO_DEFAULT).versionName;
        }
        catch (_) {
            this.version = '';
        }
    }
    private async updateBytes(): Promise<void> {
        try {
            const bytes: number = await rdbStore.cacheBytes();
            this.cacheSize = bytes < 1024 ? bytes + ' B' : (bytes / 1024).toFixed(1) + ' KiB';
        }
        catch (_) {
            this.cacheSize = '—';
        }
    }
    private async clear(all: boolean): Promise<void> {
        if (this.busy || (all && !this.confirming)) {
            return;
        }
        this.busy = true;
        this.failed = false;
        try {
            if (all) {
                await appStore.clearLocalData();
                uiState.tabIndex = 0;
                this.pageStack.clear();
            }
            else {
                await rdbStore.clearLocal(false);
            }
        }
        catch (_) {
            this.failed = true;
        }
        finally {
            this.confirming = false;
            this.busy = false;
            if (!all || this.failed) {
                await this.updateBytes();
            }
        }
    }
    controls(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 12 });
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(Tokens.cardBg(this.dark()));
            Column.borderRadius(Tokens.RADIUS_LG);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331858, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.layoutWeight(1);
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontColor(Tokens.ink(this.dark()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.cacheSize);
            Text.fontColor(Tokens.subInk(this.dark()));
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel({ "id": 50331857, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Button.enabled(!this.busy && !this.confirming);
            Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
            Button.onClick(() => { this.clear(false); });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331721, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontColor(Tokens.subInk(this.dark()));
            Text.fontSize(Tokens.FONT_CAPTION);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.confirming) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331651, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.enabled(!this.busy);
                        Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                        Button.onClick(() => { this.confirming = false; });
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331845, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.backgroundColor('#B3261E');
                        Button.fontColor(Color.White);
                        Button.enabled(!this.busy);
                        Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                        Button.onClick(() => { this.clear(true); });
                    }, Button);
                    Button.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331860, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.enabled(!this.busy);
                        Button.buttonStyle(ButtonStyleMode.TEXTUAL);
                        Button.fontColor(Tokens.danger(this.dark()));
                        Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                        Button.onClick(() => { this.confirming = true; });
                    }, Button);
                    Button.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.busy) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.width(28);
                        LoadingProgress.height(28);
                    }, LoadingProgress);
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
            if (this.failed) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331859, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontColor(Tokens.danger(this.dark()));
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
    }
    private dark(): boolean {
        return themeModel.resolveDark();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 12 });
            Column.padding({ top: 12, left: 16, right: 16, bottom: 24 });
            Column.width('100%');
            Column.height('100%');
            Column.alignItems(HorizontalAlign.Start);
            Column.geometryTransition('geo-privacy');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.layoutWeight(1);
            Scroll.width('100%');
            Scroll.scrollBar(BarState.Auto);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 12 });
            Column.width('100%');
        }, Column);
        this.controls.bind(this)();
        this.dataFlowCard.bind(this)();
        this.permissionsCard.bind(this)();
        this.thirdPartyCard.bind(this)();
        this.policyCard.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create();
            Text.fontColor(Tokens.subInk(this.dark()));
        }, Text);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Span.create({ "id": 50331648, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        }, Span);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Span.create('  ' + this.version);
        }, Span);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331703, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_CAPTION);
            Text.fontColor(Tokens.sectionTitle(this.dark()));
            Text.textAlign(TextAlign.Center);
            Text.width('100%');
        }, Text);
        Text.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    dataFlowCard(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 10 });
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(Tokens.cardBg(this.dark()));
            Column.borderRadius(Tokens.RADIUS_LG);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331692, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.ink(this.dark()));
        }, Text);
        Text.pop();
        this.itemRow.bind(this)({ "id": 50331698, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331697, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        this.itemRow.bind(this)({ "id": 50331694, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331693, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        this.itemRow.bind(this)({ "id": 50331702, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331701, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        this.itemRow.bind(this)({ "id": 50331700, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331699, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        Column.pop();
    }
    permissionsCard(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 10 });
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(Tokens.cardBg(this.dark()));
            Column.borderRadius(Tokens.RADIUS_LG);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331710, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.ink(this.dark()));
        }, Text);
        Text.pop();
        this.itemRow.bind(this)({ "id": 50331705, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331704, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        this.itemRow.bind(this)({ "id": 50331707, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331706, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        this.itemRow.bind(this)({ "id": 50331709, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331708, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        Column.pop();
    }
    thirdPartyCard(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 10 });
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(Tokens.cardBg(this.dark()));
            Column.borderRadius(Tokens.RADIUS_LG);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331726, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.ink(this.dark()));
        }, Text);
        Text.pop();
        this.itemRow.bind(this)({ "id": 50331725, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331724, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        this.itemRow.bind(this)({ "id": 50331728, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331727, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        Column.pop();
    }
    policyCard(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 10 });
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(Tokens.cardBg(this.dark()));
            Column.borderRadius(Tokens.RADIUS_LG);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331723, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.ink(this.dark()));
        }, Text);
        Text.pop();
        this.itemRow.bind(this)({ "id": 50331712, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331711, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        this.itemRow.bind(this)({ "id": 50331718, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331717, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        this.itemRow.bind(this)({ "id": 50331716, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, { "id": 50331715, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
        Column.pop();
    }
    itemRow(label: Resource, body: Resource, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 2 });
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
            Column.accessibilityGroup(true);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.fontSize(Tokens.FONT_CAPTION + 1);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.ink(this.dark()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(body);
            Text.fontSize(Tokens.FONT_CAPTION);
            Text.fontColor(Tokens.subInk(this.dark()));
        }, Text);
        Text.pop();
        Column.pop();
    }
    public updateStateVars(params) {
        if (params === undefined) {
            return;
        }
        if ("pageStack" in params) {
            this.updateParam("pageStack", params.pageStack);
        }
    }
    rerender() {
        this.updateDirtyElements();
    }
}
