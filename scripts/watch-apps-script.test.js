const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { hash } = require('./watch-apps-script');

test('deploys new commits and stops on conflicts or an incomplete deployment', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wms-watch-test-'));
  try {
    const repo = path.join(tmp, 'repo');
    const origin = path.join(tmp, 'origin.git');
    const local = path.join(tmp, 'local');
    const home = path.join(local, 'wms-deploy');
    const cloud = path.join(tmp, 'cloud');
    const hook = path.join(tmp, 'git-hook.js');
    const scriptDir = path.join(repo, 'scripts');
    const fakeClasp = path.join(home, 'node_modules', '@google', 'clasp', 'build', 'src');
    fs.mkdirSync(scriptDir, { recursive: true });
    fs.mkdirSync(fakeClasp, { recursive: true });
    fs.mkdirSync(path.join(home, 'project'), { recursive: true });
    fs.mkdirSync(cloud);
    fs.copyFileSync(path.join(__dirname, 'watch-apps-script.js'), path.join(scriptDir, 'watch-apps-script.js'));
    fs.copyFileSync(path.join(__dirname, 'build-apps-script.js'), path.join(scriptDir, 'build-apps-script.js'));
    const names = ['app-core.js', 'app-operations.js', 'app-workflows.js'];
    fs.writeFileSync(path.join(repo, 'index.html'), '<script id="warehouse-layout-source" type="application/json"></script>\n' +
      names.map(name => '<script src="scripts/' + name + '"></script>').join('\n'));
    fs.writeFileSync(path.join(scriptDir, 'warehouse-layout.html'), '<html>Layout $&</html>');
    for (const name of names) fs.writeFileSync(path.join(scriptDir, name), 'console.log("test");\n');
    fs.writeFileSync(path.join(repo, 'backend.gs'), 'function doGet() { return 1; }\n');
    fs.writeFileSync(path.join(home, 'project', '.clasp.json'), JSON.stringify({ scriptId: 'test-project' }));
    fs.writeFileSync(path.join(cloud, 'appsscript.json'), '{}\n');
    fs.writeFileSync(path.join(cloud, 'version'), '1');
    fs.writeFileSync(hook, `
const cp = require('child_process');
const original = cp.spawnSync;
cp.spawnSync = function(command, args, options) {
  if (command === 'git' && args.join(' ') === 'remote get-url github') {
    return { status: 0, stdout: 'https://github.com/omyardiana135-sudo/wms-spk-apps.git\\n', stderr: '' };
  }
  return original(command, args, options);
};
`);
    fs.writeFileSync(path.join(fakeClasp, 'index.js'), `
const fs = require('fs');
const path = require('path');
const cloud = process.env.FAKE_CLOUD;
const files = ['Kode.js', 'index.html', 'appsscript.json'];
const command = process.argv[2];
if (command === 'pull') files.forEach(f => fs.copyFileSync(path.join(cloud, f), f));
else if (command === 'push') files.forEach(f => fs.copyFileSync(f, path.join(cloud, f)));
else if (command === 'deployments') {
  const version = Number(fs.readFileSync(path.join(cloud, 'version')));
  const staleFile = path.join(cloud, 'stale');
  const remaining = fs.existsSync(staleFile) ? Number(fs.readFileSync(staleFile)) : 0;
  if (remaining > 0) fs.writeFileSync(staleFile, String(remaining - 1));
  console.log(JSON.stringify([{ deploymentId: 'test-deployment', versionNumber: remaining > 0 ? version - 1 : version }]));
}
else if (command === 'redeploy') {
  if (process.env.FAIL_REDEPLOY) { console.error('simulated redeployment failure'); process.exit(1); }
  const version = Number(fs.readFileSync(path.join(cloud, 'version'))) + 1;
  fs.writeFileSync(path.join(cloud, 'version'), String(version));
  if (process.env.STALE_DEPLOYMENTS) fs.writeFileSync(path.join(cloud, 'stale'), process.env.STALE_DEPLOYMENTS);
  console.log(JSON.stringify({ deploymentId: 'test-deployment', versionNumber: version }));
} else { throw new Error('Unexpected clasp command: ' + command); }
`);
    function run(command, args, cwd, env = {}) {
      return spawnSync(command, args, { cwd, encoding: 'utf8', env: { ...process.env, ...env } });
    }
    function ok(command, args, cwd, env) {
      const result = run(command, args, cwd, env);
      assert.equal(result.status, 0, result.stderr || result.stdout);
      return result;
    }
    const git = (...args) => ok('git', args, repo);
    ok('git', ['init', '-b', 'main'], repo);
    git('config', 'user.email', 'test@example.invalid');
    git('config', 'user.name', 'Test');
    git('add', '.');
    git('commit', '-m', 'initial');
    ok('git', ['clone', '--bare', repo, origin], tmp);
    git('remote', 'add', 'github', 'https://github.com/omyardiana135-sudo/wms-spk-apps.git');
    git('config', 'url.' + pathToFileURL(origin).href + '.insteadOf', 'https://github.com/omyardiana135-sudo/wms-spk-apps.git');
    ok(process.execPath, [path.join(scriptDir, 'build-apps-script.js')], repo);
    fs.copyFileSync(path.join(repo, 'backend.gs'), path.join(cloud, 'Kode.js'));
    fs.copyFileSync(path.join(repo, 'dist', 'apps-script', 'index.html'), path.join(cloud, 'index.html'));
    const env = { LOCALAPPDATA: local, FAKE_CLOUD: cloud, NODE_OPTIONS: '--require="' + hook.replace(/\\/g, '\\\\') + '"' };
    const watcher = (extra, args = []) => run(process.execPath, [path.join(scriptDir, 'watch-apps-script.js'), 'test-deployment', '--once', ...args], repo, { ...env, ...extra });
    const readState = () => JSON.parse(fs.readFileSync(path.join(home, 'watch-state.json'), 'utf8'));
    const commit = message => {
      git('add', '.');
      git('commit', '-m', message);
      git('push', 'github', 'main');
    };

    const initial = watcher();
    assert.equal(initial.status, 0, initial.stderr);
    assert.equal(readState().version, 1);
    const builder = path.join(scriptDir, 'build-apps-script.js');
    const originalBuilder = fs.readFileSync(builder, 'utf8');
    fs.appendFileSync(builder, '\nthrow new Error("untrusted builder executed");\n');
    commit('change builder');
    const unsafe = watcher();
    assert.equal(unsafe.status, 1);
    assert.match(unsafe.stderr, /build script changed/);
    const wrongApproval = watcher({}, ['--approve-builder=' + hash(originalBuilder)]);
    assert.equal(wrongApproval.status, 1);
    assert.match(wrongApproval.stderr, /build script changed/);
    fs.writeFileSync(builder, originalBuilder + '\n// Reviewed change\n');
    commit('reviewed builder');
    const approvedHash = hash(fs.readFileSync(builder, 'utf8'));
    fs.writeFileSync(path.join(cloud, 'Kode.js'), 'manual edit\n');
    const approvalConflict = watcher({}, ['--approve-builder=' + approvedHash]);
    assert.equal(approvalConflict.status, 1);
    assert.match(approvalConflict.stderr, /changed outside this watcher/);
    assert.notEqual(readState().builder, approvedHash);
    fs.copyFileSync(path.join(repo, 'backend.gs'), path.join(cloud, 'Kode.js'));
    const approved = watcher({}, ['--approve-builder=' + approvedHash]);
    assert.equal(approved.status, 0, approved.stderr);
    assert.equal(readState().builder, approvedHash);
    fs.writeFileSync(path.join(repo, 'backend.gs'), 'function doGet() { return 2; }\n');
    commit('update');
    const updated = watcher({ STALE_DEPLOYMENTS: '2' });
    assert.equal(updated.status, 0, updated.stderr);
    assert.equal(readState().version, 2);
    assert.equal(fs.readFileSync(path.join(cloud, 'Kode.js'), 'utf8'), 'function doGet() { return 2; }\n');

    fs.writeFileSync(path.join(repo, 'backend.gs'), 'function doGet() { return 3; }\n');
    commit('next update');
    fs.writeFileSync(path.join(cloud, 'Kode.js'), 'manual edit\n');
    const conflict = watcher();
    assert.equal(conflict.status, 1);
    assert.match(conflict.stderr, /changed outside this watcher/);
    assert.equal(fs.readFileSync(path.join(cloud, 'Kode.js'), 'utf8'), 'manual edit\n');

    fs.writeFileSync(path.join(cloud, 'Kode.js'), 'function doGet() { return 2; }\n');
    const failure = watcher({ FAIL_REDEPLOY: '1' });
    assert.equal(failure.status, 1);
    assert.equal(readState().phase, 'deploying');
    const retry = watcher();
    assert.equal(retry.status, 1);
    assert.match(retry.stderr, /manual inspection is required/);
    assert.equal(fs.readFileSync(path.join(cloud, 'version'), 'utf8'), '2');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
