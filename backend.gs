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
  ReturnReceipts: ['receiptJson'],
  PalletLabelBatches: ['batchJson'],
  WarehouseLayouts: ['layoutJson'],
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

function apiCall(action, payload, token) {
  return executeAction_(action, payload || {}, token);
}

function authDigest_(value) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(value)));
}

function authUsers_() {
  const ss = SpreadsheetApp.openById(getSpreadsheetId_());
  if (!ss.getSheetByName('Users')) throw new Error('Tabel Users tidak ditemukan.');
  return readSheetAsObjects_(ss, 'Users');
}

function publicAuthUser_(user) {
  const result = {};
  DB_SCHEMA.Users.forEach(function(key) {
    if (key !== 'password' && user[key] !== undefined) result[key] = user[key];
  });
  return result;
}

function authVersionKey_(id) {
  return 'AUTH_VERSION_' + authDigest_(id);
}

function invalidateUserSessions_(id) {
  PropertiesService.getScriptProperties().setProperty(authVersionKey_(id), Utilities.getUuid());
}

// Login attempts must be serialized with the script lock.
function loginUser_(identifier, password) {
  const login = String(identifier || '').trim().toLowerCase();
  const secret = String(password === undefined || password === null ? '' : password);
  if (!login || login.length > 200 || !secret || secret.length > 1000) throw new Error('Username atau kata sandi salah.');
  const matches = authUsers_().filter(function(user) {
    return String(user.username || '').trim().toLowerCase() === login || String(user.empCode || '').trim().toLowerCase() === login;
  });
  const user = matches.length === 1 ? matches[0] : null;
  const properties = PropertiesService.getScriptProperties();
  const failureKey = 'AUTH_FAIL_' + authDigest_(user ? user.id : '_unknown');
  const now = Date.now();
  const saved = properties.getProperty(failureKey);
  let failures = saved ? JSON.parse(saved) : { count: 0, until: 0 };
  if (failures.until <= now) failures = { count: 0, until: 0 };
  if (failures.count >= 5) throw new Error('Terlalu banyak percobaan masuk. Coba lagi setelah 15 menit.');
  if (!user || !user.id || user.status !== 'ACTIVE' || user.password === '' ||
      user.password === undefined || user.password === null || authDigest_(user.password) !== authDigest_(secret)) {
    failures.count++;
    if (!failures.until) failures.until = now + 15 * 60 * 1000;
    properties.setProperty(failureKey, JSON.stringify(failures));
    throw new Error('Username atau kata sandi salah.');
  }
  properties.deleteProperty(failureKey);
  const token = Utilities.getUuid() + '.' + Utilities.getUuid();
  const expiresAt = now + 6 * 60 * 60 * 1000;
  CacheService.getScriptCache().put('AUTH_' + authDigest_(token), JSON.stringify({
    userId: String(user.id), passwordDigest: authDigest_(user.password),
    version: properties.getProperty(authVersionKey_(user.id)) || '', expiresAt: expiresAt
  }), 6 * 60 * 60);
  return { ok: true, token: token, user: publicAuthUser_(user), expiresAt: expiresAt };
}

function requireAuthenticatedUser_(token) {
  if (typeof token !== 'string' || !/^[0-9a-f-]{36}\.[0-9a-f-]{36}$/i.test(token)) throw new Error('Sesi telah berakhir. Silakan login kembali.');
  const cached = CacheService.getScriptCache().get('AUTH_' + authDigest_(token));
  if (!cached) throw new Error('Sesi telah berakhir. Silakan login kembali.');
  const session = JSON.parse(cached);
  if (!session.expiresAt || session.expiresAt <= Date.now()) throw new Error('Sesi telah berakhir. Silakan login kembali.');
  const matches = authUsers_().filter(function(user) { return String(user.id) === session.userId; });
  const user = matches.length === 1 ? matches[0] : null;
  if (!user || user.status !== 'ACTIVE' || user.password === '' || user.password === undefined ||
      user.password === null || authDigest_(user.password) !== session.passwordDigest ||
      (PropertiesService.getScriptProperties().getProperty(authVersionKey_(session.userId)) || '') !== session.version) {
    throw new Error('Sesi telah berakhir. Silakan login kembali.');
  }
  return user;
}

function revokeAuthenticatedSession_(token) {
  if (typeof token !== 'string' || !/^[0-9a-f-]{36}\.[0-9a-f-]{36}$/i.test(token)) throw new Error('Sesi tidak valid.');
  CacheService.getScriptCache().remove('AUTH_' + authDigest_(token));
}

