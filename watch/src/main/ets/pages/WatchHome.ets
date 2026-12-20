import { LocationInfo, wmoDescription, TemperatureUnit, ThemeMode, UnitUtil, Tokens, DateTimeUtil } from 'common';
import { watchStore } from '../store/WatchStore';

@Entry
@ComponentV2
struct WatchHome {
  @Local showCities: boolean = false;
  @Local query: string = '';
  @Local searched: boolean = false;
  @Local pendingDelete: string = '';
  @Local busy: boolean = false;

  aboutToDisappear(): void {
    watchStore.clearSearch();
  }

  private async search(): Promise<void> {
    const query: string = this.query;
    await watchStore.search(query);
    if (query === this.query && this.showCities) { this.searched = query.trim().length > 0; }
  }

  private async add(loc: LocationInfo): Promise<void> {
    if (this.busy) { return; }
    this.busy = true;
    await watchStore.add(loc);
    this.busy = false;
    if (!watchStore.storageFailed) { this.showCities = false; }
  }

  build() {
    Scroll() {
      Column({ space: 12 }) {
        if (watchStore.storageFailed) {
          Text($r('app.string.storage_unavailable')).fontSize(14).fontColor(Tokens.danger(watchStore.dark()))
          Button($r('app.string.action_retry')).constraintSize({ minHeight: 48 }).onClick(() => { watchStore.retry(); })
        } else if (this.showCities) {
          Button($r('app.string.action_back')).onClick(() => {
            this.showCities = false; watchStore.clearSearch();
          }).constraintSize({ minHeight: 48 })
          TextInput({ text: this.query, placeholder: $r('app.string.location_search') })
            .accessibilityText($r('app.string.location_search'))
            .onChange((text: string) => { this.query = text; this.searched = false; watchStore.clearSearch(); })
            .onSubmit(() => { this.search(); })
          Button($r('app.string.action_search')).constraintSize({ minHeight: 48 })
            .enabled(!watchStore.searching).onClick(() => { this.search(); })
          if (watchStore.searching) {
            Text($r('app.string.msg_loading')).fontColor(Tokens.subInk(watchStore.dark()))
          } else if (watchStore.searchFailed) {
            Text($r('app.string.search_failed')).fontColor(Tokens.danger(watchStore.dark()))
          } else if (this.searched && watchStore.searchResults.length === 0) {
            Text($r('app.string.search_empty')).fontColor(Tokens.subInk(watchStore.dark()))
          }
          ForEach(watchStore.searchResults, (loc: LocationInfo) => {
            Button(loc.name).constraintSize({ minHeight: 48 }).enabled(!this.busy)
              .onClick(() => { this.add(loc); })
          }, (loc: LocationInfo): string => loc.id)
          Text($r('app.string.label_saved_cities')).fontColor(Tokens.subInk(watchStore.dark()))
          ForEach(watchStore.locations, (loc: LocationInfo) => {
            Button(loc.name).constraintSize({ minHeight: 48 }).enabled(!this.busy)
              .onClick(() => { watchStore.select(loc.id); this.pendingDelete = ''; this.showCities = false; })
            if (this.pendingDelete === loc.id) {
              Button($r('app.string.action_confirm_delete')).constraintSize({ minHeight: 48 })
                .enabled(!this.busy).onClick(async () => {
                  this.busy = true;
                  await watchStore.remove(loc.id);
                  this.busy = false;
                  this.pendingDelete = '';
                })
              Button($r('app.string.action_cancel')).constraintSize({ minHeight: 48 })
                .onClick(() => { this.pendingDelete = ''; })
            } else {
              Button($r('app.string.action_delete')).buttonStyle(ButtonStyleMode.TEXTUAL)
                .fontColor(Tokens.danger(watchStore.dark())).constraintSize({ minHeight: 48 })
                .onClick(() => { this.pendingDelete = loc.id; })
            }
          }, (loc: LocationInfo): string => loc.id)
        } else {
          if (!watchStore.initialized || watchStore.loading) {
            LoadingProgress().width(32).height(32).color(Tokens.accent(watchStore.dark()))
          }
          if (watchStore.weather) {
            Text(watchStore.weather.location.name).fontSize(18).fontColor(Tokens.ink(watchStore.dark()))
            Text(`${UnitUtil.convertTemp(watchStore.weather.current.temperature, watchStore.settings.temperatureUnit)}${UnitUtil.tempSymbol(watchStore.settings.temperatureUnit)}`)
              .fontSize(46).fontWeight(FontWeight.Light).fontColor(Tokens.ink(watchStore.dark()))
            Text(wmoDescription(watchStore.weather.current.weatherCode, watchStore.lang()))
              .fontSize(16).fontColor(Tokens.subInk(watchStore.dark()))
            Text(DateTimeUtil.formatHour(watchStore.weather.observedAt ?? watchStore.weather.fetchedAt,
              watchStore.weather.location.timezone, watchStore.lang()))
              .fontSize(14).fontColor(Tokens.subInk(watchStore.dark()))
            if (watchStore.weather.cacheState === 'stale') {
              Text($r('app.string.weather_stale')).fontSize(14).fontColor(Tokens.danger(watchStore.dark()))
            }
          } else if (watchStore.initialized && !watchStore.loading && !watchStore.failed) {
            Text($r('app.string.watch_empty')).fontSize(16).fontColor(Tokens.subInk(watchStore.dark()))
          }
          if (watchStore.failed) {
            Text($r('app.string.weather_load_failed')).fontSize(16).fontColor(Tokens.danger(watchStore.dark()))
          }
          Button($r('app.string.action_retry')).constraintSize({ minHeight: 48 })
            .enabled(!watchStore.loading && watchStore.selectedId.length > 0)
            .onClick(() => { watchStore.refresh(true); })
          Button($r('app.string.tab_locations')).constraintSize({ minHeight: 48 })
            .onClick(() => { this.showCities = true; })
          Button(watchStore.settings.temperatureUnit === TemperatureUnit.CELSIUS ? '°C → °F' : '°F → °C')
            .constraintSize({ minHeight: 48 }).onClick(() => {
              watchStore.updateSettings({ temperatureUnit: watchStore.settings.temperatureUnit === TemperatureUnit.CELSIUS
                ? TemperatureUnit.FAHRENHEIT : TemperatureUnit.CELSIUS });
            })
          Button($r('app.string.settings_theme')).constraintSize({ minHeight: 48 })
            .onClick(() => { watchStore.updateSettings({ theme: watchStore.dark() ? ThemeMode.LIGHT : ThemeMode.DARK }); })
        }

      }.width('100%').padding({ top: 36, bottom: 36, left: 28, right: 28 })
      .constraintSize({ minHeight: '100%' })
      .justifyContent(FlexAlign.Center)
    }
    .width('100%')
    .height('100%')
    .backgroundColor(Tokens.surfaceBg(watchStore.dark()))
    .scrollBar(BarState.Auto)
  }
}
