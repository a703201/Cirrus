if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
import { wmoDescription, Tokens, UnitUtil, DateTimeUtil } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import type { LocationInfo } from "@bundle:com.Lumio.Cirrus/entry@common/ets/common/Index";
import { appStore } from "@bundle:com.Lumio.Cirrus/entry/ets/store/AppStore";
import { themeModel } from "@bundle:com.Lumio.Cirrus/entry/ets/store/ThemeModel";
import { LocationsPage } from "@bundle:com.Lumio.Cirrus/entry/ets/features/locations/LocationsPage";
import { SettingsPage } from "@bundle:com.Lumio.Cirrus/entry/ets/features/settings/SettingsPage";
import { QWeatherConfigPage } from "@bundle:com.Lumio.Cirrus/entry/ets/features/settings/QWeatherConfigPage";
import { PrivacyView } from "@bundle:com.Lumio.Cirrus/entry/ets/features/settings/PrivacyView";
import { AlertsPage } from "@bundle:com.Lumio.Cirrus/entry/ets/features/alerts/AlertsPage";
export class TvHome extends ViewV2 {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda, extraInfo) {
        super(parent, elmtId, extraInfo);
        this.pageStack = new NavPathStack();
        this.finalizeConstruction();
    }
    public resetStateVarsOnReuse(params: Object): void {
    }
    private pageStack: NavPathStack;
    destination(name: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            NavDestination.create(() => {
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (name === 'Locations') {
                        this.ifElseBranchUpdateFunction(0, () => {
                            {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    if (isInitialRender) {
                                        let componentCall = new LocationsPage(this, { compact: true }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/features/tv/TvHome.ets", line: 21, col: 35 });
                                        ViewV2.create(componentCall);
                                        let paramsLambda = () => {
                                            return {
                                                compact: true
                                            };
                                        };
                                        componentCall.paramsGenerator_ = paramsLambda;
                                    }
                                    else {
                                        this.updateStateVarsOfChildByElmtId(elmtId, {
                                            compact: true
                                        });
                                    }
                                }, { name: "LocationsPage" });
                            }
                        });
                    }
                    else if (name === 'Settings') {
                        this.ifElseBranchUpdateFunction(1, () => {
                            {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    if (isInitialRender) {
                                        let componentCall = new SettingsPage(this, { pageStack: this.pageStack }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/features/tv/TvHome.ets", line: 22, col: 39 });
                                        ViewV2.create(componentCall);
                                        let paramsLambda = () => {
                                            return {
                                                pageStack: this.pageStack
                                            };
                                        };
                                        componentCall.paramsGenerator_ = paramsLambda;
                                    }
                                    else {
                                        this.updateStateVarsOfChildByElmtId(elmtId, {
                                            pageStack: this.pageStack
                                        });
                                    }
                                }, { name: "SettingsPage" });
                            }
                        });
                    }
                    else if (name === 'QWeatherConfig') {
                        this.ifElseBranchUpdateFunction(2, () => {
                            {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    if (isInitialRender) {
                                        let componentCall = new QWeatherConfigPage(this, { pageStack: this.pageStack }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/features/tv/TvHome.ets", line: 23, col: 45 });
                                        ViewV2.create(componentCall);
                                        let paramsLambda = () => {
                                            return {
                                                pageStack: this.pageStack
                                            };
                                        };
                                        componentCall.paramsGenerator_ = paramsLambda;
                                    }
                                    else {
                                        this.updateStateVarsOfChildByElmtId(elmtId, {
                                            pageStack: this.pageStack
                                        });
                                    }
                                }, { name: "QWeatherConfigPage" });
                            }
                        });
                    }
                    else if (name === 'Privacy') {
                        this.ifElseBranchUpdateFunction(3, () => {
                            {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    if (isInitialRender) {
                                        let componentCall = new PrivacyView(this, { pageStack: this.pageStack }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/features/tv/TvHome.ets", line: 24, col: 38 });
                                        ViewV2.create(componentCall);
                                        let paramsLambda = () => {
                                            return {
                                                pageStack: this.pageStack
                                            };
                                        };
                                        componentCall.paramsGenerator_ = paramsLambda;
                                    }
                                    else {
                                        this.updateStateVarsOfChildByElmtId(elmtId, {
                                            pageStack: this.pageStack
                                        });
                                    }
                                }, { name: "PrivacyView" });
                            }
                        });
                    }
                    else if (name === 'Alerts') {
                        this.ifElseBranchUpdateFunction(4, () => {
                            {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    if (isInitialRender) {
                                        let componentCall = new AlertsPage(this, {}, undefined, elmtId, () => { }, { page: "entry/src/main/ets/features/tv/TvHome.ets", line: 25, col: 37 });
                                        ViewV2.create(componentCall);
                                        let paramsLambda = () => {
                                            return {};
                                        };
                                        componentCall.paramsGenerator_ = paramsLambda;
                                    }
                                    else {
                                        this.updateStateVarsOfChildByElmtId(elmtId, {});
                                    }
                                }, { name: "AlertsPage" });
                            }
                        });
                    }
                    else {
                        this.ifElseBranchUpdateFunction(5, () => {
                        });
                    }
                }, If);
                If.pop();
            }, { moduleName: "entry", pagePath: "entry/src/main/ets/features/tv/TvHome" });
            NavDestination.title(name === 'Locations' ? { "id": 50331752, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : name === 'Alerts'
                ? { "id": 50331750, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : { "id": 50331753, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            NavDestination.backgroundColor(Tokens.surfaceBg(themeModel.resolveDark()));
        }, NavDestination);
        NavDestination.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Navigation.create(this.pageStack, { moduleName: "entry", pagePath: "entry/src/main/ets/features/tv/TvHome", isUserCreateStack: true });
            Navigation.hideTitleBar(true);
            Navigation.mode(NavigationMode.Stack);
            Navigation.navDestination({ builder: this.destination.bind(this) });
            Navigation.width('100%');
            Navigation.height('100%');
        }, Navigation);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create({ space: 24 });
            Column.padding(40);
            Column.width('100%');
            Column.height('100%');
            Column.alignItems(HorizontalAlign.Start);
            Column.backgroundColor(Tokens.surfaceBg(themeModel.resolveDark()));
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 20 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel({ "id": 50331752, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Button.fontSize(24);
            Button.constraintSize({ minHeight: 64 });
            Button.defaultFocus(true);
            Button.onClick(() => { this.pageStack.pushPath({ name: 'Locations' }); });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel({ "id": 50331753, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Button.fontSize(24);
            Button.constraintSize({ minHeight: 64 });
            Button.onClick(() => { this.pageStack.pushPath({ name: 'Settings' }); });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel({ "id": 50331816, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
            Button.fontSize(24);
            Button.constraintSize({ minHeight: 64 });
            Button.enabled(!appStore.refreshing && appStore.currentId.length > 0);
            Button.onClick(() => { appStore.refresh(true); });
        }, Button);
        Button.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(appStore.currentLocation()?.name ?? 'Cirrus');
            Text.fontSize(40);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(Tokens.ink(themeModel.resolveDark()));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (!appStore.initialized || appStore.loading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.width(48);
                        LoadingProgress.height(48);
                    }, LoadingProgress);
                });
            }
            else if (appStore.storageError) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 50331843, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(24);
                        Text.fontColor(Tokens.danger(themeModel.resolveDark()));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel({ "id": 50331816, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.fontSize(24);
                        Button.onClick(() => { appStore.retryInitialization(); });
                    }, Button);
                    Button.pop();
                });
            }
            else if (appStore.weather) {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create({ space: 32 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`${UnitUtil.convertTemp(appStore.weather.current.temperature, appStore.settings.temperatureUnit)}${UnitUtil.tempSymbol(appStore.settings.temperatureUnit)}`);
                        Text.fontSize(112);
                        Text.fontWeight(FontWeight.Lighter);
                        Text.fontColor(Tokens.ink(themeModel.resolveDark()));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create({ space: 8 });
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(wmoDescription(appStore.weather.current.weatherCode, appStore.resolveLang()));
                        Text.fontSize(28);
                        Text.fontColor(Tokens.subInk(themeModel.resolveDark()));
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(DateTimeUtil.formatHour(appStore.weather.observedAt ?? appStore.weather.fetchedAt, appStore.weather.location.timezone, appStore.resolveLang()));
                        Text.fontSize(24);
                        Text.fontColor(Tokens.subInk(themeModel.resolveDark()));
                    }, Text);
                    Text.pop();
                    Column.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (appStore.weather.cacheState === 'stale' || appStore.error.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create({ "id": 50331834, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                                    Text.fontSize(24);
                                    Text.fontColor(Tokens.danger(themeModel.resolveDark()));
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
                        Button.createWithLabel({ "id": 50331750, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Button.fontSize(24);
                        Button.constraintSize({ minHeight: 64 });
                        Button.onClick(() => { this.pageStack.pushPath({ name: 'Alerts' }); });
                    }, Button);
                    Button.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(3, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(appStore.error.length > 0 ? { "id": 50331833, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" } : { "id": 50331831, "type": 10003, params: [], "bundleName": "com.Lumio.Cirrus", "moduleName": "entry" });
                        Text.fontSize(28);
                        Text.fontColor(Tokens.subInk(themeModel.resolveDark()));
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            List.create({ space: 12 });
            List.focusWrapMode(FocusWrapMode.WRAP_WITH_ARROW);
            List.layoutWeight(1);
            List.width('100%');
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
                            Button.createWithLabel(ri.item.name);
                            Button.fontSize(28);
                            Button.fontColor(Tokens.ink(themeModel.resolveDark()));
                            Button.width('100%');
                            Button.padding(24);
                            Button.backgroundColor(Tokens.cardBg(themeModel.resolveDark()));
                            Button.border({ width: ri.item.id === appStore.currentId ? 2 : 0, color: Tokens.accent(themeModel.resolveDark()) });
                            Button.borderRadius(20);
                            Button.focusable(true);
                            Button.onClick(() => {
                                appStore.selectLocation(ri.item.id);
                            });
                        }, Button);
                        Button.pop();
                        ListItem.pop();
                    };
                    observedDeepRender();
                }
            })
                .key((loc: LocationInfo) => loc.id).render(isInitialRender);
        }, Repeat);
        List.pop();
        Column.pop();
        Navigation.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
