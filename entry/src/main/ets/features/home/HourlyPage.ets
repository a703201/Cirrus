import { WeatherData, wmoDescription, HourlyPoint, DateTimeUtil, TemperatureUnit, UnitUtil, Tokens } from 'common';

@ComponentV2
export struct HourlyPage {
  @Param weather: WeatherData | undefined = undefined;
  @Param unit: TemperatureUnit = TemperatureUnit.CELSIUS;
  @Param lang: string = 'en';
  @Param dark: boolean = false;

  @Local selected: number = 0;
  @Local metric: number = 0;

  private active(): HourlyPoint {
    const hours: HourlyPoint[] = this.weather?.hourly ?? [];
    return hours.find((h: HourlyPoint): boolean => h.time === this.selected) ?? hours[0];
  }

  private reading(hour: HourlyPoint): string {
    if (this.metric === 1) { return hour.precipProb === undefined ? '—' : hour.precipProb + '%'; }
    if (this.metric === 2) { return hour.windSpeed === undefined ? '—' : UnitUtil.round1(hour.windSpeed) + ' km/h'; }
    return UnitUtil.convertTemp(hour.temperature, this.unit) + UnitUtil.tempSymbol(this.unit);
  }

  @Builder
  choice(index: number, title: Resource) {
    Button(title).fontSize(Tokens.FONT_CAPTION).constraintSize({ minHeight: Tokens.TOUCH_TARGET })
      .backgroundColor(index === this.metric ? Tokens.accent(this.dark) : Tokens.surfaceBg(this.dark))
      .fontColor(index === this.metric ? Tokens.cardBg(this.dark) : Tokens.ink(this.dark))
      .accessibilitySelected(index === this.metric)
      .onClick(() => { this.metric = index; })
  }

  @Builder
  details(point: HourlyPoint) {
    Column({ space: 6 }) {
      Text(DateTimeUtil.localStamp(point.time, this.weather?.location.timezone ?? 'UTC', this.lang))
        .fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark))
      Text(wmoDescription(point.weatherCode, this.lang) + ' · ' +
        UnitUtil.convertTemp(point.temperature, this.unit) + UnitUtil.tempSymbol(this.unit))
        .fontSize(Tokens.FONT_TITLE).fontWeight(FontWeight.Medium).fontColor(Tokens.ink(this.dark))
      Text() {
        Span($r('app.string.label_probability'))
        Span(point.precipProb === undefined ? '  —' : '  ' + point.precipProb + '%')
        if (point.precip !== undefined) { Span('  ·  ' + point.precip + ' mm') }
      }.fontSize(Tokens.FONT_BODY).fontColor(Tokens.ink(this.dark))
      Text() {
        Span($r('app.string.label_wind'))
        Span(point.windSpeed === undefined ? '  —' : '  ' + UnitUtil.round1(point.windSpeed) + ' km/h')
      }.fontSize(Tokens.FONT_BODY).fontColor(Tokens.ink(this.dark))
    }.alignItems(HorizontalAlign.Start).width('100%').accessibilityGroup(true)
  }

  build() {
    Column({ space: 10 }) {
      Text($r('app.string.label_hourly')).fontSize(Tokens.FONT_HEADLINE)
        .fontWeight(FontWeight.Medium).fontColor(Tokens.ink(this.dark))
      if ((this.weather?.hourly.length ?? 0) > 0) {
        this.details(this.active())
        Scroll() {
          Row({ space: 6 }) {
            this.choice(0, $r('app.string.label_temperature'))
            this.choice(1, $r('app.string.label_probability'))
            this.choice(2, $r('app.string.label_wind'))
          }
        }.scrollable(ScrollDirection.Horizontal).scrollBar(BarState.Off).width('100%')
        Scroll() {
          Row({ space: 6 }) {
            Repeat<HourlyPoint>(this.weather?.hourly ?? [])
              .each((ri: RepeatItem<HourlyPoint>) => {
                Button({ type: ButtonType.Normal }) {
                  Column({ space: 6 }) {
                    Text(DateTimeUtil.formatHour(ri.item.time, this.weather?.location.timezone ?? 'UTC', this.lang))
                      .fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark))
                    Text(this.reading(ri.item)).fontSize(Tokens.FONT_HEADLINE).fontWeight(FontWeight.Medium)
                      .fontColor(Tokens.ink(this.dark))
                  }.padding(12)
                }
                .borderRadius(Tokens.RADIUS_MD).backgroundColor(Tokens.surfaceBg(this.dark))
                .border({ width: ri.item.time === this.active().time ? 2 : 0, color: Tokens.accent(this.dark) })
                .accessibilitySelected(ri.item.time === this.active().time)
                .accessibilityText(DateTimeUtil.localStamp(ri.item.time, this.weather?.location.timezone ?? 'UTC',
                  this.lang) + ' ' + this.reading(ri.item))
                .onClick(() => { this.selected = ri.item.time; })
              }).key((h: HourlyPoint): string => h.time.toString())
          }
        }.scrollable(ScrollDirection.Horizontal).scrollBar(BarState.Auto).width('100%')
      } else {
        Text($r('app.string.no_data')).fontSize(Tokens.FONT_BODY).fontColor(Tokens.subInk(this.dark))
      }
    }.width('100%').padding(Tokens.SPACE_LG).alignItems(HorizontalAlign.Start)
      .borderRadius(Tokens.RADIUS_LG).backgroundColor(Tokens.cardBg(this.dark))
  }
}
