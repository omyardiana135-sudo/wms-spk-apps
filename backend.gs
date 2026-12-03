/**
 * ============================================================================
 * PT SOLUSI PANGAN KITA — NEXUSWMS ENTERPRISE BACKEND, DB SETUP & REST API
 * ============================================================================
 * Configure SPREADSHEET_ID and GEMINI_API_KEY in Script Properties.
 * ============================================================================
 */

function getSpreadsheetId_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Script Property SPREADSHEET_ID belum dikonfigurasi.');
  return id.trim();
}

// Kolom baru dari frontend ditambahkan saat sinkronisasi tanpa membuang kolom lama.
const DB_SCHEMA = {
  Users: [
    'id', 'empCode', 'username', 'password', 'name', 'title',
    'role', 'assignedWarehouse', 'status', 'avatarUrl', 'email',
    'accessMenuIds', 'menuAccessVersion'
  ],
  CompanySettings: [
    'id', 'companyName', 'companyAddress', 'companyPhone', 'companyEmail',
    'defaultRecipientName', 'defaultRecipientAddress', 'logoDataUrl', 'dbConfigPin'
  ],
  RecipientCompanies: [
    'id', 'code', 'name', 'address', 'city', 'picName', 'phone', 'logoDataUrl'
  ],
  Suppliers: [
    'id', 'code', 'name', 'address', 'city', 'picName', 'phone', 'category'
  ],
  SkuMaster: [
    'id', 'sku', 'name', 'materialCategory', 'uom', 'unitPrice',
    'shelfLifeDays', 'minStock', 'gramasiGrams', 'storageTemperature',
    'unitWeightKg'
  ],
  VendorEvaluations: ['id'],
  RackTransfers: ['id'],
  OpeningStockRequests: ['id'],
  ArchivedDeliveryOrders: ['id'],
  EmployeeCategories: [
    'id', 'name', 'description'
  ],
  Employees: [
    'id', 'empCode', 'name', 'categoryId', 'position', 'warehouseCategoryId', 'phone', 'status'
  ],
  Assets: [
    'id', 'assetCode', 'name', 'category', 'serialNo', 'warehouseCategoryId',
    'purchaseDate', 'purchaseValue', 'condition', 'picEmployeeId', 'notes'
  ],
  SopDocuments: [
    'id', 'sopNumber', 'title', 'department', 'effectiveDate', 'version',
    'sourceType', 'fileName', 'fileMime', 'contentText', 'createdBy', 'createdAt'
  ],
  MaterialCategories: [
    'id', 'code', 'name', 'description', 'defaultShelfLifeDays', 'isCore'
  ],
  WarehouseCategories: [
    'id', 'code', 'name', 'temperature', 'capacityPallets', 'pic', 'description'
  ],
  Racks: [
    'code', 'zone', 'warehouseCategoryId', 'aisle', 'rack',
    'level', 'bin', 'maxVolM3', 'maxPallets'
  ],
  Inventory: [
    'id', 'sku', 'name', 'materialCategory', 'warehouseCategoryId',
    'uom', 'batchNo', 'rackCode', 'qtyPcs', 'pcsPerBox',
    'boxesPerPallet', 'unitVolM3', 'unitPrice', 'bucket',
    'receivedDate', 'expiryDate'
  ],
  SupplierReceipts: [
    'id', 'date', 'poNo', 'sjSupplierNo', 'supplierName', 'warehouseCategoryId',
    'rackCode', 'sku', 'skuName', 'uom', 'batchNo', 'expiryDate',
    'sjQty', 'receivedQty', 'unitPrice', 'qcStatus', 'receivedBy', 'notes'
  ],
  WarehouseTransfers: [
    'id', 'date', 'fromWarehouseId', 'toWarehouseId', 'fromRackCode', 'toRackCode',
    'inventoryId', 'sku', 'skuName', 'uom', 'batchNo', 'expiryDate', 'unitPrice',
    'qtySent', 'qtyReceived', 'discrepancyQty', 'status', 'sentBy', 'receivedBy',
    'receivedAt', 'resolutionType', 'resolutionNotes', 'resolvedBy', 'resolvedAt'
  ],
  StockAdjustments: [
    'id', 'date', 'warehouseCategoryId', 'inventoryId', 'rackCode', 'sku', 'skuName',
    'uom', 'batchNo', 'adjType', 'qtyDelta', 'reason', 'requestedBy',
    'status', 'reviewedBy', 'reviewedAt'
  ],
  StockOpnames: [
    'id', 'date', 'warehouseCategoryId', 'title', 'itemsJson',
    'totalVarianceUnit', 'totalVarianceValue', 'submittedBy',
    'status', 'reviewedBy', 'reviewedAt', 'notes'
  ],
  BongkarMuat: [
    'id', 'date', 'type', 'dockNo', 'warehouseCategoryId', 'refDoc',
    'originDestination', 'sku', 'skuName', 'expedition', 'plateNo', 'driverName',
    'koliQty', 'uom', 'teamName', 'gateInTime', 'startTime', 'finishTime',
    'durationMins', 'status', 'notes'
  ],
  CycleCounts: [
    'id', 'date', 'rackCode', 'inventoryId', 'sku', 'skuName',
    'batchNo', 'systemQty', 'physicalQty', 'variance', 'unitPrice',
    'notes', 'submittedBy', 'status', 'reviewedBy', 'reviewedAt'
  ],
  DeliveryOrders: [
    'id', 'customer', 'destination', 'recipientLogo', 'priority', 'createdAt',
    'deliveryStatus', 'findingNotes', 'itemsJson', 'suratJalanJson'
  ],
  Ledger: [
    'id', 'date', 'timestamp', 'type', 'sku', 'batchNo',
    'rackCode', 'delta', 'refDoc', 'actor'
  ],
  SystemLogs: [
    'id', 'timestamp', 'module', 'action', 'actor', 'role', 'detail'
  ],
  PalletLabelBatches: ['batchJson'],
  TeamMessages: ['id', 'senderId', 'senderName', 'text', 'time', 'readByJson'], Notifications: [
    'id', 'targetRolesJson', 'title', 'message', 'menu',
    'time', 'read', 'severity'
  ]
};

