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
