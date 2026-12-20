/**
 * 桌面/锁屏服务卡片 UI（P1-7, PRD F08）。
 *
 * 采用 V1 @Component + @LocalStorageProp：Form 通过 LocalStorage 下发 formBindingData，
 * 卡片用 @LocalStorageProp 读取各字段。注意——@LocalStorageProp 在 @ComponentV2 下被禁用
 * （见 build 红线），故本卡片独立使用 V1 组件，不与 App 的 V2 组件混用。
 * 点击卡片经 postCardAction 拉起主 Ability（碰卡软件同款交互）。
 */
const formStorage: LocalStorage = new LocalStorage();
@Entry(formStorage)
@Component
struct WeatherForm {
  @LocalStorageProp('locationName') locationName: string = '';
  @LocalStorageProp('temperature') temperature: string = '--';
  @LocalStorageProp('condition') condition: string = '';
  @LocalStorageProp('tempMax') tempMax: string = '';
  @LocalStorageProp('tempMin') tempMin: string = '';
  @LocalStorageProp('updatedAt') updatedAt: string = '';
  @LocalStorageProp('iconKey') iconKey: string = '';
  @LocalStorageProp('locationId') locationId: string = '';
  @LocalStorageProp('stale') stale: boolean = false;
  @LocalStorageProp('source') source: string = '';
  @LocalStorageProp('dark') dark: boolean = false;

  build() {
    Column({ space: 6 }) {
      Row() {
        Text(this.locationName || (this.locationId === 'current' ? $r('app.string.current_location') : ''))
          .fontSize(12)
          .fontColor(this.dark ? '#C6CDD8' : '#465268')
          .layoutWeight(1)
          .maxLines(1)
          .textAlign(TextAlign.Start)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
        Text(this.updatedAt)
          .fontSize(10)
          .fontColor(this.dark ? '#C6CDD8' : '#465268')
          .maxLines(1)
      }
      .width('100%')

      Row({ space: 10 }) {
        if (this.iconKey) {
          Image($r('common.media.' + this.iconKey))
            .width(34)
            .height(34)
            .fillColor('#3B82F6')
        }
        Text(this.temperature)
          .fontSize(34)
          .fontWeight(FontWeight.Lighter)
          .fontColor(this.dark ? '#FFFFFF' : '#1A1A1A')
        Column({ space: 3 }) {
          Text(this.condition)
            .fontSize(13)
            .fontColor(this.dark ? '#C6CDD8' : '#4A4A4A')
            .maxLines(1)
          Row({ space: 6 }) {
            if (this.tempMax) {
              Text(this.tempMax)
                .fontSize(11)
                .fontColor(this.dark ? '#C6CDD8' : '#526171')
            }
            if (this.tempMin) {
              Text(this.tempMin)
                .fontSize(11)
                .fontColor(this.dark ? '#C6CDD8' : '#526171')
            }
          }
        }
        .alignItems(HorizontalAlign.Start)
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      if (this.stale) {
        Text($r('app.string.weather_stale')).fontSize(11).fontColor(this.dark ? '#F0C36A' : '#8D4A00')
      }
      if (this.source.length > 0) {
        Text(this.source).fontSize(11).fontColor(this.dark ? '#C6CDD8' : '#526171')
      }
      if (this.locationId.length > 0 && this.temperature === '--') {
        Text($r('app.string.weather_load_failed')).fontSize(12).fontColor(this.dark ? '#FFFFFF' : '#1A1A1A')
      }
      if (this.locationId.length === 0) {
        Text($r('app.string.weather_empty_title')).fontSize(14).fontColor(this.dark ? '#FFFFFF' : '#1A1A1A')
      }
    }
    .width('100%')
    .height('100%')
    .padding(14)
    .justifyContent(FlexAlign.Center)
    .backgroundColor(this.dark ? '#17202D' : '#F4F8FD')
    .borderRadius(16)
    .onClick(() => {
      postCardAction(this, {
        action: 'router',
        abilityName: 'EntryAbility',
        params: { targetPage: this.locationId ? 'pages/Index' : 'Locations', locationId: this.locationId }
      });
    })
  }
}
