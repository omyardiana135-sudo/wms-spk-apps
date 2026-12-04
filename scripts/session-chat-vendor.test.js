const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const core = fs.readFileSync(path.join(__dirname, 'app-core.js'), 'utf8');
const workflows = fs.readFileSync(path.join(__dirname, 'app-workflows.js'), 'utf8');
const operations = fs.readFileSync(path.join(__dirname, 'app-operations.js'), 'utf8');
const backend = fs.readFileSync(path.join(__dirname, '..', 'backend.gs'), 'utf8');

function storage(initial = {}) {
  const values = { ...initial };
  return {
    getItem(key) { return Object.hasOwn(values, key) ? values[key] : null; },
    setItem(key, value) { values[key] = String(value); }
  };
}

function element(hidden = false) {
  const classes = new Set(hidden ? ['hidden'] : []);
  return { innerHTML: '', classList: {
    add(name) { classes.add(name); }, remove(name) { classes.delete(name); },
    contains(name) { return classes.has(name); }, toggle(name, on) { if (on) classes.add(name); else classes.delete(name); }
  } };
}

function app(local = storage(), session = storage()) {
  const nodes = {
    'login-screen': element(true), 'app-shell': element(), 'team-chat-panel': element(),
    'team-chat-body': element()
  };
  const c = vm.createContext({
    console, setTimeout, clearTimeout, localStorage: local, sessionStorage: session,
    window: { addEventListener() {} },
    document: { getElementById(id) { return nodes[id] || null; }, querySelectorAll() { return []; } }
  });
  vm.runInContext(core, c);
  return { c, nodes };
}

test('refresh keeps the current tab session, never the shared cached admin session', () => {
  const users = [
    { id: 'admin', status: 'ACTIVE', role: 'SUPER_ADMIN' },
    { id: 'staff', status: 'ACTIVE', role: 'STAFF_GUDANG' }
  ];
  const local = storage({
    pt_spk_nexus_wms_v60: JSON.stringify({ users, isAuthenticated: true, currentUserId: 'admin', activeMenu: 'dashboard' }),
    pt_spk_nexus_wms_sess_v60: JSON.stringify({ isAuthenticated: true, currentUserId: 'admin' }),
    pt_spk_nexus_wms_v60_private_backend_cleanup_v1: '1'
  });
  const loggedOut = storage({ pt_spk_nexus_wms_sess_v60: JSON.stringify({ isAuthenticated: false }) });
  assert.equal(app(local, loggedOut).c.state.isAuthenticated, false);
  assert.equal(app(local, storage()).c.state.isAuthenticated, false);
  const staffTab = storage({ pt_spk_nexus_wms_sess_v60: JSON.stringify({ isAuthenticated: true, currentUserId: 'staff', activeMenu: 'account' }) });
  const refreshed = app(local, staffTab).c;
  assert.equal(refreshed.state.currentUserId, 'staff');
  assert.equal(refreshed.state.activeMenu, 'account');
  refreshed.state.currentUserId = 'missing';
  assert.equal(refreshed.getUser(), null);
});

test('logout closes chat and remains logged out after refresh', () => {
  const local = storage();
  const session = storage();
  const { c, nodes } = app(local, session);
  c.state.users = [{ id: 'staff', name: 'Staff', role: 'STAFF_GUDANG', status: 'ACTIVE' }];
  c.state.currentUserId = 'staff';
  c.state.isAuthenticated = true;
  c.renderBrand = function() {};
  c.logoutUser();
  assert.equal(nodes['team-chat-panel'].classList.contains('hidden'), true);
  assert.equal(nodes['login-screen'].classList.contains('hidden'), false);
  assert.equal(app(local, session).c.state.isAuthenticated, false);
});

test('a removed account does not fall back to the first administrator', () => {
  const { c, nodes } = app();
  c.state.users = [{ id: 'admin', name: 'Admin', role: 'SUPER_ADMIN', status: 'ACTIVE' }];
  c.state.currentUserId = 'removed';
  c.state.isAuthenticated = true;
  c.renderBrand = function() {};
  c.renderApp();
  assert.equal(c.state.isAuthenticated, false);
  assert.equal(c.state.currentUserId, null);
  assert.equal(nodes['login-screen'].classList.contains('hidden'), false);
});

test('slow background spreadsheet pulls do not queue overlapping requests', async () => {
  const { c } = app();
  c.isGasEnv = () => true;
  c.state.isAuthenticated = true;
  c.state.currentUserId = 'a';
  c.state.pendingCloudSync = false;
  let resolvePull, calls = 0;
  c.callBackendApi = () => {
    calls++;
    return new Promise(resolve => { resolvePull = resolve; });
  };
  const first = c.pullFromSpreadsheetBackground(true);
  const second = c.pullFromSpreadsheetBackground(true);
  assert.equal(first, second);
  assert.equal(calls, 1);
  resolvePull({ ok: false, error: 'unavailable' });
  assert.equal(await first, false);
  const third = c.pullFromSpreadsheetBackground(true);
  assert.equal(calls, 2);
  resolvePull({ ok: false, error: 'unavailable' });
  await third;
});

test('scheduled background pulls pause on the pallet label screen or while saving', () => {
  const { c } = app();
  let init, scheduled, pulls = 0, labelPulls = 0;
  c.window.addEventListener = (name, handler) => { if (name === 'DOMContentLoaded') init = handler; };
  c.location = { hash: '' };
  c.navigator = {};
  c.document.body = {};
  c.MutationObserver = function() { this.observe = function() {}; };
  c.setInterval = (callback, delay) => { if (delay === 10000) scheduled = callback; };
  c.setTimeout = () => 1;
  c.palletLabelSaving = false;
  c.palletLabelTab = 'form';
  c.loadPalletLabelBatches = () => { labelPulls++; };
  vm.runInContext(workflows, c);
  for (const name of ['applyUiPreferences', 'renderApp', 'setupTeamChatSync', 'updateDigitalClock',
    'updateChatBadge', 'pullTeamMessages', 'enhanceSearchableSelects']) c[name] = () => {};
  c.pullFromSpreadsheetBackground = () => { pulls++; };
  init();
  c.state.isAuthenticated = true;
  c.state.activeMenu = 'pallet-label';
  scheduled();
  assert.equal(labelPulls, 0);
  c.palletLabelTab = 'history';
  scheduled();
  assert.equal(labelPulls, 1);
  c.palletLabelSaving = true;
  scheduled();
  assert.equal(labelPulls, 1);
  c.state.activeMenu = 'inventory';
  c.palletLabelSaving = true;
  scheduled();
  assert.equal(pulls, 0);
  c.palletLabelSaving = false;
  scheduled();
  assert.equal(pulls, 1);
});

