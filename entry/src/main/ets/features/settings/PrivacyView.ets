import { bundleManager } from '@kit.AbilityKit';
import { rdbStore } from 'data';
import { uiState } from '../../store/UiState';
import { appStore } from '../../store/AppStore';
import { Tokens } from 'common';
import { themeModel } from '../../store/ThemeModel';

/**
 * 数据流向 + 隐私政策（二级页）。标题栏/返回由 HdsNavDestination 原生提供；
 * 共享元素转场 `geo-privacy`（与设置页入口行配对）；颜色走 Tokens（夜间可读）。
 */
@ComponentV2
export struct PrivacyView {
  @Param pageStack: NavPathStack = new NavPathStack();
  @Local confirming: boolean = false;
  @Local busy: boolean = false;
  @Local failed: boolean = false;
  @Local cacheSize: string = '—';
  @Local version: string = '';

  aboutToAppear(): void {
    this.updateBytes();
    try {
      this.version = bundleManager.getBundleInfoForSelfSync(bundleManager.BundleFlag.GET_BUNDLE_INFO_DEFAULT).versionName;
    } catch (_) { this.version = ''; }
  }

  private async updateBytes(): Promise<void> {
    try {
      const bytes: number = await rdbStore.cacheBytes();
      this.cacheSize = bytes < 1024 ? bytes + ' B' : (bytes / 1024).toFixed(1) + ' KiB';
    } catch (_) { this.cacheSize = '—'; }
  }

  private async clear(all: boolean): Promise<void> {
    if (this.busy || (all && !this.confirming)) { return; }
    this.busy = true;
    this.failed = false;
    try {
      if (all) {
        await appStore.clearLocalData();
        uiState.tabIndex = 0;
        this.pageStack.clear();
      } else { await rdbStore.clearLocal(false); }
    } catch (_) { this.failed = true; }
    finally {
      this.confirming = false;
      this.busy = false;
      if (!all || this.failed) { await this.updateBytes(); }
    }
  }

  @Builder
  controls() {
    Column({ space: 12 }) {
      Row({ space: 8 }) {
        Text($r('app.string.cache_label')).layoutWeight(1).fontSize(Tokens.FONT_HEADLINE)
          .fontColor(Tokens.ink(this.dark()))
        Text(this.cacheSize).fontColor(Tokens.subInk(this.dark()))
      }.width('100%')
      Button($r('app.string.cache_clear')).enabled(!this.busy && !this.confirming)
        .constraintSize({ minHeight: Tokens.TOUCH_TARGET }).onClick(() => { this.clear(false); })
      Text($r('app.string.privacy_policy_storage_body')).fontColor(Tokens.subInk(this.dark()))
        .fontSize(Tokens.FONT_CAPTION)
      if (this.confirming) {
        Button($r('app.string.action_cancel')).enabled(!this.busy)
          .constraintSize({ minHeight: Tokens.TOUCH_TARGET }).onClick(() => { this.confirming = false; })
        Button($r('app.string.action_confirm_delete')).backgroundColor('#B3261E').fontColor(Color.White)
          .enabled(!this.busy).constraintSize({ minHeight: Tokens.TOUCH_TARGET }).onClick(() => { this.clear(true); })
      } else {
        Button($r('app.string.clear_local')).enabled(!this.busy).buttonStyle(ButtonStyleMode.TEXTUAL)
          .fontColor(Tokens.danger(this.dark())).constraintSize({ minHeight: Tokens.TOUCH_TARGET })
          .onClick(() => { this.confirming = true; })
      }
      if (this.busy) { LoadingProgress().width(28).height(28) }
      if (this.failed) { Text($r('app.string.clear_failed')).fontColor(Tokens.danger(this.dark())) }
    }.width('100%').padding(16).backgroundColor(Tokens.cardBg(this.dark())).borderRadius(Tokens.RADIUS_LG)
  }

  private dark(): boolean {
    return themeModel.resolveDark();
  }

