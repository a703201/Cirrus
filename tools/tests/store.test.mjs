import test from 'node:test';
import assert from 'node:assert/strict';
import { loadArkTs, log, deferred, location, weather } from './load-arkts.mjs';

const defaults = { sourceId: 'open-meteo', temperatureUnit: 'celsius', theme: 'system',
  language: 'en', materialLevel: 'auto', qweatherApiKey: '', qweatherApiHost: '', qweatherAccessToken: '' };
function setup(repo) {
  const rows = new Map([[location.id, location], ['b', { ...location, id: 'b', name: 'Beta' }]]);
  const settingsStore = { async clearLocal() {}, async init() {}, async load() { return { ...defaults }; }, async save() {} };
  let cleared = 0;
  const rdbStore = { async clearLocal() { rows.clear(); }, async init() {}, async listLocations() { return [...rows.values()]; },
    async getDefaultLocationId() { return rows.keys().next().value ?? ''; },
    async setDefaultLocation() {}, async removeLocation(id) { rows.delete(id); },
    async updateLocation(loc) { rows.set(loc.id, loc); }, async addLocation(loc) { rows.set(loc.id, loc); },
    async clearWeather() { cleared++; } };
  const notification = { async clearHistory() {}, async init() {}, async invalidate() {}, async ensureEnabled() {}, async publishAlerts() {} };
  const { AppStore } = loadArkTs('entry/src/main/ets/store/AppStore.ets', {
    '@kit.AbilityKit': { abilityAccessCtrl: { createAtManager: () => ({
      async requestPermissionsFromUser() { return { authResults: [0, 0] }; } }) } },
    '@kit.LocalizationKit': { i18n: {} },
    common: { DEFAULT_SETTINGS: { ...defaults }, Log: log, applyAppLanguage() {}, applyThemeMode() {},
      locationTitle: loc => loc.name },
    data: { refreshScheduler: {async reconcile() {}}, WeatherRepository: class {}, settingsStore, rdbStore,
      locationProvider: { async getCurrentLocation() { return { ...location, latitude: 40 }; } },
      distributedStore: { async clearLocal() {}, async init() {}, async getLocations() { return []; }, async putLocations() {}, async putSettings() {} },
      QWeatherConfig: { setApiKey() {}, setModernCredentials() {} } },
    '../features/widget/FormRegistry': {FormRegistry: class { async init(){} async clearLocal(){} }},
    './ThemeModel': { themeModel: {} }, '../notify/NotificationUtil': { NotificationUtil: notification }
  });
  const store = new AppStore(repo);
  store.locations = [...rows.values()]; store.currentId = 'a'; store.defaultId = 'a';
  return { store, rows, settingsStore, cleared: () => cleared };
}

test('slow city A cannot replace city B or clear its loading', async () => {
  const a = deferred(), b = deferred();
  const { store } = setup({ getWeather: loc => loc.id === 'a' ? a.promise : b.promise });
  const first = store.refresh();
  const second = store.selectLocation('b');
  a.resolve(weather()); await first;
  assert.equal(store.weather, undefined); assert.equal(store.refreshing, true);
  b.resolve(weather({ location: { ...location, id: 'b' } })); await second;
  assert.equal(store.weather.location.id, 'b'); assert.equal(store.refreshing, false);
});
test('clearing search prevents a delayed response restoring results', async () => {
  const delayed = deferred();
  const { store } = setup({ search: () => delayed.promise });
  const pending = store.searchLocations('Alpha'); store.clearSearch();
  delayed.resolve([location]); await pending;
  assert.equal(store.searchResults.length, 0); assert.equal(store.searching, false);
});
test('deleting final city clears pending weather and restart keeps empty state', async () => {
  const delayed = deferred();
  const { store, rows } = setup({ getWeather: () => delayed.promise });
  rows.delete('b'); store.locations = [location];
  const pending = store.refresh(); await store.removeLocation('a');
  delayed.resolve(weather()); await pending;
  assert.equal(store.currentId, ''); assert.equal(store.weather, undefined);
  assert.equal(store.loading, false); assert.equal(store.refreshing, false);
  await store.init({});
  assert.equal(store.locations.length, 0); assert.equal(store.currentId, '');
});
test('save failure leaves published settings and request configuration unchanged', async () => {
  const { store, settingsStore } = setup({});
  settingsStore.save = async () => { throw Error('disk'); };
  await assert.rejects(store.updateSettings({ theme: 'dark' }), /disk/);
  assert.equal(store.settings.theme, defaults.theme);
});
test('concurrent setting patches merge after each durable save', async () => {
  const { store } = setup({});
  await Promise.all([store.updateSettings({ theme: 'dark' }), store.updateSettings({ temperatureUnit: 'fahrenheit' })]);
  assert.equal(store.settings.theme, 'dark'); assert.equal(store.settings.temperatureUnit, 'fahrenheit');
});
test('same ID re-location updates coordinates, clears old cache and forces refresh', async () => {
  const calls = [];
  const { store, rows, cleared } = setup({ async getWeather(loc, lang, source, force) {
    calls.push({ loc, force }); return weather({ location: loc });
  } });
  await store.init({}); calls.length = 0;
  rows.set('current', { ...location, id: 'current' }); store.locations = [...rows.values()]; store.currentId = 'current';
  await store.useCurrentLocation();
  assert.equal(rows.get('current').latitude, 40); assert.equal(cleared(), 1);
  assert.equal(calls[0].force, true); assert.equal(store.weather.location.latitude, 40);
});
test('full local cleanup invalidates late weather, returns to empty state and forgets credentials',async()=>{
  const pending=deferred();
  const {store,rows}=setup({getWeather:()=>pending.promise});
  await store.init({});
  store.settings={...defaults,qweatherAccessToken:'fixture'};
  await store.clearLocalData();
  pending.resolve(weather()); await Promise.resolve();
  assert.equal(rows.size,0); assert.equal(store.currentId,''); assert.equal(store.weather,undefined);
  assert.equal(store.settings.qweatherAccessToken,''); assert.equal(store.refreshing,false);
});
