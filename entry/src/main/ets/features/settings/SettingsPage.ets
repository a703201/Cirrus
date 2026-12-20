import { AppSettings, TemperatureUnit, ThemeMode, MaterialTier, Tokens } from 'common';
import { listAllSources, WeatherSource } from 'data';
import { appStore } from '../../store/AppStore';
import { themeModel } from '../../store/ThemeModel';

/**
 * 设置页（重构，apple-design × HarmonyOS 原生）。
 *
 * - 分组卡片：外观 / 数据源 / 语言 / 更多；卡间 20vp 留白形成清晰分区；
 * - 行内为 标签 + 当前值（次文本色）+ chevron，点击态明确；卡内以发丝线分隔；
 * - 颜色统一走 `Tokens`（深浅色自适应，夜间可读）；
 * - ⚠️ `bindMenu` 必须**直接绑定在 build() 内联的行上**（放进 @Builder 会导致菜单点不开）。
 *
 * 位置管理改为入口 → 二级页 `Locations`（需求 5），geometryTransition 共享元素转场（需求 6）。
 */
@ComponentV2
export struct SettingsPage {
  @Param pageStack: NavPathStack = new NavPathStack();
  @Local saving: boolean = false;
  @Local saveError: boolean = false;

  private openKeyDialog(): void {
    this.pageStack.pushPath({ name: 'QWeatherConfig' });
  }

  private async saveSettings(patch: Partial<AppSettings>): Promise<void> {
    if (this.saving) { return; }
    this.saving = true;
    this.saveError = false;
    try {
      await appStore.updateSettings(patch);
    } catch (_) {
      this.saveError = true;
    } finally { this.saving = false; }
  }

  private async setNotifications(enabled: boolean): Promise<void> {
    if (this.saving) { return; }
    this.saving = true;
    this.saveError = false;
    try { await appStore.setAlertNotifications(enabled); }
    catch (_) { this.saveError = true; }
    finally { this.saving = false; }
  }

  private async switchSync(enabled: boolean): Promise<void> {
    if (this.saving) { return; }
    this.saving = true;
    this.saveError = false;
    try { await appStore.setDeviceSync(enabled); }
    catch (_) { this.saveError = true; }
    finally { this.saving = false; }
  }

  private async chooseSummary(hour: number): Promise<void> {
    if (this.saving) { return; }
    this.saving = true;
    this.saveError = false;
    try { await appStore.setSummaryHour(hour); }
    catch (_) { this.saveError = true; }
    finally { this.saving = false; }
  }

  private summaryLabel(hour: number): ResourceStr {
    if (hour === 6) { return '06:00 – 12:00'; }
    if (hour === 12) { return '12:00 – 18:00'; }
    if (hour === 18) { return '18:00 – 24:00'; }
    return $r('app.string.settings_off');
  }

  @Builder
  summaryMenu() {
    Menu() {
      ForEach([-1, 6, 12, 18], (hour: number) => {
        MenuItem({ content: this.summaryLabel(hour) }).selected(hour === appStore.settings.summaryHour)
          .onClick(() => { this.chooseSummary(hour); })
      }, (hour: number): string => hour.toString())
    }
  }

  private async setLanguage(lang: string): Promise<void> {
    await this.saveSettings({ language: lang });
  }

  private dk(): boolean {
    return themeModel.resolveDark();
  }

