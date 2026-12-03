const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

function frontend() {
  const nodes = {
    'login-username': { value: '' },
    'login-password': { value: '' },
    'login-error': { textContent: '', classList: { add() {}, remove() {} } }
  };
  const context = vm.createContext({
    console, setTimeout, clearTimeout,
    localStorage: { getItem() { return null; }, setItem() {} },
    sessionStorage: { getItem() { return null; }, setItem() {} },
    window: { addEventListener() {} },
    document: { getElementById(id) { return nodes[id] || null; } }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'app-core.js'), 'utf8'), context);
  context.renderApp = function() {};
  context.showToast = function() {};
  context.saveState = function() { return true; };
  context.isGasEnv = function() { return false; };
  const button = { disabled: false };
  const event = { preventDefault() {}, target: { querySelector() { return button; } } };
  return { context, nodes, event, button };
}

test('login accepts normalized identifiers and numeric passwords without accepting inactive users', () => {
  const { context: c, nodes, event } = frontend();
  c.state.users = [
    { id: 'old', username: null, empCode: 123, password: 999, status: 'ACTIVE' },
    { id: 'new', username: '  Staff  ', empCode: ' E-01 ', password: 1234, status: 'ACTIVE', name: 'Staff', role: 'STAFF_GUDANG' }
  ];
  nodes['login-username'].value = ' staff ';
  nodes['login-password'].value = '1234';
  c.handleLogin(event);
  assert.equal(c.state.currentUserId, 'new');
  c.state.isAuthenticated = false;
  c.state.currentUserId = null;
  c.state.users[1].status = 'INACTIVE';
  c.handleLogin(event);
  assert.equal(c.state.isAuthenticated, false);
  assert.equal(nodes['login-error'].textContent, 'Akun nonaktif.');
});

test('login uses backend credentials and reports backend failure', async () => {
  const { context: c, nodes, event } = frontend();
  c.isGasEnv = function() { return true; };
  c.state.users = [];
  nodes['login-username'].value = 'new-user';
  nodes['login-password'].value = 'secret';
  c.callBackendApi = function(action) { assert.equal(action, 'login'); return Promise.resolve({
    ok: true, token: 'token', user: { id: 'new', username: 'new-user', empCode: 'E-01', status: 'ACTIVE', name: 'New', role: 'STAFF_GUDANG' }
  }); };
  c.pullFromSpreadsheetBackground = () => Promise.resolve(true);
  await c.handleLogin(event);
  assert.equal(c.state.currentUserId, 'new');

  c.state.isAuthenticated = false;
  c.state.currentUserId = null;
  c.state.users = [];
  nodes['login-password'].value = 'secret';
  c.callBackendApi = function() { return Promise.resolve({ ok: false, error: 'Database unavailable' }); };
  await c.handleLogin(event);
  assert.equal(c.state.isAuthenticated, false);
  assert.match(nodes['login-error'].textContent, /Database unavailable/);
});

test('pending local data is not synchronized under a different user', async () => {
  const { context: c, nodes, event } = frontend();
  c.isGasEnv = function() { return true; };
  c.state.pendingCloudSync = true;
  c.state.pendingCloudSyncUserId = 'other';
  c.callBackendApi = function() { return Promise.resolve({ ok: true, token: 'token', user: { id: 'new' } }); };
  nodes['login-username'].value = 'new-user';
  nodes['login-password'].value = 'secret';
  await c.handleLogin(event);
  assert.equal(c.state.isAuthenticated, false);
  assert.match(nodes['login-error'].textContent, /pengguna lain/);
});

test('the original user can log in again and resume pending synchronization', async () => {
  const { context: c, nodes, event } = frontend();
  c.isGasEnv = () => true;
  c.state.pendingCloudSync = true;
  c.state.pendingCloudSyncUserId = 'new';
  let syncs = 0;
  c.syncPendingStateToSpreadsheet = () => { syncs++; };
  c.pullFromSpreadsheetBackground = () => { throw new Error('unexpected pull'); };
  c.callBackendApi = () => Promise.resolve({ ok: true, token: 'token', user: { id: 'new' } });
  nodes['login-username'].value = 'new-user';
  nodes['login-password'].value = 'secret';
  await c.handleLogin(event);
  assert.equal(c.state.isAuthenticated, true);
  assert.equal(syncs, 1);
});

