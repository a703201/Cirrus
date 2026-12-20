import test from 'node:test';
import assert from 'node:assert/strict';
import { loadArkTs, log, location, plain } from './load-arkts.mjs';

const { DateTimeUtil } = loadArkTs('common/src/main/ets/utils/DateTimeUtil.ts');
const numbers = loadArkTs('data/src/main/ets/sources/WeatherNumbers.ets');
const codes = loadArkTs('data/src/main/ets/sources/QWeatherCodes.ets');
const common = { DateTimeUtil, Log: log, UnitUtil: { visibilityMetersToKm: value => value / 1000 } };
const at = Date.parse('2026-03-08T06:45:00Z');
const newYork = {...location, timezone: 'America/New_York'};
class FixtureDate extends Date {
  constructor(...args) { super(...(args.length ? args : [at])); }
  static now() { return at; }
}

test('local solar clock handles foreign time zones, DST gaps, and invalid calendar dates', () => {
  assert.equal(DateTimeUtil.parseLocalTime('2026-12-20', '07:00', 'Asia/Shanghai'), Date.parse('2026-12-19T23:00:00Z'));
  assert.equal(DateTimeUtil.parseLocalTime('2026-03-08', '03:30', 'America/New_York'), Date.parse('2026-03-08T07:30:00Z'));
  assert.equal(DateTimeUtil.parseLocalTime('2026-03-08', '02:30', 'America/New_York'), 0);
  assert.equal(DateTimeUtil.parseLocalTime('2026-02-30', '07:00', 'UTC'), 0);
  const repeated = DateTimeUtil.parseLocalTime('2026-11-01', '01:30', 'America/New_York');
  assert.ok([Date.parse('2026-11-01T05:30:00Z'), Date.parse('2026-11-01T06:30:00Z')].includes(repeated));
});
test('provider numbers preserve zero and reject null, empty, infinite and out-of-range input', () => {
  for (const raw of [null, undefined, '', ' ', NaN, Infinity, 'abc']) assert.equal(numbers.weatherNumber(raw), undefined);
  assert.equal(numbers.weatherNumber('0', 0, 100), 0); assert.equal(numbers.weatherNumber('-5'), -5);
  assert.equal(numbers.weatherNumber(120, 0, 100), undefined);
});
test('Open-Meteo filters yesterday and old hours, retains epoch DST instants and real minute coverage', () => {
  const { normalizeOpenMeteo } = loadArkTs('data/src/main/ets/sources/OpenMeteoNormalizer.ets', {
    common, './WeatherNumbers': numbers
  });
  const sec = text => Date.parse(text) / 1000;
  const raw = {
    timezone: newYork.timezone, utc_offset_seconds: -18000,
    current: {time: at / 1000, temperature_2m: -3, weather_code: 0, is_day: 0,
      wind_speed_10m: null, relative_humidity_2m: null, visibility: 12000},
    hourly: { time: [sec('2026-03-08T06:00Z'), sec('2026-03-08T07:00Z'), sec('2026-03-08T08:00Z')],
      temperature_2m: [-4, -3, -2], precipitation_probability: [0, 0, null], uv_index: [0, 1, 2] },
    daily: { time: [sec('2026-03-07T05:00Z'), sec('2026-03-08T05:00Z')],
      temperature_2m_max: [2, 3], temperature_2m_min: [-6, -5] },
    minutely_15: { time: [at / 1000 - 900, at / 1000, at / 1000 + 900, at / 1000 + 7200],
      precipitation: [1, 0, 0.5, 2] }
  };
  const result = normalizeOpenMeteo(newYork, JSON.stringify(raw), 'en', at);
  assert.deepEqual(plain(result.daily.map(day => day.date)), ['2026-03-08']);
  assert.deepEqual(plain(result.hourly.map(hour => DateTimeUtil.formatHour(hour.time, newYork.timezone, 'en'))), ['03:00', '04:00']);
  assert.equal(result.hourly[0].precipProb, 0); assert.equal(result.hourly[1].precipProb, undefined);
  assert.equal(result.current.windSpeed, undefined); assert.equal(result.current.humidity, undefined);
  assert.equal(result.current.visibility, 12); assert.equal(result.minutely.length, 2);
  assert.equal(result.minutely[1].intervalMinutes, 15);
  raw.current.temperature_2m = null;
  assert.throws(() => normalizeOpenMeteo(newYork, JSON.stringify(raw), 'en', at), /invalid/);
});
test('legacy QWeather keeps km visibility and resolves solar clocks in the city zone', () => {
  const { QWeatherSource } = loadArkTs('data/src/main/ets/sources/QWeatherSource.ets', {
    '@kit.NetworkKit': {}, common, './QWeatherCodes': codes, './WeatherNumbers': numbers,
    './QWeatherConfig': {}, './QWeatherV1Adapter': {}
  }, {Date: FixtureDate});
  const source = new QWeatherSource();
  const now = {now: {obsTime: '2026-03-08T06:45:00Z', temp: '-3', feelsLike: '', humidity: null,
    windSpeed: '', pressure: '1010', vis: '12', cloud: '0', icon: '100'}};
  const hours = {hourly: [{fxTime:'2026-03-08T06:00Z', temp:'4', icon:'100'},
    {fxTime:'2026-03-08T07:00Z', temp:'0', pop:'0', icon:'100'},
    {fxTime:'2026-03-08T08:00Z', temp:'', icon:'100'}]};
  const days = {daily: [{fxDate:'2026-03-08', tempMax:'3', tempMin:'-5', iconDay:'100',
    sunrise:'07:00', sunset:'19:00'}]};
  const result = source.toNormalized(newYork, JSON.stringify(now), JSON.stringify(hours), JSON.stringify(days));
  assert.equal(result.current.visibility, 12); assert.equal(result.current.windSpeed, undefined);
  assert.equal(result.current.humidity, undefined); assert.equal(result.current.apparent, undefined);
  assert.equal(result.hourly.length, 1); assert.equal(result.hourly[0].temperature, 0);
  assert.equal(result.daily[0].sunrise, Date.parse('2026-03-08T11:00:00Z'));
  assert.equal(result.current.isDay, false);
  now.now.temp = null;
  assert.throws(() => source.toNormalized(newYork, JSON.stringify(now), JSON.stringify(hours), JSON.stringify(days)), /invalid/);
});

