const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function setup() {
  const rows = [];
  let locked = false;
  const sheet = {
    getLastRow() { return rows.length; },
    getRange(row, col, count = 1) {
      return {
        getValue() { return (rows[row - 1] || [])[col - 1]; },
        getValues() { return rows.slice(row - 1, row - 1 + count); },
        setValue(value) { rows[row - 1] = [value]; }
      };
    },
    setFrozenRows() {},
    appendRow(row) { rows.push(Array.from(row)); },
    deleteRow(row) { rows.splice(row - 1, 1); }
  };
  let exists = false;
  const c = vm.createContext({
    SpreadsheetApp: { openById() { return {
      getSheetByName(name) { return name === 'WarehouseLayouts' && exists ? sheet : null; },
      insertSheet(name) { assert.equal(name, 'WarehouseLayouts'); exists = true; return sheet; }
    }; }, flush() {} },
    LockService: { getScriptLock() { return {
      tryLock() { if (locked) return false; locked = true; return true; },
      releaseLock() { locked = false; }
    }; } }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'backend.gs'), 'utf8'), c);
  c.getSpreadsheetId_ = () => 'test';
  c.requireAuthenticatedUser_ = token => {
    if (token === 'admin') return { id: 'admin', role: 'SUPER_ADMIN' };
    if (token === 'editor') return { id: 'editor', role: 'STAFF_GUDANG', accessMenuIds: ['warehouse-layout'] };
    if (token === 'denied') return { id: 'denied', role: 'STAFF_GUDANG', accessMenuIds: [] };
    throw new Error('Sesi telah berakhir. Silakan login kembali.');
  };
  return { c, rows };
}

test('shared layouts require menu access and protect concurrent edits', () => {
  const { c, rows } = setup();
  const layout = { id: 'LAY-1', name: 'Gudang', width: 40, depth: 25, revision: 0, objects: [] };
  assert.equal(c.apiCall('getWarehouseLayouts', {}, 'denied').ok, false);
  assert.equal(c.apiCall('saveWarehouseLayout', { layout }, 'denied').ok, false);
  assert.equal(c.apiCall('saveWarehouseLayout', { layout }).authRequired, true);
  const saved = c.apiCall('saveWarehouseLayout', { layout }, 'editor');
  assert.equal(saved.ok, true);
  assert.equal(saved.layout.revision, 1);
  assert.equal(saved.layout.updatedBy, 'editor');
  assert.equal(c.apiCall('getWarehouseLayouts', {}, 'admin').layouts.length, 1);
  assert.equal(c.apiCall('getWarehouseLayout', { id: layout.id }, 'editor').layout.name, 'Gudang');
  assert.match(c.apiCall('saveWarehouseLayout', { layout }, 'editor').error, /perangkat lain/);
  assert.match(c.apiCall('deleteWarehouseLayout', { id: layout.id, revision: 2 }, 'admin').error, /perangkat lain/);
  assert.equal(rows.length, 2);
  const next = { ...layout, name: 'Revisi', revision: 1 };
  assert.equal(c.apiCall('saveWarehouseLayout', { layout: next }, 'admin').layout.revision, 2);
  assert.equal(c.apiCall('deleteWarehouseLayout', { id: layout.id, revision: 2 }, 'denied').ok, false);
  assert.equal(c.apiCall('deleteWarehouseLayout', { id: layout.id, revision: 2 }, 'admin').ok, true);
  assert.equal(rows.length, 1);
});

test('layout save rejects invalid dimensions and oversized documents', () => {
  const { c } = setup();
  const layout = { id: 'LAY-1', name: 'Gudang', width: 40, depth: 25, revision: 0, objects: [] };
  const object = { tipe: 'Rak', left: 80, top: 80, scaleX: 1, scaleY: 1, angle: 0,
    meter_p: 1.2, meter_l: 1, blok: 'a'.repeat(500), level: '', zona: '', isLocked: false };
  assert.equal(c.apiCall('saveWarehouseLayout', { layout: { ...layout, width: -1 } }, 'admin').ok, false);
  assert.match(c.apiCall('saveWarehouseLayout', { layout: { ...layout, objects: Array(100).fill(object) } }, 'admin').error, /terlalu besar/);
});