/**
 * ============================================================================
 * 1. PASTIKAN STRUKTUR DATABASE (TANPA MENGHAPUS DATA)
 * ============================================================================
 */
function ensureDatabaseSchema_() {
  const ss = SpreadsheetApp.openById(getSpreadsheetId_());
  ensureAllSheetsExist_(ss);
  return { ok: true, message: 'Struktur database diperiksa tanpa menghapus data.' };
}

/**
 * ============================================================================
 * 2. WEB APP & REST API ENTRYPOINTS
 * ============================================================================
 */
function doGet(e) {
  try {
    return HtmlService.createHtmlOutputFromFile('index')
      .setTitle('PT Solusi Pangan Kita — NexusWMS Enterprise')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

function doPost(e) {
  return jsonResponse_({ ok: false, error: 'HTTP API dinonaktifkan. Gunakan aplikasi melalui deployment Apps Script privat.' });
}

function apiCall(action, payload) {
  return executeAction_(action, payload || {});
}

function executeAction_(action, payload) {
  let lock = null;
  let locked = false;
  try {
    if (action === 'getTeamMessages') {
      const sheet = SpreadsheetApp.openById(getSpreadsheetId_()).getSheetByName('TeamMessages');
      if (sheet) return { ok: true, messages: listTeamMessages_(payload.limit, sheet) };
    }
    if (action === 'getPalletLabelBatches') {
      const sheet = SpreadsheetApp.openById(getSpreadsheetId_()).getSheetByName('PalletLabelBatches');
      if (sheet && sheet.getLastRow() > 0) return { ok: true, batches: readPalletLabelBatches_(sheet) };
    }
    if (action === 'generateSop') return generateSopViaGeminiServer_(payload);
    lock = LockService.getScriptLock();
    if (!lock.tryLock(action === 'savePalletLabelBatch' || action === 'getPalletLabelBatches' ? 5000 : 30000)) {
      return { ok: false, error: 'Database sedang digunakan. Silakan coba lagi.' };
    }
    locked = true;
    switch (action) {
      case 'getAllState':
        return { ok: true, data: readFullDatabaseState_() };
      case 'getTeamMessages':
        return { ok: true, messages: listTeamMessages_(payload.limit) };
      case 'sendTeamMessage':
        const savedMessage = saveTeamMessage_(payload.message);
        SpreadsheetApp.flush();
        return savedMessage;
      case 'markTeamMessagesRead':
        const readMessages = markTeamMessagesRead_(payload.userId, payload.messageIds);
        SpreadsheetApp.flush();
        return readMessages;
      case 'getPalletLabelBatches':
        return { ok: true, batches: readPalletLabelBatches_() };
      case 'savePalletLabelBatch':
        const labelBatch = savePalletLabelBatch_(payload);
        SpreadsheetApp.flush();
        return labelBatch;
      case 'syncFullState':
        writeFullDatabaseState_(payload);
        return { ok: true, syncedAt: new Date().toISOString() };
      case 'saveRacks':
        if (Array.isArray(payload && payload.racks)) {
          overwriteSheetRows_(SpreadsheetApp.openById(getSpreadsheetId_()), 'Racks', payload.racks);
        }
        return { ok: true, count: (payload && payload.racks && payload.racks.length) || 0 };
      default:
        return { ok: false, error: 'Unknown API action: ' + action };
    }
  } catch (err) {
    return { ok: false, error: err.message };
  } finally {
    if (locked) lock.releaseLock();
  }
}

function generateSopViaGeminiServer_(payload) {
  const apiKey = String(PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || '').trim();
  const prompt = String((payload && payload.prompt) || '').trim();
  if (!apiKey || !prompt) {
    return { ok: false, error: 'API Key Gemini atau prompt kosong.' };
  }

  const endpoints = [
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(apiKey),
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + encodeURIComponent(apiKey),
    'https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(apiKey)
  ];

  let lastErr = 'Gagal menghubungi Gemini API.';
  for (let i = 0; i < endpoints.length; i++) {
    try {
      const res = UrlFetchApp.fetch(endpoints[i], {
        method: 'post',
        contentType: 'application/json',
        muteHttpExceptions: true,
        payload: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] })
      });
      const code = res.getResponseCode();
      const json = JSON.parse(res.getContentText() || '{}');
      if (code === 200 && json.candidates && json.candidates[0] && json.candidates[0].content) {
        const text = json.candidates[0].content.parts.map(function(p) { return p.text || ''; }).join('\n');
        if (text) return { ok: true, text: text };
      }
      lastErr = (json.error && json.error.message) || ('HTTP ' + code);
    } catch (e) {
      lastErr = e.message;
    }
  }
  return { ok: false, error: lastErr };
}

