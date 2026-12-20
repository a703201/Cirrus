import { WeatherCard, DailyPoint, wmoDescription, SkyPalette, DateTimeUtil, Tokens, sourceSupportsAlerts } from 'common';
import { appStore } from '../../store/AppStore';
import { themeModel } from '../../store/ThemeModel';
import { HourlyPage } from './HourlyPage';
import { DailyPage } from './DailyPage';
import { DetailsPage } from './DetailsPage';
import { MinutelyPage } from './MinutelyPage';

@ComponentV2
export struct HomePage {
  @Param scroller: Scroller = new Scroller();
  @Param pageStack: NavPathStack = new NavPathStack();
  @Local refreshing: boolean = false;

  private dark(): boolean {
    return themeModel.resolveDark();
  }

  private palette(): SkyPalette {
    const code: number = appStore.weather?.current.weatherCode ?? 0;
    const isDay: boolean = appStore.weather?.current.isDay ?? true;
    return themeModel.palette(code, isDay);
  }

  private today(): DailyPoint | undefined {
    const data = appStore.weather;
    if (!data) { return undefined; }
    const date: string = DateTimeUtil.dateKey(Date.now(), data.location.timezone);
    return data.daily.find((day: DailyPoint): boolean => day.date === date);
  }

  build() {
    Refresh({ refreshing: $$this.refreshing }) {
      Scroll(this.scroller) {
        Column({ space: Tokens.SPACE_LG }) {
          Row({ space: 8 }) {
            Button((appStore.currentLocation()?.name ?? '').length > 0
              ? (appStore.currentLocation()?.name ?? '') : $r('app.string.tab_locations'))
              .buttonStyle(ButtonStyleMode.NORMAL)
              .fontColor(Tokens.ink(this.dark()))
              .constraintSize({ minHeight: Tokens.TOUCH_TARGET })
              .layoutWeight(1)
              .onClick(() => {
                this.pageStack.pushPath({ name: 'Locations' });
              })
            Button($r('app.string.action_retry'))
              .buttonStyle(ButtonStyleMode.TEXTUAL)
              .enabled(!appStore.refreshing && appStore.currentId.length > 0)
              .constraintSize({ minHeight: Tokens.TOUCH_TARGET })
              .onClick(() => { appStore.refresh(true); })
          }
          .width('100%')
          if (appStore.weather && (appStore.weather.cacheState === 'stale' || appStore.error.length > 0)) {
            Text($r('app.string.weather_stale'))
              .fontSize(Tokens.FONT_CAPTION)
              .fontColor(Tokens.danger(this.dark()))
              .width('100%')
              .textAlign(TextAlign.Center)
          }
          if (appStore.storageError) {
            Column({ space: 16 }) {
              Text($r('app.string.storage_unavailable')).fontSize(Tokens.FONT_BODY)
                .fontColor(Tokens.ink(this.dark()))
              Button($r('app.string.action_retry')).constraintSize({ minHeight: Tokens.TOUCH_TARGET })
                .onClick(() => { appStore.retryInitialization(); })
            }.padding(24)
          } else if (appStore.loading || !appStore.initialized) {
            Column() {
              Text($r('app.string.msg_loading'))
                .fontSize(Tokens.FONT_BODY)
                .fontColor(Tokens.subInk(this.dark()))
            }
            .width('100%')
            .height(220)
            .justifyContent(FlexAlign.Center)
          } else if (appStore.weather) {
            WeatherCard({
              temperature: appStore.weather.current.temperature,
              unit: appStore.settings.temperatureUnit,
              condition: wmoDescription(appStore.weather.current.weatherCode, appStore.resolveLang()),
              locationName: (appStore.currentLocation()?.name ?? '').length > 0
                ? (appStore.currentLocation()?.name ?? '')
                : $r('app.string.current_location'),
              updatedAt: DateTimeUtil.formatHour(appStore.weather.observedAt ?? appStore.weather.fetchedAt,
                appStore.weather.location.timezone, appStore.resolveLang()),
              weatherCode: appStore.weather.current.weatherCode,
              isDay: appStore.weather.current.isDay,
              materialTier: appStore.settings.materialLevel,
              high: this.today()?.tempMax ?? -999,
              low: this.today()?.tempMin ?? -999,
              apparent: appStore.weather.current.apparent ?? -999,
              reduceMotion: appStore.settings.reduceMotion,
              dark: this.dark()
            })

            Text(`${appStore.weather.source} · ${DateTimeUtil.localStamp(appStore.weather.observedAt ??
              appStore.weather.fetchedAt, appStore.weather.location.timezone, appStore.resolveLang())}`)
              .fontSize(Tokens.FONT_CAPTION)
              .fontColor(Tokens.subInk(this.dark()))
              .width('100%')

            // 预警入口（二级页）——共享元素转场
            Row({ space: 8 }) {
              Text($r('app.string.tab_alerts'))
                .fontSize(Tokens.FONT_HEADLINE)
                .fontWeight(FontWeight.Medium)
                .fontColor(Tokens.ink(this.dark()))
                .layoutWeight(1)
              Text(appStore.weather.alertsStatus === 'failed'
                ? $r('app.string.no_data')
                : (appStore.weather.alertsStatus === 'unsupported' ||
                    (!appStore.weather.alertsStatus && !sourceSupportsAlerts(appStore.settings.sourceId))
                  ? $r('app.string.alerts_unsupported_hint')
                  : `${appStore.weather.alerts?.length ?? 0}`))
                .fontSize(appStore.weather.alertsStatus === 'ready' ? Tokens.FONT_BODY : Tokens.FONT_CAPTION)
                .fontColor(appStore.weather.alertsStatus === 'ready' && (appStore.weather.alerts?.length ?? 0) > 0
                  ? Tokens.danger(this.dark()) : Tokens.subInk(this.dark()))
              Text('›').fontSize(16).fontColor(Tokens.sectionTitle(this.dark())).accessibilityLevel('no')
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 14, bottom: 14 })
            .backgroundColor(Tokens.cardBg(this.dark()))
            .borderRadius(Tokens.RADIUS_LG)
            .accessibilityGroup(true)
            .geometryTransition('geo-alerts')
            .onClick(() => {
              this.pageStack.pushPath({ name: 'Alerts' });
            })

            MinutelyPage({
              minutely: appStore.weather.minutely,
              summary: appStore.weather.minutelySummary ?? '',
              dark: this.dark(),
              timezone: appStore.weather.location.timezone,
              lang: appStore.resolveLang()
            })
            HourlyPage({
              weather: appStore.weather,
              unit: appStore.settings.temperatureUnit,
              lang: appStore.resolveLang(),
              dark: this.dark()
            })
            DailyPage({
              weather: appStore.weather,
              unit: appStore.settings.temperatureUnit,
              lang: appStore.resolveLang(),
              dark: this.dark()
            })
            DetailsPage({
              current: appStore.weather.current,
              airQuality: appStore.weather.airQuality,
              unit: appStore.settings.temperatureUnit,
              dark: this.dark()
            })
            if ((appStore.weather.attributions?.length ?? 0) > 0) {
              Column({ space: 8 }) {
                Text($r('app.string.label_source')).fontSize(Tokens.FONT_CAPTION)
                  .fontColor(Tokens.subInk(this.dark()))
                ForEach(appStore.weather.attributions ?? [], (statement: string) => {
                  Text(statement).fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark()))
                    .copyOption(CopyOptions.LocalDevice)
                }, (statement: string): string => statement)
              }.width('100%').alignItems(HorizontalAlign.Start)
            }
          } else if (appStore.error.length > 0) {
            Column() {
              Text($r('app.string.weather_load_failed'))
                .fontSize(Tokens.FONT_BODY)
                .fontColor(Tokens.subInk(this.dark()))
              Button($r('app.string.action_retry'))
                .margin({ top: 16 })
                .onClick(() => { appStore.refresh(true); })
            }
            .width('100%')
            .height(220)
            .justifyContent(FlexAlign.Center)
          } else {
            Column({ space: 16 }) {
              Text($r('app.string.weather_empty_title'))
                .fontSize(28)
                .fontWeight(FontWeight.Medium)
                .fontColor(Tokens.ink(this.dark()))
              Text($r('app.string.weather_empty_hint'))
                .fontSize(Tokens.FONT_BODY)
                .fontColor(Tokens.subInk(this.dark()))
                .textAlign(TextAlign.Center)
              Button($r('app.string.action_add'))
                .constraintSize({ minHeight: Tokens.TOUCH_TARGET })
                .onClick(() => { this.pageStack.pushPath({ name: 'Locations' }); })
            }
            .width('100%')
            .constraintSize({ minHeight: 280 })
            .justifyContent(FlexAlign.Center)
          }
        }
        .padding({ top: 16, left: 16, right: 16, bottom: 108 })
        .width('100%')
        .constraintSize({ maxWidth: 760 })
      }
      .width('100%')
      .height('100%')
      .scrollBar(BarState.Off)
      .edgeEffect(EdgeEffect.Spring)
    }
    .onRefreshing(() => {
      appStore.refresh(true).then(() => {
        this.refreshing = false;
      });
    })
    .width('100%')
    .height('100%')
    .linearGradient({
      angle: 180,
      colors: [[this.palette().bgTop, 0.0], [this.palette().bgBottom, 1.0]]
    })
  }
}