test('shared layout validates the editor object schema before creating a sheet', () => {
  const { c, rows } = setup();
  const layout = { id: 'LAY-1', name: 'Gudang', width: 40, depth: 25, revision: 0, objects: [] };
  const obj = { tipe: 'Forklift', left: 80, top: 90, scaleX: 1, scaleY: 1, angle: 0,
    meter_p: 3, meter_l: 1.2, blok: '', level: '', zona: '', isLocked: false };
  for (const invalid of [
    { ...obj, tipe: 'Unknown' }, { ...obj, scaleX: 0 }, { ...obj, left: Infinity },
    { ...obj, meter_l: -1 }, { ...obj, blok: 'x'.repeat(501) }, { ...obj, isLocked: 'false' },
    { ...obj, extra: 'unexpected' }, { ...obj, meter_p: 10000, scaleX: 2 }
  ]) {
    assert.match(c.apiCall('saveWarehouseLayout', { layout: { ...layout, objects: [invalid] } }, 'editor').error, /Elemen layout tidak valid/);
    assert.equal(rows.length, 0);
  }
  const text = { ...obj, tipe: 'Teks', meter_p: 0, meter_l: 0, blok: 'Label' };
  assert.equal(c.apiCall('saveWarehouseLayout', { layout: { ...layout, objects: [obj, text] } }, 'editor').ok, true);
});

test('layout list treats names and IDs as data rather than executable markup', () => {
  const html = fs.readFileSync(path.join(__dirname, 'warehouse-layout.html'), 'utf8');
  const escape = html.match(/function escapeLayoutHtml\(value\) \{[\s\S]*?\n        \}/)[0];
  const list = html.match(/function muatDaftarLayout\(\) \{[\s\S]*?\n        \}/)[0];
  const rows = [], handlers = {};
  const tbody = { innerHTML: '', appendChild(row) { rows.push(row); } };
  let opened;
  const context = vm.createContext({
    document: {
      getElementById: () => tbody,
      createElement: () => ({ innerHTML: '', querySelector(selector) {
        return { addEventListener(event, callback) { handlers[selector] = callback; } };
      } })
    },
    panggilBackend(name, args, success) {
      success([{ nama_layout: '<img src=x onerror=alert(1)>', id_layout: "';alert(1);//", panjang: 10, lebar: 5 }]);
    },
    bukaLayout(id) { opened = id; }, hapusLayout() {}
  });
  vm.runInContext(escape + '\n' + list, context);
  context.muatDaftarLayout();
  assert.equal(rows.length, 1);
  assert.ok(rows[0].innerHTML.includes('&lt;img'));
  assert.ok(!rows[0].innerHTML.includes('<img'));
  assert.ok(!rows[0].innerHTML.includes('onclick='));
  handlers['[data-layout-open]']();
  assert.equal(opened, "';alert(1);//");
  assert.equal(context.escapeLayoutHtml('" onfocus="x'), '&quot; onfocus=&quot;x');
});