test('legacy Apps Script sessions log out and remove cached account passwords', () => {
  const items = {
    pt_spk_nexus_wms_v60: JSON.stringify({ users: [{ id: 'admin', password: 'secret', status: 'ACTIVE', role: 'SUPER_ADMIN' }] }),
    pt_spk_nexus_wms_v60_private_backend_cleanup_v1: '1'
  };
  const c = vm.createContext({
    console, setTimeout, clearTimeout,
    localStorage: { getItem(key) { return items[key] || null; }, setItem(key, value) { items[key] = value; } },
    sessionStorage: { getItem(key) { return key === 'pt_spk_nexus_wms_sess_v60' ? JSON.stringify({ isAuthenticated: true, currentUserId: 'admin' }) : null; } },
    window: { addEventListener() {} }, document: { getElementById() { return null; } },
    google: { script: { run: {} } }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'app-core.js'), 'utf8'), c);
  assert.equal(c.state.isAuthenticated, false);
  assert.equal(Object.hasOwn(c.state.users[0], 'password'), false);
  assert.equal(Object.hasOwn(JSON.parse(items.pt_spk_nexus_wms_v60).users[0], 'password'), false);
});

test('account creation normalizes identifiers and keeps the form open if local storage fails', () => {
  const { context: c, nodes } = frontend();
  c.document.querySelectorAll = function() { return []; };
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'app-workflows.js'), 'utf8'), c);
  Object.assign(nodes, {
    'um-c': { value: ' e-01 ' }, 'um-n': { value: 'New User' },
    'um-u': { value: ' NewUser ' }, 'um-p': { value: '0123' },
    'um-email': { value: '' }, 'um-r': { value: 'STAFF_GUDANG' },
    'um-w': { value: 'ALL' }
  });
  c.state.users = [{ id: 'admin', name: 'Admin', role: 'SUPER_ADMIN' }];
  c.state.currentUserId = 'admin';
  let closed = false;
  c.closeCrudModal = function() { closed = true; };
  c.renderApp = function() {};
  c.showToast = function() {};
  c.saveState = function() { return false; };
  const event = { preventDefault() {} };
  c.saveUserModal(event, '');
  assert.equal(closed, false);
  assert.equal(c.state.users.length, 1);
  assert.equal(c.state.systemLogs.length, 0);

  c.saveState = function() { return true; };
  c.saveUserModal(event, '');
  assert.equal(closed, true);
  assert.equal(c.state.users[1].username, 'newuser');
  assert.equal(c.state.users[1].empCode, 'E-01');
  assert.equal(c.state.users[1].password, '0123');
});

test('Spreadsheet user credentials stay text and legacy numeric values remain usable', () => {
  const c = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'backend.gs'), 'utf8'), c);
  const cells = [];
  const textColumns = new Set();
  const sheet = {
    getLastRow() { return cells.length; },
    getLastColumn() { return cells[0] ? cells[0].length : 0; },
    clearContents() { cells.length = 0; },
    getRange(row, col, height, width) {
      return {
        getValues() { return Array.from({ length: height }, (_, r) => Array.from({ length: width }, (_, i) => (cells[row - 1 + r] || [])[col - 1 + i] ?? '')); },
        setNumberFormat(format) { assert.equal(format, '@'); textColumns.add(col - 1); },
        setValues(matrix) {
          matrix.forEach((values, r) => {
            if (!cells[row - 1 + r]) cells[row - 1 + r] = [];
            values.forEach((value, i) => {
              const column = col - 1 + i;
              cells[row - 1 + r][column] = row > 1 && !textColumns.has(column) && typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
            });
          });
        }
      };
    }
  };
  const ss = { getSheetByName() { return sheet; }, getSpreadsheetTimeZone() { return 'Asia/Jakarta'; } };
  c.overwriteSheetRows_(ss, 'Users', [{ id: 'U1', empCode: '0001', username: '0012', password: '[123]' }]);
  let users = c.readSheetAsObjects_(ss, 'Users');
  assert.equal(users[0].empCode, '0001');
  assert.equal(users[0].username, '0012');
  assert.equal(users[0].password, '[123]');
  cells[1][cells[0].indexOf('password')] = 1234;
  users = c.readSheetAsObjects_(ss, 'Users');
  assert.equal(users[0].password, '1234');
});

