import test from 'node:test';
import assert from 'node:assert/strict';
import { loadArkTs, location, log, plain } from './load-arkts.mjs';

const records = loadArkTs('data/src/main/ets/local/SyncRecord.ets');
const row = {schemaVersion:1, revision:1, updatedAt:42, deviceId:'first', entity:'city:a', deletedAt:0, location};

test('opposite merge order, duplicate delivery and skewed clocks converge to the same tombstone',()=>{
  const edit={...row,revision:2,updatedAt:9999999,location:{...location,name:'Changed'}};
  const removal={...row,revision:2,updatedAt:1,deviceId:'second',deletedAt:1,location:undefined};
  for (const rows of [[edit,removal,row],[removal,edit,edit],[row,removal,removal]]) {
    assert.equal(records.mergeRecords(rows).get('city:a'), removal);
  }
  const restored={...row,revision:3};
  assert.equal(records.mergeRecords([restored,removal]).get('city:a'),restored);
  const other={...edit,deviceId:'second'};
  assert.equal(records.mergeRecords([other,edit]).get('city:a'),other);
});
test('malformed remote cities, live coordinates and invalid preferences are rejected',()=>{
  for(const bad of [{...row,location:{...location,latitude:91}}, {...row,entity:'city:current',deletedAt:2,location:undefined},
    {...row,revision:-1},{...row,location:{...location,timezone:'Invalid'}},{...row,deviceId:''},
    {...row,entity:'appearance',appearance:{theme:'debug',temperatureUnit:'celsius',reduceMotion:true}}]){
    assert.equal(records.validRecord(bad),false);
  }
});
function replica(id){
  const values=new Map(), prefs=new Map();
  const listeners=new Map();
  let calls=0;
  const kv={async enableSync(){},on(event,type,cb){listeners.set(event,cb);},off(event){listeners.delete(event);},
    async put(key,value){values.set(key,value);},sync(ids,mode){assert.equal(ids[0],'peer');calls++;},
    async getEntries(prefix){return [...values.entries()].filter(([key])=>key.startsWith(prefix))
      .map(([key,raw])=>({key,value:{value:raw}}));}};
  const manager={async closeKVStore(){},async getKVStore(){return kv;}};
  const {DistributedStore}=loadArkTs('data/src/main/ets/local/DistributedStore.ets',{
    common:{Log:log},'./SyncRecord':records,
    '@kit.ArkData':{preferences:{async getPreferences(){return {async get(k,d){return prefs.get(k)??d;},
      async put(k,v){prefs.set(k,v);},async flush(){}};}}, distributedKVStore:{createKVManager:()=>manager,
        SecurityLevel:{S1:1},KVStoreType:{SINGLE_VERSION:1},SubscribeType:{SUBSCRIBE_TYPE_REMOTE:1},SyncMode:{PUSH_PULL:2}}},
    '@kit.ArkTS':{util:{generateRandomUUID:()=>id}},
    '@kit.DistributedServiceKit':{distributedDeviceManager:{createDeviceManager:()=>({
      async getAvailableDeviceList(){return [{networkId:'peer'}];}}),releaseDeviceManager(){}}}
  },{canIUse:()=>true});
  return {store:new DistributedStore(),values,listeners,calls:()=>calls};
}
test('two local replicas filter private fields, retain deletions on reseed and detach when disabled',async()=>{
  const a=replica('a'),b=replica('b');
  await a.store.init({},()=>{});await b.store.init({},()=>{});
  await a.store.putLocations([{...location, secret:'hidden'},{...location,id:'current'}]);
  await a.store.putSettings({theme:'light',temperatureUnit:'celsius',reduceMotion:true,
    qweatherApiKey:'private',qweatherAccessToken:'jwt',qweatherApiHost:'host',alertNotifications:true,
    deviceSyncEnabled:true,summaryHour:6});
  const serialized=JSON.stringify([...a.values]);
  assert.doesNotMatch(serialized,/current|secret|private|AccessToken|ApiHost|alertNotifications|deviceSyncEnabled|summaryHour/);
  assert.equal(a.values.size,2);
  for (const item of a.values) b.values.set(...item);
  await b.store.removeLocation('a');
  for (const item of b.values) a.values.set(...item);
  await a.store.putLocations([location],true);
  const merged=plain(await a.store.records());
  assert.equal(merged.find(r=>r.entity==='city:a').revision,2);
  assert.ok(merged.find(r=>r.entity==='city:a').deletedAt);
  assert.equal(await a.store.exchange(),true);assert.equal(a.calls(),1);
  await a.store.stop();assert.equal(a.listeners.size,0);
  await assert.rejects(a.store.exchange(),/disabled/);
});
