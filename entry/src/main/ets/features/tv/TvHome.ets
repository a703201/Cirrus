import { wmoDescription, LocationInfo, Tokens, UnitUtil, DateTimeUtil } from 'common';
import { appStore } from '../../store/AppStore';
import { themeModel } from '../../store/ThemeModel';
import { LocationsPage } from '../locations/LocationsPage';
import { SettingsPage } from '../settings/SettingsPage';
import { QWeatherConfigPage } from '../settings/QWeatherConfigPage';
import { PrivacyView } from '../settings/PrivacyView';
import { AlertsPage } from '../alerts/AlertsPage';

/**
 * TV 大屏首页（P1-6, docs/06 §3.3）.
 * 焦点驱动：卡片可聚焦 + `List.focusWrapMode` 环形走焦 + 大字可读。
 */
@ComponentV2
export struct TvHome {
  private pageStack: NavPathStack = new NavPathStack();

  @Builder
  destination(name: string) {
    NavDestination() {
      if (name === 'Locations') { LocationsPage({ compact: true }) }
      else if (name === 'Settings') { SettingsPage({ pageStack: this.pageStack }) }
      else if (name === 'QWeatherConfig') { QWeatherConfigPage({ pageStack: this.pageStack }) }
      else if (name === 'Privacy') { PrivacyView({ pageStack: this.pageStack }) }
      else if (name === 'Alerts') { AlertsPage() }
    }
    .title(name === 'Locations' ? $r('app.string.tab_locations') : name === 'Alerts'
      ? $r('app.string.tab_alerts') : $r('app.string.tab_settings'))
    .backgroundColor(Tokens.surfaceBg(themeModel.resolveDark()))
  }

  build() {
    Navigation(this.pageStack) {
    Column({ space: 24 }) {
      Row({ space: 20 }) {
        Button($r('app.string.tab_locations')).fontSize(24).constraintSize({ minHeight: 64 })
          .defaultFocus(true).onClick(() => { this.pageStack.pushPath({ name: 'Locations' }); })
        Button($r('app.string.tab_settings')).fontSize(24).constraintSize({ minHeight: 64 })
          .onClick(() => { this.pageStack.pushPath({ name: 'Settings' }); })
        Button($r('app.string.action_retry')).fontSize(24).constraintSize({ minHeight: 64 })
          .enabled(!appStore.refreshing && appStore.currentId.length > 0)
          .onClick(() => { appStore.refresh(true); })
      }
      Text(appStore.currentLocation()?.name ?? 'Cirrus')
        .fontSize(40)
        .fontWeight(FontWeight.Medium)
        .fontColor(Tokens.ink(themeModel.resolveDark()))

      if (!appStore.initialized || appStore.loading) {
        LoadingProgress().width(48).height(48)
      } else if (appStore.storageError) {
        Text($r('app.string.storage_unavailable')).fontSize(24).fontColor(Tokens.danger(themeModel.resolveDark()))
        Button($r('app.string.action_retry')).fontSize(24)
          .onClick(() => { appStore.retryInitialization(); })
      } else if (appStore.weather) {
      Row({ space: 32 }) {
        Text(`${UnitUtil.convertTemp(appStore.weather.current.temperature, appStore.settings.temperatureUnit)}${UnitUtil.tempSymbol(appStore.settings.temperatureUnit)}`)
          .fontSize(112)
          .fontWeight(FontWeight.Lighter)
          .fontColor(Tokens.ink(themeModel.resolveDark()))
        Column({ space: 8 }) {
          Text(wmoDescription(appStore.weather.current.weatherCode, appStore.resolveLang()))
            .fontSize(28)
            .fontColor(Tokens.subInk(themeModel.resolveDark()))
          Text(DateTimeUtil.formatHour(appStore.weather.observedAt ?? appStore.weather.fetchedAt,
            appStore.weather.location.timezone, appStore.resolveLang()))
            .fontSize(24)
            .fontColor(Tokens.subInk(themeModel.resolveDark()))
        }
        .alignItems(HorizontalAlign.Start)
      }
      if (appStore.weather.cacheState === 'stale' || appStore.error.length > 0) {
        Text($r('app.string.weather_stale')).fontSize(24).fontColor(Tokens.danger(themeModel.resolveDark()))
      }
      Button($r('app.string.tab_alerts')).fontSize(24).constraintSize({ minHeight: 64 })
        .onClick(() => { this.pageStack.pushPath({ name: 'Alerts' }); })
      } else {
        Text(appStore.error.length > 0 ? $r('app.string.weather_load_failed') : $r('app.string.weather_empty_hint'))
          .fontSize(28).fontColor(Tokens.subInk(themeModel.resolveDark()))
      }

      List({ space: 12 }) {
        Repeat<LocationInfo>(appStore.locations)
          .each((ri: RepeatItem<LocationInfo>) => {
            ListItem() {
              Button(ri.item.name)
              .fontSize(28).fontColor(Tokens.ink(themeModel.resolveDark()))
              .width('100%')
              .padding(24)
              .backgroundColor(Tokens.cardBg(themeModel.resolveDark()))
              .border({ width: ri.item.id === appStore.currentId ? 2 : 0, color: Tokens.accent(themeModel.resolveDark()) })
              .borderRadius(20)
              .focusable(true)
              .onClick(() => {
                appStore.selectLocation(ri.item.id);
              })
            }
          })
          .key((loc: LocationInfo) => loc.id)
      }
      .focusWrapMode(FocusWrapMode.WRAP_WITH_ARROW)
      .layoutWeight(1)
      .width('100%')
    }
    .padding(40)
    .width('100%')
    .height('100%')
    .alignItems(HorizontalAlign.Start)
    .backgroundColor(Tokens.surfaceBg(themeModel.resolveDark()))
    }
    .hideTitleBar(true).mode(NavigationMode.Stack).navDestination(this.destination)
    .width('100%').height('100%')
  }
}
