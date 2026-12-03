const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

function backend() {
  const rows = [];
  const files = new Map();
  const properties = new Map();
  let flushError = false;
  let appendError = false;
  const sheet = {
    getLastRow() { return rows.length; },
    getRange(row, col, height = 1) {
      return {
        getValue() { return (rows[row - 1] || [])[col - 1] || ''; },
        setValue(value) { rows[row - 1] = [value]; },
        getValues() { return rows.slice(row - 1, row - 1 + height); }
      };
    },
    appendRow(row) {
      if (appendError) throw new Error('append failed');
      rows.push(Array.from(row));
    }
  };
  const spreadsheet = {
    getSheetByName(name) { return name === 'ReturnReceipts' && rows.length ? sheet : null; },
    insertSheet(name) { assert.equal(name, 'ReturnReceipts'); return sheet; }
  };
  const folder = {
    getId() { return 'folder'; },
    getFilesByName(name) {
      const matches = [...files.values()].filter(file => !file.trashed && file.name === name);
      return { hasNext() { return matches.length > 0; }, next() { return matches.shift(); } };
    },
    createFile(blob) {
      const id = 'file-' + (files.size + 1);
      const file = {
        name: blob.name,
        getId() { return id; },
        getMimeType() { return blob.type; },
        getBlob() { return { getBytes() { return blob.bytes; } }; },
        setTrashed(value) { file.trashed = value; }
      };
      files.set(id, file);
      return file;
    }
  };
  const context = vm.createContext({
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      computeDigest(algorithm, value) { return crypto.createHash(algorithm).update(value).digest(); },
      base64EncodeWebSafe(bytes) { return Buffer.from(bytes).toString('base64url'); },
      base64Decode(value) { return [...Buffer.from(value, 'base64')]; },
      base64Encode(bytes) { return Buffer.from(bytes).toString('base64'); },
      newBlob(bytes, type, name) { return { bytes, type, name }; }
    },
    DriveApp: {
      createFolder() { return folder; },
      getFolderById() { return folder; },
      getFileById(id) { return files.get(id); }
    },
    PropertiesService: { getScriptProperties() { return {
      getProperty(key) { return properties.get(key) || null; },
      setProperty(key, value) { properties.set(key, value); }
    }; } },
    SpreadsheetApp: { openById() { return spreadsheet; }, flush() { if (flushError) throw new Error('flush failed'); } },
    LockService: { getScriptLock() { return { tryLock() { return true; }, releaseLock() {} }; } }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'backend.gs'), 'utf8'), context);
  context.getSpreadsheetId_ = () => 'test';
  context.requireAuthenticatedUser_ = token => {
    if (token === 'allowed') return { id: 'U1', name: 'Staff', role: 'STAFF_GUDANG', menuAccessVersion: 4, accessMenuIds: ['inbound-supplier'] };
    if (token === 'denied') return { id: 'U2', role: 'STAFF_GUDANG', menuAccessVersion: 4, accessMenuIds: [] };
    throw new Error('Sesi telah berakhir. Silakan login kembali.');
  };
  context.readSheetAsObjects_ = (_, name) => {
    if (name === 'WarehouseCategories') return [{ id: 'W1', code: 'A', name: 'Asal' }, { id: 'W2', code: 'B', name: 'Tujuan' }];
    if (name === 'SkuMaster') return [{ sku: 'SKU1', name: 'Barang', uom: 'PCS' }];
    throw new Error('Unexpected read: ' + name);
  };
  return { context, rows, files, setFlushError(value) { flushError = value; },
    setAppendError(value) { appendError = value; } };
}

function draft(overrides = {}) {
  return {
    id: 'RET-123', sj: 'SJ-1', receivedAt: '2026-12-03T11:30',
    senderId: 'W1', receiverId: 'W2',
    items: [{ sku: 'SKU1', sjQty: 4, physicalQty: 4, condition: 'Baik' }],
    detail: '', actions: [], photos: [], ...overrides
  };
}

const png = { name: 'bukti.png', dataUrl: 'data:image/png;base64,' + Buffer.from([137,80,78,71,13,10,26,10]).toString('base64') };

