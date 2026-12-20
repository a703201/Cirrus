import { MinutelyPoint, Tokens, DateTimeUtil } from 'common';

/** Each value is an accumulation over its provider interval. */
@ComponentV2
export struct MinutelyPage {
  @Param minutely: MinutelyPoint[] | undefined = undefined;
  @Param summary: string = '';
  @Param dark: boolean = false;
  @Param timezone: string = 'UTC';
  @Param lang: string = 'en';

  @Local expanded: boolean = false;
  @Local selected: number = 0;

  private amount(point: MinutelyPoint): string {
    return point.precip + ' mm' + (point.intervalMinutes ? ' / ' + point.intervalMinutes + ' min' : '');
  }

  private active(): MinutelyPoint {
    const points: MinutelyPoint[] = this.minutely ?? [];
    return points.find((point: MinutelyPoint): boolean => point.time === this.selected) ?? points[0];
  }

  private scaleMax(): number {
    const maximum: number = this.maxPrecip();
    if (maximum <= 1) { return 1; }
    if (maximum <= 5) { return 5; }
    if (maximum <= 10) { return 10; }
    return Math.ceil(maximum / 10) * 10;
  }

  private timeLabel(last: boolean): string {
    const points: MinutelyPoint[] = this.minutely ?? [];
    const point: MinutelyPoint | undefined = points[last ? points.length - 1 : 0];
    return point ? DateTimeUtil.formatHour(point.time, this.timezone, this.lang) : '';
  }

  private maxPrecip(): number {
    let m: number = 0;
    const list: MinutelyPoint[] = this.minutely ?? [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].precip > m) {
        m = list[i].precip;
      }
    }
    return m;
  }

  private barHeight(p: number): number {
    if (p <= 0) {
      return 0;
    }
    return Math.max(1, Math.round(64 * p / this.scaleMax()));
  }

  build() {
    if ((this.minutely?.length ?? 0) > 0) {
      Column({ space: 10 }) {
        Text($r('app.string.label_minutely'))
          .fontSize(Tokens.FONT_CAPTION + 1)
          .fontWeight(FontWeight.Medium)
          .fontColor(Tokens.sectionTitle(this.dark))
          .letterSpacing(0.4)
        Column({ space: 8 }) {
          if (this.summary.length > 0) {
            Text(this.summary)
              .fontSize(Tokens.FONT_CAPTION + 1)
              .fontColor(Tokens.subInk(this.dark))
          } else if (this.maxPrecip() <= 0) {
            Text($r('app.string.minutely_no_rain'))
              .fontSize(Tokens.FONT_CAPTION + 1)
              .fontColor(Tokens.subInk(this.dark))
          }
          Text($r('app.string.forecast_coverage')).fontSize(Tokens.FONT_CAPTION)
            .fontColor(Tokens.subInk(this.dark))
          Text(DateTimeUtil.localStamp(this.active().time, this.timezone, this.lang) + '  ·  ' + this.amount(this.active()))
            .fontSize(Tokens.FONT_BODY).fontWeight(FontWeight.Medium).fontColor(Tokens.ink(this.dark))
          Text() {
            Span($r('app.string.label_interval'))
            Span('  0 – ' + this.scaleMax() + ' mm')
          }
            .fontSize(Tokens.FONT_CAPTION)
            .fontColor(Tokens.subInk(this.dark))
          Row({ space: 3 }) {
            Repeat<MinutelyPoint>(this.minutely ?? [])
              .each((ri: RepeatItem<MinutelyPoint>) => {
                Column()
                  .layoutWeight(1)
                  .height(this.barHeight(ri.item.precip))
                  .backgroundColor(ri.item.time === this.active().time ? Tokens.ink(this.dark) : Tokens.accent(this.dark))
                  .borderRadius(3)
                  .accessibilityLevel('no')
              })
              .key((m: MinutelyPoint) => m.time.toString())
          }
          .width('100%')
          .height(64)
          .alignItems(VerticalAlign.Bottom)
          Divider().color(Tokens.hairline(this.dark))
          Row() {
            Text(this.timeLabel(false)).layoutWeight(1).fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark))
            Text('mm').fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark))
            Text(this.timeLabel(true)).layoutWeight(1).textAlign(TextAlign.End)
              .fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark))
          }
          Button(this.expanded ? $r('app.string.action_collapse') : $r('app.string.action_details'))
            .buttonStyle(ButtonStyleMode.TEXTUAL).constraintSize({ minHeight: Tokens.TOUCH_TARGET })
            .fontColor(Tokens.accent(this.dark)).onClick(() => { this.expanded = !this.expanded; })
          if (this.expanded) {
            Repeat<MinutelyPoint>(this.minutely ?? []).each((ri: RepeatItem<MinutelyPoint>) => {
              Button({ type: ButtonType.Normal }) {
                Row({ space: 8 }) {
                  Text(DateTimeUtil.formatHour(ri.item.time, this.timezone, this.lang))
                    .fontColor(Tokens.ink(this.dark)).fontSize(Tokens.FONT_BODY).layoutWeight(1)
                  Text(this.amount(ri.item)).fontSize(Tokens.FONT_BODY).fontColor(Tokens.ink(this.dark))
                    .constraintSize({ maxWidth: '65%' })
                }.width('100%').padding(8).constraintSize({ minHeight: Tokens.TOUCH_TARGET })
              }.width('100%').accessibilityGroup(true).borderRadius(Tokens.RADIUS_SM)
                .accessibilitySelected(ri.item.time === this.active().time)
                .backgroundColor(ri.item.time === this.active().time ? Tokens.surfaceBg(this.dark) : Color.Transparent)
                .onClick(() => { this.selected = ri.item.time; })
            }).key((point: MinutelyPoint): string => point.time.toString())
          }
        }
        .width('100%')
        .padding(14)
        .backgroundColor(Tokens.cardBg(this.dark))
        .borderRadius(Tokens.RADIUS_LG)
        .alignItems(HorizontalAlign.Start)
      }
      .width('100%')
      .alignItems(HorizontalAlign.Start)
    }
  }
}
