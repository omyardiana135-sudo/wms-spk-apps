const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const home = path.join(process.env.LOCALAPPDATA || '', 'wms-deploy');
const project = path.join(home, 'project');
const clasp = path.join(home, 'node_modules', '@google', 'clasp', 'build', 'src', 'index.js');
const statePath = path.join(home, 'watch-state.json');
const lockPath = path.join(home, 'watch.lock');
const deploymentId = process.argv[2];
const approvedBuilder = process.argv.slice(3).find(arg => arg.startsWith('--approve-builder='));
const sourceFiles = ['index.html', 'backend.gs', 'scripts/build-apps-script.js',
  'scripts/app-core.js', 'scripts/app-operations.js', 'scripts/app-workflows.js',
  'scripts/warehouse-layout.html'];
const remoteFiles = ['Kode.js', 'appsscript.json', 'index.html'];

function hash(value) {
  return crypto.createHash('sha256').update(value.replace(/\r\n?/g, '\n')).digest('hex');
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    timeout: 120000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' }
  });
  if (result.error || result.status !== 0) {
    throw new Error(command + ' failed: ' +
      (result.error ? result.error.message : (result.stderr || result.stdout || 'exit ' + result.status)).trim());
  }
  return result.stdout;
}

function git(args) {
  return run('git', args, root);
}

function claspRun(args, cwd) {
  return run(process.execPath, [clasp, ...args], cwd);
}

function readFiles(dir) {
  const names = fs.readdirSync(dir).filter(name => name !== '.clasp.json').sort();
  if (JSON.stringify(names) !== JSON.stringify(remoteFiles.slice().sort())) {
    throw new Error('Apps Script file list changed: ' + names.join(', '));
  }
  return Object.fromEntries(remoteFiles.map(name => [name, hash(fs.readFileSync(path.join(dir, name), 'utf8'))]));
}

function assertEqual(actual, expected, message) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(message);
}

function writeState(state) {
  const temp = statePath + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(state, null, 2) + '\n');
  fs.renameSync(temp, statePath);
}

function snapshot(commit, dir) {
  for (const file of sourceFiles) {
    const contents = git(['show', commit + ':' + file]);
    const destination = path.join(dir, ...file.split('/'));
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, contents);
  }
  run(process.execPath, [path.join(dir, 'scripts', 'build-apps-script.js')], dir);
  return {
    builder: hash(fs.readFileSync(path.join(dir, 'scripts', 'build-apps-script.js'), 'utf8')),
    backend: fs.readFileSync(path.join(dir, 'backend.gs'), 'utf8'),
    html: fs.readFileSync(path.join(dir, 'dist', 'apps-script', 'index.html'), 'utf8')
  };
}

function getDeployment(dir) {
  const deployments = JSON.parse(claspRun(['deployments', '--json'], dir));
  const found = deployments.find(item => item.deploymentId === deploymentId);
  if (!found || !Number.isInteger(found.versionNumber)) {
    throw new Error('Target web deployment or its version was not found.');
  }
  return found.versionNumber;
}

function verifyDeploymentVersion(dir, expectedVersion) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const observed = getDeployment(dir);
    if (observed === expectedVersion) return;
    if (observed > expectedVersion) break;
    if (attempt < 9) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2000);
  }
  throw new Error('Redeployment version verification failed.');
}

