import test from 'node:test';
import assert from 'node:assert/strict';
import { loadArkTs, log } from './load-arkts.mjs';

const defaults = { sourceId: 'open-meteo', temperatureUnit: 'celsius', theme: 'system',
  language: 'en', materialLevel: 'auto', qweatherApiKey: '', qweatherApiHost: '', qweatherAccessToken: '' };
function setup(legacy = {}, protectedValue) {
  const values = new Map(Object.entries(legacy));
  const events = [];
  let secret = protectedValue;
  const credentialStore = { async load() { return secret; }, async save(value) {
    events.push('asset:save'); secret = value;
  }, async clear() { events.push('asset:clear'); secret = undefined; } };
  const pref = { async get(key, fallback) { return values.get(key) ?? fallback; },
    async put(key, value) { events.push(`put:${key}`); values.set(key, value); },
    async delete(key) { events.push(`delete:${key}`); values.delete(key); }, async flush() {} };
  const { SettingsStore } = loadArkTs('data/src/main/ets/local/SettingsStore.ets', {
    '@kit.ArkData': { preferences: { async getPreferences() { return pref; } } },
    common: { DEFAULT_SETTINGS: defaults, Log: log }, './CredentialStore': { credentialStore }
  });
  return { store: new SettingsStore(), credentialStore, pref, values, events, secret: () => secret };
}
test('uninitialized settings write rejects instead of reporting success', async () => {
  await assert.rejects(setup().store.save(defaults), /unavailable/);
});
test('plaintext migration writes protected asset before deleting old secrets', async () => {
  const s = setup({ qweatherApiKey: 'legacy', qweatherAccessToken: 'jwt', qweatherApiHost: 'abc.qweatherapi.com' });
  await s.store.init({}); const loaded = await s.store.load();
  assert.equal(loaded.qweatherApiKey, 'legacy'); assert.equal(loaded.qweatherAccessToken, 'jwt');
  assert.equal(s.events[0], 'asset:save'); assert.equal(s.values.has('qweatherApiKey'), false);
  assert.equal(s.values.has('qweatherAccessToken'), false);
});
test('failed migration preserves old data for retry and does not use plaintext credentials', async () => {
  const s = setup({ sourceId: 'qweather', qweatherApiKey: 'legacy' });
  s.credentialStore.save = async () => { throw Error('locked'); };
  await s.store.init({}); const loaded = await s.store.load();
  assert.equal(loaded.qweatherApiKey, ''); assert.equal(loaded.sourceId, 'open-meteo');
  assert.equal(s.values.get('qweatherApiKey'), 'legacy');
});
test('protected asset wins over stale plaintext and no new secrets enter preferences', async () => {
  const s = setup({ qweatherApiKey: 'old' }, { apiKey: 'new', apiHost: '', accessToken: '' });
  await s.store.init({}); assert.equal((await s.store.load()).qweatherApiKey, 'new');
  await s.store.save({ ...defaults, qweatherApiKey: 'changed' });
  assert.equal(s.secret().apiKey, 'changed');
  assert.equal(s.events.some(event => event === 'put:qweatherApiKey' || event === 'put:qweatherAccessToken'), false);
});
test('preferences flush failure rejects and restores the previous protected credentials', async () => {
  const s = setup({}, { apiKey: 'previous', apiHost: '', accessToken: '' });
  await s.store.init({}); s.pref.flush = async () => { throw Error('disk'); };
  await assert.rejects(s.store.save({ ...defaults, qweatherApiKey: 'next' }), /save_failed/);
  assert.equal(s.secret().apiKey, 'previous');
});

test('failed save restores public values before any later unrelated flush', async () => {
  const s = setup({theme: 'light', sourceId: 'open-meteo'}, {apiKey: '', apiHost: '', accessToken: ''});
  await s.store.init({}); let attempts = 0;
  s.pref.flush = async () => { if (++attempts === 1) throw Error('disk'); };
  await assert.rejects(s.store.save({...defaults, theme: 'dark', sourceId: 'qweather', qweatherApiKey: 'new'}), /save_failed/);
  assert.equal(s.values.get('theme'), 'light'); assert.equal(s.values.get('sourceId'), 'open-meteo');
  assert.equal(s.secret().apiKey, '');
  await s.pref.flush(); assert.equal((await s.store.load()).theme, 'light');
});
test('invalid persisted settings fall back independently and full local cleanup erases the protected asset',async()=>{
  const s=setup({sourceId:'bad',theme:'black',temperatureUnit:'bad',language:5,summaryHour:25,
    alertNotifications:'true',reduceMotion:true},{apiKey:'test-only',apiHost:'',accessToken:''});
  s.pref.clear=async()=>{s.values.clear();};
  await s.store.init({});const value=await s.store.load();
  assert.equal(value.theme,defaults.theme);assert.equal(value.language,defaults.language);
  assert.equal(value.sourceId,defaults.sourceId);assert.equal(value.summaryHour,-1);
  assert.equal(value.alertNotifications,false);assert.equal(value.reduceMotion,true);
  await s.store.clearLocal();assert.equal(s.values.size,0);assert.equal(s.secret(),undefined);
});
