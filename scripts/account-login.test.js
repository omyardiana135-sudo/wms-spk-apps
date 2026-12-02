const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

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

test('login refreshes stale accounts and reports backend failure', async () => {
  const { context: c, nodes, event } = frontend();
  c.isGasEnv = function() { return true; };
  c.state.users = [];
  nodes['login-username'].value = 'new-user';
  nodes['login-password'].value = 'secret';
  c.callBackendApi = function() {
    return Promise.resolve({ ok: true, data: { users: [
      { id: 'new', username: 'new-user', empCode: 'E-01', password: 'secret', status: 'ACTIVE', name: 'New', role: 'STAFF_GUDANG' }
    ] } });
  };
  await c.handleLogin(event);
  assert.equal(c.state.currentUserId, 'new');

  c.state.isAuthenticated = false;
  c.state.currentUserId = null;
  c.state.users = [];
  c.callBackendApi = function() { return Promise.resolve({ ok: false, error: 'Database unavailable' }); };
  await c.handleLogin(event);
  assert.equal(c.state.isAuthenticated, false);
  assert.match(nodes['login-error'].textContent, /belum dapat disinkronkan/);
});

test('a pending sync prevents stale data from being pulled during login', () => {
  const { context: c, nodes, event } = frontend();
  c.isGasEnv = function() { return true; };
  c.state.pendingCloudSync = true;
  c.callBackendApi = function() { throw new Error('unexpected pull'); };
  nodes['login-username'].value = 'new-user';
  nodes['login-password'].value = 'secret';
  c.handleLogin(event);
  assert.match(nodes['login-error'].textContent, /Sinkronisasi data belum selesai/);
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