test('pallet history tabs switch without recreating the form', () => {
  const { c, nodes } = app();
  vm.runInContext(operations, c);
  for (const name of ['form', 'history']) {
    nodes['pl-tab-' + name] = element();
    nodes['pl-tab-button-' + name] = { setAttribute(key, value) { this[key] = value; } };
  }
  nodes['pl-name'] = { value: 'Draft name' };
  let loads = 0;
  c.loadPalletLabelBatches = () => { loads++; };
  c.switchPalletLabelTab('history');
  assert.equal(nodes['pl-tab-form'].classList.contains('hidden'), true);
  assert.equal(nodes['pl-tab-history'].classList.contains('hidden'), false);
  assert.equal(nodes['pl-tab-button-history']['aria-selected'], 'true');
  c.switchPalletLabelTab('form');
  assert.equal(nodes['pl-name'].value, 'Draft name');
  assert.equal(loads, 1);
});

test('pallet history coalesces requests and forces a fresh read after saving', async () => {
  const { c, nodes } = app();
  vm.runInContext(operations, c);
  c.state.isAuthenticated = true;
  c.state.currentUserId = 'a';
  nodes['pallet-label-history'] = element();
  nodes['pallet-label-history-status'] = { textContent: '' };
  let calls = 0;
  const resolvers = [];
  c.callBackendApiWithBusyRetry = () => {
    calls++;
    return new Promise(resolve => resolvers.push(resolve));
  };
  const first = c.loadPalletLabelBatches();
  assert.equal(c.loadPalletLabelBatches(), first);
  const forced = c.loadPalletLabelBatches(true);
  assert.equal(calls, 1);
  resolvers.shift()({ ok: true, batches: [] });
  await first;
  await Promise.resolve();
  assert.equal(calls, 2);
  resolvers.shift()({ ok: true, batches: [{ id: 'new', start: 'P-1', count: 1, data: { name: 'Item', sku: 'S1' } }] });
  await forced;
  assert.match(nodes['pallet-label-history'].innerHTML, /Item/);
});

test('pallet history defers changed data while editing and preserves selected values', async () => {
  const { c, nodes } = app();
  vm.runInContext(operations, c);
  c.state.isAuthenticated = true;
  c.state.currentUserId = 'a';
  const input = { tagName: 'INPUT' };
  c.document.activeElement = input;
  nodes['pallet-label-history'] = { innerHTML: '', contains: node => node === input };
  nodes['pallet-label-history-status'] = { textContent: '' };
  const oldBatch = { id: 'a', start: 'P-1', count: 2, data: { name: 'Old', sku: 'S1' } };
  const newBatch = { id: 'b', start: 'P-5', count: 1, data: { name: 'New', sku: 'S2' } };
  c.palletLabelBatches = [oldBatch];
  c.palletLabelHistoryRendered = true;
  nodes['pl-history-select-0'] = { value: '1' };
  nodes['pl-history-copies-0'] = { value: '3' };
  nodes['pl-history-add-0'] = { value: '4' };
  c.callBackendApiWithBusyRetry = () => Promise.resolve({ ok: true, batches: [oldBatch, newBatch] });
  await c.loadPalletLabelBatches();
  assert.equal(c.palletLabelBatches.length, 1);
  assert.match(nodes['pallet-label-history-status'].textContent, /selesai mengisi/);
  c.document.activeElement = null;
  c.applyDeferredPalletLabels();
  assert.equal(c.palletLabelBatches.length, 2);
  assert.match(nodes['pallet-label-history'].innerHTML, /<option value="1" selected>P-2<\/option>/);
  assert.match(nodes['pallet-label-history'].innerHTML, /id="pl-history-copies-0"[^>]*value="3"/);
  assert.match(nodes['pallet-label-history'].innerHTML, /id="pl-history-add-0"[^>]*value="4"/);
  c.renderPalletLabelHistory({ a: { select: '', copies: '1', add: '1' } });
  assert.match(nodes['pallet-label-history'].innerHTML, /value="" disabled selected>Pilih nomor/);
});

test('automatic history refresh reports errors without clearing existing controls or repeating toasts', async () => {
  const { c, nodes } = app();
  vm.runInContext(operations, c);
  c.state.isAuthenticated = true;
  c.state.currentUserId = 'a';
  nodes['pallet-label-history'] = { innerHTML: 'existing controls' };
  nodes['pallet-label-history-status'] = { textContent: '' };
  let toasts = 0;
  c.showToast = () => { toasts++; };
  c.callBackendApiWithBusyRetry = () => Promise.reject(new Error('Koneksi terputus'));
  await c.loadPalletLabelBatches(false, true);
  assert.equal(nodes['pallet-label-history'].innerHTML, 'existing controls');
  assert.match(nodes['pallet-label-history-status'].textContent, /Koneksi terputus/);
  assert.equal(toasts, 0);
});

test('pallet history ignores a response for a previous logged-in user', async () => {
  const { c, nodes } = app();
  vm.runInContext(operations, c);
  c.state.isAuthenticated = true;
  c.state.currentUserId = 'a';
  nodes['pallet-label-history'] = { innerHTML: '' };
  let resolve;
  c.callBackendApiWithBusyRetry = () => new Promise(done => { resolve = done; });
  const request = c.loadPalletLabelBatches();
  c.state.currentUserId = 'b';
  resolve({ ok: true, batches: [{ id: 'a', start: 'P-1', count: 1, data: { name: 'Old', sku: 'S1' } }] });
  await request;
  assert.equal(nodes['pallet-label-history'].innerHTML, '');
});

test('pallet menu migration respects existing restricted access', () => {
  const { c } = app();
  const warehouseUser = { role: 'STAFF_GUDANG', menuAccessVersion: 3, accessMenuIds: ['inventory'] };
  const restrictedUser = { role: 'STAFF_GUDANG', menuAccessVersion: 3, accessMenuIds: ['account'] };
  c.migrateUserMenuAccess(warehouseUser);
  c.migrateUserMenuAccess(restrictedUser);
  assert.ok(warehouseUser.accessMenuIds.includes('pallet-label'));
  assert.deepEqual(Array.from(restrictedUser.accessMenuIds), ['account']);
});

test('Enter sends chat; Shift+Enter and IME composition do not', () => {
  const { c } = app();
  let sends = 0;
  c.sendTeamChat = function() { sends++; };
  let prevented = false;
  c.handleTeamChatKeydown({ key: 'Enter', shiftKey: false, isComposing: false, repeat: false, preventDefault() { prevented = true; } });
  c.handleTeamChatKeydown({ key: 'Enter', shiftKey: true });
  c.handleTeamChatKeydown({ key: 'Enter', isComposing: true });
  assert.equal(sends, 1);
  assert.equal(prevented, true);
});