function v1Setup() {
  const requests = [], destroyed = [];
  let host = 'one.qweatherapi.com';
  const current = { validTime: '2026-03-08T06:45:00Z', condition: {code:'100'},
    temperature: {value: 32, unit:'F'}, feelsLike: {value:273.15, unit:'K'}, humidity:0.5,
    pressure:{value:101000,unit:'Pa'}, visibility:{value:12,unit:'km'}, cloudCover:0,
    wind:{speed:{value:2,unit:'m/s'}} };
  const days = {days:[{forecastStartTime:'2026-03-08T05:00:00Z', temperatureMax:{value:5,unit:'C'},
    temperatureMin:{value:-5,unit:'C'}, daytime:{condition:{code:'100'}}, nighttime:{condition:{code:'150'}}}]};
  const payloads = new Map([
    ['/weather/v1/current/', current], ['/weather/v1/hourly/', {hours:[]}], ['/weather/v1/daily/', days],
    ['/airquality/', {indexes:[{code:'us-epa',aqi:15}],pollutants:[{code:'pm10',concentration:{value:-1}}]}],
    ['/weatheralert/', {alerts:[{id:'old',title:'Expired',expireTime:'2026-03-08T06:00Z'},
      {id:'live',title:'Active',onsetTime:'2026-03-08T06:00Z',expireTime:'2026-03-08T08:00Z'}]}],
    ['/v7/minutely/', {minutely:[{fxTime:'2026-03-08T06:40Z',precip:'1'}, {fxTime:'2026-03-08T06:45Z',precip:'0'}]}]
  ]);
  const { QWeatherV1Adapter } = loadArkTs('data/src/main/ets/sources/QWeatherV1Adapter.ets', {
    '@kit.NetworkKit': {http:{RequestMethod:{GET:'GET'},createHttp() { return {
      async request(url, options) {
        requests.push({url,options}); const match = [...payloads.keys()].find(key => url.includes(key));
        return {responseCode:200,result:JSON.stringify(payloads.get(match))};
      }, destroy() {destroyed.push(true);}
    }; }}}, common, './QWeatherCodes': codes, './WeatherNumbers': numbers,
    './QWeatherConfig': {QWeatherConfig:{getApiHost:()=>host, getAccessToken:()=> 'fixture-token', tokenStatus:()=> 'ready'}}
  }, {Date:FixtureDate});
  return {adapter:new QWeatherV1Adapter(),payloads,current,requests,destroyed,setHost(value) {host=value;}};
}
test('V1 normalizes measurement units, zero probability, expiry and minute intervals', async () => {
  const s = v1Setup(); s.setHost('two.qweatherapi.com');
  const result = await s.adapter.getWeather(newYork, 'en');
  assert.equal(result.current.temperature, 0); assert.equal(result.current.apparent, 0);
  assert.equal(result.current.humidity, 50); assert.equal(result.current.windSpeed, 7.2);
  assert.equal(result.current.pressure, 1010); assert.equal(result.current.visibility, 12);
  assert.equal(result.airQuality.standard, 'us-epa'); assert.equal(result.airQuality.pm10, undefined);
  assert.deepEqual(plain(result.alerts.map(alert => alert.id)), ['live']);
  assert.equal(result.minutely.length,1); assert.equal(result.minutely[0].intervalMinutes,5);
  assert.ok(s.requests.every(request => request.url.startsWith('https://one.qweatherapi.com/')));
  assert.ok(s.requests.every(request => request.options.connectTimeout===5000 && request.options.readTimeout===10000));
  assert.equal(s.destroyed.length, s.requests.length);
});
test('missing optional V1 values stay absent and invalid core measurements reject', async () => {
  const s = v1Setup(); delete s.current.feelsLike; delete s.current.visibility; delete s.current.humidity;
  const result = await s.adapter.getWeather(newYork, 'en');
  assert.equal(result.current.apparent, undefined); assert.equal(result.current.visibility, undefined);
  assert.equal(result.current.humidity, undefined);
  s.current.temperature.unit = 'unsupported'; await assert.rejects(s.adapter.getWeather(newYork, 'en'), /incomplete/);
});

