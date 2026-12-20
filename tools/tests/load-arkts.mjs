import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const candidates = [
  process.env.ARKTS_TYPESCRIPT_PATH,
  process.env.DEVECO_SDK_HOME && path.join(process.env.DEVECO_SDK_HOME,
    'default/openharmony/ets/build-tools/ets-loader/node_modules/typescript/lib/typescript.js'),
  'E:/Program Files/Huawei/DevEco Studio/plugins/codelinter/node_modules/typescript/lib/typescript.js'
].filter(Boolean);
const compilerPath = candidates.find(file => fs.existsSync(file));
if (!compilerPath) throw new Error('Set ARKTS_TYPESCRIPT_PATH to the DevEco TypeScript compiler path.');
const ts = require(compilerPath);

/** Execute the actual non-UI ArkTS source with explicit platform test doubles. */
export function loadArkTs(relativePath, mocks = {}, globals = {}) {
  const file = path.join(root, relativePath);
  const result = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    fileName: file.replace(/\.ets$/, '.ts'),
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
      experimentalDecorators: true }, reportDiagnostics: true
  });
  const errors = (result.diagnostics ?? []).filter(d => d.category === ts.DiagnosticCategory.Error);
  if (errors.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(errors, {
    getCurrentDirectory: () => root, getCanonicalFileName: f => f, getNewLine: () => '\n'
  }));
  const module = { exports: {} };
  vm.runInNewContext(result.outputText, {
    module, exports: module.exports, console, setTimeout, clearTimeout, process,
    __dirname: path.dirname(file),
    ObservedV2: target => target, Trace: () => {}, ...globals,
    require: name => {
      if (Object.hasOwn(mocks, name)) return mocks[name];
      throw new Error(`Unmocked platform dependency ${name} in ${relativePath}`);
    }
  }, { filename: file });
  return module.exports;
}

export const log = { i() {}, w() {}, e() {} };
export const plain = value => JSON.parse(JSON.stringify(value));
export const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};
export const location = { id: 'a', name: 'Alpha', latitude: 31.23, longitude: 121.47, timezone: 'Asia/Shanghai' };
export function weather(overrides = {}) {
  return { schemaVersion: 2, language: 'en', source: 'open-meteo', fetchedAt: 1000000,
    location: { ...location }, current: { temperature: 12 }, hourly: [], daily: [], ...overrides };
}
