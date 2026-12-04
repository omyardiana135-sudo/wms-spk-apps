
    function renderActiveModule() {
      var c = $('module-content');
      if (!c) return;
      var focusSearch = null;
      var activeElement = document.activeElement;
      if (activeElement && c.contains(activeElement) && activeElement.tagName === 'INPUT' &&
          /^Cari\b/i.test(activeElement.getAttribute('placeholder') || '')) {
        focusSearch = {
          id: activeElement.id,
          placeholder: activeElement.getAttribute('placeholder'),
          oninput: activeElement.getAttribute('oninput'),
          value: activeElement.value,
          selectionStart: activeElement.selectionStart,
          selectionEnd: activeElement.selectionEnd
        };
      }
      stopRackCameraScan();
      try {
        switch (state.activeMenu) {
          case 'dashboard': renderDashboard(c); break;
          case 'inbound-supplier': renderInboundSupplier(c); break;
          case 'return-receiving': renderReturnReceiving(c); break;
          case 'inventory': renderInventory(c); break;
          case 'opening-stock': renderOpeningStock(c); break;
          case 'locations': renderLocations(c); break;
          case 'rack-barcode': renderRackBarcode(c); break;
          case 'pallet-label': renderPalletLabel(c); break;
          case 'rack-scanner': renderRackScanner(c); break;
          case 'occupancy': renderOccupancy(c); break;
          case 'warehouse-layout': renderWarehouseLayout(c); break;
          case 'dock': renderDock(c); break;
          case 'picking-list': renderPickingList(c); break;
          case 'outbound': renderOutbound(c); break;
          case 'delivery-tracking': renderDeliveryTracking(c); break;
          case 'wh-transfer': renderWhTransfer(c); break;
          case 'stock-adjustment': renderStockAdjustment(c); break;
          case 'stock-opname': renderStockOpname(c); break;
          case 'cycle-count': renderCycleCount(c); break;
          case 'stock-mutation': renderStockMutation(c); break;
          case 'reports': renderReports(c); break;
          case 'employees': renderEmployees(c); break;
          case 'assets': renderAssets(c); break;
          case 'vendor-evaluation': renderVendorEvaluation(c); break;
          case 'master-config': renderMasterConfig(c); break;
          case 'sop-manager': renderSop(c); break;
          case 'account': renderAccount(c); break;
          case 'logs': renderLogs(c); break;
          case 'master-db': renderMasterDb(c); break;
          default: renderDashboard(c);
        }
      } catch (err) {
        c.innerHTML = et('div', 'p-6 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800', '<strong>Error Modul:</strong> ' + esc(err.message));
      }
      if (focusSearch) {
        var target = focusSearch.id ? $(focusSearch.id) : null;
        if (!target || target.value !== focusSearch.value) {
          target = null;
          var inputs = c.querySelectorAll('input');
          for (var i = 0; i < inputs.length; i++) {
            if (inputs[i].getAttribute('placeholder') === focusSearch.placeholder &&
                inputs[i].getAttribute('oninput') === focusSearch.oninput &&
                inputs[i].value === focusSearch.value) {
              target = inputs[i];
              break;
            }
          }
        }
        if (target && target.value === focusSearch.value) {
          target.focus();
          if (typeof target.setSelectionRange === 'function' &&
              focusSearch.selectionStart !== null && focusSearch.selectionEnd !== null) {
            target.setSelectionRange(focusSearch.selectionStart, focusSearch.selectionEnd);
          }
        }
      }
    }

    function handleWarehouseLayoutMessage(event) {
      var frame = $('warehouse-layout-frame');
      var message = event.data;
      if (frame && event.source === frame.contentWindow && message &&
          message.channel === 'wms-layout-dirty' && typeof message.dirty === 'boolean') {
        frame.dataset.dirty = String(message.dirty);
        return;
      }
      if (frame && event.source === frame.contentWindow && message &&
          message.channel === 'wms-layout-toggle-expanded' && state.isAuthenticated &&
          state.activeMenu === 'warehouse-layout' && canAccessMenu(getUser(), 'warehouse-layout')) {
        toggleWarehouseLayoutExpanded();
        return;
      }
      if (!frame || event.source !== frame.contentWindow || !message ||
          message.channel !== 'wms-layout-request' || !Number.isSafeInteger(message.id) ||
          ['getWarehouseLayouts', 'getWarehouseLayout', 'saveWarehouseLayout', 'deleteWarehouseLayout'].indexOf(message.action) === -1) return;
      if (!state.isAuthenticated || state.activeMenu !== 'warehouse-layout' || !canAccessMenu(getUser(), 'warehouse-layout')) {
        event.source.postMessage({ channel: 'wms-layout-response', id: message.id, error: 'Akses layout tidak tersedia.' }, '*');
        return;
      }
      var userId = state.currentUserId;
      callBackendApi(message.action, message.payload).then(function(result) {
        if (!state.isAuthenticated || state.currentUserId !== userId || state.activeMenu !== 'warehouse-layout' ||
            !canAccessMenu(getUser(), 'warehouse-layout') || $('warehouse-layout-frame') !== frame) return;
        event.source.postMessage({ channel: 'wms-layout-response', id: message.id, result: result }, '*');
      }, function(error) {
        if ($('warehouse-layout-frame') === frame) {
          event.source.postMessage({ channel: 'wms-layout-response', id: message.id, error: error.message }, '*');
        }
      });
    }

    var warehouseLayoutBridgeInstalled = false;
    function toggleWarehouseLayoutExpanded() {
      var container = $('warehouse-layout-container');
      var frame = $('warehouse-layout-frame');
      if (!container || !frame) return;
      var expanded = container.classList.toggle('expanded');
      frame.contentWindow.postMessage({ channel: 'wms-layout-expanded', expanded: expanded }, '*');
    }

    function renderWarehouseLayout(c) {
      if (!warehouseLayoutBridgeInstalled) {
        window.addEventListener('message', handleWarehouseLayoutMessage);
        warehouseLayoutBridgeInstalled = true;
      }
      var existing = $('warehouse-layout-frame');
      if (existing && c.contains(existing) && existing.dataset.owner === String(state.currentUserId)) return;
      var source = $('warehouse-layout-source');
      if (!source || !source.textContent.trim()) {
        c.innerHTML = et('div', 'p-6 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800',
          'Editor layout hanya tersedia pada build Apps Script.');
        return;
      }
      var html = JSON.parse(source.textContent);
      if (typeof html !== 'string') throw new Error('Sumber editor layout tidak valid.');
      c.innerHTML = '';
      var container = document.createElement('div');
      container.id = 'warehouse-layout-container';
      container.className = 'warehouse-layout-container';
      var frame = document.createElement('iframe');
      frame.id = 'warehouse-layout-frame';
      frame.dataset.owner = String(state.currentUserId);
      frame.dataset.dirty = 'false';
      frame.title = 'Editor layout gudang 2D dan 3D';
      frame.className = 'w-full border rounded-xl bg-white';
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-downloads allow-modals allow-popups allow-popups-to-escape-sandbox');
      frame.srcdoc = html;
      container.appendChild(frame);
      c.appendChild(container);
    }

    var returnReceiptHistory = [];
    var returnHistoryOwner = null;
    var returnHistoryLoaded = false;
    var returnHistoryError = '';
    var returnHistoryRequest = null;
    var returnHistorySequence = 0;
    var returnReceiptPreview = null;
    var returnPendingRequest = null;
    var returnPendingOwner = null;
    var returnSaveInFlight = false;
    var returnReceiptTab = 'form';

    function setReturnSaveButtonState(button, saving, retry) {
      button.disabled = saving;
      button.setAttribute('aria-busy', saving ? 'true' : 'false');
      if (saving) {
        button.innerHTML = '<span class="return-save-spinner" aria-hidden="true"></span>Sedang menyimpan...';
      } else {
        button.textContent = retry ? 'Coba Simpan Lagi' : 'Simpan & Siapkan Email';
      }
    }

    function returnWarehouseOptions() {
      return '<option value="" disabled selected>Pilih gudang...</option>' +
        state.warehouseCategories.filter(function(w) { return !w.archivedAt; }).map(function(w) {
          return '<option value="' + esc(w.id) + '">' + esc(w.code + ' - ' + w.name) + '</option>';
        }).join('');
    }

    function returnSkuRowHtml() {
      var options = '<option value="" disabled selected>Pilih SKU...</option>' +
        state.skuMaster.filter(function(s) { return !s.archivedAt; }).map(function(s) {
          return '<option value="' + esc(s.sku) + '">' + esc(s.sku + ' - ' + s.name) + '</option>';
        }).join('');
      return '<div class="return-item grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 rounded-xl border p-3">' +
        '<label class="lg:col-span-2 font-semibold">SKU<select class="return-sku w-full px-3 py-2 rounded-xl border" required onchange="updateReturnStatus()">' + options + '</select></label>' +
        '<label class="font-semibold">Qty SJ<input class="return-sjqty w-full px-3 py-2 rounded-xl border" type="number" min="0" max="1000000000" step="0.000001" required oninput="updateReturnStatus()" /></label>' +
        '<label class="font-semibold">Qty Fisik<input class="return-physical w-full px-3 py-2 rounded-xl border" type="number" min="0" max="1000000000" step="0.000001" required oninput="updateReturnStatus()" /></label>' +
        '<label class="font-semibold">Selisih<input class="return-difference w-full px-3 py-2 rounded-xl border bg-slate-50" readonly value="-" /></label>' +
        '<label class="font-semibold">Kondisi<select data-searchable="1" class="return-condition w-full px-3 py-2 rounded-xl border" onchange="updateReturnStatus()"><option selected>Baik</option><option>Rusak</option><option>Kemasan Penyok</option><option>Kadaluarsa/ED Dekat</option></select></label>' +
        '<button type="button" class="text-rose-700 text-left font-semibold" onclick="removeReturnSkuRow(this)">Hapus baris</button></div>';
    }

    function renderReturnReceiving(c) {
      var localNow = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      c.innerHTML = '<div class="space-y-4 text-xs">' +
        '<div class="rounded-2xl bg-white border p-4 md:p-5"><h2 class="text-lg font-bold">Penerimaan Retur</h2>' +
        '<p class="text-slate-600 mt-1">Catatan dan konfirmasi email saja; tidak menambah atau mengurangi stok.</p></div>' +
        '<div role="tablist" aria-label="Penerimaan retur" class="flex flex-wrap gap-2">' +
        '<button id="return-tab-button-form" type="button" role="tab" aria-controls="return-form" onclick="switchReturnReceiptTab(\'form\')">Form Penerimaan</button>' +
        '<button id="return-tab-button-history" type="button" role="tab" aria-controls="return-panel-history" onclick="switchReturnReceiptTab(\'history\')">Riwayat Retur</button></div>' +
        '<form id="return-form" role="tabpanel" aria-labelledby="return-tab-button-form" onsubmit="saveReturnReceiving(event)" class="rounded-2xl bg-white border p-4 md:p-5 space-y-4">' +
        '<fieldset id="return-fields" class="space-y-4"><div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
        '<label class="font-semibold">No. Surat Jalan Retur<input id="return-sj" required maxlength="150" class="w-full px-3 py-2 rounded-xl border" /></label>' +
        '<label class="font-semibold">Tanggal &amp; Jam Terima<input id="return-date" type="datetime-local" value="' + localNow + '" required class="w-full px-3 py-2 rounded-xl border" /></label>' +
        '<label class="font-semibold">Gudang Pengirim<select id="return-sender" required class="w-full px-3 py-2 rounded-xl border">' + returnWarehouseOptions() + '</select></label>' +
        '<label class="font-semibold">Diterima di Gudang<select id="return-receiver" required class="w-full px-3 py-2 rounded-xl border">' + returnWarehouseOptions() + '</select></label></div>' +
        '<div class="flex flex-wrap justify-between items-center gap-2"><h3 class="font-bold text-sm">Rincian SKU</h3><span id="return-status" class="rounded-full bg-slate-100 px-3 py-1 font-semibold">Belum lengkap</span></div>' +
        '<div id="return-items" class="space-y-2">' + returnSkuRowHtml() + '</div>' +
        '<button type="button" onclick="addReturnSkuRow()" class="px-3 py-2 rounded-xl border font-semibold">+ Tambah SKU</button>' +
        '<section id="return-finding" class="hidden rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-3">' +
        '<h3 class="font-bold">Laporan Ketidaksesuaian</h3>' +
        '<label class="block font-semibold">Detail Temuan<textarea id="return-detail" maxlength="4000" rows="3" class="w-full px-3 py-2 rounded-xl border"></textarea></label>' +
        '<label class="block font-semibold">Foto Bukti (1-5 foto JPG, PNG, atau WebP; maks. 2 MB per foto)<input id="return-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple class="block w-full mt-1" /></label>' +
        '<label class="block font-semibold">Tindak Lanjut<select id="return-action" data-searchable="1" class="w-full px-3 py-2 rounded-xl border"><option value="" disabled selected>Pilih tindak lanjut...</option><option>Revisi SJ</option><option>Pembuatan Berita Acara</option><option>Pengembalian Barang</option></select></label></section></fieldset>' +
        '<button id="return-save" type="submit" class="px-5 py-2 rounded-xl bg-teal-700 text-white font-semibold">Simpan &amp; Siapkan Email</button>' +
        '<p id="return-retry-note" class="hidden text-amber-700">Hasil simpan belum pasti. Tekan tombol lagi untuk mengirim ulang data yang sama tanpa membuat catatan ganda.</p></form>' +
        '<div id="return-panel-history" role="tabpanel" aria-labelledby="return-tab-button-history" class="rounded-2xl bg-white border p-4 md:p-5"><div class="flex items-center justify-between gap-2"><h3 class="font-bold text-sm">Riwayat Retur</h3>' +
        '<button type="button" onclick="loadReturnReceiptHistory()" class="px-3 py-2 rounded-xl border">Refresh</button></div><div id="return-history" class="mt-3 text-slate-600">Memuat riwayat...</div></div></div>';
      if (returnPendingRequest || returnSaveInFlight) {
        $('return-fields').disabled = true;
        setReturnSaveButtonState($('return-save'), returnSaveInFlight, Boolean(returnPendingRequest));
        $('return-retry-note').classList.toggle('hidden', returnSaveInFlight);
        if (returnPendingOwner !== state.currentUserId) {
          $('return-save').disabled = true;
          $('return-retry-note').classList.remove('hidden');
          $('return-retry-note').textContent = 'Ada penyimpanan retur dari akun lain yang belum dipastikan. Login kembali dengan akun tersebut untuk mencoba ulang.';
        }
      }
      switchReturnReceiptTab(returnReceiptTab, true);
    }

    function switchReturnReceiptTab(tab, restoring) {
      returnReceiptTab = tab === 'history' ? 'history' : 'form';
      ['form', 'history'].forEach(function(name) {
        var active = returnReceiptTab === name;
        var panel = $(name === 'form' ? 'return-form' : 'return-panel-history');
        var button = $('return-tab-button-' + name);
        if (panel) panel.classList.toggle('hidden', !active);
        if (button) {
          button.setAttribute('aria-selected', active ? 'true' : 'false');
          button.className = 'rounded-xl px-4 py-2 font-semibold cursor-pointer ' +
            (active ? 'bg-blue-700 text-white' : 'border bg-white text-slate-700');
        }
      });
      if (returnReceiptTab === 'history') loadReturnReceiptHistory(!restoring);
    }

    function addReturnSkuRow() {
      var container = $('return-items');
      if (container.querySelectorAll('.return-item').length >= 100) {
        showToast('Batas SKU', 'Maksimal 100 baris SKU per retur.', 'warning');
        return;
      }
      container.insertAdjacentHTML('beforeend', returnSkuRowHtml());
      if (typeof enhanceSearchableSelects === 'function') enhanceSearchableSelects(container.lastElementChild);
      updateReturnStatus();
    }

    function removeReturnSkuRow(button) {
      var container = $('return-items');
      if (container.querySelectorAll('.return-item').length === 1) {
        showToast('SKU Diperlukan', 'Minimal satu baris SKU diperlukan.', 'warning');
        return;
      }
      button.closest('.return-item').remove();
      updateReturnStatus();
    }

    function updateReturnStatus() {
      var rows = $('return-items').querySelectorAll('.return-item');
      var incomplete = false, mismatch = false;
      Array.prototype.forEach.call(rows, function(row) {
        var a = row.querySelector('.return-sjqty'), b = row.querySelector('.return-physical');
        var valid = a.value !== '' && b.value !== '' && a.validity.valid && b.validity.valid;
        var diff = valid ? (Math.round(Number(b.value) * 1000000) - Math.round(Number(a.value) * 1000000)) / 1000000 : null;
        row.querySelector('.return-difference').value = diff === null ? '-' : diff;
        if (!valid || !row.querySelector('.return-sku').value) incomplete = true;
        if ((diff !== null && diff !== 0) || row.querySelector('.return-condition').value !== 'Baik') mismatch = true;
      });
      var status = $('return-status');
      status.textContent = mismatch ? 'Tidak Sesuai' : incomplete ? 'Belum lengkap' : 'Sesuai';
      status.className = 'rounded-full px-3 py-1 font-semibold ' +
        (mismatch ? 'bg-rose-100 text-rose-800' : incomplete ? 'bg-slate-100' : 'bg-emerald-100 text-emerald-800');
      $('return-finding').classList.toggle('hidden', !mismatch);
      ['return-detail', 'return-photos', 'return-action'].forEach(function(id) { $(id).required = mismatch; });
    }

    function returnPhotoData(file) {
      return new Promise(function(resolve, reject) {
        if (!/^image\/(?:jpeg|png|webp)$/.test(file.type) || !file.size || file.size > 2 * 1024 * 1024) {
          reject(new Error('Foto harus JPG, PNG, atau WebP dengan ukuran maksimal 2 MB.')); return;
        }
        var reader = new FileReader();
        reader.onload = function() { resolve({ name: file.name, dataUrl: reader.result }); };
        reader.onerror = function() { reject(new Error('Foto tidak dapat dibaca.')); };
        reader.readAsDataURL(file);
      });
    }

    function saveReturnReceiving(event) {
      event.preventDefault();
      if (!isGasEnv()) {
        showToast('Database Tidak Tersedia', 'Buka aplikasi melalui Apps Script untuk menyimpan retur.', 'error');
        return;
      }
      var button = $('return-save'), fields = $('return-fields');
      if (button.disabled || returnSaveInFlight) return;
      if (returnPendingRequest && returnPendingOwner !== state.currentUserId) {
        showToast('Akun Berbeda', 'Login dengan akun yang membuat retur untuk mencoba ulang.', 'error');
        return;
      }
      button.disabled = true;
      var prepare;
      if (returnPendingRequest) {
        prepare = Promise.resolve(returnPendingRequest);
      } else {
        var rows = Array.prototype.map.call($('return-items').querySelectorAll('.return-item'), function(row) {
          return { sku: row.querySelector('.return-sku').value, sjQty: Number(row.querySelector('.return-sjqty').value),
            physicalQty: Number(row.querySelector('.return-physical').value), condition: row.querySelector('.return-condition').value };
        });
        var files = Array.prototype.slice.call($('return-photos').files || []);
        var mismatch = rows.some(function(item) { return item.sjQty !== item.physicalQty || item.condition !== 'Baik'; });
        if (mismatch && files.length > 5) {
          button.disabled = false;
          showToast('Terlalu Banyak Foto', 'Maksimal 5 foto per retur.', 'error');
          return;
        }
        if (!window.crypto || !window.crypto.getRandomValues) {
          button.disabled = false;
          showToast('Gagal Menyimpan', 'Browser tidak mendukung ID transaksi yang aman.', 'error');
          return;
        }
        var random = new Uint8Array(16);
        window.crypto.getRandomValues(random);
        var id = 'RET-' + Array.prototype.map.call(random, function(value) { return value.toString(16).padStart(2, '0'); }).join('');
        var draft = { id: id, sj: $('return-sj').value.trim(), receivedAt: $('return-date').value,
          senderId: $('return-sender').value, receiverId: $('return-receiver').value, items: rows,
          detail: mismatch ? $('return-detail').value.trim() : '', actions: mismatch ? [$('return-action').value] : [], photos: [] };
        prepare = Promise.all((mismatch ? files : []).map(returnPhotoData)).then(function(photos) { draft.photos = photos; return draft; });
      }
      returnPendingOwner = state.currentUserId;
      returnSaveInFlight = true;
      fields.disabled = true;
      setReturnSaveButtonState(button, true, false);
      prepare.then(function(request) {
        returnPendingRequest = request;
        return callBackendApi('saveReturnReceipt', request).then(function(result) {
          if (!result || !result.ok || !result.receipt) {
            var message = result && result.error || 'Respons penyimpanan tidak valid.';
            if (result && !/belum dapat dikonfirmasi/.test(message)) {
              returnPendingRequest = null;
              returnPendingOwner = null;
            }
            throw new Error(message);
          }
          returnPendingRequest = null;
          returnSaveInFlight = false;
          var owner = returnPendingOwner;
          returnPendingOwner = null;
          if (returnHistoryOwner === owner) resetReturnReceiptHistory();
          showToast('Retur Disimpan', 'Catatan retur tersimpan. Periksa dan salin format email.', 'success');
          if (state.currentUserId === owner && state.activeMenu === 'return-receiving') {
            renderActiveModule();
            openReturnEmailPreview(result.receipt, true);
          }
        });
      }).catch(function(error) {
        returnSaveInFlight = false;
        var currentButton = $('return-save'), currentFields = $('return-fields'), note = $('return-retry-note');
        if (currentButton && currentFields && note) {
          setReturnSaveButtonState(currentButton, false, Boolean(returnPendingRequest));
          currentButton.disabled = Boolean(returnPendingRequest && returnPendingOwner !== state.currentUserId);
          currentFields.disabled = Boolean(returnPendingRequest);
          note.classList.toggle('hidden', !returnPendingRequest);
        }
        showToast('Retur Belum Terkonfirmasi', error.message || 'Periksa koneksi lalu coba lagi.', 'error');
      });
    }

    function resetReturnReceiptHistory() {
      returnHistorySequence++;
      returnReceiptHistory = [];
      returnHistoryOwner = null;
      returnHistoryLoaded = false;
      returnHistoryError = '';
      returnHistoryRequest = null;
    }

    function renderReturnReceiptHistory() {
      var container = $('return-history');
      if (!container) return;
      if (returnHistoryLoaded) {
        container.innerHTML = returnReceiptHistory.length ? returnReceiptHistory.map(function(receipt, index) {
          return '<div class="flex flex-wrap justify-between items-center gap-2 border-b py-3"><div><strong>' +
            esc(receipt.sj) + '</strong> · ' + esc(receipt.status) + '<br/><span class="text-slate-500">' +
            esc(receipt.receivedAt.replace('T', ' ') + ' · ' + receipt.senderName + ' → ' + receipt.receiverName) +
            '</span></div><div class="flex flex-wrap gap-2"><button type="button" onclick="openReturnHistoryPreview(' + index + ')" class="px-3 py-2 rounded-xl border">Lihat Email &amp; Foto</button>' +
            '<button type="button" onclick="printReturnHistory(' + index + ')" class="px-3 py-2 rounded-xl border">Cetak / PDF</button></div></div>';
        }).join('') : 'Belum ada penerimaan retur.';
      } else {
        container.textContent = returnHistoryError ? 'Riwayat gagal dimuat: ' + returnHistoryError : 'Memuat riwayat...';
      }
    }

    function loadReturnReceiptHistory(force) {
      var container = $('return-history');
      if (!container) return;
      if (!isGasEnv()) { container.textContent = 'Riwayat tersedia melalui Apps Script.'; return; }
      var userId = state.currentUserId;
      if (returnHistoryOwner !== userId) {
        resetReturnReceiptHistory();
        returnHistoryOwner = userId;
      }
      renderReturnReceiptHistory();
      if (returnHistoryRequest || (force === false && (returnHistoryLoaded || returnHistoryError))) return;
      returnHistoryError = '';
      var sequence = ++returnHistorySequence, timer;
      var timeout = new Promise(function(resolve, reject) {
        timer = setTimeout(function() { reject(new Error('Waktu tunggu habis. Tekan Refresh untuk mencoba lagi.')); }, 15000);
      });
      returnHistoryRequest = Promise.race([callBackendApi('getReturnReceipts'), timeout]).then(function(result) {
        if (sequence !== returnHistorySequence || state.currentUserId !== userId || !state.isAuthenticated) return;
        if (!result || !result.ok || !Array.isArray(result.receipts)) throw new Error(result && result.error || 'Respons tidak valid.');
        returnReceiptHistory = result.receipts.slice().reverse();
        returnHistoryLoaded = true;
        returnHistoryError = '';
      }).catch(function(error) {
        if (sequence !== returnHistorySequence || state.currentUserId !== userId || !state.isAuthenticated) return;
        returnHistoryError = error.message || 'Periksa koneksi lalu coba lagi.';
        if (returnHistoryLoaded) showToast('Riwayat Gagal Diperbarui', returnHistoryError, 'error');
      }).finally(function() {
        clearTimeout(timer);
        if (sequence !== returnHistorySequence) return;
        returnHistoryRequest = null;
        if (state.currentUserId === userId && state.isAuthenticated && state.activeMenu === 'return-receiving') renderReturnReceiptHistory();
      });
      return returnHistoryRequest;
    }

    function returnEmailText(receipt) {
      var subject = 'Konfirmasi Penerimaan Retur - SJ ' + receipt.sj;
      var lines = ['Yth. Tim Gudang,', '', 'Berikut konfirmasi penerimaan barang retur:', '',
        'No. Surat Jalan: ' + receipt.sj, 'Gudang Pengirim: ' + receipt.senderName,
        'Diterima di Gudang: ' + receipt.receiverName, 'Tanggal & Jam Terima: ' + receipt.receivedAt.replace('T', ' '),
        'Status: ' + receipt.status, '', 'Rincian SKU:'];
      receipt.items.forEach(function(item, index) {
        lines.push((index + 1) + '. ' + item.name + ' (' + item.sku + ') - SJ: ' + item.sjQty + ' ' + item.uom +
          ', Fisik: ' + item.physicalQty + ' ' + item.uom + ', Selisih: ' + item.difference + ' ' + item.uom +
          ', Kondisi: ' + item.condition);
      });
      if (receipt.status === 'Tidak Sesuai') {
        lines.push('', 'Laporan Ketidaksesuaian:', 'Detail Temuan: ' + receipt.detail,
          'Tindak Lanjut: ' + receipt.actions.join(', '), 'Foto Bukti: ' + receipt.photos.map(function(photo) { return photo.name; }).join(', '));
      }
      lines.push('', 'Terima kasih.', receipt.createdByName || 'Tim Gudang');
      return { subject: subject, body: lines.join('\n') };
    }

    function openReturnHistoryPreview(index) {
      if (returnReceiptHistory[index]) openReturnEmailPreview(returnReceiptHistory[index]);
    }

    function printReturnHistory(index) {
      printReturnReceipt(returnReceiptHistory[index]);
    }

    function printReturnReceipt(receipt) {
      if (!receipt) {
        showToast('Cetak Gagal', 'Data penerimaan retur tidak tersedia.', 'error');
        return;
      }
      var rows = receipt.items.map(function(item, index) {
        return '<tr><td>' + (index + 1) + '</td><td>' + esc(item.sku) + '</td><td>' + esc(item.name) +
          '</td><td>' + esc(item.sjQty + ' ' + item.uom) + '</td><td>' + esc(item.physicalQty + ' ' + item.uom) +
          '</td><td>' + esc(item.difference + ' ' + item.uom) + '</td><td>' + esc(item.condition) + '</td></tr>';
      }).join('');
      var findings = receipt.status === 'Tidak Sesuai'
        ? '<div style="border:1.5px solid #0f172a;padding:10px;margin-top:14px;font-size:11px;white-space:pre-wrap;"><strong>Detail Temuan:</strong> ' +
          esc(receipt.detail) + '<br/><strong>Tindak Lanjut:</strong> ' + esc(receipt.actions.join(', ')) +
          '<br/><strong>Foto Bukti:</strong> ' + esc(receipt.photos.map(function(photo) { return photo.name; }).join(', ')) + '</div>'
        : '';
      var html = docHeaderHtml('PENERIMAAN RETUR', 'No. SJ: ' + receipt.sj) +
        '<table class="doc-table" style="font-size:11px;margin-bottom:14px;"><tbody>' +
        '<tr><td style="width:160px;font-weight:700;">Tanggal &amp; Jam Terima</td><td>' + esc(receipt.receivedAt.replace('T', ' ')) + '</td></tr>' +
        '<tr><td style="font-weight:700;">Gudang Pengirim</td><td>' + esc(receipt.senderName) + '</td></tr>' +
        '<tr><td style="font-weight:700;">Gudang Penerima</td><td>' + esc(receipt.receiverName) + '</td></tr>' +
        '<tr><td style="font-weight:700;">Status</td><td>' + esc(receipt.status) + '</td></tr></tbody></table>' +
        '<table class="doc-table" style="font-size:10px;"><thead><tr><th>No.</th><th>Kode SKU</th><th>Nama Barang</th><th>Qty SJ</th><th>Qty Fisik</th><th>Selisih</th><th>Kondisi</th></tr></thead><tbody>' +
        rows + '</tbody></table>' + findings +
        '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:24px;margin-top:42px;text-align:center;font-size:11px;">' +
        '<div>Gudang Pengirim<div style="margin-top:46px;border-top:1.5px solid #0f172a;padding-top:4px;">( ........................ )</div></div>' +
        '<div>Gudang Penerima<div style="margin-top:46px;border-top:1.5px solid #0f172a;padding-top:4px;">' + esc(receipt.createdByName || '( ........................ )') + '</div></div></div>';
      openPrintModal('Penerimaan Retur ' + receipt.sj, html);
    }

    function openReturnEmailPreview(receipt, justSaved) {
      returnReceiptPreview = receipt;
      var email = returnEmailText(receipt);
      var photos = receipt.photos.map(function(photo, index) {
        return '<button type="button" onclick="downloadReturnEvidence(' + index + ')" class="px-3 py-2 rounded-xl border">' + esc(photo.name) + '</button>';
      }).join(' ');
      openCrudModal('KONFIRMASI RETUR', 'Format Email Konfirmasi Penerimaan Retur',
        '<div class="space-y-3 text-xs">' +
        (justSaved ? '<div role="status" class="rounded-xl border border-emerald-300 bg-emerald-50 p-3 font-semibold text-emerald-800">Retur berhasil disimpan.</div>' : '') +
        '<label class="block font-semibold">Subjek Email<input id="return-email-subject" readonly value="' +
        esc(email.subject) + '" class="w-full px-3 py-2 rounded-xl border" /></label><label class="block font-semibold">Isi Email<textarea id="return-email-body" readonly rows="16" class="w-full px-3 py-2 rounded-xl border">' +
        esc(email.body) + '</textarea></label><div class="flex flex-wrap gap-2"><button type="button" onclick="copyReturnEmail(\'subject\')" class="px-3 py-2 rounded-xl border">Copy Subjek</button>' +
        '<button type="button" onclick="copyReturnEmail(\'body\')" class="px-3 py-2 rounded-xl border">Copy Isi Email</button>' +
        '<button type="button" onclick="sendReturnEmail()" class="px-3 py-2 rounded-xl bg-blue-700 text-white">Kirim Email</button>' +
        '<button type="button" onclick="printReturnReceipt(returnReceiptPreview)" class="px-3 py-2 rounded-xl border">Cetak / PDF</button></div>' +
        (photos ? '<div><strong>Unduh foto bukti:</strong><div class="flex flex-wrap gap-2 mt-2">' + photos +
          '</div><p class="text-slate-500 mt-1">Lampirkan foto secara manual di aplikasi email.</p></div>' : '') + '</div>');
    }

    function copyReturnEmail(part) {
      var input = $('return-email-' + part);
      if (!input) return;
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        input.focus(); input.select();
        showToast('Salin Manual', 'Teks sudah dipilih. Gunakan perintah salin di perangkat.', 'warning');
        return;
      }
      navigator.clipboard.writeText(input.value).then(function() {
        showToast('Tersalin', 'Teks email disalin.', 'success');
      }).catch(function(error) {
        input.focus(); input.select();
        showToast('Salin Gagal', (error.message || 'Akses clipboard ditolak.') + ' Salin teks yang dipilih secara manual.', 'error');
      });
    }

    function sendReturnEmail() {
      if (!returnReceiptPreview) return;
      var email = returnEmailText(returnReceiptPreview);
      window.location.href = 'mailto:?subject=' + encodeURIComponent(email.subject) + '&body=' + encodeURIComponent(email.body);
      if (returnReceiptPreview.photos.length) showToast('Lampirkan Foto', 'Unduh dan lampirkan foto bukti secara manual.', 'warning');
    }

    function downloadReturnEvidence(index) {
      var receipt = returnReceiptPreview;
      var photo = receipt && receipt.photos[index];
      if (!photo) return;
      callBackendApi('getReturnEvidence', { receiptId: receipt.id, photoId: photo.id }).then(function(result) {
        if (!result || !result.ok || !result.dataUrl) throw new Error(result && result.error || 'Foto tidak tersedia.');
        var link = document.createElement('a');
        link.href = result.dataUrl;
        link.download = result.name;
        link.click();
      }).catch(function(error) { showToast('Foto Gagal Diunduh', error.message, 'error'); });
    }

    var rackCameraStream = null;
    var rackCameraDetector = null;
    var rackCameraFrame = null;
    var rackCameraContext = '';
    var rackCameraRequestId = 0;
    var rackCameraDetectionPending = false;

    function renderRackCameraControls(context) {
      return '<div class="flex flex-wrap items-center gap-2">' +
        '<button type="button" onclick="startRackCameraScan(\'' + context + '\')" class="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer">Buka Kamera' + C_TAG + 'button>' +
        '<button type="button" onclick="stopRackCameraScan()" class="px-3 py-2 rounded-xl border bg-white text-xs font-semibold cursor-pointer">Tutup Kamera' + C_TAG + 'button>' +
        C_TAG + 'div>' +
        '<video id="rack-scan-video-' + context + '" class="hidden mt-2 w-full max-h-72 rounded-xl bg-slate-950 object-contain" muted playsinline></video>';
    }

    function toggleRackScanPanel(context) {
      var panel = $('rack-scan-panel-' + context);
      var button = $('rack-scan-toggle-' + context);
      if (!panel || !button) return;
      var opening = panel.classList.contains('hidden');
      panel.classList.toggle('hidden', !opening);
      button.setAttribute('aria-expanded', opening ? 'true' : 'false');
      if (!opening && rackCameraContext === context) stopRackCameraScan();
    }

    function renderRackScanControls(context, title, extraControls) {
      var panelContents = et('div', '',
        et('h3', 'text-sm font-bold text-slate-900', title || 'Scan Label Rak') +
        et('p', 'text-[11px] text-slate-500 mt-1', 'Gunakan kamera, scanner USB, atau ketik kode rak lalu tekan Enter.')
      ) +
        '<div class="flex flex-wrap gap-2">' +
          '<input id="rack-scan-input-' + context + '" type="text" autocomplete="off" placeholder="Pindai / ketik kode rak..." onkeydown="if(event.key===\'Enter\'){event.preventDefault();submitRackScan(\'' + context + '\');}" class="flex-1 min-w-[220px] px-3 py-2 rounded-xl border-2 border-blue-600 font-mono-code font-bold uppercase" />' +
          '<button type="button" onclick="submitRackScan(\'' + context + '\')" class="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer">Cari Rak' + C_TAG + 'button>' +
          (context === 'do' || context === 'cycle'
            ? '<button id="rack-scan-clear-' + context + '" type="button" onclick="clearRackScanFilter(\'' + context + '\')" class="px-3 py-2 rounded-xl border bg-white text-xs font-semibold cursor-pointer ' + ((context === 'do' ? state.doRackFilterCode : state.ccRackFilter) ? '' : 'hidden') + '">Hapus Filter' + C_TAG + 'button>'
            : '') +
        C_TAG + 'div>' +
        renderRackCameraControls(context) +
        (extraControls || '') +
        (context === 'scanner' ? '' : '<div id="rack-scan-result-' + context + '"></div>');
      if (context === 'scanner') return et('div', 'p-4 rounded-2xl border bg-white space-y-3', panelContents);
      return '<div class="space-y-2">' +
        '<button id="rack-scan-toggle-' + context + '" type="button" onclick="toggleRackScanPanel(\'' + context + '\')" aria-controls="rack-scan-panel-' + context + '" aria-expanded="false" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">Scan Rak <span aria-hidden="true">&darr;</span>' + C_TAG + 'button>' +
        '<div id="rack-scan-panel-' + context + '" class="hidden rounded-xl border bg-slate-50 p-3 space-y-3">' + panelContents + C_TAG + 'div>' +
      C_TAG + 'div>';
    }

    function stopRackCameraScan() {
      rackCameraRequestId++;
      if (rackCameraFrame !== null) cancelAnimationFrame(rackCameraFrame);
      rackCameraFrame = null;
      rackCameraDetectionPending = false;
      if (rackCameraStream) {
        rackCameraStream.getTracks().forEach(function(track) { track.stop(); });
        rackCameraStream = null;
      }
      var video = rackCameraContext ? $('rack-scan-video-' + rackCameraContext) : null;
      if (video) {
        video.pause();
        video.srcObject = null;
        video.classList.add('hidden');
      }
      rackCameraDetector = null;
      rackCameraContext = '';
    }

    function startRackCameraScan(context) {
      if (!window.BarcodeDetector) {
        showToast('Kamera Tidak Didukung', 'Browser tidak mendukung pemindaian barcode kamera. Gunakan scanner USB atau input kode rak manual.', 'warning');
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('Kamera Tidak Tersedia', 'Akses kamera memerlukan HTTPS atau localhost. Gunakan scanner USB atau input kode rak manual.', 'warning');
        return;
      }
      var video = $('rack-scan-video-' + context);
      if (!video) {
        showToast('Pemindai Tidak Siap', 'Buka menu atau form scan rak terlebih dahulu.', 'error');
        return;
      }
      stopRackCameraScan();
      var requestId = rackCameraRequestId;
      var formatPromise = typeof window.BarcodeDetector.getSupportedFormats === 'function'
        ? window.BarcodeDetector.getSupportedFormats()
        : Promise.resolve([]);
      formatPromise.then(function(formats) {
        var supported = formats.filter(function(format) { return format === 'qr_code' || format === 'code_128'; });
        if (formats.length && !supported.length) throw new Error('Browser tidak menyediakan format QR Code atau Code-128.');
        rackCameraDetector = supported.length
          ? new window.BarcodeDetector({ formats: supported })
          : new window.BarcodeDetector();
        return navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      }).then(function(stream) {
        if (requestId !== rackCameraRequestId) {
          stream.getTracks().forEach(function(track) { track.stop(); });
          return null;
        }
        rackCameraStream = stream;
        rackCameraContext = context;
        video.srcObject = stream;
        video.classList.remove('hidden');
        return video.play();
      }).then(function() {
        if (requestId === rackCameraRequestId && rackCameraStream) detectRackCameraFrame(requestId);
      }).catch(function(error) {
        if (requestId !== rackCameraRequestId) return;
        stopRackCameraScan();
        showToast('Gagal Membuka Kamera', error && error.message ? error.message : 'Periksa izin kamera, koneksi HTTPS, dan perangkat kamera.', 'error');
      });
    }

    function detectRackCameraFrame(requestId) {
      if (requestId !== rackCameraRequestId || !rackCameraStream || !rackCameraDetector) return;
      var video = $('rack-scan-video-' + rackCameraContext);
      if (!video || video.readyState < 2) {
        rackCameraFrame = requestAnimationFrame(function() { detectRackCameraFrame(requestId); });
        return;
      }
      if (rackCameraDetectionPending) return;
      rackCameraDetectionPending = true;
      rackCameraDetector.detect(video).then(function(results) {
        rackCameraDetectionPending = false;
        if (requestId !== rackCameraRequestId || !rackCameraStream) return;
        if (results && results.length && results[0].rawValue) {
          var context = rackCameraContext;
          var code = results[0].rawValue;
          stopRackCameraScan();
          var input = $('rack-scan-input-' + context);
          if (input) input.value = code;
          handleRackScan(context, code);
          return;
        }
        rackCameraFrame = requestAnimationFrame(function() { detectRackCameraFrame(requestId); });
      }).catch(function(error) {
        if (requestId !== rackCameraRequestId) return;
        stopRackCameraScan();
        showToast('Gagal Membaca Label', error && error.message ? error.message : 'Dekatkan label ke kamera dan pastikan barcode terlihat jelas.', 'error');
      });
    }

    function submitRackScan(context) {
      var input = $('rack-scan-input-' + context);
      if (input) handleRackScan(context, input.value);
    }

    function clearRackScanFilter(context) {
      if (context === 'do') {
        state.doRackFilterCode = '';
        renderDoDraftLines();
        var doResult = $('rack-scan-result-do');
        if (doResult) doResult.innerHTML = '';
        var doClear = $('rack-scan-clear-do');
        if (doClear) doClear.classList.add('hidden');
        return;
      }
      if (context === 'cycle') {
        state.ccRackFilter = '';
        var ccSelect = $('cc-inv');
        if (ccSelect) {
          var wh = state.ccWhFilter || 'ALL';
          var stockItems = state.inventory.filter(function(item) {
            return Number(item.qtyPcs) > 0 && (wh === 'ALL' || item.warehouseCategoryId === wh);
          });
          ccSelect.innerHTML = '<option value="" selected disabled>-- Pilih Rak &amp; SKU --</option>' +
            stockItems.map(function(item) { return '<option value="' + item.id + '">' + esc(item.rackCode + ' | ' + item.sku + ' (' + item.name + ')') + C_TAG + 'option>'; }).join('');
        }
        var cycleResult = $('rack-scan-result-cycle');
        if (cycleResult) cycleResult.innerHTML = '';
        var cycleClear = $('rack-scan-clear-cycle');
        if (cycleClear) cycleClear.classList.add('hidden');
        return;
      }
      if (context === 'scanner') {
        state.rackScannerCode = '';
        renderActiveModule();
      }
    }

    function getRackContents(rackCode) {
      return state.inventory.filter(function(item) {
        return String(item.rackCode || '').toUpperCase() === String(rackCode || '').toUpperCase() && Number(item.qtyPcs) > 0;
      });
    }

    function renderRackContentsHtml(rackCode) {
      var rack = state.racks.find(function(item) { return String(item.code).toUpperCase() === String(rackCode).toUpperCase(); });
      if (!rack) return et('div', 'p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold', 'Kode rak tidak ditemukan di master lokasi.');
      var items = getRackContents(rack.code);
      var totalQty = items.reduce(function(sum, item) { return sum + Number(item.qtyPcs || 0); }, 0);
      var rows = items.length
        ? items.map(function(item) {
            return '<tr class="border-b last:border-b-0">' +
              et('td', 'py-2 font-mono-code font-bold', esc(item.sku)) +
              et('td', 'py-2', esc(item.name)) +
              et('td', 'py-2 font-mono-code', esc(item.batchNo || '-')) +
              et('td', 'py-2 text-right font-mono-code font-bold', esc(Number(item.qtyPcs).toLocaleString('id-ID') + ' ' + item.uom)) +
              et('td', 'py-2 font-mono-code', esc(item.bucket || 'AVAILABLE')) +
              et('td', 'py-2 font-mono-code', esc(item.expiryDate || '-')) +
            C_TAG + 'tr>';
          }).join('')
        : '<tr><td colspan="6" class="py-5 text-center text-slate-500">Rak ini terdaftar dan saat ini tidak memiliki stok aktif.</td></tr>';
      return et('div', 'rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-3 text-xs',
        et('div', 'flex flex-wrap justify-between gap-2',
          et('div', '',
            et('div', 'font-mono-code font-extrabold text-blue-900 text-sm', esc(rack.code)) +
            et('div', 'text-slate-600 mt-1', 'Gudang: ' + esc(whName(rack.warehouseCategoryId)))
          ) +
          et('div', 'text-right',
            et('div', 'font-semibold text-slate-700', items.length + ' batch / SKU') +
            et('div', 'font-mono-code font-bold text-blue-800 mt-1', totalQty.toLocaleString('id-ID') + ' unit')
          )
        ) +
        '<div class="overflow-x-auto"><table class="w-full text-left min-w-[620px]"><thead><tr class="border-b text-[10px] uppercase text-slate-500">' +
          '<th class="py-2">SKU</th><th class="py-2">Nama Barang</th><th class="py-2">Batch</th><th class="py-2 text-right">Qty</th><th class="py-2">Bucket</th><th class="py-2">Expired</th>' +
        C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y bg-white">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>'
      );
    }

    function updateRackScanResult(context, code) {
      var result = $('rack-scan-result-' + context);
      if (result) result.innerHTML = renderRackContentsHtml(code);
    }

    function selectRackInventoryOption(selectId, inventory) {
      var select = $(selectId);
      if (!select || !inventory) return false;
      select.value = inventory.id;
      var option = select.options[select.selectedIndex];
      if (!option) return false;
      var input = select.parentNode && select.parentNode.querySelector('.searchable-select-input');
      if (input) {
        input.value = option.text;
        input.setCustomValidity('');
      }
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }

    function handleRackScan(context, rawCode) {
      var code = String(rawCode || '').trim().toUpperCase();
      if (!code) {
        showToast('Kode Rak Kosong', 'Pindai label atau masukkan kode rak.', 'warning');
        return;
      }
      var rack = state.racks.find(function(item) { return String(item.code).toUpperCase() === code; });
      if (!rack) {
        showToast('Rak Tidak Ditemukan', 'Kode "' + code + '" tidak ada di master lokasi rak.', 'error');
        return;
      }
      if (context === 'opname') {
        scanRackForSo(code);
        return;
      }
      if (context === 'inbound') {
        var inboundRack = $('is-rack');
        if (inboundRack) inboundRack.value = rack.code;
        var inboundWarehouse = $('is-wh');
        if (inboundWarehouse) inboundWarehouse.value = rack.warehouseCategoryId === 'WH-ALL' ? 'ALL' : rack.warehouseCategoryId;
        updateRackScanResult(context, rack.code);
        return;
      }
      if (context === 'wh-transfer-receive') {
        var receivingItems = state.warehouseTransfers.filter(function(item) {
          return (item.groupId || item.id) === state.whTrfReceiveId && item.status === 'PENDING_RECEIPT';
        });
        var receiveIndex = Number(state.whTrfReceiveActiveIndex || 0);
        var receivingTransfer = receivingItems[receiveIndex];
        if (!receivingTransfer) {
          showToast('Item Penerimaan Tidak Ditemukan', 'Pilih SKU pada surat jalan sebelum memindai rak penerimaan.', 'error');
          return;
        }
        if (rack.warehouseCategoryId !== receivingTransfer.toWarehouseId && rack.warehouseCategoryId !== 'WH-ALL') {
          showToast('Rak Bukan Gudang Tujuan', 'Pilih rak yang berada di gudang penerima transfer.', 'warning');
          return;
        }
        selectRackInventoryOption('wt-recrack-' + receiveIndex, { id: rack.code });
        updateRackScanResult(context, rack.code);
        return;
      }
      if (context === 'transfer-target') {
        var sourceInventory = state.inventory.find(function(item) { return item.id === ($('trf-inv') && $('trf-inv').value); });
        var sourceRackForTransfer = sourceInventory && state.racks.find(function(item) { return item.code === sourceInventory.rackCode; });
        var sourceWarehouseForTransfer = sourceRackForTransfer ? sourceRackForTransfer.warehouseCategoryId : (sourceInventory && sourceInventory.warehouseCategoryId);
        if (sourceWarehouseForTransfer && sourceWarehouseForTransfer !== 'WH-ALL' && rack.warehouseCategoryId !== 'WH-ALL' && rack.warehouseCategoryId !== sourceWarehouseForTransfer) {
          showToast('Gudang Rak Tidak Cocok', 'Transfer antar rak hanya dapat menggunakan rak pada gudang yang sama.', 'warning');
          return;
        }
        if (sourceInventory && sourceInventory.rackCode === rack.code) {
          showToast('Rak Tujuan Sama', 'Pilih rak tujuan yang berbeda dari rak asal.', 'warning');
          return;
        }
        var targetRack = $('trf-to');
        if (targetRack) targetRack.value = rack.code;
        updateRackScanResult(context, rack.code);
        return;
      }
      if (context === 'do') {
        var selectedOtherRack = doDraftItems.some(function(line) {
          var inventory = state.inventory.find(function(item) { return item.id === line.inventoryId; });
          return inventory && String(inventory.rackCode).toUpperCase() !== code;
        });
        if (selectedOtherRack) {
          showToast('Rak DO Berbeda', 'Hapus pilihan SKU dari rak lain sebelum memfilter pilihan barang berdasarkan rak ini.', 'warning');
          return;
        }
        state.doRackFilterCode = rack.code;
        renderDoDraftLines();
        updateRackScanResult(context, rack.code);
        var doClear = $('rack-scan-clear-do');
        if (doClear) doClear.classList.remove('hidden');
        return;
      }
      if (context === 'cycle') {
        state.ccRackFilter = rack.code;
        var select = $('cc-inv');
        if (select) {
          var wh = state.ccWhFilter || 'ALL';
          var stockItems = state.inventory.filter(function(item) {
            return Number(item.qtyPcs) > 0 && item.rackCode === rack.code && (wh === 'ALL' || item.warehouseCategoryId === wh);
          });
          select.innerHTML = '<option value="" selected disabled>-- Pilih SKU di Rak ' + esc(rack.code) + ' --</option>' +
            stockItems.map(function(item) { return '<option value="' + item.id + '">' + esc(item.rackCode + ' | ' + item.sku + ' (' + item.name + ')') + C_TAG + 'option>'; }).join('');
        }
        updateRackScanResult(context, rack.code);
        var cycleClear = $('rack-scan-clear-cycle');
        if (cycleClear) cycleClear.classList.remove('hidden');
        return;
      }
      if (context === 'inventory') {
        state.inventoryTab = 'stock';
        state.inventorySearch = rack.code;
        state.inventoryWhFilter = 'ALL';
        state.inventoryMatFilter = 'ALL';
        pageMap.inventory = 1;
        renderActiveModule();
        updateRackScanResult(context, rack.code);
        return;
      }
      if (context === 'wh-transfer') {
        var sourceWarehouseId = $('wt-from-wh') && $('wt-from-wh').value;
        if (!sourceWarehouseId) {
          showToast('Pilih Gudang Asal', 'Pilih gudang pengirim sebelum memindai rak.', 'warning');
          return;
        }
        var stockAtRack = getRackContents(rack.code).filter(function(item) {
          return Number(item.qtyPcs) > 0 && item.bucket === 'AVAILABLE' &&
            item.warehouseCategoryId === sourceWarehouseId && canAccessWhTransferWarehouse(item.warehouseCategoryId);
        });
        var scannedStock = stockAtRack.find(function(item) {
          return !whTransferDraftItems.some(function(draftItem) { return draftItem.inventoryId === item.id; });
        });
        if (scannedStock) {
          var lineIndex = whTransferDraftItems.findIndex(function(item) { return !item.sku || !item.inventoryId; });
          if (lineIndex === -1) {
            whTransferDraftItems.push({ sku: '', inventoryId: '', qty: '1' });
            lineIndex = whTransferDraftItems.length - 1;
          }
          var draftQty = whTransferDraftItems[lineIndex].qty || '1';
          whTransferDraftItems[lineIndex] = { sku: scannedStock.sku, inventoryId: scannedStock.id, qty: draftQty };
          renderWhTransferItems(sourceWarehouseId);
        }
        updateRackScanResult(context, rack.code);
        if (!scannedStock) {
          var scanMessage = stockAtRack.length
            ? 'Semua stok yang tersedia pada rak ini sudah ditambahkan ke daftar geseran.'
            : 'Tidak ada stok tersedia dari gudang pengirim pada rak ini.';
          showToast(stockAtRack.length ? 'Stok Sudah Dipilih' : 'Stok Rak Kosong', scanMessage, 'warning');
        }
        return;
      }
      if (context === 'transfer' || context === 'adjustment') {
        var stockAtRack = getRackContents(rack.code).filter(function(item) {
          return Number(item.qtyPcs) > 0 && (context === 'adjustment' || item.bucket === 'AVAILABLE');
        });
        var selectId = context === 'transfer' ? 'trf-inv' : 'adj-inv';
        var selectionMade = stockAtRack.length && selectRackInventoryOption(selectId, stockAtRack[0]);
        updateRackScanResult(context, rack.code);
        if (!selectionMade) showToast('Stok Rak Kosong', 'Tidak ada stok yang dapat dipilih pada rak ini.', 'warning');
        return;
      }
      state.rackScannerCode = rack.code;
      if (context === 'scanner') renderActiveModule();
    }

    function openRackInventoryForCode(rackCode) {
      if (!canAccessMenu(getUser(), 'inventory')) {
        showToast('Akses Ditolak', 'Akun Anda tidak memiliki akses ke Inventori.', 'error');
        return;
      }
      state.inventoryTab = 'stock';
      state.inventorySearch = rackCode;
      state.inventoryWhFilter = 'ALL';
      state.inventoryMatFilter = 'ALL';
      pageMap.inventory = 1;
      switchMenu('inventory');
    }

    function renderRackScanner(c) {
      var code = state.rackScannerCode || '';
      var actions = code
        ? et('div', 'flex flex-wrap gap-2',
            '<button onclick="startStockOpnameForRack(\'' + esc(code) + '\')" class="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Mulai Stock Opname Rak Ini' + C_TAG + 'button>' +
            '<button onclick="openDoCreatePageForRack(\'' + esc(code) + '\')" class="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer">Gunakan Rak untuk DO / SJ' + C_TAG + 'button>' +
            '<button onclick="openCycleCountForRack(\'' + esc(code) + '\')" class="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold cursor-pointer">Cycle Count Rak Ini' + C_TAG + 'button>' +
            (canAccessMenu(getUser(), 'inventory') ? '<button onclick="openRackInventoryForCode(\'' + esc(code) + '\')" class="px-4 py-2 rounded-xl border bg-white text-xs font-semibold cursor-pointer">Buka Stok di Inventori' + C_TAG + 'button>' : '')
          )
        : '';
      c.innerHTML = et('div', 'space-y-4',
        et('div', 'bg-white rounded-2xl border p-5',
          et('div', 'flex flex-wrap justify-between items-start gap-2 mb-4',
            et('div', '',
              et('h2', 'text-base font-bold text-slate-900', 'Scan Label Rak & Cek Isi Stok') +
              et('p', 'text-xs text-slate-500 mt-1', 'Gunakan kamera perangkat atau scanner barcode USB. Setelah dipindai, sistem menampilkan seluruh batch yang tersimpan di rak.')
            ) +
            (code ? '<button onclick="state.rackScannerCode=\'\';renderActiveModule();" class="px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer">Bersihkan Hasil' + C_TAG + 'button>' : '')
          ) +
          renderRackScanControls('scanner', 'Pindai QR Code / Barcode Rak')
        ) +
        et('div', 'bg-white rounded-2xl border p-5 space-y-3',
          et('h3', 'text-sm font-bold', 'Isi Rak') +
          (code ? renderRackContentsHtml(code) : et('div', 'p-5 rounded-xl border border-dashed text-center text-xs text-slate-500', 'Pindai label rak untuk melihat SKU, batch, jumlah, bucket, dan tanggal expired.')) +
          actions
        )
      );
    }

    /* MOD-01: DASHBOARD & IRA ANALYTICS */
    function renderDashboard(c) {
      var wh = state.dashboardWhFilter || 'ALL';
      var inv = (wh === 'ALL' ? state.inventory : state.inventory.filter(function(i) { return i.warehouseCategoryId === wh; })).filter(function(i) { return Number(i.qtyPcs) > 0; });
      var racks = wh === 'ALL' ? state.racks : state.racks.filter(function(r) { return r.warehouseCategoryId === wh; });
      var units = inv.reduce(function(s, i) { return s + Number(i.qtyPcs || 0); }, 0);
      var val = inv.reduce(function(s, i) { return s + (Number(i.qtyPcs || 0) * exactNum(i.unitPrice, 0)); }, 0);
      var occSet = {};
      inv.forEach(function(i) { if (Number(i.qtyPcs) > 0) occSet[i.rackCode] = true; });
      var occCount = racks.filter(function(r) { return occSet[r.code]; }).length;
      var pct = racks.length ? Math.round((occCount / racks.length) * 100) : 0;
      var skuSet = {};
      inv.forEach(function(i) { if (Number(i.qtyPcs) > 0) skuSet[i.sku] = true; });

      var dashboardCycleCounts = state.cycleCounts.filter(function(cc) {
        if (wh === 'ALL') return true;
        var ccWh = cc.warehouseCategoryId;
        if (!ccWh) {
          var ccInv = state.inventory.find(function(i) { return i.id === cc.inventoryId; });
          var ccRack = state.racks.find(function(r) { return r.code === cc.rackCode; });
          ccWh = ccInv ? ccInv.warehouseCategoryId : (ccRack && ccRack.warehouseCategoryId);
        }
        return ccWh === wh;
      });
      var reviewedCc = dashboardCycleCounts.filter(function(x) { return x.status === 'APPROVED' || x.status === 'REJECTED'; });
      var exactCc = reviewedCc.filter(function(x) { return Number(x.variance) === 0; }).length;
      var totalSysCc = reviewedCc.reduce(function(s, x) { return s + Math.max(0, Number(x.systemQty || 0)); }, 0);
      var totalAbsVarCc = reviewedCc.reduce(function(s, x) { return s + Math.abs(Number(x.variance || 0)); }, 0);
      var iraUnitPct = totalSysCc > 0 ? Math.max(0, ((totalSysCc - totalAbsVarCc) / totalSysCc) * 100).toFixed(1) : '100.0';
      var iraCountPct = reviewedCc.length > 0 ? ((exactCc / reviewedCc.length) * 100).toFixed(1) : '100.0';
      var iraNum = Number(iraUnitPct);
      var iraStatus = iraNum >= 99 ? 'EXCELLENT (>=99%)' : (iraNum >= 95 ? 'PERLU MONITORING' : 'CRITICAL (<95%)');
      var iraColor = iraNum >= 99 ? 'text-emerald-600' : (iraNum >= 95 ? 'text-amber-600' : 'text-rose-600');
      var approvedCycleCounts = dashboardCycleCounts.filter(function(cc) { return cc.status === 'APPROVED'; });
      var pendingCycleCounts = dashboardCycleCounts.filter(function(cc) { return cc.status === 'PENDING_APPROVAL'; });
      var rejectedCycleCounts = dashboardCycleCounts.filter(function(cc) { return cc.status === 'REJECTED'; });
      var exactCycleCounts = approvedCycleCounts.filter(function(cc) { return Number(cc.variance) === 0; }).length;
      var cycleCountAccuracy = approvedCycleCounts.length
        ? ((exactCycleCounts / approvedCycleCounts.length) * 100).toFixed(1)
        : '—';

      var bmList = wh === 'ALL' ? state.bongkarMuat : state.bongkarMuat.filter(function(b) { return b.warehouseCategoryId === wh; });
      var bmDone = bmList.filter(function(b) { return b.status === 'SELESAI' && b.durationMins !== null && b.durationMins !== undefined && !isNaN(Number(b.durationMins)); });
      var avgTat = bmDone.length ? Math.round(bmDone.reduce(function(s, b) { return s + Number(b.durationMins || 0); }, 0) / bmDone.length) : 0;
      var bmUnl = bmDone.filter(function(b) { return b.type === 'UNLOADING_INBOUND'; });
      var bmLoa = bmDone.filter(function(b) { return b.type === 'LOADING_OUTBOUND'; });
      var avgUnl = bmUnl.length ? Math.round(bmUnl.reduce(function(s, b) { return s + Number(b.durationMins || 0); }, 0) / bmUnl.length) : 0;
      var avgLoa = bmLoa.length ? Math.round(bmLoa.reduce(function(s, b) { return s + Number(b.durationMins || 0); }, 0) / bmLoa.length) : 0;
      var tatColor = avgTat === 0 ? 'text-slate-700' : (avgTat <= 45 ? 'text-emerald-600' : (avgTat <= 60 ? 'text-amber-600' : 'text-rose-600'));

      var alerts = inv.map(function(i) {
        return Object.assign({}, i, { dl: daysLeft(i.expiryDate), ag: agingDays(i.receivedDate) });
      }).filter(function(x) { return x.dl <= 60 || x.ag >= 90; });

      var mapHtml = racks.length === 0
        ? et('div', 'p-8 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-2',
            et('div', 'text-sm font-bold text-slate-800', 'Belum Ada Lokasi Rak Terdaftar') +
            et('div', 'flex justify-center gap-2 pt-2',
              '<button onclick="switchMenu(\'master-config\')" class="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold cursor-pointer">1. Buat Gudang' + C_TAG + 'button>' +
              '<button onclick="switchMenu(\'rack-barcode\')" class="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer">2. Generate Rak' + C_TAG + 'button>'))
        : et('div', 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-2.5',
            racks.map(function(r) {
              var itms = inv.filter(function(i) { return i.rackCode === r.code && Number(i.qtyPcs) > 0; });
              var q = itms.reduce(function(s, i) { return s + Number(i.qtyPcs || 0); }, 0);
              var cls = q > 0 ? 'border-emerald-300 bg-emerald-50/80' : 'border-slate-200 bg-slate-50';
              var skuSummary = q > 0 ? itms.map(function(x) { return x.sku; }).join(', ') : 'KOSONG (Siap Diisi)';
              return '<button onclick="inspectRackModal(\'' + esc(r.code) + '\')" class="p-2.5 rounded-xl border text-left hover:shadow cursor-pointer ' + cls + '">' +
                et('div', 'text-[10px] font-mono-code font-bold text-slate-900 truncate', esc(r.code)) +
                et('div', 'text-[10px] truncate ' + (q > 0 ? 'text-emerald-800 font-semibold' : 'text-slate-400'), esc(skuSummary)) +
                et('div', 'text-[11px] font-mono-code font-bold mt-1', q > 0 ? (q.toLocaleString('id-ID') + ' unit') : '0 unit') +
                C_TAG + 'button>';
            }).join(''));

      var bkts = ['AVAILABLE', 'QUARANTINE', 'HOLD', 'DAMAGED'].map(function(b) {
        var q = inv.filter(function(i) { return i.bucket === b; }).reduce(function(s, i) { return s + Number(i.qtyPcs || 0); }, 0);
        return et('div', 'p-3 rounded-xl bg-slate-50 border flex justify-between items-center text-xs',
          et('span', 'font-mono-code font-bold', b) + et('span', 'font-mono-code font-extrabold', q.toLocaleString('id-ID')));
      }).join('');

      var alertRows = alerts.length === 0
        ? '<tr><td colspan="5" class="py-6 text-center text-slate-400">Tidak ada peringatan FEFO / SLOB saat ini.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : alerts.slice(0, 10).map(function(a) {
            return '<tr>' +
              et('td', 'py-2 font-mono-code font-bold', esc(a.sku + ' - ' + a.name)) +
              et('td', 'py-2', esc(matName(a.materialCategory))) +
              et('td', 'py-2 font-mono-code', esc(a.rackCode)) +
              et('td', 'py-2 font-mono-code', esc(a.qtyPcs + ' ' + a.uom)) +
              et('td', 'py-2 font-mono-code text-rose-600 font-bold', esc(a.expiryDate + ' (' + a.dl + ' hr)')) +
              C_TAG + 'tr>';
          }).join('');

      var recentCycleCountRows = dashboardCycleCounts.slice(0, 5).map(function(cc) {
        var statusLabel = cc.status === 'APPROVED' ? 'DISETUJUI' : (cc.status === 'REJECTED' ? 'DITOLAK' : 'MENUNGGU');
        var statusClass = cc.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : (cc.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800');
        var variance = Number(cc.variance || 0);
        return '<tr class="border-b last:border-b-0">' +
          et('td', 'py-2 font-mono-code text-slate-500', esc(cc.date || '-')) +
          et('td', 'py-2', '<strong class="font-mono-code">' + esc(cc.sku) + C_TAG + 'strong><div class="text-[11px] text-slate-500">' + esc(cc.skuName || '') + '</div>') +
          et('td', 'py-2 font-mono-code', esc(cc.rackCode)) +
          et('td', 'py-2 text-right font-mono-code', esc(cc.systemQty + ' → ' + cc.physicalQty)) +
          et('td', 'py-2 text-right font-mono-code font-bold ' + (variance === 0 ? 'text-emerald-700' : 'text-rose-700'), (variance > 0 ? '+' : '') + variance) +
          et('td', 'py-2 text-right', et('span', 'px-2 py-0.5 rounded font-mono-code text-[10px] font-bold ' + statusClass, statusLabel)) +
          C_TAG + 'tr>';
      }).join('');
      var cycleCountSection = et('div', 'bg-white rounded-2xl border p-5 space-y-4',
        et('div', 'flex flex-wrap items-center justify-between gap-2',
          et('div', '',
            et('h3', 'text-sm font-bold', 'Presentasi Cycle Count') +
            et('p', 'text-[11px] text-slate-500 mt-1', 'Ringkasan audit Blind Count untuk ' + (wh === 'ALL' ? 'semua gudang' : whName(wh)) + '.')
          ) +
          '<button onclick="switchMenu(\'cycle-count\')" class="px-3 py-1.5 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer">Buka Cycle Count' + C_TAG + 'button>'
        ) +
        et('div', 'grid grid-cols-2 lg:grid-cols-4 gap-3',
          et('div', 'p-3 rounded-xl border bg-slate-50',
            et('div', 'text-[11px] text-slate-500', 'Total Audit') +
            et('div', 'text-xl font-extrabold font-mono-code mt-1', dashboardCycleCounts.length)) +
          et('div', 'p-3 rounded-xl border bg-amber-50',
            et('div', 'text-[11px] text-amber-800', 'Menunggu Approval') +
            et('div', 'text-xl font-extrabold font-mono-code text-amber-700 mt-1', pendingCycleCounts.length)) +
          et('div', 'p-3 rounded-xl border bg-emerald-50',
            et('div', 'text-[11px] text-emerald-800', 'Disetujui') +
            et('div', 'text-xl font-extrabold font-mono-code text-emerald-700 mt-1', approvedCycleCounts.length)) +
          et('div', 'p-3 rounded-xl border bg-blue-50',
            et('div', 'text-[11px] text-blue-800', 'Akurasi Audit Disetujui') +
            et('div', 'text-xl font-extrabold font-mono-code text-blue-700 mt-1', cycleCountAccuracy + (cycleCountAccuracy === '—' ? '' : '%')))
        ) +
        et('div', 'grid grid-cols-1 lg:grid-cols-12 gap-4',
          et('div', 'lg:col-span-4 p-4 rounded-xl border bg-slate-50 space-y-3',
            et('div', 'text-xs font-bold text-slate-800', 'Status Cycle Count') +
            et('div', 'h-3 rounded-full overflow-hidden flex bg-slate-200',
              '<div title="Disetujui" class="h-full bg-emerald-500" style="width:' + (dashboardCycleCounts.length ? approvedCycleCounts.length / dashboardCycleCounts.length * 100 : 0) + '%"></div>' +
              '<div title="Menunggu" class="h-full bg-amber-400" style="width:' + (dashboardCycleCounts.length ? pendingCycleCounts.length / dashboardCycleCounts.length * 100 : 0) + '%"></div>' +
              '<div title="Ditolak" class="h-full bg-rose-500" style="width:' + (dashboardCycleCounts.length ? rejectedCycleCounts.length / dashboardCycleCounts.length * 100 : 0) + '%"></div>'
            ) +
            et('div', 'flex flex-wrap gap-x-4 gap-y-1 text-[11px]',
              et('span', 'text-emerald-700', 'Disetujui: <strong>' + approvedCycleCounts.length + C_TAG + 'strong>') +
              et('span', 'text-amber-700', 'Menunggu: <strong>' + pendingCycleCounts.length + C_TAG + 'strong>') +
              et('span', 'text-rose-700', 'Ditolak: <strong>' + rejectedCycleCounts.length + C_TAG + 'strong>')
            )
          ) +
          et('div', 'lg:col-span-8 overflow-x-auto',
            '<table class="w-full text-left text-xs"><thead><tr class="border-b text-[11px] text-slate-500"><th class="py-2">Tanggal</th><th class="py-2">SKU</th><th class="py-2">Rak</th><th class="py-2 text-right">Sistem → Fisik</th><th class="py-2 text-right">Selisih</th><th class="py-2 text-right">Status</th></tr></thead><tbody class="divide-y">' +
            (recentCycleCountRows || '<tr><td colspan="6" class="py-6 text-center text-slate-400">Belum ada data Cycle Count untuk ditampilkan.</td></tr>') +
            '</tbody></table>'
          )
        )
      );

      c.innerHTML =
        et('div', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4',
          et('div', 'bg-white rounded-2xl border p-5', et('span', 'text-xs text-slate-500 font-semibold', 'Total Saldo Fisik') + et('div', 'text-2xl font-extrabold font-mono-code mt-2', units.toLocaleString('id-ID') + ' ' + et('span', 'text-xs font-normal text-slate-500', 'Unit')) + et('div', 'text-xs text-slate-500 mt-1', Object.keys(skuSet).length + ' SKU aktif &bull; ' + state.skuMaster.filter(function(s) { return !s.archivedAt; }).length + ' Master SKU aktif')) +
          et('div', 'bg-white rounded-2xl border p-5', et('span', 'text-xs text-slate-500 font-semibold', 'Valuasi Persediaan') + et('div', 'text-xl font-extrabold font-mono-code mt-2', fmtIDR(val)) + et('div', 'text-xs text-slate-500 mt-1', 'Raw &amp; Packaging Material')) +
          et('div', 'bg-white rounded-2xl border p-5', et('span', 'text-xs text-slate-500 font-semibold', 'Okupansi Slot Rak') + et('div', 'text-2xl font-extrabold font-mono-code text-blue-700 mt-2', pct + '%') + et('div', 'text-xs text-slate-500 mt-1', occCount + ' dari ' + racks.length + ' slot terisi')) +
          et('div', 'bg-white rounded-2xl border p-5', et('span', 'text-xs text-slate-500 font-semibold', 'IRA (Inventory Accuracy)') + et('div', 'text-2xl font-extrabold font-mono-code ' + iraColor + ' mt-2', iraUnitPct + '%') + et('div', 'text-xs text-slate-500 mt-1', 'Exact Match: ' + iraCountPct + '% (' + reviewedCc.length + ' audit)')) +
          et('div', 'bg-white rounded-2xl border p-5', et('span', 'text-xs text-slate-500 font-semibold', 'Rata-Rata Bongkar Muat') + et('div', 'text-2xl font-extrabold font-mono-code ' + tatColor + ' mt-2', avgTat + ' ' + et('span', 'text-xs font-normal text-slate-500', 'mnt')) + et('div', 'text-[11px] text-slate-500 mt-1', 'Bongkar: ' + avgUnl + 'm | Muat: ' + avgLoa + 'm (' + bmDone.length + ' truk)')) +
          et('div', 'bg-white rounded-2xl border p-5', et('span', 'text-xs text-slate-500 font-semibold', 'Pending Approvals') + et('div', 'text-2xl font-extrabold font-mono-code text-amber-600 mt-2', (getMenuBadgeCount('cycle-count') + getMenuBadgeCount('stock-opname') + getMenuBadgeCount('stock-adjustment') + getMenuBadgeCount('wh-transfer') + getMenuBadgeCount('inventory')) + ' Task') + et('div', 'text-xs text-slate-500 mt-1', 'CC, SO, Adj, Transfer Rak &amp; Gudang'))
        ) +
        et('div', 'bg-white rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 text-xs',
          et('div', 'flex items-center gap-2.5',
            et('span', 'px-2.5 py-1 rounded-lg bg-slate-900 text-white font-mono-code font-bold', 'IRA ANALYTICS') +
            et('span', 'font-semibold text-slate-800', 'Akurasi Catatan Persediaan (Unit Accuracy: <strong class="font-mono-code ' + iraColor + '">' + iraUnitPct + '%' + C_TAG + 'strong> | Location Hit Rate: <strong class="font-mono-code">' + iraCountPct + '%' + C_TAG + 'strong>)')
          ) +
          et('div', 'flex items-center gap-3 font-mono-code text-[11px]',
            et('span', 'text-slate-500', 'Audit Selesai: <strong>' + reviewedCc.length + C_TAG + 'strong>') +
            et('span', 'text-slate-500', 'Total Variance: <strong>' + totalAbsVarCc + ' unit' + C_TAG + 'strong>') +
            et('span', 'font-bold ' + iraColor, iraStatus)
          )
        ) +
        cycleCountSection +
        et('div', 'grid grid-cols-1 lg:grid-cols-12 gap-5',
          et('div', 'lg:col-span-8 bg-white rounded-2xl border p-5 space-y-4',
            et('div', 'flex flex-wrap justify-between items-center gap-2',
              et('h3', 'text-sm font-bold', 'Peta Denah Rak Gudang 2D') +
              '<select onchange="state.dashboardWhFilter=this.value;renderActiveModule();" class="px-3 py-1.5 rounded-xl border text-xs font-semibold bg-white">' + whOpts(wh) + C_TAG + 'select>'
            ) + mapHtml
          ) +
          et('div', 'lg:col-span-4 bg-white rounded-2xl border p-5 space-y-3',
            et('h3', 'text-sm font-bold', 'Status Bucket Persediaan') + bkts +
            et('div', 'grid grid-cols-2 gap-2 pt-2',
              '<button onclick="switchMenu(\'inbound-supplier\')" class="py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold cursor-pointer">+ Terima Supplier' + C_TAG + 'button>' +
              '<button onclick="switchMenu(\'inventory\')" class="py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer">Stok &amp; Transfer' + C_TAG + 'button>'
            )
          )
        ) +
        et('div', 'bg-white rounded-2xl border p-5 space-y-3',
          et('h3', 'text-sm font-bold', 'Peringatan Dini FEFO (&le;60 Hari) &amp; SLOB (&ge;90 Hari)') +
          et('div', 'overflow-x-auto',
            '<table class="w-full text-left text-xs"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>SKU' + C_TAG + 'th><th>Kategori' + C_TAG + 'th><th>Rak' + C_TAG + 'th><th>Saldo' + C_TAG + 'th><th>Expired' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + alertRows + C_TAG + 'tbody>' + C_TAG + 'table>'
          )
        );
    }

    function inspectRackModal(code) {
      var items = state.inventory.filter(function(i) { return i.rackCode === code && Number(i.qtyPcs) > 0; });
      var body = items.length === 0
        ? et('div', 'p-6 text-center text-xs text-slate-400', 'Rak kosong dan siap diisi SKU baru.')
        : '<table class="w-full text-left text-xs"><thead><tr class="border-b font-mono-code text-[11px]"><th>SKU' + C_TAG + 'th><th>Batch' + C_TAG + 'th><th>Qty' + C_TAG + 'th><th>Harga' + C_TAG + 'th><th>Bucket' + C_TAG + 'th><th>Exp' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody>' +
          items.map(function(it) {
            return '<tr class="border-b">' +
              et('td', 'py-2 font-mono-code font-bold', esc(it.sku)) +
              et('td', 'py-2 font-mono-code', esc(it.batchNo)) +
              et('td', 'py-2 font-mono-code', esc(it.qtyPcs + ' ' + it.uom)) +
              et('td', 'py-2 font-mono-code', fmtIDR(it.unitPrice)) +
              et('td', 'py-2', esc(it.bucket)) +
              et('td', 'py-2 font-mono-code', esc(it.expiryDate)) +
              C_TAG + 'tr>';
          }).join('') + C_TAG + 'tbody>' + C_TAG + 'table>';
      openCrudModal('INSPEKSI LOKASI RAK', code, body);
    }

    /* MOD-16: PENERIMAAN BARANG DARI SUPPLIER */
    function renderInboundSupplier(c) {
      var wh = state.inbSupWhFilter || 'ALL';
      var q = (state.inbSupSearch || '').toLowerCase();
      var list = state.supplierReceipts.filter(function(r) {
        return (wh === 'ALL' || r.warehouseCategoryId === wh) &&
          (!q || (r.id + ' ' + r.poNo + ' ' + r.sjSupplierNo + ' ' + r.supplierName + ' ' + r.sku + ' ' + r.skuName + ' ' + formatRackAllocationsText(r.rackAllocations, r.rackCode)).toLowerCase().indexOf(q) !== -1);
      });
      var pg = paginateList(list, 'inbSup');

      var activeSuppliers = state.suppliers.filter(function(s) { return !s.archivedAt; });
      var supDrop = activeSuppliers.length
        ? '<select onchange="if(this.value) $(\'is-sup\').value=this.value;" class="w-full px-3 py-2 rounded-xl border bg-slate-50 mb-1"><option value="">-- Pilih dari Master Supplier --' + C_TAG + 'option>' +
          activeSuppliers.map(function(s) { return '<option value="' + esc(s.name) + '">' + esc(s.code + ' - ' + s.name) + C_TAG + 'option>'; }).join('') +
          C_TAG + 'select>'
        : '';
      var activeSkuMaster = state.skuMaster.filter(function(s) { return !s.archivedAt; });
      var skuDrop = activeSkuMaster.length
        ? '<select onchange="pickMasterSkuForSupInb(this.value)" class="w-full px-3 py-2 rounded-xl border bg-blue-50/40 font-mono-code mb-1"><option value="">-- Pilih Master SKU RM/PM --' + C_TAG + 'option>' +
          activeSkuMaster.map(function(s) { return '<option value="' + esc(s.sku) + '">' + esc(s.sku + ' - ' + s.name) + C_TAG + 'option>'; }).join('') +
          C_TAG + 'select>'
        : '';
      var rows = pg.items.length === 0
        ? '<tr><td colspan="7" class="py-8 text-center text-slate-400">Belum ada riwayat penerimaan barang dari supplier.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pg.items.map(function(r) {
            var diff = Number(r.receivedQty) - Number(r.sjQty);
            return '<tr>' +
              et('td', 'py-2 font-mono-code font-bold text-blue-800', esc(r.id) + et('div', 'font-sans font-normal text-slate-500', esc(r.date))) +
              et('td', 'py-2', '<strong>' + esc(r.supplierName) + C_TAG + 'strong>' + et('div', 'font-mono-code text-[11px] text-slate-500', 'PO: ' + esc(r.poNo) + ' | SJ: ' + esc(r.sjSupplierNo))) +
              et('td', 'py-2 font-mono-code font-bold', esc(r.sku + ' - ' + r.skuName) + et('div', 'font-normal text-slate-500', 'Batch: ' + esc(r.batchNo) + ' | Exp: ' + esc(r.expiryDate))) +
              et('td', 'py-2 font-mono-code', esc(formatRackAllocationsText(r.rackAllocations, r.rackCode)) + et('div', 'font-sans text-[11px] text-slate-500', esc(whName(r.warehouseCategoryId)))) +
              et('td', 'py-2 font-mono-code', 'SJ: ' + r.sjQty + ' | <strong>Terima: ' + r.receivedQty + ' ' + esc(r.uom) + C_TAG + 'strong>' + (diff !== 0 ? et('div', 'text-rose-600 font-bold', 'Selisih: ' + (diff > 0 ? '+' : '') + diff) : '')) +
              et('td', 'py-2 font-mono-code font-bold', esc(r.qcStatus)) +
              et('td', 'py-2 text-right space-x-1', '<button onclick="printGrn(\'' + r.id + '\')" class="px-2.5 py-1 rounded bg-slate-900 text-white cursor-pointer">Cetak GRN' + C_TAG + 'button>' + (isSA() ? '<button onclick="delSupReceipt(\'' + r.id + '\')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 cursor-pointer">Hapus' + C_TAG + 'button>' : '')) +
              C_TAG + 'tr>';
          }).join('');

      c.innerHTML = et('div', 'grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs',
        et('div', 'lg:col-span-4 bg-white rounded-2xl border p-5 space-y-3',
          et('h3', 'text-sm font-bold', 'Form Penerimaan Barang Supplier (GRN)') +
          '<form onsubmit="saveSupReceipt(event)" class="space-y-2.5">' +
            et('div', '', '<label class="font-semibold">Nama Supplier' + C_TAG + 'label>' + supDrop + '<input id="is-sup" required placeholder="Nama PT Supplier..." class="w-full px-3 py-2 rounded-xl border" />') +
            et('div', 'grid grid-cols-2 gap-2',
              et('div', '', '<label class="font-semibold">No. PO' + C_TAG + 'label><input id="is-po" value="PO-' + Math.floor(1000 + Math.random() * 8999) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
              et('div', '', '<label class="font-semibold">No. SJ Supplier' + C_TAG + 'label><input id="is-sjs" required placeholder="SJ-SUP-..." class="w-full px-3 py-2 rounded-xl border font-mono-code" />')
            ) +
            et('div', '', '<label class="font-semibold">Pilih SKU Barang' + C_TAG + 'label>' + skuDrop +
              '<div class="grid grid-cols-2 gap-2"><input id="is-sku" required placeholder="Kode SKU" class="px-3 py-2 rounded-xl border font-mono-code uppercase" /><input id="is-name" required placeholder="Nama Barang" class="px-3 py-2 rounded-xl border" />' + C_TAG + 'div>') +
            et('div', 'grid grid-cols-2 gap-2',
              et('div', '', '<label class="font-semibold">Gudang Penerima' + C_TAG + 'label><select id="is-wh" onchange="refreshSupplierRackOptions()" class="w-full px-3 py-2 rounded-xl border">' + whOpts('ALL', 'WH-ALL') + C_TAG + 'select>') +
              et('div', '', '<label class="font-semibold">Pembagian Qty Put-Away ke Rak' + C_TAG + 'label>' + renderRackAllocationEditor('is-racks', state.racks.length ? getRackOptionsForWarehouse('WH-ALL') : [{ code: 'JKT-RCV-A01-R01-L01-B01', warehouseCategoryId: 'WH-ALL' }], { firstSelectId: 'is-rack', initialQty: 100 }) + et('div', 'text-[10px] text-slate-500 mt-1', 'Qty seluruh rak harus sama dengan qty diterima.'))
            ) +
            renderRackScanControls('inbound', 'Scan Rak Put-Away') +
            et('div', 'grid grid-cols-3 gap-2',
              et('div', '', '<label class="font-semibold">Batch' + C_TAG + 'label><input id="is-bth" value="BTH-' + Math.floor(1000 + Math.random() * 8999) + '" required class="w-full px-2.5 py-2 rounded-xl border font-mono-code" />') +
              et('div', '', '<label class="font-semibold">UoM' + C_TAG + 'label><select id="is-uom" required class="w-full px-2.5 py-2 rounded-xl border font-mono-code">' + uomOptionsHtml('KG') + C_TAG + 'select>') +
              et('div', '', '<label class="font-semibold">Expired' + C_TAG + 'label><input id="is-exp" type="date" value="2027-12-31" required class="w-full px-2 py-2 rounded-xl border font-mono-code" />')
            ) +
            et('div', 'grid grid-cols-3 gap-2',
              et('div', '', '<label class="font-semibold">Qty SJ' + C_TAG + 'label><input id="is-q1" type="number" min="1" value="100" required class="w-full px-2.5 py-2 rounded-xl border font-mono-code" />') +
              et('div', '', '<label class="font-semibold">Qty Terima' + C_TAG + 'label><input id="is-q2" type="number" min="1" value="100" oninput="syncSingleRackAllocation(\'is-racks\',this.value)" required class="w-full px-2.5 py-2 rounded-xl border font-mono-code font-bold" />') +
              et('div', '', '<label class="font-semibold">Harga Satuan' + C_TAG + 'label><input id="is-prc" type="text" inputmode="numeric" value="Rp 0" onfocus="unformatMoneyInput(this)" onblur="formatMoneyInput(this)" required class="w-full px-2.5 py-2 rounded-xl border font-mono-code" />')
            ) +
            et('div', '', '<label class="font-semibold">Status QC Kedatangan' + C_TAG + 'label><select id="is-qc" class="w-full px-3 py-2 rounded-xl border font-mono-code"><option value="AVAILABLE">PASSED QC (AVAILABLE)' + C_TAG + 'option><option value="QUARANTINE">HOLD QC (QUARANTINE)' + C_TAG + 'option>' + C_TAG + 'select>') +
            '<button type="submit" class="w-full py-2.5 rounded-xl bg-teal-700 text-white font-semibold cursor-pointer">Simpan Penerimaan &amp; Masuk Rak' + C_TAG + 'button>' +
          C_TAG + 'form>'
        ) +
        et('div', 'lg:col-span-8 bg-white rounded-2xl border p-5 space-y-3',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('h3', 'text-sm font-bold', 'Riwayat Penerimaan Supplier (' + list.length + ')') +
            et('div', 'flex flex-wrap gap-2',
              '<input value="' + esc(state.inbSupSearch || '') + '" oninput="state.inbSupSearch=this.value;pageMap.inbSup=1;renderActiveModule();" placeholder="Cari Supplier / PO / SKU..." class="px-3 py-1.5 rounded-xl border w-44" />' +
              '<select onchange="state.inbSupWhFilter=this.value;pageMap.inbSup=1;renderActiveModule();" class="px-3 py-1.5 rounded-xl border font-semibold bg-white">' + whOpts(wh) + C_TAG + 'select>' +
              '<button onclick="exportExcel(list,\'InboundSupplier\',\'Penerimaan_Supplier_\'+todayIso()+\'.xlsx\')" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Excel' + C_TAG + 'button>'
            )
          ) +
          et('div', 'overflow-x-auto',
            '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>No. GRN' + C_TAG + 'th><th>Supplier &amp; Ref' + C_TAG + 'th><th>SKU &amp; Batch' + C_TAG + 'th><th>Lokasi Rak' + C_TAG + 'th><th>Qty' + C_TAG + 'th><th>QC' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>'
          ) + renderCompactPagination('inbSup', pg)
        )
      );
    }

    function pickMasterSkuForSupInb(code) {
      var m = state.skuMaster.find(function(s) { return s.sku === code; });
      if (!m) return;
      $('is-sku').value = m.sku;
      $('is-name').value = m.name;
      setUomSelectValue('is-uom', m.uom);
      $('is-prc').value = fmtIDR(m.unitPrice);
    }

    function refreshSupplierRackOptions() {
      var selectedWarehouse = $('is-wh') ? $('is-wh').value : 'ALL';
      var warehouseId = selectedWarehouse === 'ALL' ? 'WH-ALL' : selectedWarehouse;
      var racks = state.racks.length
        ? getRackOptionsForWarehouse(warehouseId)
        : [{ code: 'JKT-RCV-A01-R01-L01-B01', warehouseCategoryId: warehouseId }];
      refreshRackAllocationEditor('is-racks', racks);
    }

    function saveSupReceipt(e) {
      e.preventDefault();
      var sku = $('is-sku').value.trim().toUpperCase();
      var unitPrice = readMoneyInput('is-prc');
      if (!isFinite(unitPrice)) { showToast('Harga Tidak Valid', 'Masukkan harga Rupiah yang valid dan tidak negatif.', 'error'); return; }
      var m = state.skuMaster.find(function(s) { return s.sku === sku; });
      var cat = m ? m.materialCategory : (sku.indexOf('PM') === 0 ? 'PACKAGING_MATERIAL' : 'RAW_MATERIAL');
      var selectedWarehouse = $('is-wh').value;
      if (!selectedWarehouse || (selectedWarehouse !== 'ALL' && !state.warehouseCategories.some(function(warehouse) { return warehouse.id === selectedWarehouse; }))) {
        showToast('Gudang Tidak Valid', 'Pilih gudang penerima yang tersedia sebelum menyimpan GRN.', 'error');
        return;
      }
      var wh = selectedWarehouse === 'ALL' ? 'WH-ALL' : selectedWarehouse;
      var grnId = 'GRN-' + Math.floor(10000 + Math.random() * 89999);
      var recQty = Number($('is-q2').value);
      var allocationResult = collectRackAllocations('is-racks', recQty, wh, !state.racks.length);
      if (!allocationResult.valid) {
        showToast('Pembagian Rak Tidak Valid', allocationResult.error, 'error');
        return;
      }
      var rackAllocations = allocationResult.allocations;
      var rk = rackAllocations.length ? rackAllocations[0].rackCode : '';
      var bth = $('is-bth').value.trim().toUpperCase();
      if (!state.racks.length && rackAllocations.length) {
        state.racks.push({ code: rk, zone: 'RCV', warehouseCategoryId: 'WH-ALL', aisle: 'A01', rack: 'R01', level: 'L01', bin: 'B01', maxVolM3: 10, maxPallets: 10 });
      }
      var rec = {
        id: grnId, date: todayIso(), poNo: $('is-po').value.trim().toUpperCase(), sjSupplierNo: $('is-sjs').value.trim().toUpperCase(),
        supplierName: $('is-sup').value.trim(), warehouseCategoryId: wh, rackCode: rk, sku: sku, skuName: $('is-name').value.trim(),
        uom: $('is-uom').value.trim().toUpperCase(), batchNo: bth, expiryDate: $('is-exp').value,
        sjQty: Number($('is-q1').value), receivedQty: recQty, unitPrice: unitPrice,
        rackAllocations: rackAllocations, qcStatus: $('is-qc').value, receivedBy: getUser().name, notes: ''
      };
      state.supplierReceipts.unshift(rec);
      rackAllocations.forEach(function(allocation) {
        state.inventory.unshift({
          id: 'INV-' + Math.floor(1000 + Math.random() * 8999), sku: rec.sku, name: rec.skuName, materialCategory: cat,
          warehouseCategoryId: wh, uom: rec.uom, batchNo: bth, rackCode: allocation.rackCode, qtyPcs: allocation.qty,
          pcsPerBox: 1, boxesPerPallet: 40, unitVolM3: 0.005, unitPrice: rec.unitPrice,
          bucket: rec.qcStatus, receivedDate: todayIso(), expiryDate: rec.expiryDate
        });
        state.ledger.unshift({
          id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(),
          type: 'INBOUND_SUPPLIER', sku: rec.sku, batchNo: bth, rackCode: allocation.rackCode, delta: +allocation.qty, refDoc: grnId, actor: getUser().name
        });
      });
      addLog('Inbound Supplier', 'CREATE_GRN', grnId + ' dari ' + rec.supplierName + ' (' + rec.sku + ' +' + recQty + ')');
      saveState(false, true);
      showToast('Penerimaan Berhasil', grnId + ' tersimpan & stok dibagi ke ' + rackAllocations.length + ' rak.', 'success');
      renderApp();
    }

    function printGrn(id) {
      var r = state.supplierReceipts.find(function(x) { return x.id === id; });
      if (!r) return;
      var html = docHeaderHtml('BUKTI PENERIMAAN BARANG (GOODS RECEIPT NOTE)', r.id) +
        '<div style="border:1.5px solid #0f172a;border-radius:8px;padding:12px;margin-bottom:14px;font-size:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
        '<div>Supplier: <strong>' + esc(r.supplierName) + '</strong><br/>No. PO: <strong>' + esc(r.poNo) + '</strong> | SJ Supplier: <strong>' + esc(r.sjSupplierNo) + '</strong></div>' +
        '<div>Gudang Tujuan: <strong>' + esc(whName(r.warehouseCategoryId)) + '</strong><br/>Rak Put-Away: <strong>' + esc(formatRackAllocationsText(r.rackAllocations, r.rackCode)) + '</strong> | Tgl: <strong>' + esc(r.date) + '</strong></div></div>' +
        '<table class="doc-table" style="font-size:12px;"><thead><tr><th>Kode SKU' + C_TAG + 'th><th>Nama Material' + C_TAG + 'th><th>Batch / Exp' + C_TAG + 'th><th>Qty SJ' + C_TAG + 'th><th>Qty Diterima' + C_TAG + 'th><th>Status QC' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody>' +
        '<tr><td style="font-family:monospace;font-weight:700;">' + esc(r.sku) + C_TAG + 'td><td>' + esc(r.skuName) + C_TAG + 'td><td style="font-family:monospace;">' + esc(r.batchNo + ' / ' + r.expiryDate) + C_TAG + 'td><td style="text-align:right;">' + r.sjQty + ' ' + esc(r.uom) + C_TAG + 'td><td style="text-align:right;font-weight:700;">' + r.receivedQty + ' ' + esc(r.uom) + C_TAG + 'td><td style="font-weight:700;">' + esc(r.qcStatus) + C_TAG + 'td>' + C_TAG + 'tr>' +
        C_TAG + 'tbody>' + C_TAG + 'table>';
      openPrintModal('Cetak GRN ' + r.id, html);
    }
    function delSupReceipt(id) { state.supplierReceipts = state.supplierReceipts.filter(function(x) { return x.id !== id; }); saveState(false, true); renderActiveModule(); }

    /* MOD-03: STOK AGREGASI PER SKU (INLINE EXPANDABLE KE BAWAH!) & TRANSFER ANTAR RAK */
    function getFilteredStock() {
      var q = (state.inventorySearch || '').toLowerCase();
      return state.inventory.filter(function(it) {
        return Number(it.qtyPcs) > 0 &&
          (state.inventoryWhFilter === 'ALL' || it.warehouseCategoryId === state.inventoryWhFilter) &&
          (state.inventoryMatFilter === 'ALL' || it.materialCategory === state.inventoryMatFilter) &&
          (!q || (it.sku + ' ' + it.name + ' ' + it.rackCode + ' ' + it.batchNo + ' ' + whName(it.warehouseCategoryId)).toLowerCase().indexOf(q) !== -1);
      });
    }

    function getAggregatedStock() {
      var raw = getFilteredStock();
      var map = {};
      raw.forEach(function(it) {
        var key = it.sku;
        if (!map[key]) {
          map[key] = { sku: it.sku, name: it.name, materialCategory: it.materialCategory, uom: it.uom, totalQty: 0, totalVal: 0, racks: {}, warehouses: {}, buckets: {}, earliestExp: it.expiryDate || '2099-12-31', batches: [] };
        }
        var g = map[key];
        var q = Number(it.qtyPcs || 0);
        g.totalQty += q;
        g.totalVal += q * exactNum(it.unitPrice, 0);
        g.racks[it.rackCode] = (g.racks[it.rackCode] || 0) + q;
        g.warehouses[whName(it.warehouseCategoryId)] = true;
        g.buckets[it.bucket] = true;
        if (it.expiryDate && it.expiryDate < g.earliestExp) g.earliestExp = it.expiryDate;
        g.batches.push(it);
      });
      return Object.keys(map).map(function(k) { return map[k]; });
    }

    function toggleExpandSku(sku) {
      state.expandedSkus[sku] = !state.expandedSkus[sku];
      renderActiveModule();
    }

    function renderInventory(c) {
      if (state.stockFormId !== null) {
        renderStockFormPage(c, state.stockFormId);
        return;
      }
      var aggList = getAggregatedStock();
      var pgInv = paginateList(aggList, 'inventory');
      var trfLogs = state.ledger.filter(function(l) { return l.type.indexOf('TRANSFER') === 0; });
      var pgTrf = paginateList(trfLogs, 'transfer');
      var availInv = state.inventory.filter(function(i) { return Number(i.qtyPcs) > 0; });
      var rackTransferRequests = Array.isArray(state.rackTransfers) ? state.rackTransfers : [];
      var pgRackTransferRequests = paginateList(rackTransferRequests, 'rackTransferApproval', 8);
      var rackTransferRequestRows = pgRackTransferRequests.items.map(function(t) {
        var statusLabel = t.status === 'APPROVED' ? 'DISETUJUI' : (t.status === 'REJECTED' ? 'DITOLAK' : 'MENUNGGU APPROVAL');
        var statusClass = t.status === 'APPROVED' ? 'text-emerald-700 bg-emerald-50' : (t.status === 'REJECTED' ? 'text-rose-700 bg-rose-50' : 'text-amber-800 bg-amber-50');
        var actions = t.status === 'PENDING_APPROVAL' && canApproveWh()
          ? '<button onclick="reviewTransferRak(\'' + esc(t.id) + '\',\'APPROVED\')" class="px-2 py-1 rounded bg-emerald-600 text-white cursor-pointer">Approve' + C_TAG + 'button><button onclick="reviewTransferRak(\'' + esc(t.id) + '\',\'REJECTED\')" class="px-2 py-1 rounded bg-rose-600 text-white cursor-pointer">Tolak' + C_TAG + 'button>'
          : '';
        return '<tr class="border-b last:border-b-0">' +
          et('td', 'py-2 font-mono-code text-slate-500', esc(t.date || '-')) +
          et('td', 'py-2', '<strong class="font-mono-code">' + esc(t.sku) + C_TAG + 'strong><div class="text-[11px] text-slate-500">' + esc(t.name || '') + ' | Batch ' + esc(t.batchNo || '-') + '</div>') +
          et('td', 'py-2 font-mono-code', esc(t.fromRackCode + ' → ' + formatRackAllocationsText(t.toRackAllocations, t.toRackCode))) +
          et('td', 'py-2 text-right font-mono-code font-bold', esc(t.qty + ' ' + t.uom)) +
          et('td', 'py-2', esc(t.operator || '-') + '<div class="text-[11px] text-slate-500">Pengaju: ' + esc(t.requestedBy || '-') + '</div>') +
          et('td', 'py-2', et('span', 'px-2 py-0.5 rounded text-[10px] font-bold ' + statusClass, statusLabel) + (t.reviewedBy ? '<div class="text-[10px] text-slate-500 mt-1">Oleh ' + esc(t.reviewedBy) + '</div>' : '')) +
          et('td', 'py-2 text-right space-x-1', actions || '-') +
          C_TAG + 'tr>';
      }).join('');

      var firstTransferInventory = availInv[0];
      var firstTransferRacks = firstTransferInventory
        ? getRackOptionsForWarehouse(firstTransferInventory.warehouseCategoryId).filter(function(rack) { return rack.code !== firstTransferInventory.rackCode; })
        : [];
      var transferView = et('div', 'grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs',
        et('div', 'lg:col-span-5 bg-white rounded-2xl border p-5 space-y-3',
          et('h3', 'text-sm font-bold', 'Form Transfer Antar Rak (Dalam Gudang)') +
          (availInv.length === 0
            ? et('p', 'text-slate-400', 'Belum ada stok tersedia.')
            : '<form onsubmit="submitTransferRak(event)" class="space-y-3">' +
              renderRackScanControls('transfer', 'Scan Rak Asal') +
              et('div', '', '<label class="font-semibold">Stok &amp; Rak Asal' + C_TAG + 'label><select id="trf-inv" onchange="refreshTransferRackOptions()" class="w-full px-3 py-2 rounded-xl border font-mono-code">' +
                availInv.map(function(it) { return '<option value="' + it.id + '">' + esc(resolveSkuName(it.sku, it.name) + ' | ' + it.rackCode + ' | Batch ' + (it.batchNo || '-') + ' | ' + it.qtyPcs + ' ' + it.uom) + C_TAG + 'option>'; }).join('') +
                C_TAG + 'select>') +
              et('div', '', '<label class="font-semibold">Pembagian Qty ke Rak Tujuan' + C_TAG + 'label>' +
                renderRackAllocationEditor('trf-racks', firstTransferRacks, { firstSelectId: 'trf-to' }) +
                et('div', 'text-[10px] text-slate-500 mt-1', 'Tambahkan baris untuk membagi qty transfer ke beberapa rak.')) +
              renderRackScanControls('transfer-target', 'Scan Rak Tujuan') +
              et('div', 'grid grid-cols-2 gap-2',
                et('div', '', '<label class="font-semibold">Qty Transfer' + C_TAG + 'label><input id="trf-qty" type="number" min="1" oninput="syncSingleRackAllocation(\'trf-racks\',this.value)" required class="w-full px-3 py-2 rounded-xl border font-mono-code font-bold" />') +
                et('div', '', '<label class="font-semibold">Operator' + C_TAG + 'label><select id="trf-pic" class="w-full px-3 py-2 rounded-xl border"><option value="' + esc(getUser().name) + '">' + esc(getUser().name) + C_TAG + 'option>' +
                  state.employees.filter(function(e) { return e.status === 'ACTIVE'; }).map(function(e) { return '<option value="' + esc(e.name) + '">' + esc(e.name) + C_TAG + 'option>'; }).join('') +
                  C_TAG + 'select>')
              ) +
              '<button type="submit" class="w-full py-2.5 rounded-xl bg-teal-700 text-white font-semibold cursor-pointer">Ajukan Transfer untuk Approval' + C_TAG + 'button>' +
              C_TAG + 'form>')
        ) +
        et('div', 'lg:col-span-7 space-y-4',
          et('div', 'bg-white rounded-2xl border p-5 space-y-3',
            et('div', 'flex justify-between items-center gap-2',
              et('h3', 'text-sm font-bold', 'Pengajuan &amp; Approval Transfer Antar Rak') +
              et('span', 'text-[11px] text-amber-700 font-semibold', rackTransferRequests.filter(function(t) { return t.status === 'PENDING_APPROVAL'; }).length + ' menunggu')
            ) +
            '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Tanggal</th><th>SKU / Batch</th><th>Rak Asal → Tujuan</th><th class="text-right">Qty</th><th>Operator / Pengaju</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody class="divide-y">' +
            (rackTransferRequestRows || '<tr><td colspan="7" class="py-6 text-center text-slate-400">Belum ada pengajuan transfer antar rak.' + C_TAG + 'td>' + C_TAG + 'tr>') +
            '</tbody></table></div>' + renderCompactPagination('rackTransferApproval', pgRackTransferRequests)
          ) +
          et('div', 'bg-white rounded-2xl border p-5 space-y-3',
            et('h3', 'text-sm font-bold', 'Riwayat Transfer Antar Rak (Sudah Disetujui)') +
            '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Waktu</th><th>SKU</th><th>Mutasi</th><th>Qty</th><th>Operator</th></tr></thead><tbody class="divide-y">' +
            (pgTrf.items.length === 0
              ? '<tr><td colspan="5" class="py-6 text-center text-slate-400">Belum ada transfer yang disetujui.' + C_TAG + 'td>' + C_TAG + 'tr>'
              : pgTrf.items.map(function(l) {
                  var transferRequest = rackTransferRequests.find(function(transfer) { return transfer.id === l.refDoc; });
                  var skuName = resolveSkuName(l.sku, l.skuName || (transferRequest && transferRequest.name) || '');
                  return '<tr>' +
                    et('td', 'py-2 font-mono-code', esc(l.timestamp)) +
                    et('td', 'py-2', et('div', 'font-mono-code font-bold', esc(l.sku)) + et('div', 'text-[11px] text-slate-500', esc(skuName))) +
                    et('td', 'py-2 font-mono-code', (l.type === 'TRANSFER_OUT' ? 'KELUAR ' : 'MASUK ') + esc(l.rackCode)) +
                    et('td', 'py-2 font-mono-code font-bold ' + (l.delta >= 0 ? 'text-emerald-600' : 'text-rose-600'), (l.delta >= 0 ? '+' : '') + l.delta) +
                    et('td', 'py-2', esc(l.actor)) +
                    C_TAG + 'tr>';
                }).join('')) +
            C_TAG + 'tbody>' + C_TAG + 'table>' + renderCompactPagination('transfer', pgTrf)
          )
        )
      );

      var uploadRackEditors = pendingUploadRows.map(function(row, index) {
        var selectedWarehouse = $('up-wh') ? $('up-wh').value : 'ALL';
        var warehouseId = selectedWarehouse !== 'ALL' ? selectedWarehouse : 'WH-ALL';
        return et('div', 'p-3 rounded-xl border bg-white space-y-2',
          et('div', 'font-semibold', esc(row.kode_sku + ' - ' + row.nama_sku + ' (' + row.qty + ' ' + row.uom + ')')) +
          renderRackAllocationEditor('up-racks-' + index, state.racks.length ? getRackOptionsForWarehouse(warehouseId) : [{ code: 'JKT-RCV-A01-R01-L01-B01', warehouseCategoryId: 'WH-ALL' }], { initialQty: row.qty })
        );
      }).join('');
      var selectedUploadWarehouse = $('up-wh') ? $('up-wh').value : 'ALL';
      var uploadBox = pendingUploadRows.length
        ? et('div', 'p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-2 text-xs',
            et('div', 'flex justify-between font-bold', et('span', '', 'Pratinjau: ' + pendingUploadRows.length + ' SKU') + '<button onclick="pendingUploadRows=[];renderActiveModule();" class="text-rose-600 underline cursor-pointer">Batal' + C_TAG + 'button>') +
            et('div', 'grid grid-cols-1 sm:grid-cols-3 gap-2',
              '<select id="up-wh" onchange="refreshStockUploadRackOptions()" class="px-3 py-2 rounded-xl border bg-white">' + whOpts(selectedUploadWarehouse, 'Semua Gudang') + C_TAG + 'select>' +
              '<select id="up-bkt" class="px-3 py-2 rounded-xl border bg-white font-mono-code"><option value="AVAILABLE">AVAILABLE' + C_TAG + 'option><option value="QUARANTINE">QUARANTINE' + C_TAG + 'option>' + C_TAG + 'select>'
            ) +
            '<div class="max-h-80 overflow-y-auto space-y-2">' + uploadRackEditors + C_TAG + 'div>' +
            '<button onclick="commitStockUpload()" class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer">Simpan ke Inventori' + C_TAG + 'button>'
          )
        : '';

      var stockRows = pgInv.items.length === 0
        ? '<tr><td colspan="7" class="py-8 text-center text-slate-400">Belum ada data stok.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pgInv.items.map(function(g) {
            var isOpen = Boolean(state.expandedSkus[g.sku]);
            var rackList = Object.keys(g.racks);
            var whList = Object.keys(g.warehouses);
            var bktList = Object.keys(g.buckets);
            var mainRow = '<tr onclick="toggleExpandSku(\'' + esc(g.sku) + '\')" class="hover:bg-blue-50/50 cursor-pointer ' + (isOpen ? 'bg-blue-50/60' : '') + '">' +
              et('td', 'py-2.5 font-mono-code font-bold text-blue-800', '<span class="mr-1.5 text-slate-500">' + (isOpen ? ico('chevDown') : ico('chevRight')) + C_TAG + 'span>' + esc(g.sku) + et('div', 'font-sans font-semibold text-slate-900 pl-5', esc(g.name))) +
              et('td', 'py-2.5', esc(matName(g.materialCategory))) +
              et('td', 'py-2.5', et('span', 'font-semibold text-slate-800', esc(whList.join(', '))) + et('div', 'font-mono-code text-[11px] text-blue-700 underline', rackList.length + ' Rak (' + g.batches.length + ' Batch) &bull; ' + (isOpen ? 'Tutup Detail' : 'Klik Lihat Detail'))) +
              et('td', 'py-2.5 font-mono-code text-[11px]', esc(g.earliestExp)) +
              et('td', 'py-2.5 font-mono-code font-extrabold text-sm text-slate-900', g.totalQty.toLocaleString('id-ID') + ' ' + esc(g.uom)) +
              et('td', 'py-2.5 font-mono-code', fmtIDR(g.totalVal)) +
              et('td', 'py-2.5 font-mono-code', esc(bktList.join(', '))) +
              C_TAG + 'tr>';

            if (!isOpen) return mainRow;

            var subRows = g.batches.map(function(b) {
              return '<tr class="border-b border-slate-200/80 last:border-b-0">' +
                et('td', 'py-1.5 font-mono-code font-bold text-slate-900', esc(b.rackCode)) +
                et('td', 'py-1.5', esc(whName(b.warehouseCategoryId))) +
                et('td', 'py-1.5 font-mono-code', esc(b.batchNo)) +
                et('td', 'py-1.5 font-mono-code font-bold text-emerald-700', Number(b.qtyPcs).toLocaleString('id-ID') + ' ' + esc(b.uom)) +
                et('td', 'py-1.5 font-mono-code', fmtIDR(b.unitPrice)) +
                et('td', 'py-1.5 font-mono-code', esc(b.bucket + ' | Exp: ' + b.expiryDate)) +
                (isSA() ? et('td', 'py-1.5 text-right space-x-1', '<button onclick="event.stopPropagation();openStockForm(\'' + b.id + '\')" class="px-2 py-0.5 rounded bg-white border cursor-pointer">Edit' + C_TAG + 'button><button onclick="event.stopPropagation();delStock(\'' + b.id + '\')" class="px-2 py-0.5 rounded bg-rose-50 text-rose-600 cursor-pointer">Hapus' + C_TAG + 'button>') : '') +
                C_TAG + 'tr>';
            }).join('');

            var detailRow = '<tr class="bg-slate-50/90"><td colspan="7" class="p-3 pl-8">' +
              et('div', 'rounded-xl border border-blue-200 bg-white p-3 space-y-2',
                et('div', 'text-[11px] font-mono-code font-bold text-blue-900', 'RINCIAN SEBARAN RAK & BATCH UNTUK ' + esc(g.sku + ' - ' + g.name)) +
                '<table class="w-full text-left text-[11px]"><thead><tr class="border-b text-slate-500 font-mono-code"><th>Lokasi Rak' + C_TAG + 'th><th>Gudang' + C_TAG + 'th><th>Batch' + C_TAG + 'th><th>Qty di Rak' + C_TAG + 'th><th>Harga' + C_TAG + 'th><th>Status &amp; Expired' + C_TAG + 'th>' + (isSA() ? '<th class="text-right">Aksi' + C_TAG + 'th>' : '') + C_TAG + 'tr>' + C_TAG + 'thead><tbody>' + subRows + C_TAG + 'tbody>' + C_TAG + 'table>'
              ) + C_TAG + 'td>' + C_TAG + 'tr>';

            return mainRow + detailRow;
          }).join('');

      var stockView =
        et('div', 'bg-white rounded-2xl border p-5 space-y-4',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', '', et('h3', 'text-sm font-bold', 'Upload Data Stok (Excel / CSV)') + et('p', 'text-xs text-slate-500', 'Kolom: <code class="font-mono-code bg-slate-100 px-1">kode_sku, nama_sku, uom, qty, harga' + C_TAG + 'code> (harga boleh 0)')) +
            et('div', 'flex gap-2',
              '<button onclick="dlStockTpl()" class="px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-semibold cursor-pointer">Template Excel' + C_TAG + 'button>' +
              '<label class="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer">Upload File<input type="file" accept=".xlsx,.xls,.csv" onchange="upStockFile(event)" class="hidden" />' + C_TAG + 'label>'
            )
          ) + uploadBox
        ) +
        et('div', 'bg-white rounded-2xl border p-5 space-y-4',
          renderRackScanControls('inventory', 'Scan Rak untuk Filter Stok') +
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', 'flex flex-wrap gap-2',
              '<input value="' + esc(state.inventorySearch) + '" oninput="state.inventorySearch=this.value;pageMap.inventory=1;renderActiveModule();" placeholder="Cari SKU, Nama, Rak..." class="px-3 py-2 rounded-xl border text-xs w-44" />' +
              '<select onchange="state.inventoryWhFilter=this.value;pageMap.inventory=1;renderActiveModule();" class="px-3 py-2 rounded-xl border text-xs font-semibold bg-white">' + whOpts(state.inventoryWhFilter) + C_TAG + 'select>' +
              '<select onchange="state.inventoryMatFilter=this.value;pageMap.inventory=1;renderActiveModule();" class="px-3 py-2 rounded-xl border text-xs font-semibold bg-white"><option value="ALL">Semua Kategori' + C_TAG + 'option>' +
                    state.materialCategories.filter(function(x) { return !x.archivedAt; }).map(function(x) { return '<option value="' + esc(x.code) + '"' + (state.inventoryMatFilter === x.code ? ' selected' : '') + '>' + esc(x.name) + C_TAG + 'option>'; }).join('') +
                C_TAG + 'select>'
            ) +
            et('div', 'flex gap-2',
              '<button onclick="exportFilteredStock()" class="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Excel' + C_TAG + 'button>' +
              '<button onclick="openStockForm()" class="px-3.5 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer">+ Input Stok' + C_TAG + 'button>'
            )
          ) +
          et('div', 'overflow-x-auto',
            '<table class="w-full text-left text-xs"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>SKU (Klik Baris Detail ke Bawah)' + C_TAG + 'th><th>Kategori' + C_TAG + 'th><th>Gudang &amp; Sebaran Rak' + C_TAG + 'th><th>FEFO Exp' + C_TAG + 'th><th>Total Qty' + C_TAG + 'th><th>Total Valuasi' + C_TAG + 'th><th>Bucket' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + stockRows + C_TAG + 'tbody>' + C_TAG + 'table>'
          ) +
          renderCompactPagination('inventory', pgInv)
        );

      c.innerHTML =
        et('div', 'flex gap-2',
          '<button onclick="state.inventoryTab=\'stock\';renderActiveModule();" class="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ' + (state.inventoryTab === 'stock' ? 'bg-blue-700 text-white' : 'bg-white border') + '">Saldo Stok per SKU &amp; Upload' + C_TAG + 'button>' +
          '<button onclick="state.inventoryTab=\'transfer\';renderActiveModule();" class="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ' + (state.inventoryTab === 'transfer' ? 'bg-teal-700 text-white' : 'bg-white border') + '">Transfer Antar Rak' + C_TAG + 'button>'
        ) + (state.inventoryTab === 'transfer' ? transferView : stockView);
    }

    function refreshTransferRackOptions() {
      var inv = $('trf-inv') && state.inventory.find(function(item) { return item.id === $('trf-inv').value; });
      var sourceRack = inv && state.racks.find(function(rack) { return rack.code === inv.rackCode; });
      var warehouseId = sourceRack ? sourceRack.warehouseCategoryId : (inv && inv.warehouseCategoryId);
      var racks = getRackOptionsForWarehouse(warehouseId).filter(function(rack) { return !inv || rack.code !== inv.rackCode; });
      refreshRackAllocationEditor('trf-racks', racks);
    }

    function submitTransferRak(e) {
      e.preventDefault();
      var inv = state.inventory.find(function(i) { return i.id === $('trf-inv').value; });
      var qty = Number($('trf-qty').value);
      var pic = $('trf-pic').value || getUser().name;
      var sourceRack = inv && state.racks.find(function(r) { return r.code === inv.rackCode; });
      var sourceWarehouse = sourceRack ? sourceRack.warehouseCategoryId : (inv && inv.warehouseCategoryId);
      var allocationResult = collectRackAllocations('trf-racks', qty, sourceWarehouse);
      if (!inv || !allocationResult.valid || allocationResult.allocations.some(function(allocation) { return allocation.rackCode === inv.rackCode; }) || !isFinite(qty) || qty <= 0) {
        showToast('Transfer Ditolak', allocationResult.valid ? 'Rak tujuan harus berbeda dari rak asal, dan qty harus valid.' : allocationResult.error, 'error');
        return;
      }
      var pendingQty = state.rackTransfers.filter(function(t) {
        return t.status === 'PENDING_APPROVAL' && t.inventoryId === inv.id;
      }).reduce(function(total, t) { return total + Number(t.qty || 0); }, 0);
      if (qty > Number(inv.qtyPcs) - pendingQty) {
        showToast('Qty Melebihi Stok Tersedia', 'Kurangi qty transfer atau tunggu pengajuan lain untuk rak asal ini disetujui/ditolak.', 'error');
        return;
      }
      var id = 'TRF-' + Math.floor(1000 + Math.random() * 8999);
      var toRackAllocations = allocationResult.allocations;
      state.rackTransfers.unshift({
        id: id,
        date: todayIso(),
        timestamp: nowTs(),
        inventoryId: inv.id,
        sku: inv.sku,
        name: inv.name,
        batchNo: inv.batchNo,
        uom: inv.uom,
        bucket: inv.bucket,
        warehouseCategoryId: inv.warehouseCategoryId,
        fromRackCode: inv.rackCode,
        toRackCode: toRackAllocations[0].rackCode,
        toRackAllocations: toRackAllocations,
        qty: qty,
        operator: pic,
        requestedBy: getUser().name,
        status: 'PENDING_APPROVAL',
        reviewedBy: '',
        reviewedAt: ''
      });
      pushNotif(['SUPER_ADMIN', 'KEPALA_GUDANG'], 'Approval Transfer Antar Rak: ' + id, pic + ' mengajukan ' + qty + ' ' + inv.uom + ' ' + inv.sku + ' dari rak ' + inv.rackCode + ' ke ' + formatRackAllocationsText(toRackAllocations), 'inventory', 'amber');
      addLog('Transfer Rak', 'SUBMIT_RACK_TRANSFER', id + ': ' + qty + ' ' + inv.uom + ' ' + inv.sku + ', ' + inv.rackCode + ' -> ' + formatRackAllocationsText(toRackAllocations));
      saveState(false, true);
      showToast('Pengajuan Terkirim', 'Stok belum dipindahkan. Transfer menunggu approval Kepala Gudang.', 'success');
      renderActiveModule();
    }

    function reviewTransferRak(id, decision) {
      var transfer = state.rackTransfers.find(function(t) { return t.id === id; });
      if (!transfer || transfer.status !== 'PENDING_APPROVAL' || !canApproveWh()) return;
      if (decision !== 'APPROVED' && decision !== 'REJECTED') return;

      if (decision === 'APPROVED') {
        var inv = state.inventory.find(function(i) { return i.id === transfer.inventoryId; });
        var qty = Number(transfer.qty);
        var toRackAllocations = Array.isArray(transfer.toRackAllocations) && transfer.toRackAllocations.length
          ? transfer.toRackAllocations
          : [{ rackCode: transfer.toRackCode, qty: qty }];
        var pendingOtherQty = state.rackTransfers.filter(function(t) {
          return t.id !== transfer.id && t.status === 'PENDING_APPROVAL' && t.inventoryId === transfer.inventoryId;
        }).reduce(function(total, t) { return total + Number(t.qty || 0); }, 0);
        var allocationTotal = toRackAllocations.reduce(function(total, allocation) { return total + Number(allocation.qty); }, 0);
        var allocationsValid = toRackAllocations.length > 0 && toRackAllocations.every(function(allocation) {
          var toObj = state.racks.find(function(r) { return r.code === allocation.rackCode; });
          var rackWarehouse = toObj && (toObj.warehouseCategoryId || 'WH-ALL');
          var sourceWh = inv && (inv.warehouseCategoryId || 'WH-ALL');
          return toObj && allocation.rackCode !== transfer.fromRackCode &&
            (rackWarehouse === sourceWh || (rackWarehouse === 'WH-ALL' && sourceWh !== 'WH-ALL')) &&
            isFinite(Number(allocation.qty)) && Number(allocation.qty) > 0;
        });
        if (!inv || inv.rackCode !== transfer.fromRackCode || !isFinite(qty) || qty <= 0 ||
            !allocationsValid || Math.abs(allocationTotal - qty) > Math.max(0.0000001, Math.abs(qty) * 0.000000001) ||
            qty > Number(inv.qtyPcs) - pendingOtherQty) {
          showToast('Transfer Tidak Dapat Disetujui', 'Stok sumber berubah/tidak cukup atau rak tujuan sudah tidak tersedia. Periksa stok dan pengajuan lain terlebih dahulu.', 'error');
          return;
        }

        var fromRack = inv.rackCode;
        inv.qtyPcs = Number(inv.qtyPcs) - qty;
        toRackAllocations.forEach(function(allocation) {
          var toObj = state.racks.find(function(r) { return r.code === allocation.rackCode; });
          var destinationWarehouseId = toObj.warehouseCategoryId && toObj.warehouseCategoryId !== 'WH-ALL'
            ? toObj.warehouseCategoryId
            : inv.warehouseCategoryId;
          var ex = state.inventory.find(function(i) {
            return i.sku === inv.sku && i.batchNo === inv.batchNo && i.rackCode === allocation.rackCode &&
              i.bucket === inv.bucket && i.warehouseCategoryId === destinationWarehouseId;
          });
          if (ex) ex.qtyPcs = Number(ex.qtyPcs) + Number(allocation.qty);
          else state.inventory.unshift(Object.assign({}, inv, {
            id: 'INV-' + Math.floor(1000 + Math.random() * 8999),
            rackCode: allocation.rackCode,
            warehouseCategoryId: destinationWarehouseId,
            qtyPcs: Number(allocation.qty)
          }));
          state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'TRANSFER_IN', sku: inv.sku, skuName: inv.name, batchNo: inv.batchNo, rackCode: allocation.rackCode, delta: +Number(allocation.qty), refDoc: transfer.id, actor: transfer.operator || getUser().name });
        });
        cleanEmptyInventory();
        state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'TRANSFER_OUT', sku: inv.sku, skuName: inv.name, batchNo: inv.batchNo, rackCode: fromRack, delta: -qty, refDoc: transfer.id, actor: transfer.operator || getUser().name });
        addLog('Transfer Rak', 'APPROVE_RACK_TRANSFER', transfer.id + ': ' + qty + ' ' + inv.uom + ' ' + inv.sku + ', ' + fromRack + ' -> ' + formatRackAllocationsText(toRackAllocations));
      } else {
        addLog('Transfer Rak', 'REJECT_RACK_TRANSFER', transfer.id + ': ' + transfer.sku + ', ' + transfer.fromRackCode + ' -> ' + transfer.toRackCode);
      }
      transfer.status = decision;
      transfer.reviewedBy = getUser().name;
      transfer.reviewedAt = nowTs();
      saveState(false, true);
      showToast(decision === 'APPROVED' ? 'Transfer Disetujui' : 'Transfer Ditolak', decision === 'APPROVED' ? 'Stok berhasil dipindahkan setelah approval.' : 'Pengajuan ditolak; stok tidak berubah.', decision === 'APPROVED' ? 'success' : 'warning');
      renderActiveModule();
    }

    function exportFilteredStock() {
      exportExcel(getFilteredStock().map(function(i) {
        return { SKU: i.sku, Nama: i.name, Kategori: matName(i.materialCategory), Gudang: whName(i.warehouseCategoryId), Rak: i.rackCode, Batch: i.batchNo, Qty: i.qtyPcs, UoM: i.uom, Harga: exactNum(i.unitPrice, 0), Bucket: i.bucket, Exp: i.expiryDate };
      }), 'Stok', 'Stok_' + todayIso() + '.xlsx');
    }

    function dlStockTpl() {
      exportExcel([
        { kode_sku: 'RM-001', nama_sku: 'Tepung Terigu', uom: 'KG', qty: 500, harga: 12000 },
        { kode_sku: 'PM-001', nama_sku: 'Karton Box', uom: 'PCS', qty: 1000, harga: 0 }
      ], 'TemplateStok', 'Template_Stok.xlsx');
    }

    function upStockFile(ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function(e) {
        var wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
        var rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
        pendingUploadRows = rows.map(function(row) {
          var g = function(k) {
            var fk = Object.keys(row).find(function(x) { return x.trim().toLowerCase() === k; });
            return fk ? row[fk] : '';
          };
          var sku = String(g('kode_sku')).trim().toUpperCase();
          var m = state.skuMaster.find(function(x) { return x.sku === sku; });
          var autoCat = m ? m.materialCategory : (sku.indexOf('PM') === 0 ? 'PACKAGING_MATERIAL' : 'RAW_MATERIAL');
          return { kode_sku: sku, nama_sku: String(g('nama_sku') || (m && m.name) || '').trim(), uom: String(g('uom') || (m && m.uom) || 'PCS').toUpperCase(), qty: Number(g('qty')) || 0, harga: exactNum(g('harga'), m ? exactNum(m.unitPrice, 0) : 0), autoCat: autoCat };
        }).filter(function(x) { return x.kode_sku && x.nama_sku && x.qty > 0; });
        renderActiveModule();
      };
      r.readAsArrayBuffer(f);
    }

    function commitStockUpload() {
      var selWh = $('up-wh').value;
      var bkt = $('up-bkt').value;
      var preparedRows = pendingUploadRows.map(function(row, index) {
        var wh = selWh !== 'ALL' ? selWh : 'WH-ALL';
        var allocationResult = collectRackAllocations('up-racks-' + index, row.qty, wh, !state.racks.length);
        return { row: row, warehouseId: wh, allocationResult: allocationResult };
      });
      var invalidRow = preparedRows.find(function(item) { return !item.allocationResult.valid; });
      if (invalidRow) {
        showToast('Pembagian Rak Tidak Valid', invalidRow.row.kode_sku + ': ' + invalidRow.allocationResult.error, 'error');
        return;
      }
      if (!state.racks.length && preparedRows.some(function(item) { return item.allocationResult.allocations.length; })) {
        state.racks.push({ code: 'JKT-RCV-A01-R01-L01-B01', zone: 'DRY', warehouseCategoryId: 'WH-ALL', aisle: 'A01', rack: 'R01', level: 'L01', bin: 'B01', maxVolM3: 10, maxPallets: 10 });
      }
      preparedRows.forEach(function(prepared) {
        var row = prepared.row;
        var wh = prepared.warehouseId;
        var bth = 'BTH-' + Math.floor(1000 + Math.random() * 8999);
        prepared.allocationResult.allocations.forEach(function(allocation) {
          state.inventory.unshift({ id: 'INV-' + Math.floor(1000 + Math.random() * 8999), sku: row.kode_sku, name: row.nama_sku, materialCategory: row.autoCat, warehouseCategoryId: wh, uom: row.uom, batchNo: bth, rackCode: allocation.rackCode, qtyPcs: allocation.qty, pcsPerBox: 1, boxesPerPallet: 40, unitVolM3: 0.005, unitPrice: exactNum(row.harga, 0), bucket: bkt, receivedDate: todayIso(), expiryDate: '2027-12-31' });
          state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'UPLOAD_IMPORT', sku: row.kode_sku, batchNo: bth, rackCode: allocation.rackCode, delta: +allocation.qty, refDoc: 'IMPORT', actor: getUser().name });
        });
      });
      addLog('Stok', 'UPLOAD_EXCEL', 'Impor ' + pendingUploadRows.length + ' SKU');
      pendingUploadRows = [];
      saveState(false, true);
      renderApp();
    }

    function refreshStockUploadRackOptions() {
      var selectedWarehouse = $('up-wh') ? $('up-wh').value : 'ALL';
      pendingUploadRows.forEach(function(row, index) {
        var warehouseId = selectedWarehouse !== 'ALL' ? selectedWarehouse : 'WH-ALL';
        var racks = state.racks.length
          ? getRackOptionsForWarehouse(warehouseId)
          : [{ code: 'JKT-RCV-A01-R01-L01-B01', warehouseCategoryId: 'WH-ALL' }];
        refreshRackAllocationEditor('up-racks-' + index, racks);
      });
    }

    function pickMasterSkuForStock(code) {
      var m = state.skuMaster.find(function(s) { return s.sku === code; });
      if (!m) return;
      $('stk-sku').value = m.sku;
      $('stk-name').value = m.name;
      $('stk-cat').value = m.materialCategory;
      $('stk-uom').value = m.uom;
      $('stk-price').value = fmtIDR(m.unitPrice);
    }

    function openStockForm(id) {
      if (id && !state.inventory.some(function(i) { return i.id === id; })) return;
      state.stockFormId = id || 'NEW';
      renderActiveModule();
    }

    function renderStockFormPage(c, formId) {
      var id = formId === 'NEW' ? '' : formId;
      var it = id
        ? state.inventory.find(function(i) { return i.id === id; })
        : { sku: '', name: '', materialCategory: 'RAW_MATERIAL', warehouseCategoryId: (state.racks[0] && (state.racks[0].warehouseCategoryId || 'WH-ALL')) || 'WH-ALL', uom: 'KG', batchNo: 'BTH-' + Math.floor(1000 + Math.random() * 8999), rackCode: (state.racks[0] && state.racks[0].code) || '', qtyPcs: 100, unitPrice: 0, bucket: 'AVAILABLE', receivedDate: todayIso(), expiryDate: '2027-12-31' };
      if (!it) {
        state.stockFormId = null;
        showToast('Stok Tidak Ditemukan', 'Data stok yang akan diedit sudah tidak tersedia.', 'error');
        renderActiveModule();
        return;
      }
      var activeSkuMaster = state.skuMaster.filter(function(s) { return !s.archivedAt; });
      var masterDrop = activeSkuMaster.length
        ? et('div', 'col-span-2 bg-blue-50/70 p-2.5 rounded-xl border border-blue-200',
            '<label class="font-semibold text-blue-900">Pilih dari Master Database SKU' + C_TAG + 'label>' +
            '<select onchange="pickMasterSkuForStock(this.value)" class="w-full px-3 py-1.5 rounded-xl border bg-white mt-1 font-mono-code"><option value="">-- Pilih Master SKU --' + C_TAG + 'option>' +
            activeSkuMaster.map(function(s) { return '<option value="' + esc(s.sku) + '">' + esc(s.sku + ' - ' + s.name) + C_TAG + 'option>'; }).join('') +
            C_TAG + 'select>')
        : '';
      var rackOpts = state.racks.filter(function(r) { return !r.archivedAt || r.code === it.rackCode; }).map(function(r) { return '<option value="' + esc(r.code) + '"' + (it.rackCode === r.code ? ' selected' : '') + '>' + esc(r.code) + C_TAG + 'option>'; }).join('');
      var rackField = id
        ? (state.racks.length ? '<select id="stk-rack" class="w-full px-3 py-2 rounded-xl border font-mono-code">' + rackOpts + C_TAG + 'select>' : '<input id="stk-rack" value="' + esc(it.rackCode) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />')
        : (state.racks.length
          ? renderRackAllocationEditor('stk-racks', getRackOptionsForWarehouse(it.warehouseCategoryId), {
              firstSelectId: 'stk-rack', initialRack: it.rackCode, initialQty: it.qtyPcs
            })
          : '<input id="stk-rack" value="' + esc(it.rackCode) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />');
      var html = '<form onsubmit="saveStockForm(event,\'' + id + '\')" class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">' +
        masterDrop +
        et('div', '', '<label class="font-semibold">Kode SKU' + C_TAG + 'label><input id="stk-sku" value="' + esc(it.sku) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />') +
        et('div', '', '<label class="font-semibold">Kategori' + C_TAG + 'label><select id="stk-cat" class="w-full px-3 py-2 rounded-xl border">' + state.materialCategories.filter(function(c) { return !c.archivedAt; }).map(function(c) { return '<option value="' + esc(c.code) + '"' + (it.materialCategory === c.code ? ' selected' : '') + '>' + esc(c.name) + C_TAG + 'option>'; }).join('') + C_TAG + 'select>') +
        et('div', 'col-span-2', '<label class="font-semibold">Nama SKU' + C_TAG + 'label><input id="stk-name" value="' + esc(it.name) + '" required class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', '', '<label class="font-semibold">Gudang' + C_TAG + 'label><select id="stk-wh" onchange="refreshStockRackOptions()" class="w-full px-3 py-2 rounded-xl border">' + whOpts(it.warehouseCategoryId, 'Gudang Umum (WH-ALL)') + C_TAG + 'select>') +
        et('div', '', '<label class="font-semibold">' + (id ? 'Lokasi Rak' : 'Pembagian Qty ke Rak') + C_TAG + 'label>' + rackField) +
        et('div', '', '<label class="font-semibold">Batch' + C_TAG + 'label><input id="stk-bth" value="' + esc(it.batchNo) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
        et('div', '', '<label class="font-semibold">UoM' + C_TAG + 'label><input id="stk-uom" value="' + esc(it.uom) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />') +
        et('div', '', '<label class="font-semibold">Qty' + C_TAG + 'label><input id="stk-qty" type="number" min="1" value="' + it.qtyPcs + '"' + (!id ? ' oninput="syncSingleRackAllocation(\'stk-racks\',this.value)"' : '') + ' required class="w-full px-3 py-2 rounded-xl border font-mono-code font-bold" />') +
        et('div', '', '<label class="font-semibold">Harga Satuan' + C_TAG + 'label><input id="stk-price" type="text" inputmode="numeric" value="' + fmtIDR(it.unitPrice) + '" onfocus="unformatMoneyInput(this)" onblur="formatMoneyInput(this)" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
        et('div', '', '<label class="font-semibold">Bucket' + C_TAG + 'label><select id="stk-bkt" class="w-full px-3 py-2 rounded-xl border font-mono-code">' + ['AVAILABLE', 'QUARANTINE', 'HOLD', 'DAMAGED'].map(function(b) { return '<option value="' + b + '"' + (it.bucket === b ? ' selected' : '') + '>' + b + C_TAG + 'option>'; }).join('') + C_TAG + 'select>') +
        et('div', '', '<label class="font-semibold">Expired Date' + C_TAG + 'label><input id="stk-exp" type="date" value="' + esc(it.expiryDate) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
        et('div', 'md:col-span-2 flex justify-end gap-2 pt-2', '<button type="button" onclick="state.stockFormId=null;renderActiveModule();" class="px-4 py-2 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button><button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>') +
        C_TAG + 'form>';
      c.innerHTML = et('div', 'max-w-4xl mx-auto space-y-4 text-xs',
        et('div', 'flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border p-5',
          et('div', '', et('div', 'text-[10px] font-mono-code font-bold text-blue-700', 'INVENTORI STOK') +
            et('h2', 'text-lg font-bold text-slate-900 mt-1', id ? 'Edit Stok ' + esc(it.sku) : 'Input Stok Baru')) +
          '<button type="button" onclick="state.stockFormId=null;renderActiveModule();" class="px-4 py-2 rounded-xl border bg-slate-50 font-semibold cursor-pointer">&larr; Kembali ke Daftar Stok' + C_TAG + 'button>'
        ) +
        et('div', 'bg-white rounded-2xl border p-5 md:p-6', html)
      );
    }

    function saveStockForm(e, id) {
      e.preventDefault();
      var wh = $('stk-wh').value === 'ALL' ? 'WH-ALL' : $('stk-wh').value;
      if (!$('stk-wh').value || ($('stk-wh').value !== 'ALL' && !state.warehouseCategories.some(function(warehouse) { return warehouse.id === $('stk-wh').value; }))) {
        showToast('Gudang Tidak Valid', 'Pilih gudang yang tersedia sebelum menyimpan stok.', 'error');
        return;
      }
      var qty = Number($('stk-qty').value);
      var manualRackCode = $('stk-rack').value.trim().toUpperCase();
      var allocationResult = id ? null : (state.racks.length
        ? collectRackAllocations('stk-racks', qty, wh)
        : { valid: Boolean(manualRackCode && isFinite(qty) && qty > 0), allocations: [{ rackCode: manualRackCode, qty: qty }], error: 'Masukkan kode rak dan qty yang valid.' });
      if (!id && !allocationResult.valid) {
        showToast('Pembagian Rak Tidak Valid', allocationResult.error, 'error');
        return;
      }
      var rackAllocations = id ? [] : allocationResult.allocations;
      var rk = id ? $('stk-rack').value.trim().toUpperCase() : (rackAllocations.length ? rackAllocations[0].rackCode : '');
      var unitPrice = readMoneyInput('stk-price');
      if (!isFinite(unitPrice)) { showToast('Harga Tidak Valid', 'Masukkan harga Rupiah yang valid dan tidak negatif.', 'error'); return; }
      var existingStock = id ? state.inventory.find(function(i) { return i.id === id; }) : null;
      if (existingStock && (
        String(existingStock.rackCode || '').trim().toUpperCase() !== rk ||
        existingStock.warehouseCategoryId !== wh
      )) {
        showToast('Perpindahan Lokasi Butuh Approval', 'Gunakan tab Transfer Antar Rak agar stok hanya berpindah setelah disetujui Kepala Gudang.', 'error');
        return;
      }
      if (!state.racks.some(function(r) { return r.code === rk; })) {
        state.racks.push({ code: rk, zone: 'DRY', warehouseCategoryId: wh, aisle: 'A01', rack: 'R01', level: 'L01', bin: 'B01', maxVolM3: 4.5, maxPallets: 2 });
      }
      var d = { sku: $('stk-sku').value.trim().toUpperCase(), materialCategory: $('stk-cat').value, name: $('stk-name').value.trim(), warehouseCategoryId: wh, rackCode: rk, batchNo: $('stk-bth').value.trim().toUpperCase(), uom: $('stk-uom').value.trim().toUpperCase(), qtyPcs: qty, unitPrice: unitPrice, bucket: $('stk-bkt').value, expiryDate: $('stk-exp').value };
      if (id) { var i = state.inventory.findIndex(function(x) { return x.id === id; }); if (i !== -1) state.inventory[i] = Object.assign({}, state.inventory[i], d); }
      else {
        rackAllocations.forEach(function(allocation) {
          state.inventory.unshift(Object.assign({ id: 'INV-' + Math.floor(1000 + Math.random() * 8999), pcsPerBox: 1, boxesPerPallet: 40, unitVolM3: 0.005, receivedDate: todayIso() }, d, {
            rackCode: allocation.rackCode, qtyPcs: allocation.qty
          }));
          state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'INBOUND', sku: d.sku, batchNo: d.batchNo, rackCode: allocation.rackCode, delta: +allocation.qty, refDoc: 'INB-' + todayIso(), actor: getUser().name });
        });
      }
      addLog('Stok', id ? 'UPDATE_STOCK' : 'CREATE_STOCK', d.sku + ' (' + d.qtyPcs + ' ' + d.uom + ')');
      state.stockFormId = null;
      saveState(false, true);
      renderApp();
    }

    function refreshStockRackOptions() {
      var selectedWarehouse = $('stk-wh') ? $('stk-wh').value : 'ALL';
      var warehouseId = selectedWarehouse === 'ALL' ? 'WH-ALL' : selectedWarehouse;
      refreshRackAllocationEditor('stk-racks', getRackOptionsForWarehouse(warehouseId));
    }

    function pickMasterSkuForOpeningStock(code) {
      var sku = state.skuMaster.find(function(item) { return item.sku === code; });
      if (!sku) return;
      $('opening-sku').value = sku.sku;
      $('opening-name').value = sku.name;
      $('opening-category').value = sku.materialCategory;
      $('opening-uom').value = sku.uom;
      $('opening-price').value = fmtIDR(sku.unitPrice);
    }

    function refreshOpeningStockRacks() {
      var rackSelect = $('opening-rack');
      if (!rackSelect) return;
      var previousRack = rackSelect.value;
      var warehouse = $('opening-wh') ? $('opening-wh').value : 'ALL';
      var racks = getRackOptionsForWarehouse(warehouse === 'ALL' ? '' : warehouse);
      refreshRackAllocationEditor('opening-racks', racks);
      if (racks.some(function(rack) { return rack.code === previousRack; })) rackSelect.value = previousRack;
      var rackOption = rackSelect.options[rackSelect.selectedIndex];
      var rackInput = rackSelect.parentNode.querySelector('.searchable-select-input');
      if (rackInput) rackInput.value = rackOption && rackOption.value ? rackOption.text : '';
    }

    function renderOpeningStock(c) {
      var requests = state.openingStockRequests || [];
      var canApp = canApproveWh();
      var masterOptions = state.skuMaster.filter(function(sku) { return !sku.archivedAt; }).map(function(sku) {
        return '<option value="' + esc(sku.sku) + '">' + esc(sku.sku + ' - ' + sku.name) + C_TAG + 'option>';
      }).join('');
      var requestIds = requests.map(function(request) { return request.id; });
      var legacyHistory = state.ledger.filter(function(entry) {
        return entry.type === 'OPENING_BALANCE' && requestIds.indexOf(entry.refDoc) === -1;
      }).map(function(entry) {
        return {
          id: entry.refDoc,
          date: entry.date,
          requestedBy: entry.actor,
          sku: entry.sku,
          batchNo: entry.batchNo,
          rackCode: entry.rackCode,
          warehouseCategoryId: entry.warehouseCategoryId,
          qtyPcs: entry.delta,
          uom: entry.uom,
          bucket: entry.bucket,
          status: 'APPROVED'
        };
      });
      var history = requests.concat(legacyHistory).sort(function(a, b) {
        return String(b.timestamp || b.date || '').localeCompare(String(a.timestamp || a.date || ''));
      }).slice(0, 40);
      var rows = history.length
        ? history.map(function(request) {
            var actions = request.status === 'PENDING_APPROVAL' && canApp
              ? '<button onclick="reviewOpeningStock(\'' + esc(request.id) + '\',\'APPROVED\')" class="px-2 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Approve' + C_TAG + 'button>' +
                '<button onclick="reviewOpeningStock(\'' + esc(request.id) + '\',\'REJECTED\')" class="px-2 py-1 rounded bg-rose-600 text-white font-semibold cursor-pointer">Reject' + C_TAG + 'button>'
              : '';
            return '<tr class="border-b last:border-b-0">' +
              et('td', 'py-2 font-mono-code font-bold', esc(request.id || '-') + et('div', 'font-sans font-normal text-slate-500', esc((request.date || '-') + ' | ' + (request.requestedBy || '-')))) +
              et('td', 'py-2', et('div', 'font-mono-code font-bold', esc(request.sku)) + et('div', 'text-slate-500', esc(resolveSkuName(request.sku, request.name || '')))) +
              et('td', 'py-2 font-mono-code', esc(request.batchNo || '-')) +
              et('td', 'py-2', et('div', 'font-mono-code font-bold', esc(formatRackAllocationsText(request.rackAllocations, request.rackCode))) + et('div', 'text-slate-500', esc(whName(request.warehouseCategoryId)))) +
              et('td', 'py-2 text-right font-mono-code font-bold', Number(request.qtyPcs || 0).toLocaleString('id-ID') + ' ' + esc(request.uom || '')) +
              et('td', 'py-2 font-mono-code', esc(request.bucket || 'AVAILABLE')) +
              et('td', 'py-2 font-mono-code font-bold ' + (request.status === 'APPROVED' ? 'text-emerald-700' : (request.status === 'REJECTED' ? 'text-rose-700' : 'text-amber-700')), esc(request.status || 'PENDING_APPROVAL')) +
              et('td', 'py-2 text-right whitespace-nowrap space-x-1', actions) +
            C_TAG + 'tr>';
          }).join('')
        : '<tr><td colspan="8" class="py-8 text-center text-slate-400">Belum ada pengajuan saldo awal.</td></tr>';

      c.innerHTML = et('div', 'space-y-5 text-xs',
        et('div', 'rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900',
          et('div', 'font-bold', 'Saldo awal wajib disetujui Kepala Gudang') +
          et('p', 'mt-1', 'Pengajuan tidak mengubah stok saat dikirim. Inventori dan jurnal OPENING_BALANCE baru dibuat setelah disetujui; kombinasi SKU, batch, rak, gudang, dan bucket tidak boleh diajukan dua kali.')
        ) +
        et('div', 'grid grid-cols-1 lg:grid-cols-12 gap-5',
          et('div', 'lg:col-span-5 bg-white rounded-2xl border p-5 space-y-3',
            et('h3', 'text-sm font-bold', 'Ajukan Hasil Hitung Stok Awal') +
            '<form onsubmit="submitOpeningStock(event)" class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
              (state.skuMaster.some(function(sku) { return !sku.archivedAt; })
                ? '<div class="md:col-span-2"><label class="font-semibold">Pilih dari Master SKU</label><select onchange="pickMasterSkuForOpeningStock(this.value)" class="w-full px-3 py-2 rounded-xl border bg-blue-50/50 font-mono-code"><option value="">-- Isi manual atau pilih SKU --</option>' + masterOptions + '</select></div>'
                : '') +
              et('div', '', '<label class="font-semibold">Kode SKU</label><input id="opening-sku" required class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />') +
              et('div', '', '<label class="font-semibold">Kategori</label><select id="opening-category" class="w-full px-3 py-2 rounded-xl border">' +
                state.materialCategories.filter(function(category) { return !category.archivedAt; }).map(function(category) {
                  return '<option value="' + esc(category.code) + '"' + (category.code === 'RAW_MATERIAL' ? ' selected' : '') + '>' + esc(category.name) + '</option>';
                }).join('') + C_TAG + 'select>') +
              et('div', 'md:col-span-2', '<label class="font-semibold">Nama Barang</label><input id="opening-name" required class="w-full px-3 py-2 rounded-xl border" />') +
              et('div', '', '<label class="font-semibold">Gudang</label><select id="opening-wh" onchange="refreshOpeningStockRacks()" class="w-full px-3 py-2 rounded-xl border">' + whOpts('ALL', 'Ikuti Gudang Rak') + C_TAG + 'select>') +
              et('div', 'md:col-span-2', '<label class="font-semibold">Pembagian Qty Hasil Hitung ke Rak</label>' + renderRackAllocationEditor('opening-racks', getRackOptionsForWarehouse(''), { firstSelectId: 'opening-rack' }) + et('div', 'text-[10px] text-slate-500 mt-1', 'Qty seluruh rak harus sama dengan qty hasil hitung.')) +
              et('div', '', '<label class="font-semibold">Batch / Lot</label><input id="opening-batch" required class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />') +
              et('div', '', '<label class="font-semibold">Satuan (UoM)</label><input id="opening-uom" required value="PCS" class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />') +
              et('div', '', '<label class="font-semibold">Qty Hasil Hitung</label><input id="opening-qty" type="number" min="0.001" step="any" oninput="syncSingleRackAllocation(\'opening-racks\',this.value)" required class="w-full px-3 py-2 rounded-xl border font-mono-code font-bold" />') +
              et('div', '', '<label class="font-semibold">Harga Satuan</label><input id="opening-price" type="text" inputmode="numeric" required value="Rp 0" onfocus="unformatMoneyInput(this)" onblur="formatMoneyInput(this)" class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
              et('div', '', '<label class="font-semibold">Bucket</label><select id="opening-bucket" class="w-full px-3 py-2 rounded-xl border font-mono-code"><option value="AVAILABLE">AVAILABLE</option><option value="QUARANTINE">QUARANTINE</option><option value="HOLD">HOLD</option><option value="DAMAGED">DAMAGED</option>' + C_TAG + 'select>') +
              et('div', '', '<label class="font-semibold">Tanggal Expired</label><input id="opening-expiry" type="date" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
              et('div', 'md:col-span-2 flex justify-end pt-1',
                '<button type="submit" class="px-5 py-2.5 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Kirim ke Kepala Gudang</button>'
              ) +
            C_TAG + 'form>'
          ) +
          et('div', 'lg:col-span-7 bg-white rounded-2xl border p-5 space-y-3',
            et('div', 'flex flex-wrap justify-between items-center gap-2',
              et('h3', 'text-sm font-bold', 'Pengajuan & Riwayat Saldo Awal') +
              et('span', 'text-[11px] text-slate-500', '40 data terbaru')
            ) +
            '<div class="overflow-x-auto"><table class="w-full text-left min-w-[850px]"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>ID &amp; Pengaju</th><th>SKU / Nama</th><th>Batch</th><th>Rak / Gudang</th><th class="text-right">Qty</th><th>Bucket</th><th>Status</th><th class="text-right">Aksi</th></tr></thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>'
          )
        )
      );
    }

    function hasOpeningStockSlot(record, ignoreRequestId) {
      function recordAllocations(item) {
        return Array.isArray(item.rackAllocations) && item.rackAllocations.length
          ? item.rackAllocations
          : [{ rackCode: item.rackCode, qty: item.qtyPcs }];
      }
      function matches(item, rackCode) {
        return item.sku === record.sku && item.batchNo === record.batchNo &&
          item.rackCode === rackCode && item.warehouseCategoryId === record.warehouseCategoryId &&
          item.bucket === record.bucket;
      }
      return recordAllocations(record).some(function(allocation) {
        return state.inventory.some(function(item) {
          return matches(item, allocation.rackCode) && Number(item.qtyPcs) > 0;
        }) || (state.openingStockRequests || []).some(function(request) {
          return request.id !== ignoreRequestId && request.status === 'PENDING_APPROVAL' &&
            request.sku === record.sku && request.batchNo === record.batchNo &&
            request.warehouseCategoryId === record.warehouseCategoryId && request.bucket === record.bucket &&
            recordAllocations(request).some(function(requestAllocation) {
              return requestAllocation.rackCode === allocation.rackCode;
            });
        });
      });
    }

    function submitOpeningStock(e) {
      e.preventDefault();
      var sku = $('opening-sku').value.trim().toUpperCase();
      var name = $('opening-name').value.trim();
      var batch = $('opening-batch').value.trim().toUpperCase();
      var selectedWarehouse = $('opening-wh').value;
      if (!selectedWarehouse || (selectedWarehouse !== 'ALL' && !state.warehouseCategories.some(function(warehouse) { return warehouse.id === selectedWarehouse; }))) {
        showToast('Gudang Tidak Valid', 'Pilih gudang yang tersedia sebelum mengajukan saldo awal.', 'error');
        return;
      }
      var qty = Number($('opening-qty').value);
      var price = readMoneyInput('opening-price');
      var allocationResult = collectRackAllocations('opening-racks', qty, selectedWarehouse === 'ALL' ? '' : selectedWarehouse);
      if (!allocationResult.valid || !sku || !name || !batch || !isFinite(qty) || qty <= 0 || !isFinite(price) || price < 0) {
        showToast('Data Saldo Awal Belum Valid', allocationResult.valid ? 'Lengkapi SKU, batch, qty hasil hitung, dan harga satuan.' : allocationResult.error, 'warning');
        return;
      }
      var rackAllocations = allocationResult.allocations;
      var rackWarehouseIds = rackAllocations.map(function(allocation) {
        var rack = state.racks.find(function(item) { return item.code === allocation.rackCode; });
        return selectedWarehouse === 'ALL' ? ((rack && rack.warehouseCategoryId) || 'WH-ALL') : selectedWarehouse;
      });
      var distinctRackWarehouseIds = rackWarehouseIds.filter(function(warehouseId, index) {
        return rackWarehouseIds.indexOf(warehouseId) === index;
      });
      if (distinctRackWarehouseIds.length !== 1) {
        showToast('Gudang Rak Berbeda', 'Satu pengajuan saldo awal hanya boleh membagi qty ke beberapa rak dalam satu gudang.', 'error');
        return;
      }
      var warehouse = distinctRackWarehouseIds[0];
      var rackCode = rackAllocations[0].rackCode;
      var bucket = $('opening-bucket').value;
      var request = {
        id: 'OPEN-' + todayIso().replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 8999),
        date: todayIso(),
        timestamp: nowTs(),
        requestedBy: getUser().name,
        requesterRole: getUser().role,
        sku: sku,
        name: name,
        materialCategory: $('opening-category').value,
        warehouseCategoryId: warehouse,
        uom: $('opening-uom').value.trim().toUpperCase(),
        batchNo: batch,
        rackCode: rackCode,
        rackAllocations: rackAllocations,
        qtyPcs: qty,
        unitPrice: price,
        bucket: bucket,
        receivedDate: todayIso(),
        expiryDate: $('opening-expiry').value,
        status: 'PENDING_APPROVAL',
        reviewedBy: '',
        reviewedAt: ''
      };
      if (!request.uom || !request.expiryDate) {
        showToast('Data Saldo Awal Belum Valid', 'Lengkapi satuan dan tanggal expired.', 'warning');
        return;
      }
      if (hasOpeningStockSlot(request)) {
        showToast('Saldo Awal Sudah Ada', 'Kombinasi SKU, batch, rak, gudang, dan bucket sudah tercatat atau sedang menunggu approval.', 'error');
        return;
      }
      if (!Array.isArray(state.openingStockRequests)) state.openingStockRequests = [];
      state.openingStockRequests.unshift(request);
      pushNotif(['SUPER_ADMIN', 'KEPALA_GUDANG'], 'Approval Stok Awal: ' + sku, getUser().name + ' mengajukan ' + qty + ' ' + request.uom + ' pada ' + formatRackAllocationsText(rackAllocations) + '.', 'opening-stock', 'amber');
      addLog('Hitung Stok Awal', 'SUBMIT_OPENING_BALANCE', request.id + ': ' + sku + ' ' + batch + ' ' + qty + ' ' + request.uom + ' di ' + formatRackAllocationsText(rackAllocations));
      saveState(false, true);
      showToast('Pengajuan Terkirim', 'Stok awal menunggu persetujuan Kepala Gudang dan belum masuk ke inventori.', 'success');
      renderApp();
    }

    function reviewOpeningStock(id, decision) {
      if (!canApproveWh()) {
        showToast('Akses Ditolak', 'Hanya Kepala Gudang atau Super Admin yang dapat menyetujui stok awal.', 'error');
        return;
      }
      if (decision !== 'APPROVED' && decision !== 'REJECTED') {
        showToast('Keputusan Tidak Valid', 'Pilih setujui atau tolak pengajuan stok awal.', 'error');
        return;
      }
      var request = (state.openingStockRequests || []).find(function(item) { return item.id === id; });
      if (!request || request.status !== 'PENDING_APPROVAL') {
        showToast('Pengajuan Tidak Tersedia', 'Pengajuan stok awal tidak ditemukan atau sudah ditinjau.', 'warning');
        return;
      }
      var rackAllocations = Array.isArray(request.rackAllocations) && request.rackAllocations.length
        ? request.rackAllocations
        : [{ rackCode: request.rackCode, qty: request.qtyPcs }];
      if (decision === 'APPROVED') {
        var allocationTotal = rackAllocations.reduce(function(total, allocation) { return total + Number(allocation.qty); }, 0);
        var requestWarehouseId = request.warehouseCategoryId || 'WH-ALL';
        var allocationsValid = rackAllocations.length > 0 && rackAllocations.every(function(allocation) {
          var rack = state.racks.find(function(item) { return item.code === allocation.rackCode; });
          var rackWarehouseId = rack && (rack.warehouseCategoryId || 'WH-ALL');
          return rack && isFinite(Number(allocation.qty)) && Number(allocation.qty) > 0 &&
            (rackWarehouseId === requestWarehouseId || (rackWarehouseId === 'WH-ALL' && requestWarehouseId !== 'WH-ALL'));
        });
        if (!allocationsValid || !isFinite(Number(request.qtyPcs)) ||
            Math.abs(allocationTotal - Number(request.qtyPcs)) > Math.max(0.0000001, Math.abs(Number(request.qtyPcs)) * 0.000000001)) {
          showToast('Pembagian Rak Tidak Valid', 'Rak pada pengajuan sudah berubah atau total pembagian qty tidak cocok. Periksa pengajuan sebelum menyetujui.', 'error');
          return;
        }
      }
      if (decision === 'APPROVED' && hasOpeningStockSlot(request, request.id)) {
        showToast('Approval Ditahan', 'Kombinasi SKU, batch, rak, gudang, dan bucket sudah memiliki stok atau pengajuan lain yang menunggu. Periksa datanya sebelum menyetujui.', 'error');
        return;
      }
      request.status = decision;
      request.reviewedBy = getUser().name;
      request.reviewedAt = nowTs();
      if (decision === 'APPROVED') {
        var item = {
          sku: request.sku,
          name: request.name,
          materialCategory: request.materialCategory,
          warehouseCategoryId: request.warehouseCategoryId || 'WH-ALL',
          uom: request.uom,
          batchNo: request.batchNo,
          pcsPerBox: 1,
          boxesPerPallet: 40,
          unitVolM3: 0.005,
          unitPrice: request.unitPrice,
          bucket: request.bucket,
          receivedDate: request.receivedDate,
          expiryDate: request.expiryDate
        };
        rackAllocations.forEach(function(allocation) {
          var allocatedItem = Object.assign({}, item, {
            id: 'INV-' + Math.floor(1000 + Math.random() * 8999),
            rackCode: allocation.rackCode,
            qtyPcs: Number(allocation.qty)
          });
          state.inventory.unshift(allocatedItem);
          state.ledger.unshift({
            id: 'LDG-' + Math.floor(1000 + Math.random() * 8999),
            date: todayIso(),
            timestamp: nowTs(),
            type: 'OPENING_BALANCE',
            sku: request.sku,
            batchNo: request.batchNo,
            rackCode: allocation.rackCode,
            warehouseCategoryId: request.warehouseCategoryId || 'WH-ALL',
            delta: Number(allocation.qty),
            uom: item.uom,
            bucket: request.bucket,
            refDoc: request.id,
            actor: getUser().name
          });
        });
      }
      addLog('Hitung Stok Awal', decision === 'APPROVED' ? 'APPROVE_OPENING_BALANCE' : 'REJECT_OPENING_BALANCE', request.id + ' (' + request.sku + ' - ' + request.qtyPcs + ' ' + request.uom + ')');
      pushNotif([request.requesterRole || 'ADMIN_LOGISTIK'], 'Pengajuan Stok Awal ' + (decision === 'APPROVED' ? 'Disetujui' : 'Ditolak'), request.id + ' ditinjau oleh ' + getUser().name + '.', 'opening-stock', decision === 'APPROVED' ? 'green' : 'rose');
      saveState(false, true);
      showToast(decision === 'APPROVED' ? 'Stok Awal Disetujui' : 'Pengajuan Ditolak', decision === 'APPROVED' ? 'Saldo masuk ke inventori dan stock ledger.' : 'Pengajuan tidak mengubah inventori maupun stock ledger.', decision === 'APPROVED' ? 'success' : 'warning');
      renderApp();
    }

    function delStock(id) { state.inventory = state.inventory.filter(function(i) { return i.id !== id; }); addLog('Stok', 'DELETE_STOCK', 'Hapus ' + id); saveState(false, true); renderApp(); }

    /* MOD-17: LOKASI & ISI RAK AKTIF */
    function renderLocations(c) {
      var wh = state.locationWhFilter || 'ALL';
      var q = (state.locationSearch || '').toLowerCase();
      var occupiedRacks = state.racks.map(function(r) {
        var items = state.inventory.filter(function(i) { return i.rackCode === r.code && Number(i.qtyPcs) > 0; });
        var totalQty = items.reduce(function(s, i) { return s + Number(i.qtyPcs || 0); }, 0);
        return { rack: r, items: items, totalQty: totalQty };
      }).filter(function(x) {
        var itemTxt = x.items.map(function(i) { return i.sku + ' ' + i.name + ' ' + i.batchNo; }).join(' ');
        return x.totalQty > 0 &&
          (wh === 'ALL' || x.rack.warehouseCategoryId === wh) &&
          (!q || (x.rack.code + ' ' + whName(x.rack.warehouseCategoryId) + ' ' + itemTxt).toLowerCase().indexOf(q) !== -1);
      });

      var pg = paginateList(occupiedRacks, 'locations');
      var rows = pg.items.length === 0
        ? '<tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada rak yang terisi barang saat ini.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pg.items.map(function(x) {
            var r = x.rack;
            var namaRak = 'Zona ' + r.zone + ' / Lorong ' + r.aisle + ' / Rak ' + r.rack + ' / Level ' + r.level + ' / Bin ' + r.bin;
            var isiHtml = x.items.map(function(it) {
              return et('div', 'flex justify-between items-center py-1 border-b last:border-b-0',
                et('span', '', '<strong class="font-mono-code text-blue-800">' + esc(it.sku) + C_TAG + 'strong> - ' + esc(it.name) + ' <span class="font-mono-code text-[10px] text-slate-500">(Batch: ' + esc(it.batchNo) + ')' + C_TAG + 'span>') +
                et('span', 'font-mono-code font-bold text-emerald-700', Number(it.qtyPcs).toLocaleString('id-ID') + ' ' + esc(it.uom))
              );
            }).join('');
            return '<tr>' +
              et('td', 'py-3 font-mono-code font-bold text-slate-900 align-top', esc(r.code) + et('div', 'font-sans font-normal text-[11px] text-slate-500 mt-0.5', esc(namaRak))) +
              et('td', 'py-3 align-top', esc(whName(r.warehouseCategoryId))) +
              et('td', 'py-3 align-top', isiHtml) +
              et('td', 'py-3 font-mono-code font-extrabold text-sm text-right align-top', x.totalQty.toLocaleString('id-ID') + ' Unit') +
              et('td', 'py-3 text-right align-top', '<button onclick="printSingleRack(\'' + esc(r.code) + '\')" class="px-2.5 py-1 rounded bg-slate-900 text-white text-[11px] cursor-pointer">Label Rak' + C_TAG + 'button>') +
              C_TAG + 'tr>';
          }).join('');

      c.innerHTML = et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
        et('div', 'flex flex-wrap justify-between items-center gap-2',
          et('div', 'flex flex-wrap items-center gap-2',
            et('h3', 'text-sm font-bold', 'Rak Terisi Stok (' + occupiedRacks.length + ' Rak Aktif)') +
            '<input value="' + esc(state.locationSearch || '') + '" oninput="state.locationSearch=this.value;pageMap.locations=1;renderActiveModule();" placeholder="Cari Kode Rak / SKU / Nama Barang..." class="px-3 py-1.5 rounded-xl border w-52" />' +
            '<select onchange="state.locationWhFilter=this.value;pageMap.locations=1;renderActiveModule();" class="px-3 py-1.5 rounded-xl border font-semibold bg-white">' + whOpts(wh) + C_TAG + 'select>'
          ) +
          '<button onclick="exportExcel(occupiedRacks.map(function(x){return {Kode_Rak:x.rack.code,Gudang:whName(x.rack.warehouseCategoryId),Isi_SKU:x.items.map(function(i){return i.sku+\' (\'+i.qtyPcs+\' \'+i.uom+\')\';}).join(\'; \'),Total_Qty:x.totalQty};}),\'LokasiRak\',\'Lokasi_Rak_Terisi_\'+todayIso()+\'.xlsx\')" class="px-3 py-2 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Export Excel' + C_TAG + 'button>'
        ) +
        et('div', 'overflow-x-auto',
          '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Kode &amp; Nama Rak' + C_TAG + 'th><th>Gudang' + C_TAG + 'th><th>Isi Barang &amp; Qty per SKU' + C_TAG + 'th><th class="text-right">Total di Rak' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>'
        ) + renderCompactPagination('locations', pg)
      );
    }

    var palletLabelBatches = [];
    var palletLabelSaving = false;
    var palletLabelTab = 'form';
    var palletLabelLoadSequence = 0;
    var palletLabelHistoryRequest = null;
    var palletLabelHistoryRendered = false;
    var palletLabelDeferredBatches = null;
    var PALLET_LABEL_PENDING_KEY = SESSION_KEY + '_pending_pallet_labels';

    function renderPalletLabel(c) {
      var skuOptions = (state.skuMaster || []).filter(function(item) { return !item.archivedAt; }).map(function(item) {
        return '<option value="' + esc(item.sku) + '">' + esc(item.name) + '</option>';
      }).join('');
      var supplierOptions = (state.suppliers || []).filter(function(item) { return !item.archivedAt; }).map(function(item) {
        return '<option value="' + esc(item.name) + '"></option>';
      }).join('');
      var warehouseOptions = '<option value="">-- Pilih Gudang --</option><option value="WH-ALL">Gudang Umum (WH-ALL)</option>' +
        (state.warehouseCategories || []).filter(function(item) { return !item.archivedAt; }).map(function(item) {
          return '<option value="' + esc(item.id) + '">' + esc(item.code + ' - ' + item.name) + '</option>';
        }).join('');
      var logoNotice = getComp().logoDataUrl ? '' : '<p class="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-800">Logo perusahaan belum tersedia. Unggah logo PT Solusi Pangan Kita di Pengaturan agar tercetak pada label.</p>';
      palletLabelHistoryRendered = false;
      palletLabelDeferredBatches = null;
      c.innerHTML = et('section', 'rounded-2xl border bg-white p-5 space-y-4 text-xs',
        et('div', '', et('h2', 'text-sm font-bold', 'Label Pallet RM / FG A4') +
          et('p', 'mt-1 text-slate-500', 'Nomor pallet dapat sama untuk SKU berbeda. Kombinasi nomor dan SKU yang sama tidak dapat disimpan dua kali. Label lama tidak otomatis masuk riwayat; periksa agar tidak terpakai kembali.') +
          et('p', 'mt-1 text-amber-700 font-semibold', 'Simpan dan cetak label belum mencatat pallet atau mengubah stok sistem. Tabel stok dan QC pada label diisi manual.')) +
        '<div role="tablist" aria-label="Label pallet" class="flex flex-wrap gap-2">' +
          '<button id="pl-tab-button-form" type="button" role="tab" onclick="switchPalletLabelTab(\'form\')">Buat Label</button>' +
          '<button id="pl-tab-button-history" type="button" role="tab" onclick="switchPalletLabelTab(\'history\')">Riwayat Label</button></div>' +
        '<div id="pl-tab-form" role="tabpanel" class="space-y-4">' + logoNotice +
        '<form id="pl-form" onsubmit="event.preventDefault(); savePalletLabelForm(false)" class="space-y-3">' +
          '<div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start"><div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
          '<label class="font-semibold">Kategori<select id="pl-category" onchange="changePalletLabelCategory()" class="mt-1 w-full rounded-xl border bg-white px-3 py-2 font-normal"><option value="RM" selected>RM - Raw Material</option><option value="PACKAGING_MATERIAL">Packaging Material</option><option value="FG">FG - Finished Goods</option></select></label>' +
          '<label class="font-semibold">Kode SKU<input id="pl-sku" list="pl-sku-options" maxlength="60" required oninput="fillPalletSku()" class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /><datalist id="pl-sku-options">' + skuOptions + '</datalist></label>' +
          '<label class="font-semibold">Nama SKU<input id="pl-name" maxlength="100" required class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '<label class="font-semibold">Qty per pallet<input id="pl-qty" type="number" min="0.001" step="any" required class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '<label class="font-semibold">Satuan<input id="pl-uom" maxlength="20" required value="PCS" class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '<label class="font-semibold">GR / Kode Incoming<input id="pl-gr" maxlength="60" placeholder="Opsional" class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '<label class="font-semibold">Supplier (opsional)<input id="pl-supplier" list="pl-supplier-options" maxlength="120" placeholder="Pilih atau ketik nama supplier" class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /><datalist id="pl-supplier-options">' + supplierOptions + '</datalist></label>' +
          '<label class="font-semibold">Kode Rak (opsional)<input id="pl-rack" maxlength="60" placeholder="Contoh: WH-A-01-R02" class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '<label class="font-semibold">Nomor pallet awal<input id="pl-number" maxlength="40" required placeholder="Contoh PAL-001" class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '<label class="font-semibold">Jumlah lembar<input id="pl-count" type="number" min="1" max="200" step="1" value="1" required class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '<label class="font-semibold">Tanggal kedatangan<input id="pl-arrival" type="date" value="' + todayIso() + '" required class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '<label class="font-semibold">Tanggal EXP<input id="pl-exp" type="date" required class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '<label class="font-semibold">Status<select id="pl-status" class="mt-1 w-full rounded-xl border bg-white px-3 py-2 font-normal"><option>AVAILABLE</option><option>QUARANTINE</option><option>HOLD</option><option>DAMAGED</option></select></label>' +
          '<label class="font-semibold">Gudang<select id="pl-warehouse" required class="mt-1 w-full rounded-xl border bg-white px-3 py-2 font-normal">' + warehouseOptions + '</select></label>' +
          '<label class="font-semibold">Checker<input id="pl-checker" maxlength="80" required value="' + esc(getUser().name) + '" class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '<label class="font-semibold">Tanggal pengecekan terakhir (opsional)<input id="pl-last-check" type="date" class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '<label class="font-semibold sm:col-span-2">Keterangan<input id="pl-notes" maxlength="150" class="mt-1 w-full rounded-xl border px-3 py-2 font-normal" /></label>' +
          '</div><aside class="lg:sticky lg:top-4 rounded-xl border bg-slate-50 p-3"><h3 class="font-bold text-sm mb-2">Preview Label</h3>' +
          '<div id="pl-preview" class="mx-auto max-w-[420px] min-h-[420px] bg-white border border-slate-300 rounded-lg p-4 shadow-sm"></div>' +
          '<p class="mt-2 text-[10px] text-slate-500">Pratinjau berubah otomatis saat data diisi.</p></aside></div>' +
          '<div class="flex flex-wrap gap-2"><button type="button" onclick="savePalletLabelForm(false)" class="rounded-xl border px-5 py-2.5 font-semibold cursor-pointer">Simpan</button>' +
          '<button type="button" onclick="printPalletLabels()" class="rounded-xl bg-blue-700 px-5 py-2.5 font-semibold text-white cursor-pointer">Cetak</button></div>' +
          '<div id="pallet-label-save-status" role="status" aria-live="polite" class="text-slate-600"></div>' +
        '</form></div>' +
        '<div id="pl-tab-history" role="tabpanel"><div class="flex justify-between gap-2"><h3 class="font-bold text-sm">Riwayat Label</h3>' +
        '<button type="button" onclick="loadPalletLabelBatches()" class="rounded-lg border px-3 py-1.5 font-semibold cursor-pointer">Muat ulang</button></div>' +
        '<p id="pallet-label-history-status" role="status" aria-live="polite" class="mt-2 text-slate-500">Memuat riwayat...</p>' +
        '<div id="pallet-label-history" onfocusout="setTimeout(applyDeferredPalletLabels, 0)" class="mt-3 space-y-3"></div></div>'
      );
      switchPalletLabelTab(palletLabelTab);
      if (typeof c.querySelectorAll === 'function') {
        Array.from(c.querySelectorAll('#pl-form input, #pl-form select')).forEach(function(input) {
          input.addEventListener('input', updatePalletLabelPreview);
          input.addEventListener('change', updatePalletLabelPreview);
        });
      }
      changePalletLabelCategory();
      updatePalletLabelPreview();
      loadPalletLabelBatches();
    }

    function switchPalletLabelTab(tab) {
      palletLabelTab = tab === 'history' ? 'history' : 'form';
      ['form', 'history'].forEach(function(name) {
        var active = palletLabelTab === name;
        var panel = $('pl-tab-' + name), button = $('pl-tab-button-' + name);
        if (panel) panel.classList.toggle('hidden', !active);
        if (button) {
          button.setAttribute('aria-selected', active ? 'true' : 'false');
          button.className = 'rounded-xl px-4 py-2 font-semibold cursor-pointer ' +
            (active ? 'bg-blue-700 text-white' : 'border bg-white text-slate-700');
        }
      });
      if (palletLabelTab === 'history') loadPalletLabelBatches();
    }

    function palletSkuCategory(item) {
      var category = String(item.materialCategory || item.category || '').toUpperCase();
      var sku = String(item.sku || '').toUpperCase();
      if (category === 'PACKAGING_MATERIAL' || category === 'PACKAGING' || category === 'PM' || sku.indexOf('PM-') === 0) {
        return 'PACKAGING_MATERIAL';
      }
      if (category === 'FG' || category === 'FINISHED_GOODS' || category === 'FINISHED_PRODUCT' || sku.indexOf('FG-') === 0) {
        return 'FG';
      }
      return 'RM';
    }

    function changePalletLabelCategory() {
      var category = $('pl-category'), list = $('pl-sku-options');
      if (!category || !list) return;
      list.innerHTML = (state.skuMaster || []).filter(function(item) {
        return !item.archivedAt && palletSkuCategory(item) === category.value;
      }).map(function(item) {
        return '<option value="' + esc(item.sku) + '">' + esc(item.name) + '</option>';
      }).join('');
      var selectedSku = (state.skuMaster || []).find(function(item) {
        return !item.archivedAt && item.sku === $('pl-sku').value.trim();
      });
      if (selectedSku && palletSkuCategory(selectedSku) !== category.value) {
        $('pl-sku').value = '';
        $('pl-name').value = '';
      }
      updatePalletLabelPreview();
    }

    function updatePalletLabelPreview() {
      var preview = $('pl-preview');
      if (!preview) return;
      var value = function(id, fallback) {
        var node = $(id);
        return node && node.value ? node.value.trim() : (fallback || '');
      };
      var field = function(label, text) {
        return '<div style="border:1px solid #334155;padding:6px;min-height:38px;overflow-wrap:anywhere"><small style="font-weight:bold">' +
          esc(label) + '</small><div style="font-weight:600">' + esc(text || '-') + '</div></div>';
      };
      var category = value('pl-category', 'RM');
      var categoryName = category === 'FG' ? 'BARANG JADI' : (category === 'PACKAGING_MATERIAL' ? 'PACKAGING MATERIAL' : 'BAHAN BAKU');
      var name = value('pl-name', 'Nama SKU');
      preview.innerHTML = '<div style="height:100%;min-height:390px;display:flex;flex-direction:column;gap:8px;color:#0f172a;font-family:Arial,sans-serif">' +
        '<header style="border-bottom:2px solid #0f172a;padding-bottom:8px;font-weight:bold;text-align:center"><div>PT SOLUSI PANGAN KITA</div><h2 style="margin:5px 0 0;font-size:16px">LABEL PALLET ' + categoryName + '</h2></header>' +
        '<div style="border:1px solid #334155;padding:10px;text-align:center"><small style="font-weight:bold">NAMA SKU</small><div style="font-size:18px;font-weight:bold;overflow-wrap:anywhere">' + esc(name) + '</div></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
          field('KODE SKU', value('pl-sku')) + field('QTY', value('pl-qty') ? value('pl-qty') + ' ' + value('pl-uom', 'PCS') : '-') +
          field('GR / KODE INCOMING', value('pl-gr')) + field('SUPPLIER', value('pl-supplier')) +
          field('KODE RAK', value('pl-rack')) +
          field('TANGGAL KEDATANGAN', value('pl-arrival')) + field('EXP', value('pl-exp')) +
          field('STATUS', value('pl-status', 'AVAILABLE')) + field('GUDANG', value('pl-warehouse')) +
          field('CHECKER', value('pl-checker')) + field('KETERANGAN', value('pl-notes')) +
        '</div><div style="margin-top:auto;display:flex;justify-content:space-between;align-items:end;border-top:1px solid #cbd5e1;padding-top:8px"><strong>NO. PALLET<br>' +
          esc(value('pl-number', 'PAL-001')) + '</strong><span style="font-size:10px;color:#64748b">QR ditambahkan saat cetak</span></div></div>';
    }

    function loadPalletLabelBatches(force, quiet) {
      var userId = state.currentUserId;
      if (!state.isAuthenticated || !userId) return Promise.resolve();
      if (palletLabelHistoryRequest && palletLabelHistoryRequest.userId === userId) {
        if (force) return palletLabelHistoryRequest.promise.then(function() { return loadPalletLabelBatches(); });
        return palletLabelHistoryRequest.promise;
      }
      var sequence = ++palletLabelLoadSequence;
      var request = callBackendApiWithBusyRetry('getPalletLabelBatches', {}, 5, function() {
        if (sequence !== palletLabelLoadSequence) return;
        var target = $('pallet-label-history-status');
        if (target) target.textContent = 'Database sedang sibuk, mencoba memuat riwayat kembali...';
      }, 'Sesi telah berakhir.').then(function(result) {
        if (!state.isAuthenticated || state.currentUserId !== userId || sequence !== palletLabelLoadSequence) return;
        if (!result || !result.ok || !Array.isArray(result.batches)) throw new Error(result && result.error || 'Respons riwayat tidak valid.');
        var status = $('pallet-label-history-status');
        if (status) status.textContent = 'Riwayat diperbarui otomatis.';
        if (!palletLabelHistoryRendered || JSON.stringify(palletLabelBatches) !== JSON.stringify(result.batches)) {
          palletLabelDeferredBatches = result.batches;
          applyDeferredPalletLabels();
        } else {
          palletLabelDeferredBatches = null;
        }
      }).catch(function(error) {
        if (!state.isAuthenticated || state.currentUserId !== userId || sequence !== palletLabelLoadSequence) return;
        var target = $('pallet-label-history-status');
        if (target) target.textContent = 'Riwayat gagal dimuat: ' + (error.message || 'Periksa koneksi.');
        if (!quiet) showToast('Riwayat Label Gagal', error.message || 'Periksa koneksi.', 'error');
      }).finally(function() {
        if (palletLabelHistoryRequest && palletLabelHistoryRequest.sequence === sequence) palletLabelHistoryRequest = null;
      });
      palletLabelHistoryRequest = { userId: userId, sequence: sequence, promise: request };
      return request;
    }

    function applyDeferredPalletLabels() {
      if (!palletLabelDeferredBatches) return;
      var target = $('pallet-label-history');
      if (!target) return;
      var active = document.activeElement;
      if (active && typeof target.contains === 'function' && target.contains(active) &&
          ['INPUT', 'SELECT', 'TEXTAREA'].indexOf(active.tagName) !== -1) {
        var status = $('pallet-label-history-status');
        if (status) status.textContent = 'Ada riwayat baru; tampilan diperbarui setelah selesai mengisi.';
        return;
      }
      var values = Object.create(null);
      palletLabelBatches.forEach(function(batch, index) {
        var select = $('pl-history-select-' + index), copies = $('pl-history-copies-' + index), add = $('pl-history-add-' + index);
        if (select && copies) values[batch.id] = { select: select.value, copies: copies.value, add: add ? add.value : '1' };
      });
      palletLabelBatches = palletLabelDeferredBatches;
      palletLabelDeferredBatches = null;
      renderPalletLabelHistory(values);
      palletLabelHistoryRendered = true;
      var status = $('pallet-label-history-status');
      if (status) status.textContent = 'Riwayat diperbarui otomatis.';
    }

    function renderPalletLabelHistory(values) {
      var target = $('pallet-label-history');
      if (!target) return;
      target.innerHTML = palletLabelBatches.slice().reverse().map(function(batch) {
        var index = palletLabelBatches.indexOf(batch);
        var numbers = palletNumbers(batch.start, batch.count);
        if (!numbers) return '<div class="text-rose-700">Data nomor label tidak valid.</div>';
        var saved = values && values[batch.id];
        var selection = saved ? saved.select : 'ALL';
        if (selection !== 'ALL' && !(/^\d+$/.test(selection) && numbers[Number(selection)])) selection = '';
        var options = (selection === '' ? '<option value="" disabled selected>Pilih nomor</option>' : '') +
          '<option value="ALL"' + (selection === 'ALL' ? ' selected' : '') + '>Semua ' + numbers.length + ' nomor</option>' +
          numbers.map(function(number, i) { return '<option value="' + i + '"' + (selection === String(i) ? ' selected' : '') + '>' + esc(number) + '</option>'; }).join('');
        return '<div class="rounded-xl border p-3 space-y-2"><div class="font-bold">' + esc(batch.data.name) +
          ' (' + esc(batch.data.sku) + ')</div><div>' + esc(numbers[0]) + ' – ' + esc(numbers[numbers.length - 1]) +
          ' · ' + esc(batch.createdAt) + (batch.archivedAt ? ' · Diarsipkan ' + esc(batch.archivedAt) : '') + '</div>' +
          '<div class="text-slate-600">' + esc(batch.data.category === 'FG' ? 'FG' :
            (batch.data.category === 'PACKAGING_MATERIAL' ? 'PACKAGING MATERIAL' : 'RM')) +
          ' · GR/Incoming: ' + esc(batch.data.grCode || '-') + ' · Supplier: ' + esc(batch.data.supplierName || '') +
          ' · Kode Rak: ' + esc(batch.data.rackCode || '-') + '</div>' +
          '<div class="flex flex-wrap gap-2 items-end">' +
          '<label>Nomor untuk cetak ulang<select id="pl-history-select-' + index + '" class="block border rounded-lg p-2">' + options + '</select></label>' +
          '<label>Salinan per nomor<input id="pl-history-copies-' + index + '" type="number" min="1" max="200" value="' + esc(saved ? saved.copies : '1') + '" class="block border rounded-lg p-2 w-24" /></label>' +
          '<button type="button" onclick="reprintPalletLabelBatch(' + index + ')" class="rounded-lg bg-blue-700 text-white px-3 py-2 cursor-pointer">Cetak Ulang</button>' +
          (batch.archivedAt ? '' :
          '<label>Jumlah pallet baru<input id="pl-history-add-' + index + '" type="number" min="1" max="200" value="' + esc(saved ? saved.add : '1') + '" class="block border rounded-lg p-2 w-24" /></label>' +
          '<button type="button" onclick="extendPalletLabelBatch(' + index + ')" class="rounded-lg border px-3 py-2 cursor-pointer">Tambah &amp; Cetak</button>') +
          (isSA() ? '<button type="button" onclick="deletePalletLabelBatch(' + index + ')" class="rounded-lg border border-rose-300 text-rose-700 px-3 py-2 cursor-pointer">Hapus</button>' : '') +
          '</div></div>';
      }).join('') || '<p class="text-slate-500">Belum ada label tersimpan.</p>';
    }

    function savePalletLabelRequest(payload, onSaved) {
      if (palletLabelSaving) {
        showToast('Sedang Menyimpan', 'Tunggu sampai penyimpanan label selesai.', 'warning');
        return Promise.resolve();
      }
      var userId = state.currentUserId;
      if (!state.isAuthenticated || !userId) {
        showToast('Sesi Berakhir', 'Login kembali sebelum menyimpan label.', 'error');
        return Promise.resolve();
      }
      var key = JSON.stringify(payload), pending;
      try {
        pending = JSON.parse(sessionStorage.getItem(PALLET_LABEL_PENDING_KEY) || '{}');
        if (!pending || Array.isArray(pending) || typeof pending !== 'object') throw new Error('Antrean label tidak valid.');
        if (!pending[key]) {
          pending[key] = 'PLB-' + Date.now() + '-' + Math.random().toString(36).slice(2, 12);
          sessionStorage.setItem(PALLET_LABEL_PENDING_KEY, JSON.stringify(pending));
        }
      } catch (error) {
        showToast('Label Belum Disimpan', 'Penyimpanan browser tidak tersedia; coba kembali setelah memperbaiki penyimpanan.', 'error');
        return Promise.resolve();
      }
      palletLabelSaving = true;
      var status = $('pallet-label-save-status');
      if (status) status.textContent = 'Menyimpan label...';
      return callBackendApiWithBusyRetry('savePalletLabelBatch', Object.assign({ id: pending[key] }, payload), 5, function(attempt, maxRetries) {
        if (!state.isAuthenticated || state.currentUserId !== userId) return;
        var currentStatus = $('pallet-label-save-status');
        if (currentStatus) currentStatus.textContent = 'Database sedang sibuk, mencoba lagi (' + attempt + '/' + maxRetries + ')...';
      }, 'Sesi telah berakhir.').then(function(result) {
        if (!result || !result.ok || !result.batch) throw new Error(result && result.error || 'Backend tidak mengonfirmasi penyimpanan.');
        try {
          var current = JSON.parse(sessionStorage.getItem(PALLET_LABEL_PENDING_KEY) || '{}');
          delete current[key];
          sessionStorage.setItem(PALLET_LABEL_PENDING_KEY, JSON.stringify(current));
        } catch (error) {
          console.error('Gagal membersihkan antrean label:', error);
          showToast('Antrean Label', 'Label tersimpan, tetapi antrean lokal tidak dapat dibersihkan.', 'warning');
        }
        if (!state.isAuthenticated || state.currentUserId !== userId) return;
        var currentStatus = $('pallet-label-save-status');
        if (currentStatus) currentStatus.textContent = 'Label tersimpan.';
        showToast('Label Tersimpan', 'Label tersimpan untuk cetak ulang; stok tidak berubah.', 'success');
        onSaved(result.batch);
        return loadPalletLabelBatches(true);
      }).catch(function(error) {
        if (!state.isAuthenticated || state.currentUserId !== userId) return;
        var currentStatus = $('pallet-label-save-status');
        if (currentStatus) currentStatus.textContent = 'Penyimpanan belum dipastikan. Periksa riwayat atau ulangi dengan data yang sama.';
        showToast('Penyimpanan Belum Dipastikan', (error.message || 'Periksa koneksi.') + ' Muat ulang riwayat atau ulangi dengan data yang sama.', 'error');
      }).then(function() { palletLabelSaving = false; });
    }

    function reprintPalletLabelBatch(index) {
      var batch = palletLabelBatches[index];
      if (!batch) return;
      var numbers = palletNumbers(batch.start, batch.count);
      var selection = $('pl-history-select-' + index).value;
      var copies = Number($('pl-history-copies-' + index).value);
      if (!numbers || !Number.isInteger(copies) || copies < 1 || copies > 200 ||
          (selection !== 'ALL' && (!/^\d+$/.test(selection) || !numbers[Number(selection)]))) {
        showToast('Cetak Ulang Tidak Valid', 'Pilih nomor dan jumlah salinan 1–200.', 'error'); return;
      }
      var selected = selection === 'ALL' ? numbers : [numbers[Number(selection)]];
      if (selected.length * copies > 200) {
        showToast('Terlalu Banyak Label', 'Maksimal 200 lembar per cetak.', 'error'); return;
      }
      var pages = [];
      selected.forEach(function(number) { for (var i = 0; i < copies; i++) pages.push(number); });
      printSavedPalletLabels(batch.data, pages);
    }

    function deletePalletLabelBatch(index) {
      var batch = palletLabelBatches[index];
      if (!batch || !isSA()) return;
      if (!confirm('Hapus riwayat label ' + batch.start + ' (' + batch.data.sku + ') secara permanen? Stok sistem tidak berubah.')) return;
      return callBackendApiWithBusyRetry('deletePalletLabelBatch', { id: batch.id }, 5, null, 'Sesi telah berakhir.')
        .then(function(result) {
          if (!result || !result.ok) throw new Error(result && result.error || 'Penghapusan belum dikonfirmasi.');
          showToast('Riwayat Dihapus', 'Riwayat label dihapus; stok tidak berubah.', 'success');
          return loadPalletLabelBatches(true);
        }).catch(function(error) {
          showToast('Hapus Gagal', error.message || 'Periksa koneksi.', 'error');
        });
    }

    function extendPalletLabelBatch(index) {
      var batch = palletLabelBatches[index], input = $('pl-history-add-' + index), count = input ? Number(input.value) : NaN;
      if (!batch || batch.archivedAt || !Number.isInteger(count) || count < 1 || count > 200) {
        showToast('Jumlah Tidak Valid', 'Masukkan jumlah nomor baru 1–200.', 'error'); return;
      }
      return savePalletLabelRequest({ seriesId: batch.seriesId, count: count }, function(saved) {
        printSavedPalletLabels(saved.data, palletNumbers(saved.start, saved.count));
      });
    }

    function fillPalletSku() {
      var sku = $('pl-sku').value.trim();
      var item = (state.skuMaster || []).find(function(entry) { return !entry.archivedAt && entry.sku === sku; });
      if (item) {
        $('pl-name').value = item.name || '';
        if (item.uom) $('pl-uom').value = item.uom;
      }
      updatePalletLabelPreview();
    }

    function palletNumbers(start, count) {
      var match = /^(.*?)(\d+)$/.exec(String(start).trim());
      if (!match || String(start).trim().length > 40 || !Number.isSafeInteger(Number(match[2])) || !Number.isInteger(count) || count < 1 || count > 200 ||
          !Number.isSafeInteger(Number(match[2]) + count - 1)) return null;
      var first = Number(match[2]);
      var numbers = Array.from({ length: count }, function(_, index) {
        return match[1] + String(first + index).padStart(match[2].length, '0');
      });
      return numbers.some(function(number) { return number.length > 40; }) ? null : numbers;
    }

    function collectPalletLabelForm() {
      var value = function(id) { return $(id).value.trim(); };
      var category = value('pl-category') || 'RM';
      var sku = value('pl-sku'), name = value('pl-name'), qty = Number(value('pl-qty'));
      var uom = value('pl-uom'), status = value('pl-status'), warehouseId = value('pl-warehouse');
      var checker = value('pl-checker'), expiry = value('pl-exp'), lastCheck = value('pl-last-check');
      var arrival = value('pl-arrival'), notes = value('pl-notes'), grCode = value('pl-gr'), supplierName = value('pl-supplier'), rackCode = value('pl-rack');
      var warehouse = warehouseId === 'WH-ALL' || state.warehouseCategories.some(function(item) { return item.id === warehouseId && !item.archivedAt; });
      var location = warehouse ? whName(warehouseId) : '';
      var numbers = palletNumbers(value('pl-number'), Number(value('pl-count')));
      if (['RM', 'FG', 'PACKAGING_MATERIAL'].indexOf(category) === -1 || !sku || !name || !uom || !location || !checker || !expiry || !arrival ||
          grCode.length > 60 || supplierName.length > 120 || rackCode.length > 60 || !isFinite(qty) || qty <= 0 || !numbers) {
        showToast('Data Label Tidak Valid', 'Lengkapi data, pilih gudang, serta isi nomor awal dan jumlah lembar 1–200.', 'error');
        return null;
      }
      return {
        numbers: numbers,
        data: { category: category, sku: sku, name: name, qty: qty, uom: uom, status: status, warehouseId: warehouseId,
          warehouseName: location, checker: checker, expiry: expiry, arrival: arrival, lastCheck: lastCheck, notes: notes,
          grCode: grCode, supplierName: supplierName, rackCode: rackCode }
      };
    }

    function printPalletLabels() {
      var form = collectPalletLabelForm();
      if (!form) return;
      printSavedPalletLabels(form.data, form.numbers);
    }

    function savePalletLabelForm() {
      var form = collectPalletLabelForm();
      if (!form) return;
      return savePalletLabelRequest({ start: form.numbers[0], count: form.numbers.length, data: form.data }, function() {
        updatePalletLabelPreview();
      });
    }

    function printSavedPalletLabels(data, numbers) {
      if (!data || !numbers || !numbers.length || numbers.length > 200) {
        showToast('Data Label Tidak Valid', 'Riwayat label tidak dapat dicetak.', 'error');
        return;
      }
      var sku = data.sku, name = data.name, qty = data.qty, uom = data.uom, status = data.status;
      var category = data.category === 'FG' ? 'FG' : (data.category === 'PACKAGING_MATERIAL' ? 'PACKAGING_MATERIAL' : 'RM');
      var grCode = data.grCode || '', supplierName = data.supplierName || '', rackCode = data.rackCode || '';
      var warehouseId = data.warehouseId, location = data.warehouseName, checker = data.checker;
      var expiry = data.expiry, arrival = data.arrival, lastCheck = data.lastCheck, notes = data.notes;
      if (typeof QRCode === 'undefined') {
        showToast('Kode Tidak Tersedia', 'Periksa koneksi, lalu muat ulang aplikasi sebelum mencetak.', 'error');
        return;
      }
      var codes;
      try {
        codes = numbers.map(function(number) {
          var qrNode = document.createElement('div');
          new QRCode(qrNode, { text: JSON.stringify({
            jenis: 'PALLET', no_pallet: number, nama_sku: name, kode_sku: sku, qty: qty, satuan: uom,
            status: status, gudang: warehouseId, tanggal_kedatangan: arrival, exp: expiry,
            checker: checker, pengecekan_terakhir: lastCheck, keterangan: notes,
            kategori: category, kode_incoming: grCode, supplier: supplierName, kode_rak: rackCode
          }), width: 512, height: 512, correctLevel: QRCode.CorrectLevel.M });
          var canvas = qrNode.querySelector('canvas');
          if (!canvas) throw new Error('Gambar QR tidak dapat dibuat.');
          var image = canvas.toDataURL('image/png');
          canvas.width = canvas.height = 0;
          return image;
        });
      } catch (error) {
        console.error('Gagal membuat kode label pallet:', error);
        showToast('Kode Gagal Dibuat', error.message || 'Periksa nomor pallet dan coba lagi.', 'error');
        return;
      }
      var company = getComp(), printed = new Date().toLocaleString('id-ID');
      var logo = company.logoDataUrl ? '<img class="pl-logo" src="' + esc(company.logoDataUrl) + '" alt="Logo perusahaan" />' : '';
      var field = function(label, text) { return '<div class="pl-field"><span>' + esc(label) + '</span><strong>' + esc(text) + '</strong></div>'; };
      var compact = name.length > 60 || sku.length > 30 || location.length > 40 || checker.length > 40 || notes.length > 70 ||
        grCode.length > 35 || supplierName.length > 45 || rackCode.length > 35 ||
        uom.length > 10 || numbers.some(function(number) { return number.length > 24; });
      var blankRows = function(count, columns, first) {
        return Array.from({ length: count }, function(_, index) {
          return '<tr>' + Array.from({ length: columns }, function(_, col) {
            return '<td>' + (index === 0 && col === 0 && first ? esc(first) : '&nbsp;') + '</td>';
          }).join('') + '</tr>';
        }).join('');
      };
      var html = numbers.map(function(number, index) {
        var categoryTitle = category === 'FG' ? 'BARANG JADI' : (category === 'PACKAGING_MATERIAL' ? 'PACKAGING MATERIAL' : 'BAHAN BAKU');
        return '<section class="pl-label' + (compact ? ' pl-compact' : '') + '"><header class="pl-heading">' + logo + '<div><strong>PT SOLUSI PANGAN KITA</strong><h1>LABEL PALLET ' + categoryTitle + '</h1></div></header>' +
          '<div class="pl-name"><span>NAMA SKU</span><strong>' + esc(name) + '</strong></div>' +
          '<div class="pl-grid">' + field('KODE SKU', sku) + field('QTY', String(qty) + ' ' + uom) +
            field('GR / KODE INCOMING', grCode || '-') + field('SUPPLIER', supplierName || '-') + field('KODE RAK', rackCode || '-') +
            field('TANGGAL KEDATANGAN', arrival) + field('EXP', expiry) + field('STATUS', status) + field('GUDANG', location) +
            field('CHECKER', checker) + field('KETERANGAN', notes || '-') + '</div>' +
          '<div class="pl-record"><strong>PEMUTAKHIRAN STOK</strong><table><thead><tr><th>Tanggal</th><th>Qty keluar</th><th>Qty tersisa</th><th>Petugas</th></tr></thead><tbody>' + blankRows(4, 4) + '</tbody></table></div>' +
          '<div class="pl-record"><strong>PENGECEKAN BERKALA QC</strong><table><thead><tr><th>Tanggal</th><th>Hasil / keterangan</th><th>QC / Paraf</th></tr></thead><tbody>' + blankRows(4, 3, lastCheck) + '</tbody></table></div>' +
          '<div class="pl-bottom"><div class="pl-pallet"><span>NO. PALLET</span><strong>' + esc(number) + '</strong></div>' +
            '<div class="pl-date">Dicetak tanggal: ' + esc(printed) + '</div><div class="pl-qr-block"><img class="pl-qr" src="' + codes[index] + '" alt="QR data awal pallet" /><span>QR data awal</span></div></div></section>';
      }).join('');
      var css = '@page{size:A4 portrait;margin:0}@media print{' +
        '#wms-print-root{width:210mm!important;margin:0!important;padding:0!important}' +
        '#wms-print-root .pl-label{box-sizing:border-box;width:210mm;height:297mm;padding:10mm;display:flex;flex-direction:column;gap:3mm;break-after:page;page-break-after:always;overflow:hidden}' +
        '#wms-print-root .pl-label:last-child{break-after:auto;page-break-after:auto}' +
        '#wms-print-root header{display:flex;align-items:center;gap:4mm;border-bottom:0.6mm solid #111;padding-bottom:2mm;font-size:11pt}' +
        '#wms-print-root .pl-heading{flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:2mm}#wms-print-root .pl-heading>div{width:100%;text-align:center}' +
        '#wms-print-root h1{font-size:18pt;margin:1mm 0 0;text-align:center}' +
        '#wms-print-root .pl-logo{width:17mm;height:17mm;object-fit:contain}' +
        '#wms-print-root .pl-name,#wms-print-root .pl-field{border:0.4mm solid #111;padding:2mm;display:flex;flex-direction:column;gap:1mm;overflow-wrap:anywhere}' +
        '#wms-print-root .pl-name span,#wms-print-root .pl-field span{font-size:9pt;font-weight:bold}' +
        '#wms-print-root .pl-name{text-align:center;align-items:center}#wms-print-root .pl-name strong{font-size:17pt;text-align:center}' +
        '#wms-print-root .pl-grid{display:grid;grid-template-columns:1fr 1fr;gap:2mm}' +
        '#wms-print-root .pl-field{min-height:16mm;box-sizing:border-box}#wms-print-root .pl-field strong{font-size:12pt}' +
        '#wms-print-root .pl-record{font-size:9pt}#wms-print-root .pl-record table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:1mm}' +
        '#wms-print-root .pl-record th,#wms-print-root .pl-record td{border:0.3mm solid #111;height:5mm;padding:0 1mm;text-align:left}' +
        '#wms-print-root .pl-bottom{margin-top:auto;display:flex;justify-content:space-between;align-items:end;gap:4mm}' +
        '#wms-print-root .pl-pallet{width:65mm;border:0.3mm solid #111;padding:2mm;display:flex;flex-direction:column;gap:1mm;font-size:9pt;overflow-wrap:anywhere}' +
        '#wms-print-root .pl-pallet strong{font-size:10pt}' +
        '#wms-print-root .pl-date{font-size:9pt}#wms-print-root .pl-qr-block{display:flex;flex-direction:column;align-items:center;font-size:8pt}' +
        '#wms-print-root .pl-qr{width:40mm;height:40mm;border:2mm solid #fff;image-rendering:pixelated}' +
        '#wms-print-root .pl-compact .pl-name strong{font-size:12pt}#wms-print-root .pl-compact .pl-field strong{font-size:9pt}' +
      '}';
      openPrintModal('Label Pallet (' + numbers.length + ')', html, function(root) {
        return Promise.all(Array.from(root.querySelectorAll('img')).map(function(image) {
          if (typeof image.decode === 'function') return image.decode();
          return new Promise(function(resolve, reject) {
            if (image.complete) return image.naturalWidth ? resolve() : reject(new Error('Gambar label tidak dapat dimuat.'));
            image.onload = resolve;
            image.onerror = function() { reject(new Error('Gambar label tidak dapat dimuat.')); };
          });
        }));
      }, css);
    }

    /* MOD-04: GENERATOR KODE & BARCODE RAK */
    function getFilteredRacks() {
      var q = (state.rackSearch || '').toLowerCase();
      return state.racks.filter(function(r) {
        if (r.archivedAt) return false;
        var occSku = state.inventory.filter(function(i) { return i.rackCode === r.code && Number(i.qtyPcs) > 0; }).map(function(i) { return i.sku + ' ' + i.name; }).join(' ');
        return (state.rackWhFilter === 'ALL' || r.warehouseCategoryId === state.rackWhFilter) &&
          (!q || (r.code + ' ' + r.zone + ' ' + whName(r.warehouseCategoryId) + ' ' + occSku).toLowerCase().indexOf(q) !== -1);
      });
    }

    function renderRackBarcode(c) {
      var list = getFilteredRacks();
      var cards = list.map(function(r, i) {
        var occItems = state.inventory.filter(function(it) { return it.rackCode === r.code && Number(it.qtyPcs) > 0; });
        var statusLine = occItems.length
          ? et('div', 'text-[10px] font-mono-code font-bold text-emerald-700 truncate', 'TERISI: ' + esc(occItems.map(function(x) { return x.sku + ' (' + x.qtyPcs + ')'; }).join(', ')))
          : et('div', 'text-[10px] font-mono-code text-slate-400', 'STATUS: KOSONG (Siap Diisi SKU)');
        return et('div', 'bg-white rounded-2xl border-2 border-slate-900 p-3.5 space-y-2 flex flex-col justify-between',
          et('div', 'space-y-1 border-b pb-2',
            et('div', 'flex justify-between items-center gap-1',
              et('span', 'text-[10px] text-slate-500 font-mono-code truncate', esc(whName(r.warehouseCategoryId))) +
              et('div', 'flex gap-1 shrink-0',
                '<button onclick="printSingleRack(\'' + esc(r.code) + '\')" class="px-2 py-0.5 rounded bg-slate-100 hover:bg-blue-700 hover:text-white text-[10px] font-semibold cursor-pointer">Cetak' + C_TAG + 'button>' +
                (isSA() ? '<button onclick="delRack(\'' + esc(r.code) + '\')" class="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] cursor-pointer">Hapus' + C_TAG + 'button>' : '')
              )
            ) +
            et('div', 'text-xs font-mono-code font-extrabold text-slate-900 break-all', esc(r.code)) +
            statusLine
          ) +
          et('div', 'flex items-center justify-between gap-2.5 bg-slate-50 p-2 rounded-xl border',
            et('div', 'flex-1 min-w-0 overflow-hidden', '<svg id="bc-' + i + '" class="w-full h-11 block">' + C_TAG + 'svg>') +
            '<div id="qr-' + i + '" class="w-11 h-11 shrink-0 bg-white p-0.5 rounded border [&>img]:w-full [&>img]:h-full [&>canvas]:w-full [&>canvas]:h-full">' + C_TAG + 'div>'
          )
        );
      }).join('');

      c.innerHTML =
        et('div', 'bg-white rounded-2xl border p-5 space-y-4',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', '', et('h3', 'text-sm font-bold', 'Generator Kode &amp; Barcode Rak') + et('p', 'text-xs text-slate-500', 'Anti-Duplikat Aktif &bull; Gunakan tombol Cetak pada kartu rak jika label rusak')) +
            et('div', 'flex flex-wrap gap-2',
              '<input value="' + esc(state.rackSearch || '') + '" oninput="state.rackSearch=this.value;renderActiveModule();" placeholder="Cari Kode Rak / SKU..." class="px-3 py-2 rounded-xl border text-xs w-44" />' +
              '<select onchange="state.rackWhFilter=this.value;renderActiveModule();" class="px-3 py-2 rounded-xl border text-xs font-semibold bg-white">' + whOpts(state.rackWhFilter) + C_TAG + 'select>' +
              '<button onclick="printRacks(getFilteredRacks())" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer">Cetak Semua (' + list.length + ')' + C_TAG + 'button>'
            )
          ) +
          et('div', 'p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700',
            '<strong class="text-blue-900">Arti Format Kode Rak:</strong> <code class="font-mono-code font-bold text-blue-800">[SITE]-[ZONE]-[AISLE]-[RACK]-[LEVEL]-[BIN]' + C_TAG + 'code> &rarr; <strong>SITE</strong>: Kode Cabang/Gudang (JKT), <strong>ZONE</strong>: Zona Penyimpanan (DRY/COLD/PKG), <strong>AISLE</strong>: Nomor Lorong (A01), <strong>RACK</strong>: Nomor Tiang Rak (R01), <strong>LEVEL</strong>: Tingkat Ketinggian Rak (L01=Lantai), <strong>BIN</strong>: Nomor Kotak/Slot (B01).') +
          '<div class="flex flex-wrap gap-3 p-3 rounded-xl border bg-slate-50 text-xs"><span class="font-bold text-slate-700">Kolom Kode yang Digenerate:</span>' +
            '<label><input id="rk-use-site" type="checkbox" checked class="mr-1" />Site</label>' +
            '<label><input id="rk-use-zone" type="checkbox" checked class="mr-1" />Zone</label>' +
            '<label><input id="rk-use-aisle" type="checkbox" checked class="mr-1" />Aisle</label>' +
            '<label><input id="rk-use-rack" type="checkbox" checked class="mr-1" />Rack</label>' +
            '<label><input id="rk-use-level" type="checkbox" checked class="mr-1" />Level</label>' +
            '<label><input id="rk-use-bin" type="checkbox" checked class="mr-1" />Bin</label>' +
          C_TAG + 'div>' +
          '<form onsubmit="genRacks(event)" class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-9 gap-2.5 text-xs">' +
            '<div class="col-span-2"><label class="text-[11px] font-semibold">Gudang' + C_TAG + 'label><select id="rk-wh" class="w-full px-2.5 py-2 rounded-xl border">' + whOpts('ALL', 'WH-ALL') + C_TAG + 'select>' + C_TAG + 'div>' +
            '<div><label class="text-[11px] font-semibold">Site' + C_TAG + 'label><input id="rk-site" value="JKT" required class="w-full px-2.5 py-2 rounded-xl border font-mono-code uppercase" />' + C_TAG + 'div>' +
            '<div><label class="text-[11px] font-semibold">Zone' + C_TAG + 'label><input id="rk-zone" value="DRY" required class="w-full px-2.5 py-2 rounded-xl border font-mono-code uppercase" />' + C_TAG + 'div>' +
            '<div><label class="text-[11px] font-semibold">Aisle' + C_TAG + 'label><input id="rk-aisle" value="A01" required class="w-full px-2.5 py-2 rounded-xl border font-mono-code uppercase" />' + C_TAG + 'div>' +
            '<div><label class="text-[11px] font-semibold">Rak Awal' + C_TAG + 'label><input id="rk-r1" type="number" min="1" value="1" required class="w-full px-2.5 py-2 rounded-xl border font-mono-code" />' + C_TAG + 'div>' +
            '<div><label class="text-[11px] font-semibold">Rak Akhir' + C_TAG + 'label><input id="rk-r2" type="number" min="1" value="3" required class="w-full px-2.5 py-2 rounded-xl border font-mono-code" />' + C_TAG + 'div>' +
            '<div><label class="text-[11px] font-semibold">Level' + C_TAG + 'label><input id="rk-lvl" type="number" min="1" value="2" required class="w-full px-2.5 py-2 rounded-xl border font-mono-code" />' + C_TAG + 'div>' +
            '<div class="flex items-end"><button type="submit" class="w-full py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Generate' + C_TAG + 'button>' + C_TAG + 'div>' +
          C_TAG + 'form>'
        ) +
        et('div', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4', cards || et('div', 'col-span-full p-8 text-center bg-white rounded-2xl border text-xs text-slate-400', 'Belum ada rak.'));

      setTimeout(function() {
        list.forEach(function(r, i) { renderBarcode('bc-' + i, r.code); renderQr('qr-' + i, r.code, 44); });
      }, 20);
    }

    function genRacks(e) {
      e.preventDefault();
      var wh = $('rk-wh').value === 'ALL' ? 'WH-ALL' : $('rk-wh').value;
      var site = $('rk-site').value.trim().toUpperCase();
      var zone = $('rk-zone').value.trim().toUpperCase();
      var aisle = $('rk-aisle').value.trim().toUpperCase();
      var r1 = Number($('rk-r1').value), r2 = Number($('rk-r2').value), lvl = Number($('rk-lvl').value);
      var add = [], dup = [];
      var useSite = $('rk-use-site').checked, useZone = $('rk-use-zone').checked, useAisle = $('rk-use-aisle').checked;
      var useRack = $('rk-use-rack').checked, useLevel = $('rk-use-level').checked, useBin = $('rk-use-bin').checked;
      for (var r = r1; r <= r2; r++) {
        for (var l = 1; l <= lvl; l++) {
          var rk = 'R' + String(r).padStart(2, '0');
          var lv = 'L' + String(l).padStart(2, '0');
          var parts = [];
          if (useSite) parts.push(site);
          if (useZone) parts.push(zone);
          if (useAisle) parts.push(aisle);
          if (useRack) parts.push(rk);
          if (useLevel) parts.push(lv);
          if (useBin) parts.push('B01');
          var code = parts.join('-');
          if (!code) { showToast('Kolom Belum Dipilih', 'Pilih minimal satu kolom kode rak.', 'error'); return; }
          if (state.racks.some(function(x) { return String(x.code).trim().toUpperCase() === code; }) || add.some(function(x) { return x.code === code; })) dup.push(code);
          else add.push({ code: code, zone: zone, warehouseCategoryId: wh, aisle: aisle, rack: rk, level: lv, bin: 'B01', maxVolM3: 4.5, maxPallets: 2 });
        }
      }
      if (dup.length) {
        var shown = dup.slice(0, 5).join(', ') + (dup.length > 5 ? ' dan ' + (dup.length - 5) + ' lainnya' : '');
        showToast('Duplikat Ditolak', 'Rak dengan kode ini sudah ada: ' + shown + '. Tidak ada rak yang dibuat.', 'error');
        return;
      }
      if (!add.length) { showToast('Tidak Ada Rak', 'Tidak ada kode rak yang dapat dibuat.', 'error'); return; }
      add.forEach(function(x) { state.racks.push(x); });
      addLog('Barcode Rak', 'GENERATE_RACKS', 'Buat ' + add.length + ' rak');
      saveState(false, true);
      showToast('Sukses', add.length + ' rak dibuat.', 'success');
      renderActiveModule();
    }

    function delRack(code) {
      if (!isSA()) { showToast('Akses Ditolak', 'Hanya Super Admin yang dapat menghapus rak.', 'error'); return; }
      var index = state.racks.findIndex(function(rack) { return rack.code === code; });
      if (index === -1) { showToast('Rak Tidak Ditemukan', 'Rak sudah tidak tersedia.', 'error'); return; }
      var contents = state.inventory.filter(function(item) { return item.rackCode === code && Number(item.qtyPcs) > 0; });
      if (contents.length) {
        window.alert('Rak ' + code + ' masih berisi ' + contents.length + ' SKU (' + contents.slice(0, 3).map(function(item) { return item.sku + ' x' + item.qtyPcs; }).join(', ') + (contents.length > 3 ? ', ...' : '') + ').\n\nPindahkan barang tersebut ke rak lain terlebih dahulu, baru rak dapat dihapus.');
        return;
      }
      if (!window.confirm('Hapus rak "' + code + '" secara permanen? Tindakan ini tidak dapat dibatalkan.')) return;
      state.racks.splice(index, 1);
      addLog('Barcode Rak', 'DELETE_RACK', code);
      saveState(false, true);
      renderActiveModule();
      showToast('Rak Dihapus', code + ' dihapus.', 'success');
    }
    function printSingleRack(code) { var r = state.racks.find(function(x) { return x.code === code; }); if (r) printRacks([r]); }

    function printRacks(list) {
      if (!list || !list.length) return;
      var html = list.map(function(r, i) {
        return '<section class="rack-label">' +
          '<div class="rack-warehouse">' + esc(whName(r.warehouseCategoryId)) + '</div>' +
          '<div class="rack-code">' + esc(r.code) + '</div>' +
          '<div class="rack-code-art">' +
            '<div class="rack-barcode"><svg id="pbc-' + i + '">' + C_TAG + 'svg>' + C_TAG + 'div>' +
            '<div id="pqr-' + i + '" class="rack-qr"></div>' +
          C_TAG + 'div>' +
        C_TAG + 'section>';
      }).join('');
      var labelPrintCss = '@page{size:100mm 50mm;margin:0}@media print{' +
        '#wms-print-root{width:100mm!important;height:auto!important;padding:0!important;overflow:visible!important;font-size:10pt!important}' +
        '#wms-print-root .rack-label{box-sizing:border-box;width:100mm;height:50mm;padding:4mm;border:0.4mm solid #0f172a;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;break-after:page;page-break-after:always}' +
        '#wms-print-root .rack-label:last-child{break-after:auto;page-break-after:auto}' +
        '#wms-print-root .rack-warehouse{font-size:8pt;color:#475569;font-family:Arial,sans-serif}' +
        '#wms-print-root .rack-code{font-size:14pt;font-weight:800;font-family:monospace;overflow-wrap:anywhere}' +
        '#wms-print-root .rack-code-art{height:15mm;display:flex;align-items:center;justify-content:space-between;gap:3mm;border-top:0.3mm solid #cbd5e1;padding-top:2mm}' +
        '#wms-print-root .rack-barcode{height:13mm;flex:1;min-width:0;overflow:hidden}' +
        '#wms-print-root .rack-barcode svg{display:block;width:100%;height:100%}' +
        '#wms-print-root .rack-qr{width:13mm;height:13mm;flex:none}' +
        '#wms-print-root .rack-qr img,#wms-print-root .rack-qr canvas{display:block;width:100%!important;height:100%!important}' +
      '}';
      openPrintModal('Cetak Label Rak (' + list.length + ')', html, function() {
        list.forEach(function(r, i) {
          renderBarcode('pbc-' + i, r.code);
          renderQr('pqr-' + i, r.code, 46);
        });
      }, labelPrintCss);
    }

    /* MOD-02: OCCUPANCY & LUAS GUDANG */
    function getWarehouseOccupancyData(warehouseFilter) {
      var selectedWarehouse = warehouseFilter || 'ALL';
      var racks = state.racks.filter(function(rack) {
        return !rack.archivedAt && (selectedWarehouse === 'ALL' || rack.warehouseCategoryId === selectedWarehouse);
      });
      var rackWarehouseMap = {};
      state.racks.filter(function(rack) { return !rack.archivedAt; }).forEach(function(rack) { rackWarehouseMap[rack.code] = rack.warehouseCategoryId || 'WH-ALL'; });
      var inventory = state.inventory.filter(function(item) {
        var warehouseId = item.warehouseCategoryId || rackWarehouseMap[item.rackCode] || 'WH-ALL';
        return Number(item.qtyPcs) > 0 &&
          (selectedWarehouse === 'ALL' || warehouseId === selectedWarehouse);
      });
      var rackPalletUsage = {};
      var warehouseUsage = {};
      var missingWeights = {};
      inventory.forEach(function(item) {
        var quantity = Number(item.qtyPcs) || 0;
        var perPallet = Math.max(1, Number(item.pcsPerBox || 1) * Number(item.boxesPerPallet || 40));
        var palletCount = Math.ceil(quantity / perPallet);
        rackPalletUsage[item.rackCode] = (rackPalletUsage[item.rackCode] || 0) + palletCount;
        var warehouseId = item.warehouseCategoryId || rackWarehouseMap[item.rackCode] || 'WH-ALL';
        if (!warehouseUsage[warehouseId]) warehouseUsage[warehouseId] = { pallets: 0, stockWeightKg: 0, missingWeightCount: 0 };
        warehouseUsage[warehouseId].pallets += palletCount;
        var sku = state.skuMaster.find(function(master) { return master.sku === item.sku; });
        var unitWeightKg = Number((sku && sku.unitWeightKg) || item.unitWeightKg || 0);
        if (!unitWeightKg && String((sku && sku.uom) || item.uom || '').toUpperCase() === 'KG') unitWeightKg = 1;
        if (unitWeightKg > 0 && isFinite(unitWeightKg)) {
          warehouseUsage[warehouseId].stockWeightKg += quantity * unitWeightKg;
        } else {
          var missingKey = item.sku + '|' + item.uom + '|' + warehouseId;
          if (!missingWeights[missingKey]) {
            missingWeights[missingKey] = {
              sku: item.sku,
              name: item.name || (sku && sku.name) || '',
              uom: item.uom || (sku && sku.uom) || '',
              warehouseId: warehouseId,
              quantity: 0
            };
            warehouseUsage[warehouseId].missingWeightCount++;
          }
          missingWeights[missingKey].quantity += quantity;
        }
      });
      var warehouseIds = [];
      var addWarehouseId = function(id) {
        if (id && warehouseIds.indexOf(id) === -1) warehouseIds.push(id);
      };
      if (selectedWarehouse !== 'ALL') addWarehouseId(selectedWarehouse);
      else {
        state.warehouseCategories.forEach(function(warehouse) { addWarehouseId(warehouse.id); });
        racks.forEach(function(rack) { addWarehouseId(rack.warehouseCategoryId); });
        inventory.forEach(function(item) { addWarehouseId(item.warehouseCategoryId || rackWarehouseMap[item.rackCode] || 'WH-ALL'); });
      }
      var warehouses = warehouseIds.map(function(id) {
        var warehouse = state.warehouseCategories.find(function(item) { return item.id === id || item.code === id; });
        var warehouseRacks = racks.filter(function(rack) { return rack.warehouseCategoryId === id; });
        var rackCapacity = warehouseRacks.reduce(function(total, rack) { return total + Math.max(0, Number(rack.maxPallets) || 0); }, 0);
        var capacityPallets = warehouse && Number(warehouse.capacityPallets) > 0
          ? Number(warehouse.capacityPallets)
          : rackCapacity;
        var usage = warehouseUsage[id] || { pallets: 0, stockWeightKg: 0, missingWeightCount: 0 };
        var maxLoadKgPerPallet = warehouse ? Math.max(0, Number(warehouse.maxLoadKgPerPallet) || 0) : 0;
        var maxWeightKg = capacityPallets * maxLoadKgPerPallet;
        var palletOccupancyPct = capacityPallets ? usage.pallets / capacityPallets * 100 : null;
        var weightOccupancyPct = maxWeightKg && !usage.missingWeightCount
          ? usage.stockWeightKg / maxWeightKg * 100
          : null;
        return {
          id: id,
          code: warehouse ? warehouse.code : id,
          name: warehouse ? warehouse.name : whName(id),
          rackCount: warehouseRacks.length,
          capacityPallets: capacityPallets,
          capacitySource: warehouse && Number(warehouse.capacityPallets) > 0 ? 'Master Gudang' : 'Total kapasitas rak',
          palletsUsed: usage.pallets,
          palletsAvailable: Math.max(0, capacityPallets - usage.pallets),
          palletOccupancyPct: palletOccupancyPct,
          maxLoadKgPerPallet: maxLoadKgPerPallet,
          maxWeightKg: maxWeightKg,
          stockWeightKg: usage.stockWeightKg,
          missingWeightCount: usage.missingWeightCount,
          weightOccupancyPct: weightOccupancyPct,
          status: weightOccupancyPct !== null && weightOccupancyPct > 100 ? 'BEBAN BERLEBIH'
            : palletOccupancyPct === null ? 'KAPASITAS BELUM DIATUR'
            : palletOccupancyPct > 100 ? 'MELEBIHI KAPASITAS'
              : palletOccupancyPct >= 85 ? 'PADAT'
                : palletOccupancyPct >= 75 ? 'IDEAL' : 'UNDERUTILISASI'
        };
      }).sort(function(a, b) { return a.name.localeCompare(b.name); });
      return {
        racks: racks,
        inventory: inventory,
        rackPalletUsage: rackPalletUsage,
        warehouses: warehouses,
        missingWeights: Object.keys(missingWeights).map(function(key) { return missingWeights[key]; })
      };
    }

    function updateWarehouseLoadCapacity(warehouseId, value) {
      var warehouse = state.warehouseCategories.find(function(item) { return item.id === warehouseId; });
      if (!warehouse) {
        showToast('Gudang Tidak Ditemukan', 'Data kapasitas beban pallet tidak dapat disimpan.', 'error');
        return;
      }
      var capacity = value === '' ? 0 : Number(value);
      if (!isFinite(capacity) || capacity < 0) {
        showToast('Kapasitas Tidak Valid', 'Batas beban per pallet harus berupa angka nol atau lebih.', 'error');
        renderActiveModule();
        return;
      }
      warehouse.maxLoadKgPerPallet = capacity;
      saveState(false, true);
      renderActiveModule();
    }

    function setOccupancyTab(tab) {
      state.occupancyTab = tab;
      renderActiveModule();
    }

    function getManualOccupancyState() {
      var calculator = state.occupancyManualCalculator;
      if (!calculator || typeof calculator !== 'object') calculator = {};
      if (!Array.isArray(calculator.rows)) {
        calculator.rows = [{
          warehouseName: '',
          date: todayIso(),
          capacityPallets: calculator.capacityPallets === undefined ? '100' : calculator.capacityPallets,
          occupiedPallets: calculator.occupiedPallets === undefined ? '30' : calculator.occupiedPallets
        }];
      }
      if (!Array.isArray(calculator.history)) calculator.history = [];
      state.occupancyManualCalculator = calculator;
      return calculator;
    }

    function isValidManualOccupancyDate(value) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
      var dateParts = value.split('-').map(Number);
      var date = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
      return !isNaN(date.getTime()) && date.getFullYear() === dateParts[0] &&
        date.getMonth() === dateParts[1] - 1 && date.getDate() === dateParts[2];
    }

    function getManualOccupancyResult() {
      var calculator = getManualOccupancyState();
      if (!calculator.rows.length) return { error: 'Tambahkan minimal satu gudang untuk menghitung occupancy.' };
      var totalCapacity = 0;
      var totalOccupied = 0;
      var reportDate = '';
      var rows = [];
      for (var i = 0; i < calculator.rows.length; i++) {
        var row = calculator.rows[i];
        var capacity = Number(row.capacityPallets);
        var occupied = Number(row.occupiedPallets);
        if (!isFinite(capacity) || capacity <= 0 || row.capacityPallets === '' ||
          !isFinite(occupied) || occupied < 0 || row.occupiedPallets === '') {
          return { error: 'Lengkapi kapasitas (> 0) dan pallet terisi (0 atau lebih) untuk setiap gudang.' };
        }
        if (!isValidManualOccupancyDate(row.date)) return { error: 'Isi tanggal data yang valid untuk setiap gudang.' };
        if (reportDate && reportDate !== row.date) return { error: 'Samakan tanggal data semua gudang agar occupancy total dapat dibandingkan dengan benar.' };
        reportDate = row.date;
        totalCapacity += capacity;
        totalOccupied += occupied;
        rows.push({
          warehouseName: String(row.warehouseName || '').trim(),
          date: row.date || '',
          capacityPallets: capacity,
          occupiedPallets: occupied,
          occupancyPct: occupied / capacity * 100
        });
      }
      var occupancyPct = totalOccupied / totalCapacity * 100;
      return {
        rows: rows,
        capacityPallets: totalCapacity,
        occupiedPallets: totalOccupied,
        occupancyPct: occupancyPct,
        availablePallets: Math.max(0, totalCapacity - totalOccupied),
        overCapacityPallets: Math.max(0, totalOccupied - totalCapacity),
        status: occupancyPct > 100 ? 'Melebihi kapasitas'
          : occupancyPct === 100 ? 'Kapasitas penuh'
            : occupancyPct >= 85 ? 'Hampir penuh'
              : 'Kapasitas masih tersedia'
      };
    }

    function updateManualOccupancyRow(index, field, value, persist) {
      var allowedFields = ['warehouseName', 'date', 'capacityPallets', 'occupiedPallets'];
      var calculator = getManualOccupancyState();
      var row = calculator.rows[index];
      if (!row || allowedFields.indexOf(field) === -1) return;
      row[field] = value;
      calculateManualOccupancy(persist);
    }

    function addManualOccupancyRow() {
      var calculator = getManualOccupancyState();
      calculator.rows.push({
        warehouseName: '',
        date: todayIso(),
        capacityPallets: '',
        occupiedPallets: '0'
      });
      saveState(true, true);
      renderActiveModule();
    }

    function removeManualOccupancyRow(index) {
      var calculator = getManualOccupancyState();
      if (index < 0 || index >= calculator.rows.length) return;
      calculator.rows.splice(index, 1);
      saveState(true, true);
      renderActiveModule();
    }

    function calculateManualOccupancy(persist) {
      var resultElement = $('manual-occ-result');
      if (!resultElement) return;
      var result = getManualOccupancyResult();
      if (persist) saveState(true, true);
      if (result.error) {
        resultElement.innerHTML = et('div', 'text-sm font-semibold text-rose-700', esc(result.error));
        return;
      }
      var percent = result.occupancyPct.toLocaleString('id-ID', { maximumFractionDigits: 1 });
      var progressWidth = Math.max(0, Math.min(100, result.occupancyPct));
      var progressColor = result.occupancyPct > 100 ? 'bg-rose-500'
        : result.occupancyPct >= 85 ? 'bg-amber-500' : 'bg-blue-600';
      var capacityCardClass = result.overCapacityPallets ? 'bg-rose-50 border-rose-100 text-rose-800'
        : 'bg-emerald-50 border-emerald-100 text-emerald-800';
      var detailRows = result.rows.map(function(row) {
        return '<tr><td>' + esc(row.warehouseName || 'Nama belum diisi') + '</td><td>' + esc(row.date || '—') + '</td><td>' +
          row.capacityPallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '</td><td>' +
          row.occupiedPallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '</td><td>' +
          row.occupancyPct.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%</td></tr>';
      }).join('');
      resultElement.innerHTML =
        et('div', 'grid grid-cols-1 sm:grid-cols-4 gap-3',
          et('div', 'p-4 rounded-xl bg-blue-50 border border-blue-100', et('div', 'text-[11px] font-semibold text-blue-800', 'Occupancy Total') + et('div', 'text-3xl font-extrabold text-blue-700 mt-1', percent + '%')) +
          et('div', 'p-4 rounded-xl bg-slate-50 border border-slate-200', et('div', 'text-[11px] font-semibold text-slate-600', 'Kapasitas Total') + et('div', 'text-2xl font-extrabold text-slate-800 mt-2', result.capacityPallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' pallet')) +
          et('div', 'p-4 rounded-xl bg-amber-50 border border-amber-100', et('div', 'text-[11px] font-semibold text-amber-800', 'Total Terisi') + et('div', 'text-2xl font-extrabold text-amber-700 mt-2', result.occupiedPallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' pallet')) +
          et('div', 'p-4 rounded-xl border ' + capacityCardClass, et('div', 'text-[11px] font-semibold', result.overCapacityPallets ? 'Kelebihan Kapasitas' : 'Pallet Tersedia') + et('div', 'text-2xl font-extrabold mt-2', (result.overCapacityPallets || result.availablePallets).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' pallet'))
        ) +
        et('div', 'h-3 rounded-full bg-slate-100 overflow-hidden mt-4', '<div class="h-full ' + progressColor + '" style="width:' + progressWidth + '%"></div>') +
        '<div class="overflow-x-auto mt-4"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-50"><th class="p-2">Gudang</th><th class="p-2">Tanggal</th><th class="p-2">Kapasitas</th><th class="p-2">Terisi</th><th class="p-2">Occupancy Gudang</th></tr></thead><tbody>' + detailRows + '</tbody></table></div>' +
        et('div', 'text-[11px] text-slate-500 mt-2',
          result.overCapacityPallets
            ? 'Occupancy gabungan ' + percent + '%; total pallet terisi melebihi kapasitas semua gudang sebanyak ' + result.overCapacityPallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' pallet.'
            : result.occupiedPallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' ÷ ' + result.capacityPallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' × 100% = ' + percent + '%');
    }

    function saveManualOccupancyHistory() {
      var calculator = getManualOccupancyState();
      var result = getManualOccupancyResult();
      if (result.error) {
        showToast('Data Belum Lengkap', result.error, 'error');
        return;
      }
      var invalidRow = result.rows.findIndex(function(row) {
        return !row.warehouseName || !isValidManualOccupancyDate(row.date);
      });
      if (invalidRow !== -1) {
        showToast('Nama atau Tanggal Belum Lengkap', 'Isi nama gudang dan tanggal yang valid pada semua baris sebelum menyimpan history.', 'error');
        return;
      }
      var snapshot = {
        id: 'OCC-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        savedAt: new Date().toISOString(),
        rows: result.rows.map(function(row) {
          return {
            warehouseName: row.warehouseName,
            date: row.date,
            capacityPallets: row.capacityPallets,
            occupiedPallets: row.occupiedPallets,
            occupancyPct: row.occupancyPct
          };
        }),
        capacityPallets: result.capacityPallets,
        occupiedPallets: result.occupiedPallets,
        occupancyPct: result.occupancyPct
      };
      calculator.history.unshift(snapshot);
      saveState(false, true);
      showToast('History Tersimpan', 'Perhitungan occupancy multi gudang berhasil disimpan.', 'success');
      renderActiveModule();
    }

    function getManualOccupancyHistoryRows() {
      var history = getManualOccupancyState().history;
      var rows = [];
      history.forEach(function(snapshot) {
        (Array.isArray(snapshot.rows) ? snapshot.rows : []).forEach(function(row) {
          rows.push({
            ID_History: snapshot.id || '',
            Waktu_Simpan: snapshot.savedAt || '',
            Tanggal_Data: row.date || '',
            Gudang: row.warehouseName || '',
            Kapasitas_Pallet: Number(row.capacityPallets) || 0,
            Terisi_Pallet: Number(row.occupiedPallets) || 0,
            Occupancy_Gudang_Persen: Number(row.occupancyPct) || 0,
            Total_Kapasitas_Pallet: Number(snapshot.capacityPallets) || 0,
            Total_Terisi_Pallet: Number(snapshot.occupiedPallets) || 0,
            Occupancy_Total_Persen: Number(snapshot.occupancyPct) || 0
          });
        });
      });
      return rows;
    }

    function renderOccupancy(c) {
      var wh = state.rackWhFilter || 'ALL';
      var space = state.spaceCalculator || {};
      var calcValue = function(key, fallback) { return esc(space[key] === undefined || space[key] === null ? fallback : space[key]); };
      var manualCalc = getManualOccupancyState();
      var occupancyData = getWarehouseOccupancyData(wh);
      var racks = occupancyData.racks;
      var inv = occupancyData.inventory;
      var occSet = {};
      inv.forEach(function(i) { if (Number(i.qtyPcs) > 0) occSet[i.rackCode] = true; });
      var occ = racks.filter(function(r) { return occSet[r.code]; }).length;
      var slotPct = racks.length ? Math.round((occ / racks.length) * 100) : 0;
      var capVol = racks.reduce(function(s, r) { return s + Number(r.maxVolM3 || 4.5); }, 0);
      var usedVol = inv.reduce(function(s, i) { return s + (Number(i.qtyPcs || 0) * Number(i.unitVolM3 || 0.005)); }, 0);
      var volPct = capVol > 0 ? Math.min(100, Math.round((usedVol / capVol) * 100)) : 0;
      var rackPalletUsage = occupancyData.rackPalletUsage;
      var totalRackPalletCapacity = racks.reduce(function(sum, r) { return sum + Math.max(0, Number(r.maxPallets) || 0); }, 0);
      var totalPalletsUsed = racks.reduce(function(sum, r) { return sum + (rackPalletUsage[r.code] || 0); }, 0);
      var palletCapacityPct = totalRackPalletCapacity ? Math.round(totalPalletsUsed / totalRackPalletCapacity * 100) : 0;
      var rackCards = racks.map(function(r) {
        var capacity = Math.max(0, Number(r.maxPallets) || 0);
        var used = rackPalletUsage[r.code] || 0;
        var pct = capacity ? Math.min(100, Math.round(used / capacity * 100)) : 0;
        var over = capacity > 0 && used > capacity;
        var fillClass = over ? 'bg-rose-500' : (pct >= 85 ? 'bg-amber-500' : 'bg-emerald-500');
        var statusClass = over ? 'text-rose-700' : (pct >= 85 ? 'text-amber-700' : 'text-slate-500');
        return et('div', 'p-3 rounded-xl border ' + (over ? 'border-rose-200 bg-rose-50' : 'border-slate-200 bg-white'),
          et('div', 'flex justify-between gap-2 items-start',
            et('div', 'font-mono-code font-bold text-slate-900 truncate', esc(r.code)) +
            et('div', 'text-[10px] font-semibold ' + statusClass, capacity ? (used + ' / ' + capacity + ' pallet') : (used + ' pallet • kapasitas belum diatur'))
          ) +
          et('div', 'h-2 rounded-full bg-slate-100 overflow-hidden mt-2', '<div class="h-full ' + fillClass + '" style="width:' + pct + '%"></div>') +
          et('div', 'text-[10px] text-slate-500 mt-1 truncate', esc(whName(r.warehouseCategoryId) + ' • ' + (over ? 'Kapasitas terlampaui' : (capacity ? Math.max(0, capacity - used) + ' pallet tersedia' : 'Atur kapasitas pallet di Master Rak'))))
        );
      }).join('');

      var mapPanel =
        et('div', 'bg-white rounded-2xl border p-5 space-y-4',
          et('div', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3',
            et('div', 'p-4 rounded-xl bg-blue-50 border border-blue-100', et('div', 'text-[11px] text-blue-800 font-semibold', 'Rak Terisi') + et('div', 'text-2xl font-extrabold font-mono-code text-blue-700 mt-1', slotPct + '%') + et('div', 'text-[11px] text-slate-500 mt-1', occ + ' dari ' + racks.length + ' rak')) +
            et('div', 'p-4 rounded-xl bg-teal-50 border border-teal-100', et('div', 'text-[11px] text-teal-800 font-semibold', 'Volume Stok') + et('div', 'text-2xl font-extrabold font-mono-code text-teal-700 mt-1', volPct + '%') + et('div', 'text-[11px] text-slate-500 mt-1', usedVol.toFixed(2) + ' / ' + capVol.toFixed(1) + ' m³')) +
            et('div', 'p-4 rounded-xl bg-emerald-50 border border-emerald-100', et('div', 'text-[11px] text-emerald-800 font-semibold', 'Kapasitas Pallet Rak') + et('div', 'text-2xl font-extrabold font-mono-code text-emerald-700 mt-1', totalRackPalletCapacity.toLocaleString('id-ID')) + et('div', 'text-[11px] text-slate-500 mt-1', 'total dari ' + racks.length + ' rak')) +
            et('div', 'p-4 rounded-xl bg-amber-50 border border-amber-100', et('div', 'text-[11px] text-amber-800 font-semibold', 'Estimasi Pallet Terisi') + et('div', 'text-2xl font-extrabold font-mono-code text-amber-700 mt-1', totalPalletsUsed.toLocaleString('id-ID')) + et('div', 'text-[11px] text-slate-500 mt-1', totalRackPalletCapacity ? palletCapacityPct + '% kapasitas • ' + Math.max(0, totalRackPalletCapacity - totalPalletsUsed) + ' pallet tersedia' : 'Atur Max Pallet pada Master Rak'))
          )
        ) +
        et('div', 'bg-white rounded-2xl border p-5 space-y-3',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', '',
              et('h3', 'text-sm font-bold', 'Peta Visual Kapasitas Pallet per Rak') +
              et('p', 'text-[11px] text-slate-500 mt-1', 'Estimasi pallet dibulatkan per SKU/batch menggunakan pcsPerBox × boxesPerPallet.')
            ) +
            et('div', 'flex gap-3 text-[10px] font-semibold',
              et('span', 'text-emerald-700', '■ Normal') +
              et('span', 'text-amber-700', '■ ≥85%') +
              et('span', 'text-rose-700', '■ Melebihi kapasitas')
            )
          ) +
          (rackCards.length ? et('div', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5', rackCards) : et('div', 'p-8 text-center border-2 border-dashed rounded-xl text-slate-400', 'Belum ada rak pada gudang terpilih.'))
        );
      var calculatorPanel =
        et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
          et('div', '',
            et('h3', 'text-sm font-bold', 'Kalkulator Luas Gudang &amp; Estimasi Kapasitas Pallet') +
            et('p', 'text-[11px] text-slate-500 mt-1', 'Masukkan dimensi bangunan untuk estimasi kapasitas, atau ubah target pallet untuk menghitung kebutuhan luas. Asumsi utilisasi rak dan area staging dapat disesuaikan.')
          ) +
          '<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">' +
            '<div><label class="font-semibold">Panjang Gudang (m)</label><input id="sp-length" type="number" min="0.1" step="0.1" value="' + calcValue('length', '30') + '" oninput="calcSpace()" class="w-full px-3 py-2 rounded-xl border font-mono-code mt-1" /></div>' +
            '<div><label class="font-semibold">Lebar Gudang (m)</label><input id="sp-width" type="number" min="0.1" step="0.1" value="' + calcValue('width', '20') + '" oninput="calcSpace()" class="w-full px-3 py-2 rounded-xl border font-mono-code mt-1" /></div>' +
            '<div><label class="font-semibold">Target Kapasitas (pallet)</label><input id="sp-target" type="number" min="1" step="1" value="' + calcValue('target', '400') + '" oninput="calcSpace()" class="w-full px-3 py-2 rounded-xl border font-mono-code mt-1" /></div>' +
            '<div><label class="font-semibold">Ukuran Pallet Panjang (m)</label><input id="sp-pallet-length" type="number" min="0.1" step="0.01" value="' + calcValue('palletLength', '1.2') + '" oninput="calcSpace()" class="w-full px-3 py-2 rounded-xl border font-mono-code mt-1" /></div>' +
            '<div><label class="font-semibold">Ukuran Pallet Lebar (m)</label><input id="sp-pallet-width" type="number" min="0.1" step="0.01" value="' + calcValue('palletWidth', '1') + '" oninput="calcSpace()" class="w-full px-3 py-2 rounded-xl border font-mono-code mt-1" /></div>' +
            '<div><label class="font-semibold">Tier Rak</label><input id="sp-tier" type="number" min="1" max="20" step="1" value="' + calcValue('tiers', '4') + '" oninput="calcSpace()" class="w-full px-3 py-2 rounded-xl border font-mono-code mt-1" /></div>' +
            '<div><label class="font-semibold">Area Lantai untuk Rak (%)</label><input id="sp-efficiency" type="number" min="1" max="100" step="1" value="' + calcValue('rackEfficiency', '45') + '" oninput="calcSpace()" class="w-full px-3 py-2 rounded-xl border font-mono-code mt-1" /><div class="text-[10px] text-slate-400 mt-1">Setelah area staging disisihkan</div></div>' +
            '<div><label class="font-semibold">Area Staging (%)</label><input id="sp-staging" type="number" min="0" max="90" step="1" value="' + calcValue('stagingPct', '20') + '" oninput="calcSpace()" class="w-full px-3 py-2 rounded-xl border font-mono-code mt-1" /><div class="text-[10px] text-slate-400 mt-1">Dari total luas bangunan</div></div>' +
          '</div>' +
          '<div id="sp-res" class="p-4 rounded-xl bg-slate-900 text-white"></div>' +
          '<div id="sp-floorplan" class="p-4 rounded-xl border bg-slate-50"></div>' +
          et('div', 'text-[10px] leading-relaxed text-slate-500', 'Rumus estimasi: area bersih = panjang × lebar − staging; area tapak rak = area bersih × utilisasi; posisi pallet lantai = area tapak rak ÷ luas tapak pallet; kapasitas = posisi lantai × tier. Sisihkan area untuk aisle, pilar, clearance, dan keselamatan sesuai kondisi gudang. Hasil ini estimasi perencanaan, bukan pengganti layout/inspeksi teknis.')
        );
      var manualRowsHtml = manualCalc.rows.map(function(row, index) {
        return '<tr><td class="p-2"><input type="text" value="' + esc(row.warehouseName || '') + '" placeholder="Contoh: Gudang A" oninput="updateManualOccupancyRow(' + index + ',&quot;warehouseName&quot;,this.value)" onchange="updateManualOccupancyRow(' + index + ',&quot;warehouseName&quot;,this.value,true)" class="w-full min-w-36 px-2 py-1.5 rounded-lg border"></td>' +
          '<td class="p-2"><input type="date" value="' + esc(row.date || '') + '" oninput="updateManualOccupancyRow(' + index + ',&quot;date&quot;,this.value)" onchange="updateManualOccupancyRow(' + index + ',&quot;date&quot;,this.value,true)" class="w-full min-w-36 px-2 py-1.5 rounded-lg border"></td>' +
          '<td class="p-2"><input type="number" min="0.01" step="any" value="' + esc(row.capacityPallets === undefined ? '' : row.capacityPallets) + '" oninput="updateManualOccupancyRow(' + index + ',&quot;capacityPallets&quot;,this.value)" onchange="updateManualOccupancyRow(' + index + ',&quot;capacityPallets&quot;,this.value,true)" class="w-full min-w-28 px-2 py-1.5 rounded-lg border"></td>' +
          '<td class="p-2"><input type="number" min="0" step="any" value="' + esc(row.occupiedPallets === undefined ? '' : row.occupiedPallets) + '" oninput="updateManualOccupancyRow(' + index + ',&quot;occupiedPallets&quot;,this.value)" onchange="updateManualOccupancyRow(' + index + ',&quot;occupiedPallets&quot;,this.value,true)" class="w-full min-w-28 px-2 py-1.5 rounded-lg border"></td>' +
          '<td class="p-2 text-right"><button type="button" onclick="removeManualOccupancyRow(' + index + ')" aria-label="Hapus baris gudang" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 cursor-pointer">Hapus</button></td></tr>';
      }).join('');
      var manualHistoryHtml = manualCalc.history.map(function(snapshot) {
        var savedAt = snapshot.savedAt ? new Date(snapshot.savedAt).toLocaleString('id-ID') : 'Waktu simpan tidak tersedia';
        var historyRows = (Array.isArray(snapshot.rows) ? snapshot.rows : []).map(function(row) {
          return '<tr><td class="p-2">' + esc(row.date || '—') + '</td><td class="p-2">' + esc(row.warehouseName || '—') + '</td><td class="p-2">' +
            Number(row.capacityPallets || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '</td><td class="p-2">' +
            Number(row.occupiedPallets || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '</td><td class="p-2">' +
            Number(row.occupancyPct || 0).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%</td></tr>';
        }).join('');
        return et('div', 'p-4 rounded-xl border bg-white space-y-3',
          et('div', 'flex flex-wrap justify-between gap-2 items-center',
            et('div', 'font-semibold text-slate-800', 'Disimpan: ' + esc(savedAt)) +
            et('div', 'text-sm font-bold text-blue-700', 'Total occupancy: ' + Number(snapshot.occupancyPct || 0).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%')
          ) +
          et('div', 'text-[11px] text-slate-500', 'Total pallet terisi ' + Number(snapshot.occupiedPallets || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' dari kapasitas ' + Number(snapshot.capacityPallets || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 })) +
          '<div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-50"><th class="p-2">Tanggal Data</th><th class="p-2">Gudang</th><th class="p-2">Kapasitas</th><th class="p-2">Terisi</th><th class="p-2">Occupancy</th></tr></thead><tbody>' +
          (historyRows || '<tr><td colspan="5" class="p-3 text-slate-400">Tidak ada rincian gudang.</td></tr>') + '</tbody></table></div>'
        );
      }).join('');
      var manualOccupancyPanel =
        et('div', 'space-y-4',
          et('div', 'bg-white rounded-2xl border p-5 space-y-5',
            et('div', '',
              et('h3', 'text-sm font-bold', 'Kalkulator Occupancy Multi Gudang') +
              et('p', 'text-[11px] text-slate-500 mt-1', 'Kalkulator mandiri — tidak membaca data stok, rak, atau kapasitas dari sistem. Gunakan tanggal data yang sama untuk semua gudang; total occupancy dihitung dari total pallet terisi dibagi total kapasitas.')
            ) +
            '<div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-50"><th class="p-2">Nama Gudang</th><th class="p-2">Tanggal Data</th><th class="p-2">Kapasitas (pallet)</th><th class="p-2">Terisi (pallet)</th><th class="p-2 text-right">Aksi</th></tr></thead><tbody>' +
            (manualRowsHtml || '<tr><td colspan="5" class="p-3 text-center text-slate-400">Belum ada gudang. Tambahkan baris untuk mulai menghitung.</td></tr>') + '</tbody></table></div>' +
            '<div class="flex flex-wrap gap-2"><button type="button" onclick="addManualOccupancyRow()" class="px-3 py-2 rounded-xl border bg-white text-blue-700 font-semibold cursor-pointer">+ Tambah Gudang</button>' +
            '<button type="button" onclick="saveManualOccupancyHistory()" class="px-4 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan ke History</button></div>' +
            '<div id="manual-occ-result" class="p-4 rounded-xl border bg-slate-50"></div>' +
            et('div', 'text-[10px] text-slate-500', 'Rumus total: jumlah pallet terisi seluruh gudang ÷ jumlah kapasitas seluruh gudang × 100%. Persentase tidak dirata-ratakan per gudang agar kapasitas tiap gudang ikut diperhitungkan.')
          ) +
          et('div', 'bg-white rounded-2xl border p-5 space-y-4',
            et('div', 'flex flex-wrap justify-between items-center gap-2', et('h3', 'text-sm font-bold', 'History Kalkulator Occupancy') + et('span', 'text-[11px] text-slate-500', manualCalc.history.length + ' perhitungan tersimpan')) +
            (manualHistoryHtml || et('div', 'p-6 text-center border-2 border-dashed rounded-xl text-slate-400', 'Belum ada history. Isi data gudang lalu pilih Simpan ke History.'))
          )
        );
      var warehouseRows = occupancyData.warehouses;
      var totalWarehouseCapacity = warehouseRows.reduce(function(sum, item) { return sum + item.capacityPallets; }, 0);
      var totalWarehousePallets = warehouseRows.reduce(function(sum, item) { return sum + item.palletsUsed; }, 0);
      var totalWarehouseWeight = warehouseRows.reduce(function(sum, item) { return sum + item.stockWeightKg; }, 0);
      var totalWeightCapacity = warehouseRows.reduce(function(sum, item) { return sum + item.maxWeightKg; }, 0);
      var missingWeightCount = warehouseRows.reduce(function(sum, item) { return sum + item.missingWeightCount; }, 0);
      var weightCapacityConfigured = warehouseRows.length > 0 && warehouseRows.every(function(item) { return item.maxLoadKgPerPallet > 0 && item.maxWeightKg > 0; });
      var overallWeightPct = weightCapacityConfigured && !missingWeightCount && totalWeightCapacity
        ? totalWarehouseWeight / totalWeightCapacity * 100
        : null;
      var warehouseTableRows = warehouseRows.map(function(item) {
        var canEdit = state.warehouseCategories.some(function(warehouse) { return warehouse.id === item.id; });
        var weightOccupancy = item.weightOccupancyPct === null
          ? (item.missingWeightCount ? 'Data berat SKU belum lengkap' : 'Atur batas kg/pallet')
          : item.weightOccupancyPct.toFixed(1) + '%';
        return '<tr><td><strong>' + esc(item.name) + '</strong><br><span style="color:#64748b;font-size:10px;">' + esc(item.code) + '</span></td>' +
          '<td>' + item.rackCount + '</td><td>' + (item.capacityPallets || 'Belum diatur') + '<br><span style="color:#64748b;font-size:10px;">' + esc(item.capacitySource) + '</span></td>' +
          '<td>' + item.palletsUsed + '</td><td>' + (item.palletOccupancyPct === null ? '—' : item.palletOccupancyPct.toFixed(1) + '%') + '</td>' +
          '<td>' + (canEdit ? '<input type="number" min="0" step="any" value="' + (item.maxLoadKgPerPallet || '') + '" placeholder="kg/pallet" onchange="updateWarehouseLoadCapacity(&quot;' + esc(item.id) + '&quot;,this.value)" style="width:105px;padding:5px;border:1px solid #cbd5e1;border-radius:6px;">' : '<span style="color:#64748b;font-size:10px;">Atur di Master Gudang</span>') + '</td>' +
          '<td>' + (item.maxWeightKg ? (item.maxWeightKg / 1000).toFixed(2) + ' ton' : '—') + '</td>' +
          '<td>' + (item.missingWeightCount ? 'Belum lengkap (' + item.missingWeightCount + ' SKU)' : (item.stockWeightKg / 1000).toFixed(2) + ' ton') + '</td>' +
          '<td>' + esc(weightOccupancy) + '</td><td><strong>' + esc(item.status) + '</strong></td></tr>';
      }).join('');
      var missingWeightRows = occupancyData.missingWeights.map(function(item) {
        return '<tr><td>' + esc(item.sku) + '</td><td>' + esc(item.name) + '</td><td>' + esc(item.uom) + '</td><td>' + esc(whName(item.warehouseId)) + '</td><td>' + Number(item.quantity).toLocaleString('id-ID') + '</td></tr>';
      }).join('');
      var warehousePanel =
        et('div', 'space-y-4',
          et('div', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3',
            et('div', 'p-4 rounded-xl bg-blue-50 border border-blue-100', et('div', 'text-[11px] text-blue-800 font-semibold', 'Occupancy Pallet') + et('div', 'text-2xl font-extrabold text-blue-700 mt-1', totalWarehouseCapacity ? (totalWarehousePallets / totalWarehouseCapacity * 100).toFixed(1) + '%' : '—') + et('div', 'text-[11px] text-slate-500 mt-1', totalWarehousePallets.toLocaleString('id-ID') + ' / ' + totalWarehouseCapacity.toLocaleString('id-ID') + ' pallet')) +
            et('div', 'p-4 rounded-xl bg-emerald-50 border border-emerald-100', et('div', 'text-[11px] text-emerald-800 font-semibold', 'Pallet Tersedia') + et('div', 'text-2xl font-extrabold text-emerald-700 mt-1', Math.max(0, totalWarehouseCapacity - totalWarehousePallets).toLocaleString('id-ID')) + et('div', 'text-[11px] text-slate-500 mt-1', 'dari kapasitas terdaftar')) +
            et('div', 'p-4 rounded-xl bg-amber-50 border border-amber-100', et('div', 'text-[11px] text-amber-800 font-semibold', 'Berat Stok Terhitung') + et('div', 'text-2xl font-extrabold text-amber-700 mt-1', (totalWarehouseWeight / 1000).toFixed(2) + ' ton') + et('div', 'text-[11px] text-slate-500 mt-1', missingWeightCount ? missingWeightCount + ' SKU belum ada beratnya' : 'Berdasarkan Master SKU')) +
            et('div', 'p-4 rounded-xl bg-violet-50 border border-violet-100', et('div', 'text-[11px] text-violet-800 font-semibold', 'Occupancy Berat') + et('div', 'text-2xl font-extrabold text-violet-700 mt-1', overallWeightPct === null ? '—' : overallWeightPct.toFixed(1) + '%') + et('div', 'text-[11px] text-slate-500 mt-1', overallWeightPct === null ? 'Lengkapi berat SKU & batas kg/pallet' : (totalWeightCapacity / 1000).toFixed(2) + ' ton kapasitas'))
          ) +
          et('div', 'bg-white rounded-2xl border p-5 space-y-3',
            et('div', '',
              et('h3', 'text-sm font-bold', 'Occupancy & Kapasitas per Gudang') +
              et('p', 'text-[11px] text-slate-500 mt-1', 'Target operasional pallet: 75–85%; occupancy 85% ke atas perlu pemantauan dan di atas 100% berarti kapasitas terlampaui. Beban lebih dari 100% kapasitas juga ditandai sebagai beban berlebih. Kapasitas pallet berasal dari Master Gudang atau total kapasitas rak jika belum diatur.')
            ) +
            '<div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-50"><th class="p-2">Gudang</th><th class="p-2">Rak</th><th class="p-2">Kapasitas Pallet</th><th class="p-2">Pallet Terisi*</th><th class="p-2">Occupancy</th><th class="p-2">Batas Beban / Pallet</th><th class="p-2">Kapasitas Berat</th><th class="p-2">Berat Stok</th><th class="p-2">Occupancy Berat</th><th class="p-2">Status</th></tr></thead><tbody>' +
            (warehouseTableRows || '<tr><td colspan="10" class="p-4 text-center text-slate-400">Belum ada data gudang.</td></tr>') + '</tbody></table></div>' +
            et('div', 'text-[10px] text-slate-500', '*Estimasi pallet dibulatkan per SKU/batch sesuai isi pallet master; batas beban adalah agregat kapasitas pallet dan bukan pengganti pemeriksaan berat tiap pallet secara fisik.')
          ) +
          et('div', 'bg-white rounded-2xl border p-5 space-y-3',
            et('div', '',
              et('h3', 'text-sm font-bold', 'SKU yang Belum Memiliki Berat per UoM') +
              et('p', 'text-[11px] text-slate-500 mt-1', 'Tambahkan berat bersih untuk satu unit UoM pada Master SKU agar occupancy berat dapat dihitung lengkap.')
            ) +
            '<div class="overflow-x-auto"><table class="w-full text-xs text-left"><thead><tr class="bg-slate-50"><th class="p-2">SKU</th><th class="p-2">Nama</th><th class="p-2">UoM</th><th class="p-2">Gudang</th><th class="p-2">Qty Stok</th></tr></thead><tbody>' +
            (missingWeightRows || '<tr><td colspan="5" class="p-4 text-center text-emerald-700">Semua SKU pada filter ini sudah memiliki data berat.</td></tr>') + '</tbody></table></div>'
          )
        );
      var activeTab = state.occupancyTab || 'map';
      var tabButton = function(id, label) {
        var selected = activeTab === id;
        return '<button type="button" onclick="setOccupancyTab(&quot;' + id + '&quot;)" class="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ' +
          (selected ? 'bg-blue-700 text-white' : 'bg-white border text-slate-600 hover:bg-slate-50') + '">' + label + '</button>';
      };
      c.innerHTML =
        et('div', 'space-y-4',
          et('div', 'bg-white rounded-2xl border p-5 space-y-4',
            et('div', 'flex flex-wrap justify-between items-center gap-2',
              et('div', '',
                et('h3', 'text-sm font-bold', 'Occupancy &amp; Kapasitas Gudang') +
                et('p', 'text-[11px] text-slate-500 mt-1', 'Peta rak, kalkulator luas, occupancy berbasis sistem, dan kalkulator occupancy mandiri.')
              ) +
                '<div class="flex flex-wrap gap-2 items-center">' + (activeTab === 'manual-occupancy' ? '' : '<select onchange="state.rackWhFilter=this.value;renderActiveModule();" class="px-3 py-1.5 rounded-xl border text-xs font-semibold bg-white">' + whOpts(wh) + C_TAG + 'select>') +
              '<button onclick="exportOccupancyExcel()" class="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">Unduh Excel' + C_TAG + 'button>' +
              '<button onclick="printOccupancyPdf()" class="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer">Unduh / Cetak PDF' + C_TAG + 'button></div>'
            ) +
            '<div class="flex flex-wrap gap-2">' + tabButton('map', 'Peta Rak') + tabButton('calculator', 'Kalkulator Luas') + tabButton('warehouse', 'Occupancy Gudang') + tabButton('manual-occupancy', 'Kalkulator Occupancy') + '</div>'
          ) +
          (activeTab === 'calculator' ? calculatorPanel : activeTab === 'warehouse' ? warehousePanel : activeTab === 'manual-occupancy' ? manualOccupancyPanel : mapPanel)
        );
      calcSpace();
      calculateManualOccupancy(false);
    }

    function getWarehouseSpaceEstimate() {
      var read = function(id, fallback) {
        var el = $(id);
        var value = el ? Number(el.value) : fallback;
        return isFinite(value) ? value : NaN;
      };
      var length = read('sp-length', 30);
      var width = read('sp-width', 20);
      var target = read('sp-target', 400);
      var palletLength = read('sp-pallet-length', 1.2);
      var palletWidth = read('sp-pallet-width', 1);
      var tiers = read('sp-tier', 4);
      var rackEfficiency = read('sp-efficiency', 45);
      var stagingPct = read('sp-staging', 20);
      var values = [length, width, target, palletLength, palletWidth, tiers, rackEfficiency, stagingPct];
      if (values.some(function(v) { return !isFinite(v); }) ||
        length <= 0 || width <= 0 || target <= 0 || palletLength <= 0 || palletWidth <= 0 ||
        Math.floor(target) !== target || tiers < 1 || tiers > 20 || Math.floor(tiers) !== tiers ||
        rackEfficiency <= 0 || rackEfficiency > 100 || Math.floor(rackEfficiency) !== rackEfficiency ||
        stagingPct < 0 || stagingPct > 90 || Math.floor(stagingPct) !== stagingPct) {
        return { error: 'Masukkan angka valid: dimensi dan ukuran pallet harus lebih dari 0, target pallet bilangan bulat, tier 1–20, utilisasi 1–100%, dan staging 0–90%.' };
      }
      var floorArea = length * width;
      var stagingArea = floorArea * stagingPct / 100;
      var availableArea = floorArea - stagingArea;
      var rackFootprintArea = availableArea * rackEfficiency / 100;
      var palletFootprint = palletLength * palletWidth;
      var floorPositions = Math.floor(rackFootprintArea / palletFootprint);
      var capacity = floorPositions * tiers;
      var targetFloorPositions = Math.ceil(target / tiers);
      var requiredRackFootprint = targetFloorPositions * palletFootprint;
      var requiredTotalArea = requiredRackFootprint / (rackEfficiency / 100) / (1 - stagingPct / 100);
      var requiredStorageArea = requiredRackFootprint / (rackEfficiency / 100);
      var targetFloorArea = Math.max(1, Math.ceil(requiredTotalArea));
      var targetLength = Math.ceil(Math.sqrt(targetFloorArea * length / width));
      var targetWidth = Math.ceil(targetFloorArea / targetLength);
      return {
        length: length, width: width, target: target, palletLength: palletLength, palletWidth: palletWidth,
        tiers: tiers, rackEfficiency: rackEfficiency, stagingPct: stagingPct,
        floorArea: floorArea, stagingArea: stagingArea, availableArea: availableArea,
        rackFootprintArea: rackFootprintArea, palletFootprint: palletFootprint,
        floorPositions: floorPositions, capacity: capacity,
        targetFloorPositions: targetFloorPositions, requiredRackFootprint: requiredRackFootprint,
        requiredStorageArea: requiredStorageArea, requiredTotalArea: requiredTotalArea,
        targetLength: targetLength, targetWidth: targetWidth
      };
    }

    function calcSpace() {
      var result = $('sp-res');
      var visual = $('sp-floorplan');
      if (!result) return;
      var space = Object.assign({}, state.spaceCalculator || {});
      [
        ['length', 'sp-length'],
        ['width', 'sp-width'],
        ['target', 'sp-target'],
        ['palletLength', 'sp-pallet-length'],
        ['palletWidth', 'sp-pallet-width'],
        ['tiers', 'sp-tier'],
        ['rackEfficiency', 'sp-efficiency'],
        ['stagingPct', 'sp-staging']
      ].forEach(function(field) {
        var input = $(field[1]);
        if (input) space[field[0]] = input.value;
      });
      state.spaceCalculator = space;
      var estimate = getWarehouseSpaceEstimate();
      if (estimate.error) {
        result.innerHTML = '<div class="font-semibold text-rose-300">' + esc(estimate.error) + '</div>';
        if (visual) visual.innerHTML = '';
        return;
      }
      var capacityPct = estimate.target ? Math.min(100, Math.round(estimate.capacity / estimate.target * 100)) : 0;
      var meetsTarget = estimate.capacity >= estimate.target;
      result.innerHTML =
        et('div', 'grid grid-cols-2 lg:grid-cols-4 gap-3',
          et('div', 'p-3 rounded-xl bg-white/10', et('div', 'text-[10px] text-slate-300', 'Luas Gudang Terukur') + et('div', 'text-xl font-extrabold mt-1', estimate.floorArea.toFixed(1) + ' m²') + et('div', 'text-[10px] text-slate-300 mt-1', estimate.length + ' m × ' + estimate.width + ' m')) +
          et('div', 'p-3 rounded-xl bg-white/10', et('div', 'text-[10px] text-slate-300', 'Estimasi Kapasitas Gudang') + et('div', 'text-xl font-extrabold mt-1 ' + (meetsTarget ? 'text-emerald-300' : 'text-amber-300'), estimate.capacity.toLocaleString('id-ID') + ' pallet') + et('div', 'text-[10px] text-slate-300 mt-1', estimate.floorPositions.toLocaleString('id-ID') + ' posisi lantai × ' + estimate.tiers + ' tier')) +
          et('div', 'p-3 rounded-xl bg-white/10', et('div', 'text-[10px] text-slate-300', 'Kebutuhan untuk Target') + et('div', 'text-xl font-extrabold mt-1', estimate.requiredTotalArea.toFixed(1) + ' m²') + et('div', 'text-[10px] text-slate-300 mt-1', 'Target ' + estimate.target.toLocaleString('id-ID') + ' pallet')) +
          et('div', 'p-3 rounded-xl ' + (meetsTarget ? 'bg-emerald-500/20' : 'bg-amber-500/20'), et('div', 'text-[10px] text-slate-200', 'Hasil terhadap Target') + et('div', 'text-xl font-extrabold mt-1', meetsTarget ? 'CUKUP' : 'KURANG ' + (estimate.target - estimate.capacity).toLocaleString('id-ID')) + et('div', 'text-[10px] text-slate-200 mt-1', 'Kapasitas tersedia ' + capacityPct + '% dari target'))
        ) +
        et('div', 'mt-3 pt-3 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-200',
          et('div', '', 'Area staging: <strong>' + estimate.stagingArea.toFixed(1) + ' m²</strong> (' + estimate.stagingPct + '%)') +
          et('div', '', 'Area bersih setelah staging: <strong>' + estimate.availableArea.toFixed(1) + ' m²</strong>') +
          et('div', '', 'Tapak rak efektif: <strong>' + estimate.rackFootprintArea.toFixed(1) + ' m²</strong> (' + estimate.rackEfficiency + '% area bersih)')
        );
      if (visual) {
        var svgWidth = 640, svgHeight = 220, margin = 12;
        var drawWidth = svgWidth - margin * 2, drawHeight = svgHeight - margin * 2;
        var storageWidth = drawWidth * (1 - estimate.stagingPct / 100);
        var rackWidth = storageWidth * estimate.rackEfficiency / 100;
        var aisleWidth = storageWidth - rackWidth;
        var stageWidth = drawWidth - storageWidth;
        visual.innerHTML =
          et('div', 'flex flex-wrap justify-between items-center gap-2 mb-3',
            et('div', 'text-xs font-bold text-slate-800', 'Visual Pembagian Luas Bangunan') +
            et('div', 'text-[10px] text-slate-500', 'Estimasi skematis — tidak menunjukkan layout rak sebenarnya')
          ) +
          '<svg viewBox="0 0 ' + svgWidth + ' ' + svgHeight + '" role="img" aria-label="Visual area rak, aisle dan staging" class="w-full h-auto rounded-xl">' +
          '<rect x="' + margin + '" y="' + margin + '" width="' + drawWidth + '" height="' + drawHeight + '" rx="12" fill="#e2e8f0" />' +
          '<rect x="' + margin + '" y="' + margin + '" width="' + rackWidth + '" height="' + drawHeight + '" rx="10" fill="#10b981" />' +
          '<rect x="' + (margin + rackWidth) + '" y="' + margin + '" width="' + aisleWidth + '" height="' + drawHeight + '" fill="#cbd5e1" />' +
          '<rect x="' + (margin + storageWidth) + '" y="' + margin + '" width="' + stageWidth + '" height="' + drawHeight + '" rx="10" fill="#fbbf24" />' +
          '<text x="' + (margin + rackWidth / 2) + '" y="' + (svgHeight / 2 - 7) + '" text-anchor="middle" fill="#064e3b" font-size="13" font-weight="700">Tapak Rak</text>' +
          '<text x="' + (margin + rackWidth / 2) + '" y="' + (svgHeight / 2 + 13) + '" text-anchor="middle" fill="#064e3b" font-size="12">' + estimate.rackFootprintArea.toFixed(1) + ' m²</text>' +
          '<text x="' + (margin + rackWidth + aisleWidth / 2) + '" y="' + (svgHeight / 2 - 7) + '" text-anchor="middle" fill="#334155" font-size="12" font-weight="700">Aisle / clearance</text>' +
          '<text x="' + (margin + rackWidth + aisleWidth / 2) + '" y="' + (svgHeight / 2 + 13) + '" text-anchor="middle" fill="#334155" font-size="11">' + (estimate.availableArea - estimate.rackFootprintArea).toFixed(1) + ' m²</text>' +
          '<text x="' + (margin + storageWidth + stageWidth / 2) + '" y="' + (svgHeight / 2 - 7) + '" text-anchor="middle" fill="#78350f" font-size="12" font-weight="700">Staging</text>' +
          '<text x="' + (margin + storageWidth + stageWidth / 2) + '" y="' + (svgHeight / 2 + 13) + '" text-anchor="middle" fill="#78350f" font-size="11">' + estimate.stagingArea.toFixed(1) + ' m²</text>' +
          '</svg>' +
          et('div', 'mt-2 text-[11px] text-slate-600', 'Untuk target ' + estimate.target.toLocaleString('id-ID') + ' pallet, estimasi luas minimum ' + estimate.requiredTotalArea.toFixed(1) + ' m²; contoh dimensi mendekati rasio bangunan saat ini: ' + estimate.targetLength + ' m × ' + estimate.targetWidth + ' m.');
      }
    }

    function exportOccupancyExcel() {
      if (typeof XLSX === 'undefined') {
        showToast('Ekspor Tidak Tersedia', 'Library Excel belum dimuat.', 'error');
        return;
      }
      var wh = state.rackWhFilter || 'ALL';
      var data = getWarehouseOccupancyData(wh);
      var estimate = getWarehouseSpaceEstimate();
      var manualOccupancy = getManualOccupancyResult();
      var warehouseRows = data.warehouses.map(function(item) {
        return {
          Gudang: item.name,
          Kode: item.code,
          Jumlah_Rak: item.rackCount,
          Kapasitas_Pallet: item.capacityPallets,
          Sumber_Kapasitas_Pallet: item.capacitySource,
          Estimasi_Pallet_Terisi: item.palletsUsed,
          Sisa_Pallet: item.palletsAvailable,
          Occupancy_Pallet_Persen: item.palletOccupancyPct === null ? '' : Number(item.palletOccupancyPct.toFixed(2)),
          Batas_Beban_per_Pallet_Kg: item.maxLoadKgPerPallet || '',
          Kapasitas_Berat_Ton: item.maxWeightKg ? Number((item.maxWeightKg / 1000).toFixed(3)) : '',
          Berat_Stok_Ton: item.missingWeightCount ? '' : Number((item.stockWeightKg / 1000).toFixed(3)),
          SKU_Berat_Belum_Lengkap: item.missingWeightCount,
          Occupancy_Berat_Persen: item.weightOccupancyPct === null ? '' : Number(item.weightOccupancyPct.toFixed(2)),
          Status: item.status
        };
      });
      var rackRows = data.racks.map(function(rack) {
        var capacity = Math.max(0, Number(rack.maxPallets) || 0);
        var used = data.rackPalletUsage[rack.code] || 0;
        var volumeCapacity = Number(rack.maxVolM3 || 4.5);
        var volumeUsed = data.inventory.filter(function(item) { return item.rackCode === rack.code; })
          .reduce(function(sum, item) { return sum + Number(item.qtyPcs || 0) * Number(item.unitVolM3 || 0.005); }, 0);
        return {
          Gudang: whName(rack.warehouseCategoryId),
          Rak: rack.code,
          Kapasitas_Pallet: capacity,
          Estimasi_Pallet_Terisi: used,
          Sisa_Pallet: Math.max(0, capacity - used),
          Occupancy_Pallet_Persen: capacity ? Number((used / capacity * 100).toFixed(2)) : '',
          Kapasitas_Volume_M3: volumeCapacity,
          Estimasi_Volume_Terisi_M3: Number(volumeUsed.toFixed(3)),
          Status: capacity && used > capacity ? 'MELEBIHI KAPASITAS' : used ? 'TERISI' : 'KOSONG'
        };
      });
      var calculatorRows = estimate.error ? [{ Status: 'Input kalkulator belum valid', Keterangan: estimate.error }] : [{
        Panjang_Gudang_M: estimate.length,
        Lebar_Gudang_M: estimate.width,
        Luas_Gudang_M2: Number(estimate.floorArea.toFixed(2)),
        Target_Pallet: estimate.target,
        Ukuran_Pallet_M: estimate.palletLength + ' x ' + estimate.palletWidth,
        Tier_Rak: estimate.tiers,
        Area_Staging_Persen: estimate.stagingPct,
        Utilisasi_Area_Rak_Persen: estimate.rackEfficiency,
        Area_Staging_M2: Number(estimate.stagingArea.toFixed(2)),
        Area_Tapak_Rak_M2: Number(estimate.rackFootprintArea.toFixed(2)),
        Estimasi_Kapasitas_Pallet: estimate.capacity,
        Luas_Minimum_Target_M2: Number(estimate.requiredTotalArea.toFixed(2)),
        Status: 'Estimasi'
      }];
      var manualOccupancyRows = manualOccupancy.error
        ? [{ Jenis: 'Input belum valid', Keterangan: manualOccupancy.error }]
        : manualOccupancy.rows.map(function(row) {
            return {
              Jenis: 'Per Gudang',
              Tanggal_Data: row.date,
              Gudang: row.warehouseName,
              Kapasitas_Pallet: row.capacityPallets,
              Terisi_Pallet: row.occupiedPallets,
              Occupancy_Gudang_Persen: Number(row.occupancyPct.toFixed(2))
            };
          }).concat([{
            Jenis: 'TOTAL SEMUA GUDANG',
            Tanggal_Data: '',
            Gudang: '',
            Kapasitas_Pallet: manualOccupancy.capacityPallets,
            Terisi_Pallet: manualOccupancy.occupiedPallets,
            Occupancy_Gudang_Persen: Number(manualOccupancy.occupancyPct.toFixed(2)),
            Pallet_Tersedia: manualOccupancy.availablePallets,
            Kelebihan_Kapasitas_Pallet: manualOccupancy.overCapacityPallets,
            Status: manualOccupancy.status
          }]);
      var manualOccupancyHistoryRows = getManualOccupancyHistoryRows();
      var missingRows = data.missingWeights.map(function(item) {
        return {
          SKU: item.sku,
          Nama: item.name,
          UoM: item.uom,
          Gudang: whName(item.warehouseId),
          Qty_Stok: item.quantity,
          Tindak_Lanjut: 'Isi berat per UoM di Master SKU'
        };
      });
      var workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(warehouseRows.length ? warehouseRows : [{ Keterangan: 'Tidak ada data gudang pada filter ini' }]), 'Occupancy_Gudang');
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rackRows.length ? rackRows : [{ Keterangan: 'Tidak ada rak pada filter ini' }]), 'Detail_Rak');
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(calculatorRows), 'Kalkulator_Luas');
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(manualOccupancyRows), 'Kalkulator_Occupancy');
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(manualOccupancyHistoryRows.length ? manualOccupancyHistoryRows : [{ Keterangan: 'Belum ada history kalkulator occupancy' }]), 'History_Occupancy');
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(missingRows.length ? missingRows : [{ Keterangan: 'Semua SKU sudah memiliki data berat' }]), 'SKU_Berat_Belum_Lengkap');
      XLSX.writeFile(workbook, 'Laporan_Occupancy_' + todayIso() + '.xlsx');
    }

    function printOccupancyPdf() {
      var wh = state.rackWhFilter || 'ALL';
      var data = getWarehouseOccupancyData(wh);
      var estimate = getWarehouseSpaceEstimate();
      var manualOccupancy = getManualOccupancyResult();
      var racks = data.racks;
      var rackRows = racks.map(function(rack) {
        var max = Math.max(0, Number(rack.maxPallets) || 0);
        var current = data.rackPalletUsage[rack.code] || 0;
        var pct = max ? Math.min(100, Math.round(current / max * 100)) : 0;
        var color = max && current > max ? '#e11d48' : (pct >= 85 ? '#f59e0b' : '#10b981');
        return '<tr><td>' + esc(rack.code) + '</td><td>' + esc(whName(rack.warehouseCategoryId)) + '</td><td>' + (max || 'Belum diatur') + '</td><td>' + current + '</td><td>' + (max ? Math.max(0, max - current) : '-') + '</td><td style="min-width:85px;"><div style="height:8px;background:#e2e8f0;border-radius:8px;overflow:hidden;"><div style="height:8px;width:' + pct + '%;background:' + color + ';"></div></div></td><td>' + (max && current > max ? 'MELEBIHI' : (current ? 'TERISI' : 'KOSONG')) + '</td></tr>';
      }).join('');
      var warehouseRows = data.warehouses.map(function(item) {
        var weightOccupancy = item.weightOccupancyPct === null
          ? (item.missingWeightCount ? 'SKU berat belum lengkap' : 'Atur kg/pallet')
          : item.weightOccupancyPct.toFixed(1) + '%';
        return '<tr><td>' + esc(item.name) + '</td><td>' + item.rackCount + '</td><td>' + (item.capacityPallets || '—') + '</td><td>' + item.palletsUsed + '</td><td>' + (item.palletOccupancyPct === null ? '—' : item.palletOccupancyPct.toFixed(1) + '%') + '</td><td>' + (item.maxLoadKgPerPallet || '—') + '</td><td>' + (item.maxWeightKg ? (item.maxWeightKg / 1000).toFixed(2) : '—') + '</td><td>' + (item.missingWeightCount ? 'Belum lengkap' : (item.stockWeightKg / 1000).toFixed(2)) + '</td><td>' + esc(weightOccupancy) + '</td><td>' + esc(item.status) + '</td></tr>';
      }).join('');
      var missingRows = data.missingWeights.map(function(item) {
        return '<tr><td>' + esc(item.sku) + '</td><td>' + esc(item.name) + '</td><td>' + esc(item.uom) + '</td><td>' + esc(whName(item.warehouseId)) + '</td><td>' + Number(item.quantity).toLocaleString('id-ID') + '</td></tr>';
      }).join('');
      var manualCurrentRows = manualOccupancy.error ? '' : manualOccupancy.rows.map(function(row) {
        return '<tr><td>' + esc(row.date || '—') + '</td><td>' + esc(row.warehouseName || 'Nama belum diisi') + '</td><td>' +
          row.capacityPallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '</td><td>' +
          row.occupiedPallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '</td><td>' +
          row.occupancyPct.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%</td></tr>';
      }).join('');
      var manualHistorySections = getManualOccupancyState().history.map(function(snapshot) {
        var savedAt = snapshot.savedAt ? new Date(snapshot.savedAt).toLocaleString('id-ID') : 'Waktu simpan tidak tersedia';
        var rows = (Array.isArray(snapshot.rows) ? snapshot.rows : []).map(function(row) {
          return '<tr><td>' + esc(row.date || '—') + '</td><td>' + esc(row.warehouseName || '—') + '</td><td>' +
            Number(row.capacityPallets || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '</td><td>' +
            Number(row.occupiedPallets || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '</td><td>' +
            Number(row.occupancyPct || 0).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%</td></tr>';
        }).join('');
        return '<div style="margin:10px 0;"><p><strong>Disimpan:</strong> ' + esc(savedAt) +
          ' | <strong>Total occupancy:</strong> ' + Number(snapshot.occupancyPct || 0).toLocaleString('id-ID', { maximumFractionDigits: 1 }) +
          '% (' + Number(snapshot.occupiedPallets || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' / ' +
          Number(snapshot.capacityPallets || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' pallet)</p>' +
          '<table class="doc-table" style="font-size:10px;"><thead><tr><th>Tanggal Data</th><th>Gudang</th><th>Kapasitas</th><th>Terisi</th><th>Occupancy</th></tr></thead><tbody>' +
          (rows || '<tr><td colspan="5">Tidak ada rincian gudang.</td></tr>') + '</tbody></table></div>';
      }).join('');
      var calculatorVisual = '';
      if (!estimate.error) {
        var svgWidth = 640, svgHeight = 220, margin = 12;
        var drawWidth = svgWidth - margin * 2, drawHeight = svgHeight - margin * 2;
        var storageWidth = drawWidth * (1 - estimate.stagingPct / 100);
        var rackWidth = storageWidth * estimate.rackEfficiency / 100;
        var aisleWidth = storageWidth - rackWidth;
        var stageWidth = drawWidth - storageWidth;
        calculatorVisual = '<svg viewBox="0 0 ' + svgWidth + ' ' + svgHeight + '" style="width:100%;height:auto;border:1px solid #cbd5e1;border-radius:10px;">' +
          '<rect x="' + margin + '" y="' + margin + '" width="' + drawWidth + '" height="' + drawHeight + '" rx="12" fill="#e2e8f0"/>' +
          '<rect x="' + margin + '" y="' + margin + '" width="' + rackWidth + '" height="' + drawHeight + '" rx="10" fill="#10b981"/>' +
          '<rect x="' + (margin + rackWidth) + '" y="' + margin + '" width="' + aisleWidth + '" height="' + drawHeight + '" fill="#cbd5e1"/>' +
          '<rect x="' + (margin + storageWidth) + '" y="' + margin + '" width="' + stageWidth + '" height="' + drawHeight + '" rx="10" fill="#fbbf24"/>' +
          '<text x="' + (margin + rackWidth / 2) + '" y="' + (svgHeight / 2) + '" text-anchor="middle" fill="#064e3b" font-size="13" font-weight="700">Tapak Rak ' + estimate.rackFootprintArea.toFixed(1) + ' m²</text>' +
          '<text x="' + (margin + rackWidth + aisleWidth / 2) + '" y="' + (svgHeight / 2) + '" text-anchor="middle" fill="#334155" font-size="12">Aisle / clearance</text>' +
          '<text x="' + (margin + storageWidth + stageWidth / 2) + '" y="' + (svgHeight / 2) + '" text-anchor="middle" fill="#78350f" font-size="12" font-weight="700">Staging ' + estimate.stagingArea.toFixed(1) + ' m²</text></svg>';
      }
      var calculatorSection = estimate.error
        ? '<p style="color:#b91c1c;">Kalkulator luas tidak disertakan karena input belum valid: ' + esc(estimate.error) + '</p>'
        : '<p>Target: ' + estimate.target + ' pallet | Ukuran pallet: ' + estimate.palletLength + ' × ' + estimate.palletWidth + ' m | Tier: ' + estimate.tiers + ' | Tapak rak: ' + estimate.rackEfficiency + '% area bersih | Staging: ' + estimate.stagingPct + '% luas bangunan</p>' +
          '<p>Luas lantai: <strong>' + estimate.floorArea.toFixed(1) + ' m²</strong> | Staging: ' + estimate.stagingArea.toFixed(1) + ' m² | Tapak rak tersedia: ' + estimate.rackFootprintArea.toFixed(1) + ' m² | Kapasitas perkiraan: <strong>' + estimate.capacity + ' pallet</strong> | Luas minimum target: <strong>' + estimate.requiredTotalArea.toFixed(1) + ' m²</strong></p>' +
          calculatorVisual;
      var manualOccupancySection = manualOccupancy.error
        ? '<p style="color:#b91c1c;">Kalkulator occupancy mandiri: ' + esc(manualOccupancy.error) + '</p>'
        : '<p>Kalkulator mandiri (tidak menggunakan data sistem): total kapasitas <strong>' + manualOccupancy.capacityPallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) +
          ' pallet</strong>, terisi <strong>' + manualOccupancy.occupiedPallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) +
          ' pallet</strong>, occupancy total <strong>' + manualOccupancy.occupancyPct.toLocaleString('id-ID', { maximumFractionDigits: 1 }) +
          '%</strong>, sisa <strong>' + manualOccupancy.availablePallets.toLocaleString('id-ID', { maximumFractionDigits: 2 }) +
          ' pallet</strong>. Status: ' + esc(manualOccupancy.status) + '.</p>' +
          '<table class="doc-table" style="font-size:10px;"><thead><tr><th>Tanggal Data</th><th>Gudang</th><th>Kapasitas</th><th>Terisi</th><th>Occupancy</th></tr></thead><tbody>' +
          manualCurrentRows + '</tbody></table>';
      var html = '<h1 style="font-size:20px;margin-bottom:4px;">LAPORAN OCCUPANCY &amp; LUAS GUDANG</h1>' +
        '<p style="color:#475569;margin-top:0;">Gudang: ' + esc(wh === 'ALL' ? 'Semua Gudang' : whName(wh)) + ' | Dicetak: ' + esc(todayIso()) + '</p>' +
        '<h2 style="font-size:15px;margin-top:16px;">Ringkasan Kapasitas per Gudang</h2>' +
        '<table class="doc-table" style="font-size:9px;"><thead><tr><th>Gudang</th><th>Rak</th><th>Kapasitas Pallet</th><th>Terisi*</th><th>Occupancy</th><th>Beban/Pallet (kg)</th><th>Kapasitas (ton)</th><th>Stok (ton)</th><th>Occupancy Berat</th><th>Status</th></tr></thead><tbody>' +
        (warehouseRows || '<tr><td colspan="10">Belum ada data gudang pada filter ini.</td></tr>') + '</tbody></table>' +
        '<p style="font-size:10px;color:#475569;">*Jumlah pallet adalah estimasi pembulatan per SKU/batch. Occupancy berat hanya tersedia jika semua SKU telah memiliki berat per UoM dan batas beban pallet sudah diatur.</p>' +
        '<h2 style="font-size:15px;margin-top:18px;">Kalkulator Luas &amp; Estimasi Kapasitas</h2>' + calculatorSection +
        '<h2 style="font-size:15px;margin-top:18px;">Kalkulator Occupancy Mandiri</h2>' + manualOccupancySection +
        '<h2 style="font-size:15px;margin-top:18px;">History Kalkulator Occupancy</h2>' +
        (manualHistorySections || '<p>Belum ada history kalkulator occupancy tersimpan.</p>') +
        '<h2 style="font-size:15px;margin-top:18px;">Peta Visual Kapasitas Rak (' + racks.length + ' rak)</h2>' +
        '<table class="doc-table" style="font-size:10px;"><thead><tr><th>Rak</th><th>Gudang</th><th>Kapasitas Pallet</th><th>Estimasi Terisi</th><th>Sisa</th><th>Visual</th><th>Status</th></tr></thead><tbody>' +
        (rackRows || '<tr><td colspan="7">Belum ada rak pada filter ini.</td></tr>') + '</tbody></table>' +
        '<h2 style="font-size:15px;margin-top:18px;">SKU Tanpa Data Berat</h2>' +
        '<table class="doc-table" style="font-size:10px;"><thead><tr><th>SKU</th><th>Nama</th><th>UoM</th><th>Gudang</th><th>Qty Stok</th></tr></thead><tbody>' +
        (missingRows || '<tr><td colspan="5">Semua SKU pada filter ini sudah memiliki data berat.</td></tr>') + '</tbody></table>' +
        '<p style="font-size:10px;color:#475569;">Batas berat merupakan agregat kapasitas pallet. Periksa distribusi dan batas beban tiap pallet secara fisik; kalkulator luas adalah estimasi perencanaan dan perlu diverifikasi terhadap aisle, pilar, clearance, serta aturan keselamatan.</p>';
      openPrintModal('Laporan Occupancy & Luas Gudang', html);
    }

    /* MOD-05: BONGKAR MUAT LENGKAP ASAL/TUJUAN, SKU & QTY */
    function getDockItems(bm) {
      if (Array.isArray(bm.items) && bm.items.length) {
        return bm.items.map(function(item) {
          return {
            sku: item.sku || '',
            skuName: item.skuName || item.name || '',
            qty: Number(item.qty !== undefined ? item.qty : item.koliQty) || 0,
            uom: item.uom || ''
          };
        });
      }
      return bm.sku ? [{
        sku: bm.sku,
        skuName: bm.skuName || '',
        qty: Number(bm.koliQty) || 0,
        uom: bm.uom || ''
      }] : [];
    }

    function dockItemsText(bm) {
      return getDockItems(bm).map(function(item) {
        return item.sku + ' ' + item.skuName + ' ' + item.qty + ' ' + item.uom;
      }).join(' ');
    }

    function exportDockRows(list) {
      return list.map(function(b) {
        var items = getDockItems(b);
        return {
          ID: b.id, Tanggal: b.date, Aktivitas: b.type, Gudang: whName(b.warehouseCategoryId),
          Dock: b.dockNo, Asal_Tujuan: b.originDestination || '-',
          Rincian_Muatan: items.map(function(item) { return item.sku + ' - ' + item.skuName + ' (' + item.qty + ' ' + item.uom + ')'; }).join('; '),
          Kode_SKU: b.sku || '-', Nama_SKU: b.skuName || '-', Qty: b.koliQty, UoM: b.uom,
          Ekspedisi: b.expedition, No_Polisi: b.plateNo, Sopir: b.driverName, PIC: b.teamName,
          Durasi_TAT_Menit: b.durationMins || 0, Status: b.status
        };
      });
    }

    function getFilteredDock() {
      var wh = state.dockWhFilter || 'ALL';
      var q = (state.dockSearch || '').toLowerCase();
      return state.bongkarMuat.filter(function(b) {
        return (wh === 'ALL' || b.warehouseCategoryId === wh) &&
          (!q || (b.id + ' ' + b.plateNo + ' ' + b.expedition + ' ' + (b.originDestination || '') + ' ' + dockItemsText(b) + ' ' + (b.teamName || '')).toLowerCase().indexOf(q) !== -1);
      });
    }

    function renderDock(c) {
      var wh = state.dockWhFilter || 'ALL';
      var list = getFilteredDock();
      var pg = paginateList(list, 'dock');
      var rows = pg.items.length === 0
        ? '<tr><td colspan="7" class="py-6 text-center text-slate-400">Belum ada antrean truk bongkar/muat.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pg.items.map(function(bm) {
            var act = bm.status === 'ANTRIAN'
              ? '<button onclick="advDock(\'' + bm.id + '\',\'PROSES\')" class="px-2 py-1 rounded bg-blue-700 text-white cursor-pointer">Mulai' + C_TAG + 'button>'
              : (bm.status === 'PROSES' ? '<button onclick="advDock(\'' + bm.id + '\',\'SELESAI\')" class="px-2 py-1 rounded bg-emerald-600 text-white cursor-pointer">Selesai' + C_TAG + 'button>' : '');
            var isIn = bm.type === 'UNLOADING_INBOUND';
            var cargoHtml = getDockItems(bm).map(function(item) {
              return et('div', 'py-0.5', '<strong>' + esc(item.sku || '-') + '</strong> - ' + esc(item.skuName || '-') +
                et('div', 'text-[11px] font-bold text-slate-700', esc(item.qty + ' ' + item.uom)));
            }).join('') || '-';
            return '<tr>' +
              et('td', 'py-2 font-mono-code font-bold', esc(bm.id) + et('div', 'text-[10px] ' + (isIn ? 'text-teal-700' : 'text-blue-700'), isIn ? 'UNLOADING (BONGKAR)' : 'LOADING (MUAT)')) +
              et('td', 'py-2', '<strong>' + esc(bm.originDestination || '-') + C_TAG + 'strong>' + et('div', 'text-[11px] text-slate-500', esc(whName(bm.warehouseCategoryId) + ' (' + bm.dockNo + ')'))) +
              et('td', 'py-2 font-mono-code', cargoHtml) +
              et('td', 'py-2', esc(bm.plateNo + ' - ' + bm.expedition) + et('div', 'text-[11px] text-slate-500', 'Sopir: ' + esc(bm.driverName) + ' | PIC: ' + esc(bm.teamName || '-'))) +
              et('td', 'py-2 font-mono-code', bm.durationMins ? (bm.durationMins + ' mnt') : '-') +
              et('td', 'py-2 font-bold', esc(bm.status)) +
              et('td', 'py-2 text-right space-x-1', act + (isSA() ? '<button onclick="delDock(\'' + bm.id + '\')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 cursor-pointer">Hapus' + C_TAG + 'button>' : '')) +
              C_TAG + 'tr>';
          }).join('');

      c.innerHTML = et('div', 'bg-white rounded-2xl border p-5 space-y-4',
        et('div', 'flex flex-wrap justify-between items-center gap-2',
          et('div', 'flex flex-wrap items-center gap-2',
            et('h3', 'text-sm font-bold', 'Log Bongkar Muat &amp; Loading Dock') +
            '<input value="' + esc(state.dockSearch || '') + '" oninput="state.dockSearch=this.value;pageMap.dock=1;renderActiveModule();" placeholder="Cari Asal/Tujuan, SKU, Plat..." class="px-3 py-1.5 rounded-xl border text-xs w-48" />' +
            '<select onchange="state.dockWhFilter=this.value;pageMap.dock=1;renderActiveModule();" class="px-3 py-1.5 rounded-xl border text-xs font-semibold bg-white">' + whOpts(wh) + C_TAG + 'select>'
          ) +
          et('div', 'flex gap-2',
            '<button onclick="exportExcel(exportDockRows(getFilteredDock()),\'Dock\',\'BongkarMuat_\'+todayIso()+\'.xlsx\')" class="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Excel' + C_TAG + 'button>' +
            '<button onclick="openDockModal()" class="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer">+ Catat Truk &amp; Muatan' + C_TAG + 'button>'
          )
        ) +
        et('div', 'overflow-x-auto',
          '<table class="w-full text-left text-xs"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>ID &amp; Aktivitas' + C_TAG + 'th><th>Asal / Tujuan &amp; Dock' + C_TAG + 'th><th>SKU &amp; Qty Muatan' + C_TAG + 'th><th>Armada &amp; PIC' + C_TAG + 'th><th>TAT' + C_TAG + 'th><th>Status' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>'
        ) + renderCompactPagination('dock', pg)
      );
    }

    function renderDockItemRows() {
      var container = $('bm-items-container');
      if (!container) return;
      if (!state.skuMaster.some(function(sku) { return !sku.archivedAt; })) {
        container.innerHTML = '<div class="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800">Master SKU masih kosong. Tambahkan SKU beserta UoM di menu Master SKU sebelum mencatat muatan.</div>';
        return;
      }
      var skuOptions = '<option value="">-- Pilih SKU --' + C_TAG + 'option>' +
        state.skuMaster.filter(function(s) { return !s.archivedAt; }).map(function(s) { return '<option value="' + esc(s.sku) + '">' + esc(s.sku + ' - ' + s.name) + C_TAG + 'option>'; }).join('');
      container.innerHTML = dockFormItems.map(function(item, index) {
        return '<div class="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(90px,1fr)_minmax(80px,0.7fr)_auto] gap-2 items-end rounded-xl border bg-slate-50 p-3">' +
          '<div><label class="block mb-1 font-semibold">SKU</label><select required onchange="pickDockSku(' + index + ',this.value)" class="w-full px-3 py-2 rounded-xl border bg-white font-mono-code">' +
          skuOptions.replace('value="' + esc(item.sku) + '"', 'value="' + esc(item.sku) + '" selected') +
          C_TAG + 'select></div>' +
          '<div><label class="block mb-1 font-semibold">Qty</label><input type="number" min="0.01" step="any" value="' + esc(item.qty) + '" oninput="updateDockItemQty(' + index + ',this.value)" required class="w-full px-3 py-2 rounded-xl border font-mono-code font-bold" /></div>' +
          '<div><label class="block mb-1 font-semibold">UoM (Master)</label><div class="w-full px-3 py-2 rounded-xl border bg-slate-100 font-mono-code">' + esc(item.uom || 'Otomatis') + '</div></div>' +
          '<button type="button" onclick="removeDockItemRow(' + index + ')" class="px-3 py-2 rounded-xl border bg-white text-rose-600 cursor-pointer" aria-label="Hapus SKU">Hapus</button>' +
          '</div>';
      }).join('');
    }

    function pickDockSku(index, code) {
      var master = state.skuMaster.find(function(s) { return s.sku === code; });
      dockFormItems[index] = master
        ? { sku: master.sku, skuName: master.name, qty: dockFormItems[index].qty || 1, uom: master.uom }
        : { sku: '', skuName: '', qty: dockFormItems[index].qty || 1, uom: '' };
      renderDockItemRows();
    }

    function updateDockItemQty(index, value) {
      if (dockFormItems[index]) dockFormItems[index].qty = value;
    }

    function addDockItemRow() {
      dockFormItems.push({ sku: '', skuName: '', qty: 1, uom: '' });
      renderDockItemRows();
    }

    function removeDockItemRow(index) {
      if (dockFormItems.length <= 1) {
        dockFormItems[0] = { sku: '', skuName: '', qty: 1, uom: '' };
      } else {
        dockFormItems.splice(index, 1);
      }
      renderDockItemRows();
    }

    function openDockModal() {
      dockFormItems = [{ sku: '', skuName: '', qty: 1, uom: '' }];
      var empOpts = '<option value="' + esc(getUser().name) + '">' + esc(getUser().name) + C_TAG + 'option>' +
        state.employees.filter(function(e) { return e.status === 'ACTIVE'; }).map(function(e) { return '<option value="' + esc(e.name) + '">' + esc(e.empCode + ' - ' + e.name) + C_TAG + 'option>'; }).join('');
      var html = '<form onsubmit="saveDock(event)" class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">' +
        et('div', '', '<label class="font-semibold">Jenis Aktivitas' + C_TAG + 'label><select id="bm-type" class="w-full px-3 py-2 rounded-xl border"><option value="UNLOADING_INBOUND">UNLOADING (Bongkar dari Supplier)' + C_TAG + 'option><option value="LOADING_OUTBOUND">LOADING (Muat ke Customer)' + C_TAG + 'option>' + C_TAG + 'select>') +
        et('div', '', '<label class="font-semibold">Gudang &amp; Dock' + C_TAG + 'label><div class="grid grid-cols-2 gap-1"><select id="bm-wh" class="px-2 py-2 rounded-xl border">' + whOpts('ALL', 'WH-ALL') + C_TAG + 'select><input id="bm-dock" value="DOCK-01" required placeholder="Kode dock" class="px-2 py-2 rounded-xl border font-mono-code" />' + C_TAG + 'div>') +
        et('div', 'md:col-span-2', '<label class="font-semibold">Asal Supplier / Tujuan Customer' + C_TAG + 'label><input id="bm-orig" required placeholder="Contoh: PT Bogasari / PT Mitra Distribusi Pangan" class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', 'md:col-span-2 rounded-2xl border border-blue-100 bg-blue-50/40 p-3 space-y-3',
          '<div class="flex flex-wrap items-center justify-between gap-2"><div><strong>Daftar SKU Muatan</strong><div class="text-[11px] text-slate-600">Pilih SKU dari Master Data. Nama dan UoM terisi otomatis.</div></div><button type="button" onclick="addDockItemRow()" class="px-3 py-2 rounded-xl bg-white border text-blue-700 font-semibold cursor-pointer">+ Tambah SKU</button></div>' +
          '<div id="bm-items-container" class="space-y-2"></div>') +
        et('div', '', '<label class="font-semibold">No. Polisi' + C_TAG + 'label><input id="bm-plate" required placeholder="B 9120 UXA" class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />') +
        et('div', '', '<label class="font-semibold">Ekspedisi' + C_TAG + 'label><input id="bm-exp" required class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', '', '<label class="font-semibold">Sopir' + C_TAG + 'label><input id="bm-drv" required class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', '', '<label class="font-semibold">Karyawan PIC' + C_TAG + 'label><select id="bm-pic" class="w-full px-3 py-2 rounded-xl border">' + empOpts + C_TAG + 'select>') +
        et('div', 'md:col-span-2 flex justify-end gap-2 pt-2', '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button><button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan Truk' + C_TAG + 'button>') +
        C_TAG + 'form>';
      openCrudModal('BONGKAR MUAT & DOCK', 'Catat satu aktivitas truk dengan beberapa SKU', html);
      renderDockItemRows();
    }

    function saveDock(e) {
      e.preventDefault();
      var items = dockFormItems.map(function(item) {
        var master = state.skuMaster.find(function(s) { return s.sku === item.sku; });
        var qty = Number(item.qty);
        if (!master || !isFinite(qty) || qty <= 0) return null;
        return { sku: master.sku, skuName: master.name, qty: qty, uom: master.uom };
      });
      if (!items.length || items.some(function(item) { return !item; })) {
        showToast('Input Muatan Tidak Valid', 'Pilih SKU dari Master Data dan isi qty lebih dari 0 untuk setiap baris.', 'error');
        return;
      }
      var firstItem = items[0];
      var plateNo = $('bm-plate').value.toUpperCase();
      state.bongkarMuat.unshift({
        id: 'BM-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), type: $('bm-type').value,
        dockNo: $('bm-dock').value, warehouseCategoryId: $('bm-wh').value === 'ALL' ? 'WH-ALL' : $('bm-wh').value,
        refDoc: 'REF-' + todayIso(), originDestination: $('bm-orig').value.trim(),
        items: items, sku: firstItem.sku, skuName: firstItem.skuName,
        expedition: $('bm-exp').value, plateNo: plateNo, driverName: $('bm-drv').value,
        koliQty: firstItem.qty, uom: firstItem.uom,
        teamName: $('bm-pic').value, gateInTime: nowTs().slice(11), startTime: '-', finishTime: '-',
        durationMins: null, status: 'ANTRIAN', notes: ''
      });
      addLog('Bongkar Muat', 'CREATE_DOCK', plateNo + ' - ' + items.map(function(item) { return item.sku; }).join(', '));
      dockFormItems = [];
      closeCrudModal();
      saveState(false, true);
      renderActiveModule();
    }

    function advDock(id, st) {
      var b = state.bongkarMuat.find(function(x) { return x.id === id; });
      if (!b) return;
      b.status = st;
      if (st === 'PROSES') {
        b.startTime = nowTs().slice(11);
        b._startMs = Date.now();
      } else if (st === 'SELESAI') {
        b.finishTime = nowTs().slice(11);
        if (b._startMs) {
          b.durationMins = Math.max(1, Math.round((Date.now() - b._startMs) / 60000));
        } else {
          b.durationMins = b.durationMins || 35;
        }
      }
      saveState(false, true);
      renderActiveModule();
    }
    function delDock(id) { state.bongkarMuat = state.bongkarMuat.filter(function(x) { return x.id !== id; }); saveState(false, true); renderActiveModule(); }

    /* MOD-20: GESERAN / TRANSFER ANTAR GUDANG + APPROVAL PENERIMA + TEMUAN KEPALA GUDANG */
    function canAccessWhTransferWarehouse(warehouseId) {
      var user = getUser();
      return Boolean(user && canAccessMenu(user, 'wh-transfer') &&
        (user.role === 'SUPER_ADMIN' || user.assignedWarehouse === 'WH-ALL' || user.assignedWarehouse === warehouseId));
    }

    function canReceiveWhTransfer(transfer) {
      return Boolean(transfer && canAccessWhTransferWarehouse(transfer.toWarehouseId));
    }

    function getWarehouseDisplayName(warehouseId) {
      if (!warehouseId) return '';
      if (warehouseId === 'WH-ALL') return 'Gudang Umum';
      var warehouse = state.warehouseCategories.find(function(item) { return item.id === warehouseId; });
      return warehouse ? warehouse.name : 'Gudang tidak dikenal';
    }

    function getWhTransferSkus(warehouseId) {
      var seen = {};
      return state.inventory.filter(function(item) {
        if (item.bucket !== 'AVAILABLE' || Number(item.qtyPcs) <= 0 ||
            item.warehouseCategoryId !== warehouseId || !canAccessWhTransferWarehouse(item.warehouseCategoryId) ||
            seen[item.sku]) return false;
        seen[item.sku] = true;
        return true;
      });
    }

    function getWhTransferSkuName(inventory) {
      var masterSku = state.skuMaster.find(function(item) { return item.sku === inventory.sku; });
      return (masterSku && masterSku.name) || inventory.name || inventory.sku;
    }

    function getWhTransferSourceWarehouseIds(availableInventory, user) {
      var ids = [];
      if (user && user.role === 'SUPER_ADMIN') {
        state.warehouseCategories.forEach(function(warehouse) {
          if (warehouse.id !== 'WH-ALL' && ids.indexOf(warehouse.id) === -1) ids.push(warehouse.id);
        });
      }
      availableInventory.forEach(function(item) {
        if (ids.indexOf(item.warehouseCategoryId) === -1) ids.push(item.warehouseCategoryId);
      });
      return ids;
    }

    function groupWhTransfersByWaybill(transfers) {
      var groups = [];
      var groupMap = Object.create(null);
      transfers.forEach(function(item) {
        var groupId = item.groupId || item.id;
        var group = groupMap[groupId];
        if (!group) {
          group = { id: groupId, items: [] };
          groupMap[groupId] = group;
          groups.push(group);
        }
        group.items.push(item);
      });
      return groups;
    }

    function updateWhTransferSource(warehouseId) {
      var nameInput = $('wt-from-wh-name');
      if (nameInput) nameInput.value = getWarehouseDisplayName(warehouseId);
      whTransferDraftSourceWarehouseId = warehouseId;
      whTransferDraftItems = [{ sku: '', inventoryId: '', qty: '1' }];
      renderWhTransferItems(warehouseId);
    }

    function renderWhTransferItems(warehouseId) {
      var container = $('wt-items-container');
      if (!container) return;
      var skuItems = getWhTransferSkus(warehouseId);
      container.innerHTML = whTransferDraftItems.map(function(draftItem, index) {
        var stocks = draftItem.sku ? state.inventory.filter(function(item) {
          return item.sku === draftItem.sku && item.warehouseCategoryId === warehouseId &&
            item.bucket === 'AVAILABLE' && Number(item.qtyPcs) > 0 &&
            canAccessWhTransferWarehouse(item.warehouseCategoryId);
        }) : [];
        var selectedInventory = stocks.find(function(item) { return item.id === draftItem.inventoryId; });
        var skuOptions = '<option value="" disabled' + (draftItem.sku ? '' : ' selected') + '>Pilih SKU...</option>' +
          skuItems.map(function(item) {
            return '<option value="' + esc(item.sku) + '"' + (item.sku === draftItem.sku ? ' selected' : '') + '>' + esc(getWhTransferSkuName(item)) + C_TAG + 'option>';
          }).join('');
        var stockOptions = '<option value="" disabled' + (draftItem.inventoryId ? '' : ' selected') + '>Pilih rak / batch...</option>' +
          stocks.map(function(item) {
            return '<option value="' + esc(item.id) + '"' + (item.id === draftItem.inventoryId ? ' selected' : '') + '>' +
              esc(item.rackCode + ' | Batch ' + (item.batchNo || '-') + ' | Stok ' + item.qtyPcs + ' ' + item.uom) + C_TAG + 'option>';
          }).join('');
        return '<div class="rounded-xl border bg-slate-50 p-3 space-y-2">' +
          '<div class="flex items-center justify-between"><strong>SKU ' + (index + 1) + '</strong><button type="button" onclick="removeWhTransferItemRow(' + index + ')" class="px-2 py-1 rounded border bg-white text-rose-600 cursor-pointer">Hapus</button></div>' +
          '<div><label class="block font-semibold">Nama SKU</label><select id="wt-sku-select-' + index + '" onchange="updateWhTransferItemSku(' + index + ',this.value)" required data-placeholder="Cari nama SKU..." class="w-full px-3 py-2 rounded-xl border bg-white font-mono-code mt-1">' + skuOptions + C_TAG + 'select></div>' +
          '<div class="text-[11px] text-slate-600">Kode: <span class="font-mono-code">' + esc(draftItem.sku || '-') + C_TAG + 'span>' +
            (draftItem.sku ? ' | ' + esc(getWhTransferSkuName({ sku: draftItem.sku })) : '') + C_TAG + 'div>' +
          '<div><label class="block font-semibold">Rak / Batch Tersedia</label><select id="wt-inv-' + index + '" onchange="updateWhTransferItemInventory(' + index + ',this.value)" required data-placeholder="Cari rak dan batch..." class="w-full px-3 py-2 rounded-xl border bg-white font-mono-code mt-1">' + stockOptions + C_TAG + 'select></div>' +
          '<div class="grid grid-cols-[1fr_auto] gap-2 items-end"><div><label class="block font-semibold">Qty Kirim</label><input id="wt-qty-' + index + '" type="number" min="1" step="any" value="' + esc(draftItem.qty) + '" oninput="updateWhTransferItemQty(' + index + ',this.value)" required class="w-full px-3 py-2 rounded-xl border bg-white font-mono-code font-bold mt-1" /></div>' +
          (selectedInventory ? '<div class="text-[10px] text-slate-500 pb-2">Maks: ' + esc(selectedInventory.qtyPcs + ' ' + selectedInventory.uom) + '</div>' : '') + C_TAG + 'div>' +
          '</div>';
      }).join('');
    }

    function updateWhTransferItemSku(index, sku) {
      var draftItem = whTransferDraftItems[index];
      if (!draftItem) return;
      draftItem.sku = sku;
      draftItem.inventoryId = '';
      renderWhTransferItems($('wt-from-wh') ? $('wt-from-wh').value : '');
    }

    function updateWhTransferItemInventory(index, inventoryId) {
      if (whTransferDraftItems[index]) whTransferDraftItems[index].inventoryId = inventoryId;
    }

    function updateWhTransferItemQty(index, value) {
      if (whTransferDraftItems[index]) whTransferDraftItems[index].qty = value;
    }

    function addWhTransferItemRow() {
      whTransferDraftItems.push({ sku: '', inventoryId: '', qty: '1' });
      renderWhTransferItems($('wt-from-wh') ? $('wt-from-wh').value : '');
    }

    function removeWhTransferItemRow(index) {
      if (whTransferDraftItems.length <= 1) {
        whTransferDraftItems[0] = { sku: '', inventoryId: '', qty: '1' };
      } else {
        whTransferDraftItems.splice(index, 1);
      }
      renderWhTransferItems($('wt-from-wh') ? $('wt-from-wh').value : '');
    }

    function renderWhTransfer(c) {
      var tab = state.whTrfTab || 'ALL';
      var q = (state.whTrfSearch || '').toLowerCase();
      var user = getUser();
      var canChooseSourceWarehouse = user && (user.role === 'SUPER_ADMIN' || user.assignedWarehouse === 'WH-ALL');
      var availInv = state.inventory.filter(function(i) {
        return i.bucket === 'AVAILABLE' && Number(i.qtyPcs) > 0 && canAccessWhTransferWarehouse(i.warehouseCategoryId);
      });
      var sourceWarehouseIds = getWhTransferSourceWarehouseIds(availInv, user);
      var sourceWarehouseId = canChooseSourceWarehouse
        ? (sourceWarehouseIds.indexOf(state.whTrfSourceWarehouse) !== -1 ? state.whTrfSourceWarehouse : '')
        : (user ? user.assignedWarehouse : '');
      if (whTransferDraftSourceWarehouseId !== sourceWarehouseId) {
        whTransferDraftSourceWarehouseId = sourceWarehouseId;
        whTransferDraftItems = [{ sku: '', inventoryId: '', qty: '1' }];
      }
      var sourceWarehouseOptions = sourceWarehouseIds.map(function(id) {
        return '<option value="' + esc(id) + '"' + (id === sourceWarehouseId ? ' selected' : '') + '>' + esc(getWarehouseDisplayName(id)) + C_TAG + 'option>';
      }).join('');
      var senderWarehouseField = canChooseSourceWarehouse
        ? et('div', '', '<label class="font-semibold">Gudang Pengirim' + C_TAG + 'label><select id="wt-from-wh" onchange="state.whTrfSourceWarehouse=this.value;updateWhTransferSource(this.value)" required class="w-full px-3 py-2 rounded-xl border"><option value=""' + (sourceWarehouseId ? '' : ' selected') + ' disabled>Pilih gudang asal...</option>' + sourceWarehouseOptions + C_TAG + 'select>')
        : et('div', '', '<label class="font-semibold">Gudang Pengirim' + C_TAG + 'label><input id="wt-from-wh-name" readonly value="' + esc(getWarehouseDisplayName(sourceWarehouseId)) + '" class="w-full px-3 py-2 rounded-xl border bg-slate-50" /><input id="wt-from-wh" type="hidden" value="' + esc(sourceWarehouseId) + '" />');
      var accessibleTransfers = state.warehouseTransfers.filter(function(item) {
        return canAccessWhTransferWarehouse(item.fromWarehouseId) || canAccessWhTransferWarehouse(item.toWarehouseId);
      });
      var transferGroups = groupWhTransfersByWaybill(accessibleTransfers);
      var list = transferGroups.filter(function(group) {
        var matchesTab = tab === 'ALL' || group.items.some(function(item) { return item.status === tab; });
        var searchText = group.id + ' ' + group.items.map(function(item) {
          return item.id + ' ' + item.sku + ' ' + item.skuName + ' ' + whName(item.fromWarehouseId) + ' ' + whName(item.toWarehouseId);
        }).join(' ');
        return matchesTab && (!q || searchText.toLowerCase().indexOf(q) !== -1);
      });
      var pg = paginateList(list, 'whTrf');
      var receiveTransfer = state.warehouseTransfers.find(function(t) {
        return t.status === 'PENDING_RECEIPT' &&
          (t.id === state.whTrfReceiveId || (t.groupId || t.id) === state.whTrfReceiveId);
      });
      if (receiveTransfer) {
        var receiveGroupId = receiveTransfer.groupId || receiveTransfer.id;
        state.whTrfReceiveId = receiveGroupId;
        var receiveItems = state.warehouseTransfers.filter(function(item) {
          return (item.groupId || item.id) === receiveGroupId && item.status === 'PENDING_RECEIPT';
        });
        if (Number(state.whTrfReceiveActiveIndex) >= receiveItems.length) state.whTrfReceiveActiveIndex = 0;
        renderWhTransferReceivePage(c, receiveItems);
        return;
      }
      if (state.whTrfReceiveId) state.whTrfReceiveId = '';

      var formHtml = availInv.length === 0
        ? et('p', 'text-slate-400', 'Belum ada stok tersedia untuk digeser antar gudang.')
        : '<form onsubmit="createWhTransfer(event)" class="space-y-2.5">' +
          renderRackScanControls('wh-transfer', 'Scan Rak Asal') +
          senderWarehouseField +
          et('div', 'space-y-2', '<div id="wt-items-container"></div><button type="button" onclick="addWhTransferItemRow()" class="w-full px-3 py-2 rounded-xl border bg-white text-blue-700 font-semibold cursor-pointer">+ Tambah SKU</button>') +
          et('div', '', '<label class="font-semibold">Gudang Penerima (Tujuan)' + C_TAG + 'label><select id="wt-towh" class="w-full px-3 py-2 rounded-xl border">' +
            '<option value="" selected disabled>Pilih gudang penerima...</option>' +
            state.warehouseCategories.filter(function(w) { return w.id !== 'WH-ALL'; }).map(function(w) { return '<option value="' + esc(w.id) + '">' + esc(w.code + ' - ' + w.name) + C_TAG + 'option>'; }).join('') +
            C_TAG + 'select>') +
          '<button type="submit" class="w-full py-2.5 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Kirim Geseran Antar Gudang' + C_TAG + 'button>' +
          C_TAG + 'form>';

      var rows = pg.items.length === 0
        ? '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada transaksi geseran antar gudang.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pg.items.map(function(group) {
            var firstItem = group.items[0];
            var pendingItems = group.items.filter(function(item) { return item.status === 'PENDING_RECEIPT'; });
            var discrepancyItems = group.items.filter(function(item) { return item.status === 'DISCREPANCY_REVIEW'; });
            var actions = [];
            if (pendingItems.length) {
              actions.push(canReceiveWhTransfer(pendingItems[0])
                ? '<button onclick="openApproveWhTrfModal(\'' + pendingItems[0].id + '\')" class="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Terima Surat Jalan (' + pendingItems.length + ' SKU)' + C_TAG + 'button>'
                : et('span', 'text-[10px] text-slate-400', 'Menunggu gudang tujuan'));
            }
            if (canApproveWh()) {
              discrepancyItems.forEach(function(item) {
                actions.push('<button onclick="openResolveTrfFindingModal(\'' + item.id + '\')" class="px-2.5 py-1 rounded bg-rose-600 text-white font-semibold cursor-pointer">Selesaikan ' + esc(item.sku) + C_TAG + 'button>');
              });
            }
            var skuRows = group.items.map(function(item) {
              return et('div', 'py-0.5', esc(item.sku + ' - ' + item.skuName));
            }).join('');
            var qtyRows = group.items.map(function(item) {
              var received = item.qtyReceived !== null && item.qtyReceived !== undefined ? ' | Terima: ' + item.qtyReceived : '';
              var discrepancy = Number(item.discrepancyQty || 0);
              var difference = discrepancy !== 0
                ? et('div', 'text-rose-600 font-bold', 'Selisih: ' + (discrepancy > 0 ? '+' : '') + discrepancy + ' ' + esc(item.uom))
                : '';
              return et('div', 'py-0.5', esc(item.sku + ' | Kirim: ' + item.qtySent + ' ' + item.uom + received) + difference);
            }).join('');
            var statusRows = group.items.map(function(item) {
              var badgeClass = item.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' : (item.status === 'DISCREPANCY_REVIEW' ? 'bg-rose-100 text-rose-800' : 'bg-amber-50 text-amber-800');
              return et('div', 'py-0.5', esc(item.sku) + ' ' + et('span', 'px-2 py-0.5 rounded font-mono-code font-bold text-[10px] ' + badgeClass, esc(item.status)) +
                (item.resolutionNotes ? et('div', 'text-[10px] text-slate-500 mt-0.5', esc(item.resolutionNotes)) : '') +
                (item.status === 'DISCREPANCY_REVIEW' || hasWhTransferEvidence(item, 'sender') || hasWhTransferEvidence(item, 'receiver') ? renderWhTransferEvidenceStatus(item) : ''));
            }).join('');
            var rackRows = group.items.map(function(item) {
              return et('div', 'font-mono-code text-[10px]', esc(item.sku + ': ' + item.fromRackCode + ' -> ' + formatRackAllocationsText(item.receiverAllocations, item.toRackCode || 'Menunggu rak penerima')));
            }).join('');
            return '<tr>' +
              et('td', 'py-2 font-mono-code font-bold', esc(group.id) + et('div', 'font-sans font-normal text-slate-500', esc(firstItem.date + ' | ' + group.items.length + ' SKU'))) +
              et('td', 'py-2', '<strong>' + esc(whName(firstItem.fromWarehouseId)) + C_TAG + 'strong> &rarr; <strong>' + esc(whName(firstItem.toWarehouseId)) + C_TAG + 'strong>' + rackRows) +
              et('td', 'py-2 font-mono-code font-bold', skuRows) +
              et('td', 'py-2 font-mono-code', qtyRows) +
              et('td', 'py-2', statusRows) +
              et('td', 'py-2 text-right space-y-1',
                '<button onclick="printWhTransferSj(\'' + firstItem.id + '\')" class="px-2 py-1 rounded bg-slate-800 text-white cursor-pointer">Cetak Surat Jalan' + C_TAG + 'button>' +
                actions.join('') + (isSA() ? '<button onclick="delWhTrf(\'' + group.id + '\')" class="px-2 py-1 rounded bg-slate-100 text-rose-600 cursor-pointer">Hapus SJ' + C_TAG + 'button>' : '')) +
              C_TAG + 'tr>';
          }).join('');

      c.innerHTML = et('div', 'grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs',
        et('div', 'lg:col-span-4 bg-white rounded-2xl border p-5 space-y-3',
          et('h3', 'text-sm font-bold', 'Buat Geseran Antar Gudang') + formHtml
        ) +
        et('div', 'lg:col-span-8 bg-white rounded-2xl border p-5 space-y-3',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', 'flex flex-wrap gap-1.5',
              ['ALL', 'PENDING_RECEIPT', 'DISCREPANCY_REVIEW', 'COMPLETED'].map(function(st) {
                var lbl = st === 'ALL' ? 'Semua' : (st === 'PENDING_RECEIPT' ? 'Menunggu Terima' : (st === 'DISCREPANCY_REVIEW' ? 'Temuan Selisih' : 'Selesai'));
                return '<button onclick="state.whTrfTab=\'' + st + '\';pageMap.whTrf=1;renderActiveModule();" class="px-3 py-1.5 rounded-xl font-semibold cursor-pointer ' + (tab === st ? 'bg-blue-700 text-white' : 'bg-slate-100') + '">' + lbl + C_TAG + 'button>';
              }).join('')
            ) +
            '<input value="' + esc(state.whTrfSearch || '') + '" oninput="state.whTrfSearch=this.value;pageMap.whTrf=1;renderActiveModule();" placeholder="Cari ID / SKU / Gudang..." class="px-3 py-1.5 rounded-xl border w-44" />'
          ) +
          et('div', 'overflow-x-auto',
            '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>No. Transfer' + C_TAG + 'th><th>Asal &rarr; Tujuan' + C_TAG + 'th><th>SKU' + C_TAG + 'th><th>Qty Kirim/Terima' + C_TAG + 'th><th>Status' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>'
          ) + renderCompactPagination('whTrf', pg)
        )
      );
      renderWhTransferItems(sourceWarehouseId);
    }

    function canUploadWhTransferEvidence(t, side) {
      var u = getUser();
      if (!t || !u || ['sender', 'receiver'].indexOf(side) === -1) return false;
      if (u.role === 'SUPER_ADMIN' || u.role === 'KEPALA_GUDANG') return true;
      var targetWarehouse = side === 'sender' ? t.fromWarehouseId : t.toWarehouseId;
      return u.assignedWarehouse === 'WH-ALL' || u.assignedWarehouse === targetWarehouse;
    }

    function renderWhTransferEvidenceSide(t, side) {
      var isSender = side === 'sender';
      var field = isSender ? 'senderEvidence' : 'receiverEvidence';
      var label = isSender ? 'Bukti Pengiriman' : 'Bukti Penerimaan';
      var evidence = t[field];
      var url = hasWhTransferEvidence(t, side) ? evidence.dataUrl : '';
      if (url) {
        return et('div', 'flex items-center gap-1 mt-1',
          '<a href="' + esc(url) + '" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-[10px] text-blue-700 underline"><img src="' + esc(url) + '" alt="' + label + '" class="w-7 h-7 rounded object-cover border" />' + label + C_TAG + 'a>' +
          et('span', 'text-[9px] text-slate-500', esc((evidence.uploadedBy || '-') + ' | ' + (evidence.uploadedAt || '')))
        );
      }
      if (t.status !== 'DISCREPANCY_REVIEW') return '';
      if (!canUploadWhTransferEvidence(t, side)) {
        return et('div', 'text-[10px] text-amber-700 mt-1', label + ': menunggu gudang ' + (isSender ? 'pengirim' : 'penerima'));
      }
      return '<label class="inline-flex items-center mt-1 px-2 py-1 rounded bg-white border text-[10px] font-semibold cursor-pointer">' + label +
        '<input type="file" accept="image/*" onchange="uploadWhTransferEvidence(event,\'' + esc(t.id) + '\',\'' + side + '\')" class="hidden" /></label>';
    }

    function renderWhTransferEvidenceStatus(t) {
      return et('div', 'mt-1.5 p-1.5 rounded bg-rose-50/70 border border-rose-100',
        et('div', 'text-[10px] font-bold text-rose-800', t.status === 'DISCREPANCY_REVIEW' ? 'Bukti wajib dari kedua gudang sebelum penyelesaian' : 'Lampiran bukti transfer') +
        renderWhTransferEvidenceSide(t, 'sender') +
        renderWhTransferEvidenceSide(t, 'receiver')
      );
    }

    function hasWhTransferEvidence(t, side) {
      var field = side === 'sender' ? 'senderEvidence' : 'receiverEvidence';
      var evidence = t && t[field];
      return Boolean(evidence && typeof evidence.dataUrl === 'string' && /^data:image\/(?:jpeg|png|webp);base64,/i.test(evidence.dataUrl));
    }

    function renderWhTransferReceivePage(c, items) {
      if (!items.length || items.some(function(item) { return !canReceiveWhTransfer(item); })) {
        state.whTrfReceiveId = '';
        showToast('Tidak Diizinkan', 'Penerimaan hanya tersedia untuk akun yang memiliki akses transfer dan ditugaskan ke gudang tujuan.', 'error');
        renderWhTransfer(c);
        return;
      }
      var firstItem = items[0];
      var groupId = firstItem.groupId || firstItem.id;
      var receiveTitle = groupId + (Number(firstItem.groupLineCount) > 1 ? ' (' + items.length + ' SKU menunggu diterima)' : '');
      var receiverRacks = getRackOptionsForWarehouse(firstItem.toWarehouseId);
      var scanTargetOptions = items.map(function(item, index) {
        return '<option value="' + index + '"' + (index === Number(state.whTrfReceiveActiveIndex || 0) ? ' selected' : '') + '>' +
          esc(item.sku + ' - ' + item.skuName) + C_TAG + 'option>';
      }).join('');
      var receiveItemRows = items.map(function(item, index) {
        return et('div', 'rounded-xl border bg-slate-50 p-3 space-y-2',
          et('div', 'font-semibold', esc(item.sku + ' - ' + item.skuName)) +
          et('div', 'text-[11px] text-slate-600', 'Rak asal: ' + esc(item.fromRackCode) + ' | Batch: ' + esc(item.batchNo || '-') + ' | Dikirim: ' + esc(item.qtySent + ' ' + item.uom)) +
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' +
            '<div><label class="font-semibold">Jumlah Fisik yang Diterima</label><input id="wt-recqty-' + index + '" type="number" min="0" step="any" value="' + esc(item.qtySent) + '" oninput="updateWhTransferReceiveDifference(this.value,' + Number(item.qtySent) + ',\'wt-rec-proof-hint-' + index + '\');syncSingleRackAllocation(\'wt-rec-racks-' + index + '\',this.value)" required class="w-full px-3 py-2 rounded-xl border font-mono-code font-bold mt-1" /><div id="wt-rec-proof-hint-' + index + '" class="text-[10px] text-slate-500 mt-1">Jika qty berbeda dari Surat Jalan, bukti penerimaan wajib dilampirkan.</div></div>' +
            '<div class="md:col-span-2"><label class="font-semibold">Pembagian Qty ke Rak Penerimaan</label>' +
              (receiverRacks.length
                ? renderRackAllocationEditor('wt-rec-racks-' + index, receiverRacks, { firstSelectId: 'wt-recrack-' + index, initialQty: item.qtySent })
                : '<div class="p-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700">Belum ada rak untuk gudang penerima.</div>') +
              '<div class="text-[10px] text-slate-500 mt-1">Jumlah pembagian harus sama dengan qty fisik diterima. Jika qty lebih dari Surat Jalan, kelebihannya masuk QUARANTINE pada rak sesuai urutan baris.</div></div>' +
          C_TAG + 'div>'
        );
      }).join('');
      c.innerHTML = et('div', 'max-w-3xl mx-auto bg-white rounded-2xl border p-5 md:p-7 space-y-5 text-xs',
        et('div', 'flex flex-wrap items-center justify-between gap-3 border-b pb-4',
          et('div', '',
            et('div', 'text-[10px] font-mono-code font-bold text-emerald-700', 'PENERIMAAN GESERAN GUDANG') +
            et('h2', 'text-lg font-bold text-slate-900 mt-1', 'Terima Surat Jalan ' + esc(receiveTitle))
          ) +
          '<button type="button" onclick="state.whTrfReceiveId=\'\';renderActiveModule();" class="px-4 py-2 rounded-xl border bg-slate-50 font-semibold cursor-pointer">&larr; Kembali ke Daftar' + C_TAG + 'button>'
        ) +
        et('div', 'p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-1.5',
          '<div>Surat Jalan: <strong class="font-mono-code">' + esc(firstItem.sjNo || ('SJ-' + groupId)) + '</strong></div>' +
          '<div>Gudang: <strong>' + esc(whName(firstItem.fromWarehouseId)) + '</strong> &rarr; <strong>' + esc(whName(firstItem.toWarehouseId)) + '</strong></div>' +
          '<div>' + items.length + ' SKU menunggu penerimaan dalam surat jalan ini.</div>'
        ) +
        '<form onsubmit="approveWhTransfer(event,\'' + groupId + '\')" class="space-y-4">' +
          '<div class="space-y-2">' + receiveItemRows + C_TAG + 'div>' +
          et('div', '', '<label class="font-semibold">SKU tujuan pemindaian rak</label><select id="wt-recscan-target" onchange="state.whTrfReceiveActiveIndex=Number(this.value)" class="w-full px-3 py-2 rounded-xl border mt-1">' + scanTargetOptions + C_TAG + 'select>') +
          renderRackScanControls('wh-transfer-receive', 'Scan Rak Penerimaan') +
          et('div', 'p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900',
            'Jika jumlah salah satu SKU berbeda, lampirkan satu bukti foto untuk seluruh baris yang selisih. Baris selisih masuk TEMUAN dan akan ditinjau Kepala Gudang.'
          ) +
          et('div', '', '<label class="font-semibold">Bukti Penerimaan (wajib jika ada selisih)' + C_TAG + 'label><input id="wt-rec-proof" type="file" accept="image/*" class="w-full px-3 py-2 rounded-xl border bg-white mt-1" />') +
          et('div', 'flex justify-end gap-2 pt-2',
            '<button type="button" onclick="state.whTrfReceiveId=\'\';renderActiveModule();" class="px-4 py-2 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button>' +
            '<button type="submit" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer">Konfirmasi Semua SKU' + C_TAG + 'button>'
          ) +
        C_TAG + 'form>'
      );
    }

    function printWhTransferSj(id) {
      var t = state.warehouseTransfers.find(function(x) { return x.id === id || (x.groupId || x.id) === id; });
      if (!t) return;
      var sjNo = t.sjNo || ('SJ-' + t.id);
      var groupId = t.groupId || t.id;
      var groupItems = state.warehouseTransfers.filter(function(item) { return (item.groupId || item.id) === groupId; });
      var receivedItem = groupItems.find(function(item) { return item.receivedBy; });
      var itemRows = groupItems.map(function(item, index) {
        return         '<tr><td>' + (index + 1) + '</td><td>' + esc(item.sku + ' - ' + item.skuName) + '</td><td>' +
        esc(item.fromRackCode) + '</td><td>' + esc((item.batchNo || '-') + ' / ' + (item.expiryDate || '-')) +
        '</td><td style="font-family:monospace;font-weight:700;">' + esc(item.qtySent + ' ' + item.uom) +
        '</td><td>' + esc(formatRackAllocationsText(item.receiverAllocations, item.toRackCode || 'Ditentukan saat penerimaan')) + '</td><td>' +
          esc(item.qtyReceived !== null && item.qtyReceived !== undefined ? item.qtyReceived + ' ' + item.uom : item.status) + '</td></tr>';
      }).join('');
      var html = docHeaderHtml('SURAT JALAN GESERAN ANTAR GUDANG', 'No: ' + sjNo + ' | Transfer: ' + groupId) +
        '<table class="doc-table" style="font-size:12px;margin-bottom:14px;"><tbody>' +
        '<tr><td style="width:160px;font-weight:700;">Tanggal</td><td>' + esc(t.date) + '</td></tr>' +
        '<tr><td style="font-weight:700;">Gudang Pengirim</td><td>' + esc(whName(t.fromWarehouseId)) + '</td></tr>' +
        '<tr><td style="font-weight:700;">Gudang Penerima</td><td>' + esc(whName(t.toWarehouseId)) + '</td></tr>' +
        '</tbody></table><table class="doc-table" style="font-size:11px;margin-bottom:14px;"><thead><tr><th>No.</th><th>SKU / Nama</th><th>Rak Asal</th><th>Batch / Expired</th><th>Qty Kirim</th><th>Rak Tujuan</th><th>Qty Terima / Status</th></tr></thead><tbody>' +
        itemRows + '</tbody></table>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:42px;text-align:center;font-size:11px;">' +
        '<div>Gudang Pengirim<div style="margin-top:46px;border-top:1.5px solid #0f172a;padding-top:4px;font-weight:700;">' + esc(t.sentBy || '( ........................ )') + '</div></div>' +
        '<div>Pengemudi<div style="margin-top:46px;border-top:1.5px solid #0f172a;padding-top:4px;font-weight:700;">( ........................ )</div></div>' +
        '<div>Gudang Penerima<div style="margin-top:46px;border-top:1.5px solid #0f172a;padding-top:4px;font-weight:700;">' + esc(receivedItem ? receivedItem.receivedBy : '( ........................ )') + '</div></div>' +
        C_TAG + 'div>';
      openPrintModal('Surat Jalan Geseran ' + sjNo, html);
    }

    function createWhTransfer(e) {
      e.preventDefault();
      var fromWh = $('wt-from-wh').value;
      var toWh = $('wt-towh').value;
      if (!fromWh) { showToast('Gagal', 'Pilih gudang pengirim.', 'error'); return; }
      if (!toWh) { showToast('Gagal', 'Pilih gudang penerima tujuan.', 'error'); return; }
      if (!state.warehouseCategories.some(function(warehouse) { return warehouse.id === toWh; })) { showToast('Gagal', 'Gudang penerima tidak valid.', 'error'); return; }
      if (fromWh === toWh) { showToast('Gagal', 'Gudang penerima harus berbeda dari gudang asal.', 'error'); return; }
      if (!canAccessWhTransferWarehouse(fromWh)) { showToast('Tidak Diizinkan', 'Akun ini tidak memiliki akses ke gudang asal.', 'error'); return; }
      var selectedLines = whTransferDraftItems.map(function(draftItem) {
        var inventory = state.inventory.find(function(item) { return item.id === draftItem.inventoryId; });
        return { draft: draftItem, inventory: inventory, qty: Number(draftItem.qty) };
      });
      if (!selectedLines.length || selectedLines.some(function(line) {
        return !line.draft.sku || !line.inventory || line.inventory.sku !== line.draft.sku ||
          line.inventory.warehouseCategoryId !== fromWh || line.inventory.bucket !== 'AVAILABLE' ||
          !isFinite(line.qty) || line.qty <= 0 || line.qty > Number(line.inventory.qtyPcs);
      })) {
        showToast('Input SKU Tidak Valid', 'Pilih nama SKU, rak/batch, dan qty yang valid untuk setiap baris.', 'error');
        return;
      }
      var selectedInventoryIds = selectedLines.map(function(line) { return line.inventory.id; });
      if (selectedInventoryIds.some(function(id, index) { return selectedInventoryIds.indexOf(id) !== index; })) {
        showToast('Stok Dipilih Ganda', 'Pilih satu baris per stok rak/batch. Untuk SKU yang sama, pilih rak atau batch yang berbeda.', 'error');
        return;
      }
      var user = getUser();
      var groupId = 'WHT-' + Math.floor(10000 + Math.random() * 89999);
      var sjNo = 'SJ-' + groupId;
      var transferRecords = selectedLines.map(function(line, index) {
        var inv = line.inventory;
        var qty = line.qty;
        inv.qtyPcs = Number(inv.qtyPcs) - qty;
        var id = selectedLines.length === 1 ? groupId : groupId + '-' + String(index + 1).padStart(2, '0');
        return {
          id: id, groupId: groupId, groupLineIndex: index + 1, groupLineCount: selectedLines.length,
          sjNo: sjNo, date: todayIso(), fromWarehouseId: fromWh, toWarehouseId: toWh,
          fromRackCode: inv.rackCode, toRackCode: '', inventoryId: inv.id, sku: inv.sku, skuName: getWhTransferSkuName(inv),
          uom: inv.uom, batchNo: inv.batchNo, expiryDate: inv.expiryDate, unitPrice: exactNum(inv.unitPrice, 0),
          qtySent: qty, qtyReceived: null, discrepancyQty: 0, status: 'PENDING_RECEIPT',
          sentBy: user.name, receivedBy: '', receivedAt: '', resolutionType: '', resolutionNotes: '', resolvedBy: '', resolvedAt: ''
        };
      });
      state.warehouseTransfers = transferRecords.concat(state.warehouseTransfers);
      transferRecords.forEach(function(transfer) {
        state.ledger.unshift({
          id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(),
          type: 'WH_TRANSFER_OUT', sku: transfer.sku, batchNo: transfer.batchNo,
          rackCode: transfer.fromRackCode, delta: -transfer.qtySent, refDoc: transfer.id, actor: user.name
        });
      });
      cleanEmptyInventory();
      whTransferDraftItems = [{ sku: '', inventoryId: '', qty: '1' }];
      whTransferDraftSourceWarehouseId = fromWh;
      var skuSummary = transferRecords.map(function(transfer) { return transfer.sku; }).join(', ');
      pushNotif(['SUPER_ADMIN', 'KEPALA_GUDANG', 'ADMIN_LOGISTIK', 'STAFF_GUDANG'], 'Geseran Masuk: ' + groupId, transferRecords.length + ' SKU (' + skuSummary + ') dikirim ke ' + whName(toWh), 'wh-transfer', 'blue');
      addLog('Transfer Gudang', 'SEND_WH_TRF', groupId + ' (' + skuSummary + ')');
      saveState(false, true);
      renderApp();
    }

    function openApproveWhTrfModal(id) {
      var t = state.warehouseTransfers.find(function(x) { return x.id === id; });
      if (!t || t.status !== 'PENDING_RECEIPT') return;
      if (!canReceiveWhTransfer(t)) {
        showToast('Tidak Diizinkan', 'Penerimaan hanya tersedia untuk akun yang memiliki akses transfer dan ditugaskan ke gudang tujuan.', 'error');
        return;
      }
      state.whTrfReceiveId = t.groupId || t.id;
      state.whTrfReceiveActiveIndex = 0;
      renderActiveModule();
    }

    function updateWhTransferReceiveDifference(value, sentQty, hintId) {
      var hint = $(hintId || 'wt-rec-proof-hint');
      if (!hint) return;
      var receivedQty = Number(value);
      var hasQty = String(value).trim() !== '' && isFinite(receivedQty) && receivedQty >= 0;
      var diff = hasQty ? receivedQty - Number(sentQty) : 0;
      hint.textContent = hasQty && diff !== 0
        ? 'Selisih ' + (diff > 0 ? '+' : '') + diff + '. Wajib unggah foto bukti penerimaan untuk masuk ke Temuan.'
        : 'Jika qty berbeda dari Surat Jalan, bukti penerimaan wajib dilampirkan.';
      hint.className = 'text-[10px] mt-1 ' + (hasQty && diff !== 0 ? 'text-rose-700 font-semibold' : 'text-slate-500');
    }

    function compressWhTransferEvidence(file) {
      return new Promise(function(resolve, reject) {
        if (!file || !/^image\//i.test(file.type)) {
          reject(new Error('Pilih file gambar sebagai bukti.'));
          return;
        }
        if (file.size > 8 * 1024 * 1024) {
          reject(new Error('Ukuran foto bukti maksimal 8 MB.'));
          return;
        }
        var reader = new FileReader();
        reader.onerror = function() { reject(new Error('File bukti tidak dapat dibaca.')); };
        reader.onload = function(e) {
          var img = new Image();
          img.onerror = function() { reject(new Error('File bukti bukan gambar yang valid.')); };
          img.onload = function() {
            try {
              var canvas = document.createElement('canvas');
              var scale = Math.min(1, 960 / img.width, 960 / img.height);
              canvas.width = Math.max(1, Math.round(img.width * scale));
              canvas.height = Math.max(1, Math.round(img.height * scale));
              var ctx = canvas.getContext('2d');
              if (!ctx) {
                reject(new Error('Browser tidak dapat memproses foto bukti.'));
                return;
              }
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              resolve(canvas.toDataURL('image/jpeg', 0.68));
            } catch (err) {
              reject(new Error('Foto bukti gagal diproses.'));
            }
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    function createWhTransferInventory(t, qty, bucket, rackCode) {
      if (qty <= 0) return;
      var m = state.skuMaster.find(function(s) { return s.sku === t.sku; });
      var cat = m ? m.materialCategory : (t.sku.indexOf('PM') === 0 ? 'PACKAGING_MATERIAL' : 'RAW_MATERIAL');
      state.inventory.unshift({
        id: 'INV-' + Math.floor(1000 + Math.random() * 8999), transferId: t.id,
        sku: t.sku, name: t.skuName, materialCategory: cat, warehouseCategoryId: t.toWarehouseId,
        uom: t.uom, batchNo: t.batchNo, rackCode: rackCode || t.toRackCode, qtyPcs: qty,
        pcsPerBox: 1, boxesPerPallet: 40, unitVolM3: 0.005, unitPrice: t.unitPrice,
        bucket: bucket, receivedDate: todayIso(), expiryDate: t.expiryDate || '2027-12-31'
      });
    }

    function finishWhTransferReceipt(receiptLines, proof) {
      if (!receiptLines.length || receiptLines.some(function(line) {
        return !line.transfer || line.transfer.status !== 'PENDING_RECEIPT' || !canReceiveWhTransfer(line.transfer);
      })) {
        showToast('Tidak Diizinkan', 'Penerimaan hanya tersedia untuk akun yang memiliki akses transfer dan ditugaskan ke gudang tujuan.', 'error');
        return;
      }
      var discrepancies = [];
      receiptLines.forEach(function(line) {
        var t = line.transfer;
        var recQty = line.recQty;
        var diff = recQty - Number(t.qtySent);
        var matchedQty = Math.min(recQty, Number(t.qtySent));
        var excessQty = Math.max(0, diff);
        t.qtyReceived = recQty;
        t.discrepancyQty = diff;
        t.receivedBy = getUser().name;
        t.receivedAt = nowTs();
        t.receiverAllocations = line.receiverAllocations;
        t.toRackCode = line.receiverAllocations.length ? line.receiverAllocations[0].rackCode : '';
        t.findingStockHeld = excessQty > 0;
        if (proof && (diff !== 0 || receiptLines.length === 1)) t.receiverEvidence = proof;
        var availableRemaining = matchedQty;
        line.receiverAllocations.forEach(function(allocation) {
          var availableQty = Math.min(Number(allocation.qty), availableRemaining);
          var excessAtRack = Number(allocation.qty) - availableQty;
          if (availableQty > 0) {
            createWhTransferInventory(t, availableQty, 'AVAILABLE', allocation.rackCode);
            state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'WH_TRANSFER_IN', sku: t.sku, batchNo: t.batchNo, rackCode: allocation.rackCode, delta: +availableQty, refDoc: t.id, actor: getUser().name });
            availableRemaining -= availableQty;
          }
          if (excessAtRack > 0) {
            createWhTransferInventory(t, excessAtRack, 'QUARANTINE', allocation.rackCode);
            state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'WH_TRANSFER_IN_FINDING', sku: t.sku, batchNo: t.batchNo, rackCode: allocation.rackCode, delta: +excessAtRack, refDoc: t.id, actor: getUser().name });
          }
        });
        if (diff === 0) {
          t.status = 'COMPLETED';
        } else {
          t.status = 'DISCREPANCY_REVIEW';
          discrepancies.push({ transfer: t, diff: diff });
        }
      });
      var groupId = receiptLines[0].transfer.groupId || receiptLines[0].transfer.id;
      if (discrepancies.length) {
        var discrepancySummary = discrepancies.map(function(item) {
          return item.transfer.sku + ' ' + (item.diff > 0 ? '+' : '') + item.diff + ' ' + item.transfer.uom;
        }).join('; ');
        pushNotif(['SUPER_ADMIN', 'KEPALA_GUDANG'], 'TEMUAN Selisih Transfer: ' + groupId, discrepancySummary + '. Menunggu bukti kedua gudang dan review Kepala Gudang.', 'wh-transfer', 'rose');
        showToast('Penerimaan Disimpan dengan Temuan', discrepancies.length + ' SKU memiliki selisih dan masuk Temuan Kepala Gudang.', 'warning');
      } else {
        showToast('Surat Jalan Selesai', 'Semua SKU diterima utuh di ' + whName(receiptLines[0].transfer.toWarehouseId), 'success');
      }
      addLog('Transfer Gudang', 'APPROVE_WH_TRF', groupId + ' menerima ' + receiptLines.length + ' SKU' + (discrepancies.length ? ' dengan ' + discrepancies.length + ' temuan' : ''));
      state.whTrfReceiveId = '';
      state.whTrfReceiveActiveIndex = 0;
      saveState(false, true);
      renderApp();
    }

    function approveWhTransfer(e, id) {
      e.preventDefault();
      var items = state.warehouseTransfers.filter(function(item) {
        return (item.groupId || item.id) === id && item.status === 'PENDING_RECEIPT';
      });
      if (!items.length) return;
      if (items.some(function(item) { return !canReceiveWhTransfer(item); })) {
        showToast('Tidak Diizinkan', 'Konfirmasi penerimaan hanya dapat dilakukan oleh pengguna gudang penerima.', 'error');
        return;
      }
      var receiptLines = items.map(function(item, index) {
        var recQty = Number($('wt-recqty-' + index).value);
        var allocationResult = recQty === 0
          ? { valid: true, allocations: [] }
          : collectRackAllocations('wt-rec-racks-' + index, recQty, item.toWarehouseId);
        return {
          transfer: item,
          recQty: recQty,
          receiverRack: allocationResult.valid && allocationResult.allocations.length ? allocationResult.allocations[0].rackCode : '',
          receiverAllocations: allocationResult.valid ? allocationResult.allocations : [],
          allocationError: allocationResult.valid ? '' : allocationResult.error
        };
      });
      if (receiptLines.some(function(line) { return !isFinite(line.recQty) || line.recQty < 0; })) {
        showToast('Gagal', 'Qty fisik yang diterima harus valid untuk setiap SKU.', 'error');
        return;
      }
      if (receiptLines.some(function(line) { return line.allocationError; })) {
        showToast('Pembagian Rak Tidak Valid', receiptLines.find(function(line) { return line.allocationError; }).allocationError, 'error');
        return;
      }
      var hasDiscrepancy = receiptLines.some(function(line) {
        return line.recQty !== Number(line.transfer.qtySent);
      });
      var input = $('wt-rec-proof');
      var proofFile = input && input.files && input.files[0];
      if (hasDiscrepancy && !proofFile && receiptLines.some(function(line) {
        return line.recQty !== Number(line.transfer.qtySent) && !line.transfer.receiverEvidence;
      })) {
        showToast('Bukti Penerimaan Wajib', 'Lampirkan satu foto bukti penerimaan untuk baris yang selisih sebelum mengonfirmasi surat jalan.', 'error');
        return;
      }
      if (!proofFile) {
        finishWhTransferReceipt(receiptLines, null);
        return;
      }
      var submitButton = e.submitter || e.target.querySelector('button[type="submit"]');
      if (submitButton) { submitButton.disabled = true; submitButton.textContent = 'Memproses Bukti...'; }
      compressWhTransferEvidence(proofFile).then(function(dataUrl) {
        finishWhTransferReceipt(receiptLines, {
          dataUrl: dataUrl, fileName: proofFile.name, uploadedBy: getUser().name, uploadedAt: nowTs()
        });
      }).catch(function(err) {
        if (submitButton) { submitButton.disabled = false; submitButton.textContent = 'Konfirmasi Semua SKU'; }
        showToast('Bukti Gagal Diproses', err.message || 'Foto bukti tidak dapat diproses.', 'error');
      });
    }

    function uploadWhTransferEvidence(e, id, side) {
      var t = state.warehouseTransfers.find(function(x) { return x.id === id; });
      if (!t || t.status !== 'DISCREPANCY_REVIEW' || ['sender', 'receiver'].indexOf(side) === -1) return;
      if (!canUploadWhTransferEvidence(t, side)) {
        showToast('Tidak Diizinkan', 'Bukti hanya dapat diunggah oleh gudang terkait atau Kepala Gudang.', 'error');
        return;
      }
      var field = side === 'sender' ? 'senderEvidence' : 'receiverEvidence';
      if (t[field] && t[field].dataUrl) {
        showToast('Bukti Sudah Ada', 'Bukti ' + (side === 'sender' ? 'pengiriman' : 'penerimaan') + ' sudah terlampir.', 'warning');
        return;
      }
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var input = e.target;
      input.disabled = true;
      compressWhTransferEvidence(file).then(function(dataUrl) {
        t[field] = { dataUrl: dataUrl, fileName: file.name, uploadedBy: getUser().name, uploadedAt: nowTs() };
        addLog('Transfer Gudang', 'UPLOAD_WH_TRF_EVIDENCE', t.id + ' ' + side + ' | ' + file.name);
        saveState(false, true);
        showToast('Bukti Tersimpan', 'Bukti ' + (side === 'sender' ? 'pengiriman' : 'penerimaan') + ' berhasil dilampirkan.', 'success');
        renderActiveModule();
      }).catch(function(err) {
        input.disabled = false;
        showToast('Bukti Gagal Diproses', err.message || 'Foto bukti tidak dapat diproses.', 'error');
      });
    }

    function openResolveTrfFindingModal(id) {
      var t = state.warehouseTransfers.find(function(x) { return x.id === id; });
      if (!t || t.status !== 'DISCREPANCY_REVIEW' || !canApproveWh()) return;
      if (!hasWhTransferEvidence(t, 'sender') || !hasWhTransferEvidence(t, 'receiver')) {
        showToast('Bukti Belum Lengkap', 'Gudang pengirim dan penerima harus melampirkan bukti sebelum temuan dapat disahkan.', 'warning');
        return;
      }
      var isSurplus = Number(t.discrepancyQty) > 0;
      var isHeldSurplus = isSurplus && t.findingStockHeld;
      var resolutionOptions = isSurplus
        ? '<option value="ALLOCATE_TO_RECEIVER">1. Sahkan jumlah fisik diterima di gudang penerima</option>' +
          (isHeldSurplus ? '<option value="RETURN_TO_SENDER">2. Kembalikan selisih fisik ke gudang pengirim (setelah barang benar-benar dikirim balik)</option>' : '') +
          '<option value="REVISE_SYSTEM_SYNC">3. Sinkronkan saldo berdasarkan pemeriksaan fisik</option>'
        : '<option value="ALLOCATE_TO_RECEIVER">1. Sahkan jumlah fisik diterima; kekurangan tetap tercatat sebagai temuan</option>' +
          '<option value="REVISE_SYSTEM_SYNC">2. Sinkronkan saldo berdasarkan pemeriksaan fisik tanpa mengembalikan stok</option>';
      var html = '<form onsubmit="resolveWhTransferFinding(event,\'' + id + '\')" class="space-y-3 text-xs">' +
        et('div', 'p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900',
          '<strong>TEMUAN SELISIH TRANSFER ' + esc(t.id) + C_TAG + 'strong><br/>SKU: <strong>' + esc(t.sku + ' - ' + t.skuName) + C_TAG + 'strong><br/>Qty Dikirim: <strong>' + t.qtySent + C_TAG + 'strong> | Qty Diterima: <strong>' + t.qtyReceived + C_TAG + 'strong> | Selisih: <strong>' + (t.discrepancyQty > 0 ? '+' : '') + t.discrepancyQty + ' ' + esc(t.uom) + C_TAG + 'strong>') +
        et('div', 'p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900',
          'Bukti pengiriman dan penerimaan sudah lengkap. Selisih tidak dikembalikan ke stok pengirim kecuali Kepala Gudang menyetujui pengembalian fisik dan qty selisih memang lebih.') +
        et('div', '', '<label class="font-semibold">Keputusan Penyelesaian Kepala Gudang' + C_TAG + 'label>' +
          '<select id="wt-res-type" class="w-full px-3 py-2.5 rounded-xl border font-semibold mt-1">' +
            resolutionOptions +
          C_TAG + 'select>') +
        et('div', '', '<label class="font-semibold">Catatan Berita Acara Kepala Gudang' + C_TAG + 'label><input id="wt-res-note" required placeholder="Jelaskan hasil investigasi selisih..." class="w-full px-3 py-2 rounded-xl border mt-1" />') +
        et('div', 'flex justify-end gap-2', '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button><button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Sahkan Penyelesaian' + C_TAG + 'button>') +
        C_TAG + 'form>';
      openCrudModal('PENYELESAIAN TEMUAN KEPALA GUDANG', 'Audit Selisih ' + t.id, html);
    }

    function resolveWhTransferFinding(e, id) {
      e.preventDefault();
      var t = state.warehouseTransfers.find(function(x) { return x.id === id; });
      if (!t || t.status !== 'DISCREPANCY_REVIEW' || !canApproveWh()) return;
      if (!hasWhTransferEvidence(t, 'sender') || !hasWhTransferEvidence(t, 'receiver')) {
        showToast('Bukti Belum Lengkap', 'Gudang pengirim dan penerima harus melampirkan bukti sebelum temuan dapat disahkan.', 'error');
        return;
      }
      var mode = $('wt-res-type').value;
      var note = $('wt-res-note').value.trim();
      var diff = Number(t.discrepancyQty);
      var absDiff = Math.abs(diff);
      var allowedModes = diff > 0
        ? ['ALLOCATE_TO_RECEIVER', 'REVISE_SYSTEM_SYNC'].concat(t.findingStockHeld ? ['RETURN_TO_SENDER'] : [])
        : ['ALLOCATE_TO_RECEIVER', 'REVISE_SYSTEM_SYNC'];
      if (allowedModes.indexOf(mode) === -1) {
        showToast('Keputusan Tidak Valid', 'Pengembalian stok hanya berlaku untuk selisih lebih yang ditahan dan telah dikirim balik secara fisik.', 'error');
        return;
      }
      var m = state.skuMaster.find(function(s) { return s.sku === t.sku; });
      var cat = m ? m.materialCategory : (t.sku.indexOf('PM') === 0 ? 'PACKAGING_MATERIAL' : 'RAW_MATERIAL');
      if (diff > 0 && t.findingStockHeld) {
        var heldStocks = state.inventory.filter(function(i) {
          return i.transferId === t.id && i.warehouseCategoryId === t.toWarehouseId && i.bucket === 'QUARANTINE';
        });
        var heldQty = heldStocks.reduce(function(total, i) { return total + Number(i.qtyPcs || 0); }, 0);
        if (heldQty < absDiff) {
          showToast('Stok Temuan Tidak Ditemukan', 'Qty selisih yang ditahan tidak ditemukan. Periksa stok transfer sebelum menyelesaikan temuan.', 'error');
          return;
        }
        if (mode === 'RETURN_TO_SENDER') {
          var qtyToReturn = absDiff;
          heldStocks.forEach(function(heldStock) {
            if (qtyToReturn <= 0) return;
            var returnedQty = Math.min(Number(heldStock.qtyPcs), qtyToReturn);
            heldStock.qtyPcs = Number(heldStock.qtyPcs) - returnedQty;
            qtyToReturn -= returnedQty;
            state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'WH_TRF_FINDING_RTN_OUT', sku: t.sku, batchNo: t.batchNo, rackCode: heldStock.rackCode, delta: -returnedQty, refDoc: t.id, actor: getUser().name });
          });
          state.inventory.unshift({
            id: 'INV-' + Math.floor(1000 + Math.random() * 8999), sku: t.sku, name: t.skuName, materialCategory: cat,
            warehouseCategoryId: t.fromWarehouseId, uom: t.uom, batchNo: t.batchNo, rackCode: t.fromRackCode,
            qtyPcs: absDiff, pcsPerBox: 1, boxesPerPallet: 40, unitVolM3: 0.005, unitPrice: t.unitPrice,
            bucket: 'AVAILABLE', receivedDate: todayIso(), expiryDate: t.expiryDate || '2027-12-31'
          });
          state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'WH_TRF_FINDING_RTN_IN', sku: t.sku, batchNo: t.batchNo, rackCode: t.fromRackCode, delta: +absDiff, refDoc: t.id, actor: getUser().name });
        } else {
          heldStocks.forEach(function(heldStock) { heldStock.bucket = 'AVAILABLE'; });
        }
      }
      cleanEmptyInventory();
      state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'WH_TRF_FINDING_REVISE', sku: t.sku, batchNo: t.batchNo, rackCode: t.toRackCode, delta: 0, refDoc: t.id, actor: getUser().name });
      t.status = 'COMPLETED';
      t.resolutionType = mode;
      t.resolutionNotes = mode + ': ' + note + (diff < 0 ? ' | Kekurangan ' + absDiff + ' ' + t.uom + ' tidak dikembalikan ke stok pengirim.' : '');
      t.resolvedBy = getUser().name;
      t.resolvedAt = nowTs();
      addLog('Transfer Gudang', 'RESOLVE_FINDING', t.id + ' -> ' + mode);
      closeCrudModal();
      saveState(false, true);
      showToast('Temuan Selesai', 'Selisih transfer ' + t.id + ' telah diselesaikan Kepala Gudang.', 'success');
      renderApp();
    }
    function delWhTrf(id) {
      var transfer = state.warehouseTransfers.find(function(item) {
        return item.id === id || (item.groupId || item.id) === id;
      });
      if (!transfer) return;
      var groupId = transfer.groupId || transfer.id;
      state.warehouseTransfers = state.warehouseTransfers.filter(function(item) {
        return (item.groupId || item.id) !== groupId;
      });
      saveState(false, true);
      renderActiveModule();
    }