test('return history tab refreshes without recreating the form or clearing its draft', () => {
  function node() {
    return {
      hidden: false, attributes: {},
      classList: { toggle(name, hidden) { assert.equal(name, 'hidden'); this.owner.hidden = hidden; } },
      setAttribute(name, value) { this.attributes[name] = value; }
    };
  }
  const nodes = {
    'return-form': node(), 'return-panel-history': node(),
    'return-tab-button-form': node(), 'return-tab-button-history': node()
  };
  Object.values(nodes).forEach(item => { item.classList.owner = item; });
  const c = vm.createContext({ SESSION_KEY: 'test', document: { getElementById(id) { return nodes[id] || null; } } });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'app-operations.js'), 'utf8'), c);
  c.$ = id => nodes[id] || null;
  let loads = 0;
  c.loadReturnReceiptHistory = () => { loads++; };
  const form = nodes['return-form'];
  form.draft = 'SJ belum disimpan';
  c.switchReturnReceiptTab('history');
  assert.equal(form.hidden, true);
  assert.equal(nodes['return-panel-history'].hidden, false);
  assert.equal(nodes['return-tab-button-history'].attributes['aria-selected'], 'true');
  assert.equal(loads, 1);
  c.switchReturnReceiptTab('form');
  assert.equal(form.hidden, false);
  assert.equal(nodes['return-panel-history'].hidden, true);
  assert.equal(form.draft, 'SJ belum disimpan');
  assert.equal(loads, 1);
});

test('return history reuses in-flight reads after rerender and displays the result', async () => {
  let resolveRead, calls = 0, current = {};
  const c = vm.createContext({
    SESSION_KEY: 'test', state: { isAuthenticated: true, currentUserId: 'U1', activeMenu: 'return-receiving' },
    setTimeout, clearTimeout
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'app-operations.js'), 'utf8'), c);
  c.$ = id => id === 'return-history' ? current : null;
  c.isGasEnv = () => true;
  c.esc = String;
  c.callBackendApi = () => { calls++; return new Promise(resolve => { resolveRead = resolve; }); };
  const read = c.loadReturnReceiptHistory(false);
  current = {};
  c.loadReturnReceiptHistory(false);
  assert.equal(calls, 1);
  resolveRead({ ok: true, receipts: [{ sj: 'SJ-1', status: 'Sesuai', receivedAt: '2026-12-03T11:30', senderName: 'Asal', receiverName: 'Tujuan' }] });
  await read;
  assert.match(current.innerHTML, /SJ-1/);
  assert.match(current.innerHTML, /Cetak \/ PDF/);
  current = {};
  c.loadReturnReceiptHistory(false);
  assert.equal(calls, 1);
  assert.match(current.innerHTML, /SJ-1/);
});

test('return history timeout can be retried and stale responses cannot replace a new session', async () => {
  let timer, resolveOld, resolveRetry, calls = 0;
  const current = {};
  const c = vm.createContext({
    SESSION_KEY: 'test', state: { isAuthenticated: true, currentUserId: 'U1', activeMenu: 'return-receiving' },
    setTimeout(fn) { timer = fn; return 1; }, clearTimeout() {}
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'app-operations.js'), 'utf8'), c);
  c.$ = id => id === 'return-history' ? current : null;
  c.isGasEnv = () => true;
  c.esc = String;
  c.callBackendApi = () => new Promise(resolve => { if (++calls === 1) resolveOld = resolve; else resolveRetry = resolve; });
  const first = c.loadReturnReceiptHistory(false);
  timer();
  await first;
  assert.match(current.textContent, /Waktu tunggu habis/);
  c.loadReturnReceiptHistory(false);
  assert.equal(calls, 1);
  const retry = c.loadReturnReceiptHistory(true);
  c.resetReturnReceiptHistory();
  c.state.currentUserId = 'U2';
  resolveRetry({ ok: true, receipts: [] });
  resolveOld({ ok: true, receipts: [{ sj: 'Stale' }] });
  await retry;
  assert.equal(c.returnReceiptHistory.length, 0);
});

