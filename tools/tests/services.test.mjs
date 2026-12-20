import test from 'node:test';
import assert from 'node:assert/strict';
import { loadArkTs, log, deferred, location, weather } from './load-arkts.mjs';

const { DateTimeUtil } = loadArkTs('common/src/main/ets/utils/DateTimeUtil.ts');
const { refreshWindow } = loadArkTs('entry/src/main/ets/notify/RefreshPolicy.ets', {common:{DateTimeUtil}});
const now = Date.parse('2026-03-08T12:00Z');
test('background budget uses city slots and a rolling day across DST', () => {
  const zone = 'America/New_York';
  assert.equal(refreshWindow(now, zone, 6, false, []).summary, true);
  assert.equal(refreshWindow(now, zone, 12, false, []), undefined);
  assert.equal(refreshWindow(now, zone, -1, false, []), undefined);
  assert.equal(refreshWindow(now, zone, -1, true, []).summary, false);
  assert.equal(refreshWindow(now, zone, 6, true, [now - 3600000]), undefined);
  assert.equal(refreshWindow(now, zone, 6, true, [4,10,16,22].map(h => now - 3600000*h)), undefined);
  assert.ok(refreshWindow(now, zone, 6, true, [4,10,16,24].map(h => now - 3600000*h)));
});
test('scheduler registers exactly once, respects capability, and cancels only its own work', async () => {
  const jobs = [{workId:90}];
  let supported = true;
  const workScheduler = {NetworkType:{NETWORK_TYPE_ANY:0}, async obtainAllWorks(){return jobs;},
    startWork(job){jobs.push(job);}, stopWork(job,cancel){assert.ok(cancel);jobs.splice(jobs.indexOf(job),1);} };
  const {refreshScheduler} = loadArkTs('data/src/main/ets/scheduler/RefreshScheduler.ets',
    {'@kit.BackgroundTasksKit':{workScheduler}}, {canIUse:()=>supported});
  await Promise.all([refreshScheduler.reconcile(true),refreshScheduler.reconcile(true)]);
  assert.equal(jobs.length,2); assert.equal(jobs[1].abilityName,'WeatherRefreshAbility');
  assert.equal(jobs[1].isRepeat,true); assert.equal(jobs[1].repeatCycleTime,3600000);
  await refreshScheduler.reconcile(false); assert.deepEqual(jobs,[{workId:90}]);
  supported=false;
  await assert.rejects(refreshScheduler.reconcile(true), /unavailable/);
  await refreshScheduler.reconcile(false);
});

function notifications() {
  const values = new Map(), sent = [], cancelled = [];
  const pref = {async get(k,d){return values.get(k) ?? d;}, async put(k,v){values.set(k,v);},
    async clear(){ values.clear(); }, async flush(){} };
  const manager = {ContentType:{NOTIFICATION_CONTENT_BASIC_TEXT:1}, async isNotificationEnabled(){return true;},
    async publish(item){sent.push(item);},async cancel(id){cancelled.push(id);} };
  const wantAgent = {OperationType:{START_ABILITY:1},WantAgentFlags:{UPDATE_PRESENT_FLAG:1},async getWantAgent(info){return info;}};
  const create = () => loadArkTs('entry/src/main/ets/notify/NotificationUtil.ets',{
    '@kit.NotificationKit':{notificationManager:manager}, '@kit.ArkData':{preferences:{async getPreferences(){return pref;}}},
    '@kit.AbilityKit':{wantAgent}, common:{Log:log,DateTimeUtil,UnitUtil:{convertTemp:v=>v,tempSymbol:()=>'°C'},
      wmoDescription:()=> 'Clear'}
  }).NotificationUtil;
  return {values,sent,cancelled,manager,create};
}
const bulletin = () => weather({source:'qweather',alertsStatus:'ready',cacheState:'network',
  alerts:[{id:'a',title:'Wind',description:'Wind now'},{id:'b',title:'Snow',description:'Snow now'}]});
test('one bulletin preserves multiple headlines, retries failed publication, persists deduplication and withdraws on cancellation',async()=>{
  const f = notifications(), service = f.create();
  await service.init({});
  const publish = f.manager.publish;
  f.manager.publish = async () => {throw Error('unavailable');};
  await service.publishAlerts(bulletin()); assert.equal(f.values.size,0);
  f.manager.publish=publish;
  await Promise.all([service.publishAlerts(bulletin()),service.publishAlerts(bulletin())]);
  const other = f.create(); await other.init({}); await other.publishAlerts(bulletin());
  assert.equal(f.sent.length,1);
  assert.match(f.sent[0].content.normal.text,/Wind.*Snow/);
  assert.equal(f.sent[0].wantAgent.wants[0].parameters.locationId,location.id);
  await other.publishAlerts({...bulletin(),alertsStatus:'failed',alerts:[]}); assert.equal(f.cancelled.length,0);
  await other.publishAlerts({...bulletin(),alerts:[{title:'Old',expires:1}]}); assert.deepEqual(f.cancelled,[2]);
  await other.clearHistory(); assert.equal(f.values.size,0);
});
test('disabled alert queues, stale data and old observations cannot generate notifications',async()=>{
  const f=notifications(), service=f.create(); await service.init({});
  const pending=service.publishAlerts(bulletin()); await service.invalidate(true,false); await pending;
  await service.publishAlerts({...bulletin(),cacheState:'stale'});
  await service.publishSummary(bulletin(),'en','celsius'); assert.equal(f.sent.length,0);
  const current = {...bulletin(),observedAt:Date.now()};
  await service.publishSummary(current,'en','celsius');
  await service.publishSummary(current,'en','celsius');
  assert.equal(f.sent.length,1); assert.equal(f.sent[0].id,1);
});
test('watch rejects late search and weather results, serializes preferences and stays empty after deletion', async()=>{
  const a=deferred(), search=deferred(), rows=[location,{...location,id:'b',name:'Beta'}];
  const settings={sourceId:'open-meteo',language:'en',theme:'auto',temperatureUnit:'celsius'};
  const rdbStore={async init(){},async listLocations(){return rows.slice();},async setDefaultLocation(){},
    async getDefaultLocationId(){return rows[0]?.id ?? '';},async removeLocation(id){rows.splice(rows.findIndex(l=>l.id===id),1);}};
  const {WatchStore}=loadArkTs('watch/src/main/ets/store/WatchStore.ets',{
    '@kit.LocalizationKit':{}, common:{DEFAULT_SETTINGS:settings, Log:log,applyAppLanguage(){}},
    data:{WeatherRepository:class {},rdbStore,settingsStore:{async init(){},async load(){return settings;},async save(){}},
      QWeatherConfig:{setApiKey(){},setModernCredentials(){}}}
  });
  const store=new WatchStore({getWeather:loc=>loc.id==='a'?a.promise:Promise.resolve(weather({location:loc})),
    search:()=>search.promise});
  await store.init({}); await store.select('b'); a.resolve(weather()); await Promise.resolve();
  assert.equal(store.weather.location.id,'b');
  const pending=store.search('city');store.clearSearch();search.resolve(rows);await pending;
  assert.equal(store.searchResults.length,0);
  await Promise.all([store.updateSettings({theme:'dark'}),store.updateSettings({temperatureUnit:'fahrenheit'})]);
  assert.equal(store.settings.theme,'dark');assert.equal(store.settings.temperatureUnit,'fahrenheit');
  await store.remove('b'); await store.remove('a');assert.equal(store.weather,undefined);assert.equal(store.selectedId,'');
});
