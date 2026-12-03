
    var STORAGE_KEY = 'pt_spk_nexus_wms_v60';
    var SESSION_KEY = 'pt_spk_nexus_wms_sess_v60';
    var AUTH_TOKEN_KEY = SESSION_KEY + '_backend_token';
    var TEAM_CHAT_PENDING_KEY = SESSION_KEY + '_pending_chat';
    var PRIVATE_BACKEND_CLEANUP_KEY = STORAGE_KEY + '_private_backend_cleanup_v1';
    var MENU_ACCESS_VERSION = 4;
    var C_TAG = '<' + '/';

    var ICONS = {
      bell: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>',
      logout: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>',
      sparkles: '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/></svg>',
      chevDown: '<svg class="w-4 h-4 inline" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>',
      chevRight: '<svg class="w-4 h-4 inline" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>',
      moon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>',
      sun: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path stroke-linecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3l1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3l1.42-1.42"/></svg>',
      chat: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 15a4 4 0 01-4 4H8l-5 3V7a4 4 0 014-4h10a4 4 0 014 4z"/><path stroke-linecap="round" d="M8 9h8M8 13h5"/></svg>',
      globe: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path stroke-linecap="round" d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18"/></svg>',
      mail: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path stroke-linecap="round" stroke-linejoin="round" d="M3 7l9 6 9-6"/></svg>',
      dashboard: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
      warehouse: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 21V8l9-5 9 5v13M7 21v-8h10v8M9 13h6"/></svg>',
      truck: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
      settings: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path stroke-linecap="round" stroke-linejoin="round" d="M4 12h3m10 0h3M12 4v3m0 10v3"/></svg>',
      inbound: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 20V8l8-4 8 4v12M8 20v-7h8v7M12 5v8m-3-3l3 3 3-3"/></svg>',
      inventory: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 7l8-4 8 4-8 4zM4 7v10l8 4 8-4V7M12 11v10"/></svg>',
      opening: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 21V3h14v18M9 7h6M9 11h6M9 15h4"/></svg>',
      location: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21s6-5.1 6-11a6 6 0 10-12 0c0 5.9 6 11 6 11z"/><circle cx="12" cy="10" r="2"/></svg>',
      barcode: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 4v16M7 4v16M10 4v16M15 4v16M18 4v16M21 4v16"/></svg>',
      scanner: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M8 3H5a2 2 0 00-2 2v3m13-5h3a2 2 0 012 2v3M8 21H5a2 2 0 01-2-2v-3m13 5h3a2 2 0 002-2v-3M7 12h10"/></svg>',
      occupancy: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>',
      dock: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 20V7l9-4 9 4v13M7 20v-8h10v8M3 10h18"/></svg>',
      picking: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 11l2 2 4-5M5 4h14v16H5z"/><path d="M8 8h3"/></svg>',
      outbound: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h11v11H3zM14 10h4l3 3v4h-7zM7 20a2 2 0 100-4 2 2 0 000 4zm11 0a2 2 0 100-4 2 2 0 000 4z"/></svg>',
      delivery: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path stroke-linecap="round" d="M12 7v5l3 2"/></svg>',
      transfer: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M7 7h11l-3-3m3 3l-3 3M17 17H6l3 3m-3-3l3-3"/></svg>',
      adjustment: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M4 7h16M4 17h16M8 4v6m8 4v6"/></svg>',
      opname: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5h10v16H5V5h4zm0 0V3h6v2M8 12h8M8 16h5"/></svg>',
      cycle: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 11a8 8 0 10-2.34 5.66M20 11V5m0 6h-6"/></svg>',
      ledger: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 19V5m0 14h16M7 15l3-3 3 2 5-6"/></svg>',
      reports: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M5 20V10m7 10V4m7 16v-7"/></svg>',
      employees: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path stroke-linecap="round" d="M3 20a6 6 0 0112 0m2-10a3 3 0 010 6m2 4a5 5 0 00-3-4"/></svg>',
      assets: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18"/></svg>',
      master: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
      sop: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 3h9l3 3v15H6zM15 3v4h4M9 11h6M9 15h6"/></svg>',
      account: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path stroke-linecap="round" d="M4 21a8 8 0 0116 0"/></svg>',
      logs: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 2M4 5h16v14H4z"/><path d="M4 9h16"/></svg>'
    };
    function ico(k) { return ICONS[k] || ''; }

    var MENUS = [
      { id: 'dashboard', code: 'MOD-01', label: 'Dashboard', desc: 'Visibilitas real-time stok, IRA analytics, peta rak 2D, dan peringatan dini FEFO/SLOB.' },
      { id: 'inbound-supplier', code: 'MOD-16', label: 'Penerimaan', desc: 'Pencatatan kedatangan PO/SJ dari supplier, pengecekan QC, put-away ke rak, dan cetak GRN.' },
      { id: 'return-receiving', code: 'MOD-28', label: 'Penerimaan Retur', desc: 'Catat retur dan siapkan konfirmasi email tanpa mengubah stok.' },
      { id: 'inventory', code: 'MOD-03', label: 'Stok', desc: 'Agregasi stok per SKU (klik baris untuk detail rak ke bawah), upload Excel, dan transfer antar rak.' },
      { id: 'opening-stock', code: 'MOD-25', label: 'Stok Awal', desc: 'Ajukan hasil hitung saldo awal per SKU, batch, dan rak untuk disetujui Kepala Gudang sebelum masuk ke inventori.' },
      { id: 'locations', code: 'MOD-17', label: 'Lokasi Rak', desc: 'Daftar lengkap rak yang berisi barang beserta nama rak, SKU di dalamnya, dan jumlah saldo.' },
      { id: 'rack-barcode', code: 'MOD-04', label: 'Barcode Rak', desc: 'Penamaan lokasi standar, anti-duplikat rak, dan cetak ulang label Code-128 & QR.' },
      { id: 'pallet-label', code: 'MOD-27', label: 'Label Pallet', desc: 'Cetak label pallet A4 dengan nomor berurutan dan QR informasi SKU.' },
      { id: 'rack-scanner', code: 'MOD-24', label: 'Scan Rak', desc: 'Pindai label rak melalui kamera atau scanner untuk melihat isi stok dan membuka proses terkait.' },
      { id: 'occupancy', code: 'MOD-02', label: 'Okupansi', desc: 'Visualisasi okupansi rak dan pallet, estimasi kapasitas, serta kalkulator luas gudang dengan cetak PDF.' },
      { id: 'warehouse-layout', code: 'MOD-29', label: 'Layout Gudang 3D', desc: 'Desain dan simpan layout gudang bersama dalam tampilan 2D dan 3D.' },
      { id: 'dock', code: 'MOD-05', label: 'Bongkar Muat', desc: 'Antrean truk dengan beberapa SKU per aktivitas, UoM dari Master SKU, PIC, dan TAT.' },
      { id: 'picking-list', code: 'MOD-18', label: 'Picking', desc: 'Cetak Picking List berurutan lokasi rak & FEFO oleh Admin Gudang sebelum barang dimuat.' },
      { id: 'outbound', code: 'MOD-07', label: 'Surat Jalan', desc: 'Pembuatan DO & Surat Jalan Multi-SKU langsung pada halaman penuh (tanpa pop-up) & Gate-Out.' },
      { id: 'delivery-tracking', code: 'MOD-19', label: 'Pengiriman', desc: 'Terbitkan Surat Jalan untuk DO siap kirim, buka/cetak SJ, dan pantau status pengiriman customer.' },
      { id: 'wh-transfer', code: 'MOD-20', label: 'Transfer Gudang', desc: 'Transfer stok lintas gudang wajib konfirmasi qty penerima; selisih perlu bukti pengiriman dan penerimaan sebelum ditinjau Kepala Gudang.' },
      { id: 'stock-adjustment', code: 'MOD-21', label: 'Penyesuaian Stok', desc: 'Pengajuan koreksi tambah/kurang/rusak stok dengan persetujuan wajib Kepala Gudang.' },
      { id: 'stock-opname', code: 'MOD-22', label: 'Stock Opname', desc: 'Sesi Stock Opname menyeluruh per gudang dengan verifikasi selisih & approval Kepala Gudang.' },
      { id: 'cycle-count', code: 'MOD-06', label: 'Cycle Count', desc: 'Stock opname parsial harian metode Blind Count & otorisasi Kepala Gudang.' },
      { id: 'stock-mutation', code: 'MOD-23', label: 'Mutasi Stok', desc: 'Buku besar kronologis seluruh pergerakan masuk, keluar, transfer, dan penyesuaian stok.' },
      { id: 'reports', code: 'MOD-08', label: 'Laporan', desc: 'Filter Harian/Mingguan/Bulanan, Warehouse Occupancy, Kepatuhan FEFO, dan Raw Material > 6 Bulan.' },
      { id: 'employees', code: 'MOD-13', label: 'Karyawan', desc: 'Master data karyawan gudang dan pengelolaan kategori jabatan/divisi.' },
      { id: 'assets', code: 'MOD-14', label: 'Aset', desc: 'Inventaris asset operasional lengkap dengan barcode Code-128 & QR Code.' },
      { id: 'vendor-evaluation', code: 'MOD-26', label: 'Penilaian Vendor', desc: 'Evaluasi supplier barang dan jasa berdasarkan indikator, bobot, hasil, serta riwayat rekomendasi.' },
      { id: 'master-config', code: 'MOD-09', label: 'Pengaturan', desc: 'Profil PT, koneksi Spreadsheet/API, daftar PT tujuan, serta kategori material dan gudang.' },
      { id: 'sop-manager', code: 'MOD-12', label: 'SOP', desc: 'Upload SOP dan penyusunan SOP otomatis terhubung ke Gemini AI dengan cetak PDF multi-halaman.' },
      { id: 'account', code: 'MOD-10', label: 'Akun', desc: 'Profil, show/hide password, foto profil, buku panduan ber-flowchart per menu, dan manajemen user.' },
      { id: 'logs', code: 'MOD-11', label: 'Log Audit', desc: 'Riwayat aktivitas seluruh transaksi sistem (khusus akses Super Admin).' },
      { id: 'master-db', code: 'MOD-15', label: 'Master Data', desc: 'Pusat CRUD seluruh master data (SKU RM/PM, Rak, Gudang, Karyawan, PT Tujuan, Supplier).' }
    ];

    var MENU_ENGLISH = {
      dashboard: 'Dashboard',
      'inbound-supplier': 'Inbound',
      'return-receiving': 'Return Receiving',
      inventory: 'Stock',
      'opening-stock': 'Opening Stock',
      locations: 'Rack Locations',
      'rack-barcode': 'Rack Barcode',
      'pallet-label': 'Pallet Label',
      'rack-scanner': 'Rack Scan',
      occupancy: 'Occupancy',
      'warehouse-layout': 'Warehouse Layout 3D',
      dock: 'Loading Dock',
      'picking-list': 'Picking',
      outbound: 'Delivery Order',
      'delivery-tracking': 'Shipment',
      'wh-transfer': 'Warehouse Transfer',
      'stock-adjustment': 'Stock Adjustment',
      'stock-opname': 'Stock Count',
      'cycle-count': 'Cycle Count',
      'stock-mutation': 'Stock Ledger',
      reports: 'Reports',
      employees: 'Employees',
      assets: 'Assets',
      'vendor-evaluation': 'Vendor Evaluation',
      'master-config': 'Settings',
      'sop-manager': 'SOP',
      account: 'Account',
      logs: 'Audit Log',
      'master-db': 'Master Data'
    };

    function getMenuLabel(menu) {
      return state.uiLanguage === 'en' ? (MENU_ENGLISH[menu.id] || menu.label) : menu.label;
    }

    function getMenuIcon(menuId) {
      var icons = {
        dashboard: 'dashboard',
        'inbound-supplier': 'inbound',
        'return-receiving': 'inbound',
        inventory: 'inventory',
        'opening-stock': 'opening',
        locations: 'location',
        'rack-barcode': 'barcode',
        'pallet-label': 'barcode',
        'rack-scanner': 'scanner',
        occupancy: 'occupancy',
        'warehouse-layout': 'warehouse',
        dock: 'dock',
        'picking-list': 'picking',
        outbound: 'outbound',
        'delivery-tracking': 'delivery',
        'wh-transfer': 'transfer',
        'stock-adjustment': 'adjustment',
        'stock-opname': 'opname',
        'cycle-count': 'cycle',
        'stock-mutation': 'ledger',
        reports: 'reports',
        employees: 'employees',
        assets: 'assets',
        'vendor-evaluation': 'master',
        'master-config': 'settings',
        'master-db': 'master',
        'sop-manager': 'sop',
        account: 'account',
        logs: 'logs'
      };
      return ico(icons[menuId] || 'warehouse');
    }

    function getCategoryLabel(category) {
      if (state.uiLanguage !== 'en') return category;
      var names = {
        'Dashboard & Laporan': 'Dashboard & Reports',
        'Operasional Gudang': 'Warehouse Operations',
        'Pengiriman & Surat Jalan': 'Delivery & Shipping',
        'Master Data & Sistem': 'Master Data & System',
        'Lainnya': 'Other'
      };
      return names[category] || category;
    }

    function getMenuCategory(menuId) {
      if (['dashboard', 'occupancy', 'warehouse-layout', 'reports', 'stock-mutation', 'locations'].indexOf(menuId) !== -1) return 'Dashboard & Laporan';
      if (['inbound-supplier', 'return-receiving', 'dock', 'inventory', 'opening-stock', 'rack-barcode', 'pallet-label', 'rack-scanner', 'stock-adjustment', 'stock-opname', 'cycle-count', 'wh-transfer'].indexOf(menuId) !== -1) return 'Operasional Gudang';
      if (['picking-list', 'outbound', 'delivery-tracking'].indexOf(menuId) !== -1) return 'Pengiriman & Surat Jalan';
      if (['employees', 'assets', 'vendor-evaluation', 'master-config', 'master-db', 'account', 'logs', 'sop-manager'].indexOf(menuId) !== -1) return 'Master Data & Sistem';
      return 'Lainnya';
    }

    function getDefaultMenuAccess(role) {
      if (role === 'SUPER_ADMIN') return MENUS.map(function(m) { return m.id; });
      if (role === 'KEPALA_GUDANG') return ['dashboard','inbound-supplier','inventory','opening-stock','locations','rack-scanner','occupancy','dock','picking-list','outbound','delivery-tracking','wh-transfer','stock-adjustment','stock-opname','cycle-count','stock-mutation','reports','rack-barcode','pallet-label','account','master-config','master-db','employees','assets','vendor-evaluation','sop-manager'];
      if (role === 'ADMIN_LOGISTIK') return ['dashboard','inbound-supplier','inventory','opening-stock','locations','rack-scanner','occupancy','dock','picking-list','outbound','delivery-tracking','wh-transfer','stock-adjustment','stock-opname','cycle-count','stock-mutation','reports','rack-barcode','pallet-label','account','master-db','employees','assets','vendor-evaluation'];
      if (role === 'STAFF_GUDANG') return ['dashboard','inventory','opening-stock','locations','rack-scanner','dock','picking-list','inbound-supplier','stock-opname','cycle-count','wh-transfer','stock-adjustment','pallet-label','account'];
      if (role === 'SECURITY_GATE') return ['dashboard','dock','outbound','delivery-tracking','account'];
      return ['dashboard','account'];
    }

    function migrateUserMenuAccess(user) {
      if (!user || Number(user.menuAccessVersion) >= MENU_ACCESS_VERSION) return user;
      var previousVersion = Number(user.menuAccessVersion) || 0;
      var access = Array.isArray(user.accessMenuIds) ? user.accessMenuIds.slice() : getDefaultMenuAccess(user.role);
      var roleAccess = getDefaultMenuAccess(user.role);
      var addedModuleIds = MENUS.filter(function(menu) {
        return Number(String(menu.code).replace('MOD-', '')) > 15;
      }).map(function(menu) { return menu.id; });
      var roleMigrationAccess = {
        KEPALA_GUDANG: ['master-db'],
        ADMIN_LOGISTIK: ['occupancy', 'master-db']
      };
      var migrationMenuIds = roleAccess.filter(function(menuId) {
        return addedModuleIds.indexOf(menuId) !== -1 || (roleMigrationAccess[user.role] || []).indexOf(menuId) !== -1;
      }).concat(roleMigrationAccess[user.role] || []);
      if (previousVersion < 3) {
        migrationMenuIds.forEach(function(menuId) {
          if (access.indexOf(menuId) === -1) access.push(menuId);
        });
      }
      if (roleAccess.indexOf('pallet-label') !== -1 && access.indexOf('pallet-label') === -1 &&
          (access.indexOf('inventory') !== -1 || access.indexOf('rack-barcode') !== -1)) access.push('pallet-label');
      if (user.role === 'SUPER_ADMIN') {
        MENUS.forEach(function(menu) {
          if (access.indexOf(menu.id) === -1) access.push(menu.id);
        });
      }
      user.accessMenuIds = access;
      user.menuAccessVersion = MENU_ACCESS_VERSION;
      return user;
    }

    function canAccessMenu(u, menuId) {
      if (!u) return false;
      if (u.role === 'SUPER_ADMIN') return true;
      if (menuId === 'return-receiving') menuId = 'inbound-supplier';
      var access = u.accessMenuIds;
      if (!Array.isArray(access)) access = getDefaultMenuAccess(u.role);
      return access.indexOf(menuId) !== -1;
    }

    var FLOWCHARTS = {
      'dashboard': ['Pilih Filter Gudang', 'Pantau KPI Stok, Valuasi, Okupansi & IRA', 'Klik Kotak Rak di Peta 2D', 'Tinjau Alert FEFO <=60 Hr & SLOB >=90 Hr'],
      'inbound-supplier': ['Pilih Supplier & Isi No. PO / SJ Supplier', 'Pilih Gudang & Rak Penempatan (Put-Away)', 'Input SKU, Batch, Expired & Qty Diterima', 'Simpan -> Stok Masuk Rak & Cetak GRN'],
      'inventory': ['Lihat Agregasi Total per SKU', 'Klik Baris SKU -> Detail Rak Terbuka ke Bawah', 'Upload Excel / Input Stok / Transfer Antar Rak', 'Rak Kosong Otomatis Bersih & Ledger Tercatat'],
      'locations': ['Filter Gudang atau Cari Kode Rak / SKU', 'Lihat Daftar Rak yang Terisi Stok', 'Cek Rincian SKU, Batch & Jumlah per Rak', 'Cetak Daftar Isi Rak Aktif'],
      'rack-barcode': ['Pahami Format SITE-ZONE-AISLE-RACK-LEVEL-BIN', 'Isi Rentang Generate Rak', 'Sistem Tolak Kode Rak Duplikat', 'Cetak Massal / Cetak Ulang Label Satuan'],
      'pallet-label': ['Pilih SKU dan isi data pallet', 'Simpan label dengan nomor awal dan jumlah pallet', 'Cetak ulang nomor tersimpan atau tambah nomor berurutan dari riwayat'],
      'rack-scanner': ['Pindai QR / Barcode Rak dengan kamera atau scanner', 'Tinjau SKU, batch, qty, bucket & expired di rak', 'Gunakan hasil scan untuk filter barang DO / Surat Jalan', 'Buka hitung Stock Opname untuk rak terpilih'],
      'occupancy': ['Pilih Filter Gudang', 'Tinjau peta okupansi pallet tiap rak', 'Isi dimensi gudang, pallet, tier, utilisasi rak & staging', 'Bandingkan kapasitas pallet dan luas yang dibutuhkan; cetak PDF'],
      'dock': ['Catat Truk + Asal/Tujuan + SKU & Qty', 'Pilih Gudang, Armada & Karyawan PIC', 'Mulai Proses Bongkar/Muat', 'Selesaikan untuk Mencatat TAT'],
      'picking-list': ['Pilih DO yang Belum Di-Picking', 'Cetak Picking List Berurutan Lokasi Rak & FEFO', 'Operator Mengambil Barang di Rak', 'Klik Konfirmasi Selesai Picking Sebelum Muat'],
      'outbound': ['Klik + Buat Surat Jalan Baru (Halaman Penuh)', 'Pilih Tujuan & Multi-SKU (FEFO)', 'Cetak Picking List -> Terbitkan Surat Jalan', 'Security Gate Verifikasi Gate-Out'],
      'delivery-tracking': ['Terbitkan SJ dari DO yang sudah selesai dipicking', 'Buka atau cetak SJ langsung dari daftar pengiriman', 'Pilih tab status dan perbarui perjalanan customer', 'Konfirmasi selesai atau catat temuan / pembatalan'],
      'wh-transfer': ['Gudang Pengirim Buat Geseran Stok', 'Gudang Penerima Input Qty Terima & Konfirmasi', 'Jika Selisih -> Kedua Gudang Lampirkan Bukti', 'Kepala Gudang Tinjau & Sahkan Temuan'],
      'stock-adjustment': ['Ajukan Koreksi Tambah/Kurang/Rusak + Alasan', 'Masuk Antrean Approval Kepala Gudang', 'Kepala Gudang Review & Approve/Reject', 'Saldo Stok & Stock Ledger Otomatis Terupdate'],
      'stock-opname': ['Buat Sesi Stock Opname (Default Fisik = 0)', 'Scan Barcode/QR Rak & Input Hasil Hitung', 'Cek Tab Belum Dihitung (Poka-Yoke Anti-Terlewat)', 'Kirim ke Kepala Gudang untuk Approval'],
      'opening-stock': ['Pilih SKU dan lokasi rak', 'Masukkan batch, tanggal expired, bucket, dan qty hasil hitung', 'Kirim pengajuan untuk ditinjau Kepala Gudang', 'Saldo masuk inventori dan stock ledger hanya setelah disetujui'],
      'cycle-count': ['Operator Pilih Rak & Karyawan Penghitung', 'Input Qty Fisik (Blind Mode)', 'Kirim Approval ke Kepala Gudang', 'Kepala Gudang Approve -> Stok & IRA Terupdate'],
      'stock-mutation': ['Filter Gudang, Jenis Transaksi & Periode Tanggal', 'Telusuri Riwayat Masuk/Keluar/Transfer/Adj', 'Cek Referensi Dokumen & Pelaku', 'Export Buku Besar Mutasi ke Excel / PDF'],
      'reports': ['Pilih Periode (Harian/Mingguan/Bulanan)', 'Tinjau Laporan Lengkap Seluruh Modul', 'Analisis Occupancy, FEFO, TAT & RM > 6 Bulan', 'Export Excel (Lengkap Sheet Dashboard) / PDF'],
      'employees': ['Buat/Kelola Kategori Karyawan', 'Input NIK, Nama, Kategori & Gudang', 'Simpan Master Karyawan', 'Tersedia di Dropdown Penugasan & Asset'],
      'assets': ['Klik + Tambah Asset Gudang', 'Isi Kode, Kategori, Serial, Nilai & PIC', 'Generate Barcode Code-128 & QR', 'Cetak Stiker Label Asset'],
      'vendor-evaluation': ['Pilih supplier dan kategori barang/jasa', 'Beri nilai 20–100 sesuai indikator lampiran', 'Tinjau hasil berbobot dan rekomendasi', 'Simpan evaluasi untuk riwayat vendor'],
      'master-config': ['Atur Profil PT dan koneksi Spreadsheet/API', 'Tambah Daftar PT Tujuan + Upload Logo', 'Kelola Kategori Material & Gudang', 'Simpan & Sinkron ke Spreadsheet'],
      'sop-manager': ['Pilih AI Generator Gemini atau Upload File', 'Masukkan Judul, Departemen & Ruang Lingkup', 'Generate Draf SOP Terstruktur', 'Simpan ke Arsip & Cetak PDF Multi-Halaman'],
      'account': ['Upload Foto Profil & Ubah Password', 'Centang Menu Buku Panduan Flowchart', 'Download Panduan PDF / Excel', 'Super Admin Kelola Akun & Password User'],
      'logs': ['Login sebagai Super Admin', 'Filter Kata Kunci Aktivitas/User', 'Audit Seluruh Jejak Transaksi', 'Export Audit Trail ke Excel / PDF'],
      'master-db': ['Pilih Tab Entity (SKU, Rak, Gudang, Karyawan, PT, Supplier)', 'Tambah / Edit / Arsip / Pulihkan / Upload Data', 'Lengkapi data wajib dari notifikasi dan buka arsip untuk pemulihan', 'Ekspor semua Master Data dalam satu file Excel']
    };

    function createDefaultState() {
      return {
        isAuthenticated: false,
        currentUserId: null,
        activeMenu: 'dashboard',
        menuOpenCategories: {},
        uiTheme: 'light',
        uiLanguage: 'id',
        teamMessages: [],
        masterDbTab: 'sku',
        masterSkuSearch: '',
        masterSubSearch: '',
        expandedSkus: {},
        outboundView: 'list',
        outboundActiveDoId: null,
        deliveryTab: 'BELUM_DIKIRIM',
        deliverySearch: '',
        locationWhFilter: 'ALL',
        locationSearch: '',
        inbSupWhFilter: 'ALL',
        inbSupSearch: '',
        whTrfTab: 'ALL',
        whTrfSearch: '',
        whTrfReceiveId: '',
        whTrfReceiveActiveIndex: 0,
        stockFormId: null,
        adjSearch: '',
        soSearch: '',
        soDraftItems: [],
        soDraftTitle: '',
        soDraftPart: 1,
        soFilterTab: 'UNCOUNTED',
        soScannedRack: '',
        soReviewId: '',
        soReviewItems: [],
        rackScannerCode: '',
        doRackFilterCode: '',
        ccRackFilter: '',
        preserveOutboundView: false,
        mutWhFilter: 'ALL',
        mutTypeFilter: 'ALL',
        mutDateFrom: '',
        mutDateTo: '',
        mutSearch: '',
        pickSearch: '',
        assetWhFilter: 'ALL',
        assetSearch: '',
        dashboardWhFilter: 'ALL',
        inventoryTab: 'stock',
        inventoryMatFilter: 'ALL',
        inventoryWhFilter: 'ALL',
        inventorySearch: '',
        rackWhFilter: 'ALL',
        rackSearch: '',
        occupancyManualCalculator: {
          rows: [{
            warehouseName: '',
            date: new Date().toISOString().slice(0, 10),
            capacityPallets: '100',
            occupiedPallets: '30'
          }],
          history: []
        },
        spaceCalculator: {
          length: '30',
          width: '20',
          target: '400',
          palletLength: '1.2',
          palletWidth: '1',
          tiers: '4',
          rackEfficiency: '45',
          stagingPct: '20'
        },
        dockWhFilter: 'ALL',
        dockSearch: '',
        ccWhFilter: 'ALL',
        ccSearch: '',
        outboundSearch: '',
        empSearch: '',
        userSearch: '',
        reportPeriodType: 'MONTHLY',
        reportDate: new Date().toISOString().slice(0, 10),
        reportMonth: new Date().toISOString().slice(0, 7),
        reportDateFrom: new Date().toISOString().slice(0, 8) + '01',
        reportDateTo: new Date().toISOString().slice(0, 10),
        reportWhFilter: 'ALL',
        reportTab: 'ALL',
        reportSearch: '',
        logSearch: '',
        sopTab: 'ai-generator',
        pendingCloudSync: false,
        lastSavedAt: 0,
        selectedGuideMenus: MENUS.map(function(m) { return m.id; }),
        companySettings: {
          id: 'COMP-01',
          companyName: 'PT Solusi Pangan Kita',
          companyAddress: 'Jl. Kawasan Industri Terpadu Blok C No. 18, Jakarta',
          companyPhone: '(021) 555-0199',
          companyEmail: 'logistik@solusipangankita.co.id',
          defaultRecipientName: 'PT Mitra Distribusi Pangan',
          defaultRecipientAddress: 'Jl. Raya Bekasi Km. 24, Cakung, Jakarta Timur',
          logoDataUrl: '',
          dbConfigPin: ''
        },
        recipientCompanies: [],
        suppliers: [],
        skuMaster: [],
        employeeCategories: [
          { id: 'ECAT-01', name: 'Staff Tetap Gudang', description: 'Karyawan tetap operasional warehouse & admin' },
          { id: 'ECAT-02', name: 'Operator MHE / Forklift', description: 'Operator bersertifikat SIO Reach Truck & Forklift' },
          { id: 'ECAT-03', name: 'Helper / Bongkar Muat', description: 'Tim loading/unloading & packing' }
        ],
        employees: [],
        assets: [],
        vendorEvaluations: [],
        sopDocuments: [],
        apiConfig: {
          spreadsheetId: '',
          webAppUrl: '',
          apiKey: '',
          geminiApiKey: '',
          autoSync: true
        },
        users: [],
        materialCategories: [
          { id: 'CAT-RM', code: 'RAW_MATERIAL', name: 'Raw Material', description: 'Bahan baku utama produksi.', defaultShelfLifeDays: 180, isCore: true },
          { id: 'CAT-PM', code: 'PACKAGING_MATERIAL', name: 'Packaging Material', description: 'Bahan kemasan primer & sekunder.', defaultShelfLifeDays: 730, isCore: true }
        ],
        warehouseCategories: [],
        racks: [],
        inventory: [],
        rackTransfers: [],
        supplierReceipts: [],
        warehouseTransfers: [],
        stockAdjustments: [],
        stockOpnames: [],
        openingStockRequests: [],
        bongkarMuat: [],
        cycleCounts: [],
        deliveryOrders: [],
        archivedDeliveryOrders: [],
        ledger: [],
        systemLogs: [],
        notifications: []
      };
    }

    var state = loadInitialState();
    var pendingUploadRows = [];
    var pendingSkuMasterRows = [];
    var syncTimer = null;
    var isCloudSyncing = false;
    var pendingSpreadsheetPull = null;
    var localStateRevision = 0;
    var accountDataRevision = 0;
    var doDraftItems = [];
    var dockFormItems = [];
    var whTransferDraftItems = [{ sku: '', inventoryId: '', qty: '1' }];
    var whTransferDraftSourceWarehouseId = '';
    var pageMap = {};
    var PAGE_SIZE = 10;
    var aiDraft = '';
    var isAiBusy = false;
    var teamChatChannel = null;
    var teamChatBackendAvailable = false;
    var teamChatMarkingRead = false;
    var teamChatPending = loadTeamChatPending();

    window.addEventListener('beforeunload', function(e) {
      if (isCloudSyncing || state.pendingCloudSync) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    function cleanEmptyInventory() {
      if (!Array.isArray(state.inventory)) { state.inventory = []; return; }
      state.inventory = state.inventory.filter(function(it) { return Number(it && it.qtyPcs) > 0; });
    }

    function getPage(key, totalPages) {
      var p = pageMap[key] || 1;
      if (p < 1) p = 1;
      if (totalPages > 0 && p > totalPages) p = totalPages;
      pageMap[key] = p;
      return p;
    }

    function setPage(key, p) {
      pageMap[key] = Math.max(1, Number(p) || 1);
      renderActiveModule();
    }

    function paginateList(list, key, size) {
      var sz = size || PAGE_SIZE;
      var total = list.length;
      var totalPages = Math.max(1, Math.ceil(total / sz));
      var page = getPage(key, totalPages);
      var start = (page - 1) * sz;
      return {
        items: list.slice(start, start + sz),
        page: page,
        totalPages: totalPages,
        total: total,
        startIdx: total === 0 ? 0 : start + 1,
        endIdx: Math.min(total, start + sz)
      };
    }

    function renderCompactPagination(key, pg) {
      if (pg.total <= PAGE_SIZE && pg.totalPages <= 1) {
        return pg.total === 0 ? '' : et('div', 'pt-2 text-[11px] font-mono-code text-slate-400', 'Menampilkan ' + pg.total + ' data');
      }
      var btns = '<button onclick="setPage(\'' + key + '\',' + (pg.page - 1) + ')" ' + (pg.page <= 1 ? 'disabled' : '') + ' class="px-2 py-1 rounded-lg border bg-white disabled:opacity-40 cursor-pointer">&lt;' + C_TAG + 'button>';
      var startP = Math.max(1, pg.page - 2);
      var endP = Math.min(pg.totalPages, startP + 4);
      if (endP - startP < 4) startP = Math.max(1, endP - 4);
      for (var i = startP; i <= endP; i++) {
        btns += '<button onclick="setPage(\'' + key + '\',' + i + ')" class="px-2.5 py-1 rounded-lg border font-mono-code cursor-pointer ' + (i === pg.page ? 'bg-blue-700 text-white border-blue-700 font-bold' : 'bg-white text-slate-700 hover:bg-slate-50') + '">' + i + C_TAG + 'button>';
      }
      btns += '<button onclick="setPage(\'' + key + '\',' + (pg.page + 1) + ')" ' + (pg.page >= pg.totalPages ? 'disabled' : '') + ' class="px-2 py-1 rounded-lg border bg-white disabled:opacity-40 cursor-pointer">&gt;' + C_TAG + 'button>';
      return et('div', 'pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-[11px]',
        et('span', 'font-mono-code text-slate-500', pg.startIdx + '-' + pg.endIdx + ' dari ' + pg.total + ' data (Hal ' + pg.page + '/' + pg.totalPages + ')') +
        et('div', 'flex items-center gap-1', btns)
      );
    }

    var EYE_ICON = '<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    var EYE_OFF_ICON = '<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.1 9.1 0 0 1 12 5c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/></svg>';
    var userPasswordCache = null;

    function setEyeButton(btn, visible) {
      if (!btn) return;
      btn.innerHTML = visible ? EYE_OFF_ICON : EYE_ICON;
      btn.setAttribute('aria-label', visible ? 'Sembunyikan password' : 'Lihat password');
      btn.setAttribute('title', visible ? 'Sembunyikan password' : 'Lihat password');
    }

    function eyeButtonHtml(onclick, extraClass) {
      return '<button type="button" onclick="' + onclick + '" aria-label="Lihat password" title="Lihat password" class="' + (extraClass || '') + ' p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer inline-flex items-center">' + EYE_ICON + '</button>';
    }

    function togglePwdVis(inputId, btn) {
      var el = $(inputId);
      if (!el) return;
      var show = el.type === 'password';
      el.type = show ? 'text' : 'password';
      setEyeButton(btn, show);
    }

    function loadUserPasswords() {
      if (!isGasEnv()) {
        var local = {};
        state.users.forEach(function(user) { local[user.id] = user.password; });
        return Promise.resolve(local);
      }
      if (userPasswordCache) return Promise.resolve(userPasswordCache);
      return callBackendApi('getUserPasswords', {}).then(function(result) {
        if (!result || !result.ok || !result.passwords) throw new Error(result && result.error || 'Password akun tidak dapat dimuat.');
        userPasswordCache = result.passwords;
        return userPasswordCache;
      });
    }

    function toggleUserPwd(spanId, userId, btn) {
      var el = $(spanId);
      if (!el || !isSA()) return;
      if (el.getAttribute('data-masked') === '0') {
        el.textContent = '********';
        el.setAttribute('data-masked', '1');
        setEyeButton(btn, false);
        return;
      }
      loadUserPasswords().then(function(map) {
        var pwd = map[userId];
        el.textContent = pwd === undefined || pwd === null || pwd === '' ? '(kosong)' : String(pwd);
        el.setAttribute('data-masked', '0');
        setEyeButton(btn, true);
      }).catch(function(error) {
        showToast('Gagal', error && error.message ? error.message : 'Password tidak dapat dimuat.', 'error');
      });
    }

    function persistSessionLock() {
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({
          isAuthenticated: Boolean(state.isAuthenticated),
          currentUserId: state.currentUserId || null,
          activeMenu: state.activeMenu || 'dashboard'
        }));
      } catch (e) {
        console.error('Gagal menyimpan sesi tab.', e);
        showToast('Sesi Tidak Tersimpan', 'Sesi mungkin berakhir saat halaman dimuat ulang.', 'warning');
      }
    }

    function loadInitialState() {
      var base = createDefaultState();
      var p = null, s = null;
      try { var r = localStorage.getItem(STORAGE_KEY); if (r) p = JSON.parse(r); } catch (e) {}
      try { var rs = sessionStorage.getItem(SESSION_KEY); if (rs) s = JSON.parse(rs); }
      catch (e) { console.error('Gagal membaca sesi tab.', e); }
      if (!p && !s) return base;
      var hasPersistedAppState = !!p;
      p = p || {};
      var privateBackendCleanupDone = false;
      try { privateBackendCleanupDone = localStorage.getItem(PRIVATE_BACKEND_CLEANUP_KEY) === '1'; }
      catch (e) { console.error('Tidak dapat memeriksa status pembersihan konfigurasi backend lokal.', e); }
      if (!privateBackendCleanupDone) {
        p.apiConfig = Object.assign({}, p.apiConfig || {}, {
          apiKey: '',
          geminiApiKey: '',
          spreadsheetId: '',
          webAppUrl: ''
        });
        p.pendingCloudSync = false;
        try {
          if (hasPersistedAppState) localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
          localStorage.setItem(PRIVATE_BACKEND_CLEANUP_KEY, '1');
        } catch (e) { console.error('Tidak dapat menghapus konfigurasi backend lama dari penyimpanan lokal.', e); }
      }
      var users = Array.isArray(p.users) && p.users.length ? p.users : base.users;
      if (isGasEnv()) {
        users = users.map(function(user) {
          var clean = Object.assign({}, user);
          delete clean.password;
          return clean;
        });
        if (hasPersistedAppState) {
          p.users = users;
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); }
          catch (e) { console.error('Gagal menghapus kata sandi dari penyimpanan lokal.', e); }
        }
      }
      users.forEach(migrateUserMenuAccess);
      var isAuth = Boolean(s && s.isAuthenticated);
      if (isGasEnv()) {
        try { isAuth = isAuth && Boolean(sessionStorage.getItem(AUTH_TOKEN_KEY)); }
        catch (e) { console.error('Gagal membaca sesi backend.', e); isAuth = false; }
      }
      var uid = (s && s.currentUserId) || null;
      var okUser = isAuth && uid && users.some(function(u) { return u.id === uid && u.status === 'ACTIVE'; });
      var merged = Object.assign({}, base, p, {
        isAuthenticated: okUser,
        currentUserId: okUser ? uid : null,
        activeMenu: (s && s.activeMenu) || 'dashboard',
        expandedSkus: {},
        outboundView: 'list',
        companySettings: Object.assign({}, base.companySettings, p.companySettings || {}, {
          dbConfigPin: (p.companySettings && p.companySettings.dbConfigPin) || ''
        }),
        apiConfig: Object.assign({}, base.apiConfig, p.apiConfig || {}),
        users: users,
        materialCategories: Array.isArray(p.materialCategories) && p.materialCategories.length ? p.materialCategories : base.materialCategories,
        employeeCategories: Array.isArray(p.employeeCategories) && p.employeeCategories.length ? p.employeeCategories : base.employeeCategories,
        vendorEvaluations: Array.isArray(p.vendorEvaluations) ? p.vendorEvaluations : base.vendorEvaluations
      });
      merged.inventory = (merged.inventory || []).filter(function(it) { return Number(it && it.qtyPcs) > 0; });
      return merged;
    }

    function $(id) { return document.getElementById(id); }
    function esc(v) {
      return String(v === undefined || v === null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }
    function et(tag, cls, html) {
      return '<' + tag + (cls ? ' class="' + cls + '"' : '') + '>' + (html === undefined ? '' : html) + C_TAG + tag + '>';
    }
    function todayIso() { return new Date().toISOString().slice(0, 10); }
    function nowTs() { return new Date().toISOString().replace('T', ' ').slice(0, 16); }
    function fmtIDR(n) {
      var value = Number(n);
      if (!isFinite(value)) value = 0;
      var formatted = Math.round(Math.abs(value)).toLocaleString('id-ID');
      return value < 0 ? '(Rp ' + formatted + ')' : 'Rp ' + formatted;
    }
    function parseIDRInput(value) {
      var text = String(value === undefined || value === null ? '' : value).trim();
      if (!text) return NaN;
      var negative = text.charAt(0) === '(' && text.charAt(text.length - 1) === ')';
      text = text.replace(/^Rp\s*/i, '').replace(/^\((.*)\)$/, '$1').replace(/\s/g, '');
      if (!/^\d+$/.test(text) && !/^\d{1,3}(?:\.\d{3})+$/.test(text)) return NaN;
      var amount = Number(text.replace(/\./g, ''));
      return isFinite(amount) ? (negative ? -amount : amount) : NaN;
    }
    function formatMoneyInput(input) {
      var amount = parseIDRInput(input.value);
      if (!isFinite(amount) || amount < 0) {
        input.setCustomValidity('Masukkan harga Rupiah yang valid dan tidak negatif.');
        return;
      }
      input.setCustomValidity('');
      input.value = fmtIDR(amount);
    }
    function unformatMoneyInput(input) {
      var amount = parseIDRInput(input.value);
      input.setCustomValidity('');
      if (isFinite(amount)) input.value = String(amount);
    }
    function readMoneyInput(id) {
      var input = $(id);
      var amount = input ? parseIDRInput(input.value) : NaN;
      if (!isFinite(amount) || amount < 0) {
        if (input) {
          input.setCustomValidity('Masukkan harga Rupiah yang valid dan tidak negatif.');
          input.reportValidity();
        }
        return NaN;
      }
      input.setCustomValidity('');
      return amount;
    }
    function exactNum(v, fb) {
      if (v === '' || v === null || v === undefined) return fb === undefined ? 0 : fb;
      var n = Number(v);
      return isNaN(n) ? (fb === undefined ? 0 : fb) : n;
    }
    function getComp() { return state.companySettings || createDefaultState().companySettings; }
    function getUser() { return state.currentUserId ? state.users.find(function(u) { return u && u.id === state.currentUserId; }) || null : null; }
    function isSA() { var u = getUser(); return u && u.role === 'SUPER_ADMIN'; }
    function canApproveWh() { var u = getUser(); return u && (u.role === 'SUPER_ADMIN' || u.role === 'KEPALA_GUDANG'); }
    function whName(id) {
      if (!id || id === 'ALL' || id === 'WH-ALL') return 'Gudang Umum (WH-ALL)';
      var w = state.warehouseCategories.find(function(x) { return x.id === id; });
      return w ? (w.code + ' - ' + w.name) : id;
    }
    function matName(code) {
      var m = state.materialCategories.find(function(x) { return x.code === code; });
      return m ? m.name : code;
    }
    function empCatName(id) {
      var c = state.employeeCategories.find(function(x) { return x.id === id; });
      return c ? c.name : id;
    }
    function empName(id) {
      var e = state.employees.find(function(x) { return x.id === id; });
      return e ? (e.empCode + ' - ' + e.name) : '-';
    }
    var UOM_OPTIONS = [
      { code: 'PCS', name: 'Buah / unit' },
      { code: 'EA', name: 'Each / satu unit' },
      { code: 'BOX', name: 'Box / kotak' },
      { code: 'CTN', name: 'Karton' },
      { code: 'PACK', name: 'Pack' },
      { code: 'BAG', name: 'Bag / karung' },
      { code: 'PALLET', name: 'Palet' },
      { code: 'ROLL', name: 'Gulungan' },
      { code: 'BTL', name: 'Botol' },
      { code: 'SACHET', name: 'Sachet' },
      { code: 'CAN', name: 'Kaleng' },
      { code: 'DRUM', name: 'Drum' },
      { code: 'SET', name: 'Set' },
      { code: 'PAIR', name: 'Pasang' },
      { code: 'DOZ', name: 'Lusin (12 unit)' },
      { code: 'KG', name: 'Kilogram' },
      { code: 'G', name: 'Gram' },
      { code: 'TON', name: 'Ton metrik' },
      { code: 'L', name: 'Liter' },
      { code: 'ML', name: 'Mililiter' },
      { code: 'M', name: 'Meter' },
      { code: 'CM', name: 'Sentimeter' },
      { code: 'M2', name: 'Meter persegi' },
      { code: 'M3', name: 'Meter kubik' }
    ];
    function uomOptionsHtml(selected) {
      var value = String(selected || '').trim().toUpperCase();
      var known = UOM_OPTIONS.some(function(unit) { return unit.code === value; });
      var out = known || !value ? '' : '<option value="' + esc(value) + '" selected>' + esc(value + ' (satuan tersimpan)') + C_TAG + 'option>';
      UOM_OPTIONS.forEach(function(unit) {
        out += '<option value="' + unit.code + '"' + (unit.code === value ? ' selected' : '') + '>' + esc(unit.code + ' - ' + unit.name) + C_TAG + 'option>';
      });
      return out;
    }
    function setUomSelectValue(id, value) {
      var select = $(id);
      var code = String(value || '').trim().toUpperCase();
      if (!select || !code) return;
      var exists = Array.prototype.some.call(select.options, function(option) { return option.value === code; });
      if (!exists) {
        var option = document.createElement('option');
        option.value = code;
        option.textContent = code + ' (satuan tersimpan)';
        select.appendChild(option);
      }
      select.value = code;
    }
    function hasUnsavedFormDraft() {
      var root = $('module-content');
      if (!root) return false;
      var forms = root.querySelectorAll('form');
      for (var i = 0; i < forms.length; i++) {
        var controls = forms[i].querySelectorAll('input, select, textarea');
        for (var j = 0; j < controls.length; j++) {
          var control = controls[j];
          if (control.disabled || control.type === 'button' || control.type === 'submit' || control.type === 'reset' || control.type === 'hidden') continue;
          if (control.type === 'file' && control.files && control.files.length) return true;
          if (control.type === 'checkbox' || control.type === 'radio') {
            if (control.checked !== control.defaultChecked) return true;
          } else if (control.tagName === 'SELECT') {
            if (Array.prototype.some.call(control.options, function(option) {
              return option.selected !== option.defaultSelected;
            })) return true;
          } else if (control.value !== control.defaultValue) {
            return true;
          }
        }
      }
      return false;
    }
    function whOpts(sel, allLabel) {
      var out = '<option value="ALL"' + (sel === 'ALL' ? ' selected' : '') + '>' + esc(allLabel || 'Semua Gudang') + C_TAG + 'option>';
      state.warehouseCategories.filter(function(w) { return !w.archivedAt; }).forEach(function(w) {
        out += '<option value="' + esc(w.id) + '"' + (sel === w.id ? ' selected' : '') + '>' + esc(w.code + ' - ' + w.name) + C_TAG + 'option>';
      });
      return out;
    }
    function getRackOptionsForWarehouse(warehouseId) {
      return state.racks.filter(function(rack) {
        if (rack.archivedAt) return false;
        var rackWarehouseId = rack.warehouseCategoryId || 'WH-ALL';
        return !warehouseId || warehouseId === 'ALL' || rackWarehouseId === warehouseId ||
          (rackWarehouseId === 'WH-ALL' && warehouseId !== 'WH-ALL');
      });
    }
    function rackAllocationRowHtml(racks, selectId, rackCode, qty) {
      var options = '<option value="">-- Pilih Rak --' + C_TAG + 'option>' +
        racks.map(function(rack) {
          return '<option value="' + esc(rack.code) + '"' + (rack.code === rackCode ? ' selected' : '') + '>' +
            esc(rack.code + ' (' + whName(rack.warehouseCategoryId) + ')') + C_TAG + 'option>';
        }).join('');
      return '<div class="rack-allocation-row grid grid-cols-1 gap-2 items-center">' +
        '<select' + (selectId ? ' id="' + esc(selectId) + '"' : '') + ' data-placeholder="Cari dan pilih rak..." class="rack-allocation-rack w-full px-3 py-2 rounded-xl border bg-white font-mono-code">' + options + C_TAG + 'select>' +
        '<input type="number" min="0" step="any" value="' + (qty === null || qty === undefined ? '' : esc(qty)) + '" placeholder="Qty di rak" aria-label="Qty di rak" class="rack-allocation-qty w-full px-3 py-2 rounded-xl border font-mono-code font-bold" />' +
        '<button type="button" onclick="this.closest(\'.rack-allocation-row\').remove()" class="px-3 py-2 rounded-xl border bg-white text-rose-700">Hapus</button>' +
        C_TAG + 'div>';
    }
    function renderRackAllocationEditor(containerId, racks, options) {
      var opts = options || {};
      return '<div id="' + esc(containerId) + '" class="rack-allocation-editor space-y-2">' +
        '<div class="rack-allocation-rows space-y-2">' +
        rackAllocationRowHtml(racks, opts.firstSelectId || '', opts.initialRack || '', opts.initialQty) +
        C_TAG + 'div>' +
        '<template class="rack-allocation-template">' + rackAllocationRowHtml(racks, '', '', '') + '</template>' +
        '<button type="button" onclick="addRackAllocationRow(\'' + esc(containerId) + '\')" class="px-3 py-1.5 rounded-xl border bg-white text-blue-700 font-semibold">+ Tambah Rak</button>' +
        '</div>';
    }
    function addRackAllocationRow(containerId) {
      var container = $(containerId);
      var rows = container && container.querySelector('.rack-allocation-rows');
      var template = container && container.querySelector('.rack-allocation-template');
      if (!rows || !template) return;
      rows.insertAdjacentHTML('beforeend', template.innerHTML);
      if (typeof enhanceSearchableSelects === 'function' && rows.lastElementChild) {
        enhanceSearchableSelects(rows.lastElementChild);
      }
    }
    function refreshRackAllocationEditor(containerId, racks) {
      var container = $(containerId);
      if (!container) return;
      var template = container.querySelector('.rack-allocation-template');
      if (template) template.innerHTML = rackAllocationRowHtml(racks, '', '', '');
      Array.prototype.forEach.call(container.querySelectorAll('.rack-allocation-rack'), function(select) {
        var selected = select.value;
        select.innerHTML = '<option value="">-- Pilih Rak --' + C_TAG + 'option>' +
          racks.map(function(rack) {
            return '<option value="' + esc(rack.code) + '">' + esc(rack.code + ' (' + whName(rack.warehouseCategoryId) + ')') + C_TAG + 'option>';
          }).join('');
        select.value = racks.some(function(rack) { return rack.code === selected; }) ? selected : '';
        var searchInput = select.parentNode && select.parentNode.querySelector('.searchable-select-input');
        var selectedOption = select.options[select.selectedIndex];
        if (searchInput) {
          searchInput.value = selectedOption && selectedOption.value ? selectedOption.text : '';
          searchInput.setCustomValidity('');
        }
      });
    }
    function syncSingleRackAllocation(containerId, total) {
      var container = $(containerId);
      var rows = container && container.querySelectorAll('.rack-allocation-row');
      if (!rows || rows.length !== 1) return;
      var qtyInput = rows[0].querySelector('.rack-allocation-qty');
      if (qtyInput) qtyInput.value = total;
    }
    function collectRackAllocations(containerId, expectedTotal, warehouseId, allowDefaultRack) {
      var container = $(containerId);
      if (!container) return { valid: false, error: 'Form pembagian rak tidak ditemukan.' };
      var rows = container.querySelectorAll('.rack-allocation-row');
      var allocations = [];
      var total = 0;
      for (var i = 0; i < rows.length; i++) {
        var rackSelect = rows[i].querySelector('.rack-allocation-rack');
        var qtyInput = rows[i].querySelector('.rack-allocation-qty');
        var rackCode = rackSelect ? rackSelect.value : '';
        var qtyRaw = qtyInput ? String(qtyInput.value).trim() : '';
        var qty = qtyRaw === '' ? 0 : Number(qtyRaw);
        if (!rackCode && qty === 0) continue;
        if (!rackCode || qtyRaw === '' || !isFinite(qty) || qty <= 0) {
          return { valid: false, error: 'Setiap pembagian harus memiliki rak dan qty lebih dari nol.' };
        }
        var rack = state.racks.find(function(item) { return item.code === rackCode; });
        if (!rack && allowDefaultRack && rackCode === 'JKT-RCV-A01-R01-L01-B01') {
          rack = { code: rackCode, warehouseCategoryId: 'WH-ALL' };
        }
        if (!rack) return { valid: false, error: 'Salah satu rak pembagian sudah tidak tersedia.' };
        var rackWarehouseId = rack.warehouseCategoryId || 'WH-ALL';
        if (warehouseId && rackWarehouseId !== warehouseId &&
            !(rackWarehouseId === 'WH-ALL' && warehouseId !== 'WH-ALL')) {
          return { valid: false, error: 'Semua rak harus berada di gudang yang dipilih.' };
        }
        var existing = allocations.find(function(item) { return item.rackCode === rackCode; });
        if (existing) existing.qty += qty;
        else allocations.push({ rackCode: rackCode, qty: qty });
        total += qty;
      }
      var expected = Number(expectedTotal);
      var tolerance = Math.max(0.0000001, Math.abs(expected) * 0.000000001);
      if (!isFinite(expected) || expected < 0 || Math.abs(total - expected) > tolerance) {
        return { valid: false, error: 'Total qty pembagian rak harus sama dengan qty yang diterima.' };
      }
      return { valid: true, allocations: allocations, total: total };
    }
    function formatRackAllocationsText(allocations, fallbackRack) {
      if (!Array.isArray(allocations) || !allocations.length) return fallbackRack || '-';
      return allocations.map(function(item) { return item.rackCode + ' (' + item.qty + ')'; }).join(', ');
    }
    function agingDays(d) {
      if (!d) return 0;
      return Math.max(0, Math.floor((Date.now() - new Date(d).getTime()) / 86400000));
    }
    function daysLeft(d) {
      if (!d) return 999;
      return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
    }

    function addLog(mod, act, det) {
      var u = getUser();
      state.systemLogs.unshift({
        id: 'LOG-' + Math.floor(100000 + Math.random() * 899999),
        timestamp: nowTs(),
        module: mod,
        action: act,
        actor: u ? u.name : 'System',
        role: u ? u.role : 'SYSTEM',
        detail: det
      });
      if (state.systemLogs.length > 500) state.systemLogs.length = 500;
    }

    function pushNotif(roles, title, msg, menu, sev) {
      state.notifications.unshift({
        id: 'NTF-' + Math.floor(10000 + Math.random() * 89999),
        targetRoles: roles,
        title: title,
        message: msg,
        menu: menu || 'dashboard',
        time: nowTs(),
        read: false,
        severity: sev || 'blue'
      });
    }

    function showToast(title, msg, type) {
      var c = $('toast-container');
      if (!c) return;
      var brd = type === 'error' ? 'border-rose-300' : (type === 'warning' ? 'border-amber-300' : 'border-emerald-300');
      var el = document.createElement('div');
      el.className = 'pointer-events-auto bg-white border ' + brd + ' rounded-2xl shadow-xl p-3.5 text-xs';
      el.innerHTML = et('div', 'font-bold text-slate-900', esc(title)) + et('div', 'text-slate-600 mt-0.5', esc(msg));
      c.appendChild(el);
      setTimeout(function() { if (el.parentNode) el.parentNode.removeChild(el); }, 4200);
    }

    function isGasEnv() {
      return typeof google !== 'undefined' && google.script && google.script.run;
    }

    var backendSessionWarningShown = false;
    function callBackendApi(action, payload) {
      if (!isGasEnv()) return Promise.reject(new Error('Database hanya tersedia melalui deployment Apps Script privat.'));
      var token;
      try { token = sessionStorage.getItem(AUTH_TOKEN_KEY) || ''; }
      catch (error) { return Promise.reject(new Error('Sesi backend tidak dapat dibaca.')); }
      return new Promise(function(resolve, reject) {
        google.script.run
          .withSuccessHandler(function(result) {
            if (result && result.authRequired && state.isAuthenticated && !backendSessionWarningShown) {
              backendSessionWarningShown = true;
              updateSyncPill('Sesi Berakhir', 'bg-rose-500');
              showToast('Sesi Berakhir', 'Login kembali. Perubahan tersimpan yang belum tersinkron tetap berada di perangkat.', 'warning');
            }
            resolve(result);
          })
          .withFailureHandler(function(e) { reject(new Error(e && e.message ? e.message : 'Apps Script Error')); })
          .apiCall(action, payload || {}, token);
      });
    }

    function updateSyncPill(txt, dotCls) {
      var l = $('sync-label'), d = $('sync-dot');
      if (l) l.textContent = txt;
      if (d) d.className = 'w-2 h-2 rounded-full ' + dotCls;
    }

    function syncPendingStateToSpreadsheet() {
      if (!state.pendingCloudSync || isCloudSyncing) return;
      isCloudSyncing = true;
      var snapshotRevision = localStateRevision;
      var snap = {};
      var keys = ['companySettings', 'recipientCompanies', 'suppliers', 'skuMaster', 'employeeCategories', 'employees', 'assets', 'vendorEvaluations', 'sopDocuments', 'materialCategories', 'warehouseCategories', 'racks', 'inventory', 'rackTransfers', 'supplierReceipts', 'warehouseTransfers', 'stockAdjustments', 'stockOpnames', 'openingStockRequests', 'bongkarMuat', 'cycleCounts', 'deliveryOrders', 'archivedDeliveryOrders', 'ledger', 'systemLogs', 'notifications'];
      keys.forEach(function(k) { snap[k] = state[k]; });
      callBackendApi('syncFullState', snap)
        .then(function(r) {
          isCloudSyncing = false;
          if (r && r.ok) {
            if (snapshotRevision !== localStateRevision) {
              state.pendingCloudSync = true;
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
              updateSyncPill('Menyimpan...', 'bg-amber-400 animate-pulse');
              clearTimeout(syncTimer);
              syncTimer = setTimeout(function() {
                syncTimer = null;
                syncPendingStateToSpreadsheet();
              }, 0);
              return;
            }
            state.pendingCloudSync = false;
            state.pendingCloudSyncUserId = null;
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
            updateSyncPill('Sheets Synced', 'bg-emerald-500');
          } else {
            updateSyncPill(r && r.authRequired ? 'Sesi Berakhir' : 'Sync Warning', r && r.authRequired ? 'bg-rose-500' : 'bg-amber-500');
            console.error('Gagal menyinkronkan data ke Spreadsheet:', r && r.error ? r.error : 'Respons tidak valid.');
          }
        })
        .catch(function(error) {
          isCloudSyncing = false;
          updateSyncPill('Offline Cache', 'bg-rose-500');
          console.error('Gagal menyinkronkan data ke Spreadsheet:', error);
        });
    }

    function saveState(skipCloud, immediate) {
      cleanEmptyInventory();
      persistSessionLock();
      if (!skipCloud) {
        if (!state.pendingCloudSync) state.pendingCloudSyncUserId = state.currentUserId || null;
        state.pendingCloudSync = true;
        state.lastSavedAt = Date.now();
        localStateRevision++;
      }
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
      catch (e) {
        console.error('Gagal menyimpan data aplikasi di perangkat.', e);
        showToast('Gagal Menyimpan', 'Data tidak dapat disimpan di perangkat. Periksa penyimpanan browser.', 'error');
        return false;
      }
      if (skipCloud || !(state.apiConfig && state.apiConfig.autoSync)) return true;
      if (!isGasEnv()) {
        state.pendingCloudSync = false;
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        updateSyncPill('Local Only', 'bg-blue-600');
        return true;
      }
      updateSyncPill('Menyimpan...', 'bg-amber-400 animate-pulse');
      clearTimeout(syncTimer);
      if (immediate) syncPendingStateToSpreadsheet();
      else syncTimer = setTimeout(function() {
        syncTimer = null;
        syncPendingStateToSpreadsheet();
      }, 150);
      return true;
    }

    function mergeLocalMasterFields(key, cloudRows) {
      var fields = {
      skuMaster: ['sku', 'name', 'materialCategory', 'uom', 'gramasiGrams', 'storageTemperature', 'unitWeightKg', 'shelfLifeDays'],
      racks: ['code', 'zone', 'warehouseCategoryId', 'maxVolM3', 'maxPallets'],
      warehouseCategories: ['code', 'name', 'temperature', 'capacityPallets'],
      employees: ['empCode', 'name', 'categoryId', 'position'],
      recipientCompanies: ['code', 'name', 'address'],
      suppliers: ['code', 'name', 'category', 'address']
      }[key];
      if (!fields || !Array.isArray(cloudRows)) return { rows: cloudRows, restored: false };
      var localRows = Array.isArray(state[key]) ? state[key] : [];
      var restored = false;
      var positiveFields = ['gramasiGrams', 'unitWeightKg', 'shelfLifeDays', 'maxVolM3', 'maxPallets', 'capacityPallets'];
      var rows = cloudRows.map(function(cloudRow) {
      var localRow = localRows.find(function(local) {
        return (cloudRow.id && local.id === cloudRow.id) ||
          (cloudRow.sku && local.sku === cloudRow.sku) ||
          (cloudRow.code && local.code === cloudRow.code) ||
          (cloudRow.empCode && local.empCode === cloudRow.empCode);
      });
      if (!localRow) return cloudRow;
      var merged = Object.assign({}, localRow, cloudRow);
      fields.forEach(function(field) {
        var cloudValue = cloudRow[field];
        var localValue = localRow[field];
        var missing = cloudValue === null || cloudValue === undefined || String(cloudValue).trim() === '';
        if (positiveFields.indexOf(field) !== -1 && (!isFinite(Number(cloudValue)) || Number(cloudValue) <= 0)) missing = true;
        var hasLocalValue = localValue !== null && localValue !== undefined && String(localValue).trim() !== '';
        if (positiveFields.indexOf(field) !== -1 && (!isFinite(Number(localValue)) || Number(localValue) <= 0)) hasLocalValue = false;
        if (missing && hasLocalValue) {
          merged[field] = localValue;
          restored = true;
        }
      });
      return merged;
      });
      return { rows: rows, restored: restored };
    }

    function pullFromSpreadsheetBackground(silent) {
      if (!isGasEnv()) return;
      if (!state.isAuthenticated || !state.currentUserId) return Promise.resolve(false);
      if (state.pendingCloudSync) {
        if (state.apiConfig && state.apiConfig.autoSync && !isCloudSyncing) syncPendingStateToSpreadsheet();
        if (!silent) showToast('Perubahan Belum Tersinkron', 'Perubahan lokal tetap disimpan. Sinkronkan terlebih dahulu sebelum menarik data dari Spreadsheet.', 'warning');
        return;
      }
      if (isCloudSyncing) {
        if (!silent) showToast('Sinkronisasi Berlangsung', 'Perubahan lokal sedang disimpan; coba tarik data lagi setelah sinkronisasi selesai.', 'warning');
        return;
      }
      if (pendingSpreadsheetPull) return pendingSpreadsheetPull;
      var pullRevision = localStateRevision;
      var pullAccountRevision = accountDataRevision;
      updateSyncPill('Sinkronisasi...', 'bg-blue-600 animate-pulse');
      pendingSpreadsheetPull = callBackendApi('getAllState')
        .then(function(res) {
          if (pullRevision !== localStateRevision || isCloudSyncing) {
            if (state.pendingCloudSync && state.apiConfig && state.apiConfig.autoSync && !isCloudSyncing) syncPendingStateToSpreadsheet();
            return false;
          }
          if (res && res.ok && res.data) {
            if (hasUnsavedFormDraft()) {
              updateSyncPill('Draft Aktif', 'bg-amber-400');
              if (!silent) showToast('Form Belum Disimpan', 'Simpan atau batalkan perubahan form sebelum menarik data terbaru.', 'warning');
              return false;
            }
            var d = res.data;
            var localHasData = (state.racks && state.racks.length > 0) || (state.inventory && state.inventory.length > 0) || (state.skuMaster && state.skuMaster.length > 0);
            var cloudHasData = (d.racks && d.racks.length > 0) || (d.inventory && d.inventory.length > 0) || (d.skuMaster && d.skuMaster.length > 0) || (d.warehouseCategories && d.warehouseCategories.length > 0);
            if (silent && localHasData && !cloudHasData) {
              saveState(false, true);
              return false;
            }
            if (pullAccountRevision === accountDataRevision && Array.isArray(d.users) && d.users.length) {
              state.users = d.users;
              state.users.forEach(migrateUserMenuAccess);
            }
            if (d.companySettings) state.companySettings = Object.assign({}, state.companySettings, d.companySettings);
            if (Array.isArray(d.materialCategories) && d.materialCategories.length) state.materialCategories = d.materialCategories;
            if (Array.isArray(d.employeeCategories) && d.employeeCategories.length) state.employeeCategories = d.employeeCategories;
            var arrKeys = ['recipientCompanies', 'suppliers', 'skuMaster', 'employees', 'assets', 'vendorEvaluations', 'sopDocuments', 'warehouseCategories', 'racks', 'inventory', 'rackTransfers', 'supplierReceipts', 'warehouseTransfers', 'stockAdjustments', 'stockOpnames', 'openingStockRequests', 'bongkarMuat', 'cycleCounts', 'deliveryOrders', 'archivedDeliveryOrders', 'ledger', 'systemLogs', 'notifications'];
            var shouldResyncPreservedMasterData = false;
            arrKeys.forEach(function(k) {
              var isMasterArray = ['recipientCompanies', 'suppliers', 'skuMaster', 'employees', 'warehouseCategories', 'racks'].indexOf(k) !== -1;
              if (Array.isArray(d[k])) {
                if (isMasterArray && d[k].length === 0 && Array.isArray(state[k]) && state[k].length) {
                  shouldResyncPreservedMasterData = true;
                  return;
                }
                var mergedMasterRows = mergeLocalMasterFields(k, d[k]);
                state[k] = mergedMasterRows.rows;
                if (mergedMasterRows.restored) shouldResyncPreservedMasterData = true;
              } else if (Array.isArray(state[k]) && state[k].length) {
                shouldResyncPreservedMasterData = true;
              } else if (k !== 'rackTransfers' && k !== 'openingStockRequests' && k !== 'vendorEvaluations') {
                state[k] = [];
              }
            });
            cleanEmptyInventory();
            if (shouldResyncPreservedMasterData && state.apiConfig && state.apiConfig.autoSync) {
              saveState(false, true);
            } else {
              state.pendingCloudSync = false;
              saveState(true);
              updateSyncPill('Sheets Connected', 'bg-emerald-500');
            }
            renderApp();
            if (!silent) showToast('Tarik Data DB Berhasil', 'Data terbaru dari Google Spreadsheet dimuat.', 'success');
            return true;
          } else {
            updateSyncPill('Local Cache', 'bg-amber-500');
            if (!silent) showToast('Tarik Data Gagal', (res && res.error) || 'Data Spreadsheet tidak dapat dimuat.', 'error');
            return false;
          }
        })
        .catch(function(error) {
          updateSyncPill('Local Cache', 'bg-amber-500');
          if (!silent) showToast('Tarik Data Gagal', error.message || 'Data Spreadsheet tidak dapat dimuat.', 'error');
          return false;
        }).finally(function() {
          pendingSpreadsheetPull = null;
        });
      return pendingSpreadsheetPull;
    }

    function isPickingComplete(d) {
      if (!d || !Array.isArray(d.items) || !d.items.length) return false;
      if (typeof d.pickingCompleted === 'boolean') return d.pickingCompleted;
      return d.items.every(function(item) {
        return Number(item.reqQty) > 0 && Number(item.pickedQty) === Number(item.reqQty);
      });
    }

    function isShipmentTrackingReady(d) {
      if (!d || !d.suratJalan) return false;
      if (d.suratJalan.printConfirmed === true) return true;
      return d.suratJalan.printConfirmed === undefined && d.deliveryStatus !== 'BELUM_DIKIRIM';
    }

    /* MENU BADGE COUNTERS */
    function getMenuBadgeCount(menuId) {
      if (menuId === 'inventory') return state.rackTransfers.filter(function(x) { return x.status === 'PENDING_APPROVAL'; }).length;
      if (menuId === 'cycle-count') return state.cycleCounts.filter(function(x) { return x.status === 'PENDING_APPROVAL'; }).length;
      if (menuId === 'stock-opname') return state.stockOpnames.filter(function(x) { return x.status === 'PENDING_APPROVAL'; }).length;
      if (menuId === 'opening-stock') return state.openingStockRequests.filter(function(x) { return x.status === 'PENDING_APPROVAL'; }).length;
      if (menuId === 'stock-adjustment') return state.stockAdjustments.filter(function(x) { return x.status === 'PENDING_APPROVAL'; }).length;
      if (menuId === 'wh-transfer') {
        var user = getUser();
        return state.warehouseTransfers.filter(function(x) {
          var warehouseMatch = !user || user.role === 'SUPER_ADMIN' || user.assignedWarehouse === 'WH-ALL' ||
            user.assignedWarehouse === x.fromWarehouseId || user.assignedWarehouse === x.toWarehouseId;
          return warehouseMatch && (x.status === 'PENDING_RECEIPT' || x.status === 'DISCREPANCY_REVIEW');
        }).length;
      }
      if (menuId === 'picking-list') return state.deliveryOrders.filter(function(d) {
        return !d.suratJalan && !isPickingComplete(d) && d.deliveryStatus !== 'DIBATALKAN';
      }).length;
      if (menuId === 'outbound') return state.deliveryOrders.filter(function(d) {
        return (isPickingComplete(d) && !d.suratJalan && d.deliveryStatus !== 'DIBATALKAN') ||
          (d.suratJalan && (!isShipmentTrackingReady(d) || !d.suratJalan.gateVerified));
      }).length;
      if (menuId === 'delivery-tracking') return state.deliveryOrders.filter(function(d) {
        return isShipmentTrackingReady(d) &&
          (d.deliveryStatus === 'BELUM_DIKIRIM' || d.deliveryStatus === 'DALAM_PERJALANAN' || d.deliveryStatus === 'TEMUAN');
      }).length;
      if (menuId === 'inbound-supplier') return state.supplierReceipts.filter(function(x) { return x.qcStatus === 'QUARANTINE'; }).length;
      if (menuId === 'dock') return state.bongkarMuat.filter(function(x) { return x.status !== 'SELESAI'; }).length;
      return 0;
    }

    /* AI OPERATIONAL SUGGESTION & WORKFLOW INSTRUCTION PANEL FOR EVERY MENU */
    function getAiSuggestionForMenu(menuId) {
      var inv = state.inventory.filter(function(i) { return Number(i.qtyPcs) > 0; });
      var expSoon = inv.filter(function(i) { return daysLeft(i.expiryDate) <= 60; });
      var rmOld = inv.filter(function(i) { return i.materialCategory === 'RAW_MATERIAL' && agingDays(i.receivedDate) >= 180; });
      var pendCc = state.cycleCounts.filter(function(x) { return x.status === 'PENDING_APPROVAL'; }).length;
      var pendSo = state.stockOpnames.filter(function(x) { return x.status === 'PENDING_APPROVAL'; }).length;
      var pendOpenStock = state.openingStockRequests.filter(function(x) { return x.status === 'PENDING_APPROVAL'; }).length;
      var pendAdj = state.stockAdjustments.filter(function(x) { return x.status === 'PENDING_APPROVAL'; }).length;
      var pendTrf = state.warehouseTransfers.filter(function(x) { return x.status === 'PENDING_RECEIPT'; }).length;
      var discTrf = state.warehouseTransfers.filter(function(x) { return x.status === 'DISCREPANCY_REVIEW'; }).length;
      var unpicked = getMenuBadgeCount('picking-list');
      var temuanDo = state.deliveryOrders.filter(function(d) { return d.deliveryStatus === 'TEMUAN'; }).length;

      var map = {
        'dashboard': {
          suggest: expSoon.length > 0
            ? 'AI Suggest: Terdeteksi ' + expSoon.length + ' batch mendekati kadaluarsa (<=60 hari). Prioritaskan pengeluaran stok tersebut pada menu Picking List & Surat Jalan (FEFO).'
            : 'AI Suggest: Kondisi stok & FEFO terpantau aman. Lakukan Cycle Count rutin pada rak high-turnover untuk menjaga IRA >= 99%.',
          inst: 'Instruksi: Gunakan filter gudang di peta 2D, klik kotak rak berwarna hijau untuk inspeksi isi batch, dan pantau kartu IRA Analytics.'
        },
        'inbound-supplier': {
          suggest: state.suppliers.length === 0
            ? 'AI Suggest: Master Supplier masih kosong. Anda dapat langsung mengetik nama supplier saat terima barang atau melengkapinya di Master Database.'
            : 'AI Suggest: Pastikan setiap kedatangan Raw Material dicatat Batch & Expired Date-nya secara akurat agar mesin FEFO otomatis mengurutkan prioritas keluar.',
          inst: 'Instruksi: Input No. PO & Surat Jalan Supplier, pilih gudang & rak penempatan (put-away), masukkan Qty Surat Jalan vs Qty Fisik Diterima, lalu cetak GRN.'
        },
        'inventory': {
          suggest: inv.length === 0
            ? 'AI Suggest: Saldo stok saat ini 0. Gunakan tombol Upload File (Template Excel) atau + Input Stok dari Master Database SKU.'
            : 'AI Suggest: Tersedia ' + inv.length + ' batch aktif. Klik pada baris SKU di tabel untuk membuka rincian rak ke bawah tanpa menutup layar.',
          inst: 'Instruksi: Tabel utama menampilkan totalan per SKU. Klik baris SKU untuk expand lokasi rak ke bawah, atau buka tab Transfer Antar Rak untuk memindahkan stok.'
        },
        'opening-stock': {
          suggest: pendOpenStock > 0
            ? 'AI Suggest: Terdapat ' + pendOpenStock + ' pengajuan stok awal yang menunggu persetujuan Kepala Gudang.'
            : 'AI Suggest: Ajukan saldo awal berdasarkan hasil hitung fisik; data belum mengubah stok sampai disetujui Kepala Gudang.',
          inst: 'Instruksi: Pilih SKU, batch, gudang/rak, bucket, expired, dan qty hasil hitung. Kepala Gudang harus menyetujui pengajuan sebelum saldo masuk ke inventori dan jurnal OPENING_BALANCE.'
        },
        'locations': {
          suggest: 'AI Suggest: Saat ini terdapat ' + state.racks.filter(function(r) { return inv.some(function(i) { return i.rackCode === r.code; }); }).length + ' rak terisi dari total ' + state.racks.length + ' rak terdaftar. Konsolidasikan rak dengan saldo kecil agar kapasitas pallet optimal.',
          inst: 'Instruksi: Gunakan filter gudang atau kolom pencarian untuk melihat daftar rak yang terisi lengkap dengan nama rak, rincian SKU di dalamnya, dan jumlah saldonya.'
        },
        'rack-barcode': {
          suggest: 'AI Suggest: Standarisasi kode lokasi [SITE]-[ZONE]-[AISLE]-[RACK]-[LEVEL]-[BIN] mencegah salah put-away hingga 94%. Cetak ulang label segera bila barcode tergores.',
          inst: 'Instruksi: Isi rentang kode rak lalu klik Generate (sistem otomatis menolak duplikat). Gunakan tombol Cetak pada kartu rak untuk cetak satuan.'
        },
        'rack-scanner': {
          suggest: state.inventory.length
            ? 'AI Suggest: Pindai label rak untuk memeriksa SKU, batch, saldo, bucket, dan tanggal expired sebelum proses picking, opname, atau transfer.'
            : 'AI Suggest: Belum ada saldo stok aktif. Pindai label untuk memeriksa lokasi kosong atau input stok melalui menu Inventori.',
          inst: 'Instruksi: Gunakan kamera, scanner USB, atau input manual. Hasil scan dapat diteruskan ke DO/SJ, Stock Opname, atau Cycle Count pada rak tersebut.'
        },
        'occupancy': {
          suggest: 'AI Suggest: Bandingkan estimasi pallet terisi dengan kapasitas Max Pallet di Master Rak. Kalkulator luas memakai dimensi gudang, ukuran pallet, tier, utilisasi rak, dan staging; sesuaikan asumsi dengan layout dan aisle sebenarnya.',
          inst: 'Instruksi: Pilih gudang untuk melihat peta kapasitas pallet tiap rak. Isi panjang/lebar gudang, ukuran pallet, jumlah tier, utilisasi area rak, serta staging untuk menghitung kapasitas dan luas minimum target; gunakan Unduh/Cetak PDF untuk menyimpan laporan.'
        },
        'dock': {
          suggest: getMenuBadgeCount('dock') > 0
            ? 'AI Suggest: Terdapat ' + getMenuBadgeCount('dock') + ' truk dalam antrean/proses dock. Segera selesaikan proses bongkar/muat untuk menjaga Turnaround Time (TAT) < 45 menit.'
            : 'AI Suggest: Seluruh antrean loading dock lancar. Pastikan setiap SKU muatan dipilih dari Master Data agar nama dan UoM tercatat sesuai.',
          inst: 'Instruksi: Klik + Catat Truk, isi jenis Bongkar/Muat, asal supplier atau tujuan customer, tambah satu atau beberapa SKU dari Master Data beserta Qty, lalu lengkapi data armada dan PIC.'
        },
        'picking-list': {
          suggest: unpicked > 0
            ? 'AI Suggest: Ada ' + unpicked + ' Delivery Order menunggu pengambilan barang! Cetak Picking List terlebih dahulu agar operator mengambil batch FEFO #1 sesuai urutan rak.'
            : 'AI Suggest: Semua DO sudah selesai di-picking dan siap diterbitkan Surat Jalan pada menu Surat Jalan Keluar.',
          inst: 'Instruksi: Admin Gudang wajib mencetak Picking List sebelum barang dimuat ke truk, lalu klik Konfirmasi Selesai Picking setelah fisik dikumpulkan di area staging.'
        },
        'outbound': {
          suggest: getMenuBadgeCount('outbound') > 0
            ? 'AI Suggest: Terdapat ' + getMenuBadgeCount('outbound') + ' DO siap terbit Surat Jalan / menunggu verifikasi Gate-Out Security.'
            : 'AI Suggest: Pembuatan DO & Surat Jalan kini tampil di halaman penuh agar Anda leluasa memilih banyak SKU sekaligus.',
          inst: 'Instruksi: Klik + Buat Surat Jalan / DO Baru, pilih PT Tujuan dan beberapa SKU sekaligus, cetak Picking List, lalu terbitkan Surat Jalan ber-QR.'
        },
        'delivery-tracking': {
          suggest: temuanDo > 0
            ? 'AI Suggest: PERHATIAN — Terdapat ' + temuanDo + ' pengiriman berstatus TEMUAN. Segera tinjau catatan kendala lapangan pada tab Temuan.'
            : 'AI Suggest: Tinjau DO yang siap terbit Surat Jalan dan pantau status pengiriman customer dari satu menu.',
          inst: 'Instruksi: Terbitkan SJ dari bagian DO Siap Terbit, buka/cetak SJ dari daftar pengiriman, lalu perbarui status melalui 5 tab.'
        },
        'wh-transfer': {
          suggest: (pendTrf + discTrf) > 0
            ? 'AI Suggest: Terdapat ' + pendTrf + ' transfer menunggu approval gudang penerima dan ' + discTrf + ' TEMUAN selisih yang wajib diselesaikan Kepala Gudang!'
            : 'AI Suggest: Setiap geseran antar gudang mewajibkan konfirmasi jumlah diterima oleh gudang tujuan untuk mencegah selisih stok antar lokasi.',
          inst: 'Instruksi: Gudang penerima input Qty fisik saat konfirmasi. Jika ada selisih, qty masuk Temuan dan tidak otomatis dikembalikan ke pengirim; kedua gudang wajib melampirkan bukti sebelum Kepala Gudang menyelesaikan.'
        },
        'stock-adjustment': {
          suggest: pendAdj > 0
            ? 'AI Suggest: Ada ' + pendAdj + ' pengajuan Penyesuaian Stok menunggu otorisasi Kepala Gudang.'
            : 'AI Suggest: Gunakan Penyesuaian Stok hanya untuk selisih non-opname (misal kemasan bocor/rusak) dengan alasan terdokumentasi.',
          inst: 'Instruksi: Buat pengajuan Tambah/Kurang/Rusak stok beserta alasan -> Kepala Gudang melakukan Approve atau Reject -> Saldo & Ledger terupdate otomatis.'
        },
        'stock-opname': {
          suggest: pendSo > 0
            ? 'AI Suggest: Ada ' + pendSo + ' sesi Stock Opname menyeluruh menunggu persetujuan Kepala Gudang.'
            : 'AI Suggest: Fitur Poka-Yoke aktif — kolom fisik di-nol-kan (0) dan sistem mencegah submit jika masih ada rak/item yang belum di-scan atau dihitung.',
          inst: 'Instruksi: Mulai Sesi SO -> Scan Barcode Rak (atau pilih rak) -> Input Hasil SO -> Pastikan tab "Belum Dihitung" kosong (0) sebelum kirim ke Kepala Gudang.'
        },
        'cycle-count': {
          suggest: pendCc > 0
            ? 'AI Suggest: Terdapat ' + pendCc + ' hasil Blind Cycle Count menunggu approval Kepala Gudang untuk memperbarui skor IRA.'
            : 'AI Suggest: Metode Blind Count menyembunyikan angka sistem dari operator lapangan agar hasil hitung fisik 100% objektif.',
          inst: 'Instruksi: Operator memilih rak & menginput qty fisik -> Kepala Gudang meninjau variance (selisih) -> Klik Approve untuk menyelaraskan stok.'
        },
        'stock-mutation': {
          suggest: 'AI Suggest: Total ' + state.ledger.length + ' jurnal mutasi terekam permanen. Audit transaksi koreksi manual secara berkala untuk menjaga integritas data.',
          inst: 'Instruksi: Gunakan filter Gudang, Jenis Mutasi, dan Rentang Tanggal untuk menelusuri riwayat keluar-masuk stok, lalu export Excel/PDF.'
        },
        'reports': {
          suggest: rmOld.length > 0
            ? 'AI Suggest: Terdeteksi ' + rmOld.length + ' batch Raw Material berumur > 6 bulan (>=180 hari). Laporan lengkap seluruh modul beserta Dashboard Excel siap diunduh.'
            : 'AI Suggest: Laporan terpadu mencakup seluruh modul operasional (Stok, Inbound, Outbound, Bongkar Muat, Transfer, Adjustment, SO, Cycle Count & Ledger) dengan Dashboard Excel.',
          inst: 'Instruksi: Pilih periode & filter gudang, jelajahi tab laporan tiap modul, lalu klik Export Excel Lengkap (dengan Sheet Dashboard KPI) atau Cetak PDF.'
        },
        'employees': {
          suggest: 'AI Suggest: Kelola kategori & penempatan gudang karyawan agar penugasan di Loading Dock, Cycle Count, dan PIC Asset terekam akurat.',
          inst: 'Instruksi: Tambah kategori karyawan di panel kiri, dan kelola master data karyawan di tabel kanan. Data tidak dihapus permanen; arsipkan dan pulihkan melalui menu Master Data.'
        },
        'assets': {
          suggest: 'AI Suggest: Pastikan setiap unit Forklift, Hand Pallet, dan Scanner memiliki label barcode asset dan PIC karyawan penanggung jawab.',
          inst: 'Instruksi: Tambahkan asset gudang, tetapkan PIC karyawan & kondisi, lalu cetak label barcode Code-128 & QR berukuran 10 x 5 cm.'
        },
        'vendor-evaluation': {
          suggest: 'AI Suggest: ' + state.vendorEvaluations.length + ' evaluasi vendor tersimpan. Gunakan indikator dan bobot agar penilaian supplier konsisten.',
          inst: 'Instruksi: Pilih supplier, kategori barang/jasa, isi nilai setiap kriteria berdasarkan metrik, lalu simpan hasil dan rekomendasinya.'
        },
        'master-config': {
          suggest: 'AI Suggest: Simpan logo perusahaan dan daftar PT Tujuan pengiriman agar setiap dokumen Surat Jalan, GRN, dan SOP tercetak resmi.',
          inst: 'Instruksi: Atur identitas PT Solusi Pangan Kita, ubah PIN Keamanan DB/API, kelola daftar PT tujuan berlogo, serta kategori gudang.'
        },
        'sop-manager': {
          suggest: 'AI Suggest: Mesin AI Gemini siap menyusun draf SOP lengkap 7 bab siap cetak multi-halaman sesuai standar keamanan pangan.',
          inst: 'Instruksi: Isi nomor SOP, judul, departemen, dan ruang lingkup, klik Generate SOP dengan Gemini AI, lalu simpan atau cetak PDF.'
        },
        'account': {
          suggest: 'AI Suggest: Unduh Buku Panduan ber-Flowchart sesuai modul yang Anda butuhkan sebagai pegangan standar tim operasional.',
          inst: 'Instruksi: Perbarui foto profil & password Anda, centang modul buku panduan untuk diunduh ke PDF/Excel, atau kelola akun pengguna.'
        },
        'logs': {
          suggest: 'AI Suggest: Seluruh aktivitas login, CRUD master, approval, hingga cetak dokumen tercatat dengan timestamp untuk kebutuhan audit ISO/HACCP.',
          inst: 'Instruksi: Khusus Super Admin — gunakan kolom pencarian untuk melacak aktivitas user tertentu dan unduh laporan audit.'
        },
        'master-db': {
          suggest: 'AI Suggest: Semua perubahan di Master Database langsung tersinkron ke Google Spreadsheet dan otomatis mengisi dropdown di seluruh modul transaksi.',
          inst: 'Instruksi: Pilih tab Master Data (SKU RM/PM, Rak, Gudang, Karyawan, PT Tujuan, Supplier) untuk menambah, mengedit, mengarsipkan, memulihkan, mengunggah template, atau mengekspor semua Master Data.'
        }
      };
      return map[menuId] || { suggest: 'AI Suggest: Sistem siap digunakan.', inst: 'Instruksi: Lengkapi data sesuai prosedur operasional.' };
    }

    function renderAiAdvisorPanel() {
      var slot = $('ai-advisor-slot');
      if (!slot) return;
      var info = getAiSuggestionForMenu(state.activeMenu);
      slot.innerHTML = et('div', 'rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-teal-50 p-3.5 lg:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs shadow-sm',
        et('div', 'flex items-start gap-3',
          et('div', 'w-8 h-8 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0 mt-0.5', ico('sparkles')) +
          et('div', 'space-y-1',
            et('div', 'font-bold text-blue-950', esc(info.suggest)) +
            et('div', 'text-slate-600', esc(info.inst))
          )
        ) +
        et('span', 'px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-[10px] font-mono-code font-bold text-blue-800 shrink-0 self-start md:self-center', 'AI ADVISOR & SOP GUIDE')
      );
    }

    /* PIN GATE & DB CONFIG */
    function openPinGate() {
      var html = '<form onsubmit="verifyDbPin(event)" class="space-y-4">' +
        et('div', 'p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900',
          'Masukkan <strong>PIN Keamanan</strong> yang sudah diatur oleh Super Admin untuk membuka konfigurasi sistem.') +
        et('div', '',
          '<label class="block text-xs font-semibold mb-1">PIN Konfigurasi DB &amp; API' + C_TAG + 'label>' +
          '<input id="pin-input" type="password" maxlength="12" required autofocus placeholder="******" class="w-full px-4 py-3 rounded-xl border border-slate-300 text-center text-lg font-mono-code tracking-widest" />') +
        '<div id="pin-err" class="hidden text-xs text-rose-600 font-semibold">PIN salah. Hubungi Super Admin.' + C_TAG + 'div>' +
        et('div', 'flex justify-end gap-2',
          '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border text-xs cursor-pointer">Batal' + C_TAG + 'button>' +
          '<button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer">Buka Konfigurasi' + C_TAG + 'button>') +
        C_TAG + 'form>';
      openCrudModal('OTORISASI PIN', 'Verifikasi PIN Konfigurasi Database & AI', html);
    }

    function verifyDbPin(e) {
      e.preventDefault();
      var expected = String(getComp().dbConfigPin || '').trim();
      var entered = String($('pin-input').value || '').trim();
      if (!expected || entered !== expected) {
        $('pin-err').classList.remove('hidden');
        return;
      }
      openApiConfigModal();
    }

    function openApiConfigModal() {
      var html = et('div', 'space-y-4 text-xs',
        et('div', 'p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900',
          'Database hanya dapat diakses dari deployment Apps Script privat. Simpan SPREADSHEET_ID dan GEMINI_API_KEY di Setelan Project > Script Properties; jangan masukkan rahasia ke halaman aplikasi atau GitHub.') +
        et('div', 'flex justify-end gap-2 pt-3 border-t',
          '<button type="button" onclick="pullFromSpreadsheetBackground(false)" class="px-3 py-2 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Tarik Data DB' + C_TAG + 'button>' +
          '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border cursor-pointer">Tutup' + C_TAG + 'button>'));
      openCrudModal('KONEKSI DATABASE & AI', 'Konfigurasi Google Spreadsheet & Gemini AI', html);
    }

    var crudPageReturnTarget = '';
    function openCrudModal(badge, title, html) {
      if (!crudPageReturnTarget) {
        var appShell = $('app-shell');
        var loginScreen = $('login-screen');
        crudPageReturnTarget = appShell && !appShell.classList.contains('hidden') ? 'app' : 'login';
        if (appShell) appShell.classList.add('hidden');
        if (loginScreen) loginScreen.classList.add('hidden');
      }
      $('crud-modal-badge').textContent = badge;
      $('crud-modal-title').textContent = title;
      $('crud-modal-body').innerHTML = html;
      $('crud-modal').classList.remove('hidden');
    }
    function closeCrudModal() {
      $('crud-modal').classList.add('hidden');
      var returnTarget = crudPageReturnTarget;
      crudPageReturnTarget = '';
      if (returnTarget === 'app') {
        $('login-screen').classList.add('hidden');
        $('app-shell').classList.remove('hidden');
      } else if (returnTarget === 'login') {
        $('app-shell').classList.add('hidden');
        $('login-screen').classList.remove('hidden');
      }
    }
    var activePrintCleanup = null;
    function openPrintModal(title, html, beforePrint, printCss) {
      if (activePrintCleanup) activePrintCleanup();
      var previousTitle = document.title;
      var printStyle = document.createElement('style');
      printStyle.id = 'wms-print-style';
      printStyle.textContent = '#wms-print-root{display:none!important;font-family:Arial,sans-serif;color:#0f172a}#wms-print-root .doc-table{width:100%;border-collapse:collapse;border:1.5px solid #0f172a}#wms-print-root .doc-table th,#wms-print-root .doc-table td{border:1.5px solid #0f172a;padding:7px 9px}#wms-print-root .doc-table th{background:#e2e8f0}@media print{@page{margin:0}body{margin:0!important;background:#fff!important}body>*:not(#wms-print-root){display:none!important}#wms-print-root{display:block!important;position:static!important;width:auto!important;height:auto!important;overflow:visible!important;padding:8mm!important;background:#fff!important;font-size:11px}#wms-print-root .doc-table{page-break-inside:auto}#wms-print-root .doc-table tr{page-break-inside:avoid;page-break-after:auto}}@media(max-width:640px){#wms-print-root .doc-table{font-size:10px}}' + (printCss || '');
      document.head.appendChild(printStyle);
      var printRoot = document.createElement('div');
      printRoot.id = 'wms-print-root';
      printRoot.innerHTML = html;
      document.body.appendChild(printRoot);
      document.title = title;
      var cleanupTimer;
      var cleanup = function() {
        clearTimeout(cleanupTimer);
        window.removeEventListener('afterprint', cleanup);
        if (printRoot.parentNode) printRoot.parentNode.removeChild(printRoot);
        if (printStyle.parentNode) printStyle.parentNode.removeChild(printStyle);
        document.title = previousTitle;
        if (activePrintCleanup === cleanup) activePrintCleanup = null;
      };
      activePrintCleanup = cleanup;
      window.addEventListener('afterprint', cleanup);
      function printReady() {
        if (activePrintCleanup !== cleanup) return;
        cleanupTimer = setTimeout(cleanup, 60000);
        try { window.print(); } catch (error) { printFailed(error); }
      }
      function printFailed(error) {
        if (activePrintCleanup !== cleanup) return;
        cleanup();
        console.error('Gagal menyiapkan cetakan:', error);
        showToast('Cetak Gagal', error && error.message ? error.message : 'Dokumen tidak dapat disiapkan.', 'error');
      }
      try {
        var preparation = typeof beforePrint === 'function' ? beforePrint(printRoot) : null;
        if (preparation && typeof preparation.then === 'function') preparation.then(printReady, printFailed);
        else printReady();
      } catch (error) {
        printFailed(error);
      }
    }

    function handleLogin(e) {
      e.preventDefault();
      var idn = $('login-username').value.trim().toLowerCase();
      var pwd = $('login-password').value;
      var err = $('login-error');
      if (isGasEnv()) {
        if (isCloudSyncing) {
          err.textContent = 'Sinkronisasi masih berlangsung. Coba lagi.';
          err.classList.remove('hidden');
          return Promise.resolve();
        }
        var loginButton = e.target.querySelector('button[type="submit"]');
        var loginLabel = loginButton ? loginButton.textContent : '';
        if (loginButton) {
          loginButton.disabled = true;
          loginButton.setAttribute('aria-busy', 'true');
          loginButton.innerHTML = '<span class="return-save-spinner" aria-hidden="true"></span>Memeriksa akun...';
        }
        err.classList.add('hidden');
        return callBackendApi('login', { identifier: idn, password: pwd }).then(function(result) {
          if (!result || !result.ok || !result.token || !result.user) throw new Error(result && result.error || 'Login gagal.');
          if ($('login-username').value.trim().toLowerCase() !== idn || $('login-password').value !== pwd) {
            throw new Error('Data masuk berubah. Silakan tekan tombol masuk lagi.');
          }
          if (state.pendingCloudSync && state.pendingCloudSyncUserId !== result.user.id) {
            throw new Error('Ada perubahan lokal yang belum tersinkron dari pengguna lain atau versi lama. Hubungi administrator.');
          }
          sessionStorage.setItem(AUTH_TOKEN_KEY, result.token);
          backendSessionWarningShown = false;
          state.users = state.users.filter(function(user) { return user.id !== result.user.id; });
          state.users.push(result.user);
          state.isAuthenticated = true;
          state.currentUserId = result.user.id;
          state.activeMenu = 'dashboard';
          err.classList.add('hidden');
          $('login-password').value = '';
          saveState(true);
          renderApp();
          if (state.pendingCloudSync) {
            syncPendingStateToSpreadsheet();
            return;
          }
          return pullFromSpreadsheetBackground(false);
        }).catch(function(error) {
          err.textContent = error.message || 'Login gagal.';
          err.classList.remove('hidden');
        }).finally(function() {
          if (loginButton) {
            loginButton.disabled = false;
            loginButton.removeAttribute('aria-busy');
            loginButton.textContent = loginLabel.trim();
          }
        });
      }
      function findUser() {
        return state.users.find(function(x) {
          if (!x || x.password === null || x.password === undefined) return false;
          var username = String(x.username === null || x.username === undefined ? '' : x.username).trim().toLowerCase();
          var empCode = String(x.empCode === null || x.empCode === undefined ? '' : x.empCode).trim().toLowerCase();
          return idn && (username === idn || empCode === idn) && String(x.password) === pwd;
        });
      }
      function finishLogin(u) {
        if (!u) { err.textContent = 'Username / ID karyawan atau kata sandi salah.'; err.classList.remove('hidden'); return; }
        if (u.status !== 'ACTIVE') { err.textContent = 'Akun nonaktif.'; err.classList.remove('hidden'); return; }
        err.classList.add('hidden');
        state.isAuthenticated = true;
        state.currentUserId = u.id;
        state.activeMenu = 'dashboard';
        addLog('Auth', 'LOGIN', 'User ' + u.name + ' (' + u.role + ') login.');
        saveState(false, true);
        renderApp();
      }
      var u = findUser();
      if (u || !isGasEnv()) { finishLogin(u); return; }
      if (state.pendingCloudSync || isCloudSyncing) {
        err.textContent = 'Sinkronisasi data belum selesai. Periksa koneksi dan coba lagi.';
        err.classList.remove('hidden');
        return;
      }
      var button = e.target.querySelector('button[type="submit"]');
      if (button) button.disabled = true;
      err.textContent = 'Memuat data akun terbaru...';
      err.classList.remove('hidden');
      return pullFromSpreadsheetBackground(false).then(function(loaded) {
        if (button) button.disabled = false;
        if ($('login-username').value.trim().toLowerCase() !== idn || $('login-password').value !== pwd) {
          err.textContent = 'Data masuk berubah. Silakan tekan tombol masuk lagi.';
          return;
        }
        if (!loaded) {
          err.textContent = 'Data akun belum dapat disinkronkan. Periksa koneksi dan coba lagi.';
          return;
        }
        finishLogin(findUser());
      });
    }

    function logoutUser(skipBackend) {
      if (skipBackend !== true && !confirmLeaveWarehouseLayout()) return;
      var u = getUser();
      if (u) addLog('Auth', 'LOGOUT', 'User ' + u.name + ' logout.');
      if (isGasEnv()) {
        if (skipBackend !== true) {
          callBackendApi('logout').then(function(result) {
            if (!result || !result.ok) console.error('Gagal menutup sesi backend:', result && result.error);
          }).catch(function(error) { console.error('Gagal menutup sesi backend:', error); });
        }
        try { sessionStorage.removeItem(AUTH_TOKEN_KEY); }
        catch (error) { console.error('Gagal menghapus sesi backend.', error); }
      }
      state.isAuthenticated = false;
      state.currentUserId = null;
      closeTeamChat();
      if ($('crud-modal') && !$('crud-modal').classList.contains('hidden')) closeCrudModal();
      if (typeof resetReturnReceiptHistory === 'function') resetReturnReceiptHistory();
      if (typeof returnReceiptPreview !== 'undefined') returnReceiptPreview = null;
      if ($('team-chat-body')) $('team-chat-body').innerHTML = '';
      teamChatBackendAvailable = false;
      if (typeof pendingVendorImport !== 'undefined') pendingVendorImport = null;
      saveState(true);
      renderApp();
    }

    function toggleSidebar(open) {
      var sb = $('sidebar'), bd = $('mobile-backdrop');
      if (open) { sb.classList.remove('-translate-x-full'); bd.classList.remove('hidden'); }
      else { sb.classList.add('-translate-x-full'); bd.classList.add('hidden'); }
    }

    function switchMenu(id) {
      var u = getUser();
      if (!canAccessMenu(u, id)) {
        showToast('Akses Ditolak', 'Menu ini tidak diaktifkan untuk akun Anda.', 'error');
        return;
      }
      if (id === 'logs' && !isSA()) {
        showToast('Akses Ditolak', 'System Log hanya dapat dibuka oleh Super Admin.', 'error');
        return;
      }
      if (id !== state.activeMenu && !confirmLeaveWarehouseLayout()) return;
      state.activeMenu = id;
      if (id === 'outbound' && !state.preserveOutboundView) state.outboundView = 'list';
      state.preserveOutboundView = false;
      saveState(true);
      toggleSidebar(false);
      if (window.location.hash !== '#menu=' + id) {
        history.pushState({ menu: id }, '', '#menu=' + id);
      }
      renderApp();
    }

    function confirmLeaveWarehouseLayout() {
      var frame = $('warehouse-layout-frame');
      return !frame || frame.dataset.dirty !== 'true' ||
        window.confirm('Perubahan layout belum disimpan. Tinggalkan editor?');
    }

    window.addEventListener('beforeunload', function(event) {
      var frame = $('warehouse-layout-frame');
      if (frame && frame.dataset.dirty === 'true') {
        event.preventDefault();
        event.returnValue = '';
      }
    });

    function toggleNotifDropdown() {
      if (!getUser()) return;
      var panel = $('notification-panel');
      if (!panel) return;
      panel.classList.toggle('hidden');
      renderNotifs();
    }
    function closeNotifPanel() {
      var panel = $('notification-panel');
      if (panel) panel.classList.add('hidden');
    }
    function openNotificationMenu(menu) {
      closeNotifPanel();
      switchMenu(menu);
    }
    function markAllNotifRead() {
      var u = getUser();
      state.notifications.forEach(function(n) { if (n.targetRoles.indexOf(u.role) !== -1) n.read = true; });
      saveState(false, true);
      renderNotifs();
    }
    function openNotificationItem(notificationId, menu) {
      var u = getUser();
      if (!u) return;
      state.notifications.forEach(function(n) {
        if (n.id === notificationId && n.targetRoles.indexOf(u.role) !== -1) n.read = true;
      });
      saveState(false, true);
      closeNotifPanel();
      renderNotifs();
      if (menu) switchMenu(menu);
    }

    function renderBrand() {
      var c = getComp();
      var ini = (c.companyName || 'SPK').split(' ').slice(0, 2).map(function(w) { return w[0] || ''; }).join('').toUpperCase() || 'SPK';
      var inner = c.logoDataUrl ? '<img src="' + c.logoDataUrl + '" class="w-full h-full object-contain bg-white p-0.5" />' : esc(ini);
      ['login-logo-box', 'sidebar-logo-box'].forEach(function(id) { if ($(id)) $(id).innerHTML = inner; });
      ['login-comp-name', 'sidebar-comp-name', 'sidebar-footer-comp', 'header-comp-label'].forEach(function(id) {
        if ($(id)) $(id).textContent = c.companyName || 'PT Solusi Pangan Kita';
      });
      if ($('topbar-bell-ico')) $('topbar-bell-ico').innerHTML = ico('bell');
      if ($('topbar-logout-ico')) $('topbar-logout-ico').innerHTML = ico('logout');
      if ($('sb-logout-ico')) $('sb-logout-ico').innerHTML = ico('logout');
      if ($('theme-toggle-icon')) $('theme-toggle-icon').innerHTML = state.uiTheme === 'dark' ? ico('sun') : ico('moon');
      if ($('language-toggle-icon')) $('language-toggle-icon').innerHTML = '<span class="text-[10px] font-mono-code font-bold">' + (state.uiLanguage === 'en' ? 'EN' : 'ID') + C_TAG + 'span>';
      if ($('team-chat-icon')) $('team-chat-icon').innerHTML = ico('chat');
    }

    function renderNotifs() {
      var u = getUser();
      if (!u) return;
      var list = state.notifications.filter(function(n) { return n.targetRoles.indexOf(u.role) !== -1; });
      var unread = list.filter(function(n) { return !n.read; }).length;
      var b = $('notif-badge');
      if (b) {
        if (unread > 0) { b.textContent = unread; b.classList.remove('hidden'); } else b.classList.add('hidden');
      }
      var subtitle = $('notif-role-subtitle');
      if (subtitle) subtitle.textContent = u.name + ' (' + u.role + ')';
      var listElement = $('notif-list');
      if (!listElement) return;
      listElement.innerHTML = list.length === 0
        ? et('div', 'p-5 text-center text-xs text-slate-400', state.uiLanguage === 'en' ? 'No notifications.' : 'Tidak ada notifikasi.')
        : list.slice(0, 12).map(function(n) {
            return '<button type="button" onclick="openNotificationItem(\'' + esc(n.id) + '\',\'' + esc(n.menu) + '\')" class="w-full p-3 text-left hover:bg-slate-50 cursor-pointer ' + (!n.read ? 'bg-blue-50/40' : '') + '">' +
              et('div', 'text-xs font-bold text-slate-900', esc(n.title)) +
              et('div', 'text-[11px] text-slate-600 mt-0.5', esc(n.message)) +
              et('div', 'text-[10px] font-mono-code text-slate-400 mt-1', esc(n.time)) +
              C_TAG + 'button>';
          }).join('');
    }

    function applyUiPreferences() {
      if (!state.uiTheme) state.uiTheme = 'light';
      document.documentElement.setAttribute('data-theme', state.uiTheme);
      if ($('theme-toggle-icon')) $('theme-toggle-icon').innerHTML = state.uiTheme === 'dark' ? ico('sun') : ico('moon');
      if ($('language-toggle-icon')) $('language-toggle-icon').innerHTML = '<span class="text-[10px] font-mono-code font-bold">' + (state.uiLanguage === 'en' ? 'EN' : 'ID') + C_TAG + 'span>';
      document.documentElement.lang = state.uiLanguage === 'en' ? 'en' : 'id';
    }

    function toggleUiTheme() {
      state.uiTheme = state.uiTheme === 'dark' ? 'light' : 'dark';
      applyUiPreferences();
      saveState(true);
      showToast(state.uiTheme === 'dark' ? 'Dark Mode Aktif' : 'Light Mode Aktif',
        state.uiTheme === 'dark' ? 'Tampilan malam berhasil diaktifkan.' : 'Tampilan terang berhasil diaktifkan.',
        'success');
    }

    function toggleUiLanguage() {
      state.uiLanguage = state.uiLanguage === 'en' ? 'id' : 'en';
      applyUiPreferences();
      saveState(true);
      renderApp();
    }

    function updateDigitalClock() {
      var d = new Date();
      var parts = state.uiLanguage === 'en'
        ? d.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
        : d.toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      ['digital-clock', 'header-digital-clock'].forEach(function(id) {
        var el = $(id);
        if (el) el.textContent = parts;
      });
    }

    function getChatUnreadCount() {
      if (!state.isAuthenticated || !state.currentUserId) return 0;
      var u = getUser();
      if (!u) return 0;
      return (state.teamMessages || []).filter(function(m) {
        return m.senderId !== u.id && (!m.readBy || m.readBy.indexOf(u.id) === -1);
      }).length;
    }

    function updateChatBadge() {
      var badge = $('chat-badge');
      if (!badge) return;
      var count = getChatUnreadCount();
      badge.textContent = count > 99 ? '99+' : count;
      badge.classList.toggle('hidden', count === 0);
      badge.classList.toggle('animate-pulse', count > 0);
    }

    function loadTeamChatPending() {
      try {
        var stored = JSON.parse(sessionStorage.getItem(TEAM_CHAT_PENDING_KEY) || '[]');
        if (!Array.isArray(stored)) throw new Error('Antrean chat tidak valid.');
        return stored.filter(function(item) { return item && item.message && item.message.id && item.message.senderId; })
          .map(function(item) { return { message: item.message, status: 'failed' }; });
      } catch (error) {
        console.error('Gagal membaca antrean chat:', error);
        return [];
      }
    }

    function saveTeamChatPending() {
      try {
        sessionStorage.setItem(TEAM_CHAT_PENDING_KEY, JSON.stringify(teamChatPending));
      } catch (error) {
        console.error('Gagal menyimpan antrean chat:', error);
        showToast('Antrean Tidak Tersimpan', 'Pesan yang belum terkirim dapat hilang jika tab ditutup.', 'warning');
      }
    }

    function mergeTeamMessages(messages) {
      if (!state.isAuthenticated || !state.currentUserId) return false;
      if (!Array.isArray(messages) || !messages.length) return false;
      if (!Array.isArray(state.teamMessages)) state.teamMessages = [];
      var changed = false;
      messages.forEach(function(incoming) {
        if (!incoming || !incoming.id) return;
        var pendingIndex = teamChatPending.findIndex(function(item) {
          return item.message.id === incoming.id && item.message.senderId === state.currentUserId;
        });
        if (pendingIndex !== -1) {
          teamChatPending.splice(pendingIndex, 1);
          saveTeamChatPending();
          changed = true;
        }
        var existing = state.teamMessages.find(function(m) { return m.id === incoming.id; });
        if (!existing) {
          state.teamMessages.unshift(incoming);
          changed = true;
        } else if (Array.isArray(incoming.readBy)) {
          incoming.readBy.forEach(function(userId) {
            if (!existing.readBy) existing.readBy = [];
            if (existing.readBy.indexOf(userId) === -1) {
              existing.readBy.push(userId);
              changed = true;
            }
          });
        }
      });
      state.teamMessages.sort(function(a, b) { return String(b.time).localeCompare(String(a.time)); });
      if (state.teamMessages.length > 500) state.teamMessages.length = 500;
      if (changed) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        updateChatBadge();
        if ($('team-chat-panel') && !$('team-chat-panel').classList.contains('hidden')) openTeamChat();
        else {
          var u = getUser();
          var latest = state.teamMessages.find(function(m) { return m.senderId !== (u ? u.id : ''); });
          if (latest) showToast(state.uiLanguage === 'en' ? 'New Team Message' : 'Pesan Baru',
            latest.senderName + ': ' + latest.text, 'success');
          renderApp();
        }
      }
      return changed;
    }

    function pullTeamMessages() {
      if (!state.isAuthenticated || !state.currentUserId || !isGasEnv()) return Promise.resolve(null);
      var userId = state.currentUserId;
      return callBackendApi('getTeamMessages', { limit: 500 })
        .then(function(res) {
          if (!state.isAuthenticated || state.currentUserId !== userId) return null;
          if (!res || !res.ok || !Array.isArray(res.messages)) {
            throw new Error(res && res.error ? res.error : 'Respons chat backend tidak valid.');
          }
          var wasAvailable = teamChatBackendAvailable;
          teamChatBackendAvailable = true;
          var changed = mergeTeamMessages(res.messages);
          if (!wasAvailable && !changed && $('team-chat-panel') && !$('team-chat-panel').classList.contains('hidden')) {
            openTeamChat();
          }
          return res.messages;
        })
        .catch(function(error) {
          if (!state.isAuthenticated || state.currentUserId !== userId) return null;
          var wasAvailable = teamChatBackendAvailable;
          teamChatBackendAvailable = false;
          console.error('Sinkronisasi chat gagal:', error);
          if (wasAvailable && $('team-chat-panel') && !$('team-chat-panel').classList.contains('hidden')) {
            showToast('Chat gagal disinkronkan', error.message || 'Periksa koneksi backend.', 'error');
            openTeamChat();
          }
          return null;
        });
    }

    function callBackendApiWithBusyRetry(action, payload, maxRetries, onRetry, sessionError) {
      var userId = state.currentUserId;
      var retries = 0;
      function attempt() {
        return callBackendApi(action, payload).then(function(result) {
          if (result && !result.ok && result.error === 'Database sedang digunakan. Silakan coba lagi.' && retries < maxRetries) {
            retries++;
            if (onRetry) onRetry(retries, maxRetries);
            return new Promise(function(resolve) { setTimeout(resolve, 1000 * retries); }).then(function() {
              if (!state.isAuthenticated || state.currentUserId !== userId) throw new Error(sessionError);
              return attempt();
            });
          }
          return result;
        });
      }
      return attempt();
    }

    function callTeamChatMutation(action, payload) {
      return callBackendApiWithBusyRetry(action, payload, 2, null, 'Sesi chat telah berakhir.');
    }

    function setupTeamChatSync() {
      if ('BroadcastChannel' in window) {
        teamChatChannel = new BroadcastChannel('nexus-wms-team-chat');
        teamChatChannel.onmessage = function(event) {
          if (event.data && event.data.type === 'TEAM_CHAT_MESSAGE') mergeTeamMessages([event.data.message]);
        };
      }
      window.addEventListener('storage', function(event) {
        if (event.key !== STORAGE_KEY || !event.newValue) return;
        try {
          var incomingState = JSON.parse(event.newValue);
          if (mergeTeamMessages(incomingState.teamMessages)) {
            pullTeamMessages();
          }
        } catch (e) {}
      });
    }

    function openTeamChat() {
      if (!state.isAuthenticated || !state.currentUserId) { closeTeamChat(); return; }
      var u = getUser();
      if (!u) return;
      var previousInput = $('team-chat-text');
      var draft = previousInput ? previousInput.value : '';
      var focused = previousInput && document.activeElement === previousInput;
      var selectionStart = focused ? previousInput.selectionStart : null;
      var selectionEnd = focused ? previousInput.selectionEnd : null;
      if (!Array.isArray(state.teamMessages)) state.teamMessages = [];
      try {
        var cached = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        if (Array.isArray(cached.teamMessages)) mergeTeamMessages(cached.teamMessages);
      } catch (e) {}
      var unreadMessageIds = state.teamMessages.filter(function(m) {
        return m.senderId !== u.id && (!Array.isArray(m.readBy) || m.readBy.indexOf(u.id) === -1);
      }).map(function(m) { return m.id; });
      if (teamChatBackendAvailable && unreadMessageIds.length && !teamChatMarkingRead) {
        teamChatMarkingRead = true;
        callTeamChatMutation('markTeamMessagesRead', { userId: u.id, messageIds: unreadMessageIds })
          .then(function(res) {
            teamChatMarkingRead = false;
            if (!state.isAuthenticated || state.currentUserId !== u.id) return;
            if (!res || !res.ok) throw new Error(res && res.error ? res.error : 'Gagal menandai pesan telah dibaca.');
            if (Array.isArray(res.messages)) mergeTeamMessages(res.messages);
          })
          .catch(function(error) {
            teamChatMarkingRead = false;
            if (!state.isAuthenticated || state.currentUserId !== u.id) return;
            showToast('Status pesan gagal disimpan', error.message || 'Periksa koneksi backend.', 'error');
          });
      }
      updateChatBadge();
      var accountButtons = state.users.map(function(user) {
        return '<button type="button" onclick="insertChatMention(\'' + esc(user.username) + '\')" class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-blue-50 text-[11px] font-semibold cursor-pointer">@' + esc(user.username) + C_TAG + 'button>';
      }).join('');
      var visibleMessages = state.teamMessages.concat(teamChatPending.filter(function(item) {
        return item.message.senderId === u.id;
      }).map(function(item) { return Object.assign({}, item.message, { deliveryStatus: item.status }); }));
      visibleMessages.sort(function(a, b) { return String(a.time).localeCompare(String(b.time)); });
      var messages = visibleMessages.map(function(m) {
        var mine = m.senderId === u.id;
        var bubble = esc(m.text).replace(/@([A-Za-z0-9_-]+)/g, '<strong class="text-blue-600">@$1</strong>');
        var status = m.deliveryStatus === 'sending' ? ' · ' + (state.uiLanguage === 'en' ? 'Sending...' : 'Mengirim...') :
          m.deliveryStatus === 'failed' ? ' · ' + (state.uiLanguage === 'en' ? 'Not sent' : 'Belum terkirim') +
            ' <button type="button" onclick="retryTeamChat(\'' + esc(m.id) + '\')" class="underline cursor-pointer">' +
            (state.uiLanguage === 'en' ? 'Retry' : 'Coba lagi') + C_TAG + 'button>' : '';
        return '<div class="flex ' + (mine ? 'justify-end' : 'justify-start') + '">' +
          '<div class="max-w-[82%] rounded-2xl px-3 py-2 ' + (mine ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-900') + '">' +
          '<div class="text-[10px] ' + (mine ? 'text-blue-100' : 'text-slate-500') + ' font-semibold">' + esc(m.senderName) + C_TAG + 'div>' +
          '<div class="text-xs mt-0.5 whitespace-pre-wrap">' + bubble + C_TAG + 'div>' +
          '<div class="text-[9px] mt-1 ' + (mine ? 'text-blue-100' : 'text-slate-400') + '">' + esc(m.time) + status + C_TAG + 'div>' +
          C_TAG + 'div>' + C_TAG + 'div>';
      }).join('');
      if (!messages) messages = '<div class="py-14 text-center text-xs text-slate-400">' + (state.uiLanguage === 'en' ? 'No messages yet.' : 'Belum ada percakapan.') + C_TAG + 'div>';
      var html =
        '<div class="rounded-xl border border-slate-200 bg-slate-50 p-2"><div class="flex flex-wrap gap-1">' + accountButtons + C_TAG + 'div></div>' +
        '<div id="team-chat-list" class="h-[270px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 space-y-2">' + messages + C_TAG + 'div>' +
        '<form onsubmit="sendTeamChat(event)" class="flex gap-2">' +
          '<textarea id="team-chat-text" required rows="2" maxlength="1000" onkeydown="handleTeamChatKeydown(event)" placeholder="' + (state.uiLanguage === 'en' ? 'Write a message...' : 'Tulis pesan...') + '" class="flex-1 resize-none px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-600"></textarea>' +
          '<button type="submit" class="px-3 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold cursor-pointer">' + (state.uiLanguage === 'en' ? 'Send' : 'Kirim') + C_TAG + 'button>' +
        C_TAG + 'form>';
      $('team-chat-title').textContent = state.uiLanguage === 'en' ? 'Internal Team Chat' : 'Percakapan Internal Tim';
      if ($('team-chat-email-btn')) $('team-chat-email-btn').innerHTML = ico('mail');
      var syncNotice = teamChatBackendAvailable
        ? ''
        : '<div class="px-3 py-2 text-[10px] text-amber-900 bg-amber-50 border-b border-amber-200">' +
          (state.uiLanguage === 'en'
            ? 'Shared chat is disconnected. New messages cannot be sent until it reconnects.'
            : 'Chat bersama belum terhubung. Pesan baru tidak dapat dikirim sampai tersambung kembali.') +
          C_TAG + 'div>';
      $('team-chat-body').innerHTML = syncNotice + html;
      var newInput = $('team-chat-text');
      if (newInput) {
        newInput.value = draft;
        if (focused) { newInput.focus(); newInput.setSelectionRange(selectionStart, selectionEnd); }
      }
      $('team-chat-panel').classList.remove('hidden');
      setTimeout(function() {
        var list = $('team-chat-list');
        if (list) list.scrollTop = list.scrollHeight;
      }, 20);
    }

    function closeTeamChat() {
      var panel = $('team-chat-panel');
      if (panel) panel.classList.add('hidden');
    }

    function insertChatMention(username) {
      var input = $('team-chat-text');
      if (!input) return;
      input.value = (input.value ? input.value + ' ' : '') + '@' + username + ' ';
      input.focus();
    }

    function handleTeamChatKeydown(event) {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && !event.repeat) {
        event.preventDefault();
        sendTeamChat(event);
      }
    }

    function sendTeamChat(event) {
      event.preventDefault();
      var input = $('team-chat-text');
      if (!input || !state.isAuthenticated || !state.currentUserId) return;
      var text = input.value.trim();
      if (!text) return;
      var u = getUser();
      if (!u) return;
      var message = {
        id: 'CHAT-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10),
        senderId: u.id,
        senderName: u.name,
        text: text,
        time: nowTs(),
        readBy: [u.id]
      };
      teamChatPending.push({ message: message, status: 'sending' });
      saveTeamChatPending();
      input.value = '';
      openTeamChat();
      return deliverTeamChat(message);
    }

    function retryTeamChat(id) {
      var item = teamChatPending.find(function(entry) {
        return entry.message.id === id && entry.message.senderId === state.currentUserId;
      });
      if (!state.isAuthenticated || !item || item.status === 'sending') return;
      item.status = 'sending';
      saveTeamChatPending();
      openTeamChat();
      return deliverTeamChat(item.message);
    }

    function deliverTeamChat(message) {
      return callTeamChatMutation('sendTeamMessage', { message: message })
        .then(function(res) {
          if (!res || !res.ok || !res.message) throw new Error(res && res.error ? res.error : 'Backend tidak mengonfirmasi penyimpanan pesan.');
          teamChatPending = teamChatPending.filter(function(item) { return item.message.id !== message.id; });
          saveTeamChatPending();
          if (!state.isAuthenticated || state.currentUserId !== message.senderId) return;
          mergeTeamMessages([res.message]);
          state.users.filter(function(user) { return message.text.indexOf('@' + user.username) !== -1; }).forEach(function(user) {
            pushNotif([user.role], state.uiLanguage === 'en' ? 'You were mentioned' : 'Anda ditandai',
              message.senderName + ': ' + message.text, state.activeMenu, 'blue');
          });
          addLog(state.uiLanguage === 'en' ? 'Team Chat' : 'Percakapan Tim', 'SEND_TEAM_CHAT', message.text);
          saveState(false, true);
          if (teamChatChannel) teamChatChannel.postMessage({ type: 'TEAM_CHAT_MESSAGE', message: res.message });
          if ($('team-chat-panel') && !$('team-chat-panel').classList.contains('hidden')) openTeamChat();
        })
        .catch(function(error) {
          var item = teamChatPending.find(function(entry) { return entry.message.id === message.id; });
          if (!item) return;
          item.status = 'failed';
          saveTeamChatPending();
          if (!state.isAuthenticated || state.currentUserId !== message.senderId) return;
          teamChatBackendAvailable = false;
          if ($('team-chat-panel') && !$('team-chat-panel').classList.contains('hidden')) openTeamChat();
          showToast(state.uiLanguage === 'en' ? 'Message Not Sent' : 'Pesan Belum Terkirim',
            error.message || 'Periksa koneksi backend.', 'error');
        });
    }

    function composeTeamEmail() {
      var input = $('team-chat-text');
      var text = input ? input.value.trim() : '';
      var taggedEmails = [];
      if (text) {
        state.users.forEach(function(user) {
          if (text.indexOf('@' + user.username) !== -1 && user.email) taggedEmails.push(user.email);
        });
      }
      var subject = encodeURIComponent(state.uiLanguage === 'en' ? 'NexusWMS Team Message' : 'Pesan Tim NexusWMS');
      var body = encodeURIComponent(text || (state.uiLanguage === 'en' ? 'Please review this message in NexusWMS.' : 'Silakan tinjau pesan ini di NexusWMS.'));
      window.location.href = 'mailto:' + taggedEmails.join(',') + '?subject=' + subject + '&body=' + body;
    }

    function renderApp() {
      var oldMenuNav = $('sidebar-nav');
      if (oldMenuNav) {
        if (!state.menuOpenCategories || typeof state.menuOpenCategories !== 'object') state.menuOpenCategories = {};
        oldMenuNav.querySelectorAll('details[data-menu-category]').forEach(function(detail) {
          state.menuOpenCategories[detail.getAttribute('data-menu-category')] = detail.open;
        });
      }
      renderBrand();
      if (state.isAuthenticated && (!getUser() || getUser().status !== 'ACTIVE')) {
        state.isAuthenticated = false;
        state.currentUserId = null;
        persistSessionLock();
      }
      if (!state.isAuthenticated || !state.currentUserId) {
        closeTeamChat();
        var oldLayoutFrame = $('warehouse-layout-frame');
        if (oldLayoutFrame) oldLayoutFrame.remove();
        $('login-screen').classList.remove('hidden');
        $('app-shell').classList.add('hidden');
        return;
      }
      $('login-screen').classList.add('hidden');
      $('app-shell').classList.remove('hidden');
      var u = getUser();
      $('sidebar-user-name').textContent = u.name;
      $('sidebar-user-title').textContent = u.title;
      $('sidebar-user-role').textContent = u.role;
      $('sidebar-user-id').textContent = u.empCode;
      $('topbar-user-label').textContent = u.name + ' (' + u.role + ')';
      var ini = u.name.split(' ').slice(0, 2).map(function(w) { return w[0] || ''; }).join('').toUpperCase();
      $('sidebar-user-avatar').innerHTML = u.avatarUrl ? '<img src="' + u.avatarUrl + '" class="w-full h-full object-cover" />' : esc(ini);
      $('header-wh-scope').textContent = whName(u.assignedWarehouse);

      var visMenus = MENUS.filter(function(m) {
        if (m.id === 'logs' && !isSA()) return false;
        if (m.id === 'master-config' && !isSA() && u.role !== 'KEPALA_GUDANG') return false;
        if (!canAccessMenu(u, m.id)) return false;
        return true;
      });
      if (!visMenus.some(function(m) { return m.id === state.activeMenu; })) state.activeMenu = visMenus.length ? visMenus[0].id : 'account';

      var menuGroups = {};
      visMenus.forEach(function(m) {
        var cat = getMenuCategory(m.id);
        if (!menuGroups[cat]) menuGroups[cat] = [];
        menuGroups[cat].push(m);
      });
      var navHtml = '';
      var menuCategoryOrder = ['Dashboard & Laporan', 'Operasional Gudang', 'Pengiriman & Surat Jalan', 'Master Data & Sistem', 'Lainnya'];
      var menuCategoryNames = menuCategoryOrder.filter(function(cat) { return menuGroups[cat] && menuGroups[cat].length; });
      menuCategoryNames.concat(Object.keys(menuGroups).filter(function(cat) { return menuCategoryOrder.indexOf(cat) === -1; }))
        .forEach(function(cat) {
        var groupIsActive = menuGroups[cat].some(function(m) { return m.id === state.activeMenu; });
        var keepCategoryOpen = state.menuOpenCategories && state.menuOpenCategories[cat];
        var categoryIsOpen = keepCategoryOpen === true || (keepCategoryOpen !== false && groupIsActive);
        var items = menuGroups[cat].map(function(m) {
          var act = m.id === state.activeMenu;
          var cls = act ? 'bg-blue-700 text-white shadow-sm border border-blue-500/40' : 'text-slate-300 hover:bg-slate-900 hover:text-white border border-transparent';
          var cnt = getMenuBadgeCount(m.id);
          var badgeHtml = cnt > 0
            ? et('span', 'ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono-code font-bold ' + (act ? 'bg-white text-blue-800' : 'bg-amber-500 text-slate-950'), cnt)
            : (m.id === 'logs' ? et('span', 'text-[9px] font-mono-code px-1.5 py-0.5 rounded bg-slate-800 text-amber-300', 'SA') : '');
          return '<button onclick="switchMenu(\'' + m.id + '\')" title="' + esc(getMenuLabel(m)) + '" ' + (act ? 'aria-current="page" ' : '') + 'class="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer ' + cls + '">' +
            '<span class="flex items-center min-w-0"><span class="menu-icon">' + getMenuIcon(m.id) + C_TAG + 'span><span class="truncate text-left">' + esc(getMenuLabel(m)) + C_TAG + 'span>' + C_TAG + 'span>' + badgeHtml + C_TAG + 'button>';
        }).join('');
        navHtml += '<details data-menu-category="' + esc(cat) + '" class="mb-1 rounded-xl ' + (groupIsActive ? 'bg-slate-900/40' : '') + '" ' + (categoryIsOpen ? 'open' : '') + '><summary class="px-2.5 py-2 text-[10px] font-mono-code font-bold uppercase tracking-wide text-slate-400 hover:text-slate-200 cursor-pointer">' + esc(getCategoryLabel(cat)) + ' <span class="ml-1 text-slate-600">(' + menuGroups[cat].length + ')</span></summary><div class="space-y-0.5 px-1 pb-1">' + items + '</div></details>';
      });
      $('sidebar-nav').innerHTML = navHtml;
      $('sidebar-nav').querySelectorAll('details[data-menu-category]').forEach(function(detail) {
        detail.addEventListener('toggle', function() {
          if (!state.menuOpenCategories || typeof state.menuOpenCategories !== 'object') state.menuOpenCategories = {};
          state.menuOpenCategories[detail.getAttribute('data-menu-category')] = detail.open;
        });
      });

      var cur = visMenus.find(function(m) { return m.id === state.activeMenu; }) || visMenus[0];
      $('header-title').textContent = getMenuLabel(cur);

      renderNotifs();
      updateChatBadge();
      renderAiAdvisorPanel();
      renderActiveModule();
    }

    function exportExcel(rows, sheet, file) {
      if (!rows || !rows.length) { showToast('Data Kosong', 'Tidak ada data untuk diunduh.', 'warning'); return; }
      var wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), sheet);
      XLSX.writeFile(wb, file);
    }

    function docHeaderHtml(title, code) {
      var c = getComp();
      var logo = c.logoDataUrl ? '<img src="' + c.logoDataUrl + '" style="width:52px;height:52px;object-fit:contain;border:1px solid #cbd5e1;border-radius:8px;padding:3px;" />' : '';
      return '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f172a;padding-bottom:10px;margin-bottom:14px;">' +
        '<div style="display:flex;align-items:center;gap:12px;">' + logo +
        '<div><div style="font-size:15px;font-weight:800;text-transform:uppercase;">' + esc(c.companyName) + '</div>' +
        '<div style="font-size:11px;color:#475569;">' + esc(c.companyAddress) + ' | Telp: ' + esc(c.companyPhone) + '</div>' +
        '<div style="font-size:12px;font-weight:700;color:#1d4ed8;margin-top:2px;">' + esc(title) + '</div></div></div>' +
        '<div style="text-align:right;font-family:monospace;font-size:11px;"><strong>' + esc(code) + '</strong><br/>Cetak: ' + nowTs() + '</div></div>';
    }

    function compressImage(file, maxW, maxH, mime, q) {
      return new Promise(function(resolve) {
        var r = new FileReader();
        r.onload = function(e) {
          var img = new Image();
          img.onload = function() {
            var cv = document.createElement('canvas');
            var sc = Math.min(1, maxW / img.width, maxH / img.height);
            cv.width = Math.round(img.width * sc);
            cv.height = Math.round(img.height * sc);
            cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
            resolve(cv.toDataURL(mime || 'image/jpeg', q || 0.8));
          };
          img.src = e.target.result;
        };
        r.readAsDataURL(file);
      });
    }

    function renderBarcode(id, val) {
      var el = $(id);
      if (!el || typeof JsBarcode === 'undefined') return;
      try {
        JsBarcode(el, String(val), { format: 'CODE128', width: 1.5, height: 34, displayValue: false, margin: 0 });
        var w = el.getAttribute('width'), h = el.getAttribute('height');
        if (w && h && !el.getAttribute('viewBox')) el.setAttribute('viewBox', '0 0 ' + parseFloat(w) + ' ' + parseFloat(h));
        el.removeAttribute('width');
        el.removeAttribute('height');
        el.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      } catch (e) {}
    }

    function renderQr(id, val, sz) {
      var el = $(id);
      if (!el || typeof QRCode === 'undefined') return;
      el.innerHTML = '';
      try { new QRCode(el, { text: String(val), width: sz || 44, height: sz || 44, correctLevel: QRCode.CorrectLevel.M }); } catch (e) {}
    }
