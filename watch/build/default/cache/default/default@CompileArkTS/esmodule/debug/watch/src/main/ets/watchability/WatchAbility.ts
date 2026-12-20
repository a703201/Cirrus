import UIAbility from "@ohos:app.ability.UIAbility";
import type AbilityConstant from "@ohos:app.ability.AbilityConstant";
import type Want from "@ohos:app.ability.Want";
import type { Configuration } from "@ohos:app.ability.Configuration";
import ConfigurationConstant from "@ohos:app.ability.ConfigurationConstant";
import type window from "@ohos:window";
import type { BusinessError } from "@ohos:base";
import { Log } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import { watchStore } from "@bundle:com.Lumio.Cirrus/watch/ets/store/WatchStore";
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