function writeUserAccount_(user, create) {
  const ss = SpreadsheetApp.openById(getSpreadsheetId_());
  const sheet = ss.getSheetByName('Users');
  if (!sheet || sheet.getLastRow() < 1) throw new Error('Tabel Users tidak ditemukan.');
  let headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function(value) { return String(value || '').trim(); });
  if (headers.indexOf('id') === -1) throw new Error('Struktur tabel Users tidak valid.');
  const missing = DB_SCHEMA.Users.filter(function(key) { return headers.indexOf(key) === -1; });
  if (missing.length) {
    sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]);
    headers = headers.concat(missing);
  }
  const last = sheet.getLastRow();
  const range = last > 1 ? sheet.getRange(2, 1, last - 1, headers.length) : null;
  const rows = range ? range.getValues() : [];
  const formulas = range ? range.getFormulas() : [];
  const idIndex = headers.indexOf('id');
  const indexes = [];
  rows.forEach(function(row, index) { if (String(row[idIndex]) === String(user.id)) indexes.push(index); });
  if ((create && indexes.length) || (!create && indexes.length !== 1)) throw new Error('Akun tidak ditemukan atau ID akun tidak unik.');
  const row = create ? headers.map(function() { return ''; }) : rows[indexes[0]].slice();
  if (!create) formulas[indexes[0]].forEach(function(formula, index) { if (formula) row[index] = formula; });
  DB_SCHEMA.Users.forEach(function(key) {
    if (!Object.prototype.hasOwnProperty.call(user, key)) return;
    const value = user[key];
    if (typeof value === 'string' && (value.length > 48000 || value.charAt(0) === '=')) throw new Error('Data akun tidak valid.');
    row[headers.indexOf(key)] = Array.isArray(value) ? JSON.stringify(value) : value;
  });
  const rowNumber = create ? last + 1 : indexes[0] + 2;
  ['empCode', 'username', 'password'].forEach(function(key) {
    sheet.getRange(rowNumber, headers.indexOf(key) + 1).setNumberFormat('@');
  });
  sheet.getRange(rowNumber, 1, 1, headers.length).setValues([row]);
}

function validateUserAccount_(user, users) {
  if (!user.name || !user.username || !user.empCode || !user.password ||
      ['SUPER_ADMIN', 'KEPALA_GUDANG', 'ADMIN_LOGISTIK', 'STAFF_GUDANG', 'SECURITY_GATE'].indexOf(user.role) === -1 ||
      ['ACTIVE', 'INACTIVE'].indexOf(user.status) === -1 || !Array.isArray(user.accessMenuIds)) {
    throw new Error('Data akun tidak lengkap atau tidak valid.');
  }
  const identifiers = [user.username, user.empCode].map(function(value) { return String(value).trim().toLowerCase(); });
  if (users.some(function(other) {
    if (String(other.id) === String(user.id)) return false;
    return [other.username, other.empCode].some(function(value) {
      return identifiers.indexOf(String(value || '').trim().toLowerCase()) !== -1;
    });
  })) throw new Error('Username atau ID karyawan sudah digunakan.');
  if (user.accessMenuIds.some(function(value) { return typeof value !== 'string'; })) throw new Error('Hak akses menu tidak valid.');
}

function saveUserAccount_(actor, input) {
  if (!actor || actor.role !== 'SUPER_ADMIN') throw new Error('Hanya Super Admin yang dapat mengelola akun.');
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Data akun tidak valid.');
  const users = authUsers_();
  const id = String(input.id || '');
  const matches = id ? users.filter(function(user) { return String(user.id) === id; }) : [];
  if (id && matches.length !== 1) throw new Error('Akun tidak ditemukan atau ID akun tidak unik.');
  const previous = matches[0];
  const user = Object.assign({}, previous || {}, {
    id: id || 'USR-' + Utilities.getUuid(),
    name: String(input.name || '').trim(),
    username: String(input.username || '').trim().toLowerCase(),
    empCode: String(input.empCode || '').trim().toUpperCase(),
    title: String(input.title || ''),
    role: String(input.role || ''),
    assignedWarehouse: String(input.assignedWarehouse || ''),
    status: String(input.status || ''),
    email: String(input.email || '').trim().toLowerCase(),
    accessMenuIds: input.accessMenuIds,
    menuAccessVersion: input.menuAccessVersion
  });
  if (input.password) user.password = String(input.password);
  if ((!previous || input.password) && String(user.password || '').length < 4) throw new Error('Password minimal 4 karakter.');
  if (!previous) user.avatarUrl = '';
  if (previous && previous.role === 'SUPER_ADMIN' && previous.status === 'ACTIVE' &&
      (user.role !== 'SUPER_ADMIN' || user.status !== 'ACTIVE') &&
      !users.some(function(item) { return item.id !== previous.id && item.role === 'SUPER_ADMIN' && item.status === 'ACTIVE'; })) {
    throw new Error('Setidaknya satu Super Admin aktif harus tersedia.');
  }
  validateUserAccount_(user, users);
  if (previous && input.password && String(previous.password) !== String(user.password)) invalidateUserSessions_(user.id);
  writeUserAccount_(user, !previous);
  return user;
}

function updateOwnAccount_(actor, input) {
  const user = Object.assign({}, actor);
  if (Object.prototype.hasOwnProperty.call(input, 'name')) user.name = String(input.name || '').trim();
  if (Object.prototype.hasOwnProperty.call(input, 'username')) user.username = String(input.username || '').trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(input, 'avatarUrl')) user.avatarUrl = String(input.avatarUrl || '');
  if (Object.prototype.hasOwnProperty.call(input, 'password')) {
    user.password = String(input.password || '');
    if (user.password.length < 4) throw new Error('Password minimal 4 karakter.');
  }
  const validationUser = Object.assign({}, user, {
    accessMenuIds: Array.isArray(user.accessMenuIds) ? user.accessMenuIds : []
  });
  validateUserAccount_(validationUser, authUsers_());
  if (Object.prototype.hasOwnProperty.call(input, 'password') && String(actor.password) !== String(user.password)) invalidateUserSessions_(user.id);
  writeUserAccount_(user, false);
  return user;
}