test('shared editor adapter persists metadata and rejects stale edits and deletes', async () => {
  const html = fs.readFileSync(path.join(__dirname, 'warehouse-layout.html'), 'utf8');
  const adapter = html.match(/function createWarehouseLayoutClient\(callApi\) \{[\s\S]*?\n        \}/)[0];
  const context = vm.createContext({});
  vm.runInContext(adapter, context);
  const { c } = setup();
  const api = async (action, payload) => c.apiCall(action, payload, 'editor');
  const first = context.createWarehouseLayoutClient(api);
  const second = context.createWarehouseLayoutClient(api);
  const header = { id_layout: 'LAY-1', nama_layout: 'Gudang', perusahaan: 'PT Contoh',
    pic: 'Tim', panjang: 40, lebar: 25 };
  const details = [['LAY-1', 'Forklift', 80, 90, 1, 1, 0, 3, 1.2, 'F-1', '', '', false]];
  assert.equal((await first('simpanLayoutLengkap', [header, details])).revision, 1);
  const loaded = await second('getLayoutBerdasarkanId', ['LAY-1']);
  assert.equal(loaded.header.perusahaan, 'PT Contoh');
  assert.equal(loaded.header.pic, 'Tim');
  assert.equal(loaded.details[0].tipe, 'Forklift');
  assert.equal((await first('simpanLayoutLengkap', [header, details])).revision, 2);
  await assert.rejects(second('simpanLayoutLengkap', [header, details]), /perangkat lain/);
  await assert.rejects(second('hapusLayoutTotal', ['LAY-1']), /perangkat lain/);
  assert.equal((await second('getDaftarLayout', [])).length, 1);
  await second('hapusLayoutTotal', ['LAY-1']);
  assert.equal((await first('getDaftarLayout', [])).length, 0);
  await assert.rejects(first('hapusLayoutTotal', ['LAY-unknown']), /Versi layout tidak diketahui/);
});

test('editor bridge accepts only its own frame and authorized layout operations', async () => {
  const source = fs.readFileSync(path.join(__dirname, 'app-operations.js'), 'utf8');
  const listener = source.match(/function handleWarehouseLayoutMessage\(event\) \{[\s\S]*?\n    \}/)[0];
  const messages = [], calls = [];
  const frameWindow = { postMessage(message) { messages.push(message); } };
  const frame = { contentWindow: frameWindow, dataset: {} };
  const state = { isAuthenticated: true, activeMenu: 'warehouse-layout', currentUserId: 'editor' };
  let toggles = 0;
  const context = vm.createContext({
    $: () => frame, state, getUser: () => ({}), canAccessMenu: () => true,
    toggleWarehouseLayoutExpanded() { toggles++; },
    callBackendApi(action, payload) { calls.push({ action, payload }); return Promise.resolve({ ok: true }); }
  });
  vm.runInContext(listener, context);
  const handler = context.handleWarehouseLayoutMessage;
  const request = { channel: 'wms-layout-request', id: 1, action: 'getWarehouseLayouts', payload: {} };
  handler({ source: {}, data: request });
  handler({ source: frameWindow, data: { ...request, action: 'syncFullState' } });
  handler({ source: {}, data: { channel: 'wms-layout-toggle-expanded' } });
  assert.equal(calls.length, 0);
  assert.equal(toggles, 0);
  handler({ source: frameWindow, data: { channel: 'wms-layout-toggle-expanded' } });
  assert.equal(toggles, 1);
  handler({ source: frameWindow, data: request });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.length, 1);
  assert.equal(messages[0].result.ok, true);
  handler({ source: frameWindow, data: { channel: 'wms-layout-dirty', dirty: true } });
  assert.equal(frame.dataset.dirty, 'true');
  state.isAuthenticated = false;
  handler({ source: frameWindow, data: { channel: 'wms-layout-toggle-expanded' } });
  assert.equal(toggles, 1);
  handler({ source: frameWindow, data: request });
  assert.match(messages[1].error, /Akses layout/);
  assert.equal(calls.length, 1);
});

test('expanded layout toggles without replacing the editor or clearing its draft', () => {
  const source = fs.readFileSync(path.join(__dirname, 'app-operations.js'), 'utf8');
  const toggle = source.match(/function toggleWarehouseLayoutExpanded\(\) \{[\s\S]*?\n    \}/)[0];
  const classes = new Set();
  const container = { classList: { toggle(name) {
    if (classes.has(name)) { classes.delete(name); return false; }
    classes.add(name); return true;
  } } };
  const messages = [];
  const frame = { dataset: { dirty: 'true' }, contentWindow: { postMessage(message) { messages.push(message); } } };
  const nodes = { 'warehouse-layout-container': container, 'warehouse-layout-frame': frame };
  const context = vm.createContext({ $: id => nodes[id] });
  vm.runInContext(toggle, context);
  context.toggleWarehouseLayoutExpanded();
  assert.equal(classes.has('expanded'), true);
  assert.equal(messages[0].channel, 'wms-layout-expanded');
  assert.equal(messages[0].expanded, true);
  context.toggleWarehouseLayoutExpanded();
  assert.equal(classes.has('expanded'), false);
  assert.equal(messages[1].expanded, false);
  assert.equal(nodes['warehouse-layout-frame'], frame);
  assert.equal(frame.dataset.dirty, 'true');
});