test('backend sessions validate current account status, password and role without returning credentials', () => {
  const cached = new Map(), properties = new Map();
  const c = vm.createContext({
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      computeDigest(algorithm, value) { return crypto.createHash(algorithm).update(value).digest(); },
      base64EncodeWebSafe(bytes) { return bytes.toString('base64url'); },
      getUuid() { return crypto.randomUUID(); }
    },
    CacheService: { getScriptCache() { return {
      put(key, value) { cached.set(key, value); },
      get(key) { return cached.get(key) || null; },
      remove(key) { cached.delete(key); }
    }; } },
    PropertiesService: { getScriptProperties() { return {
      getProperty(key) { return properties.get(key) || null; },
      setProperty(key, value) { properties.set(key, value); },
      deleteProperty(key) { properties.delete(key); }
    }; } }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'backend.gs'), 'utf8'), c);
  const user = { id: 'U1', username: 'admin', empCode: 'E1', password: '0123', status: 'ACTIVE', role: 'SUPER_ADMIN' };
  c.authUsers_ = () => [user];
  const session = c.loginUser_(' ADMIN ', '0123');
  assert.equal(session.ok, true);
  assert.equal(Object.hasOwn(session.user, 'password'), false);
  assert.equal(c.requireAuthenticatedUser_(session.token).role, 'SUPER_ADMIN');
  user.role = 'STAFF_GUDANG';
  assert.equal(c.requireAuthenticatedUser_(session.token).role, 'STAFF_GUDANG');
  user.status = 'INACTIVE';
  assert.throws(() => c.requireAuthenticatedUser_(session.token), /Sesi telah berakhir/);
  user.status = 'ACTIVE';
  user.password = 'changed';
  assert.throws(() => c.requireAuthenticatedUser_(session.token), /Sesi telah berakhir/);
  user.password = undefined;
  assert.throws(() => c.requireAuthenticatedUser_(session.token), /Sesi telah berakhir/);
  user.password = '0123';
  c.revokeAuthenticatedSession_(session.token);
  assert.throws(() => c.requireAuthenticatedUser_(session.token), /Sesi telah berakhir/);
  assert.throws(() => c.requireAuthenticatedUser_('forged'), /Sesi telah berakhir/);
  for (let i = 0; i < 5; i++) assert.throws(() => c.loginUser_('admin', 'wrong'), /kata sandi salah/);
  assert.throws(() => c.loginUser_('admin', '0123'), /Terlalu banyak/);
});