test('chat messages appear immediately, report failure and retry with the same ID', async () => {
  const { c, nodes } = app();
  nodes['team-chat-text'] = { value: 'Hello team' };
  c.state.users = [{ id: 'a', name: 'A', username: 'a', role: 'STAFF_GUDANG', status: 'ACTIVE' }];
  c.state.currentUserId = 'a';
  c.state.isAuthenticated = true;
  c.teamChatBackendAvailable = true;
  c.openTeamChat = function() {};
  c.renderApp = function() {};
  c.showToast = function() {};
  c.saveState = function() { return true; };
  let firstId, finishFirst;
  c.callBackendApi = function(action, payload) {
    firstId = payload.message.id;
    return new Promise(resolve => { finishFirst = resolve; });
  };
  const event = { preventDefault() {} };
  const pending = c.sendTeamChat(event);
  assert.equal(nodes['team-chat-text'].value, '');
  assert.equal(c.teamChatPending.length, 1);
  assert.equal(c.teamChatPending[0].status, 'sending');
  assert.equal(c.state.teamMessages.length, 0);
  finishFirst({ ok: false, error: 'network error' });
  await pending;
  assert.equal(c.teamChatPending[0].status, 'failed');
  c.teamChatBackendAvailable = true;
  c.callBackendApi = function(action, payload) {
    assert.equal(payload.message.id, firstId);
    return Promise.resolve({ ok: true, message: payload.message });
  };
  await c.retryTeamChat(firstId);
  assert.equal(c.state.teamMessages.length, 1);
  assert.equal(c.teamChatPending.length, 0);
});

test('a chat send finishing after logout does not reopen the panel', async () => {
  const { c, nodes } = app();
  nodes['team-chat-text'] = { value: 'Hello' };
  c.state.users = [{ id: 'a', name: 'A', username: 'a', role: 'STAFF_GUDANG', status: 'ACTIVE' }];
  c.state.currentUserId = 'a';
  c.state.isAuthenticated = true;
  c.teamChatBackendAvailable = true;
  c.openTeamChat = function() {};
  c.renderBrand = function() {};
  c.saveState = function() { return true; };
  let resolve;
  c.callBackendApi = function(action, payload) {
    return new Promise(done => { resolve = () => done({ ok: true, message: payload.message }); });
  };
  const send = c.sendTeamChat({ preventDefault() {} });
  c.logoutUser();
  resolve();
  await send;
  assert.equal(nodes['team-chat-panel'].classList.contains('hidden'), true);
  assert.equal(c.state.teamMessages.length, 0);
});

test('multiple pending messages remain recoverable after a refresh', async () => {
  const session = storage();
  const { c, nodes } = app(storage(), session);
  nodes['team-chat-text'] = { value: 'One' };
  c.state.users = [{ id: 'a', name: 'A', username: 'a', role: 'STAFF_GUDANG', status: 'ACTIVE' }];
  c.state.currentUserId = 'a';
  c.state.isAuthenticated = true;
  c.openTeamChat = function() {};
  c.callBackendApi = function() { return new Promise(() => {}); };
  c.sendTeamChat({ preventDefault() {} });
  nodes['team-chat-text'].value = 'Two';
  c.sendTeamChat({ preventDefault() {} });
  assert.equal(c.teamChatPending.length, 2);
  const restored = app(storage(), session).c.teamChatPending;
  assert.deepEqual(Array.from(restored, item => item.message.text), ['One', 'Two']);
  assert.ok(restored.every(item => item.status === 'failed'));
});

test('a message found on the backend is not marked failed if its send response is lost', async () => {
  const { c, nodes } = app();
  nodes['team-chat-text'] = { value: 'Already saved' };
  c.state.users = [{ id: 'a', name: 'A', username: 'a', role: 'STAFF_GUDANG', status: 'ACTIVE' }];
  c.state.currentUserId = 'a';
  c.state.isAuthenticated = true;
  c.openTeamChat = function() {};
  c.renderApp = function() {};
  let fail;
  c.callBackendApi = () => new Promise((resolve, reject) => { fail = reject; });
  const sending = c.sendTeamChat({ preventDefault() {} });
  c.mergeTeamMessages([c.teamChatPending[0].message]);
  fail(new Error('Response lost'));
  await sending;
  assert.equal(c.teamChatPending.length, 0);
  assert.equal(c.state.teamMessages.length, 1);
});

test('print waits for asynchronous image preparation', async () => {
  const { c } = app();
  function container() {
    return {
      appendChild(node) { node.parentNode = this; },
      removeChild(node) { node.parentNode = null; }
    };
  }
  c.document.head = container();
  c.document.body = container();
  c.document.createElement = () => ({});
  c.window.removeEventListener = () => {};
  c.setTimeout = () => 1;
  c.clearTimeout = () => {};
  let printCalls = 0;
  let ready;
  c.window.print = () => { printCalls++; };
  c.openPrintModal('Test', '<img>', () => new Promise(resolve => { ready = resolve; }));
  assert.equal(printCalls, 0);
  ready();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(printCalls, 1);
});

function fakeChatBackend() {
  let held = false;
  const rows = [['id', 'senderId', 'senderName', 'text', 'time', 'readByJson']];
  const sheet = {
    getLastRow() { return rows.length; },
    appendRow(row) { rows.push(Array.from(row)); },
    getRange(row, col, height, width) {
      return {
        getValues() { return rows.slice(row - 1, row - 1 + height).map(r => r.slice(col - 1, col - 1 + width)); },
        setValues(values) { values.forEach((value, i) => { rows[row - 1 + i][col - 1] = value[0]; }); }
      };
    }
  };
  const c = vm.createContext({
    LockService: { getScriptLock() { return {
      tryLock() { if (held) return false; held = true; return true; },
      waitLock() { if (held) throw new Error('nested lock'); held = true; },
      releaseLock() { held = false; }
    }; } },
    SpreadsheetApp: { openById() { return { getSheetByName() { return sheet; } }; }, flush() {} }
  });
  vm.runInContext(backend, c);
  c.getSpreadsheetId_ = function() { return 'test'; };
  c.ensureAllSheetsExist_ = function() {};
  c.requireAuthenticatedUser_ = token => ({ id: token || 'a', name: token === 'b' ? 'B' : 'A', role: 'STAFF_GUDANG' });
  return { c, rows, holdLock() { held = true; }, releaseLock() { held = false; } };
}