test('return save shows progress until the backend succeeds or fails', async () => {
  for (const outcome of ['success', 'failure']) {
    let resolveBackend, rejectBackend, calls = 0;
    const notices = [];
    const button = {
      disabled: false, attributes: {}, innerHTML: '', textContent: '',
      setAttribute(name, value) { this.attributes[name] = value; }
    };
    const rowValues = {
      '.return-sku': { value: 'SKU1' }, '.return-sjqty': { value: '2' },
      '.return-physical': { value: '2' }, '.return-condition': { value: 'Baik' }
    };
    const nodes = {
      'return-save': button, 'return-fields': { disabled: false },
      'return-retry-note': { classList: { toggle(name, hidden) { this.hidden = hidden; } } },
      'return-items': { querySelectorAll() { return [{ querySelector(selector) { return rowValues[selector]; } }]; } },
      'return-photos': { files: [] }, 'return-sj': { value: 'SJ-1' },
      'return-date': { value: '2026-12-03T11:30' }, 'return-sender': { value: 'W1' },
      'return-receiver': { value: 'W2' }
    };
    const c = vm.createContext({
      SESSION_KEY: 'test',
      state: { currentUserId: 'U1', activeMenu: 'return-receiving' },
      window: { crypto: { getRandomValues(bytes) { bytes.fill(1); } } }
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, 'app-operations.js'), 'utf8'), c);
    c.$ = id => nodes[id] || null;
    c.isGasEnv = () => true;
    c.showToast = (...args) => notices.push(args);
    c.renderActiveModule = () => { c.setReturnSaveButtonState(button, false, false); };
    let preview;
    c.openReturnEmailPreview = (receipt, justSaved) => { preview = { receipt, justSaved }; };
    c.callBackendApi = () => {
      calls++;
      return new Promise((resolve, reject) => { resolveBackend = resolve; rejectBackend = reject; });
    };
    c.saveReturnReceiving({ preventDefault() {} });
    assert.equal(button.disabled, true);
    assert.equal(button.attributes['aria-busy'], 'true');
    assert.match(button.innerHTML, /return-save-spinner.*Sedang menyimpan/);
    c.saveReturnReceiving({ preventDefault() {} });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(calls, 1);
    assert.equal(notices.length, 0);
    if (outcome === 'success') resolveBackend({ ok: true, receipt: {} });
    else rejectBackend(new Error('Koneksi terputus'));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(button.disabled, false);
    assert.equal(button.attributes['aria-busy'], 'false');
    assert.equal(button.textContent, outcome === 'success' ? 'Simpan & Siapkan Email' : 'Coba Simpan Lagi');
    assert.equal(notices[0][2], outcome === 'success' ? 'success' : 'error');
    if (outcome === 'success') assert.equal(preview.justSaved, true);
    else assert.equal(preview, undefined);
  }
});

test('only a newly saved return shows a success notice in the email preview', () => {
  const c = vm.createContext({ SESSION_KEY: 'test' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'app-operations.js'), 'utf8'), c);
  let html;
  c.returnEmailText = () => ({ subject: 'Subject', body: 'Body' });
  c.esc = value => value;
  c.openCrudModal = (badge, title, content) => { html = content; };
  c.openReturnEmailPreview({ photos: [] }, true);
  assert.match(html, /role="status"[^>]*>Retur berhasil disimpan/);
  c.openReturnEmailPreview({ photos: [] });
  assert.doesNotMatch(html, /Retur berhasil disimpan/);
});

test('return operations enforce receiving access and persist independently of stock', () => {
  const { context: c, rows } = backend();
  assert.equal(c.apiCall('getReturnReceipts', {}, 'denied').ok, false);
  assert.equal(c.apiCall('saveReturnReceipt', draft(), 'denied').ok, false);
  assert.equal(c.apiCall('getReturnReceipts', {}, '').authRequired, true);
  const saved = c.apiCall('saveReturnReceipt', draft(), 'allowed');
  assert.equal(saved.ok, true);
  assert.equal(saved.receipt.status, 'Sesuai');
  assert.equal(saved.receipt.items[0].name, 'Barang');
  assert.equal(rows.length, 2);
  assert.equal(c.apiCall('getReturnReceipts', {}, 'allowed').receipts.length, 1);
  assert.equal(c.apiCall('saveReturnReceipt', draft(), 'allowed').ok, true);
  assert.equal(rows.length, 2);
  assert.match(c.apiCall('saveReturnReceipt', draft({ sj: 'SJ-2' }), 'allowed').error, /data berbeda/);
});