function teamMessagesSheet_() {
  var ss = SpreadsheetApp.openById(getSpreadsheetId_());
  var sheet = ss.getSheetByName('TeamMessages');
  if (!sheet) {
    ensureAllSheetsExist_(ss);
    sheet = ss.getSheetByName('TeamMessages');
  }
  if (!sheet) throw new Error('Sheet TeamMessages belum tersedia.');
  return sheet;
}

function palletLabelSheet_() {
  const ss = SpreadsheetApp.openById(getSpreadsheetId_());
  let sheet = ss.getSheetByName('PalletLabelBatches');
  if (!sheet) {
    sheet = ss.insertSheet('PalletLabelBatches');
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1).setValue('batchJson');
    sheet.setFrozenRows(1);
  }
  if (String(sheet.getRange(1, 1).getValue()) !== 'batchJson') {
    throw new Error('Struktur sheet riwayat label tidak valid.');
  }
  return sheet;
}

function readPalletLabelBatches_(existingSheet) {
  const sheet = existingSheet || palletLabelSheet_();
  const last = sheet.getLastRow();
  if (last > 0 && String(sheet.getRange(1, 1).getValue()) !== 'batchJson') {
    throw new Error('Struktur sheet riwayat label tidak valid.');
  }
  if (last < 2) return [];
  return sheet.getRange(2, 1, last - 1, 1).getValues().map(function(row) {
    const batch = JSON.parse(String(row[0]));
    if (!batch || !batch.id || !batch.seriesId || !batch.start || !batch.count || !batch.data || !batch.request) {
      throw new Error('Riwayat label pallet tidak valid. Hubungi administrator.');
    }
    return batch;
  });
}

function palletLabelNumbers_(start, count) {
  const match = /^(.*?)(\d+)$/.exec(String(start || '').trim());
  if (!match || start.length > 40 || !Number.isSafeInteger(Number(match[2])) ||
      !Number.isInteger(count) || count < 1 || count > 200 ||
      !Number.isSafeInteger(Number(match[2]) + count - 1)) return null;
  const first = Number(match[2]);
  const numbers = Array.from({ length: count }, function(_, index) {
    return match[1] + String(first + index).padStart(match[2].length, '0');
  });
  return numbers.some(function(number) { return number.length > 40; }) ? null : numbers;
}