test('resizing the layout canvas keeps the same center and zoom', () => {
  const html = fs.readFileSync(path.join(__dirname, 'warehouse-layout.html'), 'utf8');
  const resize = html.match(/function resizeWarehouseCanvas\(\) \{[\s\S]*?\n        \}/)[0];
  const wrapper = { clientWidth: 1200, clientHeight: 800 };
  const canvas = {
    width: 800, height: 600, viewportTransform: [2, 0, 0, 2, -100, -50],
    setDimensions(size) { this.width = size.width; this.height = size.height; },
    setViewportTransform(transform) { this.viewportTransform = transform; },
    requestRenderAll() {}
  };
  const context = vm.createContext({ canvas, document: { getElementById: () => wrapper } });
  vm.runInContext(resize, context);
  context.resizeWarehouseCanvas();
  assert.equal(canvas.width, 1200);
  assert.equal(canvas.height, 800);
  assert.deepEqual(Array.from(canvas.viewportTransform), [2, 0, 0, 2, 100, 50]);
  wrapper.clientWidth = 0;
  context.resizeWarehouseCanvas();
  assert.equal(canvas.width, 1200);
});

test('paint line totals include scaled horizontal and vertical lines without rounding each item', () => {
  const html = fs.readFileSync(path.join(__dirname, 'warehouse-layout.html'), 'utf8');
  const functionText = html.match(/function rekapPanjangGarisCat\(objects\) \{[\s\S]*?\n        \}/)[0];
  const context = vm.createContext({});
  vm.runInContext(functionText, context);
  const totals = context.rekapPanjangGarisCat([
    { customTipe: 'Marka_Kuning', dataMeterP: 2.345, dataMeterL: 0.1, scaleX: 2, scaleY: 1, angle: 90 },
    { customTipe: 'Marka_Putih', dataMeterP: 0.15, dataMeterL: 3, scaleX: 1, scaleY: 2 },
    { customTipe: 'Marka_Putih', dataMeterP: 0.15, dataMeterL: 0.004 },
    { customTipe: 'Garis', dataMeterP: 100, dataMeterL: 0.2 }
  ]);
  assert.equal(totals.kuning, 4.69);
  assert.equal(totals.putih, 6.15);
  assert.equal(totals.total.toFixed(2), '10.84');
  assert.equal(context.rekapPanjangGarisCat([]).total, 0);
  assert.throws(() => context.rekapPanjangGarisCat([
    { customTipe: 'Marka_Kuning', dataMeterP: 'invalid', dataMeterL: 0.1 }
  ]), /tidak valid/);
});

test('3D report capture preserves the current view and resets a hidden view', () => {
  const html = fs.readFileSync(path.join(__dirname, 'warehouse-layout.html'), 'utf8');
  const functionText = html.match(/function captureWarehouse3d\(\) \{[\s\S]*?\n        \}/)[0];
  let hidden = false;
  let resets = 0;
  let captures = 0;
  const layout = { reset() { resets++; }, capture() { captures++; return '3d-image'; } };
  const THREE = { OrbitControls: function() {} };
  const context = vm.createContext({
    THREE, window: { THREE },
    document: { getElementById() { return { classList: { contains() { return hidden; } } }; } },
    layout3d: null, createLayout3d() { return layout; }
  });
  vm.runInContext(functionText, context);
  assert.equal(context.captureWarehouse3d(), '3d-image');
  assert.equal(resets, 0);
  hidden = true;
  assert.equal(context.captureWarehouse3d(), '3d-image');
  assert.equal(resets, 1);
  assert.equal(captures, 2);
  context.window.THREE = null;
  assert.throws(() => context.captureWarehouse3d(), /tidak tersedia/);
});

