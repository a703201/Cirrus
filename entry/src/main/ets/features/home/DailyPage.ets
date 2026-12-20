import { WeatherData, DateTimeUtil, HourlyPoint, DailyPoint, wmoDescription, TemperatureUnit, UnitUtil, Tokens } from 'common';

@ComponentV2
export struct DailyPage {
  @Param weather: WeatherData | undefined = undefined;
  @Param unit: TemperatureUnit = TemperatureUnit.CELSIUS;
  @Param lang: string = 'en';
  @Param dark: boolean = false;

  @Local expanded: string = '';

  private keyFor(day: DailyPoint): string {
    return (this.weather?.location.id ?? '') + '@' + day.date;
  }

  private hours(date: string): HourlyPoint[] {
    const zone: string = this.weather?.location.timezone ?? 'UTC';
    return (this.weather?.hourly ?? []).filter((hour: HourlyPoint): boolean =>
      DateTimeUtil.dateKey(hour.time, zone) === date);
  }

  @Builder
  valueLine(label: Resource, value: string) {
    Row({ space: 12 }) {
      Text(label).layoutWeight(1).fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark))
      Text(value).fontSize(Tokens.FONT_BODY).fontColor(Tokens.ink(this.dark)).constraintSize({ maxWidth: '60%' })
    }.width('100%').accessibilityGroup(true)
  }

  @Builder
  detail(day: DailyPoint) {
    Column({ space: 12 }) {
      this.valueLine($r('app.string.label_daytime'), wmoDescription(day.weatherCodeDay, this.lang))
      this.valueLine($r('app.string.label_nighttime'), wmoDescription(day.weatherCodeNight, this.lang))
      this.valueLine($r('app.string.label_probability'), day.precipProb === undefined ? '—' : day.precipProb + '%')
      this.valueLine($r('app.string.label_sunrise'),
        DateTimeUtil.formatHour(day.sunrise, this.weather?.location.timezone ?? 'UTC', this.lang))
      this.valueLine($r('app.string.label_sunset'),
        DateTimeUtil.formatHour(day.sunset, this.weather?.location.timezone ?? 'UTC', this.lang))
      this.valueLine($r('app.string.label_uv'), day.uvIndexMax === undefined ? '—' : day.uvIndexMax.toString())
      if (this.hours(day.date).length > 0) {
        Scroll() {
          Row({ space: 16 }) {
            Repeat<HourlyPoint>(this.hours(day.date)).each((item: RepeatItem<HourlyPoint>) => {
              Column({ space: 4 }) {
                Text(DateTimeUtil.formatHour(item.item.time, this.weather?.location.timezone ?? 'UTC', this.lang))
                  .fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark))
                Text(UnitUtil.convertTemp(item.item.temperature, this.unit) + UnitUtil.tempSymbol(this.unit))
                  .fontSize(Tokens.FONT_BODY).fontColor(Tokens.ink(this.dark))
              }.accessibilityGroup(true)
            }).key((item: HourlyPoint): string => item.time.toString())
          }
        }.scrollable(ScrollDirection.Horizontal).width('100%')
      }
    }.padding(12).width('100%').borderRadius(Tokens.RADIUS_MD).backgroundColor(Tokens.surfaceBg(this.dark))
  }

  build() {
    Column({ space: 8 }) {
      Text($r('app.string.label_daily')).fontSize(Tokens.FONT_HEADLINE)
        .fontWeight(FontWeight.Medium).fontColor(Tokens.ink(this.dark))
      if ((this.weather?.daily.length ?? 0) === 0) {
        Text($r('app.string.no_data')).fontColor(Tokens.subInk(this.dark))
      }
      Repeat<DailyPoint>(this.weather?.daily ?? []).each((ri: RepeatItem<DailyPoint>) => {
        Column() {
          Button({ type: ButtonType.Normal }) {
            Row({ space: 8 }) {
              Column({ space: 4 }) {
                Text(DateTimeUtil.formatDate(ri.item.date, this.lang)).fontSize(Tokens.FONT_BODY)
                  .fontColor(Tokens.ink(this.dark)).fontWeight(FontWeight.Medium)
                Text(wmoDescription(ri.item.weatherCodeDay, this.lang))
                  .fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark))
              }.alignItems(HorizontalAlign.Start).layoutWeight(1)
              Text(UnitUtil.convertTemp(ri.item.tempMin, this.unit) + '° / ' +
                UnitUtil.convertTemp(ri.item.tempMax, this.unit) + UnitUtil.tempSymbol(this.unit))
                .fontSize(Tokens.FONT_BODY).fontColor(Tokens.ink(this.dark)).constraintSize({ maxWidth: '45%' })
              Text(this.expanded === this.keyFor(ri.item) ? '−' : '+')
                .fontSize(20).fontColor(Tokens.accent(this.dark)).accessibilityLevel('no')
            }.width('100%').padding({ top: 10, bottom: 10 }).constraintSize({ minHeight: Tokens.TOUCH_TARGET })
          }.width('100%').backgroundColor(Color.Transparent).borderRadius(Tokens.RADIUS_SM)
            .accessibilityGroup(true).accessibilitySelected(this.expanded === this.keyFor(ri.item))
            .accessibilityDescription(this.expanded === this.keyFor(ri.item) ?
              $r('app.string.action_collapse') : $r('app.string.action_details'))
            .onClick(() => { this.expanded = this.expanded === this.keyFor(ri.item) ? '' : this.keyFor(ri.item); })
          if (this.expanded === this.keyFor(ri.item)) { this.detail(ri.item) }
        }.width('100%')
      }).key((day: DailyPoint): string => this.keyFor(day))
    }.width('100%').padding(Tokens.SPACE_LG).alignItems(HorizontalAlign.Start)
      .backgroundColor(Tokens.cardBg(this.dark)).borderRadius(Tokens.RADIUS_LG)
  }
}