function savePalletLabelBatch_(payload) {
  const id = String(payload.id || '');
  const count = Number(payload.count);
  if (!/^PLB-[A-Za-z0-9-]{1,100}$/.test(id) || !Number.isInteger(count) || count < 1 || count > 200) {
    throw new Error('ID atau jumlah label tidak valid.');
  }
  const seriesId = String(payload.seriesId || '');
  let request;
  if (seriesId) {
    request = { id: id, count: count, seriesId: seriesId };
  } else {
    const source = payload.data || {};
    const data = {};
    ['sku', 'name', 'uom', 'status', 'warehouseId', 'warehouseName', 'checker', 'expiry', 'arrival', 'lastCheck', 'notes'].forEach(function(key) {
      data[key] = String(source[key] || '').trim();
    });
    data.qty = Number(source.qty);
    if (!data.sku || data.sku.length > 60 || !data.name || data.name.length > 100 ||
        !data.uom || data.uom.length > 20 || !data.warehouseId || data.warehouseId.length > 100 ||
        !data.warehouseName || data.warehouseName.length > 200 ||
        !data.checker || data.checker.length > 80 || data.notes.length > 150 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data.expiry) || !/^\d{4}-\d{2}-\d{2}$/.test(data.arrival) ||
        (data.lastCheck && !/^\d{4}-\d{2}-\d{2}$/.test(data.lastCheck)) ||
        ['AVAILABLE', 'QUARANTINE', 'HOLD', 'DAMAGED'].indexOf(data.status) === -1 ||
        !Number.isFinite(data.qty) || data.qty <= 0) {
      throw new Error('Data label pallet tidak valid.');
    }
    request = { id: id, count: count, start: String(payload.start || '').trim(), data: data };
  }
  const batches = readPalletLabelBatches_();
  const existing = batches.find(function(batch) { return batch.id === id; });
  if (existing) {
    if (JSON.stringify(existing.request) !== JSON.stringify(request)) throw new Error('ID permintaan sudah digunakan untuk data berbeda.');
    return { ok: true, batch: existing };
  }
  let start, data;
  if (seriesId) {
    const series = batches.filter(function(batch) { return batch.seriesId === seriesId; });
    const first = series.find(function(batch) { return batch.id === seriesId; });
    if (!first) throw new Error('Riwayat label tidak ditemukan. Muat ulang dan coba lagi.');
    const last = series[series.length - 1];
    const previous = palletLabelNumbers_(last.start, last.count);
    if (!previous) throw new Error('Nomor riwayat label tidak valid.');
    const match = /^(.*?)(\d+)$/.exec(previous[previous.length - 1]);
    if (!Number.isSafeInteger(Number(match[2]) + 1)) throw new Error('Nomor pallet berikutnya terlalu besar.');
    start = match[1] + String(Number(match[2]) + 1).padStart(match[2].length, '0');
    data = first.data;
  } else {
    start = request.start;
    data = request.data;
  }
  const numbers = palletLabelNumbers_(start, count);
  if (!numbers) throw new Error('Nomor pallet atau jumlah label tidak valid.');
  const used = new Set();
  batches.forEach(function(batch) {
    if (String(batch.data.sku || '').trim().toUpperCase() !== data.sku.toUpperCase()) return;
    const existingNumbers = palletLabelNumbers_(batch.start, batch.count);
    if (!existingNumbers) throw new Error('Nomor riwayat label tidak valid.');
    existingNumbers.forEach(function(number) { used.add(number.toUpperCase()); });
  });
  const duplicate = numbers.find(function(number) { return used.has(number.toUpperCase()); });
  if (duplicate) throw new Error('Nomor pallet ' + duplicate + ' sudah tersimpan untuk SKU ' + data.sku + '. Pilih nomor lain.');
  const batch = { id: id, seriesId: seriesId || id, start: start, count: count, data: data,
    createdAt: new Date().toISOString(), request: request };
  palletLabelSheet_().appendRow([JSON.stringify(batch)]);
  return { ok: true, batch: batch };
}

function teamMessageFromRow_(row) {
  var readBy = row[5] ? JSON.parse(String(row[5])) : [];
  if (!Array.isArray(readBy)) throw new Error('Data status baca pesan tidak valid.');
  return {
    id: String(row[0] || ''),
    senderId: String(row[1] || ''),
    senderName: String(row[2] || ''),
    text: String(row[3] || ''),
    time: row[4] instanceof Date ? row[4].toISOString() : String(row[4] || ''),
    readBy: readBy.map(function (userId) { return String(userId); })
  };
}

function listTeamMessages_(limit, sheet) {
  sheet = sheet || teamMessagesSheet_();
  var lastRow = sheet.getLastRow();
  var safeLimit = Math.max(1, Math.min(500, Math.floor(Number(limit) || 100)));
  if (lastRow < 2) return [];
  var startRow = Math.max(2, lastRow - safeLimit + 1);
  return sheet.getRange(startRow, 1, lastRow - startRow + 1, 6).getValues()
    .map(teamMessageFromRow_)
    .reverse();
}

