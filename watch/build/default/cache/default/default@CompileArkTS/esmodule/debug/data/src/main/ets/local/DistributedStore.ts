import distributedKVStore from "@ohos:data.distributedKVStore";
import preferences from "@ohos:data.preferences";
import distributedDeviceManager from "@ohos:distributedDeviceManager";
import util from "@ohos:util";
import type common from "@ohos:app.ability.common";
import { Log } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import type { AppSettings, LocationInfo } from "@bundle:com.Lumio.Cirrus/watch@common/ets/common/Index";
import { mergeRecords, shareCity, shareAppearance, validRecord } from "@bundle:com.Lumio.Cirrus/watch@data/ets/local/SyncRecord";
import type { SyncRecord } from "@bundle:com.Lumio.Cirrus/watch@data/ets/local/SyncRecord";
const STORE_ID: string = 'cirrus_shared_v2';
const BUNDLE: string = 'com.Lumio.Cirrus';
const PREFIX: string = 'v1/';
export class DistributedStore {
    private kv: distributedKVStore.SingleKVStore | undefined = undefined;
    private manager: distributedKVStore.KVManager | undefined = undefined;
    private device: string = '';
    private pending: Promise<void> = Promise.resolve();
    private changed: () => void = () => { };
    private active: boolean = false;
    async init(context: common.Context, changed: () => void): Promise<void> {
        try {
            if (!canIUse('SystemCapability.DistributedDataManager.KVStore.Core') ||
                !canIUse('SystemCapability.DistributedHardware.DeviceManager')) {
                throw new Error('sync_unavailable');
            }
            this.changed = changed;
            if (this.active) {
                return;
            }
            const pref = await preferences.getPreferences(context, { name: 'cirrus_replica' });
            this.device = await pref.get('installation', '') as string;
            if (!this.device) {
                this.device = util.generateRandomUUID(true);
                await pref.put('installation', this.device);
                await pref.flush();
            }
            this.manager = distributedKVStore.createKVManager({ context: context, bundleName: BUNDLE });
            const options: distributedKVStore.Options = {
                createIfMissing: true, encrypt: true, backup: false, autoSync: false,
                kvStoreType: distributedKVStore.KVStoreType.SINGLE_VERSION,
                securityLevel: distributedKVStore.SecurityLevel.S1
            };
            const store = await this.manager.getKVStore<distributedKVStore.SingleKVStore>(STORE_ID, options);
            this.kv = store;
            await store.enableSync(true);
            store.on('dataChange', distributedKVStore.SubscribeType.SUBSCRIBE_TYPE_REMOTE, () => {
                if (this.active) {
                    this.changed();
                }
            });
            this.active = true;
        }
        catch (_) {
            throw new Error('sync_init_failed');
        }
    }
    async stop(): Promise<void> {
        try {
            this.active = false;
            await this.pending;
            if (!this.kv) {
                return;
            }
            try {
                this.kv.off('dataChange');
                await this.kv.enableSync(false);
            }
            finally {
                await this.manager?.closeKVStore(BUNDLE, STORE_ID);
                this.kv = undefined;
            }
        }
        catch (_) {
            throw new Error('sync_stop_failed');
        }
    }
    async clearLocal(context: common.Context): Promise<void> {
        try {
            await this.stop();
            if (!canIUse('SystemCapability.DistributedDataManager.KVStore.Core')) {
                return;
            }
            const pref = await preferences.getPreferences(context, { name: 'cirrus_replica' });
            const manager = distributedKVStore.createKVManager({ context: context, bundleName: BUNDLE });
            const names: string[] = await manager.getAllKVStoreId(BUNDLE);
            for (const name of [STORE_ID, 'cirrus_sync']) {
                if (names.includes(name)) {
                    await manager.deleteKVStore(BUNDLE, name);
                }
            }
            await pref.clear();
            await pref.flush();
        }
        catch (_) {
            throw new Error('sync_cleanup_failed');
        }
    }
    async exchange(): Promise<boolean> {
        try {
            const kv = this.kv;
            if (!kv || !this.active) {
                throw new Error('sync_disabled');
            }
            const devices = distributedDeviceManager.createDeviceManager(BUNDLE);
            try {
                const ids: string[] = [];
                for (const device of await devices.getAvailableDeviceList()) {
                    if (device.networkId) {
                        ids.push(device.networkId);
                    }
                }
                if (ids.length === 0 || !this.active || kv !== this.kv) {
                    return false;
                }
                kv.sync(ids, distributedKVStore.SyncMode.PUSH_PULL);
                return true;
            }
            finally {
                distributedDeviceManager.releaseDeviceManager(devices);
            }
        }
        catch (_) {
            throw new Error('sync_disabled_or_unavailable');
        }
    }
    async records(): Promise<SyncRecord[]> {
        try {
            if (!this.kv || !this.active) {
                return [];
            }
            const rows: SyncRecord[] = [];
            for (const item of await this.kv.getEntries(PREFIX)) {
                const raw = item.value.value;
                if (typeof raw !== 'string' || raw.length > 8192) {
                    continue;
                }
                try {
                    const record: SyncRecord = JSON.parse(raw) as SyncRecord;
                    if (validRecord(record) && item.key === PREFIX + record.deviceId + '/' + record.entity) {
                        rows.push(record);
                    }
                }
                catch (_) {
                    Log.w('Invalid shared weather record ignored');
                }
            }
            return Array.from(mergeRecords(rows).values());
        }
        catch (_) {
            throw new Error('sync_read_failed');
        }
    }
    private write(rows: SyncRecord[], seed: boolean): Promise<void> {
        const next = this.pending.then(async (): Promise<void> => {
            const old = mergeRecords(await this.records());
            for (const row of rows) {
                if (!this.active || !this.kv) {
                    throw new Error('sync_disabled');
                }
                const previous = old.get(row.entity);
                if (previous && seed) {
                    continue;
                }
                row.revision = (previous?.revision ?? 0) + 1;
                if (!validRecord(row)) {
                    throw new Error('invalid_sync_record');
                }
                await this.kv.put(PREFIX + this.device + '/' + row.entity, JSON.stringify(row));
            }
        });
        this.pending = next.catch(() => { });
        return next;
    }
    private record(entity: string): SyncRecord {
        return { schemaVersion: 1, deviceId: this.device, entity: entity, revision: 1, updatedAt: Date.now(), deletedAt: 0 };
    }
    putLocations(locations: LocationInfo[], seed: boolean = false): Promise<void> {
        const rows: SyncRecord[] = [];
        for (const loc of locations) {
            if (loc.id === 'current') {
                continue;
            }
            const row = this.record('city:' + loc.id);
            row.location = shareCity(loc);
            rows.push(row);
        }
        return this.write(rows, seed);
    }
    removeLocation(id: string): Promise<void> {
        if (id === 'current') {
            return Promise.resolve();
        }
        const row = this.record('city:' + id);
        row.deletedAt = row.updatedAt;
        return this.write([row], false);
    }
    putSettings(settings: AppSettings, seed: boolean = false): Promise<void> {
        const row = this.record('appearance');
        row.appearance = shareAppearance(settings);
        return this.write([row], seed);
    }
}
export const distributedStore: DistributedStore = new DistributedStore();