test('shared chat writes use one lock and persist messages and read status', () => {
  const { c, rows } = fakeChatBackend();
  const message = { id: 'm1', senderId: 'a', senderName: 'A', text: 'Hello', time: '2026-12-02', readBy: ['a'] };
  assert.equal(c.executeAction_('sendTeamMessage', { message }).ok, true);
  assert.equal(c.executeAction_('sendTeamMessage', { message }).ok, true);
  assert.equal(rows.length, 2);
  assert.equal(c.executeAction_('markTeamMessagesRead', { userId: 'b', messageIds: ['m1'] }, 'b').ok, true);
  assert.deepEqual(Array.from(c.executeAction_('getTeamMessages', { limit: 10 }).messages[0].readBy), ['a', 'b']);
});

test('chat reads remain available while unrelated database operations hold the lock', () => {
  const server = fakeChatBackend();
  server.rows.push(['m1', 'a', 'A', 'Hello', '2026-12-02', '["a"]']);
  server.holdLock();
  assert.equal(server.c.executeAction_('getTeamMessages', { limit: 10 }).messages[0].text, 'Hello');
  assert.equal(server.c.executeAction_('sendTeamMessage', { message: {} }).error, 'Database sedang digunakan. Silakan coba lagi.');
  assert.equal(server.c.executeAction_('sendTeamMessage', { message: {} }).ok, false);
  server.releaseLock();
});

test('chat mutations retry a busy database without changing the message ID', async () => {
  const { c } = app();
  c.state.currentUserId = 'a';
  c.state.isAuthenticated = true;
  c.setTimeout = function(callback) { callback(); };
  const ids = [];
  c.callBackendApi = function(action, payload) {
    ids.push(payload.message.id);
    return Promise.resolve(ids.length === 1 ? { ok: false, error: 'Database sedang digunakan. Silakan coba lagi.' } : { ok: true });
  };
  assert.equal((await c.callTeamChatMutation('sendTeamMessage', { message: { id: 'm1' } })).ok, true);
  assert.deepEqual(ids, ['m1', 'm1']);
});

test('opening chat marks only unread messages after backend confirmation', async () => {
  const { c, nodes } = app();
  nodes['team-chat-title'] = element();
  c.state.users = [{ id: 'b', name: 'B', username: 'b', role: 'STAFF_GUDANG', status: 'ACTIVE' }];
  c.state.currentUserId = 'b';
  c.state.isAuthenticated = true;
  c.state.teamMessages = [{ id: 'm1', senderId: 'a', senderName: 'A', text: 'Hello', time: '2026-12-03', readBy: ['a'] }];
  c.teamChatBackendAvailable = true;
  c.saveState = function() { return true; };
  let resolve;
  let calls = 0;
  c.callBackendApi = function() { calls++; return new Promise(done => { resolve = done; }); };
  c.openTeamChat();
  c.openTeamChat();
  assert.equal(calls, 1);
  assert.equal(c.getChatUnreadCount(), 1);
  resolve({ ok: true, messages: [{ id: 'm1', readBy: ['a', 'b'] }] });
  await new Promise(done => setImmediate(done));
  assert.equal(c.getChatUnreadCount(), 0);
  assert.equal(calls, 1);
});

test('two accounts exchange a message through shared chat storage', async () => {
  const server = fakeChatBackend().c;
  const users = [
    { id: 'a', name: 'A', username: 'a', role: 'STAFF_GUDANG', status: 'ACTIVE' },
    { id: 'b', name: 'B', username: 'b', role: 'STAFF_GUDANG', status: 'ACTIVE' }
  ];
  const first = app();
  const second = app();
  for (const [fixture, id] of [[first, 'a'], [second, 'b']]) {
    fixture.c.state.users = users;
    fixture.c.state.currentUserId = id;
    fixture.c.state.isAuthenticated = true;
    fixture.c.isGasEnv = function() { return true; };
    fixture.c.teamChatBackendAvailable = true;
    fixture.c.openTeamChat = function() {};
    fixture.c.renderApp = function() {};
    fixture.c.showToast = function() {};
    fixture.c.saveState = function() { return true; };
    fixture.c.callBackendApi = function(action, payload) { return Promise.resolve(server.executeAction_(action, payload, id)); };
  }
  first.nodes['team-chat-text'] = { value: 'Shared message' };
  await first.c.sendTeamChat({ preventDefault() {} });
  await second.c.pullTeamMessages();
  assert.equal(second.c.state.teamMessages.length, 1);
  assert.equal(second.c.state.teamMessages[0].text, 'Shared message');
  assert.equal(second.c.state.teamMessages[0].senderId, 'a');
});

test('vendor presets match scores and spreadsheet preview validates all rows before saving', () => {
  const { c } = app();
  vm.runInContext(workflows, c);
  c.state.users = [{ id: 'u1', name: 'Evaluator', role: 'SUPER_ADMIN', status: 'ACTIVE' }];
  c.state.currentUserId = 'u1';
  c.state.isAuthenticated = true;
  c.state.suppliers = [{ id: 's1', code: 'VEN-1', name: 'Vendor 1' }];
  for (const criterion of c.getVendorEvaluationCriteria('BARANG')) {
    for (const score of [100, 80, 60, 40, 20]) {
      const rating = c.calculateVendorIndicatorRating(criterion, c.getVendorPresetValues(criterion.metric, score));
      assert.equal(rating.score, score, criterion.metric + ' preset ' + score);
    }
  }
  const goods = {
    kode_vendor: 'VEN-1', kategori: 'BARANG', jenis: 'Bahan baku', tanggal: '2026-12-02',
    qty_po: 100, qty_diterima: 98, keterlambatan_hari: 0, total_diterima: 98, jumlah_reject: 0,
    harga_sebelumnya: 10000, harga_sekarang: 10000, respons_hari: 1, penyelesaian_hari: 3,
    status_garansi: 'COMPLIANT', klaim_hari: 3, dokumen_lengkap: 1, dokumen_wajib: 1
  };
  const service = {
    kode_vendor: 'VEN-1', kategori: 'JASA', jenis: 'Transportasi', tanggal: '2026-12-02',
    nilai_jasa_spek: 100, nilai_jasa_waktu: 80, nilai_jasa_hasil: 60,
    nilai_jasa_harga: 40, nilai_jasa_tindak_lanjut: 20
  };
  const preview = c.prepareVendorImport([goods, service]);
  assert.equal(preview[0].record.weightedScore, 97);
  assert.equal(preview[1].record.weightedScore, 61);
  assert.equal(c.state.vendorEvaluations.length, 0);
  const excelDate = c.prepareVendorImport([{ ...goods, tanggal: new Date(2026, 11, 2) }]);
  assert.equal(excelDate[0].record.date, '2026-12-02');
  const invalid = c.prepareVendorImport([goods, { ...service, tanggal: '2026-02-31' }]);
  assert.equal(invalid[1].record, null);
  assert.equal(c.prepareVendorImport([{ ...goods, qty_po: '' }])[0].record, null);
  assert.equal(c.prepareVendorImport([{ ...goods, jumlah_reject: 200 }])[0].record, null);
  c.pendingVendorImport = invalid;
  c.showToast = function() {};
  c.saveVendorEvaluationImport();
  assert.equal(c.state.vendorEvaluations.length, 0);
  c.pendingVendorImport = preview;
  c.state.suppliers[0].archivedAt = '2026-12-02';
  c.saveVendorEvaluationImport();
  assert.equal(c.state.vendorEvaluations.length, 0);
  c.state.suppliers[0].archivedAt = '';
  c.saveState = function() { return true; };
  c.renderActiveModule = function() {};
  c.saveVendorEvaluationImport();
  assert.equal(c.state.vendorEvaluations.length, 2);
});

