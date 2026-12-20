import workScheduler from "@ohos:resourceschedule.workScheduler";
/** One network-constrained, best-effort job. Only this app's weather job is managed. */
export class RefreshScheduler {
    static readonly WORK_ID: number = 1;
    private static readonly INTERVAL: number = 3600000;
    private pending: Promise<void> = Promise.resolve();
    reconcile(enabled: boolean): Promise<void> {
        const next: Promise<void> = this.pending.then(() => this.apply(enabled));
        this.pending = next.catch(() => { });
        return next;
    }
    private async apply(enabled: boolean): Promise<void> {
        if (!canIUse('SystemCapability.ResourceSchedule.WorkScheduler')) {
            if (enabled) {
                throw new Error('scheduler_unavailable');
            }
            return;
        }
        await this.updateJob(enabled);
    }
    private async updateJob(enabled: boolean): Promise<void> {
        try {
            const jobs: workScheduler.WorkInfo[] = await workScheduler.obtainAllWorks();
            const existing: workScheduler.WorkInfo | undefined = jobs.find((job: workScheduler.WorkInfo): boolean => job.workId === RefreshScheduler.WORK_ID);
            if (existing) {
                if (enabled && existing.abilityName === 'WeatherRefreshAbility' && existing.isRepeat &&
                    existing.repeatCycleTime === RefreshScheduler.INTERVAL) {
                    return;
                }
                workScheduler.stopWork(existing, true);
            }
            if (!enabled) {
                return;
            }
            const job: workScheduler.WorkInfo = {
                workId: RefreshScheduler.WORK_ID,
                networkType: workScheduler.NetworkType.NETWORK_TYPE_ANY,
                isPersisted: true,
                isRepeat: true,
                repeatCycleTime: RefreshScheduler.INTERVAL,
                bundleName: 'com.Lumio.Cirrus',
                abilityName: 'WeatherRefreshAbility'
            };
            workScheduler.startWork(job);
        }
        catch (_) {
            throw new Error('scheduler_update_failed');
        }
    }
}
export const refreshScheduler: RefreshScheduler = new RefreshScheduler();
