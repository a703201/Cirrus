import { AirQuality, CurrentWeather, TemperatureUnit, Tokens } from 'common';

@ComponentV2
export struct DetailsPage {
  @Param current: CurrentWeather | undefined = undefined;
  @Param airQuality: AirQuality | undefined = undefined;
  @Param unit: TemperatureUnit = TemperatureUnit.CELSIUS;
  @Param dark: boolean = false;

  private aqiLabel(): string {
    return this.airQuality?.category ?? '—';
  }

  private measurement(amount: number | undefined, suffix: string): string {
    return amount === undefined || !Number.isFinite(amount) ? '—' : `${Math.round(amount * 10) / 10}${suffix}`;
  }

  build() {
    Column({ space: 10 }) {
      Text($r('app.string.label_details'))
        .fontSize(Tokens.FONT_CAPTION + 1)
        .fontWeight(FontWeight.Medium)
        .fontColor(Tokens.sectionTitle(this.dark))
        .letterSpacing(0.4)
      if (this.current) {
        Column({ space: 10 }) {
          Row({ space: 10 }) {
            this.metric($r('app.string.label_humidity'), this.measurement(this.current.humidity, '%'))
            this.metric($r('app.string.label_wind'), this.current.windSpeed === undefined ? '—'
              : `${Math.round(this.current.windSpeed * 10) / 10} km/h`)
          }
          Row({ space: 10 }) {
            this.metric($r('app.string.label_pressure'), this.measurement(this.current.pressure, ' hPa'))
            this.metric($r('app.string.label_uv'), this.current.uvIndex === undefined
              ? '—' : `${this.current.uvIndex}`)
          }
          Row({ space: 10 }) {
            this.metric($r('app.string.label_visibility'), this.measurement(this.current.visibility, ' km'))
            this.metric($r('app.string.label_cloud'), this.measurement(this.current.cloud, '%'))
          }
          if (this.airQuality) {
            Text(this.airQuality.standard ?? '—')
              .fontSize(Tokens.FONT_CAPTION)
              .fontColor(Tokens.subInk(this.dark))
              .width('100%')
            Row({ space: 10 }) {
              this.metric($r('app.string.label_aqi'), `${this.airQuality.aqi}`)
              this.metric('PM2.5', this.airQuality.pm25 === undefined ? '—' : `${this.airQuality.pm25} μg/m³`)
            }
            Row({ space: 10 }) {
              this.metric('PM10', this.airQuality.pm10 === undefined ? '—' : `${this.airQuality.pm10} μg/m³`)
              this.metric($r('app.string.label_air_quality'), this.aqiLabel())
            }
          }
        }
        .width('100%')
        .padding(16)
        .backgroundColor(Tokens.cardBg(this.dark))
        .borderRadius(Tokens.RADIUS_LG)
      }
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  metric(label: Resource | string, value: string) {
    Column({ space: 4 }) {
      Text(label).fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark))
      Text(value)
        .fontSize(Tokens.FONT_HEADLINE + 1)
        .fontWeight(FontWeight.Medium)
        .fontColor(Tokens.ink(this.dark))
    }
    .padding(12)
    .layoutWeight(1)
    .borderRadius(Tokens.RADIUS_SM)
    .alignItems(HorizontalAlign.Start)
    .accessibilityGroup(true)
  }
}
