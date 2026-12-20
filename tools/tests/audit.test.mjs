import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { root, loadArkTs } from './load-arkts.mjs';

async function fixture(permission = true) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'cirrus-permission-test-'));
  for (const module of ['entry', 'watch']) {
    const folder = path.join(directory, module, 'src/main');
    await fs.mkdir(path.join(folder, 'ets'), { recursive: true });
    await fs.writeFile(path.join(folder, 'module.json5'), JSON.stringify({ module: {
      abilities: [{ name: 'Main', srcEntry: './ets/Main.ets' }],
      requestPermissions: permission ? [{ name: 'ohos.permission.INTERNET', usedScene: { abilities: ['Main'] } }] : []
    } }));
    await fs.writeFile(path.join(folder, 'ets/Main.ets'), "import { WeatherRepository } from 'data';");
  }
  await fs.mkdir(path.join(directory, 'data/src/main/ets'), { recursive: true });
  await fs.writeFile(path.join(directory, 'data/src/main/ets/Source.ets'), "import { http } from '@kit.NetworkKit'; http.createHttp();");
  return directory;
}
test('permission auditor passes valid declarations and blocks missing network permission', async () => {
  for (const permission of [true, false]) {
    const directory = await fixture(permission);
    const result = spawnSync(process.execPath, [path.join(root, 'tools/audit-permissions.mjs'), '--root', directory], { encoding: 'utf8' });
    assert.equal(result.status, permission ? 0 : 1, result.stderr);
    const report = JSON.parse(result.stdout);
    assert.equal(report.status, permission ? 'pass' : 'fail');
    if (!permission) assert.equal(report.issues.filter(i => i.code === 'network_permission_missing').length, 2);
  }
});
test('malformed manifest fails closed', async () => {
  const directory = await fixture();
  await fs.writeFile(path.join(directory, 'entry/src/main/module.json5'), '{invalid');
  const result = spawnSync(process.execPath, [path.join(root, 'tools/audit-permissions.mjs'), '--root', directory], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.ok(JSON.parse(result.stdout).issues.some(i => i.code === 'manifest_invalid'));
});
test('Hvigor configuration propagates a failed audit before returning its task graph', async () => {
  const directory = await fixture(false);
  assert.throws(() => loadArkTs('hvigorfile.ts', {
    '@ohos/hvigor-ohos-plugin': { appTasks: {} }, 'node:path': { resolve: path.resolve },
    'node:child_process': { execFileSync: (exe, args) => execFileSync(exe, [...args, '--root', directory], { stdio: 'pipe' }) }
  }));
});
test('device synchronization requests cannot be added without a manifest permission',async()=>{
  const directory=await fixture();
  await fs.appendFile(path.join(directory,'entry/src/main/ets/Main.ets'),
    "\nmanager.requestPermissionsFromUser(context, ['ohos.permission.DISTRIBUTED_DATASYNC']);");
  const result=spawnSync(process.execPath,[path.join(root,'tools/audit-permissions.mjs'),'--root',directory],{encoding:'utf8'});
  assert.equal(result.status,1);
  assert.ok(JSON.parse(result.stdout).issues.some(i=>i.code==='sync_permission_mismatch'));
});
test('network permission covers indirect imports even alongside another extension',async()=>{
  const directory=await fixture();
  const main=path.join(directory,'entry/src/main');
  const file=path.join(main,'module.json5');
  const config=JSON.parse(await fs.readFile(file,'utf8'));
  config.module.extensionAbilities=[{name:'Extension',srcEntry:'./ets/Ext.ets'}];
  config.module.requestPermissions[0].usedScene.abilities=['Extension'];
  await fs.writeFile(file,JSON.stringify(config));
  await fs.writeFile(path.join(main,'ets/Main.ets'),"import { Store } from './Store';");
  await fs.writeFile(path.join(main,'ets/Store.ets'),"import { WeatherRepository } from 'data';");
  const result=spawnSync(process.execPath,[path.join(root,'tools/audit-permissions.mjs'),'--root',directory],{encoding:'utf8'});
  assert.equal(result.status,1);
  assert.ok(JSON.parse(result.stdout).issues.some(i=>i.code==='network_ability_scope_missing'));
});