test('pallet objects survive serialization and history restore without inflating rack capacity', () => {
  const html = fs.readFileSync(path.join(__dirname, 'warehouse-layout.html'), 'utf8');
  const extract = name => html.match(new RegExp(`function ${name}\\([^\\n]*\\) \\{[\\s\\S]*?\\n        \\}`))[0];
  const catalog = html.match(/const ASSET_CATALOG = Object\.assign\(Object\.create\(null\), \{[\s\S]*?\n        \}\);/)[0];
  const types = html.match(/const LAYOUT_ELEMENT_TYPES = Object\.assign\(Object\.create\(null\), \{[\s\S]*?\n        \}\);/)[0];
  class Shape {
    constructor(...args) { Object.assign(this, args[args.length - 1]); }
  }
  class Group extends Shape {
    constructor(items, opts) { super(opts); this.items = items; }
    item(index) { return this.items[index]; }
  }
  const objects = [];
  const canvas = {
    width: 800, height: 600, viewportTransform: [1, 0, 0, 1, 0, 0],
    getObjects: () => objects, add: obj => objects.push(obj),
    remove: obj => objects.splice(objects.indexOf(obj), 1),
    setActiveObject() {}, discardActiveObject() {}, requestRenderAll() {}
  };
  const context = vm.createContext({
    canvas, fabric: { Rect: Shape, Text: Shape, Group }, modeKerja: 'edit',
    PIXEL_PER_METER: 40, WAREHOUSE_MARGIN_PX: 80,
    isRestoringHistory: false, updateTeksDinamis() {}, hitungSisaLuas() {}, updateHistoryButtons() {}, updateLayoutDirty() {}
  });
  vm.runInContext([catalog, types, 'Object.keys(ASSET_CATALOG).forEach(type => { LAYOUT_ELEMENT_TYPES[type] = type; });',
    extract('tambahElemen'), extract('serializeCanvasElements'),
    extract('restoreHistorySnapshot'), extract('getNamaTipeManusia'),
    extract('kumpulkanDataRincianElemen'), extract('hitungRekapitulasiLengkap')].join('\n'), context);
  context.tambahElemen('pallet', 1.2, 0.8);
  const saved = context.serializeCanvasElements();
  assert.equal(saved[0].tipe, 'Pallet');
  assert.equal(saved[0].meter_p, 1.2);
  assert.equal(saved[0].meter_l, 0.8);
  context.restoreHistorySnapshot(JSON.stringify(saved));
  assert.equal(objects.length, 1);
  assert.equal(objects[0].customTipe, 'Pallet');
  const items = context.kumpulkanDataRincianElemen();
  const summary = context.hitungRekapitulasiLengkap(items);
  assert.equal(items[0].namaTipe, 'Pallet visual');
  assert.equal(summary.categoryList[0].jumlah, 1);
  assert.equal(summary.totalPallet, 0);
  assert.equal(summary.luasStorage, 0);
  const assets = vm.runInContext('Object.entries(ASSET_CATALOG)', context);
  for (const [type, asset] of assets) context.tambahElemen(type, asset.p, asset.l);
  const roof = objects.find(obj => obj.customTipe === 'Atap');
  assert.equal(roof.left, 80);
  assert.equal(roof.top, 80);
  const all = context.serializeCanvasElements();
  assert.doesNotThrow(() => setup().c.validateWarehouseLayoutObjects_(all));
  context.restoreHistorySnapshot(JSON.stringify(all));
  assert.equal(objects.length, assets.length + 1);
  for (const [index, [type, asset]] of assets.entries()) {
    assert.equal(objects[index + 1].customTipe, type);
    assert.equal(objects[index + 1].dataMeterP, asset.p);
    assert.equal(context.getNamaTipeManusia(type), asset.label);
  }
});

