import { QWeatherSource, QWeatherConfig } from 'data';
import { Tokens } from 'common';
import { appStore } from '../../store/AppStore';
import { themeModel } from '../../store/ThemeModel';

@ComponentV2
export struct QWeatherConfigPage {
  @Param pageStack: NavPathStack = new NavPathStack();
  @Local hostInput: string = '';
  @Local tokenInput: string = '';
  @Local tokenVisible: boolean = false;
  @Local verifying: boolean = false;
  @Local errorMessage: ResourceStr = '';
  private active: boolean = false;
  private operationId: number = 0;

  aboutToAppear(): void {
    this.active = true;
    this.hostInput = appStore.settings.qweatherApiHost;
    this.tokenInput = appStore.settings.qweatherAccessToken;
  }

  aboutToDisappear(): void {
    this.active = false;
    this.operationId++;
    this.tokenInput = '';
  }

  private dark(): boolean {
    return themeModel.resolveDark();
  }

  private async saveCredentials(): Promise<void> {
    if (this.verifying) {
      return;
    }
    const host: string = this.hostInput.trim().toLowerCase();
    const token: string = this.tokenInput.trim();
    this.errorMessage = '';
    if (!QWeatherSource.isValidModernHost(host)) {
      this.errorMessage = $r('app.string.qweather_host_invalid');
      return;
    }
    if (token.length === 0) {
      this.errorMessage = $r('app.string.qweather_token_empty');
      return;
    }
    const tokenStatus: string = QWeatherConfig.tokenStatus(token);
    if (tokenStatus !== 'ready') {
      this.errorMessage = tokenStatus === 'expired' ? $r('app.string.qweather_token_expired')
        : $r('app.string.qweather_token_invalid');
      return;
    }
    const operationId: number = ++this.operationId;
    this.verifying = true;
    try {
      const verified: boolean = await QWeatherSource.verifyModern(host, token);
      if (!this.active || operationId !== this.operationId) {
        return;
      }
      if (!verified) {
        this.errorMessage = $r('app.string.qweather_key_invalid');
        return;
      }
      await appStore.updateSettings({ qweatherApiHost: host, qweatherAccessToken: token, sourceId: 'qweather' });
      if (this.active && operationId === this.operationId) {
        this.getUIContext().getPromptAction().showToast({ message: $r('app.string.qweather_v1_saved') });
        this.pageStack.pop();
      }
    } catch (_) {
      if (this.active && operationId === this.operationId) {
        this.errorMessage = $r('app.string.settings_save_failed');
      }
    } finally {
      if (this.active && operationId === this.operationId) {
        this.verifying = false;
      }
    }
  }

  private async clearCredentials(): Promise<void> {
    if (this.verifying) {
      return;
    }
    this.verifying = true;
    try {
      await appStore.updateSettings({ qweatherApiHost: '', qweatherAccessToken: '', qweatherApiKey: '' });
      if (this.active) {
        this.hostInput = '';
        this.tokenInput = '';
        this.getUIContext().getPromptAction().showToast({ message: $r('app.string.qweather_v1_cleared') });
        this.pageStack.pop();
      }
    } catch (_) {
      if (this.active) {
        this.errorMessage = $r('app.string.settings_save_failed');
      }
    } finally {
      this.verifying = false;
    }
  }

  build() {
    Scroll() {
      Column({ space: 16 }) {
        Text($r('app.string.qweather_v1_desc'))
          .fontSize(Tokens.FONT_BODY)
          .lineHeight(22)
          .fontColor(Tokens.subInk(this.dark()))
          .width('100%')

        Column({ space: 12 }) {
          Text($r('app.string.qweather_host_label'))
            .fontSize(Tokens.FONT_BODY)
            .fontColor(Tokens.ink(this.dark()))
            .width('100%')
          TextInput({ placeholder: $r('app.string.qweather_host_hint'), text: this.hostInput })
            .type(InputType.Normal)
            .maxLength(253)
            .enabled(!this.verifying)
            .accessibilityText($r('app.string.qweather_host_label'))
            .onChange((text: string) => {
              this.hostInput = text;
            })
            .width('100%')

          Text($r('app.string.qweather_token_label'))
            .fontSize(Tokens.FONT_BODY)
            .fontColor(Tokens.ink(this.dark()))
            .width('100%')
          Row({ space: 8 }) {
            TextInput({ placeholder: $r('app.string.qweather_token_hint'), text: this.tokenInput })
              .type(this.tokenVisible ? InputType.Normal : InputType.Password)
              .maxLength(4096)
              .enabled(!this.verifying)
              .accessibilityText($r('app.string.qweather_token_label'))
              .onChange((text: string) => {
                this.tokenInput = text;
              })
              .layoutWeight(1)
            Button(this.tokenVisible ? $r('app.string.action_hide') : $r('app.string.action_show'))
              .onClick(() => {
                this.tokenVisible = !this.tokenVisible;
              })
          }
          .width('100%')
        }
        .width('100%')
        .padding(16)
        .backgroundColor(Tokens.cardBg(this.dark()))
        .borderRadius(Tokens.RADIUS_LG)

        Text($r('app.string.qweather_security_hint'))
          .fontSize(Tokens.FONT_CAPTION)
          .fontColor(Tokens.subInk(this.dark()))
          .width('100%')
        if (this.errorMessage !== '') {
          Text(this.errorMessage)
            .fontSize(Tokens.FONT_BODY)
            .fontColor(Tokens.danger(this.dark()))
            .width('100%')
        }
        if (this.verifying) {
          Row({ space: 8 }) {
            LoadingProgress().width(24).height(24).color(Tokens.accent(this.dark()))
            Text($r('app.string.qweather_verifying'))
              .fontSize(Tokens.FONT_BODY)
              .fontColor(Tokens.subInk(this.dark()))
          }
        }

        Row({ space: 10 }) {
          if (appStore.settings.qweatherApiHost.length > 0 ||
            appStore.settings.qweatherAccessToken.length > 0 || appStore.settings.qweatherApiKey.length > 0) {
            Button($r('app.string.action_clear'))
              .layoutWeight(1)
              .enabled(!this.verifying)
              .onClick(() => {
                this.clearCredentials();
              })
          }
          Button($r('app.string.action_save'))
            .layoutWeight(1)
            .enabled(!this.verifying)
            .onClick(() => {
              this.saveCredentials();
            })
        }
        .width('100%')
      }
      .width('100%')
      .padding({ top: 60, left: 16, right: 16, bottom: 32 })
      .alignItems(HorizontalAlign.Start)
    }
    .width('100%')
    .height('100%')
    .scrollBar(BarState.Off)
    .backgroundColor(Tokens.surfaceBg(this.dark()))
  }
}
