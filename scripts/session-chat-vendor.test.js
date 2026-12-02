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
  return { c, rows, holdLock() { held = true; }, releaseLock() { held = false; } };
}

test('shared chat writes use one lock and persist messages and read status', () => {
  const { c, rows } = fakeChatBackend();
  const message = { id: 'm1', senderId: 'a', senderName: 'A', text: 'Hello', time: '2026-12-02', readBy: ['a'] };
  assert.equal(c.executeAction_('sendTeamMessage', { message }).ok, true);
  assert.equal(c.executeAction_('sendTeamMessage', { message }).ok, true);
  assert.equal(rows.length, 2);
  assert.equal(c.executeAction_('markTeamMessagesRead', { userId: 'b', messageIds: ['m1'] }).ok, true);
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
    fixture.c.callBackendApi = function(action, payload) { return Promise.resolve(server.executeAction_(action, payload)); };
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

test('pallet labels need no rack and encode each pallet number in a single QR', () => {
  const { c, nodes } = app();
  vm.runInContext(operations, c);
  const fields = { sku: 'SKU-01', name: 'Tepung', qty: '24', uom: 'BOX', status: 'AVAILABLE',
    warehouse: 'wh1', checker: 'Petugas', exp: '2027-01-01', arrival: '2026-12-03',
    notes: '', 'last-check': '', number: 'PAL-009', count: '3' };
  for (const [key, value] of Object.entries(fields)) nodes['pl-' + key] = { value };
  c.state.warehouseCategories = [{ id: 'wh1', code: 'W1', name: 'Gudang A' }];
  const encoded = [];
  c.document.createElement = () => ({ querySelector: () => ({ toDataURL: () => 'data:image/png;base64,QR' }) });
  c.QRCode = function(node, options) { encoded.push(JSON.parse(options.text)); };
  c.QRCode.CorrectLevel = { M: 0 };
  c.getComp = () => ({ logoDataUrl: 'data:image/png;base64,LOGO' });
  c.getUser = () => ({ name: 'Petugas' });
  const form = {};
  c.renderPalletLabel(form);
  assert.doesNotMatch(form.innerHTML, /pl-rack|Kode rak/);
  let printed;
  c.openPrintModal = (title, html, before, css) => { printed = { title, html, css }; };
  c.showToast = () => {};
  c.printPalletLabels({ preventDefault() {} });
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
    assert.equal(Object.hasOwn(item, 'rak'), false);
  }
  for (const number of ['PAL-009', 'PAL-010', 'PAL-011']) assert.ok(printed.html.includes(number));
  assert.equal((printed.html.match(/class="pl-label"/g) || []).length, 3);
  assert.equal((printed.html.match(/class="pl-qr"/g) || []).length, 3);
  assert.doesNotMatch(printed.html, /<svg|LOKASI GUDANG \/ RAK/);
  assert.ok(printed.css.includes('size:A4'));
  nodes['pl-name'].value = 'N'.repeat(100);
  c.printPalletLabels({ preventDefault() {} });
  assert.ok(printed.html.includes('class="pl-label pl-compact"'));
  nodes['pl-number'].value = 'PAL';
  printed = null;
  c.printPalletLabels({ preventDefault() {} });
  assert.equal(printed, null);
  nodes['pl-number'].value = 'PAL-009';
  nodes['pl-warehouse'].value = 'missing';
  c.printPalletLabels({ preventDefault() {} });
  assert.equal(printed, null);
});
