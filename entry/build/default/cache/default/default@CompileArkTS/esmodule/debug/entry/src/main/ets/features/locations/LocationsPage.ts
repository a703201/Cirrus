if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
import { locationSubtitle, locationTitle, Tokens } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { LocationInfo } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { appStore } from "@bundle:com.Lumio.Cirrus/entry/ets/store/AppStore";
import { themeModel } from "@bundle:com.Lumio.Cirrus/entry/ets/store/ThemeModel";
export class LocationsPage extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.query = '';
        this.initParam("compact", (params && "compact" in params) ? params.compact : false);
        this.searched = false;
        this.operationError = false;
        this.busy = false;
        this.pendingDelete = '';
        this.editingId = '';
        this.editedName = '';
        this.searchTimer = -1;
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
        this.query = '';
        this.resetParam("compact", (params && "compact" in params) ? params.compact : false);
        this.searched = false;
        this.operationError = false;
        this.busy = false;
        this.pendingDelete = '';
        this.editingId = '';
        this.editedName = '';
    }
    @Local
    query: string;
    @Param
    readonly compact: boolean;
    @Local
    searched: boolean;
    @Local
    operationError: boolean;
    @Local
    busy: boolean;
    @Local
    pendingDelete: string;
    @Local
    editingId: string;
    @Local
    editedName: string;
    private searchTimer: number;
    aboutToDisappear(): void {
        if (this.searchTimer >= 0) {
            clearTimeout(this.searchTimer);
        }
        appStore.clearSearch();
    }
    private scheduleSearch(query: string): void {
        if (this.searchTimer >= 0) {
            clearTimeout(this.searchTimer);
        }
        appStore.clearSearch();
        this.searched = false;
        if (query.trim().length === 0) {
            return;
        }
        this.searchTimer = setTimeout(() => { this.runSearch(); }, 300);
    }
    private async runSearch(): Promise<void> {
        if (this.searchTimer >= 0) {
            clearTimeout(this.searchTimer);
            this.searchTimer = -1;
        }
        await appStore.searchLocations(this.query);
        this.searched = this.query.trim().length > 0;
    }
    private async perform(action: () => Promise<void>): Promise<void> {
        if (this.busy) {
            return;
        }
        this.busy = true;
        this.operationError = false;
        try {
            await action();
        }
        catch (_) {
            this.operationError = true;
        }
        finally {
            this.busy = false;
        }
    }
    private dark(): boolean {
        return themeModel.resolveDark();
    }
    private displayName(loc: LocationInfo): ResourceStr {
        return loc.name.length > 0 ? locationTitle(loc) : { "id": 50331661, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" };
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 14 });
            Column.padding({ top: 12, left: 16, right: 16, bottom: 24 });
            Column.width('100%');
            Column.height('100%');
            Column.alignItems(HorizontalAlign.Start);
            Column.geometryTransition('geo-locations');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: { "id": 50331678, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, text: this.query });
            TextInput.onChange((v: string) => {
                this.query = v;
                this.scheduleSearch(v);
            });
            TextInput.onSubmit(() => {
                this.runSearch();
            });
            TextInput.layoutWeight(1);
            TextInput.backgroundColor(Tokens.cardBg(this.dark()));
            TextInput.borderRadius(Tokens.RADIUS_MD);
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel({ "id": 50331657, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
            Button.borderRadius(Tokens.RADIUS_MD);
            Button.backgroundColor(Tokens.accent(this.dark()));
            Button.onClick(() => {
                this.runSearch();
            });
        }, Button);
        Button.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel({ "id": 50331655, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Button.width('100%');
            Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
            Button.enabled(!appStore.locating && !this.busy);
            Button.borderRadius(Tokens.RADIUS_MD);
            Button.backgroundColor(Tokens.cardBg(this.dark()));
            Button.fontColor(Tokens.accent(this.dark()));
            Button.onClick(() => {
                this.perform(() => appStore.useCurrentLocation());
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.operationError || appStore.locationError.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331821, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_CAPTION);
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
            if (appStore.searchError) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331839, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_BODY);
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
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (appStore.searching) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331685, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_CAPTION);
                        Text.fontColor(Tokens.subInk(this.dark()));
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
            if (this.searched && !appStore.searching && !appStore.searchError && appStore.searchResults.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331828, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_BODY);
                        Text.fontColor(Tokens.subInk(this.dark()));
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
            if (appStore.searchResults.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331657, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_CAPTION);
                        Text.fontColor(Tokens.sectionTitle(this.dark()));
                        Text.letterSpacing(0.4);
                        Text.width('100%');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        List.create({ space: 8 });
                        List.width('100%');
                        List.constraintSize({ maxHeight: 240 });
                        List.scrollBar(BarState.Off);
                    }, List);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Repeat<LocationInfo>(appStore.searchResults, this).each((ri: RepeatItem<LocationInfo>) => {
                            {
                                const itemCreation2 = (elmtId, isInitialRender) => {
                                    ListItem.create(() => { }, false);
                                };
                                const observedDeepRender = () => {
                                    this.observeComponentCreation2(itemCreation2, ListItem);
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Row.create();
                                        Row.width('100%');
                                        Row.padding(14);
                                        Row.backgroundColor(Tokens.cardBg(this.dark()));
                                        Row.borderRadius(Tokens.RADIUS_MD);
                                    }, Row);
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Column.create({ space: 2 });
                                        Column.layoutWeight(1);
                                        Column.alignItems(HorizontalAlign.Start);
                                    }, Column);
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Text.create(locationTitle(ri.item));
                                        Text.fontSize(Tokens.FONT_BODY);
                                        Text.fontWeight(FontWeight.Medium);
                                        Text.fontColor(Tokens.ink(this.dark()));
                                    }, Text);
                                    Text.pop();
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        If.create();
                                        if (locationSubtitle(ri.item).length > 0) {
                                            this.ifElseBranchUpdateFunction(0, () => {
                                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                                    Text.create(locationSubtitle(ri.item));
                                                    Text.fontSize(Tokens.FONT_CAPTION);
                                                    Text.fontColor(Tokens.subInk(this.dark()));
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
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Button.createWithLabel({ "id": 50331650, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                                        Button.fontSize(Tokens.FONT_CAPTION);
                                        Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                                        Button.enabled(!this.busy);
                                        Button.borderRadius(Tokens.RADIUS_SM);
                                        Button.backgroundColor(Tokens.accent(this.dark()));
                                        Button.onClick(() => {
                                            this.perform(() => appStore.addLocation(ri.item));
                                        });
                                    }, Button);
                                    Button.pop();
                                    Row.pop();
                                    ListItem.pop();
                                };
                                observedDeepRender();
                            }
                        })
                            .key((l: LocationInfo) => l.id).render(isInitialRender);
                    }, Repeat);
                    List.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 50331819, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Text.fontSize(Tokens.FONT_CAPTION);
            Text.fontColor(Tokens.subInk(this.dark()));
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            List.create({ space: 8 });
            List.layoutWeight(1);
            List.width('100%');
            List.scrollBar(BarState.Off);
        }, List);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Repeat<LocationInfo>(appStore.locations, this).each((ri: RepeatItem<LocationInfo>) => {
                {
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        ListItem.create(() => { }, false);
                    };
                    const observedDeepRender = () => {
                        this.observeComponentCreation2(itemCreation2, ListItem);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Row.create();
                            Row.width('100%');
                            Row.padding(14);
                            Row.backgroundColor(Tokens.cardBg(this.dark()));
                            Row.borderRadius(Tokens.RADIUS_MD);
                            Row.borderWidth(ri.item.id === appStore.currentId ? 1.5 : 0);
                            Row.borderColor(Tokens.accent(this.dark()));
                        }, Row);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Column.create({ space: 2 });
                            Column.layoutWeight(1);
                            Column.alignItems(HorizontalAlign.Start);
                            Column.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                            Column.accessibilityGroup(true);
                            Column.accessibilitySelected(ri.item.id === appStore.currentId);
                            Column.focusable(true);
                            Column.onClick(() => { appStore.selectLocation(ri.item.id); });
                        }, Column);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Text.create(this.displayName(ri.item));
                            Text.fontSize(Tokens.FONT_BODY);
                            Text.fontWeight(FontWeight.Medium);
                            Text.fontColor(Tokens.ink(this.dark()));
                        }, Text);
                        Text.pop();
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            If.create();
                            if (locationSubtitle(ri.item).length > 0) {
                                this.ifElseBranchUpdateFunction(0, () => {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Text.create(locationSubtitle(ri.item));
                                        Text.fontSize(Tokens.FONT_CAPTION);
                                        Text.fontColor(Tokens.subInk(this.dark()));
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
                            if (ri.item.id === appStore.defaultId) {
                                this.ifElseBranchUpdateFunction(0, () => {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Text.create({ "id": 50331668, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                                        Text.fontSize(Tokens.FONT_CAPTION);
                                        Text.fontColor(Tokens.accent(this.dark()));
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
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Button.createWithLabel({ "id": 50331654, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                            Button.constraintSize({ minWidth: Tokens.TOUCH_TARGET, minHeight: Tokens.TOUCH_TARGET });
                            Button.buttonStyle(ButtonStyleMode.TEXTUAL);
                            Button.enabled(!this.busy);
                            Button.bindMenu([
                                { value: { "id": 50331815, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, action: () => {
                                        this.pendingDelete = '';
                                        this.editingId = ri.item.id;
                                        this.editedName = ri.item.name;
                                    } },
                                { value: { "id": 50331814, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, action: () => {
                                        this.perform(() => appStore.moveLocation(ri.item.id, -1));
                                    } },
                                { value: { "id": 50331813, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, action: () => {
                                        this.perform(() => appStore.moveLocation(ri.item.id, 1));
                                    } },
                                { value: { "id": 50331658, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, action: () => {
                                        this.perform(() => appStore.setDefaultLocation(ri.item.id));
                                    } },
                                { value: { "id": 50331653, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" }, action: () => {
                                        this.editingId = '';
                                        this.pendingDelete = ri.item.id;
                                    } }
                            ]);
                        }, Button);
                        Button.pop();
                        Row.pop();
                        ListItem.pop();
                    };
                    observedDeepRender();
                }
            })
                .key((l: LocationInfo) => l.id).render(isInitialRender);
        }, Repeat);
        List.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.pendingDelete.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create({ space: 8 });
                        Column.width('100%');
                        Column.padding(12);
                        Column.backgroundColor(Tokens.cardBg(this.dark()));
                        Column.borderRadius(Tokens.RADIUS_MD);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(appStore.locations.find((loc: LocationInfo): boolean => loc.id === this.pendingDelete)?.name || { "id": 50331661, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(Tokens.FONT_HEADLINE);
                        Text.fontColor(Tokens.ink(this.dark()));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331651, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.enabled(!this.busy);
                        Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                        Button.onClick(() => { this.pendingDelete = ''; });
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331845, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.enabled(!this.busy);
                        Button.backgroundColor('#B3261E');
                        Button.fontColor(Color.White);
                        Button.constraintSize({ minHeight: Tokens.TOUCH_TARGET });
                        Button.onClick(() => {
                            this.perform(async () => {
                                await appStore.removeLocation(this.pendingDelete);
                                this.pendingDelete = '';
                            });
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else if (this.editingId.length > 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create({ space: 8 });
                        Column.padding(16);
                        Column.backgroundColor(Tokens.cardBg(this.dark()));
                        Column.borderRadius(Tokens.RADIUS_MD);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ text: this.editedName, placeholder: { "id": 50331815, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } });
                        TextInput.maxLength(60);
                        TextInput.onChange((text: string) => { this.editedName = text; });
                    }, TextInput);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331651, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.layoutWeight(1);
                        Button.onClick(() => { this.editingId = ''; });
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331656, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.layoutWeight(1);
                        Button.enabled(!this.busy && this.editedName.trim().length > 0);
                        Button.onClick(() => {
                            this.perform(async () => {
                                await appStore.renameLocation(this.editingId, this.editedName);
                                this.editingId = '';
                            });
                        });
                    }, Button);
                    Button.pop();
                    Row.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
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
        if ("compact" in params) {
            this.updateParam("compact", params.compact);
        }
    }
    rerender() {
        this.updateDirtyElements();
    }
}