  build() {
    Scroll() {
      Column({ space: 20 }) {
        Text($r('app.string.tab_settings'))
          .fontSize(30)
          .fontWeight(FontWeight.Bold)
          .letterSpacing(-0.6)
          .fontColor(Tokens.ink(this.dk()))
          .width('100%')

        if (this.saveError) {
          Text($r('app.string.settings_save_failed')).fontSize(Tokens.FONT_BODY)
            .fontColor(Tokens.danger(this.dk())).width('100%')
        }
        if (this.saving) {
          Text($r('app.string.msg_loading')).fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dk()))
        }

        // ── 外观 ──
        Column() {
          Row({ space: 8 }) {
            Text($r('app.string.settings_theme')).fontSize(Tokens.FONT_HEADLINE).fontColor(Tokens.ink(this.dk())).layoutWeight(1)
            Text(this.themeLabel()).fontSize(Tokens.FONT_BODY).fontColor(Tokens.subInk(this.dk()))
            Text('›').fontSize(16).fontColor(Tokens.sectionTitle(this.dk())).accessibilityLevel('no')
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 15, bottom: 15 })
          .accessibilityGroup(true)
          .focusable(true)
          .bindMenu(this.themeMenu, { placement: Placement.BottomRight })

          Divider().color(Tokens.hairline(this.dk())).strokeWidth(0.5).margin({ left: 16, right: 16 })

          Row({ space: 8 }) {
            Text($r('app.string.settings_material')).fontSize(Tokens.FONT_HEADLINE).fontColor(Tokens.ink(this.dk())).layoutWeight(1)
            Text(this.materialLabel()).fontSize(Tokens.FONT_BODY).fontColor(Tokens.subInk(this.dk()))
            Text('›').fontSize(16).fontColor(Tokens.sectionTitle(this.dk())).accessibilityLevel('no')
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 15, bottom: 15 })
          .accessibilityGroup(true)
          .focusable(true)
          .bindMenu(this.materialMenu, { placement: Placement.BottomRight })

          Divider().color(Tokens.hairline(this.dk())).strokeWidth(0.5).margin({ left: 16, right: 16 })