  build() {
    Column({ space: 12 }) {
      Scroll() {
        Column({ space: 12 }) {
          this.controls()
          this.dataFlowCard()
          this.permissionsCard()
          this.thirdPartyCard()
          this.policyCard()

          Text() {
            Span($r('app.string.app_name'))
            Span('  ' + this.version)
          }.fontColor(Tokens.subInk(this.dark()))
          Text($r('app.string.privacy_meta_note'))
            .fontSize(Tokens.FONT_CAPTION)
            .fontColor(Tokens.sectionTitle(this.dark()))
            .textAlign(TextAlign.Center)
            .width('100%')
        }
        .width('100%')
      }
      .layoutWeight(1)
      .width('100%')
      .scrollBar(BarState.Auto)
    }
    .padding({ top: 12, left: 16, right: 16, bottom: 24 })
    .width('100%')
    .height('100%')
    .alignItems(HorizontalAlign.Start)
    .geometryTransition('geo-privacy')
  }

  @Builder
  dataFlowCard() {
    Column({ space: 10 }) {
      Text($r('app.string.privacy_data_flow_title'))
        .fontSize(Tokens.FONT_HEADLINE)
        .fontWeight(FontWeight.Medium)
        .fontColor(Tokens.ink(this.dark()))
      this.itemRow($r('app.string.privacy_flow_out_title'), $r('app.string.privacy_flow_out_body'))
      this.itemRow($r('app.string.privacy_flow_local_title'), $r('app.string.privacy_flow_local_body'))
      this.itemRow($r('app.string.privacy_flow_sync_title'), $r('app.string.privacy_flow_sync_body'))
      this.itemRow($r('app.string.privacy_flow_push_title'), $r('app.string.privacy_flow_push_body'))
    }
    .width('100%')
    .padding(16)
    .backgroundColor(Tokens.cardBg(this.dark()))
    .borderRadius(Tokens.RADIUS_LG)
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  permissionsCard() {
    Column({ space: 10 }) {
      Text($r('app.string.privacy_permissions_title'))
        .fontSize(Tokens.FONT_HEADLINE)
        .fontWeight(FontWeight.Medium)
        .fontColor(Tokens.ink(this.dark()))
      this.itemRow($r('app.string.privacy_perm_internet_title'), $r('app.string.privacy_perm_internet_body'))
      this.itemRow($r('app.string.privacy_perm_location_title'), $r('app.string.privacy_perm_location_body'))
      this.itemRow($r('app.string.privacy_perm_notification_title'), $r('app.string.privacy_perm_notification_body'))
    }
    .width('100%')
    .padding(16)
    .backgroundColor(Tokens.cardBg(this.dark()))
    .borderRadius(Tokens.RADIUS_LG)
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  thirdPartyCard() {
    Column({ space: 10 }) {
      Text($r('app.string.privacy_third_party_title'))
        .fontSize(Tokens.FONT_HEADLINE)
        .fontWeight(FontWeight.Medium)
        .fontColor(Tokens.ink(this.dark()))
      this.itemRow($r('app.string.privacy_third_openmeteo_title'), $r('app.string.privacy_third_openmeteo_body'))
      this.itemRow($r('app.string.privacy_third_qweather_title'), $r('app.string.privacy_third_qweather_body'))
    }
    .width('100%')
    .padding(16)
    .backgroundColor(Tokens.cardBg(this.dark()))
    .borderRadius(Tokens.RADIUS_LG)
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  policyCard() {
    Column({ space: 10 }) {
      Text($r('app.string.privacy_policy_title'))
        .fontSize(Tokens.FONT_HEADLINE)
        .fontWeight(FontWeight.Medium)
        .fontColor(Tokens.ink(this.dark()))
      this.itemRow($r('app.string.privacy_policy_collect_title'), $r('app.string.privacy_policy_collect_body'))
      this.itemRow($r('app.string.privacy_policy_minors_title'), $r('app.string.privacy_policy_minors_body'))
      this.itemRow($r('app.string.privacy_policy_cross_border_title'), $r('app.string.privacy_policy_cross_border_body'))
    }
    .width('100%')
    .padding(16)
    .backgroundColor(Tokens.cardBg(this.dark()))
    .borderRadius(Tokens.RADIUS_LG)
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  itemRow(label: Resource, body: Resource) {
    Column({ space: 2 }) {
      Text(label)
        .fontSize(Tokens.FONT_CAPTION + 1)
        .fontWeight(FontWeight.Medium)
        .fontColor(Tokens.ink(this.dark()))
      Text(body)
        .fontSize(Tokens.FONT_CAPTION)
        .fontColor(Tokens.subInk(this.dark()))
    }
    .width('100%')
    .alignItems(HorizontalAlign.Start)
    .accessibilityGroup(true)
  }
}