test('3D rotate and pan modes do not switch back to 2D', () => {
  const html = fs.readFileSync(path.join(__dirname, 'warehouse-layout.html'), 'utf8');
  const functionText = html.match(/function setCanvasInteractionMode\(mode\) \{[\s\S]*?\n        \}/)[0];
  const nodes = {};
  const getNode = id => nodes[id] || (nodes[id] = {
    className: '', classList: { contains() { return false; }, toggle() {}, add() {}, remove() {} }
  });
  const switches = [], modes = [];
  const canvas = { selection: true, discardActiveObject() {}, requestRenderAll() {} };
  const context = vm.createContext({
    document: { getElementById: getNode }, canvas, modeKerja: 'edit',
    interactionMode: 'select', layout3d: { setMode(mode) { modes.push(mode); } },
    setLayoutView(view) { switches.push(view); }, hapusGarisUkur() {}
  });
  vm.runInContext(functionText, context);
  context.setCanvasInteractionMode('rotate');
  assert.equal(context.interactionMode, 'rotate');
  assert.equal(canvas.selection, false);
  assert.deepEqual(switches, []);
  context.setCanvasInteractionMode('pan');
  context.setCanvasInteractionMode('select');
  assert.equal(canvas.selection, true);
  assert.deepEqual(modes, ['rotate', 'pan', 'select']);
  context.setCanvasInteractionMode('measure');
  assert.deepEqual(switches, ['2d']);
});