test('vendor template has an instruction sheet and blank category defaults to goods', () => {
  const { c } = app();
  vm.runInContext(workflows, c);
  c.state.users = [{ id: 'u1', name: 'Evaluator', role: 'SUPER_ADMIN', status: 'ACTIVE' }];
  c.state.currentUserId = 'u1';
  c.state.suppliers = [{ id: 's1', code: 'SUP-1', name: 'Supplier' }];
  const sheets = [];
  c.XLSX = {
    utils: {
      book_new() { return {}; },
      json_to_sheet(rows) { return { rows }; },
      aoa_to_sheet(rows) { return { rows }; },
      book_append_sheet(book, sheet, name) { sheets.push({ name, sheet }); }
    },
    writeFile() {}
  };
  c.downloadVendorImportTemplate();
  assert.deepEqual(sheets.map(s => s.name), ['PenilaianVendor', 'Panduan']);
  assert.equal(sheets[0].sheet.rows[0].kategori, 'BARANG');
  assert.ok(sheets[1].sheet.rows.some(row => row[0] === 'jumlah_reject'));
  const row = { kode_vendor: 'SUP-1', kategori: '', jenis: 'Bahan baku', tanggal: '2026-12-03', qty_po: 100, qty_diterima: 100,
    keterlambatan_hari: 0, total_diterima: 100, jumlah_reject: 0, harga_sebelumnya: 100, harga_sekarang: 100,
    respons_hari: 0, penyelesaian_hari: 0, status_garansi: 'COMPLIANT', klaim_hari: 0, dokumen_lengkap: 1, dokumen_wajib: 1 };
  assert.equal(c.prepareVendorImport([row])[0].record.category, 'BARANG');
});