// Chat mutations run under the script lock acquired by executeAction_.
function saveTeamMessage_(message) {
  if (!message || typeof message !== 'object') return { ok: false, error: 'Data pesan tidak valid.' };
  var id = String(message.id || '').trim();
  var senderId = String(message.senderId || '').trim();
  var senderName = String(message.senderName || '').trim();
  var text = typeof message.text === 'string' ? message.text.trim() : '';
  if (!id || !senderId || !text || text.length > 5000) {
    return { ok: false, error: 'Pesan wajib berisi ID, pengirim, dan teks maksimal 5000 karakter.' };
  }
  var time = message.time ? String(message.time) : new Date().toISOString();
  var readBy = Array.isArray(message.readBy) ? message.readBy.map(function (userId) { return String(userId); }).filter(Boolean) : [];
  if (readBy.indexOf(senderId) === -1) readBy.push(senderId);
  var sheet = teamMessagesSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var existingRows = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
    for (var i = 0; i < existingRows.length; i++) {
      if (String(existingRows[i][0]) === id) return { ok: true, message: teamMessageFromRow_(existingRows[i]) };
    }
  }
  var saved = { id: id, senderId: senderId, senderName: senderName, text: text, time: time, readBy: readBy };
  sheet.appendRow([id, senderId, senderName, text, time, JSON.stringify(readBy)]);
  return { ok: true, message: saved };
}

function markTeamMessagesRead_(userId, messageIds) {
  userId = String(userId || '').trim();
  if (!userId || !Array.isArray(messageIds)) return { ok: false, error: 'Pengguna atau daftar pesan tidak valid.' };
  var ids = {};
  messageIds.forEach(function (messageId) {
    var id = String(messageId || '').trim();
    if (id) ids[id] = true;
  });
  var sheet = teamMessagesSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return { ok: true, messages: [] };
  var rows = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
  var messages = [];
  var changed = false;
  rows.forEach(function (row, index) {
    if (!ids[String(row[0] || '')]) return;
    var message = teamMessageFromRow_(row);
    if (message.readBy.indexOf(userId) === -1) {
      message.readBy.push(userId);
      row[5] = JSON.stringify(message.readBy);
      changed = true;
    }
    messages.push(message);
  });
  if (changed) sheet.getRange(2, 6, rows.length, 1).setValues(rows.map(function(row) { return [row[5]]; }));
  return { ok: true, messages: messages };
}

function ensureAllSheetsExist_(ss) {
  const sheetNames = Object.keys(DB_SCHEMA);
  sheetNames.forEach(function(name) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      const headers = DB_SCHEMA[name];
      const headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setValues([headers]);
      headerRange
        .setBackground('#0F172A')
        .setFontColor('#FFFFFF')
        .setFontWeight('bold')
        .setHorizontalAlignment('left');
      sheet.setFrozenRows(1);
    }
  });
}

/**
 * ============================================================================
 * 3. OPERASI BACA & TULIS DATABASE SPREADSHEET
 * ============================================================================
 */