test('authenticated API protects account data and restricts pallet archive to current Super Admin', () => {
  function sheet(initial) {
    const rows = initial.map(row => row.slice());
    return {
      rows,
      getLastRow() { return rows.length; },
      getLastColumn() { return rows[0] ? rows[0].length : 0; },
      deleteRow(row) { rows.splice(row - 1, 1); },
      appendRow(row) { rows.push(Array.from(row)); },
      getRange(row, col, height = 1, width = 1) {
        return {
          getValue() { return (rows[row - 1] || [])[col - 1] || ''; },
          getValues() { return Array.from({ length: height }, (_, r) => Array.from({ length: width }, (_, i) => (rows[row - 1 + r] || [])[col - 1 + i] ?? '')); },
          getFormulas() { return Array.from({ length: height }, () => Array(width).fill('')); },
          setNumberFormat() { return this; },
          setValue(value) { rows[row - 1][col - 1] = value; return this; },
          setValues(matrix) {
            matrix.forEach((values, r) => {
              if (!rows[row - 1 + r]) rows[row - 1 + r] = [];
              values.forEach((value, i) => { rows[row - 1 + r][col - 1 + i] = value; });
            });
            return this;
          }
        };
      }
    };
  }
  const users = sheet([
    ['id', 'empCode', 'username', 'password', 'name', 'role', 'status', 'accessMenuIds'],
    ['admin', 'A1', 'admin', 'secret1', 'Admin', 'SUPER_ADMIN', 'ACTIVE', '[]'],
    ['staff', 'S1', 'staff', 'secret2', 'Staff', 'STAFF_GUDANG', 'ACTIVE', '[]']
  ]);
  const batch = { id: 'PLB-1', seriesId: 'PLB-1', start: 'PAL-001', count: 1, data: { sku: 'S1' }, request: {} };
  const labels = sheet([['batchJson'], [JSON.stringify(batch)]]);
  const cached = new Map(), properties = new Map();
  const spreadsheet = {
    getSheetByName(name) { return name === 'Users' ? users : name === 'PalletLabelBatches' ? labels : null; },
    getSpreadsheetTimeZone() { return 'Asia/Jakarta'; }
  };
  const c = vm.createContext({
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      computeDigest(algorithm, value) { return crypto.createHash(algorithm).update(value).digest(); },
      base64EncodeWebSafe(bytes) { return bytes.toString('base64url'); },
      getUuid() { return crypto.randomUUID(); }
    },
    CacheService: { getScriptCache() { return {
      put(key, value) { cached.set(key, value); }, get(key) { return cached.get(key) || null; }, remove(key) { cached.delete(key); }
    }; } },
    PropertiesService: { getScriptProperties() { return {
      getProperty(key) { return properties.get(key) || null; },
      setProperty(key, value) { properties.set(key, value); },
      deleteProperty(key) { properties.delete(key); }
    }; } },
    SpreadsheetApp: { openById() { return spreadsheet; }, flush() {} },
    LockService: { getScriptLock() { return { tryLock() { return true; }, releaseLock() {} }; } }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'backend.gs'), 'utf8'), c);
  c.getSpreadsheetId_ = () => 'test';
  c.ensureAllSheetsExist_ = () => {};
  assert.equal(c.apiCall('getAllState', {}).ok, false);
  assert.equal(c.apiCall('syncFullState', { users: [] }).ok, false);
  const staff = c.apiCall('login', { identifier: 'staff', password: 'secret2' });
  const secondStaff = c.apiCall('login', { identifier: 'staff', password: 'secret2' });
  const admin = c.apiCall('login', { identifier: 'admin', password: 'secret1' });
  assert.equal(staff.ok, true);
  assert.equal(admin.ok, true);
  const state = c.apiCall('getAllState', {}, staff.token);
  assert.equal(state.ok, true);
  assert.ok(state.data.users.every(user => !Object.hasOwn(user, 'password')));
  assert.match(c.apiCall('saveRacks', { racks: [] }, staff.token).error, /tidak tersedia/);
  assert.match(c.apiCall('saveRacks', { racks: [] }, admin.token).error, /tidak tersedia/);
  assert.equal(c.apiCall('syncFullState', { users: [{ id: 'staff', role: 'SUPER_ADMIN', password: 'new' }] }, staff.token).ok, true);
  assert.equal(c.apiCall('saveRacks', { racks: [] }, admin.token).ok, false);
  assert.equal(users.rows[2][users.rows[0].indexOf('role')], 'STAFF_GUDANG');
  assert.match(c.apiCall('syncFullState', { suppliers: [{ name: '=1+1' }] }, staff.token).error, /rumus Spreadsheet/);
  assert.match(c.apiCall('sendTeamMessage', { message: { text: '  =1+1' } }, staff.token).error, /rumus Spreadsheet/);
  c.backendAuthorizationComplete_ = () => false;
  assert.equal(c.apiCall('archivePalletLabelBatch', { id: 'PLB-1' }, staff.token).ok, false);
  assert.equal(c.apiCall('saveUser', { user: { id: 'staff', role: 'SUPER_ADMIN' } }, staff.token).ok, false);
  assert.equal(c.apiCall('archivePalletLabelBatch', { id: 'PLB-1' }, admin.token).ok, false);
  c.backendAuthorizationComplete_ = () => true;
  assert.equal(c.apiCall('archivePalletLabelBatch', { id: 'PLB-1' }, staff.token).ok, false);
  assert.equal(c.apiCall('archivePalletLabelBatch', { id: 'PLB-1' }, admin.token).ok, true);
  assert.equal(JSON.parse(labels.rows[1][0]).archivedBy, 'admin');
  users.rows[2][users.rows[0].indexOf('accessMenuIds')] = '';
  const updated = c.apiCall('updateOwnProfile', { name: 'Updated', role: 'SUPER_ADMIN' }, staff.token);
  assert.equal(updated.ok, true);
  assert.equal(updated.user.role, 'STAFF_GUDANG');
  assert.equal(users.rows[2][users.rows[0].indexOf('accessMenuIds')], '');
  assert.equal(Object.hasOwn(updated.user, 'password'), false);
  const changedPassword = c.apiCall('updateOwnProfile', { password: 'newpass' }, staff.token);
  assert.equal(changedPassword.ok, true);
  assert.equal(c.apiCall('getAllState', {}, staff.token).authRequired, true);
  assert.equal(c.apiCall('login', { identifier: 'staff', password: 'newpass' }).ok, true);
  users.rows[2][users.rows[0].indexOf('password')] = 'secret2';
  assert.equal(c.apiCall('getAllState', {}, secondStaff.token).authRequired, true);
  const draft = { name: 'New', username: 'new', empCode: 'N1', password: 'secret3',
    role: 'STAFF_GUDANG', status: 'ACTIVE', accessMenuIds: [] };
  const created = c.apiCall('saveUser', { user: draft }, admin.token);
  assert.equal(created.ok, true);
  assert.equal(Object.hasOwn(created.user, 'password'), false);
  assert.equal(c.apiCall('saveUser', { user: draft }, admin.token).ok, false);
  const newSession = c.apiCall('login', { identifier: 'new', password: 'secret3' });
  assert.equal(newSession.ok, true);
  const promoted = c.apiCall('saveUser', { user: { ...draft, id: created.user.id, password: '', role: 'SUPER_ADMIN' } }, admin.token);
  assert.equal(promoted.ok, true);
  assert.equal(c.apiCall('archivePalletLabelBatch', { id: 'PLB-1' }, newSession.token).ok, true);
  const demoted = c.apiCall('saveUser', { user: { ...draft, id: created.user.id, password: '' } }, admin.token);
  assert.equal(demoted.ok, true);
  assert.equal(c.apiCall('archivePalletLabelBatch', { id: 'PLB-1' }, newSession.token).ok, false);
  assert.equal(c.apiCall('deleteUser', { id: created.user.id }, admin.token).ok, true);
  assert.equal(c.apiCall('getAllState', {}, newSession.token).authRequired, true);
});
