import preferences from "@ohos:data.preferences";
import formBindingData from "@ohos:app.form.formBindingData";
import formProvider from "@ohos:app.form.formProvider";
import type common from "@ohos:app.ability.common";
/** Local form-to-city bindings. Form identity never comes from page state. */
export class FormRegistry {
    private preference: preferences.Preferences | undefined = undefined;
    async init(context: common.Context): Promise<void> {
        try {
            this.preference = await preferences.getPreferences(context, { name: 'cirrus_forms' });
        }
        catch (_) {
            throw new Error('form_registry_unavailable');
        }
    }
    async locationId(formId: string): Promise<string> {
        try {
            if (!this.preference) {
                throw new Error('form_registry_unavailable');
            }
            return await this.preference.get(`city_${formId}`, '') as string;
        }
        catch (_) {
            throw new Error('form_binding_unavailable');
        }
    }
    async bind(formId: string, locationId: string): Promise<void> {
        try {
            if (!this.preference) {
                throw new Error('form_registry_unavailable');
            }
            await this.preference.put(`city_${formId}`, locationId);
            await this.preference.flush();
        }
        catch (_) {
            throw new Error('form_binding_failed');
        }
    }
    async clearLocal(): Promise<void> {
        try {
            if (!this.preference) {
                throw new Error('form_registry_unavailable');
            }
            const bindings = await this.preference.getAll();
            let failed: boolean = false;
            for (const key of Object.keys(bindings)) {
                if (!key.startsWith('city_')) {
                    continue;
                }
                try {
                    await formProvider.updateForm(key.substring(5), formBindingData.createFormBindingData({
                        locationName: '', temperature: '--', condition: '', tempMax: '', tempMin: '', updatedAt: '',
                        iconKey: '', locationId: '', stale: false, dark: false, source: ''
                    }));
                    await this.preference.delete(key);
                }
                catch (_) {
                    // Keep the identifier for a retry but remove the private city binding.
                    await this.preference.put(key, '');
                    failed = true;
                }
            }
            await this.preference.flush();
            if (failed) {
                throw new Error('form_cleanup_pending');
            }
        }
        catch (_) {
            throw new Error('form_cleanup_incomplete');
        }
    }
    async remove(formId: string): Promise<void> {
        try {
            if (!this.preference) {
                throw new Error('form_registry_unavailable');
            }
            await this.preference.delete(`city_${formId}`);
            await this.preference.flush();
        }
        catch (_) {
            throw new Error('form_remove_failed');
        }
    }
}
