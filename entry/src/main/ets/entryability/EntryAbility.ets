import { UIAbility, AbilityConstant, Want, Configuration, ConfigurationConstant } from '@kit.AbilityKit';
import { window } from '@kit.ArkUI';
import { BusinessError } from '@kit.BasicServicesKit';
import { Log, LocationInfo } from 'common';
import { appStore } from '../store/AppStore';
import { themeModel } from '../store/ThemeModel';
import { SystemBar } from '../system/SystemBar';
import { uiState, launchRoute } from '../store/UiState';

export default class EntryAbility extends UIAbility {
  private readiness: Promise<void> = Promise.resolve();
  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    Log.i('EntryAbility.onCreate');
    this.syncAppearance(this.context.config);
    this.readiness = appStore.init(this.context).catch((e: Object) => {
      Log.e(`appStore.init failed: ${e}`);
    });
    this.openRequestedLocation(want);
    // Remote push remains disabled until explicit subscription and backend support exist.
  }

  onNewWant(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    this.openRequestedLocation(want);
  }

  private openRequestedLocation(want: Want): void {
    const id: string = typeof want.parameters?.['locationId'] === 'string'
      ? want.parameters['locationId'] as string : '';
    if (id.length > 200) { return; }
    if (!id && want.parameters?.['targetPage'] !== 'Locations') { return; }
    this.readiness.then(async () => {
      if (appStore.locations.some((loc: LocationInfo): boolean => loc.id === id)) {
        uiState.tabIndex = 0;
        launchRoute.open('Home');
        await appStore.selectLocation(id);
      } else {
        uiState.tabIndex = 0;
        launchRoute.open('Locations');
      }
    }).catch(() => { Log.w('Requested card location could not be opened'); });
  }

  onDestroy(): void {
    Log.i('EntryAbility.onDestroy');
  }

  /** 系统外观（深浅色）变化：同步主题并刷新状态栏内容色。 */
  onConfigurationUpdate(newConfig: Configuration): void {
    this.syncAppearance(newConfig);
    SystemBar.setTone(themeModel.resolveDark());
  }

  private syncAppearance(config: Configuration): void {
    themeModel.dark = config.colorMode === ConfigurationConstant.ColorMode.COLOR_MODE_DARK;
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    this.enableImmersive(windowStage);
    // i18n 机制：资源按应用首选语言在**启动加载资源时**生效，故必须先应用语言再 loadContent。
    this.readiness.then(() => {
      windowStage.loadContent('pages/Index', (err: BusinessError) => {
        if (err.code !== 0) {
          Log.e(`loadContent failed: ${err.code} ${err.message}`);
        }
      });
    });
  }

  /**
   * System-managed safe areas keep page content clear of status and navigation bars.
   */
  private enableImmersive(windowStage: window.WindowStage): void {
    try {
      const win: window.Window = windowStage.getMainWindowSync();
      SystemBar.bind(win);
      win.setWindowLayoutFullScreen(false).catch((e: BusinessError) => {
        Log.w(`setWindowLayoutFullScreen failed: ${e.code}`);
      });
    } catch (e) {
      Log.w(`getMainWindowSync failed: ${e}`);
    }
    SystemBar.setTone(themeModel.resolveDark());
  }
}
