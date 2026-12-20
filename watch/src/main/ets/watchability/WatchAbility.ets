import { UIAbility, AbilityConstant, Want, Configuration, ConfigurationConstant } from '@kit.AbilityKit';
import { window } from '@kit.ArkUI';
import { BusinessError } from '@kit.BasicServicesKit';
import { Log } from 'common';
import { watchStore } from '../store/WatchStore';

export default class WatchAbility extends UIAbility {
  private readiness: Promise<void> = Promise.resolve();
  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    Log.i('WatchAbility.onCreate');
    watchStore.systemDark = this.context.config.colorMode === ConfigurationConstant.ColorMode.COLOR_MODE_DARK;
    this.readiness = watchStore.init(this.context);
  }

  onConfigurationUpdate(configuration: Configuration): void {
    watchStore.systemDark = configuration.colorMode === ConfigurationConstant.ColorMode.COLOR_MODE_DARK;
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    this.readiness.then(() => windowStage.loadContent('pages/WatchHome', (err: BusinessError) => {
      if (err.code !== 0) {
        Log.e(`watch loadContent failed: ${err.code} ${err.message}`);
      }
    }));
  }
}