test('pallet labels save independently from fast printing and include category, GR and supplier', async () => {
  const { c, nodes } = app();
  vm.runInContext(operations, c);
  const fields = { category: 'RM', sku: 'SKU-01', name: 'Tepung', qty: '24', uom: 'BOX', status: 'AVAILABLE',
    warehouse: 'wh1', checker: 'Petugas', exp: '2027-01-01', arrival: '2026-12-03',
    notes: '', 'last-check': '', gr: 'GR-009', supplier: 'Supplier A', rack: 'RACK-09', number: 'PAL-009', count: '3' };
  for (const [key, value] of Object.entries(fields)) nodes['pl-' + key] = { value };
  c.state.warehouseCategories = [{ id: 'wh1', code: 'W1', name: 'Gudang A' }];
  const encoded = [];
  c.document.createElement = () => ({ querySelector: () => ({ toDataURL: () => 'data:image/png;base64,QR' }) });
  c.QRCode = function(node, options) { encoded.push(JSON.parse(options.text)); };
  c.QRCode.CorrectLevel = { M: 0 };
  c.getComp = () => ({ logoDataUrl: 'data:image/png;base64,LOGO' });
  c.getUser = () => ({ name: 'Petugas' });
  c.state.currentUserId = 'a';
  c.state.isAuthenticated = true;
  const saved = [];
  c.callBackendApi = (action, payload) => {
    if (action === 'getPalletLabelBatches') return Promise.resolve({ ok: true, batches: saved });
    const batch = { id: payload.id, seriesId: payload.id, start: payload.start, count: payload.count, data: payload.data };
    saved.push(batch);
    return Promise.resolve({ ok: true, batch });
  };
  const form = {};
  c.renderPalletLabel(form);
  assert.match(form.innerHTML, /pl-rack/);
  assert.match(form.innerHTML, /PACKAGING_MATERIAL/);
  assert.match(form.innerHTML, /value="RM" selected/);
  assert.match(form.innerHTML, /pl-preview/);
  assert.match(form.innerHTML, /GR \/ Kode Incoming/);
  assert.match(form.innerHTML, /Supplier \(opsional\)/);
  let printed;
  c.openPrintModal = (title, html, before, css) => { printed = { title, html, css }; };
  c.showToast = () => {};
  await c.savePalletLabelForm(false);
  assert.equal(saved.length, 1);
  assert.equal(printed, undefined);
  await c.printPalletLabels();
  assert.equal(saved.length, 1);
  assert.deepEqual(encoded.map(item => item.no_pallet), ['PAL-009', 'PAL-010', 'PAL-011']);
  for (const item of encoded) {
    assert.equal(item.nama_sku, 'Tepung');
    assert.equal(item.kode_sku, 'SKU-01');
    assert.equal(item.qty, 24);
    assert.equal(item.status, 'AVAILABLE');
    assert.equal(item.gudang, 'wh1');
    assert.equal(item.tanggal_kedatangan, '2026-12-03');
    assert.equal(item.exp, '2027-01-01');
    assert.equal(item.checker, 'Petugas');
    assert.equal(item.keterangan, '');
    assert.equal(item.kategori, 'RM');
    assert.equal(item.kode_incoming, 'GR-009');
    assert.equal(item.supplier, 'Supplier A');
    assert.equal(item.kode_rak, 'RACK-09');
  }
  for (const number of ['PAL-009', 'PAL-010', 'PAL-011']) assert.ok(printed.html.includes(number));
  assert.match(printed.html, /class="pl-heading"/);
  assert.match(printed.html, /LABEL PALLET BAHAN BAKU/);
  assert.match(printed.html, /KODE RAK/);
  assert.match(printed.css, /pl-heading[^']*text-align:center/);
  assert.match(printed.css, /pl-logo\{width:24mm;height:24mm/);
  assert.match(printed.css, /wms-print-root\{width:210mm!important;margin:0!important;padding:0!important\}/);
  assert.match(printed.css, /pl-heading\{flex-direction:row/);
  assert.match(printed.css, /height:296mm/);
  assert.match(printed.css, /pl-qr\{width:35mm;height:35mm/);
  assert.equal((printed.html.match(/class="pl-label"/g) || []).length, 3);
  assert.equal((printed.html.match(/class="pl-qr"/g) || []).length, 3);
  assert.doesNotMatch(printed.html, /<svg|LOKASI GUDANG \/ RAK/);
  assert.ok(printed.css.includes('size:A4'));
  c.printSavedPalletLabels({ category: 'PACKAGING_MATERIAL', sku: 'PM-01', name: 'Packaging',
    qty: 1, uom: 'BOX', status: 'AVAILABLE', warehouseId: 'wh1', warehouseName: 'Gudang A',
    checker: 'Petugas', expiry: '2027-01-01', arrival: '2026-12-03', notes: '' }, ['PAL-020']);
  assert.match(printed.html, /LABEL PALLET PACKAGING MATERIAL/);
  nodes['pl-name'].value = 'N'.repeat(100);
  saved[0].data.name = nodes['pl-name'].value;
  c.printSavedPalletLabels(saved[0].data, ['PAL-009']);
  assert.ok(printed.html.includes('class="pl-label pl-compact"'));
  nodes['pl-number'].value = 'PAL';
  printed = null;
  await c.printPalletLabels();
  assert.equal(printed, null);
  nodes['pl-number'].value = 'PAL-009';
  nodes['pl-warehouse'].value = 'missing';
  await c.printPalletLabels();
  assert.equal(printed, null);
});

test('pallet label SKU suggestions switch between RM default, packaging and FG', () => {
  const { c, nodes } = app();
  vm.runInContext(operations, c);
  c.state.skuMaster = [
    { sku: 'RM-01', name: 'Raw', materialCategory: 'RAW_MATERIAL' },
    { sku: 'PM-01', name: 'Packaging', materialCategory: 'PACKAGING_MATERIAL' },
    { sku: 'FG-01', name: 'Finished', materialCategory: 'FINISHED_GOODS' }
  ];
  nodes['pl-category'] = { value: 'RM' };
  nodes['pl-sku'] = { value: '' };
  nodes['pl-name'] = { value: '' };
  nodes['pl-sku-options'] = { innerHTML: '' };
  nodes['pl-preview'] = { innerHTML: '' };
  c.changePalletLabelCategory();
  assert.match(nodes['pl-sku-options'].innerHTML, /RM-01/);
  assert.doesNotMatch(nodes['pl-sku-options'].innerHTML, /PM-01|FG-01/);
  nodes['pl-category'].value = 'PACKAGING_MATERIAL';
  c.changePalletLabelCategory();
  assert.match(nodes['pl-sku-options'].innerHTML, /PM-01/);
  assert.doesNotMatch(nodes['pl-sku-options'].innerHTML, /RM-01|FG-01/);
  nodes['pl-category'].value = 'FG';
  c.changePalletLabelCategory();
  assert.match(nodes['pl-sku-options'].innerHTML, /FG-01/);
  assert.doesNotMatch(nodes['pl-sku-options'].innerHTML, /RM-01|PM-01/);
});

function fakePalletBackend() {
  const rows = [['batchJson']];
  let held = false;
  const lockWaits = [];
  const sheet = {
    getLastRow() { return rows.length; },
    getRange(row, col, height = 1, width = 1) {
      return {
        getValue() { return rows[row - 1][col - 1]; },
        getValues() { return rows.slice(row - 1, row - 1 + height).map(r => r.slice(col - 1, col - 1 + width)); },
        setValue(value) { rows[row - 1][col - 1] = value; }
      };
    },
    appendRow(row) { rows.push(Array.from(row)); },
    deleteRow(row) { rows.splice(row - 1, 1); }
  };
  const c = vm.createContext({
    LockService: { getScriptLock() { return {
      tryLock(wait) { lockWaits.push(wait); if (held) return false; held = true; return true; },
      releaseLock() { held = false; }
    }; } },
    SpreadsheetApp: { openById() { return { getSheetByName() { return sheet; } }; }, flush() {} }
  });
  vm.runInContext(backend, c);
  c.getSpreadsheetId_ = () => 'test';
  c.requireAuthenticatedUser_ = token => token === 'staff'
    ? { id: 'staff', role: 'STAFF_GUDANG' }
    : { id: 'admin', role: 'SUPER_ADMIN' };
  return { c, rows, lockWaits, holdLock() { held = true; }, releaseLock() { held = false; } };
}

test('pallet archive retains history and reserves numbers without touching other batches', () => {
  const { c, rows } = fakePalletBackend();
  const data = { sku: 'S1', name: 'Tepung', qty: 24, uom: 'BOX', status: 'AVAILABLE',
    warehouseId: 'WH-ALL', warehouseName: 'Gudang Umum', checker: 'Petugas',
    expiry: '2027-01-01', arrival: '2026-12-03', lastCheck: '', notes: '' };
  const first = { id: 'PLB-1', start: 'PAL-009', count: 2, data };
  assert.equal(c.executeAction_('savePalletLabelBatch', first).ok, true);
  const other = { ...first, id: 'PLB-2', start: 'PAL-020' };
  assert.equal(c.executeAction_('savePalletLabelBatch', other).ok, true);
  assert.throws(() => c.archivePalletLabelBatch_('PLB-1', { id: 'staff', role: 'STAFF_GUDANG' }), /Super Admin/);
  assert.throws(() => c.archivePalletLabelBatch_('PLB-missing', { id: 'admin', role: 'SUPER_ADMIN' }), /tidak ditemukan/);
  const archived = c.archivePalletLabelBatch_('PLB-1', { id: 'admin', role: 'SUPER_ADMIN' }).batch;
  assert.equal(archived.archivedBy, 'admin');
  assert.ok(archived.archivedAt);
  const firstRow = rows[1][0];
  assert.equal(c.archivePalletLabelBatch_('PLB-1', { id: 'admin', role: 'SUPER_ADMIN' }).batch.archivedAt, archived.archivedAt);
  assert.equal(rows[1][0], firstRow);
  assert.equal(JSON.parse(rows[2][0]).archivedAt, undefined);
  assert.equal(c.executeAction_('savePalletLabelBatch', first).ok, true);
  assert.match(c.executeAction_('savePalletLabelBatch', { ...first, id: 'PLB-3' }).error, /sudah tersimpan/);
  assert.equal(c.executeAction_('archivePalletLabelBatch', { id: 'PLB-2' }, 'staff').ok, false);
  assert.equal(c.executeAction_('archivePalletLabelBatch', { id: 'PLB-2' }, 'admin').ok, true);
});

test('pallet label history can be deleted permanently by super admin only', () => {
  const { c, rows } = fakePalletBackend();
  rows.push([JSON.stringify({ id: 'A', seriesId: 'A', start: 'PAL-001', count: 1, data: {}, request: {} })]);
  rows.push([JSON.stringify({ id: 'B', seriesId: 'A', start: 'PAL-002', count: 1, data: {}, request: {} })]);
  rows.push([JSON.stringify({ id: 'C', seriesId: 'C', start: 'PAL-001', count: 1, data: {}, request: {} })]);
  assert.throws(() => c.deletePalletLabelBatch_('A', { id: 'staff', role: 'STAFF_GUDANG' }), /Super Admin/);
  assert.throws(() => c.deletePalletLabelBatch_('X', { id: 'admin', role: 'SUPER_ADMIN' }), /tidak ditemukan/);
  assert.equal(c.deletePalletLabelBatch_('A', { id: 'admin', role: 'SUPER_ADMIN' }).ok, true);
  assert.equal(rows.length, 3);
  assert.equal(JSON.parse(rows[1][0]).id, 'B');
  assert.equal(JSON.parse(rows[1][0]).seriesId, 'B');
  assert.equal(JSON.parse(rows[2][0]).seriesId, 'C');
});

test('label history remains readable during an unrelated database lock but writes stay locked', () => {
  const server = fakePalletBackend();
  const batch = { id: 'PLB-1', seriesId: 'PLB-1', start: 'PAL-001', count: 1, data: {}, request: {} };
  server.rows.push([JSON.stringify(batch)]);
  server.holdLock();
  const result = server.c.executeAction_('getPalletLabelBatches', {});
  assert.equal(result.ok, true);
  assert.equal(result.batches[0].start, 'PAL-001');
  assert.equal(server.lockWaits.length, 0);
  const save = server.c.executeAction_('savePalletLabelBatch', {});
  assert.equal(save.ok, false);
  assert.match(save.error, /Database sedang digunakan/);
  const archive = server.c.executeAction_('archivePalletLabelBatch', { id: 'PLB-1' }, 'admin');
  assert.equal(archive.ok, false);
  assert.match(archive.error, /Database sedang digunakan/);
  assert.equal(JSON.parse(server.rows[1][0]).archivedAt, undefined);
  assert.deepEqual(server.lockWaits, [5000, 5000]);
  server.rows[0][0] = 'wrong-header';
  assert.match(server.c.executeAction_('getPalletLabelBatches', {}).error, /Struktur sheet/);
  server.releaseLock();
});

test('label batches permit the same pallet number for different SKUs but reject the same combination', () => {
  const { c, rows } = fakePalletBackend();
  const data = { sku: 'S1', name: 'Tepung', qty: 24, uom: 'BOX', status: 'AVAILABLE',
    warehouseId: 'WH-ALL', warehouseName: 'Gudang Umum', checker: 'Petugas',
    expiry: '2027-01-01', arrival: '2026-12-03', lastCheck: '', notes: '' };
  const first = { id: 'PLB-1', start: 'PAL-009', count: 3, data };
  assert.equal(c.executeAction_('savePalletLabelBatch', first).ok, true);
  assert.equal(c.executeAction_('savePalletLabelBatch', first).ok, true);
  const duplicate = c.executeAction_('savePalletLabelBatch', { ...first, id: 'PLB-2', start: 'pal-010' });
  assert.equal(duplicate.ok, false);
  assert.match(duplicate.error, /sudah tersimpan/);
  const differentSku = c.executeAction_('savePalletLabelBatch', { ...first, id: 'PLB-OTHER', data: { ...data, sku: 'S2' } });
  assert.equal(differentSku.ok, true);
  const caseVariant = c.executeAction_('savePalletLabelBatch', { ...first, id: 'PLB-CASE', data: { ...data, sku: ' s1 ' } });
  assert.equal(caseVariant.ok, false);
  const next = { id: 'PLB-3', seriesId: 'PLB-1', count: 2 };
  assert.equal(c.executeAction_('savePalletLabelBatch', next).batch.start, 'PAL-012');
  assert.equal(c.executeAction_('savePalletLabelBatch', next).batch.start, 'PAL-012');
  const otherExtension = { id: 'PLB-OTHER-EXT', seriesId: 'PLB-OTHER', count: 2 };
  assert.equal(c.executeAction_('savePalletLabelBatch', otherExtension).batch.start, 'PAL-012');
  assert.equal(c.executeAction_('savePalletLabelBatch', { ...next, count: 3 }).ok, false);
  assert.equal(c.executeAction_('savePalletLabelBatch', { ...first, id: 'PLB-4', start: 'PAL-020', data: { ...data, qty: -1 } }).ok, false);
  assert.equal(c.executeAction_('savePalletLabelBatch', { id: 'PLB-5', seriesId: 'PLB-missing', count: 1 }).ok, false);
  assert.equal(rows.length, 5);
  assert.deepEqual(Array.from(c.executeAction_('getPalletLabelBatches', {}).batches, x => x.start), ['PAL-009', 'PAL-009', 'PAL-012', 'PAL-012']);
  assert.equal(c.executeAction_('savePalletLabelBatch', { ...first, id: 'PLB-6', start: 'PAL-014', count: 1 }).ok, true);
  const overlappingExtension = c.executeAction_('savePalletLabelBatch', { id: 'PLB-7', seriesId: 'PLB-1', count: 1 });
  assert.equal(overlappingExtension.ok, false);
  assert.match(overlappingExtension.error, /sudah tersimpan/);
  assert.equal(rows.length, 6);
});

test('pallet label backend persists categories, incoming GR, optional supplier and rack fields', () => {
  const { c } = fakePalletBackend();
  const data = { sku: 'FG-1', name: 'Finished goods', qty: 12, uom: 'BOX', status: 'AVAILABLE',
    warehouseId: 'WH-ALL', warehouseName: 'Gudang Umum', checker: 'Petugas',
    expiry: '2027-01-01', arrival: '2026-12-03', lastCheck: '', notes: '',
    category: 'FG', grCode: 'GR-2026-01', supplierName: 'Supplier Opsional', rackCode: 'RACK-FG-01' };
  const saved = c.executeAction_('savePalletLabelBatch', { id: 'PLB-FG', start: 'FG-001', count: 1, data });
  assert.equal(saved.ok, true);
  assert.equal(saved.batch.data.category, 'FG');
  assert.equal(saved.batch.data.grCode, 'GR-2026-01');
  assert.equal(saved.batch.data.supplierName, 'Supplier Opsional');
  assert.equal(saved.batch.data.rackCode, 'RACK-FG-01');
  const packaging = c.executeAction_('savePalletLabelBatch', {
    id: 'PLB-PM', start: 'PM-001', count: 1, data: { ...data, sku: 'PM-1', category: 'PACKAGING_MATERIAL' }
  });
  assert.equal(packaging.ok, true);
  assert.equal(packaging.batch.data.category, 'PACKAGING_MATERIAL');
  const legacyCategory = c.executeAction_('savePalletLabelBatch', {
    id: 'PLB-RM-DEFAULT', start: 'RM-001', count: 1, data: { ...data, sku: 'RM-1', category: '', grCode: '', supplierName: '' }
  });
  assert.equal(legacyCategory.ok, true);
  assert.equal(legacyCategory.batch.data.category, 'RM');
  assert.equal(legacyCategory.batch.data.grCode, '');
  assert.equal(legacyCategory.batch.data.supplierName, '');
  const invalid = c.executeAction_('savePalletLabelBatch', {
    id: 'PLB-BAD-CATEGORY', start: 'FG-002', count: 1, data: { ...data, category: 'PM' }
  });
  assert.equal(invalid.ok, false);
  assert.match(invalid.error, /tidak valid/);
});

test('lost save response retries the same request without reserving more numbers', async () => {
  const { c, nodes } = app();
  const server = fakePalletBackend();
  vm.runInContext(operations, c);
  c.state.currentUserId = 'a';
  c.state.isAuthenticated = true;
  c.showToast = () => {};
  const data = { sku: 'S1', name: 'Tepung', qty: 24, uom: 'BOX', status: 'AVAILABLE',
    warehouseId: 'WH-ALL', warehouseName: 'Gudang Umum', checker: 'Petugas',
    expiry: '2027-01-01', arrival: '2026-12-03', lastCheck: '', notes: '' };
  const request = { start: 'PAL-001', count: 2, data };
  const ids = [];
  let first = true;
  c.callBackendApi = (action, payload) => {
    if (action === 'getPalletLabelBatches') return Promise.resolve(server.c.executeAction_(action, payload));
    ids.push(payload.id);
    const result = server.c.executeAction_(action, payload);
    if (first) { first = false; return Promise.reject(new Error('response lost')); }
    return Promise.resolve(result);
  };
  let confirmations = 0;
  await c.savePalletLabelRequest(request, () => { confirmations++; });
  assert.equal(confirmations, 0);
  await c.savePalletLabelRequest(request, () => { confirmations++; });
  assert.equal(confirmations, 1);
  assert.equal(ids[0], ids[1]);
  assert.equal(server.rows.length, 2);
});

test('busy label save retries with the same ID and waits for confirmation', async () => {
  const { c, nodes } = app();
  vm.runInContext(operations, c);
  c.state.currentUserId = 'a';
  c.state.isAuthenticated = true;
  nodes['pallet-label-save-status'] = { textContent: '' };
  c.showToast = () => {};
  c.setTimeout = callback => callback();
  const ids = [], status = [];
  c.callBackendApi = (action, payload) => {
    if (action === 'getPalletLabelBatches') return Promise.resolve({ ok: true, batches: [] });
    ids.push(payload.id);
    status.push(nodes['pallet-label-save-status'].textContent);
    if (ids.length < 3) return Promise.resolve({ ok: false, error: 'Database sedang digunakan. Silakan coba lagi.' });
    return Promise.resolve({ ok: true, batch: { start: 'PAL-001', count: 1, data: {} } });
  };
  let saved = 0;
  await c.savePalletLabelRequest({ start: 'PAL-001', count: 1, data: {} }, () => { saved++; });
  assert.equal(saved, 1);
  assert.equal(ids.length, 3);
  assert.ok(ids.every(id => id === ids[0]));
  assert.match(status[1], /mencoba lagi/);
  assert.equal(nodes['pallet-label-save-status'].textContent, 'Label tersimpan.');
});

test('busy label save reports exhaustion without claiming success', async () => {
  const { c, nodes } = app();
  vm.runInContext(operations, c);
  c.state.currentUserId = 'a';
  c.state.isAuthenticated = true;
  nodes['pallet-label-save-status'] = { textContent: '' };
  c.setTimeout = callback => callback();
  let calls = 0, saved = 0, toast = '';
  c.showToast = (title, message) => { toast = title + ' ' + message; };
  c.callBackendApi = () => { calls++; return Promise.resolve({ ok: false, error: 'Database sedang digunakan. Silakan coba lagi.' }); };
  await c.savePalletLabelRequest({ start: 'PAL-001', count: 1, data: {} }, () => { saved++; });
  assert.equal(calls, 6);
  assert.equal(saved, 0);
  assert.match(toast, /Database sedang digunakan/);
  assert.match(nodes['pallet-label-save-status'].textContent, /belum dipastikan/);
  assert.equal(c.palletLabelSaving, false);
});

test('reprints can select one number and extensions save before printing', async () => {
  const { c, nodes } = app();
  vm.runInContext(operations, c);
  c.state.currentUserId = 'a';
  c.state.isAuthenticated = true;
  c.palletLabelBatches = [{ id: 'PLB-1', seriesId: 'PLB-1', start: 'PAL-009', count: 3, data: { sku: 'S1' } }];
  nodes['pl-history-select-0'] = { value: '1' };
  nodes['pl-history-copies-0'] = { value: '2' };
  nodes['pl-history-add-0'] = { value: '2' };
  let printed;
  c.printSavedPalletLabels = (data, numbers) => { printed = Array.from(numbers); };
  c.showToast = () => {};
  c.reprintPalletLabelBatch(0);
  assert.deepEqual(printed, ['PAL-010', 'PAL-010']);
  let resolveSave;
  c.callBackendApi = (action, payload) => action === 'getPalletLabelBatches'
    ? Promise.resolve({ ok: true, batches: [] })
    : new Promise(resolve => { resolveSave = () => resolve({ ok: true, batch: { data: { sku: 'S1' }, start: 'PAL-012', count: 2 } }); });
  printed = null;
  const saving = c.extendPalletLabelBatch(0);
  assert.equal(printed, null);
  resolveSave();
  await saving;
  assert.deepEqual(printed, ['PAL-012', 'PAL-013']);
});
