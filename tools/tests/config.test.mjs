import test from 'node:test';
import assert from 'node:assert/strict';
import { loadArkTs } from './load-arkts.mjs';

const { QWeatherConfig: config } = loadArkTs('data/src/main/ets/sources/QWeatherConfig.ets', {
  '@kit.ArkTS': { util: { Base64Helper: class { decodeSync(value) { return Buffer.from(value, 'base64url'); } },
    TextDecoder: class { decodeToString(value) { return Buffer.from(value).toString('utf8'); } }, Type: { BASIC_URL_SAFE: 1 } } }
});
test('account host accepts a bare QWeather domain and rejects URL injection and bad labels', () => {
  assert.equal(config.isValidApiHost('abc.qweatherapi.com'), true);
  for (const host of ['https://abc.qweatherapi.com', 'abc.qweatherapi.com/a', 'abc.qweatherapi.com:443',
    'abc.qweatherapi.com.evil.test', '-abc.qweatherapi.com', 'abc-.qweatherapi.com', 'a..qweatherapi.com']) {
    assert.equal(config.isValidApiHost(host), false, host);
  }
});
test('JWT local UX distinguishes malformed, expired and future tokens without verifying signatures', () => {
  const token = claims => `e30.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.c2ln`;
  assert.equal(config.tokenStatus(token({ exp: 2000 }), 1000000), 'ready');
  assert.equal(config.tokenStatus(`Bearer ${token({ exp: 2000 })}`, 1000000), 'ready');
  assert.equal(config.tokenStatus(token({ exp: 1000 }), 1000000), 'expired');
  assert.equal(config.tokenStatus(token({ exp: 2000, nbf: 1500 }), 1000000), 'not_yet_valid');
  assert.equal(config.tokenStatus(token({ exp: '2000' }), 1000000), 'invalid');
  assert.equal(config.tokenStatus('junk', 1000000), 'invalid');
});