function readFullDatabaseState_() {
  const ss = SpreadsheetApp.openById(getSpreadsheetId_());
  if (!ss.getSheetByName('Users')) {
    throw new Error('Tabel Users tidak ditemukan. Database tidak direset; periksa Spreadsheet yang digunakan.');
  }
  ensureAllSheetsExist_(ss);

  const users = readSheetAsObjects_(ss, 'Users');
  const compRows = readSheetAsObjects_(ss, 'CompanySettings');
  const companySettings = compRows.length > 0 ? compRows[0] : null;
  const recipientCompanies = readSheetAsObjects_(ss, 'RecipientCompanies');
  const suppliers = readSheetAsObjects_(ss, 'Suppliers');
  const skuMaster = readSheetAsObjects_(ss, 'SkuMaster').map((s) => ({
    ...s,
    unitPrice: Number(s.unitPrice) || 0,
    shelfLifeDays: Number(s.shelfLifeDays) || 365,
    minStock: Number(s.minStock) || 0
  }));
  const vendorEvaluations = readSheetAsObjects_(ss, 'VendorEvaluations');
  const employeeCategories = readSheetAsObjects_(ss, 'EmployeeCategories');
  const employees = readSheetAsObjects_(ss, 'Employees');
  const assets = readSheetAsObjects_(ss, 'Assets').map((a) => ({
    ...a,
    purchaseValue: Number(a.purchaseValue) || 0
  }));
  const sopDocuments = readSheetAsObjects_(ss, 'SopDocuments');
  const rackTransfers = readSheetAsObjects_(ss, 'RackTransfers');
  const openingStockRequests = readSheetAsObjects_(ss, 'OpeningStockRequests');
  const materialCategories = readSheetAsObjects_(ss, 'MaterialCategories').map((c) => ({
    ...c,
    defaultShelfLifeDays: Number(c.defaultShelfLifeDays) || 365,
    isCore: c.isCore === true || String(c.isCore).toUpperCase() === 'TRUE'
  }));
  const warehouseCategories = readSheetAsObjects_(ss, 'WarehouseCategories').map((w) => ({
    ...w,
    capacityPallets: Number(w.capacityPallets) || 0
  }));
  const racks = readSheetAsObjects_(ss, 'Racks').map((r) => ({
    ...r,
    maxVolM3: Number(r.maxVolM3) || 4.5,
    maxPallets: Number(r.maxPallets) || 2
  }));
  const inventory = readSheetAsObjects_(ss, 'Inventory').map((it) => ({
    ...it,
    qtyPcs: Number(it.qtyPcs) || 0,
    pcsPerBox: Number(it.pcsPerBox) || 1,
    boxesPerPallet: Number(it.boxesPerPallet) || 40,
    unitVolM3: Number(it.unitVolM3) || 0.005,
    unitPrice: Number(it.unitPrice) || 0
  }));
  const supplierReceipts = readSheetAsObjects_(ss, 'SupplierReceipts').map((sr) => ({
    ...sr,
    sjQty: Number(sr.sjQty) || 0,
    receivedQty: Number(sr.receivedQty) || 0,
    unitPrice: Number(sr.unitPrice) || 0
  }));
  const warehouseTransfers = readSheetAsObjects_(ss, 'WarehouseTransfers').map((wt) => ({
    ...wt,
    unitPrice: Number(wt.unitPrice) || 0,
    qtySent: Number(wt.qtySent) || 0,
    qtyReceived: wt.qtyReceived !== '' && wt.qtyReceived !== null ? Number(wt.qtyReceived) : null,
    discrepancyQty: Number(wt.discrepancyQty) || 0
  }));
  const stockAdjustments = readSheetAsObjects_(ss, 'StockAdjustments').map((sa) => ({
    ...sa,
    qtyDelta: Number(sa.qtyDelta) || 0
  }));
  const stockOpnames = readSheetAsObjects_(ss, 'StockOpnames').map((so) => ({
    ...so,
    items: safeJsonParse_(so.itemsJson, []),
    totalVarianceUnit: Number(so.totalVarianceUnit) || 0,
    totalVarianceValue: Number(so.totalVarianceValue) || 0
  }));
  const bongkarMuat = readSheetAsObjects_(ss, 'BongkarMuat').map((bm) => ({
    ...bm,
    koliQty: Number(bm.koliQty) || 0,
    durationMins: bm.durationMins !== '' && bm.durationMins !== null ? Number(bm.durationMins) : null
  }));
  const cycleCounts = readSheetAsObjects_(ss, 'CycleCounts').map((cc) => ({
    ...cc,
    systemQty: Number(cc.systemQty) || 0,
    physicalQty: Number(cc.physicalQty) || 0,
    variance: Number(cc.variance) || 0,
    unitPrice: Number(cc.unitPrice) || 0
  }));
  const deliveryOrders = readSheetAsObjects_(ss, 'DeliveryOrders').map((d) => Object.assign({}, d, {
    deliveryStatus: d.deliveryStatus || (safeJsonParse_(d.suratJalanJson, null) ? 'DALAM_PERJALANAN' : 'BELUM_DIKIRIM'),
    findingNotes: d.findingNotes || '',
    items: safeJsonParse_(d.itemsJson, d.items || []),
    suratJalan: safeJsonParse_(d.suratJalanJson, d.suratJalan || null)
  }));
  const archivedDeliveryOrders = readSheetAsObjects_(ss, 'ArchivedDeliveryOrders');
  const ledger = readSheetAsObjects_(ss, 'Ledger').map((l) => ({
    ...l,
    delta: Number(l.delta) || 0
  }));
  const systemLogs = readSheetAsObjects_(ss, 'SystemLogs');
  const notifications = readSheetAsObjects_(ss, 'Notifications').map((n) => ({
    id: n.id,
    targetRoles: safeJsonParse_(n.targetRolesJson, ['SUPER_ADMIN']),
    title: n.title,
    message: n.message,
    menu: n.menu,
    time: n.time,
    read: n.read === true || String(n.read).toUpperCase() === 'TRUE',
    severity: n.severity || 'blue'
  }));

  return {
    users, companySettings, recipientCompanies, suppliers, skuMaster, employeeCategories, employees,
    assets, vendorEvaluations, sopDocuments, materialCategories, warehouseCategories, racks, inventory,
    rackTransfers, openingStockRequests, archivedDeliveryOrders,
    supplierReceipts, warehouseTransfers, stockAdjustments, stockOpnames,
    bongkarMuat, cycleCounts, deliveryOrders, ledger, systemLogs, notifications
  };
}