test('3D camera modes and pallet model use the requested controls and dimensions', () => {
  const html = fs.readFileSync(path.join(__dirname, 'warehouse-layout.html'), 'utf8');
  const functionText = html.match(/function createLayout3d\(panel\) \{[\s\S]*?\n        \}/)[0];
  const boxes = [];
  const meshes = [];
  let gables = 0;
  class Vector {
    set(x, y, z) { this.x = x; this.y = y; this.z = z; }
  }
  class Group {
    constructor() { this.children = []; this.position = new Vector(); this.rotation = {}; this.scale = new Vector(); this.userData = {}; }
    add(obj) { this.children.push(obj); }
    remove(obj) { this.children.splice(this.children.indexOf(obj), 1); }
    traverse(fn) { fn(this); this.children.forEach(child => child.traverse(fn)); }
  }
  class Mesh extends Group {
    constructor(geometry, material) { super(); this.geometry = geometry; this.material = material; meshes.push(this); }
  }
  class Controls {
    constructor() { this.mouseButtons = {}; this.touches = {}; this.target = new Vector(); }
    update() {}
  }
  const THREE = {
    WebGLRenderer: class {
      constructor() { this.domElement = { style: {}, width: 1200, height: 750, addEventListener() {}, toDataURL: () => 'image' }; }
      setPixelRatio() {} setClearColor() {} setSize() {} render() {}
      getContext() { return { isContextLost: () => false }; }
    },
    Scene: Group, Group, Mesh,
    PerspectiveCamera: class { constructor() { this.position = new Vector(); } updateProjectionMatrix() {} },
    OrbitControls: Controls,
    HemisphereLight: Group, DirectionalLight: Group,
    Raycaster: class {}, Vector2: Vector, Vector3: Vector, Plane: class {},
    BoxGeometry: class { constructor(...dimensions) { boxes.push(dimensions); } dispose() {} },
    CylinderGeometry: class { dispose() {} }, TorusGeometry: class { dispose() {} },
    PlaneGeometry: class { dispose() {} },
    BufferGeometry: class { constructor() { gables++; } setAttribute() {} setIndex() {} computeVertexNormals() {} dispose() {} },
    BufferAttribute: class {},
    DoubleSide: 2,
    MeshLambertMaterial: class { dispose() {} },
    MeshBasicMaterial: class { constructor(opts) { this.map = opts.map; } dispose() {} },
    CanvasTexture: class { dispose() {} },
    MOUSE: { PAN: 1, ROTATE: 2 }, TOUCH: { ROTATE: 3, DOLLY_PAN: 4 }
  };
  let controls;
  THREE.OrbitControls = class extends Controls { constructor() { super(); controls = this; } };
  const pallet = { customTipe: 'Pallet', dataMeterP: 1.2, dataMeterL: 0.8, scaleX: 1, scaleY: 1,
    getCenterPoint: () => ({ x: 100, y: 100 }) };
  const objects = [pallet];
  const context = vm.createContext({
    THREE, window: { devicePixelRatio: 1 }, ResizeObserver: class { observe() {} },
    document: { createElement: () => ({ style: {}, getContext: () => ({ fillRect() {}, fillText() {}, drawImage() {}, save() {}, restore() {},
      translate() {}, rotate() {}, setTransform() {} }), toDataURL: () => 'image' }) },
    canvas: { getObjects: () => objects, getActiveObject: () => null },
    activeDimensi: { p: 10, l: 10 }, interactionMode: 'rotate',
    activeLayoutMeta: { nama: 'Layout', perusahaan: 'PT Uji', pic: 'Tim' },
    WAREHOUSE_MARGIN_PX: 80, PIXEL_PER_METER: 40, showRoof3d: false
  });
  const catalog = html.match(/const ASSET_CATALOG = Object\.assign[\s\S]*?function tinggiAsli[\s\S]*?\n        \}/)[0];
  const watermark = html.match(/function applyWatermark\(ctx, width, height\) \{[\s\S]*?\n        \}/)[0];
  vm.runInContext(catalog + '\n' + watermark + '\n' + functionText, context);
  const scene = context.createLayout3d({ appendChild() {}, clientWidth: 100, clientHeight: 100 });
  scene.setMode('rotate');
  assert.equal(controls.mouseButtons.LEFT, THREE.MOUSE.ROTATE);
  scene.setMode('pan');
  assert.equal(controls.mouseButtons.LEFT, THREE.MOUSE.PAN);
  scene.setMode('select');
  assert.equal(controls.mouseButtons.LEFT, null);
  assert.equal(controls.mouseButtons.RIGHT, THREE.MOUSE.ROTATE);
  assert.equal(controls.touches.ONE, THREE.TOUCH.ROTATE);
  meshes.length = 0;
  assert.equal(scene.capture(), 'image');
  assert.equal(meshes.length, 9); // Floor plus five boards and three supports.
  assert.equal(meshes.some(m => m.scale.x === 1.2), true);
  assert.equal(meshes.some(m => m.scale.z === 0.8), true);
  const assets = vm.runInContext('Object.entries(ASSET_CATALOG)', context);
  objects.splice(0, objects.length, ...assets.map(([type, asset]) => ({
    customTipe: type, dataMeterP: asset.p, dataMeterL: asset.l, scaleX: 1, scaleY: 1,
    getCenterPoint: () => ({ x: 100, y: 100 })
  })));
  gables = 0;
  assert.equal(scene.capture(), 'image');
  assert.equal(gables, 0);
  context.showRoof3d = true;
  assert.equal(scene.capture(), 'image');
  assert.equal(gables, 1);
});