test('return history reads existing and missing sheets without waiting for the write lock', () => {
  const server = backend();
  let attempts = 0;
  server.context.LockService.getScriptLock = () => ({ tryLock() { attempts++; return false; }, releaseLock() {} });
  assert.equal(server.context.apiCall('getReturnReceipts', {}, 'allowed').receipts.length, 0);
  assert.equal(server.rows.length, 0);
  server.rows.push(['receiptJson'], [JSON.stringify({ id: 'R1', items: [], photos: [] })]);
  assert.equal(server.context.apiCall('getReturnReceipts', {}, 'allowed').receipts.length, 1);
  assert.equal(server.context.apiCall('getReturnReceipts', {}, 'denied').ok, false);
  assert.equal(attempts, 0);
});

test('return print includes receipt details and escapes user supplied text', () => {
  const c = vm.createContext({ SESSION_KEY: 'test' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'app-operations.js'), 'utf8'), c);
  let printed;
  c.esc = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  c.docHeaderHtml = (title, code) => '<header>' + c.esc(title + ' ' + code) + '</header>';
  c.openPrintModal = (title, html) => { printed = { title, html }; };
  c.printReturnReceipt({
    sj: 'SJ-1', receivedAt: '2026-12-03T11:30', senderName: 'Asal', receiverName: 'Tujuan',
    status: 'Tidak Sesuai', createdByName: 'Petugas', detail: '<rusak>', actions: ['Revisi SJ'],
    photos: [{ name: 'bukti.png' }], items: [
      { sku: 'SKU1', name: 'Barang', uom: 'PCS', sjQty: 4, physicalQty: 3, difference: -1, condition: 'Rusak' }
    ]
  });
  assert.equal(printed.title, 'Penerimaan Retur SJ-1');
  for (const text of ['SJ-1', 'Asal', 'Tujuan', 'SKU1', 'Barang', '4 PCS', '3 PCS', '-1 PCS', 'Rusak', '&lt;rusak&gt;', 'Revisi SJ', 'bukti.png', 'Petugas']) {
    assert.ok(printed.html.includes(text), text);
  }
  assert.doesNotMatch(printed.html, /<rusak>/);
});

test('return validation rejects missing SJ, negative quantities and incomplete findings', () => {
  const { context: c, rows } = backend();
  assert.match(c.apiCall('saveReturnReceipt', draft({ sj: ' ' }), 'allowed').error, /nomor SJ/i);
  assert.match(c.apiCall('saveReturnReceipt', draft({ receivedAt: '2026-02-31T11:30' }), 'allowed').error, /tanggal terima/i);
  const item = { sku: 'SKU1', sjQty: 3, physicalQty: -1, condition: 'Baik' };
  assert.match(c.apiCall('saveReturnReceipt', draft({ items: [item] }), 'allowed').error, /jumlah/);
  item.physicalQty = 2;
  assert.match(c.apiCall('saveReturnReceipt', draft({ items: [item] }), 'allowed').error, /detail temuan/i);
  item.physicalQty = 3;
  item.condition = 'Rusak';
  assert.match(c.apiCall('saveReturnReceipt', draft({ items: [item] }), 'allowed').error, /foto bukti/i);
  assert.equal(rows.length, 1);
});

test('return access follows customized receiving access and legacy role migration', () => {
  const { context: c } = backend();
  assert.doesNotThrow(() => c.requireReturnAccess_({ role: 'SUPER_ADMIN', accessMenuIds: [] }));
  assert.doesNotThrow(() => c.requireReturnAccess_({ role: 'SECURITY_GATE', accessMenuIds: ['inbound-supplier'], menuAccessVersion: 4 }));
  assert.throws(() => c.requireReturnAccess_({ role: 'STAFF_GUDANG', accessMenuIds: [], menuAccessVersion: 4 }), /akses penerimaan/i);
  assert.doesNotThrow(() => c.requireReturnAccess_({ role: 'STAFF_GUDANG', accessMenuIds: [], menuAccessVersion: 2 }));
});