function writeFullDatabaseState_(data) {
  if (!data || typeof data !== 'object') return;
  const ss = SpreadsheetApp.openById(getSpreadsheetId_());
  ensureAllSheetsExist_(ss);

  if (Array.isArray(data.users) && data.users.length > 0) overwriteSheetRows_(ss, 'Users', data.users);
  if (data.companySettings && typeof data.companySettings === 'object') overwriteSheetRows_(ss, 'CompanySettings', [data.companySettings]);
  if (Array.isArray(data.recipientCompanies)) overwriteSheetRows_(ss, 'RecipientCompanies', data.recipientCompanies);
  if (Array.isArray(data.suppliers)) overwriteSheetRows_(ss, 'Suppliers', data.suppliers);
  if (Array.isArray(data.skuMaster)) overwriteSheetRows_(ss, 'SkuMaster', data.skuMaster);
  if (Array.isArray(data.vendorEvaluations)) overwriteSheetRows_(ss, 'VendorEvaluations', data.vendorEvaluations);
  if (Array.isArray(data.employeeCategories)) overwriteSheetRows_(ss, 'EmployeeCategories', data.employeeCategories);
  if (Array.isArray(data.employees)) overwriteSheetRows_(ss, 'Employees', data.employees);
  if (Array.isArray(data.assets)) overwriteSheetRows_(ss, 'Assets', data.assets);
  if (Array.isArray(data.sopDocuments)) overwriteSheetRows_(ss, 'SopDocuments', data.sopDocuments);
  if (Array.isArray(data.materialCategories)) overwriteSheetRows_(ss, 'MaterialCategories', data.materialCategories);
  if (Array.isArray(data.warehouseCategories)) overwriteSheetRows_(ss, 'WarehouseCategories', data.warehouseCategories);
  if (Array.isArray(data.racks)) {
    const cleanRacks = data.racks.map((r) => Object.assign({}, r, {
      code: String(r.code || '').trim().toUpperCase(),
      zone: r.zone || 'DRY',
      warehouseCategoryId: r.warehouseCategoryId || 'WH-ALL',
      aisle: r.aisle || 'A01',
      rack: r.rack || 'R01',
      level: r.level || 'L01',
      bin: r.bin || 'B01',
      maxVolM3: Number(r.maxVolM3) || 4.5,
      maxPallets: Number(r.maxPallets) || 2
    }));
    overwriteSheetRows_(ss, 'Racks', cleanRacks);
  }
  if (Array.isArray(data.inventory)) overwriteSheetRows_(ss, 'Inventory', data.inventory);
  if (Array.isArray(data.rackTransfers)) overwriteSheetRows_(ss, 'RackTransfers', data.rackTransfers);
  if (Array.isArray(data.supplierReceipts)) overwriteSheetRows_(ss, 'SupplierReceipts', data.supplierReceipts);
  if (Array.isArray(data.warehouseTransfers)) overwriteSheetRows_(ss, 'WarehouseTransfers', data.warehouseTransfers);
  if (Array.isArray(data.stockAdjustments)) overwriteSheetRows_(ss, 'StockAdjustments', data.stockAdjustments);
  if (Array.isArray(data.stockOpnames)) {
    const flatSo = data.stockOpnames.map((so) => ({
      ...so,
      itemsJson: JSON.stringify(so.items || [])
    }));
    overwriteSheetRows_(ss, 'StockOpnames', flatSo);
  }
  if (Array.isArray(data.openingStockRequests)) overwriteSheetRows_(ss, 'OpeningStockRequests', data.openingStockRequests);
  if (Array.isArray(data.bongkarMuat)) overwriteSheetRows_(ss, 'BongkarMuat', data.bongkarMuat);
  if (Array.isArray(data.cycleCounts)) overwriteSheetRows_(ss, 'CycleCounts', data.cycleCounts);
  if (Array.isArray(data.deliveryOrders)) {
    const flatDo = data.deliveryOrders.map((d) => Object.assign({}, d, {
      id: d.id,
      customer: d.customer,
      destination: d.destination,
      recipientLogo: d.recipientLogo || '',
      priority: d.priority,
      createdAt: d.createdAt,
      deliveryStatus: d.deliveryStatus || (d.suratJalan ? 'DALAM_PERJALANAN' : 'BELUM_DIKIRIM'),
      findingNotes: d.findingNotes || '',
      itemsJson: JSON.stringify(d.items || []),
      suratJalanJson: d.suratJalan ? JSON.stringify(d.suratJalan) : ''
    }));
    overwriteSheetRows_(ss, 'DeliveryOrders', flatDo);
  }
  if (Array.isArray(data.archivedDeliveryOrders)) overwriteSheetRows_(ss, 'ArchivedDeliveryOrders', data.archivedDeliveryOrders);
  if (Array.isArray(data.ledger)) overwriteSheetRows_(ss, 'Ledger', data.ledger);
  if (Array.isArray(data.systemLogs)) overwriteSheetRows_(ss, 'SystemLogs', data.systemLogs);
  if (Array.isArray(data.notifications)) {
    const flatNotif = data.notifications.map((n) => ({
      id: n.id,
      targetRolesJson: JSON.stringify(n.targetRoles || ['SUPER_ADMIN']),
      title: n.title,
      message: n.message,
      menu: n.menu,
      time: n.time,
      read: Boolean(n.read),
      severity: n.severity || 'blue'
    }));
    overwriteSheetRows_(ss, 'Notifications', flatNotif);
  }
}

