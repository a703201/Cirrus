import test from 'node:test';
import assert from 'node:assert/strict';
import { loadArkTs, log, location, weather } from './load-arkts.mjs';

const { WeatherRepository } = loadArkTs('data/src/main/ets/repository/WeatherRepository.ets', {
  common: { Log: log }, '../sources/registry': { getSource() { throw Error('unexpected real source'); } },
  '../local/RdbStore': { rdbStore: {} }
});

function setup(cached, now = 1000000) {
  let calls = 0;
  const cache = { async loadWeather() { return cached; }, async saveWeather() {} };
  const source = { async getCurrentAndForecast() { calls++; return weather(); } };
  return { repo: new WeatherRepository(cache, () => source, () => now), source, cache,
    calls: () => calls };
}

test('fresh cache is served before TTL, exact TTL and future timestamps refresh', async () => {
  for (const [age, expected] of [[0, 0], [1799999, 0], [1800000, 1], [-1, 1]]) {
    const s = setup(weather(), 1000000 + age);
    await s.repo.getWeather(location, 'en', 'open-meteo');
    assert.equal(s.calls(), expected, `age=${age}`);
  }
});
test('manual refresh bypasses fresh cache', async () => {
  const s = setup(weather());
  await s.repo.getWeather(location, 'en', 'open-meteo', true);
  assert.equal(s.calls(), 1);
});
test('language, schema, source and coordinate mismatch cannot reuse cached content', async () => {
  for (const patch of [{ language: 'zh' }, { schemaVersion: 1 }, { source: 'qweather' },
    { location: { ...location, latitude: 40 } }]) {
    const s = setup(weather(patch));
    await s.repo.getWeather(location, 'en', 'open-meteo');
    assert.equal(s.calls(), 1);
  }
});
test('offline returns valid stale cache, incompatible cache cannot mask failure', async () => {
  const s = setup(weather(), 2800000);
  s.source.getCurrentAndForecast = async () => { throw Error('offline'); };
  assert.equal((await s.repo.getWeather(location, 'en', 'open-meteo')).cacheState, 'stale');
  await assert.rejects(s.repo.getWeather(location, 'de', 'open-meteo'), /offline/);
});
test('cache storage failure keeps successful network data', async () => {
  const s = setup(undefined);
  s.cache.saveWeather = async () => { throw Error('disk'); };
  assert.equal((await s.repo.getWeather(location, 'en', 'open-meteo')).cacheState, 'network');
});