function deleteUserAccount_(actor, id) {
  if (!actor || actor.role !== 'SUPER_ADMIN') throw new Error('Hanya Super Admin yang dapat mengelola akun.');
  id = String(id || '');
  if (!id || id === String(actor.id) || id === 'USR-SA-00') throw new Error('Akun ini tidak dapat dihapus.');
  const ss = SpreadsheetApp.openById(getSpreadsheetId_());
  const sheet = ss.getSheetByName('Users');
  if (!sheet || sheet.getLastRow() < 2) throw new Error('Akun tidak ditemukan.');
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const idColumn = headers.indexOf('id') + 1;
  if (!idColumn) throw new Error('Struktur tabel Users tidak valid.');
  const matches = sheet.getRange(2, idColumn, sheet.getLastRow() - 1, 1).getValues().reduce(function(result, row, index) {
    if (String(row[0]) === id) result.push(index + 2);
    return result;
  }, []);
  if (matches.length !== 1) throw new Error('Akun tidak ditemukan atau ID akun tidak unik.');
  invalidateUserSessions_(id);
  sheet.deleteRow(matches[0]);
}

function rejectSheetFormulas_(value) {
  if (typeof value === 'string') {
    if (value.trimStart().charAt(0) === '=') throw new Error('Data tidak boleh diawali tanda = karena dapat menjadi rumus Spreadsheet.');
    return;
  }
  if (Array.isArray(value)) {
    value.forEach(rejectSheetFormulas_);
  } else if (value && typeof value === 'object') {
    Object.keys(value).forEach(function(key) {
      rejectSheetFormulas_(key);
      rejectSheetFormulas_(value[key]);
    });
  }
}