          Row({ space: 8 }) {
            Text($r('app.string.settings_unit')).fontSize(Tokens.FONT_HEADLINE).fontColor(Tokens.ink(this.dk())).layoutWeight(1)
            Text(this.unitLabel()).fontSize(Tokens.FONT_BODY).fontColor(Tokens.subInk(this.dk()))
            Text('›').fontSize(16).fontColor(Tokens.sectionTitle(this.dk())).accessibilityLevel('no')
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 15, bottom: 15 })
          .accessibilityGroup(true)
          .focusable(true)
          .bindMenu(this.unitMenu, { placement: Placement.BottomRight })
        }
        .width('100%')
        .backgroundColor(Tokens.cardBg(this.dk()))
        .borderRadius(Tokens.RADIUS_LG)

        // ── 数据源 ──
        Column() {
          Row({ space: 8 }) {
            Text($r('app.string.settings_source')).fontSize(Tokens.FONT_HEADLINE).fontColor(Tokens.ink(this.dk())).layoutWeight(1)
            Text(this.sourceLabel()).fontSize(Tokens.FONT_BODY).fontColor(Tokens.subInk(this.dk()))
            Text('›').fontSize(16).fontColor(Tokens.sectionTitle(this.dk())).accessibilityLevel('no')
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 15, bottom: 15 })
          .accessibilityGroup(true)
          .focusable(true)
          .bindMenu(this.sourceMenu, { placement: Placement.BottomRight })

            if (appStore.protectedStorageUnavailable) {
              Text($r('app.string.settings_asset_failed')).padding(16).fontColor(Tokens.danger(this.dk()))
            }
            Divider().color(Tokens.hairline(this.dk())).strokeWidth(0.5).margin({ left: 16, right: 16 })
            Row({ space: 8 }) {
              Column({ space: 3 }) {
                Text($r('app.string.qweather_v1_setup'))
                  .fontSize(Tokens.FONT_HEADLINE).fontColor(Tokens.ink(this.dk()))
                Text(appStore.settings.qweatherApiKey.length > 0 || appStore.settings.qweatherApiHost.length > 0 &&
                  appStore.settings.qweatherAccessToken.length > 0
                  ? $r('app.string.qweather_key_configured') : $r('app.string.qweather_not_configured'))
                  .fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dk()))
              }
              .layoutWeight(1)
              Text($r('app.string.action_edit'))
                .fontSize(Tokens.FONT_BODY)
                .fontColor(Tokens.accent(this.dk()))
                .padding({ left: 10, right: 4, top: 4, bottom: 4 })
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 15, bottom: 15 })
            .accessibilityGroup(true)
            .onClick(() => {
              this.pageStack.pushPath({ name: 'QWeatherConfig' });
            })
        }
        .width('100%')
        .backgroundColor(Tokens.cardBg(this.dk()))
        .borderRadius(Tokens.RADIUS_LG)

        // ── 语言 ──
        Column() {
          Row({ space: 8 }) {
            Text($r('app.string.settings_language')).fontSize(Tokens.FONT_HEADLINE).fontColor(Tokens.ink(this.dk())).layoutWeight(1)
            Text(this.languageLabel()).fontSize(Tokens.FONT_BODY).fontColor(Tokens.subInk(this.dk()))
            Text('›').fontSize(16).fontColor(Tokens.sectionTitle(this.dk())).accessibilityLevel('no')
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 15, bottom: 15 })
          .accessibilityGroup(true)
          .focusable(true)
          .bindMenu(this.languageMenu, { placement: Placement.BottomRight })
        }
        .width('100%')
        .backgroundColor(Tokens.cardBg(this.dk()))
        .borderRadius(Tokens.RADIUS_LG)

        Column({ space: 16 }) {
          Row({ space: 12 }) {
            Text($r('app.string.settings_reduce_motion')).layoutWeight(1)
              .fontSize(Tokens.FONT_BODY).fontColor(Tokens.ink(this.dk()))
            Toggle({ type: ToggleType.Switch, isOn: appStore.settings.reduceMotion })
              .enabled(!this.saving).accessibilityText($r('app.string.settings_reduce_motion'))
              .onChange((isOn: boolean) => { this.saveSettings({ reduceMotion: isOn }); })
          }
          Row({ space: 12 }) {
            Column({ space: 4 }) {
              Text($r('app.string.settings_local_alerts')).fontSize(Tokens.FONT_BODY).fontColor(Tokens.ink(this.dk()))
              Text(appStore.settings.sourceId === 'qweather' ? $r('app.string.settings_local_alerts_hint') :
                $r('app.string.alerts_unsupported')).fontSize(Tokens.FONT_CAPTION)
                .fontColor(Tokens.subInk(this.dk()))
            }.layoutWeight(1).alignItems(HorizontalAlign.Start)
            Toggle({ type: ToggleType.Switch, isOn: appStore.settings.alertNotifications })
              .enabled(!this.saving && (appStore.settings.alertNotifications || appStore.settings.sourceId === 'qweather'))
              .accessibilityText($r('app.string.settings_local_alerts'))
              .onChange((isOn: boolean) => { this.setNotifications(isOn); })
          }
          Divider().color(Tokens.hairline(this.dk()))
          Column({ space: 8 }) {
            Text($r('app.string.settings_summary')).fontSize(Tokens.FONT_BODY).fontColor(Tokens.ink(this.dk()))
            Text($r('app.string.settings_summary_hint')).fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dk()))
            Button(this.summaryLabel(appStore.settings.summaryHour)).buttonStyle(ButtonStyleMode.NORMAL)
              .enabled(!this.saving).constraintSize({ minHeight: Tokens.TOUCH_TARGET })
              .bindMenu(this.summaryMenu, { placement: Placement.BottomRight })
          }.alignItems(HorizontalAlign.Start).width('100%')
          if (appStore.backgroundError) {
            Text($r('app.string.settings_background_failed')).fontColor(Tokens.danger(this.dk()))
            Button($r('app.string.action_retry')).onClick(() => { appStore.reconcileBackground(); })
          }
        }.padding(16).width('100%').backgroundColor(Tokens.cardBg(this.dk())).borderRadius(Tokens.RADIUS_LG)

        Column({ space: 10 }) {
          Row({ space: 8 }) {
            Text($r('app.string.privacy_flow_sync_title')).fontColor(Tokens.ink(this.dk())).layoutWeight(1)
            Toggle({ type: ToggleType.Switch, isOn: appStore.settings.deviceSyncEnabled })
              .enabled(!this.saving).accessibilityText($r('app.string.privacy_flow_sync_title'))
              .onChange((enabled: boolean) => { this.switchSync(enabled); })
          }
          Text($r('app.string.privacy_flow_sync_body')).fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dk()))
          if (appStore.settings.deviceSyncEnabled && appStore.syncUnavailable) {
            Text($r('app.string.sync_waiting')).fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.danger(this.dk()))
            Button($r('app.string.action_retry')).onClick(() => { appStore.retrySync(); })
          }
        }.width('100%').alignItems(HorizontalAlign.Start).padding(16)
          .backgroundColor(Tokens.cardBg(this.dk())).borderRadius(Tokens.RADIUS_LG)

        // ── 更多（入口页）──
        Column() {
          Row({ space: 8 }) {
            Text($r('app.string.tab_locations')).fontSize(Tokens.FONT_HEADLINE).fontColor(Tokens.ink(this.dk())).layoutWeight(1)
            Text('›').fontSize(16).fontColor(Tokens.sectionTitle(this.dk())).accessibilityLevel('no')
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 15, bottom: 15 })
          .accessibilityGroup(true)
          .geometryTransition('geo-locations')
          .onClick(() => {
            this.pageStack.pushPath({ name: 'Locations' });
          })

          Divider().color(Tokens.hairline(this.dk())).strokeWidth(0.5).margin({ left: 16, right: 16 })

          Row({ space: 8 }) {
            Text($r('app.string.settings_privacy')).fontSize(Tokens.FONT_HEADLINE).fontColor(Tokens.ink(this.dk())).layoutWeight(1)
            Text('›').fontSize(16).fontColor(Tokens.sectionTitle(this.dk())).accessibilityLevel('no')
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 15, bottom: 15 })
          .accessibilityGroup(true)
          .geometryTransition('geo-privacy')
          .onClick(() => {
            this.pageStack.pushPath({ name: 'Privacy' });
          })
        }
        .width('100%')
        .backgroundColor(Tokens.cardBg(this.dk()))
        .borderRadius(Tokens.RADIUS_LG)
      }
      .padding({ top: 24, left: 16, right: 16, bottom: 108 })
      .width('100%')
      .constraintSize({ maxWidth: 760 })
    }
    .width('100%')
    .height('100%')
    .align(Alignment.TopStart)
    .scrollBar(BarState.Off)
  }

  @Builder
  sourceMenu() {
    Menu() {
      ForEach(listAllSources(), (src: WeatherSource) => {
        MenuItem({
          content: src.needApiKey && !src.isAvailable()
            ? $r('app.string.qweather_source_unconfigured')
            : src.displayName
        })
          .selected(src.id === appStore.settings.sourceId)
          .onClick(() => {
            if (!src.isAvailable()) {
              this.openKeyDialog();
              return;
            }
            this.saveSettings({ sourceId: src.id });
          })
      }, (src: WeatherSource) => src.id)
    }
  }

  @Builder
  unitMenu() {
    Menu() {
      MenuItem({ content: $r('app.string.unit_celsius') })
        .selected(appStore.settings.temperatureUnit === TemperatureUnit.CELSIUS)
        .onClick(() => {
          this.saveSettings({ temperatureUnit: TemperatureUnit.CELSIUS });
        })
      MenuItem({ content: $r('app.string.unit_fahrenheit') })
        .selected(appStore.settings.temperatureUnit === TemperatureUnit.FAHRENHEIT)
        .onClick(() => {
          this.saveSettings({ temperatureUnit: TemperatureUnit.FAHRENHEIT });
        })
    }
  }

  @Builder
  themeMenu() {
    Menu() {
      MenuItem({ content: $r('app.string.settings_theme_auto') })
        .selected(appStore.settings.theme === ThemeMode.AUTO)
        .onClick(() => {
          this.saveSettings({ theme: ThemeMode.AUTO });
        })
      MenuItem({ content: $r('app.string.settings_theme_light') })
        .selected(appStore.settings.theme === ThemeMode.LIGHT)
        .onClick(() => {
          this.saveSettings({ theme: ThemeMode.LIGHT });
        })
      MenuItem({ content: $r('app.string.settings_theme_dark') })
        .selected(appStore.settings.theme === ThemeMode.DARK)
        .onClick(() => {
          this.saveSettings({ theme: ThemeMode.DARK });
        })
    }
  }

  @Builder
  materialMenu() {
    Menu() {
      MenuItem({ content: $r('app.string.material_auto') })
        .selected(appStore.settings.materialLevel === MaterialTier.AUTO)
        .onClick(() => {
          this.saveSettings({ materialLevel: MaterialTier.AUTO });
        })
      MenuItem({ content: $r('app.string.material_exquisite') })
        .selected(appStore.settings.materialLevel === MaterialTier.EXQUISITE)
        .onClick(() => {
          this.saveSettings({ materialLevel: MaterialTier.EXQUISITE });
        })
      MenuItem({ content: $r('app.string.material_gentle') })
        .selected(appStore.settings.materialLevel === MaterialTier.GENTLE)
        .onClick(() => {
          this.saveSettings({ materialLevel: MaterialTier.GENTLE });
        })
      MenuItem({ content: $r('app.string.material_smooth') })
        .selected(appStore.settings.materialLevel === MaterialTier.SMOOTH)
        .onClick(() => {
          this.saveSettings({ materialLevel: MaterialTier.SMOOTH });
        })
    }
  }

  @Builder
  languageMenu() {
    Menu() {
      MenuItem({ content: $r('app.string.settings_language_system') })
        .selected(appStore.settings.language === 'system')
        .onClick(() => {
          this.setLanguage('system');
        })
      MenuItem({ content: '中文' })
        .selected(appStore.settings.language === 'zh-CN')
        .onClick(() => {
          this.setLanguage('zh-CN');
        })
      MenuItem({ content: 'English' })
        .selected(appStore.settings.language === 'en')
        .onClick(() => {
          this.setLanguage('en');
        })
      MenuItem({ content: 'Français' })
        .selected(appStore.settings.language === 'fr-FR')
        .onClick(() => {
          this.setLanguage('fr-FR');
        })
      MenuItem({ content: '日本語' })
        .selected(appStore.settings.language === 'ja-JP')
        .onClick(() => {
          this.setLanguage('ja-JP');
        })
      MenuItem({ content: '한국어' })
        .selected(appStore.settings.language === 'ko-KR')
        .onClick(() => {
          this.setLanguage('ko-KR');
        })
      MenuItem({ content: 'Español' })
        .selected(appStore.settings.language === 'es-ES')
        .onClick(() => {
          this.setLanguage('es-ES');
        })
      MenuItem({ content: 'Deutsch' })
        .selected(appStore.settings.language === 'de-DE')
        .onClick(() => {
          this.setLanguage('de-DE');
        })
    }
  }

  private sourceLabel(): string {
    const list: WeatherSource[] = listAllSources();
    const found: WeatherSource | undefined =
      list.find((s: WeatherSource) => s.id === appStore.settings.sourceId);
    return found ? found.displayName : '';
  }

  private unitLabel(): Resource {
    return appStore.settings.temperatureUnit === TemperatureUnit.CELSIUS
      ? $r('app.string.unit_celsius')
      : $r('app.string.unit_fahrenheit');
  }

  private themeLabel(): Resource {
    if (appStore.settings.theme === ThemeMode.LIGHT) {
      return $r('app.string.settings_theme_light');
    }
    if (appStore.settings.theme === ThemeMode.DARK) {
      return $r('app.string.settings_theme_dark');
    }
    return $r('app.string.settings_theme_auto');
  }

  private materialLabel(): Resource {
    if (appStore.settings.materialLevel === MaterialTier.EXQUISITE) {
      return $r('app.string.material_exquisite');
    }
    if (appStore.settings.materialLevel === MaterialTier.GENTLE) {
      return $r('app.string.material_gentle');
    }
    if (appStore.settings.materialLevel === MaterialTier.SMOOTH) {
      return $r('app.string.material_smooth');
    }
    return $r('app.string.material_auto');
  }

  private languageLabel(): ResourceStr {
    switch (appStore.settings.language) {
      case 'zh-CN':
        return '中文';
      case 'en':
        return 'English';
      case 'fr-FR':
        return 'Français';
      case 'ja-JP':
        return '日本語';
      case 'ko-KR':
        return '한국어';
      case 'es-ES':
        return 'Español';
      case 'de-DE':
        return 'Deutsch';
      default:
        return $r('app.string.settings_language_system');
    }
  }
}