test('walls leave openings for doors and zones get enclosing walls', () => {
  const html = fs.readFileSync(path.join(__dirname, 'warehouse-layout.html'), 'utf8');
  const functionText = html.match(/function createLayout3d\(panel\) \{[\s\S]*?\n        \}/)[0];
  const meshes = [];
  class Vector { set(x, y, z) { this.x = x; this.y = y; this.z = z; } }
  class Group {
    constructor() { this.children = []; this.position = new Vector(); this.rotation = {}; this.scale = new Vector(); this.userData = {}; }
    add(obj) { this.children.push(obj); }
    remove(obj) { this.children.splice(this.children.indexOf(obj), 1); }
    traverse(fn) { fn(this); this.children.forEach(child => child.traverse(fn)); }
  }
  class Mesh extends Group {
    constructor(geometry, material) { super(); this.geometry = geometry; this.material = material; meshes.push(this); }
  }
  const THREE = {
    WebGLRenderer: class {
      constructor() { this.domElement = { style: {}, width: 1, height: 1, addEventListener() {}, toDataURL: () => 'image' }; }
      setPixelRatio() {} setClearColor() {} setSize() {} render() {}
      getContext() { return { isContextLost: () => false }; }
    },
    Scene: Group, Group, Mesh,
    PerspectiveCamera: class { constructor() { this.position = new Vector(); } updateProjectionMatrix() {} },
    OrbitControls: class { constructor() { this.mouseButtons = {}; this.touches = {}; this.target = new Vector(); } update() {} },
    HemisphereLight: Group, DirectionalLight: Group,
    Raycaster: class {}, Vector2: Vector, Vector3: Vector, Plane: class {},
    BoxGeometry: class { dispose() {} }, CylinderGeometry: class { dispose() {} },
    MeshLambertMaterial: class { dispose() {} },
    MOUSE: { PAN: 1, ROTATE: 2 }, TOUCH: { ROTATE: 3, DOLLY_PAN: 4 }
  };
  const at = (type, x, y, angle, p, l) => ({ customTipe: type, dataMeterP: p, dataMeterL: l,
    scaleX: 1, scaleY: 1, angle, getCenterPoint: () => ({ x: 80 + x * 40, y: 80 + y * 40 }) });
  const objects = [at('Garis', 5, 5, 0, 10, 0.2)];
  const context = vm.createContext({
    THREE, window: { devicePixelRatio: 1 }, ResizeObserver: class { observe() {} },
    document: { createElement: () => ({ style: {}, getContext: () => ({ drawImage() {}, save() {}, restore() {},
      translate() {}, rotate() {}, setTransform() {} }), toDataURL: () => 'image' }) },
    canvas: { getObjects: () => objects, getActiveObject: () => null },
    activeDimensi: { p: 20, l: 20 }, interactionMode: 'rotate', activeLayoutMeta: {},
    WAREHOUSE_MARGIN_PX: 80, PIXEL_PER_METER: 40, showRoof3d: false
  });
  const catalog = html.match(/const ASSET_CATALOG = Object\.assign[\s\S]*?function tinggiAsli[\s\S]*?\n        \}/)[0];
  const watermark = html.match(/function applyWatermark\(ctx, width, height\) \{[\s\S]*?\n        \}/)[0];
  vm.runInContext(catalog + '\n' + watermark + '\n' + functionText, context);
  const scene = context.createLayout3d({ appendChild() {}, clientWidth: 100, clientHeight: 100 });
  meshes.length = 0;
  scene.capture();
  assert.equal(meshes.filter(m => m.scale.z === 0.2 && m.scale.y === 3).length, 1);
  objects.push(at('Pintu_Geser', 5, 5, 0, 2, 0.2));
  meshes.length = 0;
  scene.capture();
  const wall = meshes.filter(m => m.scale.z === 0.2 && m.scale.y === 3);
  assert.equal(wall.length, 2);
  assert.equal(Math.round(wall.reduce((sum, m) => sum + m.scale.x, 0) * 100) / 100, 8);
  objects.splice(0, objects.length, at('Karantina_Dinamis', 5, 5, 0, 6, 4));
  meshes.length = 0;
  scene.capture();
  assert.equal(meshes.filter(m => m.scale.y === 2.4).length, 4);
});

test('roof visibility control announces its current state', () => {
  const html = fs.readFileSync(path.join(__dirname, 'warehouse-layout.html'), 'utf8');
  const functionText = html.match(/function toggleRoof3d\(\) \{[\s\S]*?\n        \}/)[0];
  const button = { setAttribute(name, value) { this[name] = value; } };
  const context = vm.createContext({ showRoof3d: false, document: { getElementById: () => button } });
  vm.runInContext(functionText, context);
  context.toggleRoof3d();
  assert.equal(context.showRoof3d, true);
  assert.equal(button.textContent, 'Sembunyikan Atap');
  assert.equal(button['aria-pressed'], 'true');
  context.toggleRoof3d();
  assert.equal(context.showRoof3d, false);
  assert.equal(button.textContent, 'Tampilkan Atap');
});
