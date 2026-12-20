import { appTasks } from '@ohos/hvigor-ohos-plugin';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

// Run before the build graph is returned. A nonzero audit result aborts Hvigor,
// including IDE builds, without requiring a separate manual audit command.
execFileSync(process.execPath, [resolve(__dirname, 'tools/audit-permissions.mjs')], {
  cwd: __dirname,
  stdio: 'inherit'
});

export default {
  system: appTasks, /* Built-in app tasks for the root project */
};
