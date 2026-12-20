import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const modules = ['entry', 'watch'];
const issues = [];
const reportModules = [];

async function filesUnder(directory) {
  const found = [];
  async function visit(current) {
    let entries;
    try {
      entries = await fs.readdir(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await visit(full);
      } else if (/\.(ets|ts|tsx|js|mjs)$/.test(entry.name)) {
        found.push(full);
      }
    }
  }
  await visit(directory);
  return found;
}

async function readText(file) {
  try {
    return await fs.readFile(file, 'utf8');
  } catch {
    return '';
  }
}

function declaredPermissions(manifest) {
  const values = [];
  const pattern = /\{\s*"name"\s*:\s*"(ohos\.permission\.[^"]+)"\s*,\s*"reason"/g;
  for (const match of manifest.matchAll(pattern)) values.push(match[1]);
  return [...new Set(values)];
}

const sharedDataFiles = await filesUnder(path.join(root, 'data', 'src', 'main', 'ets'));
const sharedDataText = (await Promise.all(sharedDataFiles.map(readText))).join('\n');
const sharedDataUsesNetworkKit = sharedDataText.includes("@kit.NetworkKit") &&
  /createHttp\s*\(/.test(sharedDataText);

for (const moduleName of modules) {
  const moduleRoot = path.join(root, moduleName);
  const manifestPath = path.join(moduleRoot, 'src', 'main', 'module.json5');
  const manifest = await readText(manifestPath);
  const sourceFiles = await filesUnder(path.join(moduleRoot, 'src', 'main', 'ets'));
  const sourceText = (await Promise.all(sourceFiles.map(readText))).join('\n');
  const declared = declaredPermissions(manifest);
  const usesSharedData = /from\s+['"]data['"]/.test(sourceText);
  const networkRequired = usesSharedData && sharedDataUsesNetworkKit;
  const requestedAtRuntime = moduleName === 'entry' && sourceText.includes('requestPermissionsFromUser')
    ? [...new Set([...sourceText.matchAll(/['"](ohos\.permission\.[^'"]+)['"]/g)].map(m => m[1]))]
    : [];
  const checks = [];

  if (!manifest) {
    issues.push({ severity: 'error', module: moduleName, code: 'manifest_missing', message: 'Module descriptor was not found.' });
  }
  if (networkRequired) {
    const pass = declared.includes('ohos.permission.INTERNET');
    checks.push({ permission: 'ohos.permission.INTERNET', kind: 'normal', result: pass ? 'pass' : 'missing', evidence: 'Module imports data, whose sources create NetworkKit HTTP clients.' });
    if (!pass) issues.push({ severity: 'error', module: moduleName, code: 'network_permission_missing', message: 'Network-backed weather data is used but INTERNET is not declared.' });
  }

  const locationDeclared = ['ohos.permission.LOCATION', 'ohos.permission.APPROXIMATELY_LOCATION'];
  for (const permission of locationDeclared) {
    if (!declared.includes(permission) && !requestedAtRuntime.includes(permission)) continue;
    const declaredPass = declared.includes(permission);
    const runtimePass = requestedAtRuntime.includes(permission);
    checks.push({ permission, kind: 'runtime', declared: declaredPass, requestedAtRuntime: runtimePass,
      result: declaredPass && runtimePass ? 'pass' : 'mismatch' });
    if (!declaredPass || !runtimePass) {
      issues.push({ severity: 'error', module: moduleName, code: 'location_permission_mismatch', message: `${permission} must be declared and requested at runtime.` });
    }
  }

  const unusedDeclared = declared.filter(permission =>
    permission !== 'ohos.permission.INTERNET' && !requestedAtRuntime.includes(permission));
  reportModules.push({ module: moduleName, manifest: path.relative(root, manifestPath).replaceAll('\\', '/'),
    usesSharedData, declared, requestedAtRuntime, checks, review: unusedDeclared });
}

const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  scope: 'entry and watch module permission declarations, network dependency, and location runtime requests',
  status: issues.length === 0 ? 'pass' : 'fail',
  modules: reportModules,
  issues
};
const output = path.join(root, 'docs', 'audits', '2026-12-20', 'permission-audit.json');
await fs.mkdir(path.dirname(output), { recursive: true });
await fs.writeFile(output, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
process.stdout.write(`${JSON.stringify({ status: report.status, output: path.relative(root, output), modules: reportModules, issues }, null, 2)}\n`);
if (issues.length > 0) process.exitCode = 1;