function executeAction_(action, payload, token) {
  let lock = null;
  let locked = false;
  try {
    let actor = null;
    if (action !== 'login') actor = requireAuthenticatedUser_(token);
    if (action === 'getTeamMessages') {
      const sheet = SpreadsheetApp.openById(getSpreadsheetId_()).getSheetByName('TeamMessages');
      if (sheet) return { ok: true, messages: listTeamMessages_(payload.limit, sheet) };
    }
    if (action === 'getPalletLabelBatches') {
      const sheet = SpreadsheetApp.openById(getSpreadsheetId_()).getSheetByName('PalletLabelBatches');
      if (sheet && sheet.getLastRow() > 0) return { ok: true, batches: readPalletLabelBatches_(sheet) };
    }
    if (action === 'getReturnReceipts') {
      requireReturnAccess_(actor);
      const sheet = SpreadsheetApp.openById(getSpreadsheetId_()).getSheetByName('ReturnReceipts');
      return { ok: true, receipts: sheet ? readReturnReceipts_(sheet) : [] };
    }
    if (action === 'generateSop') return generateSopViaGeminiServer_(payload);
    lock = LockService.getScriptLock();
    if (!lock.tryLock(action === 'savePalletLabelBatch' || action === 'getPalletLabelBatches' || action === 'archivePalletLabelBatch' || action === 'deletePalletLabelBatch' ? 5000 : 30000)) {
      return { ok: false, error: 'Database sedang digunakan. Silakan coba lagi.' };
    }
    locked = true;
    if (action !== 'login') actor = requireAuthenticatedUser_(token);
    switch (action) {
      case 'login':
        return loginUser_(payload.identifier, payload.password);
      case 'logout':
        revokeAuthenticatedSession_(token);
        return { ok: true };
      case 'getAllState':
        return { ok: true, data: readFullDatabaseState_() };
      case 'getTeamMessages':
        return { ok: true, messages: listTeamMessages_(payload.limit) };
      case 'sendTeamMessage':
        const message = Object.assign({}, payload.message, { senderId: actor.id, senderName: actor.name, readBy: [String(actor.id)] });
        rejectSheetFormulas_(message);
        const savedMessage = saveTeamMessage_(message);
        SpreadsheetApp.flush();
        return savedMessage;
      case 'markTeamMessagesRead':
        const readMessages = markTeamMessagesRead_(actor.id, payload.messageIds);
        SpreadsheetApp.flush();
        return readMessages;
      case 'getPalletLabelBatches':
        return { ok: true, batches: readPalletLabelBatches_() };
      case 'saveReturnReceipt':
        requireReturnAccess_(actor);
        return saveReturnReceipt_(actor, payload);
      case 'getReturnEvidence':
        requireReturnAccess_(actor);
        return getReturnEvidence_(payload);
      case 'getWarehouseLayouts':
        requireWarehouseLayoutAccess_(actor);
        const layoutSheet = SpreadsheetApp.openById(getSpreadsheetId_()).getSheetByName('WarehouseLayouts');
        return { ok: true, layouts: layoutSheet ? readWarehouseLayouts_(layoutSheet).map(function(layout) {
          return { id: layout.id, name: layout.name, width: layout.width, depth: layout.depth,
            revision: layout.revision, updatedAt: layout.updatedAt, updatedBy: layout.updatedBy };
        }) : [] };
      case 'getWarehouseLayout':
        requireWarehouseLayoutAccess_(actor);
        const existingLayoutSheet = SpreadsheetApp.openById(getSpreadsheetId_()).getSheetByName('WarehouseLayouts');
        const matches = existingLayoutSheet ? readWarehouseLayouts_(existingLayoutSheet).filter(function(layout) { return layout.id === payload.id; }) : [];
        if (matches.length !== 1) throw new Error('Layout tidak ditemukan atau tidak unik.');
        return { ok: true, layout: matches[0] };
      case 'saveWarehouseLayout':
        requireWarehouseLayoutAccess_(actor);
        const savedLayout = saveWarehouseLayout_(payload, actor);
        SpreadsheetApp.flush();
        return { ok: true, layout: savedLayout };
      case 'deleteWarehouseLayout':
        requireWarehouseLayoutAccess_(actor);
        deleteWarehouseLayout_(payload);
        SpreadsheetApp.flush();
        return { ok: true };
      case 'savePalletLabelBatch':
        const labelBatch = savePalletLabelBatch_(payload);
        SpreadsheetApp.flush();
        return labelBatch;
      case 'deletePalletLabelBatch':
        const deletedBatch = deletePalletLabelBatch_(String(payload.id || ''), actor);
        SpreadsheetApp.flush();
        return deletedBatch;
      case 'archivePalletLabelBatch':
        const archivedBatch = archivePalletLabelBatch_(String(payload.id || ''), actor);
        SpreadsheetApp.flush();
        return archivedBatch;
      case 'getUserPasswords':
        if (actor.role !== 'SUPER_ADMIN') throw new Error('Hanya Super Admin yang dapat melihat password akun.');
        const passwords = {};
        authUsers_().forEach(function(user) { if (user && user.id) passwords[String(user.id)] = String(user.password === undefined || user.password === null ? '' : user.password); });
        return { ok: true, passwords: passwords };
      case 'saveUser':
        const savedUser = saveUserAccount_(actor, payload.user);
        if (payload.user && String(payload.user.id) === String(actor.id) && payload.user.password) revokeAuthenticatedSession_(token);
        SpreadsheetApp.flush();
        return { ok: true, user: publicAuthUser_(savedUser) };
      case 'deleteUser':
        deleteUserAccount_(actor, payload.id);
        SpreadsheetApp.flush();
        return { ok: true };
      case 'updateOwnProfile':
        const ownUser = updateOwnAccount_(actor, payload);
        if (Object.prototype.hasOwnProperty.call(payload, 'password')) revokeAuthenticatedSession_(token);
        SpreadsheetApp.flush();
        return { ok: true, user: publicAuthUser_(ownUser) };
      case 'syncFullState':
        rejectSheetFormulas_(payload);
        writeFullDatabaseState_(payload);
        return { ok: true, syncedAt: new Date().toISOString() };
      case 'saveRacks':
        throw new Error('API penyimpanan rak lama tidak tersedia.');
      default:
        return { ok: false, error: 'Unknown API action: ' + action };
    }
  } catch (err) {
    return { ok: false, error: err.message, authRequired: err.message === 'Sesi telah berakhir. Silakan login kembali.' };
  } finally {
    if (locked) lock.releaseLock();
  }
}

function requireWarehouseLayoutAccess_(actor) {
  if (!actor || (actor.role !== 'SUPER_ADMIN' &&
      (!Array.isArray(actor.accessMenuIds) || actor.accessMenuIds.indexOf('warehouse-layout') === -1))) {
    throw new Error('Akses menu Layout Gudang diperlukan.');
  }
}

function warehouseLayoutSheet_() {
  const ss = SpreadsheetApp.openById(getSpreadsheetId_());
  let sheet = ss.getSheetByName('WarehouseLayouts');
  if (!sheet) sheet = ss.insertSheet('WarehouseLayouts');
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1).setValue('layoutJson');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readWarehouseLayouts_(sheet) {
  const last = sheet.getLastRow();
  if (!last) return [];
  if (String(sheet.getRange(1, 1).getValue()) !== 'layoutJson') throw new Error('Struktur sheet layout tidak valid.');
  if (last < 2) return [];
  return sheet.getRange(2, 1, last - 1, 1).getValues().map(function(row) {
    const layout = JSON.parse(String(row[0]));
    if (!layout || !layout.id || !Number.isInteger(layout.revision) || !Array.isArray(layout.objects)) {
      throw new Error('Data layout tidak valid. Hubungi administrator.');
    }
    return layout;
  });
}

