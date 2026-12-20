import test from 'node:test';
import assert from 'node:assert/strict';
import { loadArkTs, log, location, plain } from './load-arkts.mjs';

function setup() {
  let rows = new Map(), cached = new Map(), snapshot;
  let transactions = 0, readsFail = false, failingId = '';
  class Predicates {
    constructor(table) { this.table = table; this.tests = []; }
    equalTo(key, value) { this.tests.push(row => row[key] === value); return this; }
    greaterThanOrEqualTo(key,value) { this.tests.push(row=>row[key]>=value); return this; }
    lessThan(key,value) { this.tests.push(row=>row[key]<value); return this; }
    like(key, pattern) { this.tests.push(row => row[key].startsWith(pattern.slice(0, -1))); return this; }
    orderByAsc(key) { this.order = key; return this; }
    matches(row) { return this.tests.every(check => check(row)); }
  }
  function results(list) {
    let index = -1;
    return { goToNextRow() { return ++index < list.length; }, goToFirstRow() { index = 0; return list.length > 0; },
      getColumnIndex(key) { return key; }, getString(key) { return String(list[index][key] ?? ''); },
      getDouble(key) { return list[index][key] ?? 0; }, close() {} };
  }
  const database = {
    async executeSql() {}, async querySql() { return results(['admin1','admin2','country','population','feature_code'].map(name => ({name}))); },
    async query(predicates) {
      if (readsFail) throw Error('disk');
      const all = [...(predicates.table === 'location' ? rows : cached).values()].filter(row => predicates.matches(row));
      if (predicates.order) all.sort((a, b) => a[predicates.order] - b[predicates.order]);
      return results(all);
    },
    async insert(table, value) {
      await new Promise(resolve => setTimeout(resolve, 1));
      (table === 'location' ? rows : cached).set(value.id ?? value.cache_key, {...value}); return 1;
    },
    async update(value, predicates) {
      await new Promise(resolve => setTimeout(resolve, 1));
      let count = 0;
      for (const [id, row] of rows) if (predicates.matches(row)) {
        if (id === failingId) throw Error('write');
        rows.set(id, {...row, ...value}); count++;
      }
      return count;
    },
    async delete(predicates) {
      const table = predicates.table === 'location' ? rows : cached;
      for (const [id, row] of table) if (predicates.matches(row)) table.delete(id);
    },
    beginTransaction() {
      assert.equal(transactions, 0, 'transactions must never overlap'); transactions++;
      snapshot = [new Map([...rows].map(([key, row]) => [key, {...row}])), new Map(cached)];
    },
    commit() { transactions--; }, rollBack() { [rows, cached] = snapshot; transactions--; }
  };
  const { RdbStore } = loadArkTs('data/src/main/ets/local/RdbStore.ets', {
    '@kit.ArkData': { relationalStore: { SecurityLevel: { S1: 1 }, RdbPredicates: Predicates,
      ConflictResolution: {}, async getRdbStore() { return database; } } }, common: { Log: log }
  });
  return { store: new RdbStore(), rows: () => [...rows.values()],
    failReads() { readsFail = true; }, failUpdate(id) { failingId = id; } };
}

test('concurrent location mutations serialize and deletion keeps one default', async () => {
  const s = setup(); await s.store.init({});
  await Promise.all([s.store.addLocation(location), s.store.addLocation({...location, id: 'b'}),
    s.store.addLocation({...location, id: 'c'})]);
  await Promise.all([s.store.setDefaultLocation('b'), s.store.reorderLocations(['c', 'b', 'a'])]);
  assert.deepEqual(plain((await s.store.listLocations()).map(row => row.id)), ['c', 'b', 'a']);
  await s.store.removeLocation('b'); assert.equal(await s.store.getDefaultLocationId(), 'c');
  assert.equal(s.rows().filter(row => row.is_default === 1).length, 1);
  await Promise.all([s.store.removeLocation('a'), s.store.removeLocation('c')]);
  assert.equal((await s.store.listLocations()).length, 0); assert.equal(await s.store.getDefaultLocationId(), '');
});
test('failed reorder rolls back all positions and future operations continue', async () => {
  const s = setup(); await s.store.init({}); await s.store.addLocation(location);
  await s.store.addLocation({...location, id: 'b'}); const before = s.rows(); s.failUpdate('a');
  await assert.rejects(s.store.reorderLocations(['b', 'a']), /order_failed/);
  assert.deepEqual(s.rows(), before); assert.equal((await s.store.listLocations()).length, 2);
});
test('unavailable database and read failures cannot masquerade as an empty city list', async () => {
  const s = setup(); await assert.rejects(s.store.listLocations(), /unavailable/);
  await s.store.init({}); s.failReads(); await assert.rejects(s.store.listLocations(), /read_failed/);
});
test('cache and account clearing have separate scopes and late weather cannot recreate a deleted city', async () => {
  const s=setup(); await s.store.init({});
  const a={...location,id:'a_%'}, b={...location,id:'ab'};
  await s.store.addLocation(a); await s.store.addLocation(b);
  const data={location:a,source:'open-meteo',fetchedAt:100};
  await s.store.saveWeather(data); await s.store.saveWeather({...data,location:b});
  await s.store.clearWeather(a.id);
  assert.equal(await s.store.loadWeather(a,data.source),undefined);
  assert.ok(await s.store.loadWeather(b,data.source));
  await s.store.clearLocal(false);
  assert.equal(await s.store.loadWeather(b,data.source),undefined);
  assert.equal((await s.store.listLocations()).length,2);
  await s.store.clearLocal(true); await s.store.saveWeather(data);
  assert.equal(await s.store.loadWeather(a,data.source),undefined);
  assert.equal((await s.store.listLocations()).length,0);
});
