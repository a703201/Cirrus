if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
import { QWeatherSource, QWeatherConfig } from "@bundle:com.Lumio.Cirrus/entry@data/ets/data/Index";
import { Tokens } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { appStore } from "@bundle:com.Lumio.Cirrus/entry/ets/store/AppStore";
import { themeModel } from "@bundle:com.Lumio.Cirrus/entry/ets/store/ThemeModel";
export class QWeatherConfigPage extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.initParam("pageStack", (params && "pageStack" in params) ? params.pageStack : new NavPathStack());
        this.hostInput = '';
        this.tokenInput = '';
        this.tokenVisible = false;
        this.verifying = false;
        this.errorMessage = '';
        this.active = false;
        this.operationId = 0;
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
        this.resetParam("pageStack", (params && "pageStack" in params) ? params.pageStack : new NavPathStack());
        this.hostInput = '';
        this.tokenInput = '';
        this.tokenVisible = false;
        this.verifying = false;
        this.errorMessage = '';
    }
    @Param
    readonly pageStack: NavPathStack;
    @Local
    hostInput: string;
    @Local
    tokenInput: string;
    @Local
    tokenVisible: boolean;
    @Local
    verifying: boolean;
    @Local
    errorMessage: ResourceStr;
    private active: boolean;
    private operationId: number;
    aboutToAppear(): void {
        this.active = true;
        this.hostInput = appStore.settings.qweatherApiHost;
        this.tokenInput = appStore.settings.qweatherAccessToken;
    }
    aboutToDisappear(): void {
        this.active = false;
        this.operationId++;
        this.tokenInput = '';
    }
    private dark(): boolean {
        return themeModel.resolveDark();
    }
    private async saveCredentials(): Promise<void> {
        if (this.verifying) {
            return;
        }
        const host: string = this.hostInput.trim().toLowerCase();
        const token: string = this.tokenInput.trim();
        this.errorMessage = '';
        if (!QWeatherSource.isValidModernHost(host)) {
            this.errorMessage = { "id": 50331805, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
            return;
        }
        if (token.length === 0) {
            this.errorMessage = { "id": 50331807, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
            return;
        }
        const tokenStatus: string = QWeatherConfig.tokenStatus(token);
        if (tokenStatus !== 'ready') {
            this.errorMessage = tokenStatus === 'expired' ? { "id": 50331824, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : { "id": 50331825, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
            return;
        }
        const operationId: number = ++this.operationId;
        this.verifying = true;
        try {
            const verified: boolean = await QWeatherSource.verifyModern(host, token);
            if (!this.active || operationId !== this.operationId) {
                return;
            }
            if (!verified) {
                this.errorMessage = { "id": 50331736, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
                return;
            }
            await appStore.updateSettings({ qweatherApiHost: host, qweatherAccessToken: token, sourceId: 'qweather' });
            if (this.active && operationId === this.operationId) {
                this.getUIContext().getPromptAction().showToast({ message: { "id": 50331811, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
                this.pageStack.pop();
            }
        }
        catch (_) {
            if (this.active && operationId === this.operationId) {
                this.errorMessage = { "id": 50331829, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
            }
        }
        finally {
            if (this.active && operationId === this.operationId) {
                this.verifying = false;
            }
        }
    }
    private async clearCredentials(): Promise<void> {
        if (this.verifying) {
            return;
        }
        this.verifying = true;
        try {
            await appStore.updateSettings({ qweatherApiHost: '', qweatherAccessToken: '', qweatherApiKey: '' });
            if (this.active) {
                this.hostInput = '';
                this.tokenInput = '';
                this.getUIContext().getPromptAction().showToast({ message: { "id": 50331809, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
                this.pageStack.pop();
            }
        }
        catch (_) {
            if (this.active) {
                this.errorMessage = { "id": 50331829, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
            }
        }
        finally {
            this.verifying = false;
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor(Tokens.surfaceBg(this.dark()));
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 16 });
            Column.width('100%');
            Column.padding({ top: 60, left: 16, right: 16, bottom: 32 });
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331810, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_BODY);
            Text.lineHeight(22);
            Text.fontColor(Tokens.subInk(this.dark()));
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 12 });
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor(Tokens.cardBg(this.dark()));
            Column.borderRadius(Tokens.RADIUS_LG);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331822, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.ink(this.dark()));
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: { "id": 50331804, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, text: this.hostInput });
            TextInput.type(InputType.Normal);
            TextInput.maxLength(253);
            TextInput.enabled(!this.verifying);
            TextInput.accessibilityText({ "id": 50331822, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            TextInput.onChange((text: string) => {
                this.hostInput = text;
            });
            TextInput.width('100%');
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331826, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.ink(this.dark()));
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: { "id": 50331808, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, text: this.tokenInput });
            TextInput.type(this.tokenVisible ? InputType.Normal : InputType.Password);
            TextInput.maxLength(4096);
            TextInput.enabled(!this.verifying);
            TextInput.accessibilityText({ "id": 50331826, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            TextInput.onChange((text: string) => {
                this.tokenInput = text;
            });
            TextInput.layoutWeight(1);
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.tokenVisible ? { "id": 50331802, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : { "id": 50331803, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Button.onClick(() => {
                this.tokenVisible = !this.tokenVisible;
            });
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331823, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_CAPTION);
            Text.fontColor(Tokens.subInk(this.dark()));
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.errorMessage !== '') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.errorMessage);
                        Text.fontSize(Tokens.FONT_BODY);
                        Text.fontColor(Tokens.danger(this.dark()));
                        Text.width('100%');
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
            if (this.verifying) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.width(24);
                        LoadingProgress.height(24);
                        LoadingProgress.color(Tokens.accent(this.dark()));
                    }, LoadingProgress);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331827, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_BODY);
                        Text.fontColor(Tokens.subInk(this.dark()));
                    }, Text);
                    Text.pop();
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
            Row.create({ space: 10 });
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (appStore.settings.qweatherApiHost.length > 0 ||
                appStore.settings.qweatherAccessToken.length > 0 || appStore.settings.qweatherApiKey.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331652, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.layoutWeight(1);
                        Button.enabled(!this.verifying);
                        Button.onClick(() => {
                            this.clearCredentials();
                        });
                    }, Button);
                    Button.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel({ "id": 50331656, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Button.layoutWeight(1);
            Button.enabled(!this.verifying);
            Button.onClick(() => {
                this.saveCredentials();
            });
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
        Scroll.pop();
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