function readSheetAsObjects_(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  const expectedHeaders = DB_SCHEMA[sheetName];
  if (!expectedHeaders || lastRow < 2 || lastCol < 1) return [];

  const tz = ss.getSpreadsheetTimeZone() || 'Asia/Jakarta';
  const actualHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map((h) => String(h || '').trim());
  const values = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();

  return values.map(function(row) {
    const obj = {};
    expectedHeaders.forEach((h) => { obj[h] = ''; });
    actualHeaders.forEach(function(h, idx) {
      if (!h) return;
      let val = row[idx];
      if (sheetName === 'Users' && ['empCode', 'username', 'password'].indexOf(h) !== -1) {
        obj[h] = val === undefined || val === null ? '' : String(val);
        return;
      }
      if (val instanceof Date) {
        const isTs = h === 'timestamp' || h === 'createdAt' || h === 'reviewedAt' || h === 'receivedAt' || h === 'resolvedAt';
        val = Utilities.formatDate(val, tz, isTs ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd');
      }
      obj[h] = typeof val === 'string' && /^[\[{]/.test(val.trim())
        ? safeJsonParse_(val, val)
        : (val !== undefined && val !== null ? val : '');
    });
    return obj;
  });
}

function overwriteSheetRows_(ss, sheetName, objectsArray) {
  let sheet = ss.getSheetByName(sheetName);
  const schemaHeaders = DB_SCHEMA[sheetName];
  if (!schemaHeaders) return;
  if (!sheet) sheet = ss.insertSheet(sheetName);
  const existingHeaders = sheet.getLastColumn()
    ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map((h) => String(h || '').trim()).filter(Boolean)
    : [];
  const existingRows = sheet.getLastRow() > 1 && existingHeaders.length
    ? sheet.getRange(2, 1, sheet.getLastRow() - 1, existingHeaders.length).getValues()
    : [];
  const existingHeaderIndexes = {};
  existingHeaders.forEach((header, index) => { existingHeaderIndexes[header] = index; });
  const objectHeaders = (objectsArray || []).reduce((all, row) => all.concat(Object.keys(row || {})), []);
  const headers = schemaHeaders.concat(existingHeaders, objectHeaders).filter((header, index, list) => header && list.indexOf(header) === index);
  const existingRowsByKey = {};
  existingRows.forEach((row) => {
    const keyIndex = ['id', 'code', 'sku', 'empCode'].find((key) => existingHeaderIndexes[key] !== undefined);
    if (keyIndex) {
      const value = row[existingHeaderIndexes[keyIndex]];
      if (value !== '' && value !== undefined && value !== null) existingRowsByKey[keyIndex + ':' + value] = row;
    }
  });
  sheet.clearContents();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  if (!objectsArray || objectsArray.length === 0) return;
  const matrix = objectsArray.map((obj) => {
    const keyIndex = ['id', 'code', 'sku', 'empCode'].find((key) => obj[key] !== undefined && obj[key] !== null && obj[key] !== '');
    const existing = keyIndex ? existingRowsByKey[keyIndex + ':' + obj[keyIndex]] : null;
    return headers.map((h) => {
    let v = obj[h];
    if (v === undefined && existing && existingHeaderIndexes[h] !== undefined) v = existing[existingHeaderIndexes[h]];
    if (v === undefined || v === null) return '';
    if (sheetName === 'Users' && ['empCode', 'username', 'password'].indexOf(h) !== -1) return String(v);
    if (typeof v === 'object') return JSON.stringify(v);
    const s = String(v);
    return s.length > 48000 ? s.slice(0, 48000) : v;
    });
  });
  if (sheetName === 'Users') {
    ['empCode', 'username', 'password'].forEach((header) => {
      sheet.getRange(2, headers.indexOf(header) + 1, matrix.length, 1).setNumberFormat('@');
    });
  }
  sheet.getRange(2, 1, matrix.length, headers.length).setValues(matrix);
}

function safeJsonParse_(str, fallback) {
  if (!str) return fallback;
  try { return typeof str === 'object' ? str : JSON.parse(str); } catch (e) { return fallback; }
}

function jsonResponse_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}