function syncOnce(state) {
  if (state && state.phase !== 'ready') {
    throw new Error('Previous deployment did not complete; manual inspection is required.');
  }
  if (state && state.deploymentId !== deploymentId) {
    throw new Error('The deployment differs from saved state.');
  }
  if (git(['remote', 'get-url', 'github']).trim() !== 'https://github.com/omyardiana135-sudo/wms-spk-apps.git') {
    throw new Error('The github remote is not the expected repository.');
  }
  git(['fetch', '--no-tags', 'github', 'main']);
  const commit = git(['rev-parse', 'FETCH_HEAD']).trim();
  if (state && commit === state.commit) return state;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wms-deploy-'));
  try {
    const build = path.join(dir, 'build');
    const remote = path.join(dir, 'remote');
    fs.mkdirSync(build);
    fs.mkdirSync(remote);
    fs.copyFileSync(path.join(project, '.clasp.json'), path.join(remote, '.clasp.json'));
    const config = JSON.parse(fs.readFileSync(path.join(remote, '.clasp.json'), 'utf8'));
    if (!config.scriptId) throw new Error('The clasp project has no script ID.');
    if (config.rootDir && config.rootDir !== '.') throw new Error('Unexpected clasp rootDir.');
    claspRun(['pull'], remote);
    const remoteHashes = readFiles(remote);
    const version = getDeployment(remote);

    if (state) {
      if (state.scriptId !== config.scriptId || state.deploymentId !== deploymentId) {
        throw new Error('Apps Script project or deployment differs from saved state.');
      }
      assertEqual(remoteHashes, state.files, 'Apps Script source changed outside this watcher; deployment stopped.');
      if (version !== state.version) throw new Error('Apps Script deployment version changed outside this watcher.');
      git(['merge-base', '--is-ancestor', state.commit, commit]);
    }

    // A changed builder must be explicitly approved by its reviewed hash.
    const builder = git(['show', commit + ':scripts/build-apps-script.js']);
    const trustedBuilder = state ? state.builder : hash(fs.readFileSync(path.join(root, 'scripts', 'build-apps-script.js'), 'utf8'));
    const builderHash = hash(builder);
    if (builderHash !== trustedBuilder && approvedBuilder !== '--approve-builder=' + builderHash) {
      throw new Error('The build script changed; review it before restarting the watcher.');
    }
    const output = snapshot(commit, build);
    const desired = { ...remoteHashes, 'Kode.js': hash(output.backend), 'index.html': hash(output.html) };

    if (!state) {
      assertEqual(remoteHashes, desired, 'Initial Apps Script source does not match GitHub main; reconcile it manually first.');
      state = { phase: 'ready', scriptId: config.scriptId, deploymentId, version, commit, builder: output.builder, files: remoteHashes };
      writeState(state);
      console.log('Connected to GitHub main at ' + commit.slice(0, 12) + '; deployment version ' + version + '.');
      return state;
    }

    if (JSON.stringify(remoteHashes) === JSON.stringify(desired)) {
      state.commit = commit;
      state.builder = output.builder;
      writeState(state);
      console.log('GitHub updated; application files are unchanged.');
      return state;
    }

    state.phase = 'deploying';
    writeState(state);
    fs.writeFileSync(path.join(remote, 'Kode.js'), output.backend);
    fs.writeFileSync(path.join(remote, 'index.html'), output.html);
    claspRun(['push', '--force'], remote);
    const result = JSON.parse(claspRun(['redeploy', deploymentId, '-d', 'GitHub ' + commit.slice(0, 12), '--json'], remote));
    if (result.deploymentId !== deploymentId || !Number.isInteger(result.versionNumber)) {
      throw new Error('Redeployment did not return the expected deployment and version.');
    }
    verifyDeploymentVersion(remote, result.versionNumber);
    const verify = path.join(dir, 'verify');
    fs.mkdirSync(verify);
    fs.copyFileSync(path.join(remote, '.clasp.json'), path.join(verify, '.clasp.json'));
    claspRun(['pull'], verify);
    assertEqual(readFiles(verify), desired, 'Remote source verification failed after deployment.');
    state = { phase: 'ready', scriptId: config.scriptId, deploymentId, version: result.versionNumber,
      commit, builder: output.builder, files: desired };
    writeState(state);
    console.log('Deployed ' + commit.slice(0, 12) + ' as version ' + result.versionNumber + '.');
    return state;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function acquireLock() {
  try {
    const fd = fs.openSync(lockPath, 'wx');
    fs.writeFileSync(fd, String(process.pid));
    fs.closeSync(fd);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    throw new Error('Watcher lock exists: ' + lockPath + '. Check the running process before removing it.');
  }
  process.on('exit', () => fs.unlinkSync(lockPath));
}

function main() {
  if (!process.env.LOCALAPPDATA || !deploymentId) {
    throw new Error('Usage: node scripts\\watch-apps-script.js <deploymentId>');
  }
  if (approvedBuilder && (!process.argv.includes('--once') ||
      !/^--approve-builder=[a-f0-9]{64}$/.test(approvedBuilder))) {
    throw new Error('Builder approval requires --once and a reviewed SHA-256 hash.');
  }
  acquireLock();
  let state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : null;
  function cycle() {
    try {
      state = syncOnce(state);
      if (!process.argv.includes('--once')) {
        console.log('Watching GitHub main; next check in 60 seconds.');
        setTimeout(cycle, 60000);
      }
    } catch (error) {
      console.error('Watcher stopped: ' + error.message);
      process.exitCode = 1;
    }
  }
  cycle();
}

if (require.main === module) main();
module.exports = { hash, assertEqual };