function validateWarehouseLayoutObjects_(objects) {
  const allowedTypes = [
    'Rak', 'Pallet', 'Pilar', 'Garis', 'Marka_Kuning', 'Marka_Putih', 'Slot_Pallet',
    'Jalur_Dinamis', 'Pintu_Dinamis', 'Exit_Dinamis', 'Loading_Dinamis', 'Staging_Dinamis',
    'Pedestrian_Dinamis', 'Karantina_Dinamis', 'MHE_Dinamis', 'QC_Dinamis',
    'Panah_Dinamis', 'APAR', 'Hydrant', 'Zona_Dinamis', 'Teks',
    'Tiang_Besi', 'Meja_Kantor', 'Kursi_Kantor', 'Pintu_Toilet', 'Loker', 'Forklift',
    'Orang', 'Atap', 'Gerbang', 'Poster_APD', 'Poster_Evakuasi', 'Poster_Forklift',
    'Poster_Kebersihan', 'Wastafel', 'Kran', 'Selang', 'Handpallet', 'TV', 'CCTV',
    'Monitor', 'Meja_Meeting', 'Lemari', 'Printer', 'Tempat_Sampah', 'Toilet',
    'Mobil_CDD', 'Mobil_Bak', 'Truk_Engkel', 'Truk_Fuso', 'Truk_Tronton', 'Truk_Trailer',
    'Motor', 'Kipas_Angin', 'Exhaust_Hexos', 'AC_Dinding', 'AC_Standing', 'Pintu_Geser',
    'Lampu_Gudang', 'Lampu_Jalan', 'Dispenser', 'Galon', 'Rak_Sepatu', 'Kanopi', 'Batako',
    'Atap_Seng', 'Ventilator_Turbin', 'Oven', 'Meja_Stainless', 'Timbangan_Duduk',
    'Timbangan_Kecil', 'Mesin_Cold_Storage', 'Kompresor', 'Panel_Listrik', 'Pohon_Kurma',
    'Rumput', 'Sofa', 'Rak_Stacking', 'Box_Karton', 'Ikon_Kustom'
  ];
  const allowedFields = ['tipe', 'left', 'top', 'scaleX', 'scaleY', 'angle',
    'meter_p', 'meter_l', 'blok', 'level', 'zona', 'isLocked', 'tinggi', 'buka', 'isi', 'gambar'];
  objects.forEach(function(object) {
    if (!object || typeof object !== 'object' || Array.isArray(object) ||
        Object.keys(object).some(function(key) { return allowedFields.indexOf(key) === -1; }) ||
        (object.tinggi != null && (!Number.isFinite(object.tinggi) || object.tinggi < 0 || object.tinggi > 200)) ||
        (object.buka != null && typeof object.buka !== 'boolean') ||
        (object.isi != null && typeof object.isi !== 'boolean') ||
        (object.gambar != null && (typeof object.gambar !== 'string' || object.gambar.length > 8000 ||
          (object.gambar !== '' && !/^(data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+|https:\/\/[^\s"'<>]+)$/.test(object.gambar)))) ||
        typeof object.tipe !== 'string' || allowedTypes.indexOf(object.tipe) === -1 ||
        !Number.isFinite(object.left) || Math.abs(object.left) > 1000000 ||
        !Number.isFinite(object.top) || Math.abs(object.top) > 1000000 ||
        !Number.isFinite(object.scaleX) || object.scaleX <= 0 || object.scaleX > 10000 ||
        !Number.isFinite(object.scaleY) || object.scaleY <= 0 || object.scaleY > 10000 ||
        !Number.isFinite(object.angle) || Math.abs(object.angle) > 1000000 ||
        !Number.isFinite(object.meter_p) || !Number.isFinite(object.meter_l) ||
        (object.tipe === 'Teks' ? object.meter_p < 0 || object.meter_l < 0 :
          object.meter_p <= 0 || object.meter_l <= 0) ||
        object.meter_p * object.scaleX > 10000 || object.meter_l * object.scaleY > 10000 ||
        typeof object.blok !== 'string' || object.blok.length > 500 ||
        (typeof object.level !== 'string' && typeof object.level !== 'number') ||
        (typeof object.level === 'number' && !Number.isFinite(object.level)) ||
        String(object.level).length > 20 ||
        typeof object.zona !== 'string' || object.zona.length > 20 ||
        typeof object.isLocked !== 'boolean') {
      throw new Error('Elemen layout tidak valid. Periksa tipe, posisi, ukuran, dan label.');
    }
  });
}

// The caller authenticates the user and holds the script lock.
function saveWarehouseLayout_(payload, actor) {
  const input = payload && payload.layout;
  if (!input || typeof input !== 'object' || !/^LAY-[A-Za-z0-9-]{1,100}$/.test(String(input.id || '')) ||
      typeof input.name !== 'string' || !input.name.trim() || input.name.length > 120 ||
      (input.company != null && (typeof input.company !== 'string' || input.company.length > 120)) ||
      (input.pic != null && (typeof input.pic !== 'string' || input.pic.length > 120)) ||
      !Number.isFinite(input.width) || input.width < 1 || input.width > 300 ||
      !Number.isFinite(input.depth) || input.depth < 1 || input.depth > 300 ||
      !Number.isInteger(input.revision) || input.revision < 0 ||
      !Array.isArray(input.objects) || input.objects.length > 500) {
    throw new Error('Data layout tidak valid.');
  }
  validateWarehouseLayoutObjects_(input.objects);
  const layout = {
    id: input.id, name: input.name.trim(), company: input.company || '', pic: input.pic || '',
    width: input.width, depth: input.depth,
    objects: input.objects, revision: input.revision + 1,
    updatedAt: new Date().toISOString(), updatedBy: String(actor.id)
  };
  const serialized = JSON.stringify(layout);
  if (serialized.length > 45000) throw new Error('Layout terlalu besar untuk disimpan. Kurangi jumlah objek.');
  const sheet = warehouseLayoutSheet_();
  const layouts = readWarehouseLayouts_(sheet);
  const matches = layouts.filter(function(layout) { return layout.id === input.id; });
  if (matches.length > 1) throw new Error('ID layout tidak unik.');
  const current = matches[0];
  if ((current && input.revision !== current.revision) || (!current && input.revision !== 0)) {
    throw new Error('Layout sudah berubah di perangkat lain. Muat ulang sebelum menyimpan.');
  }
  if (current) sheet.getRange(layouts.indexOf(current) + 2, 1).setValue(serialized);
  else sheet.appendRow([serialized]);
  return layout;
}

// The caller authenticates the user and holds the script lock.
function deleteWarehouseLayout_(payload) {
  if (!payload || typeof payload.id !== 'string' || !Number.isInteger(payload.revision) || payload.revision < 1) {
    throw new Error('Permintaan hapus layout tidak valid.');
  }
  const sheet = warehouseLayoutSheet_();
  const layouts = readWarehouseLayouts_(sheet);
  const matches = layouts.filter(function(layout) { return layout.id === payload.id; });
  if (matches.length !== 1) throw new Error('Layout tidak ditemukan atau tidak unik.');
  if (matches[0].revision !== payload.revision) throw new Error('Layout sudah berubah di perangkat lain. Muat ulang sebelum menghapus.');
  sheet.deleteRow(layouts.indexOf(matches[0]) + 2);
}

function requireReturnAccess_(actor) {
  const defaultRoles = ['KEPALA_GUDANG', 'ADMIN_LOGISTIK', 'STAFF_GUDANG'];
  const access = Array.isArray(actor.accessMenuIds) ? actor.accessMenuIds : null;
  const hasDefault = defaultRoles.indexOf(actor.role) !== -1;
  const legacyGrant = Number(actor.menuAccessVersion || 0) < 3 && hasDefault;
  if (actor.role !== 'SUPER_ADMIN' &&
      !(access ? access.indexOf('inbound-supplier') !== -1 || legacyGrant : hasDefault)) {
    throw new Error('Akses penerimaan diperlukan untuk mencatat atau melihat retur.');
  }
}

function returnReceiptsSheet_() {
  const ss = SpreadsheetApp.openById(getSpreadsheetId_());
  let sheet = ss.getSheetByName('ReturnReceipts');
  if (!sheet) sheet = ss.insertSheet('ReturnReceipts');
  if (sheet.getLastRow() === 0) sheet.getRange(1, 1).setValue('receiptJson');
  if (String(sheet.getRange(1, 1).getValue()) !== 'receiptJson') {
    throw new Error('Struktur riwayat retur tidak valid.');
  }
  return sheet;
}

function readReturnReceipts_(existingSheet) {
  const sheet = existingSheet || returnReceiptsSheet_();
  const last = sheet.getLastRow();
  if (last && String(sheet.getRange(1, 1).getValue()) !== 'receiptJson') {
    throw new Error('Struktur riwayat retur tidak valid.');
  }
  if (last < 2) return [];
  return sheet.getRange(2, 1, last - 1, 1).getValues().map(function(row) {
    const receipt = JSON.parse(String(row[0]));
    if (!receipt || !receipt.id || !Array.isArray(receipt.items) || !Array.isArray(receipt.photos)) {
      throw new Error('Riwayat retur tidak valid. Hubungi administrator.');
    }
    return receipt;
  });
}

function returnEvidenceFolder_() {
  const properties = PropertiesService.getScriptProperties();
  let id = properties.getProperty('RETURN_EVIDENCE_FOLDER_ID');
  if (!id) {
    const folder = DriveApp.createFolder('NexusWMS - Bukti Penerimaan Retur');
    id = folder.getId();
    properties.setProperty('RETURN_EVIDENCE_FOLDER_ID', id);
    return folder;
  }
  return DriveApp.getFolderById(id);
}

function decodeReturnPhoto_(photo) {
  if (!photo || typeof photo.name !== 'string' || !photo.name.trim() || photo.name.length > 200 ||
      typeof photo.dataUrl !== 'string') throw new Error('Foto bukti tidak valid.');
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/i.exec(photo.dataUrl);
  if (!match || match[2].length > 2796204) throw new Error('Foto harus JPG, PNG, atau WebP dan maksimal 2 MB per file.');
  const bytes = Utilities.base64Decode(match[2]);
  if (!bytes.length || bytes.length > 2 * 1024 * 1024) throw new Error('Foto harus berukuran maksimal 2 MB per file.');
  const first = bytes.slice(0, 12).map(function(value) { return value & 255; });
  const type = match[1].toLowerCase();
  const valid = type === 'image/jpeg' ? first[0] === 255 && first[1] === 216 && first[2] === 255 :
    type === 'image/png' ? first.slice(0, 8).join(',') === '137,80,78,71,13,10,26,10' :
    first.slice(0, 4).join(',') === '82,73,70,70' && first.slice(8, 12).join(',') === '87,69,66,80';
  if (!valid) throw new Error('Isi foto tidak sesuai dengan jenis gambar.');
  return { name: photo.name.trim(), type: type, bytes: bytes };
}

function saveReturnReceipt_(actor, payload) {
  if (!payload || !/^RET-[A-Za-z0-9-]{1,100}$/.test(String(payload.id || ''))) throw new Error('ID retur tidak valid.');
  const requestHash = authDigest_(JSON.stringify(payload));
  const existing = readReturnReceipts_().filter(function(row) { return row.id === payload.id; });
  if (existing.length > 1) throw new Error('ID retur tidak unik. Hubungi administrator.');
  if (existing.length) {
    if (existing[0].requestHash !== requestHash) throw new Error('ID retur sudah digunakan untuk data berbeda.');
    return { ok: true, receipt: existing[0] };
  }
  const sj = String(payload.sj || '').trim();
  const receivedAt = String(payload.receivedAt || '');
  const parsedDate = new Date(receivedAt + ':00Z');
  if (!sj || sj.length > 150 || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(receivedAt) ||
      isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 16) !== receivedAt) {
    throw new Error('Nomor SJ dan tanggal terima yang valid wajib diisi.');
  }
  rejectSheetFormulas_({ sj: sj, detail: payload.detail || '' });
  const ss = SpreadsheetApp.openById(getSpreadsheetId_());
  const warehouses = readSheetAsObjects_(ss, 'WarehouseCategories').filter(function(row) { return !row.archivedAt; });
  const sender = warehouses.find(function(row) { return String(row.id) === String(payload.senderId); });
  const receiver = warehouses.find(function(row) { return String(row.id) === String(payload.receiverId); });
  if (!sender || !receiver) throw new Error('Pilih gudang pengirim dan penerima yang tersedia.');
  const master = readSheetAsObjects_(ss, 'SkuMaster').filter(function(row) { return !row.archivedAt; });
  if (!Array.isArray(payload.items) || !payload.items.length || payload.items.length > 100) throw new Error('Isi 1 sampai 100 baris SKU.');
  const conditions = ['Baik', 'Rusak', 'Kemasan Penyok', 'Kadaluarsa/ED Dekat'];
  const items = payload.items.map(function(item) {
    if (!item || typeof item !== 'object') throw new Error('Data baris SKU tidak valid.');
    const sku = master.find(function(row) { return String(row.sku) === String(item.sku); });
    const sjQty = item.sjQty, physicalQty = item.physicalQty;
    if (!sku || !Number.isFinite(sjQty) || !Number.isFinite(physicalQty) ||
        sjQty < 0 || physicalQty < 0 || sjQty > 1000000000 || physicalQty > 1000000000 ||
        Math.abs(sjQty * 1000000 - Math.round(sjQty * 1000000)) > 0.0001 ||
        Math.abs(physicalQty * 1000000 - Math.round(physicalQty * 1000000)) > 0.0001 ||
        conditions.indexOf(item.condition) === -1) throw new Error('SKU, jumlah, atau kondisi barang tidak valid.');
    return { sku: String(sku.sku), name: String(sku.name), uom: String(sku.uom || ''),
      sjQty: sjQty, physicalQty: physicalQty,
      difference: (Math.round(physicalQty * 1000000) - Math.round(sjQty * 1000000)) / 1000000,
      condition: item.condition };
  });
  const mismatch = items.some(function(item) { return item.difference !== 0 || item.condition !== 'Baik'; });
  const detail = mismatch ? String(payload.detail || '').trim() : '';
  const actions = mismatch && Array.isArray(payload.actions) ? payload.actions : [];
  const photos = mismatch && Array.isArray(payload.photos) ? payload.photos : [];
  const validActions = ['Revisi SJ', 'Pembuatan Berita Acara', 'Pengembalian Barang'];
  if (mismatch && (!detail || detail.length > 4000 || !actions.length || actions.some(function(action) {
    return validActions.indexOf(action) === -1;
  }) || !photos.length || photos.length > 5)) {
    throw new Error('Isi detail temuan, pilih tindak lanjut, dan lampirkan 1 sampai 5 foto bukti.');
  }
  const decoded = photos.map(decodeReturnPhoto_);
  const receipt = { id: payload.id, requestHash: requestHash, sj: sj, receivedAt: receivedAt,
    senderId: String(sender.id), senderName: String(sender.code || '') + ' - ' + String(sender.name || ''),
    receiverId: String(receiver.id), receiverName: String(receiver.code || '') + ' - ' + String(receiver.name || ''),
    status: mismatch ? 'Tidak Sesuai' : 'Sesuai', items: items, detail: detail, actions: actions,
    photos: [], createdBy: String(actor.id), createdByName: String(actor.name || ''), createdAt: new Date().toISOString() };
  const createdFiles = [];
  let attemptedAppend = false;
  try {
    if (decoded.length) {
      const folder = returnEvidenceFolder_();
      decoded.forEach(function(photo, index) {
        const digest = authDigest_(Utilities.base64Encode(photo.bytes));
        const fileName = payload.id + '-' + index + '-' + digest + '-' + photo.name;
        const matches = folder.getFilesByName(fileName);
        let file = matches.hasNext() ? matches.next() : null;
        if (file && (matches.hasNext() || file.getMimeType() !== photo.type ||
            authDigest_(Utilities.base64Encode(file.getBlob().getBytes())) !== digest)) {
          throw new Error('Foto bukti yang tersimpan sebelumnya tidak valid atau tidak unik.');
        }
        if (!file) {
          file = folder.createFile(Utilities.newBlob(photo.bytes, photo.type, fileName));
          createdFiles.push(file);
        }
        receipt.photos.push({ id: file.getId(), name: photo.name, type: photo.type });
      });
    }
    const json = JSON.stringify(receipt);
    if (json.length > 48000) throw new Error('Data retur terlalu besar untuk disimpan.');
    attemptedAppend = true;
    returnReceiptsSheet_().appendRow([json]);
    SpreadsheetApp.flush();
  } catch (error) {
    const cleanupErrors = [];
    if (!attemptedAppend) createdFiles.forEach(function(file) {
      try { file.setTrashed(true); } catch (cleanupError) { cleanupErrors.push(cleanupError.message); }
    });
    throw new Error('Penerimaan retur belum dapat dikonfirmasi: ' + error.message +
      (attemptedAppend ? ' Coba kirim ulang tanpa mengubah formulir.' : '') +
      (cleanupErrors.length ? ' Pembersihan foto gagal: ' + cleanupErrors.join('; ') : ''));
  }
  return { ok: true, receipt: receipt };
}

function getReturnEvidence_(payload) {
  const receipt = readReturnReceipts_().find(function(row) { return row.id === String(payload.receiptId || ''); });
  const photo = receipt && receipt.photos.find(function(item) { return item.id === String(payload.photoId || ''); });
  if (!photo) throw new Error('Foto bukti tidak ditemukan dalam riwayat retur.');
  const bytes = DriveApp.getFileById(photo.id).getBlob().getBytes();
  return { ok: true, name: photo.name, dataUrl: 'data:' + photo.type + ';base64,' + Utilities.base64Encode(bytes) };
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

// Caller must hold the script lock and authenticate the actor on the server.
function archivePalletLabelBatch_(id, actor) {
  if (!actor || actor.role !== 'SUPER_ADMIN' || !actor.id) {
    throw new Error('Hanya Super Admin yang dapat mengarsipkan label.');
  }
  const sheet = palletLabelSheet_();
  const batches = readPalletLabelBatches_(sheet);
  const matches = batches.filter(function(batch) { return batch.id === id; });
  if (matches.length !== 1) throw new Error('Riwayat label tidak ditemukan atau tidak unik.');
  const batch = matches[0];
  if (batch.archivedAt) return { ok: true, batch: batch };
  batch.archivedAt = new Date().toISOString();
  batch.archivedBy = String(actor.id);
  sheet.getRange(batches.indexOf(batch) + 2, 1).setValue(JSON.stringify(batch));
  return { ok: true, batch: batch };
}

// Caller must hold the script lock. Label history is print-only and never affects stock.
function deletePalletLabelBatch_(id, actor) {
  if (!actor || actor.role !== 'SUPER_ADMIN' || !actor.id) {
    throw new Error('Hanya Super Admin yang dapat menghapus riwayat label.');
  }
  const sheet = palletLabelSheet_();
  const batches = readPalletLabelBatches_(sheet);
  const matches = batches.filter(function(batch) { return batch.id === id; });
  if (matches.length !== 1) throw new Error('Riwayat label tidak ditemukan atau tidak unik.');
  const batch = matches[0];
  const rowNumber = batches.indexOf(batch) + 2;
  const remaining = batches.filter(function(item) { return item !== batch; });
  const successor = remaining.find(function(item) { return item.seriesId === batch.seriesId; });
  if (successor && batch.id === batch.seriesId) {
    batches.forEach(function(item, index) {
      if (item === batch || item.seriesId !== batch.seriesId) return;
      item.seriesId = successor.id;
      sheet.getRange(index + 2, 1).setValue(JSON.stringify(item));
    });
  }
  sheet.deleteRow(rowNumber);
  return { ok: true };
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
    ['sku', 'name', 'uom', 'status', 'warehouseId', 'warehouseName', 'checker', 'expiry', 'arrival', 'lastCheck', 'notes',
      'grCode', 'supplierName', 'rackCode'].forEach(function(key) {
      data[key] = String(source[key] || '').trim();
    });
    data.category = String(source.category || 'RM').trim().toUpperCase();
    data.qty = Number(source.qty);
    if (!data.sku || data.sku.length > 60 || !data.name || data.name.length > 100 ||
        !data.uom || data.uom.length > 20 || !data.warehouseId || data.warehouseId.length > 100 ||
        !data.warehouseName || data.warehouseName.length > 200 ||
        !data.checker || data.checker.length > 80 || data.notes.length > 150 ||
        ['RM', 'FG', 'PACKAGING_MATERIAL'].indexOf(data.category) === -1 ||
        data.grCode.length > 60 || data.supplierName.length > 120 || data.rackCode.length > 60 ||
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
    if (!series.some(function(batch) { return !batch.archivedAt; })) throw new Error('Semua kelompok label dalam seri ini sudah diarsipkan.');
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

  const users = readSheetAsObjects_(ss, 'Users').map(publicAuthUser_);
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