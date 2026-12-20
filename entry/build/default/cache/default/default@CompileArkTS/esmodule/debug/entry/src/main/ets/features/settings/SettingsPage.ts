if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
import { TemperatureUnit, ThemeMode, MaterialTier, Tokens } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { AppSettings } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { listAllSources } from "@bundle:com.Lumio.Cirrus/entry@data/ets/data/Index";
import type { WeatherSource } from "@bundle:com.Lumio.Cirrus/entry@data/ets/data/Index";
import { appStore } from "@bundle:com.Lumio.Cirrus/entry/ets/store/AppStore";
import { themeModel } from "@bundle:com.Lumio.Cirrus/entry/ets/store/ThemeModel";
export class SettingsPage extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.initParam("pageStack", (params && "pageStack" in params) ? params.pageStack : new NavPathStack());
        this.saving = false;
        this.saveError = false;
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
        this.resetParam("pageStack", (params && "pageStack" in params) ? params.pageStack : new NavPathStack());
        this.saving = false;
        this.saveError = false;
    }
    @Param
    readonly pageStack: NavPathStack;
    @Local
    saving: boolean;
    @Local
    saveError: boolean;
    private openKeyDialog(): void {
        this.pageStack.pushPath({ name: 'QWeatherConfig' });
    }
    private async saveSettings(patch: Partial<AppSettings>): Promise<void> {
        if (this.saving) {
            return;
        }
        this.saving = true;
        this.saveError = false;
        try {
            await appStore.updateSettings(patch);
        }
        catch (_) {
            this.saveError = true;
        }
        finally {
            this.saving = false;
        }
    }
    private async setNotifications(enabled: boolean): Promise<void> {
        if (this.saving) {
            return;
        }
        this.saving = true;
        this.saveError = false;
        try {
            await appStore.setAlertNotifications(enabled);
        }
        catch (_) {
            this.saveError = true;
        }
        finally {
            this.saving = false;
        }
    }
    private async switchSync(enabled: boolean): Promise<void> {
        if (this.saving) {
            return;
        }
        this.saving = true;
        this.saveError = false;
        try {
            await appStore.setDeviceSync(enabled);
        }
        catch (_) {
            this.saveError = true;
        }
        finally {
            this.saving = false;
        }
    }
    private async chooseSummary(hour: number): Promise<void> {
        if (this.saving) {
            return;
        }
        this.saving = true;
        this.saveError = false;
        try {
            await appStore.setSummaryHour(hour);
        }
        catch (_) {
            this.saveError = true;
        }
        finally {
            this.saving = false;
        }
    }
    private summaryLabel(hour: number): ResourceStr {
        if (hour === 6) {
            return '06:00 – 12:00';
        }
        if (hour === 12) {
            return '12:00 – 18:00';
        }
        if (hour === 18) {
            return '18:00 – 24:00';
        }
        return { "id": 50331854, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
    }
    summaryMenu(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Menu.create();
        }, Menu);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const hour = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    MenuItem.create({ content: this.summaryLabel(hour) });
                    MenuItem.selected(hour === appStore.settings.summaryHour);
                    MenuItem.onClick(() => { this.chooseSummary(hour); });
                }, MenuItem);
                MenuItem.pop();
            };
            this.forEachUpdateFunction(elmtId, [-1, 6, 12, 18], forEachItemGenFunction, (hour: number): string => hour.toString(), false, false);
        }, ForEach);
        ForEach.pop();
        Menu.pop();
    }
    private async setLanguage(lang: string): Promise<void> {
        await this.saveSettings({ language: lang });
    }
    private dk(): boolean {
        return themeModel.resolveDark();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.align(Alignment.TopStart);
            Scroll.scrollBar(BarState.Off);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 20 });
            Column.padding({ top: 24, left: 16, right: 16, bottom: 108 });
            Column.width('100%');
            Column.constraintSize({ maxWidth: 760 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331753, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(30);
            Text.fontWeight(FontWeight.Bold);
            Text.letterSpacing(-0.6);
            Text.fontColor(Tokens.ink(this.dk()));
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.saveError) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331829, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_BODY);
                        Text.fontColor(Tokens.danger(this.dk()));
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
            if (this.saving) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331685, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_CAPTION);
                        Text.fontColor(Tokens.subInk(this.dk()));
                    }, Text);
                    Text.pop();
                });
            }
            // ── 外观 ──
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // ── 外观 ──
            Column.create();
            // ── 外观 ──
            Column.width('100%');
            // ── 外观 ──
            Column.backgroundColor(Tokens.cardBg(this.dk()));
            // ── 外观 ──
            Column.borderRadius(Tokens.RADIUS_LG);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 15, bottom: 15 });
            Row.accessibilityGroup(true);
            Row.focusable(true);
            Row.bindMenu({ builder: this.themeMenu.bind(this) }, { placement: Placement.BottomRight });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331745, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontColor(Tokens.ink(this.dk()));
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.themeLabel());
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.subInk(this.dk()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.fontSize(16);
            Text.fontColor(Tokens.sectionTitle(this.dk()));
            Text.accessibilityLevel('no');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.color(Tokens.hairline(this.dk()));
            Divider.strokeWidth(0.5);
            Divider.margin({ left: 16, right: 16 });
        }, Divider);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 15, bottom: 15 });
            Row.accessibilityGroup(true);
            Row.focusable(true);
            Row.bindMenu({ builder: this.materialMenu.bind(this) }, { placement: Placement.BottomRight });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331741, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontColor(Tokens.ink(this.dk()));
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.materialLabel());
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.subInk(this.dk()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.fontSize(16);
            Text.fontColor(Tokens.sectionTitle(this.dk()));
            Text.accessibilityLevel('no');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.color(Tokens.hairline(this.dk()));
            Divider.strokeWidth(0.5);
            Divider.margin({ left: 16, right: 16 });
        }, Divider);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 15, bottom: 15 });
            Row.accessibilityGroup(true);
            Row.focusable(true);
            Row.bindMenu({ builder: this.unitMenu.bind(this) }, { placement: Placement.BottomRight });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331749, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontColor(Tokens.ink(this.dk()));
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.unitLabel());
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.subInk(this.dk()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.fontSize(16);
            Text.fontColor(Tokens.sectionTitle(this.dk()));
            Text.accessibilityLevel('no');
        }, Text);
        Text.pop();
        Row.pop();
        // ── 外观 ──
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // ── 数据源 ──
            Column.create();
            // ── 数据源 ──
            Column.width('100%');
            // ── 数据源 ──
            Column.backgroundColor(Tokens.cardBg(this.dk()));
            // ── 数据源 ──
            Column.borderRadius(Tokens.RADIUS_LG);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 15, bottom: 15 });
            Row.accessibilityGroup(true);
            Row.focusable(true);
            Row.bindMenu({ builder: this.sourceMenu.bind(this) }, { placement: Placement.BottomRight });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331744, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontColor(Tokens.ink(this.dk()));
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.sourceLabel());
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.subInk(this.dk()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.fontSize(16);
            Text.fontColor(Tokens.sectionTitle(this.dk()));
            Text.accessibilityLevel('no');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (appStore.protectedStorageUnavailable) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331852, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.padding(16);
                        Text.fontColor(Tokens.danger(this.dk()));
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
            Divider.create();
            Divider.color(Tokens.hairline(this.dk()));
            Divider.strokeWidth(0.5);
            Divider.margin({ left: 16, right: 16 });
        }, Divider);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 15, bottom: 15 });
            Row.accessibilityGroup(true);
            Row.onClick(() => {
                this.pageStack.pushPath({ name: 'QWeatherConfig' });
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 3 });
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331812, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontColor(Tokens.ink(this.dk()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(appStore.settings.qweatherApiKey.length > 0 || appStore.settings.qweatherApiHost.length > 0 &&
                appStore.settings.qweatherAccessToken.length > 0
                ? { "id": 50331731, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : { "id": 50331806, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_CAPTION);
            Text.fontColor(Tokens.subInk(this.dk()));
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331654, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.accent(this.dk()));
            Text.padding({ left: 10, right: 4, top: 4, bottom: 4 });
        }, Text);
        Text.pop();
        Row.pop();
        // ── 数据源 ──
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // ── 语言 ──
            Column.create();
            // ── 语言 ──
            Column.width('100%');
            // ── 语言 ──
            Column.backgroundColor(Tokens.cardBg(this.dk()));
            // ── 语言 ──
            Column.borderRadius(Tokens.RADIUS_LG);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 15, bottom: 15 });
            Row.accessibilityGroup(true);
            Row.focusable(true);
            Row.bindMenu({ builder: this.languageMenu.bind(this) }, { placement: Placement.BottomRight });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331739, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontColor(Tokens.ink(this.dk()));
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.languageLabel());
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.subInk(this.dk()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.fontSize(16);
            Text.fontColor(Tokens.sectionTitle(this.dk()));
            Text.accessibilityLevel('no');
        }, Text);
        Text.pop();
        Row.pop();
        // ── 语言 ──
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 16 });
            Column.padding(16);
            Column.width('100%');
            Column.backgroundColor(Tokens.cardBg(this.dk()));
            Column.borderRadius(Tokens.RADIUS_LG);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331842, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.layoutWeight(1);
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.ink(this.dk()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Toggle.create({ type: ToggleType.Switch, isOn: appStore.settings.reduceMotion });
            Toggle.enabled(!this.saving);
            Toggle.accessibilityText({ "id": 50331842, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Toggle.onChange((isOn: boolean) => { this.saveSettings({ reduceMotion: isOn }); });
        }, Toggle);
        Toggle.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 4 });
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331840, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.ink(this.dk()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(appStore.settings.sourceId === 'qweather' ? { "id": 50331841, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : { "id": 50331659, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_CAPTION);
            Text.fontColor(Tokens.subInk(this.dk()));
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Toggle.create({ type: ToggleType.Switch, isOn: appStore.settings.alertNotifications });
            Toggle.enabled(!this.saving && (appStore.settings.alertNotifications || appStore.settings.sourceId === 'qweather'));
            Toggle.accessibilityText({ "id": 50331840, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Toggle.onChange((isOn: boolean) => { this.setNotifications(isOn); });
        }, Toggle);
        Toggle.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.color(Tokens.hairline(this.dk()));
        }, Divider);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 8 });
            Column.alignItems(HorizontalAlign.Start);
            Column.width('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331855, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_BODY);
            Text.fontColor(Tokens.ink(this.dk()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331856, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_CAPTION);
            Text.fontColor(Tokens.subInk(this.dk()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.summaryLabel(appStore.settings.summaryHour));
            Button.buttonStyle(ButtonStyleMode.NORMAL);
            Button.enabled(!this.saving);
            Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
            Button.bindMenu({ builder: this.summaryMenu.bind(this) }, { placement: Placement.BottomRight });
        }, Button);
        Button.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (appStore.backgroundError) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331853, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontColor(Tokens.danger(this.dk()));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331816, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.onClick(() => { appStore.reconcileBackground(); });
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
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 10 });
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
            Column.padding(16);
            Column.backgroundColor(Tokens.cardBg(this.dk()));
            Column.borderRadius(Tokens.RADIUS_LG);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331702, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontColor(Tokens.ink(this.dk()));
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Toggle.create({ type: ToggleType.Switch, isOn: appStore.settings.deviceSyncEnabled });
            Toggle.enabled(!this.saving);
            Toggle.accessibilityText({ "id": 50331702, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Toggle.onChange((enabled: boolean) => { this.switchSync(enabled); });
        }, Toggle);
        Toggle.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331701, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_CAPTION);
            Text.fontColor(Tokens.subInk(this.dk()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (appStore.settings.deviceSyncEnabled && appStore.syncUnavailable) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331862, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_CAPTION);
                        Text.fontColor(Tokens.danger(this.dk()));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331816, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.onClick(() => { appStore.retrySync(); });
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
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // ── 更多（入口页）──
            Column.create();
            // ── 更多（入口页）──
            Column.width('100%');
            // ── 更多（入口页）──
            Column.backgroundColor(Tokens.cardBg(this.dk()));
            // ── 更多（入口页）──
            Column.borderRadius(Tokens.RADIUS_LG);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 15, bottom: 15 });
            Row.accessibilityGroup(true);
            Row.geometryTransition('geo-locations');
            Row.onClick(() => {
                this.pageStack.pushPath({ name: 'Locations' });
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331752, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontColor(Tokens.ink(this.dk()));
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.fontSize(16);
            Text.fontColor(Tokens.sectionTitle(this.dk()));
            Text.accessibilityLevel('no');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.color(Tokens.hairline(this.dk()));
            Divider.strokeWidth(0.5);
            Divider.margin({ left: 16, right: 16 });
        }, Divider);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 15, bottom: 15 });
            Row.accessibilityGroup(true);
            Row.geometryTransition('geo-privacy');
            Row.onClick(() => {
                this.pageStack.pushPath({ name: 'Privacy' });
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331742, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_HEADLINE);
            Text.fontColor(Tokens.ink(this.dk()));
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.fontSize(16);
            Text.fontColor(Tokens.sectionTitle(this.dk()));
            Text.accessibilityLevel('no');
        }, Text);
        Text.pop();
        Row.pop();
        // ── 更多（入口页）──
        Column.pop();
        Column.pop();
        Scroll.pop();
    }
    sourceMenu(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Menu.create();
        }, Menu);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const src = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    MenuItem.create({
                        content: src.needApiKey && !src.isAvailable()
                            ? { "id": 50331738, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : src.displayName
                    });
                    MenuItem.selected(src.id === appStore.settings.sourceId);
                    MenuItem.onClick(() => {
                        if (!src.isAvailable()) {
                            this.openKeyDialog();
                            return;
                        }
                        this.saveSettings({ sourceId: src.id });
                    });
                }, MenuItem);
                MenuItem.pop();
            };
            this.forEachUpdateFunction(elmtId, listAllSources(), forEachItemGenFunction, (src: WeatherSource) => src.id, false, false);
        }, ForEach);
        ForEach.pop();
        Menu.pop();
    }
    unitMenu(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Menu.create();
        }, Menu);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: { "id": 50331754, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
            MenuItem.selected(appStore.settings.temperatureUnit === TemperatureUnit.CELSIUS);
            MenuItem.onClick(() => {
                this.saveSettings({ temperatureUnit: TemperatureUnit.CELSIUS });
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: { "id": 50331755, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
            MenuItem.selected(appStore.settings.temperatureUnit === TemperatureUnit.FAHRENHEIT);
            MenuItem.onClick(() => {
                this.saveSettings({ temperatureUnit: TemperatureUnit.FAHRENHEIT });
            });
        }, MenuItem);
        MenuItem.pop();
        Menu.pop();
    }
    themeMenu(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Menu.create();
        }, Menu);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: { "id": 50331746, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
            MenuItem.selected(appStore.settings.theme === ThemeMode.AUTO);
            MenuItem.onClick(() => {
                this.saveSettings({ theme: ThemeMode.AUTO });
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: { "id": 50331748, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
            MenuItem.selected(appStore.settings.theme === ThemeMode.LIGHT);
            MenuItem.onClick(() => {
                this.saveSettings({ theme: ThemeMode.LIGHT });
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: { "id": 50331747, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
            MenuItem.selected(appStore.settings.theme === ThemeMode.DARK);
            MenuItem.onClick(() => {
                this.saveSettings({ theme: ThemeMode.DARK });
            });
        }, MenuItem);
        MenuItem.pop();
        Menu.pop();
    }
    materialMenu(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Menu.create();
        }, Menu);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: { "id": 50331679, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
            MenuItem.selected(appStore.settings.materialLevel === MaterialTier.AUTO);
            MenuItem.onClick(() => {
                this.saveSettings({ materialLevel: MaterialTier.AUTO });
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: { "id": 50331680, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
            MenuItem.selected(appStore.settings.materialLevel === MaterialTier.EXQUISITE);
            MenuItem.onClick(() => {
                this.saveSettings({ materialLevel: MaterialTier.EXQUISITE });
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: { "id": 50331681, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
            MenuItem.selected(appStore.settings.materialLevel === MaterialTier.GENTLE);
            MenuItem.onClick(() => {
                this.saveSettings({ materialLevel: MaterialTier.GENTLE });
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: { "id": 50331682, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
            MenuItem.selected(appStore.settings.materialLevel === MaterialTier.SMOOTH);
            MenuItem.onClick(() => {
                this.saveSettings({ materialLevel: MaterialTier.SMOOTH });
            });
        }, MenuItem);
        MenuItem.pop();
        Menu.pop();
    }
    languageMenu(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Menu.create();
        }, Menu);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: { "id": 50331740, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
            MenuItem.selected(appStore.settings.language === 'system');
            MenuItem.onClick(() => {
                this.setLanguage('system');
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: '中文' });
            MenuItem.selected(appStore.settings.language === 'zh-CN');
            MenuItem.onClick(() => {
                this.setLanguage('zh-CN');
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: 'English' });
            MenuItem.selected(appStore.settings.language === 'en');
            MenuItem.onClick(() => {
                this.setLanguage('en');
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: 'Français' });
            MenuItem.selected(appStore.settings.language === 'fr-FR');
            MenuItem.onClick(() => {
                this.setLanguage('fr-FR');
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: '日本語' });
            MenuItem.selected(appStore.settings.language === 'ja-JP');
            MenuItem.onClick(() => {
                this.setLanguage('ja-JP');
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: '한국어' });
            MenuItem.selected(appStore.settings.language === 'ko-KR');
            MenuItem.onClick(() => {
                this.setLanguage('ko-KR');
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: 'Español' });
            MenuItem.selected(appStore.settings.language === 'es-ES');
            MenuItem.onClick(() => {
                this.setLanguage('es-ES');
            });
        }, MenuItem);
        MenuItem.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            MenuItem.create({ content: 'Deutsch' });
            MenuItem.selected(appStore.settings.language === 'de-DE');
            MenuItem.onClick(() => {
                this.setLanguage('de-DE');
            });
        }, MenuItem);
        MenuItem.pop();
        Menu.pop();
    }
    private sourceLabel(): string {
        const list: WeatherSource[] = listAllSources();
        const found: WeatherSource | undefined = list.find((s: WeatherSource) => s.id === appStore.settings.sourceId);
        return found ? found.displayName : '';
    }
    private unitLabel(): Resource {
        return appStore.settings.temperatureUnit === TemperatureUnit.CELSIUS
            ? { "id": 50331754, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : { "id": 50331755, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
    }
    private themeLabel(): Resource {
        if (appStore.settings.theme === ThemeMode.LIGHT) {
            return { "id": 50331748, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
        }
        if (appStore.settings.theme === ThemeMode.DARK) {
            return { "id": 50331747, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
        }
        return { "id": 50331746, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
    }
    private materialLabel(): Resource {
        if (appStore.settings.materialLevel === MaterialTier.EXQUISITE) {
            return { "id": 50331680, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
        }
        if (appStore.settings.materialLevel === MaterialTier.GENTLE) {
            return { "id": 50331681, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
        }
        if (appStore.settings.materialLevel === MaterialTier.SMOOTH) {
            return { "id": 50331682, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
        }
        return { "id": 50331679, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
    }
    private languageLabel(): ResourceStr {
        switch (appStore.settings.language) {
            case 'zh-CN':
                return '中文';
            case 'en':
                return 'English';
            case 'fr-FR':
                return 'Français';
            case 'ja-JP':
                return '日本語';
            case 'ko-KR':
                return '한국어';
            case 'es-ES':
                return 'Español';
            case 'de-DE':
                return 'Deutsch';
            default:
                return { "id": 50331740, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
        }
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
