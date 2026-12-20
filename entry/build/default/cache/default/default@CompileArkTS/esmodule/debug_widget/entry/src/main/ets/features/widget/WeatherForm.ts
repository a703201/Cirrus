if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface WeatherForm_Params {
    locationName?: string;
    temperature?: string;
    condition?: string;
    tempMax?: string;
    tempMin?: string;
    updatedAt?: string;
    iconKey?: string;
    locationId?: string;
    stale?: boolean;
    source?: string;
    dark?: boolean;
}
/**
 * 桌面/锁屏服务卡片 UI（P1-7, PRD F08）。
 *
 * 采用 V1 @Component + @LocalStorageProp：Form 通过 LocalStorage 下发 formBindingData，
 * 卡片用 @LocalStorageProp 读取各字段。注意——@LocalStorageProp 在 @ComponentV2 下被禁用
 * （见 build 红线），故本卡片独立使用 V1 组件，不与 App 的 V2 组件混用。
 * 点击卡片经 postCardAction 拉起主 Ability（碰卡软件同款交互）。
 */
const formStorage: LocalStorage = new LocalStorage();
class WeatherForm extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: WeatherForm_Params) {
    }
    updateStateVars(params: WeatherForm_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__locationName.purgeDependencyOnElmtId(rmElmtId);
        this.__temperature.purgeDependencyOnElmtId(rmElmtId);
        this.__condition.purgeDependencyOnElmtId(rmElmtId);
        this.__tempMax.purgeDependencyOnElmtId(rmElmtId);
        this.__tempMin.purgeDependencyOnElmtId(rmElmtId);
        this.__updatedAt.purgeDependencyOnElmtId(rmElmtId);
        this.__iconKey.purgeDependencyOnElmtId(rmElmtId);
        this.__locationId.purgeDependencyOnElmtId(rmElmtId);
        this.__stale.purgeDependencyOnElmtId(rmElmtId);
        this.__source.purgeDependencyOnElmtId(rmElmtId);
        this.__dark.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__locationName.aboutToBeDeleted();
        this.__temperature.aboutToBeDeleted();
        this.__condition.aboutToBeDeleted();
        this.__tempMax.aboutToBeDeleted();
        this.__tempMin.aboutToBeDeleted();
        this.__updatedAt.aboutToBeDeleted();
        this.__iconKey.aboutToBeDeleted();
        this.__locationId.aboutToBeDeleted();
        this.__stale.aboutToBeDeleted();
        this.__source.aboutToBeDeleted();
        this.__dark.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __locationName: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('locationName', '', "locationName");
    get locationName() {
        return this.__locationName.get();
    }
    set locationName(newValue: string) {
        this.__locationName.set(newValue);
    }
    private __temperature: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('temperature', '--', "temperature");
    get temperature() {
        return this.__temperature.get();
    }
    set temperature(newValue: string) {
        this.__temperature.set(newValue);
    }
    private __condition: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('condition', '', "condition");
    get condition() {
        return this.__condition.get();
    }
    set condition(newValue: string) {
        this.__condition.set(newValue);
    }
    private __tempMax: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('tempMax', '', "tempMax");
    get tempMax() {
        return this.__tempMax.get();
    }
    set tempMax(newValue: string) {
        this.__tempMax.set(newValue);
    }
    private __tempMin: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('tempMin', '', "tempMin");
    get tempMin() {
        return this.__tempMin.get();
    }
    set tempMin(newValue: string) {
        this.__tempMin.set(newValue);
    }
    private __updatedAt: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('updatedAt', '', "updatedAt");
    get updatedAt() {
        return this.__updatedAt.get();
    }
    set updatedAt(newValue: string) {
        this.__updatedAt.set(newValue);
    }
    private __iconKey: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('iconKey', '', "iconKey");
    get iconKey() {
        return this.__iconKey.get();
    }
    set iconKey(newValue: string) {
        this.__iconKey.set(newValue);
    }
    private __locationId: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('locationId', '', "locationId");
    get locationId() {
        return this.__locationId.get();
    }
    set locationId(newValue: string) {
        this.__locationId.set(newValue);
    }
    private __stale: ObservedPropertyAbstractPU<boolean> = this.createLocalStorageProp<boolean>('stale', false, "stale");
    get stale() {
        return this.__stale.get();
    }
    set stale(newValue: boolean) {
        this.__stale.set(newValue);
    }
    private __source: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('source', '', "source");
    get source() {
        return this.__source.get();
    }
    set source(newValue: string) {
        this.__source.set(newValue);
    }
    private __dark: ObservedPropertyAbstractPU<boolean> = this.createLocalStorageProp<boolean>('dark', false, "dark");
    get dark() {
        return this.__dark.get();
    }
    set dark(newValue: boolean) {
        this.__dark.set(newValue);
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 6 });
            Column.width('100%');
            Column.height('100%');
            Column.padding(14);
            Column.justifyContent(FlexAlign.Center);
            Column.backgroundColor(this.dark ? '#17202D' : '#F4F8FD');
            Column.borderRadius(16);
            Column.onClick(() => {
                postCardAction(this, {
                    action: 'router',
                    abilityName: 'EntryAbility',
                    params: { targetPage: this.locationId ? 'pages/Index' : 'Locations', locationId: this.locationId }
                });
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.locationName || (this.locationId === 'current' ? { "id": 50331661, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : ''));
            Text.fontSize(12);
            Text.fontColor(this.dark ? '#C6CDD8' : '#465268');
            Text.layoutWeight(1);
            Text.maxLines(1);
            Text.textAlign(TextAlign.Start);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.updatedAt);
            Text.fontSize(10);
            Text.fontColor(this.dark ? '#C6CDD8' : '#465268');
            Text.maxLines(1);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 10 });
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.iconKey) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ get id() {
                                return typeof __getResourceId__ === "function" ? __getResourceId__(this) : -1;
                            }, "type": -1, params: ['common.media.' + this.iconKey], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Image.width(34);
                        Image.height(34);
                        Image.fillColor('#3B82F6');
                    }, Image);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.temperature);
            Text.fontSize(34);
            Text.fontWeight(FontWeight.Lighter);
            Text.fontColor(this.dark ? '#FFFFFF' : '#1A1A1A');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 3 });
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.condition);
            Text.fontSize(13);
            Text.fontColor(this.dark ? '#C6CDD8' : '#4A4A4A');
            Text.maxLines(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 6 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.tempMax) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.tempMax);
                        Text.fontSize(11);
                        Text.fontColor(this.dark ? '#C6CDD8' : '#526171');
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
            if (this.tempMin) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.tempMin);
                        Text.fontSize(11);
                        Text.fontColor(this.dark ? '#C6CDD8' : '#526171');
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
        Column.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.stale) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331834, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(11);
                        Text.fontColor(this.dark ? '#F0C36A' : '#8D4A00');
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
            if (this.source.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.source);
                        Text.fontSize(11);
                        Text.fontColor(this.dark ? '#C6CDD8' : '#526171');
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
            if (this.locationId.length > 0 && this.temperature === '--') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331833, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(12);
                        Text.fontColor(this.dark ? '#FFFFFF' : '#1A1A1A');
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
            if (this.locationId.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331832, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(14);
                        Text.fontColor(this.dark ? '#FFFFFF' : '#1A1A1A');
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
    rerender() {
        this.updateDirtyElements();
    }
    public __resetStateVarsOnReuse__Internal(params: Object): void {
        this.__locationName.resetSource();
        this.__temperature.resetSource();
        this.__condition.resetSource();
        this.__tempMax.resetSource();
        this.__tempMin.resetSource();
        this.__updatedAt.resetSource();
        this.__iconKey.resetSource();
        this.__locationId.resetSource();
        this.__stale.resetSource();
        this.__source.resetSource();
        this.__dark.resetSource();
    }
    static getEntryName(): string {
        return "WeatherForm";
    }
}
ViewStackProcessor.StartGetAccessRecordingFor(ViewStackProcessor.AllocateNewElmetIdForNextComponent());
loadEtsCard(new WeatherForm(undefined, {}, formStorage), "com.Lumio.Cirrus/entry/ets/features/widget/WeatherForm");
ViewStackProcessor.StopGetAccessRecording();