test('discrepancies save original evidence and allow only authorized linked downloads', () => {
  const { context: c, files } = backend();
  const data = draft({ items: [{ sku: 'SKU1', sjQty: 0.3, physicalQty: 0.1, condition: 'Rusak' }],
    detail: 'Kemasan rusak', actions: ['Pembuatan Berita Acara'], photos: [png] });
  const saved = c.apiCall('saveReturnReceipt', data, 'allowed');
  assert.equal(saved.ok, true);
  assert.equal(saved.receipt.status, 'Tidak Sesuai');
  assert.equal(saved.receipt.items[0].difference, -0.2);
  assert.equal(files.size, 1);
  const request = { receiptId: data.id, photoId: saved.receipt.photos[0].id };
  assert.equal(c.apiCall('getReturnEvidence', request, 'denied').ok, false);
  assert.equal(c.apiCall('getReturnEvidence', { ...request, photoId: 'other' }, 'allowed').ok, false);
  assert.equal(c.apiCall('getReturnEvidence', request, 'allowed').dataUrl, png.dataUrl);
});

test('invalid photo contents are rejected before creating a Drive file', () => {
  const { context: c, files } = backend();
  const data = draft({ items: [{ sku: 'SKU1', sjQty: 3, physicalQty: 2, condition: 'Baik' }],
    detail: 'Kurang', actions: ['Revisi SJ'], photos: [{ name: 'fake.png', dataUrl: 'data:image/png;base64,SGVsbG8=' }] });
  assert.match(c.apiCall('saveReturnReceipt', data, 'allowed').error, /isi foto/i);
  assert.equal(files.size, 0);
});

test('retry after an uncertain spreadsheet flush reuses the saved receipt and photos', () => {
  const server = backend();
  const data = draft({ items: [{ sku: 'SKU1', sjQty: 3, physicalQty: 2, condition: 'Baik' }],
    detail: 'Kurang', actions: ['Revisi SJ'], photos: [png] });
  server.setFlushError(true);
  assert.match(server.context.apiCall('saveReturnReceipt', data, 'allowed').error, /belum dapat dikonfirmasi/);
  server.setFlushError(false);
  assert.equal(server.context.apiCall('saveReturnReceipt', data, 'allowed').ok, true);
  assert.equal(server.rows.length, 2);
  assert.equal(server.files.size, 1);
});

test('retry after an uncertain append reuses an existing Drive photo', () => {
  const server = backend();
  const data = draft({ items: [{ sku: 'SKU1', sjQty: 3, physicalQty: 2, condition: 'Baik' }],
    detail: 'Kurang', actions: ['Revisi SJ'], photos: [png] });
  server.setAppendError(true);
  assert.match(server.context.apiCall('saveReturnReceipt', data, 'allowed').error, /belum dapat dikonfirmasi/);
  server.setAppendError(false);
  assert.equal(server.context.apiCall('saveReturnReceipt', data, 'allowed').ok, true);
  assert.equal(server.rows.length, 2);
  assert.equal(server.files.size, 1);
});

test('email text includes every SKU and findings only for mismatches', () => {
  const c = vm.createContext({ SESSION_KEY: 'test' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'app-operations.js'), 'utf8'), c);
  const receipt = { sj: 'SJ-1', senderName: 'Asal', receiverName: 'Tujuan', receivedAt: '2026-12-03T11:30',
    status: 'Sesuai', items: [{ sku: 'SKU1', name: 'Barang', sjQty: 4, physicalQty: 4, difference: 0, uom: 'PCS', condition: 'Baik' }],
    actions: [], photos: [], createdByName: 'Staff' };
  let result = c.returnEmailText(receipt);
  assert.match(result.subject, /SJ-1/);
  assert.match(result.body, /Barang \(SKU1\).*SJ: 4.*Fisik: 4/);
  assert.doesNotMatch(result.body, /Laporan Ketidaksesuaian/);
  Object.assign(receipt, { status: 'Tidak Sesuai', detail: 'Rusak', actions: ['Revisi SJ'], photos: [{ name: 'bukti.png' }] });
  result = c.returnEmailText(receipt);
  assert.match(result.body, /Detail Temuan: Rusak/);
  assert.match(result.body, /Tindak Lanjut: Revisi SJ/);
  assert.match(result.body, /bukti.png/);
});
