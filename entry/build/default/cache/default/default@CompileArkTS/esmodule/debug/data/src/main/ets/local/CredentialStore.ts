import asset from "@ohos:security.asset";
import util from "@ohos:util";
import type { BusinessError } from "@ohos:base";
export interface QWeatherCredentials {
    apiKey: string;
    apiHost: string;
    accessToken: string;
}
/** One local-only asset keeps the account credentials consistent as a unit. */
export class CredentialStore {
    private query(): asset.AssetMap {
        const attributes: asset.AssetMap = new Map<asset.Tag, asset.Value>();
        attributes.set(asset.Tag.ALIAS, new util.TextEncoder().encodeInto('cirrus.qweather.v1'));
        return attributes;
    }
    async load(): Promise<QWeatherCredentials | undefined> {
        const attributes: asset.AssetMap = this.query();
        attributes.set(asset.Tag.RETURN_TYPE, asset.ReturnType.ALL);
        try {
            const matches: asset.AssetMap[] = await asset.query(attributes);
            if (matches.length === 0) {
                return undefined;
            }
            const secret: Uint8Array = matches[0].get(asset.Tag.SECRET) as Uint8Array;
            const result: QWeatherCredentials = JSON.parse(new util.TextDecoder().decodeToString(secret)) as QWeatherCredentials;
            if (typeof result.apiKey !== 'string' || typeof result.apiHost !== 'string' ||
                typeof result.accessToken !== 'string') {
                throw new Error('Invalid credential asset');
            }
            return result;
        }
        catch (error) {
            if ((error as BusinessError).code === asset.ErrorCode.NOT_FOUND) {
                return undefined;
            }
            // Do not print service errors, which could include sensitive payloads.
            throw new Error('credential_store_unavailable');
        }
    }
    async save(credentials: QWeatherCredentials): Promise<void> {
        if (credentials.apiKey.length === 0 && credentials.accessToken.length === 0) {
            await this.clear();
            return;
        }
        const attributes: asset.AssetMap = this.query();
        attributes.set(asset.Tag.SECRET, new util.TextEncoder().encodeInto(JSON.stringify(credentials)));
        attributes.set(asset.Tag.ACCESSIBILITY, asset.Accessibility.DEVICE_FIRST_UNLOCKED);
        attributes.set(asset.Tag.SYNC_TYPE, asset.SyncType.NEVER);
        attributes.set(asset.Tag.IS_PERSISTENT, false);
        attributes.set(asset.Tag.CONFLICT_RESOLUTION, asset.ConflictResolution.OVERWRITE);
        try {
            await asset.add(attributes);
        }
        catch (_) {
            throw new Error('credential_store_unavailable');
        }
    }
    async clear(): Promise<void> {
        try {
            await asset.remove(this.query());
        }
        catch (error) {
            if ((error as BusinessError).code !== asset.ErrorCode.NOT_FOUND) {
                throw new Error('credential_store_unavailable');
            }
        }
    }
}
export const credentialStore: CredentialStore = new CredentialStore();