test('V1 removes superseded, cancelled and past warnings and includes source attributions', async () => {
  const s = v1Setup();
  s.current.metadata = { attributions: ['Weather service'] };
  s.payloads.set('/weatheralert/', {metadata: {attributions: ['Weather service', 'Regional office']}, alerts: [
    {id:'previous', headline:'Previous'},
    {id:'obsolete', headline:'Obsolete'},
    {id:'active', headline:'Active', color:{code:'orange'}, issuedTime:'2026-03-08T06:00Z',
      messageType:{code:'update', supersedes:['previous']}},
    {id:'cancel', headline:'Cancelled', messageType:{code:'cancel', supersedes:['obsolete']}},
    {id:'past', headline:'Past', urgency:'past'}
  ]});
  const data = await s.adapter.getWeather(newYork, 'en');
  assert.deepEqual(plain(data.alerts.map(item => item.id)), ['active']);
  assert.equal(data.alerts[0].level, 'orange');
  assert.equal(data.alerts[0].onset, Date.parse('2026-03-08T06:00Z'));
  assert.deepEqual(plain(data.attributions), ['Weather service','Regional office']);
});
test('V1 distinguishes official zeroResult from malformed responses and preserves daily probability zero', async () => {
  const s = v1Setup();
  const day = s.payloads.get('/weather/v1/daily/').days[0];
  day.daytime.precipitation = {probability:0};
  day.nighttime.precipitation = {probability:0.65};
  s.payloads.set('/weatheralert/', {metadata:{zeroResult:true}});
  const data = await s.adapter.getWeather(newYork, 'en');
  assert.equal(data.alertsStatus, 'ready');
  assert.equal(data.alerts.length, 0);
  assert.equal(data.daily[0].precipProb, 65);
  day.precipitation = {probability:0};
  s.payloads.set('/weatheralert/', {});
  const malformed = await s.adapter.getWeather(newYork, 'en');
  assert.equal(malformed.alertsStatus, 'failed');
  assert.equal(malformed.daily[0].precipProb, 0);
});
test('calendar labels keep the forecast date across the international date line', () => {
  assert.equal(DateTimeUtil.formatDate('2026-02-30'), '—');
  assert.match(DateTimeUtil.localStamp(Date.parse('2026-12-31T12:00Z'), 'Pacific/Kiritimati', 'en-US'), /Jan 1.*02:00/);
  assert.equal(DateTimeUtil.localStamp(0, 'UTC', 'en-US'), '—');
});
