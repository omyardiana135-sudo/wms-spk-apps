
    var VENDOR_EVALUATION_CRITERIA = {
      BARANG: [
        { name: 'Jumlah barang sesuai pesanan', weight: 15, metric: 'quantity', inputFields: [{ key: 'orderedQty', label: 'Qty di PO', type: 'number' }, { key: 'receivedQty', label: 'Qty diterima', type: 'number' }], indicator: 'Persentase kesesuaian jumlah barang yang diterima dibandingkan dengan jumlah dalam PO.', formula: 'Jumlah Barang Diterima / Jumlah Barang dalam PO × 100%', scores: { 100: '100% sesuai pesanan', 80: '98% – kurang dari 100%', 60: '95% – kurang dari 98%', 40: '90% – kurang dari 95%', 20: 'Kurang dari 90%' } },
        { name: 'Waktu pengiriman', weight: 20, metric: 'deliveryDelay', inputFields: [{ key: 'lateDays', label: 'Hari keterlambatan (0 jika tepat waktu/lebih awal)', type: 'number', step: '0.1' }], indicator: 'Persentase pengiriman yang diterima tepat waktu sesuai tanggal kedatangan yang telah disepakati.', formula: 'Waktu kedatangan dibandingkan dengan ETA dari supplier', scores: { 100: 'Datang lebih awal atau tepat waktu', 80: 'Terlambat maksimal 1 hari', 60: 'Terlambat lebih dari 1–2 hari', 40: 'Terlambat lebih dari 2–3 hari', 20: 'Terlambat lebih dari 3 hari' } },
        { name: 'Mutu barang', weight: 20, metric: 'quality', inputFields: [{ key: 'totalReceived', label: 'Total barang diterima', type: 'number' }, { key: 'rejectedQty', label: 'Jumlah barang reject', type: 'number' }], indicator: 'Persentase barang yang memenuhi spesifikasi dan standar kualitas perusahaan.', formula: 'Jumlah Barang Reject / Total Barang Diterima × 100%', scores: { 100: 'Reject 0% – 0,5%', 80: 'Reject lebih dari 0,5% – 1,5%', 60: 'Reject lebih dari 1,5% – 3%', 40: 'Reject lebih dari 3% – 5%', 20: 'Reject lebih dari 5%' } },
        { name: 'Harga barang', weight: 20, metric: 'price', inputFields: [{ key: 'previousPrice', label: 'Harga sebelumnya', type: 'number' }, { key: 'currentPrice', label: 'Harga sekarang', type: 'number' }], indicator: 'Persentase kenaikan atau penurunan harga pembelian dibandingkan pembelian sebelumnya dengan spesifikasi dan kondisi setara.', formula: '(Harga Sekarang - Harga Sebelumnya) / Harga Sebelumnya × 100%', scores: { 100: 'Harga sama atau lebih rendah', 80: 'Naik maksimal 2%', 60: 'Naik lebih dari 2–5%', 40: 'Naik lebih dari 5–10%', 20: 'Naik lebih dari 10%' } },
        { name: 'Kemudahan retur barang', weight: 10, metric: 'returns', inputFields: [{ key: 'responseDays', label: 'Hari sampai respons', type: 'number', step: '0.1' }, { key: 'resolutionDays', label: 'Hari sampai retur/penggantian selesai', type: 'number', step: '0.1' }], indicator: 'Kecepatan respons dan penyelesaian proses retur atau penggantian barang yang tidak sesuai.', scores: { 100: 'Respons maksimal 1 hari kerja, penyelesaian maksimal 3 hari kerja', 80: 'Respons maksimal 2 hari kerja, penyelesaian maksimal 5 hari kerja', 60: 'Respons maksimal 3 hari kerja, penyelesaian maksimal 7 hari kerja', 40: 'Respons maksimal 5 hari kerja, penyelesaian maksimal 10 hari kerja', 20: 'Respons lebih dari 5 hari kerja atau tidak ada penyelesaian yang jelas' } },
        { name: 'Garansi', weight: 10, metric: 'warranty', inputFields: [{ key: 'warrantyStatus', label: 'Kesesuaian ketentuan garansi', type: 'select', options: [{ value: 'COMPLIANT', label: 'Sesuai/melebihi kontrak' }, { value: 'LIMITED', label: 'Terbatas atau klaim sering terlambat' }, { value: 'NONCOMPLIANT', label: 'Tidak memenuhi/menolak klaim' }] }, { key: 'claimDays', label: 'Hari penanganan klaim (jika ada)', type: 'number', step: '0.1' }], indicator: 'Pemenuhan ketentuan garansi, kecepatan penanganan klaim, dan tanggung jawab supplier atas kerusakan barang.', scores: { 100: 'Garansi sesuai/melebihi kontrak dan klaim ditangani maksimal 3 hari kerja', 80: 'Garansi sesuai kontrak dan klaim ditangani maksimal 5 hari kerja', 60: 'Garansi sesuai kontrak tetapi klaim ditangani maksimal 7 hari kerja', 40: 'Garansi terbatas atau klaim sering terlambat', 20: 'Tidak memenuhi ketentuan garansi atau menolak klaim yang menjadi tanggung jawabnya' } },
        { name: 'Kelengkapan dokumentasi (Sertifikat, BAST, Garansi, dll)', weight: 5, metric: 'documents', inputFields: [{ key: 'completeDocs', label: 'Dokumen lengkap dan benar', type: 'number' }, { key: 'requiredDocs', label: 'Total dokumen wajib', type: 'number' }], indicator: 'Kelengkapan dan ketepatan dokumen yang wajib diserahkan supplier.', formula: 'Jumlah dokumen lengkap dan benar / jumlah dokumen yang diwajibkan × 100%', scores: { 100: '100% lengkap dan benar', 80: '95% – kurang dari 100%', 60: '90% – kurang dari 95%', 40: '80% – kurang dari 90%', 20: 'Kurang dari 80%' } }
      ],
      JASA: [
        { name: 'Spek pekerjaan sesuai pesanan', weight: 20, metric: 'manual' },
        { name: 'Komitmen waktu penyelesaian pekerjaan', weight: 20, metric: 'manual' },
        { name: 'Hasil pekerjaan', weight: 20, metric: 'manual' },
        { name: 'Harga jasa', weight: 25, metric: 'manual' },
        { name: 'Komitmen pelayanan tindak lanjut hasil komplain', weight: 15, metric: 'manual' }
      ]
    };

    var pendingVendorImport = null;

    function getVendorEvaluationCriteria(category) {
      return VENDOR_EVALUATION_CRITERIA[category] || [];
    }

    function getVendorEvaluationPeriod() {
      var today = todayIso();
      if (!state.vendorEvaluationPeriodMode) state.vendorEvaluationPeriodMode = 'month';
      if (!state.vendorEvaluationPeriodMonth) state.vendorEvaluationPeriodMonth = today.slice(0, 7);
      if (!state.vendorEvaluationPeriodFrom) state.vendorEvaluationPeriodFrom = today.slice(0, 8) + '01';
      if (!state.vendorEvaluationPeriodTo) state.vendorEvaluationPeriodTo = today;
      if (state.vendorEvaluationPeriodMode === 'month') {
        var parts = state.vendorEvaluationPeriodMonth.split('-');
        var year = Number(parts[0]);
        var month = Number(parts[1]);
        var lastDay = new Date(year, month, 0).getDate();
        return { from: state.vendorEvaluationPeriodMonth + '-01', to: state.vendorEvaluationPeriodMonth + '-' + String(lastDay).padStart(2, '0') };
      }
      return { from: state.vendorEvaluationPeriodFrom, to: state.vendorEvaluationPeriodTo };
    }

    function getVendorEvaluationPeriodSummary() {
      var period = getVendorEvaluationPeriod();
      var groups = {};
      state.vendorEvaluations.filter(function(record) {
        return record.date && record.date >= period.from && record.date <= period.to;
      }).forEach(function(record) {
        var recordName = String(record.supplierName || '').trim().toLowerCase();
        var supplier = state.suppliers.find(function(item) {
          return (record.supplierId && item.id === record.supplierId) ||
            (record.supplierCode && item.code === record.supplierCode) ||
            (recordName && String(item.name || '').trim().toLowerCase() === recordName);
        });
        var supplierKey = supplier ? (supplier.id || supplier.code) : (record.supplierCode || record.supplierId || 'legacy:' + recordName);
        var category = record.category || 'BARANG';
        var key = supplierKey + '|' + category;
        if (!groups[key]) {
          groups[key] = {
            supplierName: supplier ? supplier.name : (record.supplierName || '-'),
            supplierCode: supplier ? supplier.code : (record.supplierCode || ''),
            category: category,
            count: 0,
            criteria: {}
          };
        }
        var group = groups[key];
        group.count++;
        (record.ratings || []).forEach(function(rating) {
          var criterion = rating.name || '';
          if (!group.criteria[criterion]) group.criteria[criterion] = { scoreTotal: 0, count: 0, weight: Number(rating.weight || 0) };
          group.criteria[criterion].scoreTotal += Number(rating.score || 0);
          group.criteria[criterion].count++;
          if (!group.criteria[criterion].weight && Number(rating.weight || 0)) group.criteria[criterion].weight = Number(rating.weight);
        });
      });
      return Object.keys(groups).map(function(key) {
        var group = groups[key];
        var weightTotal = 0;
        var weightedTotal = 0;
        Object.keys(group.criteria).forEach(function(name) {
          var criterion = group.criteria[name];
          var average = criterion.count ? criterion.scoreTotal / criterion.count : 0;
          weightTotal += criterion.weight;
          weightedTotal += average * criterion.weight;
        });
        group.weightedScore = weightTotal ? weightedTotal / weightTotal : 0;
        var grade = getVendorEvaluationGrade(group.weightedScore);
        group.score = grade.score;
        group.recommendation = grade.recommendation;
        return group;
      }).sort(function(a, b) {
        return a.supplierName.localeCompare(b.supplierName) || a.category.localeCompare(b.category);
      });
    }

    function getFilteredVendorEvaluations() {
      var search = (state.vendorEvaluationSearch || '').toLowerCase();
      return state.vendorEvaluations.filter(function(item) {
        return !search || (item.supplierName + ' ' + item.category + ' ' + item.type + ' ' + item.evaluatedBy).toLowerCase().indexOf(search) !== -1;
      }).sort(function(a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
    }

    function getVendorEvaluationGrade(score) {
      if (score >= 80) return { score: 'A', recommendation: 'Direkomendasikan' };
      if (score >= 60) return { score: 'B', recommendation: 'Dipertimbangkan atau cari alternatif' };
      return { score: 'C', recommendation: 'Dianjurkan segera diterminasi' };
    }

    function calculateVendorIndicatorRating(item, values) {
      var serviceScale = { 100: 'Sangat Baik', 80: 'Baik', 60: 'Cukup', 40: 'Di bawah rata-rata', 20: 'Buruk' };
      var result = { complete: false, valid: true, score: null, inputValues: values };
      var score = null;
      var actualValue = null;
      var actualLabel = '';
      var invalidMessage = '';
      var number = function(key) {
        return values[key] === '' || values[key] === null || values[key] === undefined || !isFinite(Number(values[key])) ? null : Number(values[key]);
      };
      var rating = function(value, actual, label) {
        return {
          complete: true,
          valid: true,
          score: value,
          actualValue: actual,
          actualLabel: label,
          inputValues: values,
          ratingDescription: item.scores ? item.scores[value] : serviceScale[value]
        };
      };
      var invalid = function(message) {
        result.complete = true;
        result.valid = false;
        result.error = message;
        return result;
      };

      if (item.metric === 'manual') {
        if (values.score === '' || values.score === null || values.score === undefined) return result;
        score = Number(values.score);
        if ([20, 40, 60, 80, 100].indexOf(score) === -1) return invalid('Pilih nilai 20–100.');
        return rating(score, score, 'Nilai jasa yang dipilih: ' + score);
      }

      if (item.metric === 'warranty') {
        if (!values.warrantyStatus) return result;
        var claimDays = number('claimDays');
        if (values.warrantyStatus === 'COMPLIANT' && claimDays === null) return result;
        if (claimDays !== null && claimDays < 0) return invalid('Hari penanganan klaim tidak boleh negatif.');
        if (values.warrantyStatus === 'NONCOMPLIANT') score = 20;
        else if (values.warrantyStatus === 'LIMITED') score = 40;
        else if (values.warrantyStatus === 'COMPLIANT') {
          if (claimDays <= 3) score = 100;
          else if (claimDays <= 5) score = 80;
          else if (claimDays <= 7) score = 60;
          else score = 40;
        } else return invalid('Status garansi tidak valid.');
        actualValue = claimDays;
        actualLabel = 'Status garansi: ' + (values.warrantyStatus === 'COMPLIANT' ? 'sesuai/melebihi kontrak' : values.warrantyStatus === 'LIMITED' ? 'terbatas/sering terlambat' : 'tidak memenuhi/menolak klaim') + (claimDays === null ? '' : '; penanganan ' + claimDays + ' hari');
        return rating(score, actualValue, actualLabel);
      }

      var fieldKeys = (item.inputFields || []).map(function(field) { return field.key; });
      var numbers = {};
      for (var i = 0; i < fieldKeys.length; i++) {
        numbers[fieldKeys[i]] = number(fieldKeys[i]);
        if (numbers[fieldKeys[i]] === null) return result;
        if (numbers[fieldKeys[i]] < 0) return invalid('Nilai input tidak boleh negatif.');
      }

      if (item.metric === 'quantity') {
        if (numbers.orderedQty <= 0) return invalid('Jumlah di PO harus lebih dari 0.');
        actualValue = numbers.receivedQty / numbers.orderedQty * 100;
        score = actualValue >= 100 ? 100 : actualValue >= 98 ? 80 : actualValue >= 95 ? 60 : actualValue >= 90 ? 40 : 20;
        actualLabel = 'Kesesuaian jumlah aktual: ' + actualValue.toFixed(2) + '% (' + numbers.receivedQty + ' dari ' + numbers.orderedQty + ')';
      } else if (item.metric === 'deliveryDelay') {
        actualValue = numbers.lateDays;
        score = actualValue <= 0 ? 100 : actualValue <= 1 ? 80 : actualValue <= 2 ? 60 : actualValue <= 3 ? 40 : 20;
        actualLabel = 'Keterlambatan aktual: ' + actualValue + ' hari';
      } else if (item.metric === 'quality') {
        if (numbers.totalReceived <= 0) return invalid('Total barang diterima harus lebih dari 0.');
        if (numbers.rejectedQty > numbers.totalReceived) return invalid('Jumlah barang reject tidak boleh melebihi total barang diterima.');
        actualValue = numbers.rejectedQty / numbers.totalReceived * 100;
        score = actualValue <= 0.5 ? 100 : actualValue <= 1.5 ? 80 : actualValue <= 3 ? 60 : actualValue <= 5 ? 40 : 20;
        actualLabel = 'Barang reject aktual: ' + actualValue.toFixed(2) + '% (' + numbers.rejectedQty + ' dari ' + numbers.totalReceived + ')';
      } else if (item.metric === 'price') {
        if (numbers.previousPrice <= 0) return invalid('Harga sebelumnya harus lebih dari 0.');
        actualValue = (numbers.currentPrice - numbers.previousPrice) / numbers.previousPrice * 100;
        score = actualValue <= 0 ? 100 : actualValue <= 2 ? 80 : actualValue <= 5 ? 60 : actualValue <= 10 ? 40 : 20;
        actualLabel = 'Perubahan harga aktual: ' + (actualValue > 0 ? '+' : '') + actualValue.toFixed(2) + '%';
      } else if (item.metric === 'returns') {
        score = numbers.responseDays <= 1 && numbers.resolutionDays <= 3 ? 100
          : numbers.responseDays <= 2 && numbers.resolutionDays <= 5 ? 80
            : numbers.responseDays <= 3 && numbers.resolutionDays <= 7 ? 60
              : numbers.responseDays <= 5 && numbers.resolutionDays <= 10 ? 40 : 20;
        actualValue = numbers.responseDays + '/' + numbers.resolutionDays;
        actualLabel = 'Respons ' + numbers.responseDays + ' hari; selesai ' + numbers.resolutionDays + ' hari';
      } else if (item.metric === 'documents') {
        if (numbers.requiredDocs <= 0) return invalid('Total dokumen wajib harus lebih dari 0.');
        if (numbers.completeDocs > numbers.requiredDocs) return invalid('Jumlah dokumen lengkap tidak boleh melebihi total dokumen wajib.');
        actualValue = numbers.completeDocs / numbers.requiredDocs * 100;
        score = actualValue >= 100 ? 100 : actualValue >= 95 ? 80 : actualValue >= 90 ? 60 : actualValue >= 80 ? 40 : 20;
        actualLabel = 'Dokumen lengkap aktual: ' + actualValue.toFixed(2) + '% (' + numbers.completeDocs + ' dari ' + numbers.requiredDocs + ')';
      } else {
        return invalid('Indikator tidak memiliki rumus perhitungan.');
      }
      return rating(score, actualValue, actualLabel);
    }

    function getVendorEvaluationRatingInputs(category) {
      return getVendorEvaluationCriteria(category).map(function(item, index) {
        var values = {};
        (item.inputFields || []).forEach(function(field) {
          var input = $('ve-input-' + index + '-' + field.key);
          values[field.key] = input ? (field.type === 'select' ? input.value : input.value === '' ? null : Number(input.value)) : null;
        });
        if (item.metric === 'manual') {
          var select = $('ve-input-' + index + '-score');
          values.score = select ? select.value : '';
        }
        return calculateVendorIndicatorRating(item, values);
      });
    }

    function calculateVendorEvaluationMetrics(category, values) {
      var criteria = getVendorEvaluationCriteria(category);
      var rawTotal = 0;
      var weightedScore = 0;
      var results = criteria.map(function(item, index) {
        var score = values[index] === '' || values[index] === null || values[index] === undefined ? 0 : Number(values[index]);
        rawTotal += score;
        var result = score * item.weight / 100;
        weightedScore += result;
        return result;
      });
      return {
        results: results,
        rawTotal: rawTotal,
        weightedScore: weightedScore,
        averageRating: criteria.length ? rawTotal / criteria.length : 0,
        complete: criteria.length > 0 && values.every(function(value) { return value !== '' && value !== null && value !== undefined; })
      };
    }

    function getVendorPresetValues(metric, score) {
      var index = [100, 80, 60, 40, 20].indexOf(Number(score));
      if (index < 0) return {};
      var presets = {
        quantity: [{ orderedQty: 100, receivedQty: 100 }, { orderedQty: 100, receivedQty: 98 }, { orderedQty: 100, receivedQty: 95 }, { orderedQty: 100, receivedQty: 90 }, { orderedQty: 100, receivedQty: 89 }],
        deliveryDelay: [0, 1, 2, 3, 4].map(function(value) { return { lateDays: value }; }),
        quality: [0, 1, 2, 4, 6].map(function(value) { return { totalReceived: 100, rejectedQty: value }; }),
        price: [10000, 10200, 10500, 11000, 11100].map(function(value) { return { previousPrice: 10000, currentPrice: value }; }),
        returns: [[1, 3], [2, 5], [3, 7], [5, 10], [6, 11]].map(function(value) { return { responseDays: value[0], resolutionDays: value[1] }; }),
        warranty: [{ warrantyStatus: 'COMPLIANT', claimDays: 3 }, { warrantyStatus: 'COMPLIANT', claimDays: 5 }, { warrantyStatus: 'COMPLIANT', claimDays: 7 }, { warrantyStatus: 'COMPLIANT', claimDays: 8 }, { warrantyStatus: 'NONCOMPLIANT', claimDays: 0 }],
        documents: [100, 95, 90, 80, 79].map(function(value) { return { completeDocs: value, requiredDocs: 100 }; })
      };
      return presets[metric] ? presets[metric][index] : {};
    }

    function applyVendorPreset(index) {
      var category = $('ve-category').value;
      var item = getVendorEvaluationCriteria(category)[index];
      var preset = $('ve-preset-' + index);
      if (!item || !preset || !preset.value) return;
      var values = getVendorPresetValues(item.metric, preset.value);
      Object.keys(values).forEach(function(key) {
        var input = $('ve-input-' + index + '-' + key);
        if (input) input.value = String(values[key]);
      });
      updateVendorEvaluationScore();
    }

    function markVendorPresetCustom(index) {
      var preset = $('ve-preset-' + index);
      if (preset) preset.value = '';
      updateVendorEvaluationScore();
    }

    function renderVendorEvaluationInputs(item, index) {
      if (item.metric === 'manual') {
        var options = [100, 80, 60, 40, 20].map(function(score) {
          var label = { 100: 'Sangat Baik', 80: 'Baik', 60: 'Cukup', 40: 'Di bawah rata-rata', 20: 'Buruk' }[score];
          return '<option value="' + score + '">' + score + ' — ' + label + C_TAG + 'option>';
        }).join('');
        return '<select id="ve-input-' + index + '-score" required onchange="updateVendorEvaluationScore()" class="w-full min-w-[180px] rounded-lg border px-2 py-2 bg-white">' + options + C_TAG + 'select>';
      }
      var defaults = getVendorPresetValues(item.metric, 100);
      var presetOptions = [100, 80, 60, 40, 20].map(function(score) {
        return '<option value="' + score + '">' + score + ' — ' + esc(item.scores[score]) + C_TAG + 'option>';
      }).join('');
      return '<label class="block mb-2 text-[10px] font-semibold">Pilihan cepat (nilai contoh)<select id="ve-preset-' + index + '" onchange="applyVendorPreset(' + index + ')" class="mt-1 w-full rounded-lg border bg-white px-2 py-2">' + presetOptions + '<option value="">Data aktual / khusus' + C_TAG + 'option>' + C_TAG + 'select>' + C_TAG + 'label>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' + item.inputFields.map(function(field) {
        var inputId = 've-input-' + index + '-' + field.key;
        if (field.type === 'select') {
          return '<label class="block text-[10px] font-semibold">' + esc(field.label) + '<select id="' + inputId + '" required onchange="markVendorPresetCustom(' + index + ')" class="mt-1 w-full min-w-[190px] rounded-lg border bg-white px-2 py-2"><option value="">Pilih status' + C_TAG + 'option>' + field.options.map(function(option) {
            return '<option value="' + esc(option.value) + '"' + (defaults[field.key] === option.value ? ' selected' : '') + '>' + esc(option.label) + C_TAG + 'option>';
          }).join('') + C_TAG + 'select>' + C_TAG + 'label>';
        }
        var required = item.metric === 'warranty' && field.key === 'claimDays' ? '' : ' required';
        return '<label class="block text-[10px] font-semibold">' + esc(field.label) + '<input id="' + inputId + '" type="number" min="0" step="' + (field.step || 'any') + '" value="' + esc(defaults[field.key]) + '"' + required + ' oninput="markVendorPresetCustom(' + index + ')" class="mt-1 w-full min-w-[110px] rounded-lg border px-2 py-2" /></label>';
      }).join('') + C_TAG + 'div>';
    }

    function renderVendorEvaluationCriteria(category) {
      var criteria = getVendorEvaluationCriteria(category);
      var serviceNote = category === 'JASA'
        ? et('div', 'mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900', 'Nilai awal Jasa adalah contoh sangat baik. Periksa dan pilih nilai sesuai kondisi aktual; bobot ditentukan sistem.')
        : et('div', 'mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900', 'Pilihan awal dan angka adalah contoh kondisi sesuai, bukan data aktual. Pilih kondisi atau ubah setiap angka sesuai bukti sebelum menyimpan.');
      return serviceNote + '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b bg-slate-50"><th>No</th><th>Kriteria &amp; indikator</th><th>Input aktual</th><th>Hasil indikator / nilai</th><th>Bobot</th><th>Nilai berbobot</th></tr></thead><tbody class="divide-y">' +
        criteria.map(function(item, index) {
          return '<tr>' +
            et('td', 'font-mono-code', String(index + 1)) +
            et('td', 'min-w-[220px]', '<div class="font-semibold">' + esc(item.name) + C_TAG + 'div>' + (item.indicator ? et('div', 'mt-1 text-[10px] text-slate-500', esc(item.indicator)) : '') + (item.formula ? et('div', 'mt-1 text-[10px] text-slate-600', '<strong>Rumus:</strong> ' + esc(item.formula)) : '')) +
            et('td', 'min-w-[220px]', renderVendorEvaluationInputs(item, index)) +
            et('td', 'min-w-[200px] text-[10px]', '<div id="ve-actual-' + index + '" class="text-slate-600">Lengkapi input</div><div id="ve-score-' + index + '" class="mt-1 font-bold text-blue-800">—</div>') +
            et('td', 'text-right whitespace-nowrap', item.weight + '%') +
            et('td', 'text-right font-mono-code font-bold', '<span id="ve-result-' + index + '">—' + C_TAG + 'span>') +
            C_TAG + 'tr>';
        }).join('') +
        '<tr class="border-t-2 font-bold"><td colspan="3">Total nilai / nilai akhir berbobot</td><td id="ve-total-raw" class="text-right">0</td><td>100%</td><td id="ve-total-weighted" class="text-right">0.0</td></tr>' +
        '<tr><td colspan="3" class="font-semibold">Rata-rata nilai kriteria (informasi)</td><td id="ve-average" class="text-right">0.0</td><td colspan="2"></td></tr>' +
        '<tr class="font-bold"><td colspan="3">Score akhir</td><td id="ve-grade">—</td><td colspan="2" id="ve-recommendation" class="text-blue-700">Lengkapi semua kriteria</td></tr>' +
        C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>';
    }

    function updateVendorEvaluationCategory() {
      var category = $('ve-category').value;
      var type = $('ve-type');
      if (type && category === 'JASA' && type.value === 'Bahan baku') type.value = 'Jasa transportasi';
      else if (type && category === 'BARANG' && type.value === 'Jasa transportasi') type.value = 'Bahan baku';
      $('ve-criteria').innerHTML = renderVendorEvaluationCriteria(category);
      updateVendorEvaluationScore();
    }

    function updateVendorEvaluationScore() {
      if ($('ve-reviewed')) $('ve-reviewed').checked = false;
      var category = $('ve-category');
      var body = $('ve-criteria');
      if (!category || !body) return;
      var criteria = getVendorEvaluationCriteria(category.value);
      var ratings = getVendorEvaluationRatingInputs(category.value);
      var scores = ratings.map(function(rating) { return rating.complete && rating.valid ? rating.score : null; });
      var metrics = calculateVendorEvaluationMetrics(category.value, scores);
      criteria.forEach(function(item, index) {
        var rating = ratings[index];
        var actualCell = $('ve-actual-' + index);
        var scoreCell = $('ve-score-' + index);
        var resultCell = $('ve-result-' + index);
        if (actualCell) actualCell.textContent = !rating.complete ? 'Lengkapi input' : !rating.valid ? rating.error : rating.actualLabel;
        if (scoreCell) scoreCell.textContent = rating.complete && rating.valid ? rating.score + '% — ' + rating.ratingDescription : '—';
        if (resultCell) resultCell.textContent = rating.complete && rating.valid ? metrics.results[index].toFixed(2).replace(/\.?0+$/, '') : '—';
      });
      var rawCell = $('ve-total-raw');
      var weightedCell = $('ve-total-weighted');
      var averageCell = $('ve-average');
      var gradeCell = $('ve-grade');
      var recommendationCell = $('ve-recommendation');
      if (!rawCell || !weightedCell || !averageCell || !gradeCell || !recommendationCell) return;
      rawCell.textContent = String(metrics.rawTotal);
      weightedCell.textContent = metrics.weightedScore.toFixed(1);
      averageCell.textContent = metrics.averageRating.toFixed(1);
      if (ratings.some(function(rating) { return rating.complete && !rating.valid; })) {
        gradeCell.textContent = '—';
        recommendationCell.textContent = 'Perbaiki input indikator';
        return;
      }
      if (!metrics.complete) {
        gradeCell.textContent = '—';
        recommendationCell.textContent = 'Lengkapi semua kriteria';
        return;
      }
      var grade = getVendorEvaluationGrade(metrics.weightedScore);
      gradeCell.textContent = grade.score;
      recommendationCell.textContent = grade.recommendation;
    }

    function switchVendorEvaluationTab(tab) {
      state.vendorEvaluationTab = tab === 'history' ? 'history' : 'form';
      ['form', 'history'].forEach(function(name) {
        var active = state.vendorEvaluationTab === name;
        var panel = $('ve-tab-' + name), button = $('ve-tab-button-' + name);
        if (panel) panel.classList.toggle('hidden', !active);
        if (button) {
          button.setAttribute('aria-selected', String(active));
          button.className = active ? 'rounded-xl bg-blue-700 px-4 py-2 font-semibold text-white cursor-pointer' : 'rounded-xl border bg-white px-4 py-2 font-semibold text-slate-700 cursor-pointer';
        }
      });
    }

    function renderVendorEvaluation(c) {
      if (!Array.isArray(state.vendorEvaluations)) state.vendorEvaluations = [];
      if (!Array.isArray(state.suppliers)) state.suppliers = [];
      var evaluations = getFilteredVendorEvaluations();
      var period = getVendorEvaluationPeriod();
      var periodSummary = getVendorEvaluationPeriodSummary();
      var periodPage = paginateList(periodSummary, 'vendor-evaluation-period', 10);
      var pg = paginateList(evaluations, 'vendor-evaluation');
      var avg = state.vendorEvaluations.length
        ? state.vendorEvaluations.reduce(function(total, item) { return total + Number(item.weightedScore || 0); }, 0) / state.vendorEvaluations.length
        : 0;
      var rows = pg.items.map(function(item) {
        var grade = getVendorEvaluationGrade(Number(item.weightedScore || 0));
        return '<tr>' +
          et('td', 'font-mono-code font-bold', esc(item.date || '-')) +
          et('td', 'font-semibold', esc(item.supplierName || '-')) +
          et('td', '', esc(item.category === 'BARANG' ? 'Barang' : 'Jasa') + et('div', 'text-[10px] text-slate-500', esc(item.type || '-'))) +
          et('td', 'text-right font-mono-code font-bold', Number(item.weightedScore || 0).toFixed(1)) +
          et('td', 'text-center font-bold', esc(grade.score)) +
          et('td', '', esc(grade.recommendation)) +
          et('td', '', esc(item.evaluatedBy || '-')) +
          et('td', 'text-right whitespace-nowrap', '<button type="button" onclick="printVendorEvaluation(\'' + esc(item.id) + '\')" class="px-2 py-1 rounded bg-blue-50 text-blue-700 cursor-pointer">Cetak' + C_TAG + 'button> <button type="button" onclick="deleteVendorEvaluation(\'' + esc(item.id) + '\')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 cursor-pointer">Hapus' + C_TAG + 'button>') +
          C_TAG + 'tr>';
      }).join('');
      var suppliers = state.suppliers.filter(function(item) { return !item.archivedAt; }).map(function(item) { return '<option value="' + esc(item.id) + '">' + esc(item.code + ' - ' + item.name) + C_TAG + 'option>'; }).join('');
      var periodRows = periodPage.items.map(function(item) {
        return '<tr>' +
          et('td', 'font-mono-code font-bold', esc(item.supplierCode || '-')) +
          et('td', 'font-semibold', esc(item.supplierName)) +
          et('td', '', esc(item.category === 'BARANG' ? 'Barang' : 'Jasa')) +
          et('td', 'text-right', String(item.count)) +
          et('td', 'text-right font-mono-code font-bold', item.weightedScore.toFixed(1)) +
          et('td', 'text-center font-bold', esc(item.score)) +
          et('td', '', esc(item.recommendation)) +
          C_TAG + 'tr>';
      }).join('');
      var periodControls = '<select onchange="state.vendorEvaluationPeriodMode=this.value;renderActiveModule();" class="rounded-xl border bg-white px-3 py-2">' +
        '<option value="month"' + (state.vendorEvaluationPeriodMode === 'month' ? ' selected' : '') + '>Bulanan' + C_TAG + 'option>' +
        '<option value="custom"' + (state.vendorEvaluationPeriodMode === 'custom' ? ' selected' : '') + '>Rentang tanggal' + C_TAG + 'option>' + C_TAG + 'select>' +
        (state.vendorEvaluationPeriodMode === 'month'
          ? '<input type="month" value="' + esc(state.vendorEvaluationPeriodMonth) + '" onchange="state.vendorEvaluationPeriodMonth=this.value;renderActiveModule();" class="rounded-xl border px-3 py-2" aria-label="Pilih bulan rekap" />'
          : '<input type="date" value="' + esc(state.vendorEvaluationPeriodFrom) + '" onchange="state.vendorEvaluationPeriodFrom=this.value;renderActiveModule();" class="rounded-xl border px-3 py-2" aria-label="Tanggal mulai rekap" />' +
            '<input type="date" value="' + esc(state.vendorEvaluationPeriodTo) + '" onchange="state.vendorEvaluationPeriodTo=this.value;renderActiveModule();" class="rounded-xl border px-3 py-2" aria-label="Tanggal akhir rekap" />');
      var user = getUser();
      var historyTab = state.vendorEvaluationTab === 'history';

      c.innerHTML = et('div', 'space-y-4 text-xs',
        et('div', 'grid grid-cols-1 sm:grid-cols-3 gap-3',
          et('div', 'rounded-2xl border bg-white p-4', et('div', 'text-slate-500', 'Total evaluasi') + et('div', 'mt-1 text-xl font-bold', state.vendorEvaluations.length)) +
          et('div', 'rounded-2xl border bg-white p-4', et('div', 'text-slate-500', 'Rata-rata score berbobot') + et('div', 'mt-1 text-xl font-bold', avg.toFixed(1))) +
          et('div', 'rounded-2xl border bg-white p-4', et('div', 'text-slate-500', 'Rekomendasi A') + et('div', 'mt-1 text-xl font-bold', state.vendorEvaluations.filter(function(item) { return Number(item.weightedScore || 0) >= 80; }).length))
        ) +
        '<div role="tablist" aria-label="Penilaian vendor" class="flex flex-wrap gap-2">' +
          '<button id="ve-tab-button-form" type="button" role="tab" onclick="switchVendorEvaluationTab(\'form\')">Form Penilaian</button>' +
          '<button id="ve-tab-button-history" type="button" role="tab" onclick="switchVendorEvaluationTab(\'history\')">Riwayat &amp; Rekap</button></div>' +
        '<div id="ve-tab-form" role="tabpanel"' + (historyTab ? ' class="hidden"' : '') + '>' +
        et('section', 'rounded-2xl border bg-white p-4 md:p-5 space-y-3',
          et('div', 'flex flex-wrap items-start justify-between gap-2',
            et('div', '', et('h2', 'font-bold', 'Form Evaluasi Vendor Barang / Jasa') + et('p', 'mt-1 text-slate-500', 'Masukkan data aktual. Sistem menghitung nilai tiap indikator dan nilai akhir berbobot secara otomatis.')) +
              et('div', 'rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-blue-900', '<strong>Bobot tiap indikator ditetapkan sistem.</strong> Untuk Barang, isi data aktual dan sistem menentukan nilainya dari PDF. Untuk Jasa, nilai indikator dipilih manual. <strong>Score A:</strong> 80–100 &nbsp; <strong>B:</strong> 60–&lt;80 &nbsp; <strong>C:</strong> 0–&lt;60')
          ) +
          '<form onsubmit="saveVendorEvaluation(event)" class="space-y-4">' +
            et('div', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3',
                et('div', '', '<label class="mb-1 block font-semibold">Vendor dari Master Data' + C_TAG + 'label><select id="ve-supplier" required class="w-full rounded-xl border bg-white px-3 py-2"><option value="">Pilih vendor terdaftar' + C_TAG + 'option>' + suppliers + C_TAG + 'select>' + (state.suppliers.some(function(item) { return !item.archivedAt; }) ? '' : '<small class="mt-1 block text-amber-700">Tambahkan atau pulihkan vendor melalui Master Data &gt; Master Vendor.</small>')) +
              et('div', '', '<label class="mb-1 block font-semibold">Kategori' + C_TAG + 'label><input id="ve-category" value="BARANG" readonly class="w-full rounded-xl border bg-slate-100 px-3 py-2 font-semibold" />') +
              et('div', '', '<label class="mb-1 block font-semibold">Jenis barang/jasa' + C_TAG + 'label><input id="ve-type" list="ve-type-options" value="Bahan baku" required class="w-full rounded-xl border px-3 py-2" /><datalist id="ve-type-options"><option value="Bahan baku"></option><option value="Bahan kemasan"></option><option value="Barang lainnya"></option><option value="Jasa transportasi"></option><option value="Jasa lainnya"></option></datalist>') +
              et('div', '', '<label class="mb-1 block font-semibold">Tanggal evaluasi' + C_TAG + 'label><input id="ve-date" type="date" value="' + todayIso() + '" required class="w-full rounded-xl border px-3 py-2" />') +
              et('div', '', '<label class="mb-1 block font-semibold">Dibuat oleh' + C_TAG + 'label><input id="ve-evaluator" value="' + esc(user.name) + '" required class="w-full rounded-xl border px-3 py-2" />') +
              et('div', '', '<label class="mb-1 block font-semibold">Diketahui oleh (Purchasing)' + C_TAG + 'label><input id="ve-approver" placeholder="Nama pemeriksa Purchasing" class="w-full rounded-xl border px-3 py-2" />') +
              et('div', '', '<label class="mb-1 block font-semibold">Tanggal diketahui' + C_TAG + 'label><input id="ve-approval-date" type="date" class="w-full rounded-xl border px-3 py-2" />')
            ) +
            '<div id="ve-criteria" class="space-y-2">' + renderVendorEvaluationCriteria('BARANG') + C_TAG + 'div>' +
            '<label class="flex items-start gap-2 font-semibold"><input id="ve-reviewed" type="checkbox" required />Saya sudah memeriksa dan menyesuaikan nilai contoh dengan kondisi aktual.' + C_TAG + 'label>' +
            et('div', 'flex justify-end', '<button type="submit" class="rounded-xl bg-blue-700 px-5 py-2.5 font-semibold text-white cursor-pointer">Simpan Evaluasi' + C_TAG + 'button>') +
          C_TAG + 'form>'
        ) +
        '<details class="mt-4 rounded-2xl border bg-white p-4 md:p-5"><summary class="font-bold cursor-pointer">Unduh / Upload Template Excel</summary><div class="mt-3 space-y-3">' +
          et('p', 'text-slate-500', 'Unduh template, isi data aktual dan kode vendor dari Master Data. Tanggal: YYYY-MM-DD; status garansi: COMPLIANT, LIMITED, atau NONCOMPLIANT; nilai Jasa: 20, 40, 60, 80, atau 100. Setiap penyimpanan menambahkan evaluasi baru.') +
          '<div class="flex flex-wrap gap-2"><button type="button" onclick="downloadVendorImportTemplate()" class="rounded-xl border px-3 py-2 font-semibold cursor-pointer">Unduh Template Excel' + C_TAG + 'button>' +
          '<label class="rounded-xl bg-blue-700 px-3 py-2 font-semibold text-white cursor-pointer">Pilih File Excel<input type="file" accept=".xlsx,.xls" onchange="uploadVendorEvaluations(event)" class="hidden" />' + C_TAG + 'label>' + C_TAG + 'div>' +
          '<div id="ve-import-preview">' + renderVendorImportPreview() + C_TAG + 'div></div></details></div>' +
        '<div id="ve-tab-history" role="tabpanel" class="space-y-4' + (historyTab ? '' : ' hidden') + '">' +
        et('section', 'rounded-2xl border bg-white p-4 md:p-5 space-y-3',
          et('div', 'flex flex-wrap items-center justify-between gap-2',
            et('div', '', et('h2', 'font-bold', 'Akumulasi Penilaian per Vendor') + et('p', 'mt-1 text-slate-500', 'Rata-rata skor tiap indikator dalam periode, lalu dihitung dengan bobot indikator tetap. Vendor barang dan jasa direkap terpisah.')) +
            et('div', 'flex flex-wrap items-center gap-2', periodControls)
          ) +
          et('div', 'text-slate-500', 'Periode: ' + esc(period.from) + ' s.d. ' + esc(period.to)) +
          '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b bg-slate-50"><th>Kode Vendor</th><th>Nama Vendor</th><th>Kategori</th><th class="text-right">Jumlah Evaluasi</th><th class="text-right">Nilai Berbobot</th><th class="text-center">Score</th><th>Rekomendasi</th></tr></thead><tbody class="divide-y">' +
            (periodRows || '<tr><td colspan="7" class="py-8 text-center text-slate-400">Belum ada evaluasi vendor pada periode ini.</td></tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>' + renderCompactPagination('vendor-evaluation-period', periodPage)
        ) +
        et('section', 'rounded-2xl border bg-white p-4 md:p-5 space-y-3',
          et('div', 'flex flex-wrap items-center justify-between gap-2',
            et('div', '', et('h2', 'font-bold', 'Riwayat Penilaian Vendor (' + evaluations.length + ')') + et('p', 'mt-1 text-slate-500', 'Hasil evaluasi dan rekomendasi tersimpan untuk ditinjau kembali.')) +
            et('div', 'flex flex-wrap items-center gap-2',
              '<input value="' + esc(state.vendorEvaluationSearch || '') + '" oninput="state.vendorEvaluationSearch=this.value;renderActiveModule();" placeholder="Cari supplier / jenis..." class="w-full sm:w-56 rounded-xl border px-3 py-2" />' +
              '<button type="button" onclick="exportVendorEvaluationsExcel()" class="rounded-xl bg-emerald-600 px-3 py-2 font-semibold text-white cursor-pointer">Unduh Excel' + C_TAG + 'button>' +
              '<button type="button" onclick="downloadVendorEvaluationsPdf()" class="rounded-xl bg-slate-900 px-3 py-2 font-semibold text-white cursor-pointer">Cetak / Simpan PDF' + C_TAG + 'button>'
            )
          ) +
          '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b bg-slate-50"><th>Tanggal</th><th>Supplier</th><th>Kategori / Jenis</th><th class="text-right">Nilai</th><th class="text-center">Score</th><th>Rekomendasi</th><th>Dibuat oleh</th><th class="text-right">Aksi</th></tr></thead><tbody class="divide-y">' +
            (rows || '<tr><td colspan="8" class="py-8 text-center text-slate-400">Belum ada evaluasi vendor.</td></tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>' + renderCompactPagination('vendor-evaluation', pg)
        ) + '</div>'
      );
      switchVendorEvaluationTab(historyTab ? 'history' : 'form');
      updateVendorEvaluationScore();
    }

    function downloadVendorImportTemplate() {
      if (typeof XLSX === 'undefined') {
        showToast('Template Tidak Tersedia', 'Pustaka Excel belum dimuat. Periksa koneksi dan muat ulang aplikasi.', 'error');
        return;
      }
      var row = {
        kode_vendor: 'ISI_KODE_VENDOR', kategori: 'BARANG', jenis: 'Bahan baku', tanggal: todayIso(),
        dibuat_oleh: '', diketahui_oleh: '', tanggal_diketahui: '',
        qty_po: '', qty_diterima: '', keterlambatan_hari: '', total_diterima: '', jumlah_reject: '',
        harga_sebelumnya: '', harga_sekarang: '', respons_hari: '', penyelesaian_hari: '',
        status_garansi: '', klaim_hari: '', dokumen_lengkap: '', dokumen_wajib: '',
        nilai_jasa_spek: '', nilai_jasa_waktu: '', nilai_jasa_hasil: '', nilai_jasa_harga: '', nilai_jasa_tindak_lanjut: ''
      };
      try {
        var guide = [
          ['Panduan pengisian', 'Isi sheet PenilaianVendor mulai baris 2. Satu baris = satu evaluasi. Jangan ubah nama kolom.'],
          ['Langkah', 'Ganti ISI_KODE_VENDOR dengan kode vendor aktif dari Master Data. Pilih kategori BARANG atau JASA; kosong dianggap BARANG.'],
          ['Langkah', 'Isi data aktual sesuai kategori. Simpan file, unggah, periksa seluruh pratinjau dan konfirmasi penyimpanan.'],
          ['Langkah', 'Kolom kategori lain boleh kosong. Jangan mengunggah baris contoh tanpa melengkapinya.'],
          ['Kolom', 'Kewajiban dan cara mengisi'],
          ['kode_vendor', 'Wajib. Kode vendor aktif yang sama persis dengan Master Data, contoh SUP-001.'],
          ['kategori', 'BARANG atau JASA. Jika kosong sistem menggunakan BARANG.'],
          ['jenis', 'Wajib. Jenis barang atau jasa, contoh Bahan baku atau Jasa transportasi.'],
          ['tanggal', 'Wajib. Tanggal evaluasi YYYY-MM-DD atau sel tanggal Excel yang valid.'],
          ['dibuat_oleh', 'Opsional. Nama penilai; jika kosong menggunakan nama akun yang mengunggah.'],
          ['diketahui_oleh', 'Opsional. Nama pemeriksa Purchasing.'],
          ['tanggal_diketahui', 'Opsional. Tanggal diketahui YYYY-MM-DD atau sel tanggal Excel.'],
          ['qty_po', 'BARANG: wajib, jumlah di PO lebih dari 0.'],
          ['qty_diterima', 'BARANG: wajib, jumlah barang diterima; 0 atau lebih.'],
          ['keterlambatan_hari', 'BARANG: wajib, hari keterlambatan; 0 jika tepat waktu atau lebih awal.'],
          ['total_diterima', 'BARANG: wajib, total barang yang diperiksa, lebih dari 0.'],
          ['jumlah_reject', 'BARANG: wajib, jumlah reject; 0 atau lebih dan tidak melebihi total_diterima.'],
          ['harga_sebelumnya', 'BARANG: wajib, harga pembelian sebelumnya lebih dari 0.'],
          ['harga_sekarang', 'BARANG: wajib, harga pembelian sekarang; 0 atau lebih.'],
          ['respons_hari', 'BARANG: wajib, hari sampai respons retur; 0 atau lebih.'],
          ['penyelesaian_hari', 'BARANG: wajib, hari sampai retur selesai; 0 atau lebih.'],
          ['status_garansi', 'BARANG: wajib. COMPLIANT = sesuai, LIMITED = terbatas, NONCOMPLIANT = tidak sesuai.'],
          ['klaim_hari', 'BARANG: wajib untuk COMPLIANT, hari penanganan klaim; 0 atau lebih.'],
          ['dokumen_lengkap', 'BARANG: wajib, jumlah dokumen lengkap; 0 atau lebih dan tidak melebihi dokumen_wajib.'],
          ['dokumen_wajib', 'BARANG: wajib, total dokumen wajib lebih dari 0.'],
          ['nilai_jasa_spek', 'JASA: wajib, nilai kesesuaian spesifikasi: 20, 40, 60, 80, atau 100.'],
          ['nilai_jasa_waktu', 'JASA: wajib, nilai ketepatan waktu: 20, 40, 60, 80, atau 100.'],
          ['nilai_jasa_hasil', 'JASA: wajib, nilai hasil pekerjaan: 20, 40, 60, 80, atau 100.'],
          ['nilai_jasa_harga', 'JASA: wajib, nilai harga: 20, 40, 60, 80, atau 100.'],
          ['nilai_jasa_tindak_lanjut', 'JASA: wajib, nilai tindak lanjut komplain: 20, 40, 60, 80, atau 100.'],
          ['Skala jasa', '100 = sangat baik; 80 = baik; 60 = cukup; 40 = di bawah rata-rata; 20 = buruk.']
        ];
        var workbook = XLSX.utils.book_new();
        var dataSheet = XLSX.utils.json_to_sheet([row]);
        var guideSheet = XLSX.utils.aoa_to_sheet(guide);
        dataSheet['!cols'] = Object.keys(row).map(function() { return { wch: 22 }; });
        guideSheet['!cols'] = [{ wch: 25 }, { wch: 95 }];
        XLSX.utils.book_append_sheet(workbook, dataSheet, 'PenilaianVendor');
        XLSX.utils.book_append_sheet(workbook, guideSheet, 'Panduan');
        XLSX.writeFile(workbook, 'Template_Penilaian_Vendor.xlsx');
      } catch (error) {
        console.error('Gagal membuat template penilaian vendor:', error);
        showToast('Template Gagal Diunduh', error.message || 'Template tidak dapat dibuat.', 'error');
      }
    }

    function validVendorImportDate(value) {
      var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      if (!match) return false;
      var date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
      return date.getUTCFullYear() === Number(match[1]) && date.getUTCMonth() + 1 === Number(match[2]) && date.getUTCDate() === Number(match[3]);
    }

    function prepareVendorImport(rows) {
      var fieldMaps = [
        { orderedQty: 'qty_po', receivedQty: 'qty_diterima' },
        { lateDays: 'keterlambatan_hari' },
        { totalReceived: 'total_diterima', rejectedQty: 'jumlah_reject' },
        { previousPrice: 'harga_sebelumnya', currentPrice: 'harga_sekarang' },
        { responseDays: 'respons_hari', resolutionDays: 'penyelesaian_hari' },
        { warrantyStatus: 'status_garansi', claimDays: 'klaim_hari' },
        { completeDocs: 'dokumen_lengkap', requiredDocs: 'dokumen_wajib' }
      ];
      var serviceFields = ['nilai_jasa_spek', 'nilai_jasa_waktu', 'nilai_jasa_hasil', 'nilai_jasa_harga', 'nilai_jasa_tindak_lanjut'];
      return rows.map(function(row, rowIndex) {
        var normalized = {};
        Object.keys(row).forEach(function(key) { normalized[String(key).trim().toLowerCase()] = row[key]; });
        var text = function(key) { return String(normalized[key] === undefined || normalized[key] === null ? '' : normalized[key]).trim(); };
        var dateText = function(key) {
          var value = normalized[key];
          if (Object.prototype.toString.call(value) !== '[object Date]' || isNaN(value.getTime())) return text(key);
          return value.getFullYear() + '-' + String(value.getMonth() + 1).padStart(2, '0') + '-' + String(value.getDate()).padStart(2, '0');
        };
        var code = text('kode_vendor').toUpperCase();
        var category = text('kategori').toUpperCase() || 'BARANG';
        var date = dateText('tanggal');
        var approvalDate = dateText('tanggal_diketahui');
        var suppliers = state.suppliers.filter(function(item) { return !item.archivedAt && String(item.code || '').trim().toUpperCase() === code; });
        var errors = [];
        if (!code || suppliers.length !== 1) errors.push('Kode vendor harus cocok dengan satu vendor aktif di Master Data.');
        if (category !== 'BARANG' && category !== 'JASA') errors.push('Kategori harus BARANG atau JASA.');
        if (!text('jenis')) errors.push('Jenis barang/jasa wajib diisi.');
        if (!validVendorImportDate(date)) errors.push('Tanggal harus valid dengan format YYYY-MM-DD.');
        if (approvalDate && !validVendorImportDate(approvalDate)) errors.push('Tanggal diketahui harus menggunakan format YYYY-MM-DD.');
        var criteria = getVendorEvaluationCriteria(category);
        var ratings = criteria.map(function(item, index) {
          var values = {};
          if (category === 'JASA') values.score = text(serviceFields[index]);
          else Object.keys(fieldMaps[index]).forEach(function(key) {
            values[key] = text(fieldMaps[index][key]);
            if (key === 'warrantyStatus') values[key] = values[key].toUpperCase();
          });
          var rating = calculateVendorIndicatorRating(item, values);
          if (!rating.complete || !rating.valid) {
            errors.push(item.name + ': ' + (rating.error || 'lengkapi data aktual yang valid.'));
          }
          return rating;
        });
        var record = errors.length ? null : buildVendorEvaluationRecord(suppliers[0], category, {
          type: text('jenis'), date: date, evaluatedBy: text('dibuat_oleh') || getUser().name,
          approvedBy: text('diketahui_oleh'), approvalDate: approvalDate
        }, ratings);
        return { row: rowIndex + 2, code: code, category: category, errors: errors, record: record };
      });
    }

    function renderVendorImportPreview() {
      if (!pendingVendorImport) return '';
      var invalid = pendingVendorImport.filter(function(item) { return item.errors.length; }).length;
      var rows = pendingVendorImport.map(function(item) {
        var result = item.record ? item.record.weightedScore.toFixed(1) + ' (' + item.record.score + ')' : item.errors.join(' ');
        return '<tr><td class="py-2">' + item.row + '</td><td>' + esc(item.code || '-') + '</td><td>' + esc(item.category || '-') + '</td><td class="' + (item.record ? 'text-emerald-700' : 'text-rose-700') + '">' + esc(result) + '</td></tr>';
      }).join('');
      return et('div', 'space-y-2',
        et('p', 'font-semibold', pendingVendorImport.length + ' baris diperiksa; ' + invalid + ' baris bermasalah.') +
        '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr><th>Baris Excel</th><th>Kode vendor</th><th>Kategori</th><th>Nilai / masalah</th></tr></thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>' +
        (invalid ? et('p', 'text-rose-700', 'Perbaiki semua baris di file, lalu unggah ulang. Tidak ada data yang disimpan.') :
          '<button type="button" onclick="saveVendorEvaluationImport()" class="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white cursor-pointer">Simpan Semua Evaluasi</button>')
      );
    }

    function uploadVendorEvaluations(event) {
      var input = event.target;
      var file = input.files && input.files[0];
      if (!file) return;
      var importUserId = state.currentUserId;
      if (!state.isAuthenticated || !importUserId || !getUser()) {
        showToast('Upload Dibatalkan', 'Masuk kembali sebelum mengunggah evaluasi.', 'error');
        input.value = '';
        return;
      }
      pendingVendorImport = null;
      $('ve-import-preview').innerHTML = '';
      var reader = new FileReader();
      reader.onload = function(e) {
        try {
          if (!state.isAuthenticated || state.currentUserId !== importUserId || !getUser()) {
            throw new Error('Sesi berubah. Masuk kembali dan unggah file lagi.');
          }
          if (typeof XLSX === 'undefined') throw new Error('Pustaka Excel tidak tersedia. Periksa koneksi dan muat ulang aplikasi.');
          var workbook = XLSX.read(new Uint8Array(e.target.result), { type: 'array', cellDates: true });
          if (!workbook.SheetNames.length) throw new Error('File tidak memiliki lembar kerja.');
          var rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '', raw: true });
          if (!rows.length) throw new Error('File tidak memiliki baris data.');
          pendingVendorImport = prepareVendorImport(rows);
          var preview = $('ve-import-preview');
          if (preview) preview.innerHTML = renderVendorImportPreview();
        } catch (error) {
          console.error('Gagal membaca penilaian vendor:', error);
          showToast('Upload Gagal', error.message || 'File tidak dapat dibaca.', 'error');
        } finally {
          input.value = '';
        }
      };
      reader.onerror = function() {
        input.value = '';
        showToast('Upload Gagal', 'File tidak dapat dibaca dari perangkat.', 'error');
      };
      reader.readAsArrayBuffer(file);
    }

    function saveVendorEvaluationImport() {
      if (!pendingVendorImport || !pendingVendorImport.length || pendingVendorImport.some(function(item) { return item.errors.length || !item.record; })) {
        showToast('Upload Belum Valid', 'Periksa dan perbaiki semua baris sebelum menyimpan.', 'error');
        return;
      }
      if (pendingVendorImport.some(function(item) {
        return !state.suppliers.some(function(supplier) {
          return supplier.id === item.record.supplierId && !supplier.archivedAt && supplier.code === item.record.supplierCode;
        });
      })) {
        showToast('Data Vendor Berubah', 'Unggah ulang file dan periksa kembali vendor sebelum menyimpan.', 'error');
        return;
      }
      var previousEvaluations = state.vendorEvaluations.slice(), previousLogs = state.systemLogs.slice();
      var previousPending = state.pendingCloudSync, previousSavedAt = state.lastSavedAt;
      var records = pendingVendorImport.map(function(item) { return item.record; });
      state.vendorEvaluations = records.concat(state.vendorEvaluations);
      addLog('Penilaian Vendor', 'IMPORT_EVALUATIONS', records.length + ' evaluasi diimpor.');
      if (!saveState(false, true)) {
        state.vendorEvaluations = previousEvaluations;
        state.systemLogs = previousLogs;
        state.pendingCloudSync = previousPending;
        state.lastSavedAt = previousSavedAt;
        return;
      }
      pendingVendorImport = null;
      showToast('Upload Tersimpan', records.length + ' evaluasi disimpan di perangkat. Periksa status sinkronisasi.', 'success');
      renderActiveModule();
    }

    function exportVendorEvaluationsExcel() {
      var evaluations = getFilteredVendorEvaluations();
      if (!evaluations.length) {
        showToast('Data Kosong', 'Tidak ada evaluasi vendor untuk diekspor.', 'warning');
        return;
      }
      var summaryRows = [];
      var criteriaRows = [];
      evaluations.forEach(function(record) {
        summaryRows.push({
          ID_Evaluasi: record.id,
          Tanggal: record.date,
          Kode_Vendor: record.supplierCode,
          Supplier: record.supplierName,
          Kategori: record.category === 'BARANG' ? 'Barang' : 'Jasa',
          Jenis_Barang_Jasa: record.type,
          Total_Nilai_Mentah: record.rawTotal,
          Rata_Rata_Nilai: record.averageRating,
          Nilai_Akhir_Berbobot: record.weightedScore,
          Score: record.score,
          Rekomendasi: record.recommendation,
          Dibuat_Oleh: record.evaluatedBy,
          Diketahui_Oleh: record.approvedBy,
          Tanggal_Diketahui: record.approvalDate
        });
        (record.ratings || []).forEach(function(item) {
          criteriaRows.push({
            ID_Evaluasi: record.id,
            Tanggal: record.date,
            Kode_Vendor: record.supplierCode,
            Supplier: record.supplierName,
            Kategori: record.category === 'BARANG' ? 'Barang' : 'Jasa',
            Jenis_Barang_Jasa: record.type,
            Kriteria: item.name,
            Indikator: item.indicator,
            Rumus: item.formula,
            Input_Aktual: JSON.stringify(item.inputValues || {}),
            Hasil_Aktual: item.actualLabel,
            Nilai_Aktual: item.actualValue,
            Nilai: item.score,
            Keterangan_Nilai: item.ratingDescription,
            Bobot_Persen: item.weight,
            Hasil_Berbobot: item.result
          });
        });
      });
      var workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(summaryRows), 'Ringkasan');
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(criteriaRows), 'Rincian Kriteria');
      XLSX.writeFile(workbook, 'Penilaian_Vendor_' + todayIso() + '.xlsx');
    }

    function renderVendorEvaluationPrintHtml(record) {
      var grade = getVendorEvaluationGrade(Number(record.weightedScore || 0));
      var rows = (record.ratings || []).map(function(item, index) {
        var indicator = esc(item.indicator || item.name) + (item.formula ? '<div><strong>Rumus:</strong> ' + esc(item.formula) + '</div>' : '');
        return '<tr><td>' + (index + 1) + '</td><td>' + esc(item.name) + '</td><td>' + indicator + '</td><td>' + esc(item.actualLabel || '-') + '</td><td class="text-right">' + Number(item.score || 0) + '%<div>' + esc(item.ratingDescription || '') + '</div></td><td class="text-right">' + Number(item.weight || 0) + '%</td><td class="text-right">' + Number(item.result || 0).toFixed(2) + '</td></tr>';
      }).join('');
      return docHeaderHtml('FORM EVALUASI VENDOR BARANG / JASA', record.id) +
        '<div class="space-y-4 text-sm">' +
        '<table class="w-full"><tbody>' +
        '<tr><th>Nama Supplier</th><td>' + esc(record.supplierName) + '</td><th>Kategori</th><td>' + esc(record.category === 'BARANG' ? 'Barang' : 'Jasa') + '</td></tr>' +
        '<tr><th>Jenis Barang/Jasa</th><td>' + esc(record.type) + '</td><th>Tanggal Evaluasi</th><td>' + esc(record.date) + '</td></tr>' +
        '</tbody></table>' +
        '<table class="doc-table"><thead><tr><th>No</th><th>Kriteria Penilaian</th><th>Indikator / Rumus</th><th>Input / Hasil Aktual</th><th>Nilai Indikator</th><th>Bobot</th><th>Hasil Berbobot</th></tr></thead><tbody>' + rows +
        '<tr><th colspan="4">Total Nilai / Nilai Akhir Berbobot</th><th>' + Number(record.rawTotal || 0) + '</th><th>100%</th><th>' + Number(record.weightedScore || 0).toFixed(1) + '</th></tr>' +
        '<tr><th colspan="4">Rata-rata nilai kriteria</th><th>' + Number(record.averageRating || 0).toFixed(1) + '</th><td colspan="2"></td></tr>' +
        '<tr><th colspan="4">SCORE</th><th>' + esc(grade.score) + '</th><td colspan="2">' + esc(grade.recommendation) + '</td></tr>' +
        '</tbody></table>' +
        '<p>Score A: 80–100 (Direkomendasikan); B: 60–&lt;80 (Dipertimbangkan atau cari alternatif); C: 0–&lt;60 (Dianjurkan segera diterminasi).</p>' +
        '<div class="grid grid-cols-2 gap-8 pt-8 text-center"><div>Dibuat Oleh,<div style="height:80px"></div><strong>' + esc(record.evaluatedBy) + '</strong><div>Tanggal: ' + esc(record.date) + '</div></div><div>Diketahui Oleh (Purchasing),<div style="height:80px"></div><strong>' + esc(record.approvedBy || '________________') + '</strong><div>Tanggal: ' + esc(record.approvalDate || '________________') + '</div></div></div>' +
        '</div>';
    }

    function downloadVendorEvaluationsPdf() {
      var evaluations = getFilteredVendorEvaluations();
      if (!evaluations.length) {
        showToast('Data Kosong', 'Tidak ada evaluasi vendor untuk dicetak atau disimpan sebagai PDF.', 'warning');
        return;
      }
      var html = evaluations.map(function(record, index) {
        return (index ? '<div style="page-break-before:always"></div>' : '') + renderVendorEvaluationPrintHtml(record);
      }).join('');
      openPrintModal('Laporan Penilaian Vendor', html);
    }

    function buildVendorEvaluationRecord(supplier, category, details, ratingInputs) {
      var criteria = getVendorEvaluationCriteria(category);
      var ratings = criteria.map(function(item, index) {
        var rating = ratingInputs[index];
        return {
          name: item.name,
          indicator: item.indicator || item.name,
          formula: item.formula || '',
          metric: item.metric,
          inputValues: rating.inputValues,
          actualValue: rating.actualValue,
          actualLabel: rating.actualLabel,
          ratingDescription: rating.ratingDescription,
          score: rating.score,
          weight: item.weight,
          result: rating.score * item.weight / 100
        };
      });
      var metrics = calculateVendorEvaluationMetrics(category, ratings.map(function(item) { return item.score; }));
      var rawTotal = metrics.rawTotal;
      var weightedScore = metrics.weightedScore;
      var grade = getVendorEvaluationGrade(weightedScore);
      return {
        id: 'VE-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10),
        supplierId: supplier.id,
        supplierCode: supplier.code,
        supplierName: supplier.name,
        category: category,
        type: details.type,
        date: details.date,
        evaluatedBy: details.evaluatedBy,
        approvedBy: details.approvedBy,
        approvalDate: details.approvalDate,
        ratings: ratings,
        rawTotal: rawTotal,
        averageRating: metrics.averageRating,
        weightedScore: weightedScore,
        score: grade.score,
        recommendation: grade.recommendation,
        createdAt: nowTs()
      };
    }

    function saveVendorEvaluation(e) {
      e.preventDefault();
      var category = $('ve-category').value;
      var criteria = getVendorEvaluationCriteria(category);
      var supplier = state.suppliers.find(function(item) { return item.id === $('ve-supplier').value && !item.archivedAt; });
      if (!supplier) {
        showToast('Vendor Belum Dipilih', 'Pilih vendor yang terdaftar di Master Data sebelum menyimpan evaluasi.', 'warning');
        return;
      }
      if (!$('ve-reviewed').checked) {
        showToast('Periksa Data', 'Periksa nilai contoh dan centang konfirmasi sebelum menyimpan.', 'warning');
        return;
      }
      var ratingInputs = getVendorEvaluationRatingInputs(category);
      var invalidIndex = ratingInputs.findIndex(function(rating) { return rating.complete && !rating.valid; });
      if (invalidIndex !== -1) {
        showToast('Input Indikator Tidak Valid', criteria[invalidIndex].name + ': ' + ratingInputs[invalidIndex].error, 'warning');
        return;
      }
      if (ratingInputs.some(function(rating) { return !rating.complete; })) {
        showToast('Input Belum Lengkap', 'Lengkapi data aktual setiap indikator sebelum menyimpan evaluasi.', 'warning');
        return;
      }
      var record = buildVendorEvaluationRecord(supplier, category, {
        type: $('ve-type').value.trim(), date: $('ve-date').value,
        evaluatedBy: $('ve-evaluator').value.trim(), approvedBy: $('ve-approver').value.trim(),
        approvalDate: $('ve-approval-date').value
      }, ratingInputs);
      if (!Array.isArray(state.vendorEvaluations)) state.vendorEvaluations = [];
      var previousEvaluations = state.vendorEvaluations.slice(), previousLogs = state.systemLogs.slice();
      var previousPending = state.pendingCloudSync, previousSavedAt = state.lastSavedAt;
      state.vendorEvaluations.unshift(record);
      addLog('Penilaian Vendor', 'CREATE_EVALUATION', record.supplierName + ' - Score ' + record.score + ' (' + record.weightedScore.toFixed(1) + ')');
      if (!saveState(false, true)) {
        state.vendorEvaluations = previousEvaluations;
        state.systemLogs = previousLogs;
        state.pendingCloudSync = previousPending;
        state.lastSavedAt = previousSavedAt;
        return;
      }
      showToast('Evaluasi Tersimpan', 'Score ' + record.score + ' — ' + record.recommendation + '.', 'success');
      renderActiveModule();
    }

    function deleteVendorEvaluation(id) {
      var record = state.vendorEvaluations.find(function(item) { return item.id === id; });
      if (!record) {
        showToast('Evaluasi Tidak Ditemukan', 'Data evaluasi vendor tidak tersedia.', 'error');
        return;
      }
      state.vendorEvaluations = state.vendorEvaluations.filter(function(item) { return item.id !== id; });
      addLog('Penilaian Vendor', 'DELETE_EVALUATION', record.supplierName + ' - ' + record.id);
      saveState(false, true);
      renderActiveModule();
    }

    function printVendorEvaluation(id) {
      var record = state.vendorEvaluations.find(function(item) { return item.id === id; });
      if (!record) {
        showToast('Evaluasi Tidak Ditemukan', 'Data evaluasi vendor tidak tersedia.', 'error');
        return;
      }
      openPrintModal('Evaluasi Vendor ' + record.supplierName, renderVendorEvaluationPrintHtml(record));
    }

    /* MOD-18: PICKING LIST & PERSIAPAN MUAT */
    function renderPickedQtyInput(d, item, index) {
      return '<div class="space-y-0.5"><div class="flex items-center justify-end gap-1">' +
        '<input type="number" min="0" max="' + Number(item.reqQty) + '" step="any" value="' + Number(item.pickedQty || 0) +
        '" onchange="updatePickedQty(\'' + esc(d.id) + '\',' + index + ',this)" class="w-24 px-2 py-1 rounded-lg border font-mono-code text-right font-bold" aria-label="Qty aktual SKU ' + esc(item.sku) + '" />' +
        '<span>' + esc(item.uom) + '</span></div>' +
        et('div', 'text-[10px] text-slate-500 text-right', 'Pesanan: ' + esc(item.reqQty + ' ' + item.uom)) + '</div>';
    }

    function renderPickingList(c) {
      var q = (state.pickSearch || '').toLowerCase();
      var list = state.deliveryOrders.filter(function(d) {
        return d.deliveryStatus !== 'DIBATALKAN' && !d.suratJalan &&
          (!q || (d.id + ' ' + d.customer + ' ' + (d.items || []).map(function(i) { return i.sku + ' ' + i.rackCode; }).join(' ')).toLowerCase().indexOf(q) !== -1);
      });
      var pg = paginateList(list, 'picking', 6);
      var cards = pg.items.length === 0
        ? et('div', 'p-8 text-center border border-dashed rounded-xl text-xs text-slate-400', 'Belum ada Delivery Order untuk di-picking.')
        : pg.items.map(function(d) {
            var done = isPickingComplete(d);
            var sortedItems = d.items.slice().sort(function(a, b) { return String(a.rackCode).localeCompare(String(b.rackCode)); });
            return et('div', 'p-4 rounded-2xl border ' + (done ? 'bg-emerald-50/40 border-emerald-200' : 'bg-amber-50/40 border-amber-200') + ' space-y-2.5 text-xs',
              et('div', 'flex flex-wrap justify-between items-center gap-2',
                et('div', '', et('span', 'font-mono-code font-bold text-sm', esc(d.id)) + ' &bull; <strong>' + esc(d.customer) + C_TAG + 'strong> (' + esc(d.destination) + ') &bull; ' +
                  et('span', 'px-2 py-0.5 rounded font-mono-code font-bold text-[10px] ' + (done ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-200 text-amber-900'), done ? 'PICKING SELESAI (SIAP MUAT)' : 'MENUNGGU PICKING')) +
                et('div', 'flex flex-wrap gap-1.5',
                  '<button onclick="printPickingListDoc(\'' + d.id + '\')" class="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer">Cetak Picking List' + C_TAG + 'button>' +
                  (!done
                    ? '<button onclick="confirmPickingComplete(\'' + d.id + '\')" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Konfirmasi Selesai Picking' + C_TAG + 'button>'
                    : '<button onclick="switchMenu(\'outbound\')" class="px-3 py-1.5 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Ke Surat Jalan &rarr;' + C_TAG + 'button>')
                )
              ) +
              et('div', 'bg-white p-3 rounded-xl border',
                '<table class="w-full text-left font-mono-code text-[11px]"><thead><tr class="border-b text-slate-500"><th>Urutan Rak' + C_TAG + 'th><th>SKU' + C_TAG + 'th><th>Nama Material' + C_TAG + 'th><th>Batch' + C_TAG + 'th><th class="text-right">Qty Ambil' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
                sortedItems.map(function(it) {
                  var itemIndex = d.items.indexOf(it);
                  var qtyCell = done
                    ? renderPickedQtyInput(d, it, itemIndex)
                    : esc(it.reqQty + ' ' + it.uom);
                  return '<tr><td class="py-1.5 font-bold text-blue-800">' + esc(it.rackCode) + C_TAG + 'td><td class="py-1.5 font-bold">' + esc(it.sku) + C_TAG + 'td><td class="py-1.5 font-sans">' + esc(it.name) + C_TAG + 'td><td class="py-1.5">' + esc(it.batchNo) + C_TAG + 'td><td class="py-1.5 text-right font-bold">' + qtyCell + C_TAG + 'td>' + C_TAG + 'tr>';
                }).join('') +
                C_TAG + 'tbody>' + C_TAG + 'table>'
              )
            );
          }).join('');

      c.innerHTML = et('div', 'bg-white rounded-2xl border p-5 space-y-4',
        et('div', 'flex flex-wrap justify-between items-center gap-2',
          et('div', '', et('h3', 'text-sm font-bold', 'Daftar Picking List Persiapan Muat') + et('p', 'text-xs text-slate-500', 'Cetak Picking List sesuai urutan rak. Setelah picking selesai, qty aktual masih bisa disesuaikan sebelum Surat Jalan diterbitkan.')) +
          et('div', 'flex gap-2',
            '<input value="' + esc(state.pickSearch || '') + '" oninput="state.pickSearch=this.value;pageMap.picking=1;renderActiveModule();" placeholder="Cari DO / Customer / Rak..." class="px-3 py-2 rounded-xl border text-xs w-48" />' +
            '<button onclick="openDoCreatePage()" class="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer">+ Buat DO Baru' + C_TAG + 'button>'
          )
        ) + et('div', 'space-y-3', cards) + renderCompactPagination('picking', pg)
      );
    }

    function confirmPickingComplete(id) {
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (!d || d.suratJalan || isPickingComplete(d)) return;
      d.items.forEach(function(i) { i.pickedQty = i.reqQty; });
      d.pickingCompleted = true;
      addLog('Picking List', 'PICK_COMPLETE', 'Selesai picking untuk ' + id);
      saveState(false, true);
      showToast('Picking Selesai', 'Barang ' + id + ' siap dimuat & diterbitkan Surat Jalan.', 'success');
      renderApp();
    }

    function printPickingListDoc(id) {
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (!d) return;
      var sorted = d.items.slice().sort(function(a, b) { return String(a.rackCode).localeCompare(String(b.rackCode)); });
      var rows = sorted.map(function(it, i) {
        var pickQty = isPickingComplete(d) ? it.pickedQty : it.reqQty;
        return '<tr><td style="text-align:center;">' + (i + 1) + C_TAG + 'td><td style="font-family:monospace;font-weight:800;">' + esc(it.rackCode) + C_TAG + 'td><td style="font-family:monospace;font-weight:700;">' + esc(it.sku) + C_TAG + 'td><td>' + esc(it.name) + C_TAG + 'td><td style="font-family:monospace;">' + esc(it.batchNo) + C_TAG + 'td><td style="text-align:right;font-weight:800;">' + pickQty + ' ' + esc(it.uom) + C_TAG + 'td><td style="text-align:center;">[ &nbsp; ]' + C_TAG + 'td>' + C_TAG + 'tr>';
      }).join('');
      var html = docHeaderHtml('PICKING LIST GUDANG (PERSIAPAN MUAT)', 'Ref DO: ' + d.id) +
        '<div style="border:1.5px solid #0f172a;border-radius:8px;padding:10px;margin-bottom:12px;font-size:12px;display:flex;justify-content:space-between;">' +
        '<div>Tujuan Pengiriman: <strong>' + esc(d.customer) + '</strong> (' + esc(d.destination) + ')</div>' +
        '<div>Prioritas: <strong>' + esc(d.priority) + '</strong> | Dicetak: <strong>' + esc(getUser().name) + '</strong></div></div>' +
        '<table class="doc-table" style="font-size:11px;"><thead><tr><th style="width:36px;">No' + C_TAG + 'th><th>Lokasi Rak' + C_TAG + 'th><th>SKU' + C_TAG + 'th><th>Nama Barang' + C_TAG + 'th><th>Batch (FEFO)' + C_TAG + 'th><th style="text-align:right;">Qty Ambil' + C_TAG + 'th><th style="width:55px;text-align:center;">Cek' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody>' + rows + C_TAG + 'tbody>' + C_TAG + 'table>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:40px;text-align:center;font-size:11px;">' +
        '<div>Admin Gudang<div style="margin-top:44px;border-top:1.5px solid #0f172a;padding-top:4px;">' + esc(getUser().name) + '</div></div>' +
        '<div>Picker / Operator<div style="margin-top:44px;border-top:1.5px solid #0f172a;padding-top:4px;">( ........................ )</div></div>' +
        '<div>Checker Loading Dock<div style="margin-top:44px;border-top:1.5px solid #0f172a;padding-top:4px;">( ........................ )</div></div>' +
        C_TAG + 'div>';
      openPrintModal('Picking List ' + d.id, html);
    }

    /* MOD-07: SURAT JALAN KELUAR — FULL PAGE VIEW (TANPA POP-UP!) */
    function renderOutbound(c) {
      if (state.outboundView === 'create-do') {
        renderOutboundCreatePage(c);
        return;
      }
      if (state.outboundView === 'issue-sj' && state.outboundActiveDoId) {
        renderOutboundIssueSjPage(c, state.outboundActiveDoId);
        return;
      }

      var u = getUser();
      var q = (state.outboundSearch || '').toLowerCase();
      var filteredDos = state.deliveryOrders.filter(function(d) {
        var skus = (d.items || []).map(function(i) { return i.sku + ' ' + i.name; }).join(' ');
        var sj = d.suratJalan ? (d.suratJalan.sjNo + ' ' + d.suratJalan.plateNo) : '';
        return !q || (d.id + ' ' + d.customer + ' ' + d.destination + ' ' + skus + ' ' + sj).toLowerCase().indexOf(q) !== -1;
      });
      var pgDo = paginateList(filteredDos, 'outbound', 6);
      var cards = pgDo.items.length === 0
        ? et('div', 'p-8 text-center border border-dashed rounded-xl text-xs text-slate-400', 'Belum ada Delivery Order / Surat Jalan keluar.')
        : pgDo.items.map(function(d) {
            var done = isPickingComplete(d);
            var hasSj = Boolean(d.suratJalan);
            var trackingReady = isShipmentTrackingReady(d);
            var mainBtn = !done
              ? '<button onclick="printPickingListDoc(\'' + d.id + '\')" class="px-3 py-1.5 rounded-xl bg-slate-800 text-white font-semibold cursor-pointer">1. Cetak Picking List' + C_TAG + 'button><button onclick="pickDo(\'' + d.id + '\')" class="px-3 py-1.5 rounded-xl bg-amber-600 text-white font-semibold cursor-pointer">2. Selesai Picking' + C_TAG + 'button>'
              : (!hasSj
                ? '<button onclick="state.outboundView=\'issue-sj\';state.outboundActiveDoId=\'' + d.id + '\';renderActiveModule();" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Terbitkan Surat Jalan' + C_TAG + 'button>'
                : '<button onclick="printSj(\'' + d.id + '\')" class="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer">' +
                  (d.suratJalan.printOpenedAt ? 'Cetak Ulang Surat Jalan' : '1. Cetak Surat Jalan') + C_TAG + 'button>' +
                  (!trackingReady && d.suratJalan.printOpenedAt
                    ? '<button onclick="confirmSjPrint(\'' + d.id + '\')" class="px-3 py-1.5 rounded-xl bg-teal-700 text-white font-semibold cursor-pointer">2. Konfirmasi SJ Sudah Dicetak' + C_TAG + 'button>'
                    : ''));
            var gateBtn = (hasSj && trackingReady && !d.suratJalan.gateVerified && (u.role === 'SECURITY_GATE' || isSA()))
              ? '<button onclick="gateOut(\'' + d.id + '\')" class="px-3 py-1.5 rounded-xl bg-teal-700 text-white font-semibold cursor-pointer">Verifikasi Gate-Out' + C_TAG + 'button>'
              : '';
            return et('div', 'p-4 rounded-2xl border bg-slate-50 space-y-2 text-xs',
              et('div', 'flex flex-wrap justify-between gap-2',
                et('div', '', et('span', 'font-mono-code font-bold text-sm', esc(d.id)) + ' &bull; <strong>' + esc(d.customer) + C_TAG + 'strong> (' + esc(d.destination) + ') &bull; ' + et('span', 'font-mono-code text-blue-700 font-bold', d.items.length + ' SKU')) +
                et('div', 'flex flex-wrap gap-1.5', mainBtn + gateBtn + (isSA() ? '<button onclick="delDo(\'' + d.id + '\')" class="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 font-semibold cursor-pointer">Hapus' + C_TAG + 'button>' : ''))
              ) +
              et('div', 'bg-white p-2.5 rounded-xl border font-mono-code space-y-1', d.items.map(function(it, idx) {
                var qtyDisplay = done && !hasSj
                  ? renderPickedQtyInput(d, it, idx)
                  : esc(it.pickedQty + '/' + it.reqQty + ' ' + it.uom);
                return et('div', 'flex flex-wrap justify-between items-center gap-2', et('span', '', (idx + 1) + '. ' + esc(it.sku + ' - ' + it.name + ' (' + it.rackCode + ')')) + et('div', '', qtyDisplay));
              }).join(''))
            );
          }).join('');

      c.innerHTML = et('div', 'bg-white rounded-2xl border p-5 space-y-4',
        et('div', 'flex flex-wrap justify-between items-center gap-2',
          et('div', '', et('h3', 'text-sm font-bold', 'Delivery Order (DO) &amp; Surat Jalan Keluar (Multi-SKU)') + et('p', 'text-xs text-slate-500', 'Pembuatan Surat Jalan terbuka di halaman penuh agar mudah memilih banyak item SKU.')) +
          et('div', 'flex flex-wrap gap-2',
            '<input value="' + esc(state.outboundSearch || '') + '" oninput="state.outboundSearch=this.value;pageMap.outbound=1;renderActiveModule();" placeholder="Cari DO / SJ / Tujuan / SKU..." class="px-3 py-2 rounded-xl border text-xs w-48" />' +
            '<button onclick="openOutboundArchiveModal()" class="px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer">Arsip (' + (state.archivedDeliveryOrders || []).length + ')' + C_TAG + 'button>' +
            '<button onclick="openDoCreatePage()" class="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold cursor-pointer">+ Buat Surat Jalan / DO Baru' + C_TAG + 'button>'
          )
        ) + et('div', 'space-y-3', cards) + renderCompactPagination('outbound', pgDo)
      );
    }

    function renderOutboundCreatePage(c) {
      var comp = getComp();
      var avail = state.inventory.filter(function(i) { return i.bucket === 'AVAILABLE' && Number(i.qtyPcs) > 0; }).sort(function(a, b) { return new Date(a.expiryDate) - new Date(b.expiryDate); });
      if (!avail.length) {
        c.innerHTML = et('div', 'bg-white rounded-2xl border p-8 text-center space-y-3 text-xs',
          et('div', 'text-sm font-bold text-rose-700', 'Stok AVAILABLE Kosong') +
          et('p', 'text-slate-500', 'Tidak ada stok tersedia untuk dibuatkan Delivery Order / Surat Jalan.') +
          '<button onclick="state.outboundView=\'list\';renderActiveModule();" class="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer">&larr; Kembali ke Daftar' + C_TAG + 'button>'
        );
        return;
      }
      if (!doDraftItems.length) doDraftItems = [{ inventoryId: '', qty: 1 }];
      var r0 = state.recipientCompanies[0];
      var recDrop = state.recipientCompanies.length
        ? et('div', 'md:col-span-2 bg-slate-50 p-3 rounded-xl border',
            '<label class="font-semibold text-blue-800">Pilih PT Tujuan Pengiriman (Dropdown Master PT Tujuan)' + C_TAG + 'label>' +
            '<select onchange="pickRecPt(this.value)" class="w-full px-3 py-2 rounded-xl border bg-white mt-1">' +
            state.recipientCompanies.filter(function(r) { return !r.archivedAt; }).map(function(r) { return '<option value="' + r.id + '">' + esc(r.name + ' (' + (r.city || r.code) + ')') + C_TAG + 'option>'; }).join('') +
            C_TAG + 'select>')
        : '';

      c.innerHTML = et('div', 'bg-white rounded-2xl border p-6 space-y-5 text-xs',
        et('div', 'flex justify-between items-center border-b pb-3',
          et('div', '', et('span', 'text-[10px] font-mono-code font-bold text-blue-700', 'FORM HALAMAN PENUH MULTI-SKU (FEFO)') + et('h3', 'text-base font-bold text-slate-900', 'Buat Delivery Order &amp; Persiapan Surat Jalan Keluar')) +
          '<button onclick="cancelDoCreatePage()" class="px-4 py-2 rounded-xl border bg-slate-50 hover:bg-slate-100 font-semibold cursor-pointer">&larr; Kembali ke Daftar Surat Jalan' + C_TAG + 'button>'
        ) +
        '<form onsubmit="saveDo(event)" class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
          recDrop +
          '<input type="hidden" id="do-logo" value="' + (r0 ? (r0.logoDataUrl || '') : '') + '" />' +
          et('div', '', '<label class="font-semibold">Nama PT / Customer Tujuan' + C_TAG + 'label><input id="do-cust" value="' + esc(r0 ? r0.name : (comp.defaultRecipientName || '')) + '" required class="w-full px-3 py-2.5 rounded-xl border mt-1" />') +
          et('div', '', '<label class="font-semibold">Alamat Lengkap Pengiriman' + C_TAG + 'label><input id="do-dest" value="' + esc(r0 ? r0.address : (comp.defaultRecipientAddress || '')) + '" required class="w-full px-3 py-2.5 rounded-xl border mt-1" />') +
          et('div', 'md:col-span-2 space-y-2.5',
            et('div', 'flex justify-between items-center',
              '<label class="font-bold text-sm text-blue-900">Daftar Item Barang / SKU yang Dikirim (stok diurutkan berdasarkan FEFO)' + C_TAG + 'label>' +
              '<button type="button" onclick="addDoDraftLine()" class="px-3.5 py-1.5 rounded-xl bg-teal-700 text-white font-semibold cursor-pointer">+ Tambah Baris SKU Lain' + C_TAG + 'button>'
            ) +
            renderRackScanControls('do', 'Scan Rak untuk Memilih Barang Surat Jalan') +
            '<div id="do-lines-box" class="space-y-2">' + C_TAG + 'div>'
          ) +
          et('div', '', '<label class="font-semibold">Prioritas Pengiriman' + C_TAG + 'label><select id="do-prio" class="w-full px-3 py-2.5 rounded-xl border mt-1"><option value="NORMAL">NORMAL' + C_TAG + 'option><option value="URGENT">URGENT' + C_TAG + 'option>' + C_TAG + 'select>') +
          et('div', 'md:col-span-2 flex justify-end gap-2 pt-3 border-t',
            '<button type="button" onclick="cancelDoCreatePage()" class="px-4 py-2.5 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button>' +
            '<button type="submit" class="px-6 py-2.5 rounded-xl bg-blue-700 text-white font-bold cursor-pointer">Simpan DO &amp; Lanjut ke Picking List' + C_TAG + 'button>'
          ) +
        C_TAG + 'form>'
      );
      renderDoDraftLines();
    }

    function renderOutboundIssueSjPage(c, id) {
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (!d) { state.outboundView = 'list'; renderActiveModule(); return; }
      c.innerHTML = et('div', 'bg-white rounded-2xl border p-6 space-y-4 text-xs',
        et('div', 'flex justify-between items-center border-b pb-3',
          et('div', '', et('span', 'text-[10px] font-mono-code font-bold text-emerald-700', 'PENERBITAN SURAT JALAN RESMI') + et('h3', 'text-base font-bold', 'Terbitkan Surat Jalan untuk ' + esc(d.id + ' — ' + d.customer))) +
          '<button onclick="state.outboundView=\'list\';renderActiveModule();" class="px-4 py-2 rounded-xl border bg-slate-50 font-semibold cursor-pointer">&larr; Kembali ke Daftar' + C_TAG + 'button>'
        ) +
        '<form onsubmit="issueSj(event,\'' + id + '\')" class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
          et('div', '', '<label class="font-semibold">Nama Ekspedisi / Armada' + C_TAG + 'label><input id="sj-exp" required placeholder="Contoh: Armada Internal PT SPK / J&T Cargo" class="w-full px-3 py-2.5 rounded-xl border mt-1" />') +
          et('div', '', '<label class="font-semibold">No. Polisi Kendaraan' + C_TAG + 'label><input id="sj-plt" required placeholder="B 9120 UXA" class="w-full px-3 py-2.5 rounded-xl border font-mono-code uppercase mt-1" />') +
          et('div', '', '<label class="font-semibold">Nama Sopir' + C_TAG + 'label><input id="sj-drv" required class="w-full px-3 py-2.5 rounded-xl border mt-1" />') +
          et('div', '', '<label class="font-semibold">No. Segel (Seal)' + C_TAG + 'label><input id="sj-sl" value="SL-' + Math.floor(100000 + Math.random() * 899999) + '" required class="w-full px-3 py-2.5 rounded-xl border font-mono-code mt-1" />') +
          et('div', 'md:col-span-2 flex justify-end gap-2 pt-3 border-t',
            '<button type="button" onclick="state.outboundView=\'list\';renderActiveModule();" class="px-4 py-2.5 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button>' +
            '<button type="submit" class="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer">Terbitkan Surat Jalan &amp; Potong Stok' + C_TAG + 'button>'
          ) +
        C_TAG + 'form>'
      );
    }

    function pickRecPt(id) {
      var r = state.recipientCompanies.find(function(x) { return x.id === id; });
      if (!r) return;
      $('do-cust').value = r.name;
      $('do-dest').value = r.address;
      $('do-logo').value = r.logoDataUrl || '';
    }

    function openDoCreatePage() {
      doDraftItems = [];
      state.doRackFilterCode = '';
      state.outboundView = 'create-do';
      state.preserveOutboundView = true;
      switchMenu('outbound');
    }

    function openSjIssuePage(id) {
      var u = getUser();
      var d = state.deliveryOrders.find(function(item) { return item.id === id; });
      if (!u || u.role === 'SECURITY_GATE' || !canAccessMenu(u, 'outbound')) {
        showToast('Akses Ditolak', 'Akun Anda tidak memiliki akses menerbitkan Surat Jalan.', 'error');
        return;
      }
      if (!d || d.suratJalan || !isPickingComplete(d) || d.deliveryStatus === 'DIBATALKAN') {
        showToast('DO Belum Siap', 'Surat Jalan hanya dapat diterbitkan untuk DO yang selesai dipicking dan belum dibatalkan.', 'warning');
        return;
      }
      state.outboundView = 'issue-sj';
      state.outboundActiveDoId = id;
      state.preserveOutboundView = true;
      switchMenu('outbound');
    }

    function openDoCreatePageForRack(rackCode) {
      if (!canAccessMenu(getUser(), 'outbound')) {
        showToast('Akses Ditolak', 'Akun Anda tidak memiliki akses membuat DO / Surat Jalan.', 'error');
        return;
      }
      doDraftItems = [{ inventoryId: '', qty: 1 }];
      state.doRackFilterCode = rackCode;
      state.outboundView = 'create-do';
      state.preserveOutboundView = true;
      switchMenu('outbound');
    }

    function cancelDoCreatePage() {
      doDraftItems = [];
      state.doRackFilterCode = '';
      state.outboundView = 'list';
      renderActiveModule();
    }

    function renderDoDraftLines() {
      var box = $('do-lines-box');
      if (!box) return;
      var avail = state.inventory.filter(function(i) {
        return i.bucket === 'AVAILABLE' && Number(i.qtyPcs) > 0 &&
          (!state.doRackFilterCode || i.rackCode === state.doRackFilterCode);
      }).sort(function(a, b) { return new Date(a.expiryDate) - new Date(b.expiryDate); });
      var skus = [];
      avail.forEach(function(i) { if (!skus.some(function(s) { return s.sku === i.sku; })) skus.push({ sku: i.sku, name: i.name }); });
      var head = et('div', 'hidden md:grid grid-cols-12 gap-2 px-2.5 text-[10px] font-bold text-slate-500 uppercase',
        et('div', 'col-span-3', 'Nama SKU') + et('div', 'col-span-3', 'Kode Rak (FEFO)') + et('div', 'col-span-2', 'EXP') +
        et('div', 'col-span-1', 'Sisa Stok') + et('div', 'col-span-2', 'Qty') + et('div', 'col-span-1', ''));
      box.innerHTML = head + doDraftItems.map(function(line, idx) {
        var inv = avail.find(function(i) { return i.id === line.inventoryId; });
        var skuOpts = '<option value="" disabled' + (!line.sku ? ' selected' : '') + '>-- Cari nama SKU --' + C_TAG + 'option>' +
          skus.map(function(s) { return '<option value="' + esc(s.sku) + '"' + (line.sku === s.sku ? ' selected' : '') + '>' + esc(s.name + ' (' + s.sku + ')') + C_TAG + 'option>'; }).join('');
        var rackOpts = avail.filter(function(i) { return i.sku === line.sku; }).map(function(i) {
          return '<option value="' + i.id + '"' + (line.inventoryId === i.id ? ' selected' : '') + '>' + esc(i.rackCode + ' | Batch ' + (i.batchNo || '-')) + C_TAG + 'option>';
        }).join('') || '<option value="" disabled selected>-- Pilih SKU dulu --' + C_TAG + 'option>';
        var rmBtn = doDraftItems.length > 1
          ? '<button type="button" onclick="removeDoDraftLine(' + idx + ')" class="px-2.5 py-2 rounded-xl bg-rose-50 text-rose-600 font-bold cursor-pointer">Hapus' + C_TAG + 'button>'
          : '';
        return et('div', 'grid grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-xl border',
          et('div', 'col-span-12 md:col-span-3', '<select required data-placeholder="Cari nama SKU..." onchange="updateDoDraftLine(' + idx + ',\'sku\',this.value)" class="w-full px-2.5 py-2 rounded-xl border bg-white text-[11px]">' + skuOpts + C_TAG + 'select>') +
          et('div', 'col-span-12 md:col-span-3', '<select required onchange="updateDoDraftLine(' + idx + ',\'inventoryId\',this.value)" class="w-full px-2.5 py-2 rounded-xl border bg-white font-mono-code text-[11px]">' + rackOpts + C_TAG + 'select>') +
          et('div', 'col-span-6 md:col-span-2 font-mono-code text-[11px]', inv ? esc(inv.expiryDate) : '-') +
          et('div', 'col-span-6 md:col-span-1 font-mono-code text-[11px] font-bold', inv ? esc(inv.qtyPcs + ' ' + inv.uom) : '-') +
          et('div', 'col-span-9 md:col-span-2', '<input type="number" min="1" value="' + line.qty + '" oninput="updateDoDraftLine(' + idx + ',\'qty\',Number(this.value))" placeholder="Qty" required class="w-full px-2.5 py-2 rounded-xl border bg-white font-mono-code font-bold text-center" />') +
          et('div', 'col-span-3 md:col-span-1 text-right', rmBtn)
        );
      }).join('');
    }

    function addDoDraftLine() {
      var avail = state.inventory.filter(function(i) {
        return i.bucket === 'AVAILABLE' && Number(i.qtyPcs) > 0 &&
          (!state.doRackFilterCode || i.rackCode === state.doRackFilterCode);
      }).sort(function(a, b) { return new Date(a.expiryDate) - new Date(b.expiryDate); });
      if (!avail.length) return;
      doDraftItems.push({ inventoryId: '', qty: 1 });
      renderDoDraftLines();
    }

    function updateDoDraftLine(idx, key, val) {
      var line = doDraftItems[idx];
      if (!line) return;
      line[key] = val;
      if (key === 'sku') {
        var oldest = state.inventory.filter(function(i) {
          return i.sku === val && i.bucket === 'AVAILABLE' && Number(i.qtyPcs) > 0 && (!state.doRackFilterCode || i.rackCode === state.doRackFilterCode);
        }).sort(function(a, b) { return new Date(a.expiryDate) - new Date(b.expiryDate); })[0];
        line.inventoryId = oldest ? oldest.id : '';
      }
      if (key === 'sku' || key === 'inventoryId') renderDoDraftLines();
    }
    function removeDoDraftLine(idx) { if (doDraftItems.length > 1) { doDraftItems.splice(idx, 1); renderDoDraftLines(); } }

    function saveDo(e) {
      e.preventDefault();
      var reqByInv = {};
      var builtItems = [];
      for (var k = 0; k < doDraftItems.length; k++) {
        var line = doDraftItems[k];
        var inv = state.inventory.find(function(i) { return i.id === line.inventoryId; });
        var qty = Number(line.qty);
        if (!inv || qty <= 0) { showToast('Input Tidak Valid', 'Pastikan SKU dan Qty terisi benar.', 'error'); return; }
        reqByInv[inv.id] = (reqByInv[inv.id] || 0) + qty;
        if (reqByInv[inv.id] > Number(inv.qtyPcs)) { showToast('Saldo Kurang', 'Qty melebihi saldo rak.', 'error'); return; }
        var same = state.inventory.filter(function(i) { return i.sku === inv.sku && i.bucket === 'AVAILABLE' && Number(i.qtyPcs) > 0; }).sort(function(a, b) { return new Date(a.expiryDate) - new Date(b.expiryDate); });
        builtItems.push({ inventoryId: inv.id, sku: inv.sku, name: inv.name, uom: inv.uom, batchNo: inv.batchNo, rackCode: inv.rackCode, reqQty: qty, pickedQty: 0, fefoCompliant: !same.length || same[0].id === inv.id });
      }
      state.deliveryOrders.unshift({
        id: 'DO-' + Math.floor(1000 + Math.random() * 8999),
        sourceMenu: 'outbound',
        customer: $('do-cust').value, destination: $('do-dest').value, recipientLogo: $('do-logo').value || '',
        priority: $('do-prio').value, createdAt: nowTs(), deliveryStatus: 'BELUM_DIKIRIM', findingNotes: '', pickingCompleted: false,
        items: builtItems, suratJalan: null
      });
      doDraftItems = [];
      state.doRackFilterCode = '';
      state.outboundView = 'list';
      addLog('Outbound', 'CREATE_DO', $('do-cust').value + ' (' + builtItems.length + ' SKU)');
      saveState(false, true);
      showToast('DO Berhasil Dibuat', 'Silakan cetak Picking List sebelum muat barang.', 'success');
      renderApp();
    }

    function pickDo(id) {
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (!d || d.suratJalan || isPickingComplete(d)) return;
      d.items.forEach(function(i) { i.pickedQty = i.reqQty; });
      d.pickingCompleted = true;
      saveState(false, true);
      renderApp();
    }

    function updatePickedQty(id, index, input) {
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      var item = d && d.items[index];
      if (!d || !item || d.suratJalan || !isPickingComplete(d) || d.deliveryStatus === 'DIBATALKAN') return;
      var qty = Number(input.value);
      var requestedQty = Number(item.reqQty);
      if (!isFinite(requestedQty) || requestedQty <= 0 || !isFinite(qty) || qty < 0 || qty > requestedQty) {
        showToast('Qty Picking Tidak Valid', 'Qty aktual harus berada di antara 0 dan qty pesanan.', 'error');
        input.value = Number(item.pickedQty || 0);
        return;
      }
      var inventory = state.inventory.find(function(i) { return i.id === item.inventoryId; });
      var sameInventoryPicked = d.items.reduce(function(total, line, lineIndex) {
        return total + (lineIndex !== index && line.inventoryId === item.inventoryId ? Number(line.pickedQty || 0) : 0);
      }, qty);
      if (qty > 0 && (!inventory || sameInventoryPicked > Number(inventory.qtyPcs || 0))) {
        showToast('Saldo Stok Tidak Cukup', 'Qty aktual melebihi saldo stok yang tersedia pada rak tersebut.', 'error');
        input.value = Number(item.pickedQty || 0);
        return;
      }
      if (qty === Number(item.pickedQty || 0)) return;
      var oldQty = Number(item.pickedQty || 0);
      item.pickedQty = qty;
      d.pickingCompleted = true;
      addLog('Picking List', 'REVISE_PICKED_QTY', d.id + ' ' + item.sku + ': ' + oldQty + ' -> ' + qty + ' ' + item.uom);
      saveState(false, true);
    }

    function issueSj(e, id) {
      e.preventDefault();
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (!d) return;
      if (!isPickingComplete(d) || d.suratJalan) {
        showToast('Picking Belum Siap', 'Selesaikan dan periksa qty aktual picking sebelum menerbitkan Surat Jalan.', 'error');
        return;
      }
      var totalPicked = 0;
      var qtyByInventory = {};
      var inventoryById = {};
      for (var i = 0; i < d.items.length; i++) {
        var item = d.items[i];
        var pickedQty = Number(item.pickedQty);
        var requestedQty = Number(item.reqQty);
        if (!isFinite(requestedQty) || requestedQty <= 0 || !isFinite(pickedQty) || pickedQty < 0 || pickedQty > requestedQty) {
          showToast('Qty Picking Tidak Valid', 'Periksa kembali qty aktual setiap SKU sebelum menerbitkan Surat Jalan.', 'error');
          return;
        }
        totalPicked += pickedQty;
        if (pickedQty > 0) {
          var inv = state.inventory.find(function(row) { return row.id === item.inventoryId; });
          if (!inv) {
            showToast('Stok Tidak Ditemukan', 'Stok untuk SKU ' + item.sku + ' sudah tidak tersedia. Periksa stok dan qty picking.', 'error');
            return;
          }
          qtyByInventory[inv.id] = (qtyByInventory[inv.id] || 0) + pickedQty;
          inventoryById[inv.id] = inv;
        }
      }
      if (totalPicked <= 0) {
        showToast('Muatan Kosong', 'Qty aktual minimal satu SKU harus lebih dari 0 untuk menerbitkan Surat Jalan.', 'error');
        return;
      }
      var inventoryIds = Object.keys(qtyByInventory);
      for (var j = 0; j < inventoryIds.length; j++) {
        var inventoryId = inventoryIds[j];
        if (qtyByInventory[inventoryId] > Number(inventoryById[inventoryId].qtyPcs || 0)) {
          showToast('Saldo Stok Tidak Cukup', 'Qty aktual untuk salah satu SKU melebihi saldo stok yang tersedia.', 'error');
          return;
        }
      }
      var sjNo = 'SJ-2026-' + Math.floor(10000 + Math.random() * 89999);
      d.suratJalan = {
        sjNo: sjNo, issuedAt: nowTs(), issuedBy: getUser().name,
        expedition: $('sj-exp').value, plateNo: $('sj-plt').value.toUpperCase(),
        driverName: $('sj-drv').value, sealNo: $('sj-sl').value, gateVerified: false,
        printConfirmed: false
      };
      d.deliveryStatus = 'BELUM_DIKIRIM';
      d.items.forEach(function(it) {
        if (Number(it.pickedQty) <= 0) return;
        var inv = state.inventory.find(function(i) { return i.id === it.inventoryId; });
        inv.qtyPcs = Math.max(0, Number(inv.qtyPcs) - Number(it.pickedQty));
        state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'OUTBOUND', sku: it.sku, batchNo: it.batchNo, rackCode: it.rackCode, delta: -Number(it.pickedQty), refDoc: sjNo, actor: getUser().name });
      });
      cleanEmptyInventory();
      state.outboundView = 'list';
      addLog('Surat Jalan', 'ISSUE_SJ', sjNo + ' (' + d.items.length + ' SKU)');
      saveState(false, true);
      showToast('Surat Jalan Terbit', sjNo + ' berhasil diterbitkan & stok terpotong.', 'success');
      renderApp();
    }

    function printSj(id) {
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (!d || !d.suratJalan) return;
      var sj = d.suratJalan;
      var firstPrintOpen = !sj.printOpenedAt;
      if (firstPrintOpen) {
        sj.printOpenedAt = nowTs();
        saveState(false, true);
      }
      var recLogo = d.recipientLogo ? '<img src="' + d.recipientLogo + '" style="width:42px;height:42px;object-fit:contain;border:1px solid #94a3b8;border-radius:6px;padding:2px;" />' : '';
      var rows = d.items.filter(function(it) { return Number(it.pickedQty) > 0; }).map(function(it, i) {
        return '<tr><td style="text-align:center;">' + (i + 1) + C_TAG + 'td><td style="font-family:monospace;font-weight:700;">' + esc(it.sku) + C_TAG + 'td><td>' + esc(it.name) + C_TAG + 'td><td style="font-family:monospace;">' + esc(it.batchNo) + C_TAG + 'td><td style="font-family:monospace;font-weight:700;text-align:right;">' + esc(it.pickedQty + ' ' + it.uom) + C_TAG + 'td>' + C_TAG + 'tr>';
      }).join('');
      var html = docHeaderHtml('SURAT JALAN KELUAR', 'No: ' + sj.sjNo + ' | DO: ' + d.id) +
        '<div style="display:flex;justify-content:space-between;align-items:center;border:1.5px solid #0f172a;border-radius:8px;padding:12px;margin-bottom:14px;font-size:12px;">' +
        '<div style="display:flex;align-items:center;gap:10px;">' + recLogo + '<div><div style="font-size:10px;color:#475569;">Kepada Yth:</div><strong>' + esc(d.customer) + '</strong><div>' + esc(d.destination) + '</div></div></div>' +
        '<div style="font-family:monospace;">Ekspedisi: <strong>' + esc(sj.expedition) + '</strong><br/>No. Pol: <strong>' + esc(sj.plateNo) + '</strong><br/>Sopir: <strong>' + esc(sj.driverName) + '</strong> | Segel: <strong>' + esc(sj.sealNo) + '</strong></div>' +
        '<div id="sj-qr" style="width:54px;height:54px;">' + C_TAG + 'div></div>' +
        '<table class="doc-table" style="font-size:12px;"><thead><tr><th style="width:45px;text-align:center;">No' + C_TAG + 'th><th>Kode SKU' + C_TAG + 'th><th>Nama Barang' + C_TAG + 'th><th>Batch' + C_TAG + 'th><th style="text-align:right;">Qty' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody>' + rows + C_TAG + 'tbody>' + C_TAG + 'table>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:42px;text-align:center;font-size:11px;">' +
        '<div>' + esc(getComp().companyName) + '<div style="margin-top:46px;border-top:1.5px solid #0f172a;padding-top:4px;font-weight:700;">' + esc(sj.issuedBy) + '</div></div>' +
        '<div>Pengemudi<div style="margin-top:46px;border-top:1.5px solid #0f172a;padding-top:4px;font-weight:700;">' + esc(sj.driverName) + '</div></div>' +
        '<div>Penerima / Security<div style="margin-top:46px;border-top:1.5px solid #0f172a;padding-top:4px;font-weight:700;">' + (sj.gateVerified ? ('VERIFIED ' + esc(sj.gateVerifiedAt)) : '( ........................ )') + '</div></div>' +
        C_TAG + 'div>';
      openPrintModal('Surat Jalan ' + sj.sjNo, html);
      setTimeout(function() { renderQr('sj-qr', sj.sjNo + '|' + d.id, 54); }, 30);
      if (firstPrintOpen) renderActiveModule();
    }

    function confirmSjPrint(id) {
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (!d || !d.suratJalan || isShipmentTrackingReady(d)) return;
      if (!d.suratJalan.printOpenedAt) {
        showToast('Surat Jalan Belum Dicetak', 'Buka dan cetak Surat Jalan terlebih dahulu sebelum mengonfirmasi.', 'warning');
        return;
      }
      d.suratJalan.printConfirmed = true;
      d.suratJalan.printConfirmedAt = nowTs();
      d.suratJalan.printConfirmedBy = getUser().name;
      d.deliveryStatus = 'BELUM_DIKIRIM';
      addLog('Surat Jalan', 'CONFIRM_SJ_PRINT', d.suratJalan.sjNo + ' dikonfirmasi dicetak');
      saveState(false, true);
      showToast('Surat Jalan Siap Dikirim', d.suratJalan.sjNo + ' sudah dikonfirmasi dan masuk ke menu Pengiriman Customer.', 'success');
      renderApp();
    }

    function gateOut(id) {
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (d && isShipmentTrackingReady(d) && d.suratJalan) {
        d.suratJalan.gateVerified = true;
        d.suratJalan.gateVerifiedBy = getUser().name;
        d.suratJalan.gateVerifiedAt = nowTs();
        d.deliveryStatus = 'DALAM_PERJALANAN';
        addLog('Security Gate', 'GATE_OUT', d.suratJalan.sjNo);
        saveState(false, true);
        renderApp();
      }
    }
    function delDo(id) {
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (!d) return;
      var hasSj = Boolean(d.suratJalan);
      var sjNo = d.suratJalan ? d.suratJalan.sjNo : '-';
      var issuedNote = hasSj
        ? 'Surat Jalan ini sudah diterbitkan. Penghapusan hanya mengarsipkan dokumen; <strong>stok tidak dikembalikan otomatis</strong> agar ledger tidak berubah dua kali.'
        : 'Dokumen ini belum diterbitkan sebagai Surat Jalan. Hapus dan arsipkan sebagai riwayat.';
      var html = '<div class="space-y-4 text-xs">' +
        '<div class="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 space-y-2">' +
          '<div class="font-bold text-sm">Konfirmasi Arsip &amp; Hapus</div>' +
          '<div>Anda akan menghapus <strong class="font-mono-code">' + esc(d.id) + '</strong> / <strong class="font-mono-code">' + esc(sjNo) + '</strong> dari daftar aktif.</div>' +
          '<div>' + issuedNote + '</div>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl border bg-slate-50">' +
          '<div><span class="text-slate-500">Customer</span><div class="font-semibold mt-1">' + esc(d.customer) + '</div></div>' +
          '<div><span class="text-slate-500">Jumlah SKU</span><div class="font-mono-code font-bold mt-1">' + d.items.length + ' SKU</div></div>' +
        '</div>' +
        '<div class="flex justify-end gap-2">' +
          '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border bg-white font-semibold cursor-pointer">Batal</button>' +
          '<button type="button" onclick="confirmDeleteDo(\'' + esc(id) + '\')" class="px-5 py-2 rounded-xl bg-rose-600 text-white font-bold cursor-pointer">Ya, Arsipkan &amp; Hapus</button>' +
        '</div>' +
      '</div>';
      openCrudModal('KONFIRMASI HAPUS SURAT JALAN', 'Arsipkan Dokumen ' + d.id, html);
    }

    function confirmDeleteDo(id) {
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (!d) {
        closeCrudModal();
        showToast('Dokumen Tidak Ditemukan', 'Data DO/SJ sudah tidak ada pada daftar aktif.', 'warning');
        return;
      }
      if (!state.archivedDeliveryOrders) state.archivedDeliveryOrders = [];
      state.archivedDeliveryOrders.unshift({
        id: d.id,
        originalId: d.id,
        archivedAt: nowTs(),
        archivedBy: getUser().name,
        archiveReason: 'Diarsipkan melalui konfirmasi hapus dari menu Surat Jalan Keluar',
        document: JSON.parse(JSON.stringify(d))
      });
      state.deliveryOrders = state.deliveryOrders.filter(function(x) { return x.id !== id; });
      addLog('Surat Jalan', 'ARCHIVE_DELETE_SJ', d.id + (d.suratJalan ? ' / ' + d.suratJalan.sjNo : '') + ' diarsipkan oleh ' + getUser().name);
      saveState(false, true);
      closeCrudModal();
      showToast('Dokumen Diarsipkan', d.id + ' dipindahkan ke arsip dan tidak lagi ada pada daftar aktif.', 'success');
      renderApp();
    }

    function openOutboundArchiveModal() {
      var archived = state.archivedDeliveryOrders || [];
      var rows = archived.length === 0
        ? '<tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada dokumen arsip Surat Jalan.</td></tr>'
        : archived.map(function(a) {
            var d = a.document || {};
            var sjNo = d.suratJalan ? d.suratJalan.sjNo : '-';
            return '<tr>' +
              et('td', 'py-2.5 font-mono-code font-bold', esc(d.id || a.originalId)) +
              et('td', 'py-2.5 font-mono-code', esc(sjNo)) +
              et('td', 'py-2.5', esc(d.customer || '-')) +
              et('td', 'py-2.5 font-mono-code', esc(a.archivedAt || '-')) +
              et('td', 'py-2.5 text-right', '<button onclick="printArchivedDeliveryOrder(\'' + esc(a.id) + '\')" class="px-2.5 py-1 rounded bg-slate-900 text-white cursor-pointer">Lihat / Cetak' + C_TAG + 'button>') +
              C_TAG + 'tr>';
          }).join('');
      var html = '<div class="space-y-4 text-xs">' +
        '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500">' +
        '<th class="py-2">DO' + C_TAG + 'th><th class="py-2">SJ' + C_TAG + 'th><th class="py-2">Customer' + C_TAG + 'th><th class="py-2">Waktu Arsip' + C_TAG + 'th><th class="py-2 text-right">Aksi' + C_TAG + 'th>' +
        C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>' +
        '<div class="flex justify-end"><button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border bg-slate-50 font-semibold cursor-pointer">Tutup' + C_TAG + 'button>' + C_TAG + 'div>' +
      '</div>';
      openCrudModal('ARSIP SURAT JALAN', 'Dokumen DO / SJ yang Diarsipkan', html);
    }

    function printArchivedDeliveryOrder(id) {
      var archive = (state.archivedDeliveryOrders || []).find(function(a) { return a.id === id; });
      if (!archive || !archive.document) return;
      var d = archive.document;
      var sjNo = d.suratJalan ? d.suratJalan.sjNo : '-';
      var html = docHeaderHtml('ARSIP DO / SURAT JALAN', d.id + ' | ' + sjNo) +
        '<table class="doc-table" style="font-size:11px;margin-bottom:12px;"><tbody>' +
        '<tr><td><strong>DO</strong></td><td>' + esc(d.id) + '</td><td><strong>SJ</strong></td><td>' + esc(sjNo) + '</td></tr>' +
        '<tr><td><strong>Customer</strong></td><td>' + esc(d.customer) + '</td><td><strong>Tujuan</strong></td><td>' + esc(d.destination) + '</td></tr>' +
        '<tr><td><strong>Diarsipkan</strong></td><td>' + esc(archive.archivedAt) + '</td><td><strong>Petugas</strong></td><td>' + esc(archive.archivedBy) + '</td></tr>' +
        '</tbody></table>' +
        '<table class="doc-table" style="font-size:10px;"><thead><tr><th>SKU / Nama</th><th>Rak</th><th>Batch</th><th style="text-align:right;">Qty Permintaan</th><th style="text-align:right;">Qty Picking</th></tr></thead><tbody>' +
        (d.items || []).map(function(it) {
          return '<tr><td><strong>' + esc(it.sku) + '</strong> - ' + esc(it.name) + '</td><td>' + esc(it.rackCode) + '</td><td>' + esc(it.batchNo) + '</td><td style="text-align:right;">' + esc(it.reqQty) + ' ' + esc(it.uom) + '</td><td style="text-align:right;">' + esc(it.pickedQty) + ' ' + esc(it.uom) + '</td></tr>';
        }).join('') +
        '</tbody></table>';
      openPrintModal('Arsip ' + d.id, html);
    }

    /* MOD-19: PENGIRIMAN KE CUSTOMER (5 SWITCH TABS) */
    function renderDeliveryTracking(c) {
      var u = getUser();
      var canIssueSj = u && u.role !== 'SECURITY_GATE' && canAccessMenu(u, 'outbound');
      var tabs = [
        { id: 'BELUM_DIKIRIM', lbl: 'Belum Dikirim' },
        { id: 'DALAM_PERJALANAN', lbl: 'Dalam Perjalanan' },
        { id: 'SELESAI', lbl: 'Selesai' },
        { id: 'DIBATALKAN', lbl: 'Dibatalkan' },
        { id: 'TEMUAN', lbl: 'Temuan' }
      ];
      var curTab = state.deliveryTab || 'BELUM_DIKIRIM';
      var q = (state.deliverySearch || '').toLowerCase();
      var readyForSj = state.deliveryOrders.filter(function(d) {
        return isPickingComplete(d) && !d.suratJalan && d.deliveryStatus !== 'DIBATALKAN' &&
          (!q || (d.id + ' ' + d.customer + ' ' + d.destination).toLowerCase().indexOf(q) !== -1);
      });
      var readySjCards = readyForSj.length
        ? readyForSj.map(function(d) {
            return et('div', 'flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-white p-3',
              et('div', '', et('div', 'font-mono-code font-bold text-slate-900', esc(d.id) + ' &bull; ' + esc(d.customer)) +
                et('div', 'text-[11px] text-slate-500', esc(d.destination + ' | ' + d.items.length + ' SKU'))) +
              (canIssueSj
                ? '<button onclick="openSjIssuePage(\'' + esc(d.id) + '\')" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer">Terbitkan SJ' + C_TAG + 'button>'
                : et('span', 'text-[11px] text-slate-500', 'Menunggu petugas berwenang menerbitkan SJ'))
            );
          }).join('')
        : et('div', 'rounded-xl border border-dashed bg-white p-4 text-center text-[11px] text-slate-500', q ? 'Tidak ada DO siap terbit SJ yang cocok dengan pencarian.' : 'Belum ada DO selesai picking yang menunggu penerbitan SJ.');

      var tabBtns = tabs.map(function(t) {
        var cnt = state.deliveryOrders.filter(function(d) { return isShipmentTrackingReady(d) && (d.deliveryStatus || 'BELUM_DIKIRIM') === t.id; }).length;
        var act = curTab === t.id;
        return '<button onclick="state.deliveryTab=\'' + t.id + '\';pageMap.deliv=1;renderActiveModule();" class="px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ' + (act ? 'bg-blue-700 text-white shadow' : 'bg-white border text-slate-700 hover:bg-slate-50') + '">' +
          '<span>' + t.lbl + C_TAG + 'span>' +
          et('span', 'px-1.5 py-0.5 rounded-full text-[10px] font-mono-code ' + (act ? 'bg-white text-blue-800' : 'bg-slate-100 text-slate-700'), cnt) +
          C_TAG + 'button>';
      }).join('');

      var list = state.deliveryOrders.filter(function(d) {
        var st = d.deliveryStatus || 'BELUM_DIKIRIM';
        return isShipmentTrackingReady(d) && st === curTab &&
          (!q || (d.id + ' ' + d.customer + ' ' + d.destination + ' ' + (d.suratJalan ? d.suratJalan.sjNo : '')).toLowerCase().indexOf(q) !== -1);
      });
      var pg = paginateList(list, 'deliv', 8);

      var rows = pg.items.length === 0
        ? '<tr><td colspan="5" class="py-8 text-center text-slate-400">Tidak ada pengiriman pada tab ' + curTab.replace('_', ' ') + '.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pg.items.map(function(d) {
            var sjInfo = d.suratJalan ? (d.suratJalan.sjNo + ' (' + d.suratJalan.plateNo + ')') : 'Belum Terbit SJ';
            var actBtns = '';
            if (curTab === 'BELUM_DIKIRIM') {
              actBtns = '<button onclick="setDeliveryStatus(\'' + d.id + '\',\'DALAM_PERJALANAN\')" class="px-2.5 py-1 rounded bg-blue-700 text-white cursor-pointer">Kirim Sekarang' + C_TAG + 'button>' +
                '<button onclick="setDeliveryStatus(\'' + d.id + '\',\'DIBATALKAN\')" class="px-2.5 py-1 rounded bg-rose-50 text-rose-700 cursor-pointer">Batalkan' + C_TAG + 'button>';
            } else if (curTab === 'DALAM_PERJALANAN') {
              actBtns = '<button onclick="setDeliveryStatus(\'' + d.id + '\',\'SELESAI\')" class="px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer">Konfirmasi Selesai' + C_TAG + 'button>' +
                '<button onclick="openDeliveryFindingModal(\'' + d.id + '\')" class="px-2.5 py-1 rounded bg-amber-600 text-white cursor-pointer">Catat Temuan' + C_TAG + 'button>' +
                '<button onclick="setDeliveryStatus(\'' + d.id + '\',\'DIBATALKAN\')" class="px-2.5 py-1 rounded bg-rose-50 text-rose-700 cursor-pointer">Batalkan' + C_TAG + 'button>';
            } else if (curTab === 'TEMUAN') {
              actBtns = '<button onclick="setDeliveryStatus(\'' + d.id + '\',\'SELESAI\')" class="px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer">Selesaikan Temuan' + C_TAG + 'button>';
            }
            return '<tr>' +
              et('td', 'py-2.5 font-mono-code font-bold', esc(d.id) + et('div', 'text-[11px] text-blue-700', esc(sjInfo))) +
              et('td', 'py-2.5', '<strong>' + esc(d.customer) + C_TAG + 'strong>' + et('div', 'text-[11px] text-slate-500', esc(d.destination))) +
              et('td', 'py-2.5 font-mono-code text-[11px]', d.items.filter(function(i) { return Number(i.pickedQty) > 0; }).map(function(i) { return esc(i.sku + ' (' + i.pickedQty + ' ' + i.uom + ')'); }).join(', ')) +
              et('td', 'py-2.5 text-rose-700 font-medium', esc(d.findingNotes || '-')) +
              et('td', 'py-2.5 text-right space-x-1', actBtns + (d.suratJalan ? '<button onclick="printSj(\'' + d.id + '\')" class="px-2 py-1 rounded bg-slate-100 font-semibold cursor-pointer">Buka / Cetak SJ' + C_TAG + 'button>' : '')) +
              C_TAG + 'tr>';
          }).join('');

      c.innerHTML =
        et('div', 'flex flex-wrap items-center justify-between gap-2',
          et('div', 'flex flex-wrap gap-2', tabBtns) +
          (canIssueSj
            ? '<button onclick="openDoCreatePage()" class="px-3.5 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer">+ Buat DO / Surat Jalan</button>'
            : '')
        ) +
        et('div', 'rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2 text-xs',
          et('div', 'flex flex-wrap items-center justify-between gap-2',
            et('h3', 'text-sm font-bold text-emerald-950', 'DO Siap Terbit Surat Jalan') +
            et('span', 'px-2 py-0.5 rounded-full bg-white text-emerald-800 font-mono-code font-bold', readyForSj.length)
          ) + et('div', 'space-y-2', readySjCards)
        ) +
        et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('h3', 'text-sm font-bold', 'Status Pengiriman Customer: ' + curTab.replace('_', ' ')) +
            '<input value="' + esc(state.deliverySearch || '') + '" oninput="state.deliverySearch=this.value;pageMap.deliv=1;renderActiveModule();" placeholder="Cari DO / SJ / Customer..." class="px-3 py-1.5 rounded-xl border w-48" />'
          ) +
          et('div', 'overflow-x-auto',
            '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>No. DO &amp; SJ' + C_TAG + 'th><th>Customer &amp; Alamat' + C_TAG + 'th><th>Muatan SKU' + C_TAG + 'th><th>Catatan / Temuan' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>'
          ) + renderCompactPagination('deliv', pg)
        );
    }

    function setDeliveryStatus(id, st) {
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (!d) return;
      var u = getUser();
      if (!u) return;
      if (!isShipmentTrackingReady(d)) {
        showToast('Surat Jalan Belum Siap', 'Pengiriman customer hanya dapat diproses setelah Surat Jalan dikonfirmasi sudah dicetak.', 'error');
        return;
      }
      if (u.role === 'SECURITY_GATE' && d.sourceMenu !== 'outbound') {
        showToast('Akses Ditolak', 'Status pengiriman hanya dapat diperbarui dari sumber Surat Jalan Keluar.', 'error');
        return;
      }
      if (st === 'DIBATALKAN' && d.suratJalan && d.deliveryStatus !== 'DIBATALKAN') {
        d.items.forEach(function(it) {
          if (Number(it.pickedQty) <= 0) return;
          var inv = state.inventory.find(function(i) { return i.id === it.inventoryId; });
          if (inv) inv.qtyPcs = Number(inv.qtyPcs) + Number(it.pickedQty);
          else state.inventory.unshift({ id: 'INV-' + Math.floor(1000 + Math.random() * 8999), sku: it.sku, name: it.name, materialCategory: it.sku.indexOf('PM') === 0 ? 'PACKAGING_MATERIAL' : 'RAW_MATERIAL', warehouseCategoryId: 'WH-ALL', uom: it.uom, batchNo: it.batchNo, rackCode: it.rackCode, qtyPcs: Number(it.pickedQty), pcsPerBox: 1, boxesPerPallet: 40, unitVolM3: 0.005, unitPrice: 0, bucket: 'AVAILABLE', receivedDate: todayIso(), expiryDate: '2027-12-31' });
          state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'CANCEL_RETURN', sku: it.sku, batchNo: it.batchNo, rackCode: it.rackCode, delta: +Number(it.pickedQty), refDoc: d.id, actor: getUser().name });
        });
      }
      d.deliveryStatus = st;
      addLog('Pengiriman', 'STATUS_' + st, d.id + ' -> ' + st);
      saveState(false, true);
      renderApp();
    }

    function openDeliveryFindingModal(id) {
      var html = '<form onsubmit="saveDeliveryFinding(event,\'' + id + '\')" class="space-y-3 text-xs">' +
        et('div', '', '<label class="font-semibold">Jelaskan Temuan Pengiriman (Kurang/Rusak/Retur Customer)' + C_TAG + 'label><textarea id="df-note" rows="3" required class="w-full px-3 py-2 rounded-xl border mt-1">' + C_TAG + 'textarea>') +
        et('div', 'flex justify-end gap-2', '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button><button type="submit" class="px-5 py-2 rounded-xl bg-amber-600 text-white font-semibold cursor-pointer">Simpan ke Tab Temuan' + C_TAG + 'button>') +
        C_TAG + 'form>';
      openCrudModal('TEMUAN PENGIRIMAN', 'Catat Kendala ' + id, html);
    }

    function saveDeliveryFinding(e, id) {
      e.preventDefault();
      var d = state.deliveryOrders.find(function(x) { return x.id === id; });
      if (d) {
        d.deliveryStatus = 'TEMUAN';
        d.findingNotes = $('df-note').value.trim();
        addLog('Pengiriman', 'FINDING_DO', d.id + ': ' + d.findingNotes);
        saveState(false, true);
      }
      closeCrudModal();
      renderApp();
    }

    /* MOD-21: PENYESUAIAN STOK (STOCK ADJUSTMENT) + APPROVAL KEPALA GUDANG */
    function resolveSkuName(sku, fallbackName) {
      if (fallbackName && String(fallbackName).trim()) return String(fallbackName).trim();
      var m = state.skuMaster.find(function(s) { return s.sku === sku; });
      if (m && m.name) return m.name;
      var inv = state.inventory.find(function(i) { return i.sku === sku; });
      if (inv && inv.name) return inv.name;
      return '-';
    }

    function renderStockAdjustment(c) {
      var canApp = canApproveWh();
      var q = (state.adjSearch || '').toLowerCase();
      var availInv = state.inventory.filter(function(i) { return Number(i.qtyPcs) > 0; });
      var list = state.stockAdjustments.filter(function(a) {
        var sName = resolveSkuName(a.sku, a.skuName);
        return !q || (a.id + ' ' + a.sku + ' ' + sName + ' ' + a.rackCode + ' ' + a.reason).toLowerCase().indexOf(q) !== -1;
      });
      var pg = paginateList(list, 'adj');

      var rows = pg.items.length === 0
        ? '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada pengajuan penyesuaian stok.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pg.items.map(function(a) {
            var sName = resolveSkuName(a.sku, a.skuName);
            var btns = (a.status === 'PENDING_APPROVAL' && canApp)
              ? '<button onclick="revAdj(\'' + a.id + '\',\'APPROVED\')" class="px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer">Approve' + C_TAG + 'button><button onclick="revAdj(\'' + a.id + '\',\'REJECTED\')" class="px-2.5 py-1 rounded bg-rose-600 text-white cursor-pointer">Reject' + C_TAG + 'button>'
              : '';
            return '<tr>' +
              et('td', 'py-2 font-mono-code font-bold', esc(a.id) + et('div', 'font-sans font-normal text-slate-500', esc(a.date + ' | ' + a.requestedBy))) +
              et('td', 'py-2', et('div', 'font-mono-code font-bold text-blue-800', esc(a.sku)) + et('div', 'font-semibold text-slate-900', esc(sName)) + et('div', 'font-mono-code text-[11px] text-slate-500', esc(a.rackCode + ' (' + whName(a.warehouseCategoryId) + ')'))) +
              et('td', 'py-2 font-mono-code font-bold ' + (a.qtyDelta >= 0 ? 'text-emerald-700' : 'text-rose-700'), (a.qtyDelta >= 0 ? '+' : '') + a.qtyDelta + ' ' + esc(a.uom)) +
              et('td', 'py-2', esc(a.reason)) +
              et('td', 'py-2 font-mono-code font-bold', esc(a.status)) +
              et('td', 'py-2 text-right space-x-1', btns + (isSA() ? '<button onclick="delAdj(\'' + a.id + '\')" class="px-2 py-1 rounded bg-slate-100 text-rose-600 cursor-pointer">Hapus' + C_TAG + 'button>' : '')) +
              C_TAG + 'tr>';
          }).join('');

      c.innerHTML = et('div', 'grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs',
        et('div', 'lg:col-span-4 bg-white rounded-2xl border p-5 space-y-3',
          et('h3', 'text-sm font-bold', 'Ajukan Penyesuaian Stok') +
          (availInv.length === 0
            ? et('p', 'text-slate-400', 'Belum ada stok tersedia.')
            : '<form onsubmit="submitAdj(event)" class="space-y-2.5">' +
              renderRackScanControls('adjustment', 'Scan Rak untuk Penyesuaian') +
              et('div', '', '<label class="font-semibold">Pilih SKU, Nama Barang &amp; Rak' + C_TAG + 'label><select id="adj-inv" required data-placeholder="Cari dan pilih SKU / batch..." class="w-full px-3 py-2 rounded-xl border font-mono-code"><option value="" selected disabled>-- Pilih SKU / Batch --' + C_TAG + 'option>' +
                availInv.map(function(i) { return '<option value="' + i.id + '">' + esc(i.sku + ' - ' + i.name + ' | Rak: ' + i.rackCode + ' (' + i.qtyPcs + ' ' + i.uom + ')') + C_TAG + 'option>'; }).join('') +
                C_TAG + 'select>') +
              et('div', 'grid grid-cols-2 gap-2',
                et('div', '', '<label class="font-semibold">Jenis Koreksi' + C_TAG + 'label><select id="adj-type" class="w-full px-3 py-2 rounded-xl border"><option value="SUBTRACT">PENGURANGAN (-)' + C_TAG + 'option><option value="ADD">PENAMBAHAN (+)' + C_TAG + 'option><option value="DAMAGED">RUSAK / SUSUT (-)' + C_TAG + 'option>' + C_TAG + 'select>') +
                et('div', '', '<label class="font-semibold">Jumlah Qty' + C_TAG + 'label><input id="adj-qty" type="number" min="1" required class="w-full px-3 py-2 rounded-xl border font-mono-code font-bold" />')
              ) +
              et('div', '', '<label class="font-semibold">Alasan Penyesuaian' + C_TAG + 'label><input id="adj-rsn" required placeholder="Contoh: Kemasan sobek saat handling..." class="w-full px-3 py-2 rounded-xl border" />') +
              '<button type="submit" class="w-full py-2.5 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Kirim ke Kepala Gudang' + C_TAG + 'button>' +
              C_TAG + 'form>')
        ) +
        et('div', 'lg:col-span-8 bg-white rounded-2xl border p-5 space-y-3',
          et('div', 'flex justify-between items-center gap-2',
            et('h3', 'text-sm font-bold', 'Daftar Pengajuan Penyesuaian Stok') +
            '<input value="' + esc(state.adjSearch || '') + '" oninput="state.adjSearch=this.value;pageMap.adj=1;renderActiveModule();" placeholder="Cari Kode / Nama SKU / Rak..." class="px-3 py-1.5 rounded-xl border w-48" />'
          ) +
          '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>ID &amp; Pengaju' + C_TAG + 'th><th>Kode, Nama SKU &amp; Rak' + C_TAG + 'th><th>Koreksi' + C_TAG + 'th><th>Alasan' + C_TAG + 'th><th>Status' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>' +
          renderCompactPagination('adj', pg)
        )
      );
    }

    function submitAdj(e) {
      e.preventDefault();
      var inv = state.inventory.find(function(i) { return i.id === $('adj-inv').value; });
      if (!inv) { showToast('SKU Belum Dipilih', 'Pilih SKU dan batch stok sebelum mengajukan penyesuaian.', 'error'); return; }
      var t = $('adj-type').value;
      var q = Number($('adj-qty').value);
      var delta = t === 'ADD' ? +q : -q;
      var id = 'ADJ-' + Math.floor(1000 + Math.random() * 8999);
      var sName = resolveSkuName(inv.sku, inv.name);
      state.stockAdjustments.unshift({
        id: id, date: todayIso(), warehouseCategoryId: inv.warehouseCategoryId, inventoryId: inv.id,
        rackCode: inv.rackCode, sku: inv.sku, skuName: sName, uom: inv.uom, batchNo: inv.batchNo,
        adjType: t, qtyDelta: delta, reason: $('adj-rsn').value.trim(), requestedBy: getUser().name,
        status: 'PENDING_APPROVAL', reviewedBy: '', reviewedAt: ''
      });
      pushNotif(['SUPER_ADMIN', 'KEPALA_GUDANG'], 'Approval Penyesuaian Stok: ' + inv.sku + ' (' + sName + ')', getUser().name + ' mengajukan ' + (delta > 0 ? '+' : '') + delta + ' ' + inv.uom, 'stock-adjustment', 'amber');
      addLog('Penyesuaian Stok', 'SUBMIT_ADJ', id + ' (' + inv.sku + ' - ' + sName + ' ' + delta + ')');
      saveState(false, true);
      showToast('Terkirim', 'Penyesuaian ' + inv.sku + ' (' + sName + ') menunggu approval Kepala Gudang.', 'success');
      renderApp();
    }

    function revAdj(id, dec) {
      var a = state.stockAdjustments.find(function(x) { return x.id === id; });
      if (!a) return;
      a.status = dec;
      a.reviewedBy = getUser().name;
      a.reviewedAt = nowTs();
      if (dec === 'APPROVED') {
        var inv = state.inventory.find(function(i) { return i.id === a.inventoryId; });
        if (inv) inv.qtyPcs = Math.max(0, Number(inv.qtyPcs) + Number(a.qtyDelta));
        cleanEmptyInventory();
        state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'STOCK_ADJUSTMENT', sku: a.sku, batchNo: a.batchNo, rackCode: a.rackCode, delta: Number(a.qtyDelta), refDoc: a.id, actor: getUser().name });
      }
      addLog('Penyesuaian Stok', 'ADJ_' + dec, a.id);
      saveState(false, true);
      renderApp();
    }
    function delAdj(id) { state.stockAdjustments = state.stockAdjustments.filter(function(x) { return x.id !== id; }); saveState(false, true); renderActiveModule(); }

    /* MOD-22: STOCK OPNAME MENYELURUH + SCAN RAK + SWITCH TAB & POKA-YOKE ANTI-TERLEWAT */
    function renderStockOpname(c) {
      var canApp = canApproveWh();
      var reviewingSo = state.stockOpnames.find(function(so) {
        return so.id === state.soReviewId && so.status === 'PENDING_APPROVAL';
      });
      if (reviewingSo && canApp) {
        renderStockOpnameReviewPage(c, reviewingSo);
        return;
      }
      if (state.soReviewId) {
        state.soReviewId = '';
        state.soReviewItems = [];
      }
      var q = (state.soSearch || '').toLowerCase();
      var list = state.stockOpnames.filter(function(so) {
        return !q || (so.id + ' ' + so.title + ' ' + whName(so.warehouseCategoryId) + ' ' + so.status).toLowerCase().indexOf(q) !== -1;
      });
      var pg = paginateList(list, 'so');

      var draftEditor = '';
      if (state.soDraftItems && state.soDraftItems.length > 0) {
        var totalItems = state.soDraftItems.length;
        var countedItems = state.soDraftItems.filter(function(x) { return Boolean(x.counted); });
        var uncountedItems = state.soDraftItems.filter(function(x) { return !x.counted; });
        var pctDone = Math.round((countedItems.length / totalItems) * 100);
        var fTab = state.soFilterTab || 'UNCOUNTED';

        var uniqueRacks = [];
        var rackStatusMap = {};
        state.soDraftItems.forEach(function(it) {
          if (!rackStatusMap[it.rackCode]) {
            rackStatusMap[it.rackCode] = { total: 0, counted: 0 };
            uniqueRacks.push(it.rackCode);
          }
          rackStatusMap[it.rackCode].total++;
          if (it.counted) rackStatusMap[it.rackCode].counted++;
        });

        var rackDropdownOpts = '<option value="">-- Atau Pilih Manual Kode Rak (' + uniqueRacks.length + ' Rak) --' + C_TAG + 'option>' +
          uniqueRacks.map(function(rk) {
            var st = rackStatusMap[rk];
            var doneRk = st.counted === st.total;
            return '<option value="' + esc(rk) + '"' + (state.soScannedRack === rk ? ' selected' : '') + '>' + (doneRk ? '[SELESAI] ' : '[BELUM ' + st.counted + '/' + st.total + '] ') + esc(rk) + C_TAG + 'option>';
          }).join('');

        var scannedPanel = '';
        if (state.soScannedRack) {
          var rkItems = [];
          state.soDraftItems.forEach(function(it, idx) {
            if (it.rackCode === state.soScannedRack) rkItems.push({ item: it, idx: idx });
          });
          if (rkItems.length > 0) {
            scannedPanel = et('div', 'p-4 rounded-2xl bg-slate-900 text-white space-y-3 border-2 border-blue-500 shadow-lg',
              et('div', 'flex flex-wrap justify-between items-center gap-2 border-b border-slate-700 pb-2.5',
                et('div', '',
                  et('span', 'text-[10px] font-mono-code font-bold px-2 py-0.5 rounded bg-blue-600 text-white', 'HASIL SCAN RAK AKTIF') +
                  et('div', 'text-base font-mono-code font-extrabold text-emerald-400 mt-1', 'KODE RAK: ' + esc(state.soScannedRack))
                ) +
                '<button type="button" onclick="state.soScannedRack=\'\';renderActiveModule();" class="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs cursor-pointer">Tutup Panel Scan' + C_TAG + 'button>'
              ) +
              '<div class="overflow-x-auto bg-white text-slate-900 rounded-xl"><table class="w-full text-left text-xs"><thead><tr class="border-b font-mono-code text-[11px] bg-slate-100"><th class="p-2.5">Kode Rak' + C_TAG + 'th><th class="p-2.5">Kode BB / SKU &amp; Nama Barang' + C_TAG + 'th><th class="p-2.5">No. Batch' + C_TAG + 'th><th class="p-2.5">Satuan' + C_TAG + 'th><th class="p-2.5">Input Hasil SO (Hitung Fisik)' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
              rkItems.map(function(entry, k) {
                var it = entry.item;
                return '<tr>' +
                  et('td', 'p-2.5 font-mono-code font-bold text-blue-800', esc(it.rackCode)) +
                  et('td', 'p-2.5', '<strong class="font-mono-code text-slate-900">' + esc(it.sku) + C_TAG + 'strong> — ' + esc(it.name)) +
                  et('td', 'p-2.5 font-mono-code', esc(it.batchNo)) +
                  et('td', 'p-2.5 font-mono-code', esc(it.uom)) +
                  et('td', 'p-2.5', '<input id="so-scan-qty-' + entry.idx + '" type="number" min="0" value="' + (it.physicalQty === null || it.physicalQty === undefined ? '' : it.physicalQty) + '" oninput="updateManualSoItem(' + entry.idx + ',this.value)" ' + (k === 0 ? 'autofocus ' : '') + 'class="w-28 px-3 py-1.5 rounded-xl border-2 border-blue-600 font-mono-code font-extrabold text-sm text-center" />') +
                  C_TAG + 'tr>';
              }).join('') +
              C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>' +
              et('div', 'flex justify-between items-center pt-1',
                et('span', 'text-[11px] text-slate-300', 'Isi jumlah fisik pada rak ini. Angka akan ditandai selesai melalui satu tombol Selesai Hitung di bagian bawah.')
              )
            );
          }
        }

        var visibleRows = [];
        state.soDraftItems.forEach(function(it, idx) {
          if (fTab === 'UNCOUNTED' && it.counted) return;
          if (fTab === 'COUNTED' && !it.counted) return;
          visibleRows.push({ it: it, idx: idx });
        });

        var tableBodyHtml = visibleRows.length === 0
          ? '<tr><td colspan="6" class="p-6 text-center text-slate-500 font-semibold">' + (fTab === 'UNCOUNTED' ? 'Semua item sudah dihitung (0 item tersisa)! Siap kirim ke Kepala Gudang.' : 'Belum ada item pada tab ini.') + C_TAG + 'td>' + C_TAG + 'tr>'
          : visibleRows.map(function(row) {
              var it = row.it;
              var idx = row.idx;
              var stBadge = it.counted
                ? et('span', 'px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono-code font-bold text-[10px]', 'TERHITUNG')
                : et('span', 'px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-mono-code font-bold text-[10px] animate-pulse', 'BELUM DIHITUNG');
              var qtyValue = it.physicalQty === null || it.physicalQty === undefined || (!it.counted && !it.qtyEntered)
                ? ''
                : it.physicalQty;
              var qtyControl = '<input type="number" min="0" value="' + esc(qtyValue) + '" oninput="updateManualSoItem(' + idx + ',this.value)" class="w-24 px-2 py-1 rounded-lg border font-mono-code font-bold ' + (it.counted ? 'border-emerald-400 bg-emerald-50/40' : 'border-amber-400 bg-white') + '" />';
              return '<tr class="' + (!it.counted ? 'bg-amber-50/30' : 'bg-white') + '">' +
                et('td', 'p-2 font-mono-code font-bold text-blue-900', esc(it.rackCode)) +
                et('td', 'p-2', '<strong class="font-mono-code">' + esc(it.sku) + C_TAG + 'strong> - ' + esc(it.name)) +
                et('td', 'p-2 font-mono-code', esc(it.batchNo)) +
                et('td', 'p-2 font-mono-code', it.systemQty + ' ' + esc(it.uom)) +
                et('td', 'p-2 whitespace-nowrap', qtyControl) +
                et('td', 'p-2', stBadge) +
                C_TAG + 'tr>';
            }).join('');

        var pendingCountItems = state.soDraftItems.filter(function(it) { return !it.counted && it.qtyEntered; }).length;
        var submitBar = fTab === 'COUNTED'
          ? et('div', 'flex flex-wrap items-center justify-between gap-2 pt-1',
              et('span', countedItems.length > 0 ? 'text-emerald-700 font-bold' : 'text-slate-500 font-semibold',
                countedItems.length > 0
                  ? countedItems.length + ' item siap dikirim. ' + uncountedItems.length + ' item belum dihitung tetap di draft.'
                  : 'Belum ada item yang selesai dihitung.') +
              '<button type="submit" ' + (countedItems.length === 0 ? 'disabled ' : '') + 'class="px-5 py-2.5 rounded-xl ' + (countedItems.length === 0 ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-700 hover:bg-blue-800 cursor-pointer') + ' text-white font-bold">Kirim ' + countedItems.length + ' Item ke Kepala Gudang' + C_TAG + 'button>'
            )
          : et('div', 'flex flex-wrap items-center justify-between gap-2 pt-1',
              et('span', 'text-amber-700 font-semibold',
                'Isi qty item yang selesai dihitung; kosongkan yang belum. Nilai 0 dihitung sebagai hasil fisik nol.'
              ) +
              '<button id="so-finish-counts" type="button" onclick="finishStockOpnameCounts()" ' + (pendingCountItems === 0 ? 'disabled ' : '') + 'class="px-5 py-2.5 rounded-xl ' + (pendingCountItems === 0 ? 'bg-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 cursor-pointer') + ' text-white font-bold">Selesai Hitung (' + pendingCountItems + ')' + C_TAG + 'button>'
            );

        draftEditor = et('div', 'bg-blue-50/70 border border-blue-200 rounded-2xl p-5 space-y-4 text-xs',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', '',
              et('span', 'px-2 py-0.5 rounded bg-blue-700 text-white font-mono-code font-bold text-[10px]', 'POKA-YOKE ANTI-TERLEWAT AKTIF') +
              et('h4', 'font-bold text-sm text-blue-950 mt-1', 'Lembar Kerja Hitung Fisik Stock Opname (' + countedItems.length + ' / ' + totalItems + ' Item Terhitung — ' + pctDone + '%)')
            ) +
            '<button type="button" onclick="cancelStockOpnameSession()" class="px-3 py-1.5 rounded-xl bg-white border text-rose-600 font-semibold cursor-pointer">Batal Sesi' + C_TAG + 'button>'
          ) +
          et('div', 'w-full h-2.5 bg-slate-200 rounded-full overflow-hidden',
            '<div style="width:' + pctDone + '%" class="h-full transition-all ' + (pctDone === 100 ? 'bg-emerald-600' : 'bg-blue-700') + '">' + C_TAG + 'div>'
          ) +
          renderRackScanControls('opname', 'Scan Barcode / QR Lokasi Rak untuk Input Hasil SO', '<label class="block text-[11px] font-semibold text-slate-700">Atau pilih rak secara manual<select onchange="if(this.value) scanRackForSo(this.value);" class="w-full min-h-10 px-3 py-2 rounded-xl border bg-white font-mono-code font-semibold mt-1">' + rackDropdownOpts + C_TAG + 'select>' + C_TAG + 'label>') +
          scannedPanel +
          '<form onsubmit="submitStockOpnameSession(event)" class="space-y-3">' +
            '<input id="so-title" value="' + esc(state.soDraftTitle || ('Stock Opname Periode ' + todayIso())) + '" oninput="state.soDraftTitle=this.value" required class="w-full px-3 py-2 rounded-xl border bg-white font-semibold" />' +
            et('div', 'flex flex-wrap gap-2',
              '<button type="button" onclick="state.soFilterTab=\'UNCOUNTED\';renderActiveModule();" class="px-3.5 py-1.5 rounded-xl font-semibold cursor-pointer ' + (fTab === 'UNCOUNTED' ? 'bg-amber-600 text-white' : 'bg-white border text-slate-700') + '">Belum Dihitung / SO (' + uncountedItems.length + ')' + C_TAG + 'button>' +
              '<button type="button" onclick="state.soFilterTab=\'COUNTED\';renderActiveModule();" class="px-3.5 py-1.5 rounded-xl font-semibold cursor-pointer ' + (fTab === 'COUNTED' ? 'bg-emerald-600 text-white' : 'bg-white border text-slate-700') + '">Sudah Dihitung (' + countedItems.length + ')' + C_TAG + 'button>' +
              '<button type="button" onclick="state.soFilterTab=\'ALL\';renderActiveModule();" class="px-3.5 py-1.5 rounded-xl font-semibold cursor-pointer ' + (fTab === 'ALL' ? 'bg-blue-700 text-white' : 'bg-white border text-slate-700') + '">Semua Item (' + totalItems + ')' + C_TAG + 'button>'
            ) +
            '<div class="max-h-72 overflow-y-auto bg-white rounded-xl border"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] bg-slate-50"><th class="p-2">Kode Rak' + C_TAG + 'th><th class="p-2">Kode BB / SKU &amp; Nama' + C_TAG + 'th><th class="p-2">Batch' + C_TAG + 'th><th class="p-2">Sistem' + C_TAG + 'th><th class="p-2">Hitung Fisik' + C_TAG + 'th><th class="p-2">Status SO' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
            tableBodyHtml +
            C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>' +
            submitBar +
          C_TAG + 'form>'
        );
      }

      var rows = pg.items.length === 0
        ? '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada sesi Stock Opname.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pg.items.map(function(so) {
            var btns = (so.status === 'PENDING_APPROVAL' && canApp)
              ? '<button onclick="openSoApprovalPage(\'' + so.id + '\')" class="px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer">Tinjau &amp; Approve' + C_TAG + 'button><button onclick="revStockOpname(\'' + so.id + '\',\'REJECTED\')" class="px-2.5 py-1 rounded bg-rose-600 text-white cursor-pointer">Reject' + C_TAG + 'button>'
              : '';
            var reportBtns = '<button onclick="exportStockOpnameExcel(\'' + so.id + '\')" class="px-2 py-1 rounded bg-emerald-50 text-emerald-700 cursor-pointer">Excel' + C_TAG + 'button><button onclick="printStockOpnamePdf(\'' + so.id + '\')" class="px-2 py-1 rounded bg-slate-900 text-white cursor-pointer">PDF' + C_TAG + 'button>';
            return '<tr>' +
              et('td', 'py-2 font-mono-code font-bold', esc(so.id) + et('div', 'font-sans font-normal text-slate-500', esc(so.date + ' | ' + so.submittedBy))) +
              et('td', 'py-2 font-semibold', esc(so.title) + et('div', 'text-[11px] text-slate-500', esc(whName(so.warehouseCategoryId) + ' (' + (so.items ? so.items.length : 0) + ' item)'))) +
              et('td', 'py-2 font-mono-code font-bold ' + (so.totalVarianceUnit !== 0 ? 'text-rose-600' : 'text-emerald-600'), (so.totalVarianceUnit > 0 ? '+' : '') + so.totalVarianceUnit + ' Unit') +
              et('td', 'py-2 font-mono-code', fmtIDR(so.totalVarianceValue)) +
              et('td', 'py-2 font-mono-code font-bold', esc(so.status)) +
              et('td', 'py-2 text-right space-x-1', reportBtns + btns + (isSA() ? '<button onclick="delSo(\'' + so.id + '\')" class="px-2 py-1 rounded bg-slate-100 text-rose-600 cursor-pointer">Hapus' + C_TAG + 'button>' : '')) +
              C_TAG + 'tr>';
          }).join('');

      var selectedSoWarehouse = state.soDraftItems && state.soDraftItems.length ? (state.soDraftWh || '') : '';
      var soWarehouseOptions = '<option value="">-- Pilih Gudang --' + C_TAG + 'option>' +
        state.warehouseCategories.filter(function(w) { return !w.archivedAt; }).map(function(w) {
          return '<option value="' + esc(w.id) + '"' + (selectedSoWarehouse === w.id ? ' selected' : '') + '>' + esc(w.code + ' - ' + w.name) + C_TAG + 'option>';
        }).join('') +
        (state.warehouseCategories.some(function(w) { return !w.archivedAt && w.id === 'WH-ALL'; })
          ? ''
          : '<option value="WH-ALL"' + (selectedSoWarehouse === 'WH-ALL' ? ' selected' : '') + '>Gudang Umum (WH-ALL)' + C_TAG + 'option>');

      c.innerHTML =
        et('div', 'bg-white rounded-2xl border p-5 flex flex-wrap justify-between items-center gap-2 text-xs',
          et('div', 'flex flex-wrap items-center gap-2',
            '<select id="so-wh-pick" class="px-3 py-2 rounded-xl border font-semibold bg-white">' + soWarehouseOptions + C_TAG + 'select>' +
            '<button onclick="startStockOpnameSession()" class="px-4 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Mulai Sesi Stock Opname' + C_TAG + 'button>' +
            et('span', 'text-[11px] text-slate-500', 'Satu sesi hanya untuk satu gudang.')
          ) +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<input value="' + esc(state.soSearch || '') + '" oninput="state.soSearch=this.value;pageMap.so=1;renderActiveModule();" placeholder="Cari Sesi SO / Gudang..." class="px-3 py-2 rounded-xl border w-48" />' +
            '<button onclick="exportStockOpnameExcel()" class="px-3 py-2 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Export Excel' + C_TAG + 'button>' +
            '<button onclick="printStockOpnamePdf()" class="px-3 py-2 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer">Cetak PDF' + C_TAG + 'button>' +
          C_TAG + 'div>'
        ) + draftEditor +
        et('div', 'bg-white rounded-2xl border p-5 space-y-3 text-xs',
          et('h3', 'text-sm font-bold', 'Riwayat &amp; Approval Stock Opname Menyeluruh') +
          '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>ID Sesi' + C_TAG + 'th><th>Judul &amp; Gudang' + C_TAG + 'th><th>Total Selisih' + C_TAG + 'th><th>Nilai Selisih' + C_TAG + 'th><th>Status' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>' +
          renderCompactPagination('so', pg)
        );
    }

    function getStockOpnameReportSessions(id) {
      var q = (state.soSearch || '').toLowerCase();
      var sessions = state.stockOpnames.filter(function(so) {
        if (id) return so.id === id;
        return !q || (so.id + ' ' + so.title + ' ' + whName(so.warehouseCategoryId) + ' ' + so.status).toLowerCase().indexOf(q) !== -1;
      });
      return sessions;
    }

    function exportStockOpnameExcel(id) {
      var sessions = getStockOpnameReportSessions(id);
      if (!sessions.length) {
        showToast('Data Stock Opname Kosong', 'Tidak ada sesi Stock Opname untuk diekspor.', 'warning');
        return;
      }
      var wb = XLSX.utils.book_new();
      var summaryRows = sessions.map(function(so) {
        return {
          ID_Sesi: so.id,
          Tanggal: so.date,
          Judul: so.title,
          Gudang: whName(so.warehouseCategoryId),
          Jumlah_Item: (so.items || []).length,
          Total_Selisih_Unit: Number(so.totalVarianceUnit || 0),
          Nilai_Selisih: Number(so.totalVarianceValue || 0),
          Petugas: so.submittedBy || '-',
          Status: so.status,
          Reviewer: so.reviewedBy || '-',
          Waktu_Review: so.reviewedAt || '-',
          Catatan: so.notes || '-'
        };
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Ringkasan_SO');

      var detailRows = [];
      sessions.forEach(function(so) {
        (so.items || []).forEach(function(it) {
          var systemQty = Number(it.systemQty || 0);
          var physicalQty = it.physicalQty === null || it.physicalQty === undefined ? null : Number(it.physicalQty);
          var variance = physicalQty === null ? null : physicalQty - systemQty;
          detailRows.push({
            ID_Sesi: so.id,
            Tanggal_SO: so.date,
            Judul_Sesi: so.title,
            Gudang: whName(so.warehouseCategoryId),
            Status_SO: so.status,
            Kode_Rak: it.rackCode,
            Kode_SKU: it.sku,
            Nama_Barang: it.name,
            No_Batch: it.batchNo || '-',
            UoM: it.uom,
            Qty_Sistem: systemQty,
            Qty_Fisik: physicalQty,
            Selisih_Unit: variance,
            Harga_Satuan: exactNum(it.unitPrice, 0),
            Nilai_Selisih: variance === null ? 0 : variance * exactNum(it.unitPrice, 0),
            Petugas_Hitung: so.submittedBy || '-',
            Reviewer: so.reviewedBy || '-'
          });
        });
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(detailRows.length ? detailRows : [{ Keterangan: 'Tidak ada detail item pada sesi terpilih' }]), 'Detail_Item_SO');
      XLSX.writeFile(wb, (id ? 'Detail_' + id : 'Laporan_Stock_Opname') + '_' + todayIso() + '.xlsx');
    }

    function printStockOpnamePdf(id) {
      var sessions = getStockOpnameReportSessions(id);
      if (!sessions.length) {
        showToast('Data Stock Opname Kosong', 'Tidak ada sesi Stock Opname untuk dicetak.', 'warning');
        return;
      }
      var html = docHeaderHtml(id ? 'LAPORAN DETAIL STOCK OPNAME' : 'LAPORAN STOCK OPNAME &amp; DETAIL ITEM',
        sessions.length === 1 ? sessions[0].title : 'Jumlah Sesi: ' + sessions.length);
      sessions.forEach(function(so) {
        html += '<div class="print-page-break" style="margin-top:14px;">' +
          '<h3 style="font-size:12px;margin:0 0 6px;">' + esc(so.id) + ' - ' + esc(so.title) + '</h3>' +
          '<table class="doc-table" style="font-size:10px;margin-bottom:8px;"><tbody>' +
          '<tr><td><strong>Tanggal</strong></td><td>' + esc(so.date) + '</td><td><strong>Gudang</strong></td><td>' + esc(whName(so.warehouseCategoryId)) + '</td></tr>' +
          '<tr><td><strong>Petugas</strong></td><td>' + esc(so.submittedBy || '-') + '</td><td><strong>Status</strong></td><td>' + esc(so.status) + '</td></tr>' +
          '<tr><td><strong>Total Selisih</strong></td><td>' + esc((so.totalVarianceUnit > 0 ? '+' : '') + so.totalVarianceUnit + ' Unit') + '</td><td><strong>Nilai Selisih</strong></td><td>' + esc(fmtIDR(so.totalVarianceValue)) + '</td></tr>' +
          '</tbody></table>' +
          '<table class="doc-table" style="font-size:9px;"><thead><tr>' +
          '<th>Rak</th><th>SKU / Nama</th><th>Batch</th><th>UoM</th><th style="text-align:right;">Sistem</th><th style="text-align:right;">Fisik</th><th style="text-align:right;">Selisih</th><th style="text-align:right;">Nilai</th>' +
          '</tr></thead><tbody>';
        var itemRows = (so.items || []).map(function(it) {
          var systemQty = Number(it.systemQty || 0);
          var physicalQty = it.physicalQty === null || it.physicalQty === undefined ? null : Number(it.physicalQty);
          var variance = physicalQty === null ? null : physicalQty - systemQty;
          var value = variance === null ? 0 : variance * exactNum(it.unitPrice, 0);
          return '<tr>' +
            '<td>' + esc(it.rackCode) + '</td>' +
            '<td><strong>' + esc(it.sku) + '</strong><br>' + esc(it.name) + '</td>' +
            '<td>' + esc(it.batchNo || '-') + '</td>' +
            '<td>' + esc(it.uom) + '</td>' +
            '<td style="text-align:right;">' + systemQty + '</td>' +
            '<td style="text-align:right;">' + (physicalQty === null ? '-' : physicalQty) + '</td>' +
            '<td style="text-align:right;font-weight:800;">' + (variance === null ? '-' : (variance > 0 ? '+' : '') + variance) + '</td>' +
            '<td style="text-align:right;">' + esc(fmtIDR(value)) + '</td>' +
            '</tr>';
        }).join('');
        html += (itemRows || '<tr><td colspan="8" style="text-align:center;">Tidak ada detail item.</td></tr>') +
          '</tbody></table></div>';
      });
      openPrintModal(id ? 'Detail Stock Opname ' + id : 'Laporan Stock Opname', html);
    }

    function renderStockOpnameReviewPage(c, so) {
      if (!Array.isArray(state.soReviewItems) || state.soReviewItems.length !== (so.items || []).length) {
        state.soReviewItems = (so.items || []).map(function(it) { return Object.assign({}, it); });
      }
      var rows = state.soReviewItems.map(function(it, idx) {
        var physicalQty = it.physicalQty === null || it.physicalQty === undefined ? '' : it.physicalQty;
        var variance = physicalQty === '' ? '—' : Number(physicalQty) - Number(it.systemQty);
        return '<tr class="border-b last:border-b-0">' +
          et('td', 'p-2.5 font-mono-code font-bold', esc(it.sku)) +
          et('td', 'p-2.5', esc(it.name)) +
          et('td', 'p-2.5 font-mono-code', esc(it.batchNo || '-')) +
          et('td', 'p-2.5 font-mono-code font-bold text-blue-900', esc(it.rackCode)) +
          et('td', 'p-2.5 text-right font-mono-code', esc(it.systemQty) + ' ' + esc(it.uom)) +
          et('td', 'p-2.5 text-right font-mono-code', esc(it.physicalQty) + ' ' + esc(it.uom)) +
          et('td', 'p-2.5', '<input type="number" min="0" value="' + esc(physicalQty) + '" oninput="updateSoReviewQty(' + idx + ',this.value)" class="w-28 px-2.5 py-1.5 rounded-lg border-2 border-blue-500 font-mono-code font-bold text-right" />') +
          et('td', 'p-2.5 text-right font-mono-code font-bold ' + (Number(variance) === 0 ? 'text-emerald-700' : 'text-rose-700'), '<span id="so-review-diff-' + idx + '">' + esc(variance) + '</span> ' + esc(it.uom)) +
          C_TAG + 'tr>';
      }).join('');
      c.innerHTML = et('div', 'max-w-6xl mx-auto space-y-4 text-xs',
        et('div', 'flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border p-5',
          et('div', '',
            et('div', 'text-[10px] font-mono-code font-bold text-emerald-700', 'REVIEW APPROVAL STOCK OPNAME') +
            et('h2', 'text-lg font-bold text-slate-900 mt-1', esc(so.title || so.id))
          ) +
          '<button type="button" onclick="state.soReviewId=\'\';state.soReviewItems=[];renderActiveModule();" class="px-4 py-2 rounded-xl border bg-slate-50 font-semibold cursor-pointer">&larr; Kembali ke Daftar' + C_TAG + 'button>'
        ) +
        et('div', 'grid grid-cols-1 sm:grid-cols-3 gap-3',
          et('div', 'bg-white rounded-xl border p-3', et('div', 'text-slate-500', 'Nomor SO') + et('div', 'font-mono-code font-bold mt-1', esc(so.id))) +
          et('div', 'bg-white rounded-xl border p-3', et('div', 'text-slate-500', 'Gudang &amp; Pengaju') + et('div', 'font-semibold mt-1', esc(whName(so.warehouseCategoryId) + ' · ' + (so.submittedBy || '-')))) +
          et('div', 'bg-white rounded-xl border p-3', et('div', 'text-slate-500', 'Tanggal &amp; Jumlah SKU') + et('div', 'font-semibold mt-1', esc((so.date || '-') + ' · ' + state.soReviewItems.length + ' SKU')))
        ) +
        et('div', 'bg-white rounded-2xl border p-5 space-y-3',
          et('div', 'font-semibold text-blue-900', 'Periksa semua SKU dan jumlah. Qty pada kolom Revisi Qty dapat diubah sebelum approval.') +
          '<div class="overflow-x-auto"><table class="w-full text-left min-w-[850px]"><thead><tr class="border-b bg-slate-50 text-slate-600"><th class="p-2.5">SKU</th><th class="p-2.5">Nama</th><th class="p-2.5">Batch</th><th class="p-2.5">Rak</th><th class="p-2.5 text-right">Qty Sistem</th><th class="p-2.5 text-right">Qty Diajukan</th><th class="p-2.5 text-right">Revisi Qty</th><th class="p-2.5 text-right">Selisih Revisi</th></tr></thead><tbody class="divide-y">' +
          (rows || '<tr><td colspan="8" class="p-6 text-center text-slate-500">Tidak ada detail SKU pada Stock Opname ini.</td></tr>') +
          '</tbody></table></div>' +
          et('div', 'flex flex-wrap justify-end gap-2 pt-2',
            '<button type="button" onclick="revStockOpname(\'' + so.id + '\',\'REJECTED\')" class="px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold cursor-pointer">Tolak' + C_TAG + 'button>' +
            '<button type="button" onclick="revStockOpname(\'' + so.id + '\',\'APPROVED\')" class="px-5 py-2 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Approve Qty Revisi' + C_TAG + 'button>'
          )
        )
      );
    }

    function openSoApprovalPage(id) {
      var so = state.stockOpnames.find(function(item) { return item.id === id; });
      if (!so || so.status !== 'PENDING_APPROVAL' || !canApproveWh()) return;
      if (!Array.isArray(so.items) || !so.items.length) {
        showToast('Detail SO Kosong', 'Stock Opname ini tidak memiliki rincian SKU untuk diperiksa.', 'error');
        return;
      }
      state.soReviewId = id;
      state.soReviewItems = so.items.map(function(it) { return Object.assign({}, it); });
      renderActiveModule();
    }

    function updateSoReviewQty(idx, value) {
      if (!state.soReviewItems[idx]) return;
      var raw = String(value).trim();
      var qty = raw === '' ? null : Number(raw);
      state.soReviewItems[idx].physicalQty = qty !== null && isFinite(qty) ? qty : null;
      var diff = $('so-review-diff-' + idx);
      if (diff) diff.textContent = qty === null || !isFinite(qty) ? '—' : String(qty - Number(state.soReviewItems[idx].systemQty));
    }

    function cancelStockOpnameSession() {
      var hasCountedResults = state.soDraftItems.some(function(item) {
        return item.counted || item.qtyEntered;
      });
      if (hasCountedResults && !window.confirm('Hasil hitung Stock Opname yang sudah dimasukkan akan hilang. Yakin ingin membatalkan sesi?')) return;
      state.soDraftItems = [];
      state.soDraftTitle = '';
      state.soDraftPart = 1;
      state.soScannedRack = '';
      renderActiveModule();
    }

    function startStockOpnameSession(rackCode) {
      if (state.soDraftItems && state.soDraftItems.length) {
        showToast('Sesi Stock Opname Aktif', 'Lanjutkan sesi yang masih berjalan atau batalkan sesi tersebut sebelum memulai sesi baru.', 'warning');
        return;
      }
      var wh = $('so-wh-pick') ? $('so-wh-pick').value : '';
      if (!wh || wh === 'ALL') {
        showToast('Pilih Gudang', 'Pilih satu gudang terlebih dahulu. Setiap gudang harus memiliki sesi Stock Opname terpisah.', 'warning');
        return;
      }
      var items = state.inventory.filter(function(i) {
        return (i.warehouseCategoryId || 'WH-ALL') === wh && Number(i.qtyPcs) > 0 && (!rackCode || i.rackCode === rackCode);
      });
      if (!items.length) { showToast('Stok Kosong', 'Tidak ada item stok pada gudang tersebut.', 'warning'); return; }
      state.soDraftItems = items.map(function(i) {
        return { inventoryId: i.id, rackCode: i.rackCode, sku: i.sku, name: i.name, uom: i.uom, batchNo: i.batchNo, systemQty: Number(i.qtyPcs), physicalQty: null, qtyEntered: false, counted: false, unitPrice: exactNum(i.unitPrice, 0) };
      });
      state.soDraftWh = wh;
      state.soDraftTitle = rackCode ? 'Stock Opname Rak ' + rackCode + ' ' + todayIso() : 'Stock Opname Periode ' + todayIso();
      state.soDraftPart = 1;
      state.soFilterTab = 'UNCOUNTED';
      state.soScannedRack = '';
      renderActiveModule();
      setTimeout(function() {
        toggleRackScanPanel('opname');
        var scanInput = $('rack-scan-input-opname');
        if (scanInput) scanInput.focus();
      }, 40);
    }

    function startStockOpnameForRack(rackCode) {
      if (!canAccessMenu(getUser(), 'stock-opname')) {
        showToast('Akses Ditolak', 'Akun Anda tidak memiliki akses ke Stock Opname.', 'error');
        return;
      }
      if (state.soDraftItems && state.soDraftItems.length) {
        switchMenu('stock-opname');
        showToast('Sesi Stock Opname Aktif', 'Selesaikan atau batalkan sesi aktif sebelum membuat sesi untuk rak lain.', 'warning');
        return;
      }
      var rack = state.racks.find(function(item) { return item.code === rackCode; });
      if (!rack) {
        showToast('Rak Tidak Ditemukan', 'Lokasi rak tidak lagi tersedia di master.', 'error');
        return;
      }
      switchMenu('stock-opname');
      if ($('so-wh-pick')) $('so-wh-pick').value = rack.warehouseCategoryId || 'WH-ALL';
      startStockOpnameSession(rackCode);
    }

    function openCycleCountForRack(rackCode) {
      if (!canAccessMenu(getUser(), 'cycle-count')) {
        showToast('Akses Ditolak', 'Akun Anda tidak memiliki akses ke Cycle Count.', 'error');
        return;
      }
      var rack = state.racks.find(function(item) { return item.code === rackCode; });
      if (!rack) {
        showToast('Rak Tidak Ditemukan', 'Lokasi rak tidak lagi tersedia di master.', 'error');
        return;
      }
      state.ccWhFilter = rack.warehouseCategoryId === 'WH-ALL' ? 'ALL' : (rack.warehouseCategoryId || 'ALL');
      state.ccRackFilter = rack.code;
      switchMenu('cycle-count');
    }

    function scanRackForSo(rawCode) {
      var code = String(rawCode || '').trim().toUpperCase();
      if (!code) return;
      var matches = state.soDraftItems.filter(function(it) { return it.rackCode.toUpperCase() === code; });
      if (!matches.length) {
        showToast('Poka-Yoke: Rak Tidak Cocok', 'Kode rak "' + code + '" tidak ditemukan dalam sesi Stock Opname aktif ini.', 'error');
        if ($('rack-scan-input-opname')) { $('rack-scan-input-opname').value = ''; $('rack-scan-input-opname').focus(); }
        return;
      }
      state.soScannedRack = code;
      renderActiveModule();
      setTimeout(function() {
        toggleRackScanPanel('opname');
        var firstIdx = state.soDraftItems.findIndex(function(it) { return it.rackCode === code; });
        if (firstIdx !== -1 && $('so-scan-qty-' + firstIdx)) {
          $('so-scan-qty-' + firstIdx).focus();
          $('so-scan-qty-' + firstIdx).select();
        }
      }, 40);
    }

    function updateManualSoItem(idx, val) {
      if (!state.soDraftItems[idx]) return;
      var raw = String(val).trim();
      state.soDraftItems[idx].qtyEntered = raw !== '';
      state.soDraftItems[idx].physicalQty = raw === '' ? null : Math.max(0, Number(raw) || 0);
      var finishButton = $('so-finish-counts');
      if (finishButton) {
        var pendingCount = state.soDraftItems.filter(function(it) { return !it.counted && it.qtyEntered; }).length;
        finishButton.disabled = pendingCount === 0;
        finishButton.textContent = 'Selesai Hitung (' + pendingCount + ')';
        finishButton.className = 'px-5 py-2.5 rounded-xl ' + (pendingCount === 0 ? 'bg-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 cursor-pointer') + ' text-white font-bold';
      }
    }

    function finishStockOpnameCounts() {
      var completed = 0;
      state.soDraftItems.forEach(function(it) {
        if (!it.counted && it.qtyEntered && it.physicalQty !== null) {
          it.counted = true;
          completed++;
        }
      });
      if (!completed) {
        showToast('Belum Ada Qty', 'Isi jumlah fisik terlebih dahulu. Biarkan kolom kosong untuk item yang belum dihitung.', 'warning');
        return;
      }
      state.soScannedRack = '';
      state.soFilterTab = 'COUNTED';
      showToast('Hitung Selesai', completed + ' item dipindahkan ke tab Sudah Dihitung.', 'success');
      renderActiveModule();
    }

    function submitStockOpnameSession(e) {
      e.preventDefault();
      if (state.soFilterTab !== 'COUNTED') {
        showToast('Pilih Tab Sudah Dihitung', 'Kirim hasil Stock Opname melalui tab Sudah Dihitung.', 'warning');
        return;
      }
      var submittedItems = state.soDraftItems.filter(function(it) { return it.counted; });
      if (!submittedItems.length) {
        showToast('Belum Ada Hasil', 'Hitung minimal 1 item sebelum mengirim hasil Stock Opname.', 'warning');
        return;
      }
      if (submittedItems.some(function(it) { return it.physicalQty === null || it.physicalQty === undefined || !isFinite(Number(it.physicalQty)); })) {
        showToast('Qty Belum Lengkap', 'Lengkapi jumlah fisik pada tab Sudah Dihitung sebelum mengirim.', 'warning');
        return;
      }
      var remainingItems = state.soDraftItems.filter(function(it) { return !it.counted; });
      var title = ($('so-title').value || state.soDraftTitle || '').trim();
      if (!title) { showToast('Judul Wajib Diisi', 'Isi judul Stock Opname sebelum mengirim.', 'error'); return; }
      var part = Number(state.soDraftPart) || 1;
      var totVar = 0, totVal = 0;
      submittedItems.forEach(function(it) {
        var diff = Number(it.physicalQty) - Number(it.systemQty);
        totVar += diff;
        totVal += diff * exactNum(it.unitPrice, 0);
      });
      var id = 'SO-' + Math.floor(1000 + Math.random() * 8999);
      state.stockOpnames.unshift({
        id: id, date: todayIso(), warehouseCategoryId: state.soDraftWh || 'WH-ALL',
        title: title + (remainingItems.length > 0 || part > 1 ? ' (Bagian ' + part + ')' : ''),
        partNumber: part, items: submittedItems.map(function(it) { return Object.assign({}, it); }),
        totalVarianceUnit: totVar, totalVarianceValue: totVal, submittedBy: getUser().name,
        status: 'PENDING_APPROVAL', reviewedBy: '', reviewedAt: '', notes: ''
      });
      state.soDraftItems = remainingItems;
      state.soDraftTitle = remainingItems.length ? title : '';
      state.soDraftPart = remainingItems.length ? part + 1 : 1;
      state.soFilterTab = remainingItems.length ? 'UNCOUNTED' : 'ALL';
      state.soScannedRack = '';
      pushNotif(['SUPER_ADMIN', 'KEPALA_GUDANG'], 'Approval Stock Opname: ' + id, getUser().name + ' mengirim ' + submittedItems.length + ' item SO (selisih ' + totVar + ' unit).', 'stock-opname', 'amber');
      addLog('Stock Opname', 'SUBMIT_SO', id + ' (' + submittedItems.length + ' item)');
      saveState(false, true);
      showToast('Terkirim', remainingItems.length
        ? submittedItems.length + ' item dikirim. ' + remainingItems.length + ' item belum dihitung tetap di draft.'
        : 'Seluruh hasil Stock Opname dikirim untuk menunggu approval Kepala Gudang.', 'success');
      renderApp();
    }

    function revStockOpname(id, dec) {
      var so = state.stockOpnames.find(function(x) { return x.id === id; });
      if (!so || so.status !== 'PENDING_APPROVAL' || !canApproveWh()) return;
      if (dec === 'APPROVED') {
        if (!Array.isArray(so.items) || !Array.isArray(state.soReviewItems) || state.soReviewItems.length !== so.items.length) {
          showToast('Review Tidak Lengkap', 'Detail Stock Opname tidak cocok dengan data yang akan disetujui. Buka kembali halaman review.', 'error');
          return;
        }
        var reviewedItems = [];
        for (var itemIdx = 0; itemIdx < so.items.length; itemIdx++) {
          var reviewedQty = state.soReviewItems[itemIdx].physicalQty;
          if (reviewedQty === null || reviewedQty === undefined || !isFinite(Number(reviewedQty)) || Number(reviewedQty) < 0) {
            showToast('Qty Revisi Tidak Valid', 'Pastikan seluruh qty SKU terisi dengan angka nol atau lebih sebelum approval.', 'error');
            return;
          }
          reviewedItems.push(Object.assign({}, so.items[itemIdx], { physicalQty: Number(reviewedQty) }));
        }
        so.items = reviewedItems;
        so.totalVarianceUnit = 0;
        so.totalVarianceValue = 0;
        so.items.forEach(function(it) {
          var diff = Number(it.physicalQty) - Number(it.systemQty);
          so.totalVarianceUnit += diff;
          so.totalVarianceValue += diff * exactNum(it.unitPrice, 0);
        });
      }
      so.status = dec;
      so.reviewedBy = getUser().name;
      so.reviewedAt = nowTs();
      if (dec === 'APPROVED' && Array.isArray(so.items)) {
        so.items.forEach(function(it) {
          var diff = Number(it.physicalQty) - Number(it.systemQty);
          var inv = state.inventory.find(function(i) { return i.id === it.inventoryId; });
          if (inv) inv.qtyPcs = Number(it.physicalQty);
          if (diff !== 0) {
            state.ledger.unshift({ id: 'LDG-' + Math.floor(1000 + Math.random() * 8999), date: todayIso(), timestamp: nowTs(), type: 'STOCK_OPNAME_ADJ', sku: it.sku, batchNo: it.batchNo, rackCode: it.rackCode, delta: diff, refDoc: so.id, actor: getUser().name });
          }
        });
        cleanEmptyInventory();
      }
      addLog('Stock Opname', 'SO_' + dec, so.id);
      state.soReviewId = '';
      state.soReviewItems = [];
      saveState(false, true);
      renderApp();
    }
    function delSo(id) { state.stockOpnames = state.stockOpnames.filter(function(x) { return x.id !== id; }); saveState(false, true); renderActiveModule(); }

    /* MOD-06: CYCLE COUNT */
    function renderCycleCount(c) {
      var canApp = canApproveWh();
      var wh = state.ccWhFilter || 'ALL';
      var q = (state.ccSearch || '').toLowerCase();
      var inv = (wh === 'ALL' ? state.inventory : state.inventory.filter(function(i) { return i.warehouseCategoryId === wh; })).filter(function(i) {
        return Number(i.qtyPcs) > 0 && (!state.ccRackFilter || i.rackCode === state.ccRackFilter);
      });
      var empOpts = '<option value="' + esc(getUser().name) + '">' + esc(getUser().name) + C_TAG + 'option>' +
        state.employees.filter(function(e) { return e.status === 'ACTIVE'; }).map(function(e) { return '<option value="' + esc(e.name) + '">' + esc(e.name) + C_TAG + 'option>'; }).join('');

      var ccForm = inv.length === 0
        ? et('p', 'text-slate-400', state.ccRackFilter ? 'Rak ' + esc(state.ccRackFilter) + ' tidak memiliki stok di gudang terpilih.' : 'Belum ada stok untuk di-cycle count.')
        : '<form onsubmit="submitCc(event)" class="space-y-3">' +
          et('div', '', '<label class="font-semibold">Pilih Rak &amp; SKU (Blind Mode)' + C_TAG + 'label><select id="cc-inv" required data-placeholder="Cari dan pilih rak / SKU..." class="w-full px-3 py-2 rounded-xl border font-mono-code"><option value="" selected disabled>-- Pilih Rak &amp; SKU --' + C_TAG + 'option>' + inv.map(function(i) { return '<option value="' + i.id + '">' + esc(i.rackCode + ' | ' + i.sku + ' (' + i.name + ')') + C_TAG + 'option>'; }).join('') + C_TAG + 'select>') +
          et('div', '', '<label class="font-semibold">Karyawan Penghitung' + C_TAG + 'label><select id="cc-pic" class="w-full px-3 py-2 rounded-xl border">' + empOpts + C_TAG + 'select>') +
          et('div', '', '<label class="font-semibold">Hasil Hitung Fisik' + C_TAG + 'label><input id="cc-qty" type="number" min="0" required class="w-full px-3 py-2 rounded-xl border font-mono-code font-bold" />') +
          et('div', '', '<label class="font-semibold">Catatan' + C_TAG + 'label><input id="cc-note" class="w-full px-3 py-2 rounded-xl border" />') +
          '<button type="submit" class="w-full py-2.5 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Kirim Approval' + C_TAG + 'button>' +
          C_TAG + 'form>';

      var filteredCc = state.cycleCounts.filter(function(cc) {
        return !q || (cc.rackCode + ' ' + cc.sku + ' ' + (cc.skuName || '') + ' ' + cc.submittedBy + ' ' + cc.status).toLowerCase().indexOf(q) !== -1;
      });
      var pgCc = paginateList(filteredCc, 'cc');

      var ccRows = pgCc.items.length === 0
        ? '<tr><td colspan="6" class="py-6 text-center text-slate-400">Belum ada tugas Cycle Count.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pgCc.items.map(function(cc) {
            var btns = (cc.status === 'PENDING_APPROVAL' && canApp)
              ? '<button onclick="revCc(\'' + cc.id + '\',\'APPROVED\')" class="px-2 py-1 rounded bg-emerald-600 text-white cursor-pointer">Approve' + C_TAG + 'button><button onclick="revCc(\'' + cc.id + '\',\'REJECTED\')" class="px-2 py-1 rounded bg-rose-600 text-white cursor-pointer">Reject' + C_TAG + 'button>'
              : '';
            return '<tr>' +
              et('td', 'py-2 font-mono-code font-bold', esc(cc.rackCode) + et('div', 'font-sans font-normal', esc(cc.sku + ' - ' + cc.submittedBy))) +
              et('td', 'py-2 font-mono-code', canApp ? cc.systemQty : '***') +
              et('td', 'py-2 font-mono-code font-bold', cc.physicalQty) +
              et('td', 'py-2 font-mono-code font-bold', canApp ? cc.variance : '***') +
              et('td', 'py-2 font-bold', esc(cc.status)) +
              et('td', 'py-2 text-right space-x-1', btns + (isSA() ? '<button onclick="delCc(\'' + cc.id + '\')" class="px-2 py-1 rounded bg-slate-100 text-rose-600 cursor-pointer">Hapus' + C_TAG + 'button>' : '')) +
              C_TAG + 'tr>';
          }).join('');

      c.innerHTML = et('div', 'grid grid-cols-1 lg:grid-cols-12 gap-5',
        et('div', 'lg:col-span-5 bg-white rounded-2xl border p-5 space-y-3 text-xs',
          et('div', 'flex justify-between items-center', et('span', 'text-[10px] font-mono-code font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800', 'BLIND COUNT') + '<select onchange="state.ccWhFilter=this.value;renderActiveModule();" class="px-2.5 py-1 rounded-lg border text-xs bg-white">' + whOpts(wh) + C_TAG + 'select>') +
          et('h3', 'text-sm font-bold', 'Input Hitungan Fisik Lapangan') +
          renderRackScanControls('cycle', 'Scan Rak untuk Cycle Count') +
          ccForm
        ) +
        et('div', 'lg:col-span-7 bg-white rounded-2xl border p-5 space-y-3',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('h3', 'text-sm font-bold', 'Approval Selisih (Variance)') +
            '<input value="' + esc(state.ccSearch || '') + '" oninput="state.ccSearch=this.value;pageMap.cc=1;renderActiveModule();" placeholder="Cari Rak / SKU / Petugas..." class="px-3 py-1.5 rounded-xl border text-xs w-44" />'
          ) +
          '<table class="w-full text-left text-xs"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Rak / SKU' + C_TAG + 'th><th>Sistem' + C_TAG + 'th><th>Fisik' + C_TAG + 'th><th>Selisih' + C_TAG + 'th><th>Status' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + ccRows + C_TAG + 'tbody>' + C_TAG + 'table>' +
          renderCompactPagination('cc', pgCc)
        )
      );
    }

    function submitCc(e) {
      e.preventDefault();
      var inv = state.inventory.find(function(i) { return i.id === $('cc-inv').value; });
      if (!inv) { showToast('SKU Belum Dipilih', 'Pilih rak dan SKU yang akan dihitung.', 'error'); return; }
      var phys = Math.max(0, Number($('cc-qty').value) || 0);
      var sys = Number(inv.qtyPcs || 0);
      var variance = phys - sys;
      var pic = $('cc-pic').value || getUser().name;
      var note = ($('cc-note').value || '').trim();
      var id = 'CC-' + Math.floor(1000 + Math.random() * 8999);
      state.cycleCounts.unshift({
        id: id,
        date: todayIso(),
        rackCode: inv.rackCode,
        warehouseCategoryId: inv.warehouseCategoryId || 'WH-ALL',
        inventoryId: inv.id,
        sku: inv.sku,
        skuName: resolveSkuName(inv.sku, inv.name),
        batchNo: inv.batchNo,
        systemQty: sys,
        physicalQty: phys,
        variance: variance,
        unitPrice: exactNum(inv.unitPrice, 0),
        notes: note,
        submittedBy: pic,
        status: 'PENDING_APPROVAL',
        reviewedBy: '',
        reviewedAt: ''
      });
      pushNotif(['SUPER_ADMIN', 'KEPALA_GUDANG'], 'Approval Cycle Count: ' + inv.rackCode, pic + ' mengirim hasil Blind Count ' + inv.sku + ' (fisik: ' + phys + ' ' + inv.uom + ').', 'cycle-count', 'amber');
      addLog('Cycle Count', 'SUBMIT_CC', id + ' (' + inv.rackCode + ' | ' + inv.sku + ' fisik=' + phys + ')');
      saveState(false, true);
      showToast('Terkirim', 'Hasil Blind Cycle Count ' + id + ' menunggu approval Kepala Gudang.', 'success');
      renderApp();
    }

    function revCc(id, dec) {
      var cc = state.cycleCounts.find(function(x) { return x.id === id; });
      if (!cc) return;
      cc.status = dec;
      cc.reviewedBy = getUser().name;
      cc.reviewedAt = nowTs();
      if (dec === 'APPROVED') {
        var inv = state.inventory.find(function(i) { return i.id === cc.inventoryId; });
        if (inv) {
          inv.qtyPcs = Math.max(0, Number(cc.physicalQty));
        } else if (Number(cc.physicalQty) > 0) {
          var rkObj = state.racks.find(function(r) { return r.code === cc.rackCode; });
          var m = state.skuMaster.find(function(s) { return s.sku === cc.sku; });
          state.inventory.unshift({
            id: cc.inventoryId || ('INV-' + Math.floor(1000 + Math.random() * 8999)),
            sku: cc.sku,
            name: resolveSkuName(cc.sku, cc.skuName),
            materialCategory: m ? m.materialCategory : (cc.sku.indexOf('PM') === 0 ? 'PACKAGING_MATERIAL' : 'RAW_MATERIAL'),
            warehouseCategoryId: (rkObj && rkObj.warehouseCategoryId) || 'WH-ALL',
            uom: (m && m.uom) || 'UNIT',
            batchNo: cc.batchNo || 'BTH-CC',
            rackCode: cc.rackCode,
            qtyPcs: Number(cc.physicalQty),
            pcsPerBox: 1,
            boxesPerPallet: 40,
            unitVolM3: 0.005,
            unitPrice: exactNum(cc.unitPrice, 0),
            bucket: 'AVAILABLE',
            receivedDate: todayIso(),
            expiryDate: '2027-12-31'
          });
        }
        cleanEmptyInventory();
        if (Number(cc.variance) !== 0) {
          state.ledger.unshift({
            id: 'LDG-' + Math.floor(1000 + Math.random() * 8999),
            date: todayIso(),
            timestamp: nowTs(),
            type: 'CYCLE_COUNT_ADJ',
            sku: cc.sku,
            batchNo: cc.batchNo,
            rackCode: cc.rackCode,
            delta: Number(cc.variance),
            refDoc: cc.id,
            actor: getUser().name
          });
        }
      }
      addLog('Cycle Count', 'CC_' + dec, cc.id + ' (' + cc.rackCode + ' variance=' + cc.variance + ')');
      saveState(false, true);
      showToast('Cycle Count ' + dec, 'Status audit ' + cc.id + ' diperbarui.', dec === 'APPROVED' ? 'success' : 'warning');
      renderApp();
    }

    function delCc(id) {
      state.cycleCounts = state.cycleCounts.filter(function(x) { return x.id !== id; });
      saveState(false, true);
      renderApp();
    }

    /* MOD-23: MUTASI STOK (STOCK LEDGER) */
    function getFilteredMutations() {
      var wh = state.mutWhFilter || 'ALL';
      var tp = state.mutTypeFilter || 'ALL';
      var dFrom = state.mutDateFrom || '';
      var dTo = state.mutDateTo || '';
      var q = (state.mutSearch || '').toLowerCase();

      return state.ledger.filter(function(l) {
        var rkObj = state.racks.find(function(r) { return r.code === l.rackCode; });
        var lWh = (rkObj && rkObj.warehouseCategoryId) || 'WH-ALL';
        var sName = resolveSkuName(l.sku, '');
        var lDate = String(l.date || '').slice(0, 10);
        return (wh === 'ALL' || lWh === wh) &&
          (tp === 'ALL' || l.type === tp) &&
          (!dFrom || !lDate || lDate >= dFrom) &&
          (!dTo || !lDate || lDate <= dTo) &&
          (!q || (l.id + ' ' + l.type + ' ' + l.sku + ' ' + sName + ' ' + l.batchNo + ' ' + l.rackCode + ' ' + l.refDoc + ' ' + l.actor).toLowerCase().indexOf(q) !== -1);
      });
    }

    function renderStockMutation(c) {
      var list = getFilteredMutations();
      var pg = paginateList(list, 'mut');
      var totIn = list.filter(function(x) { return Number(x.delta) > 0; }).reduce(function(s, x) { return s + Number(x.delta || 0); }, 0);
      var totOut = list.filter(function(x) { return Number(x.delta) < 0; }).reduce(function(s, x) { return s + Math.abs(Number(x.delta || 0)); }, 0);
      var netDelta = totIn - totOut;

      var types = [
        'ALL', 'INBOUND_SUPPLIER', 'INBOUND', 'UPLOAD_IMPORT', 'OUTBOUND',
        'TRANSFER_IN', 'TRANSFER_OUT', 'WH_TRANSFER_IN', 'WH_TRANSFER_OUT',
        'STOCK_ADJUSTMENT', 'STOCK_OPNAME_ADJ', 'CYCLE_COUNT_ADJ', 'CANCEL_RETURN'
      ];

      var rows = pg.items.length === 0
        ? '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada catatan mutasi stok sesuai filter.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pg.items.map(function(l) {
            var d = Number(l.delta || 0);
            var rkObj = state.racks.find(function(r) { return r.code === l.rackCode; });
            var lWh = (rkObj && rkObj.warehouseCategoryId) || 'WH-ALL';
            var badgeCls = d > 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : (d < 0 ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-slate-100 text-slate-700 border-slate-200');
            return '<tr>' +
              et('td', 'py-2.5 font-mono-code', esc(l.timestamp) + et('div', 'text-[10px] text-slate-400', esc(l.id))) +
              et('td', 'py-2.5', et('span', 'px-2 py-0.5 rounded border font-mono-code font-bold text-[10px] ' + badgeCls, esc(l.type))) +
              et('td', 'py-2.5', et('div', 'font-mono-code font-bold text-blue-800', esc(l.sku)) + et('div', 'font-semibold text-slate-900', esc(resolveSkuName(l.sku, ''))) + et('div', 'font-mono-code text-[10px] text-slate-500', 'Batch: ' + esc(l.batchNo || '-'))) +
              et('td', 'py-2.5 font-mono-code', esc(l.rackCode || '-') + et('div', 'font-sans text-[11px] text-slate-500', esc(whName(lWh)))) +
              et('td', 'py-2.5 text-right font-mono-code font-extrabold text-sm ' + (d > 0 ? 'text-emerald-600' : (d < 0 ? 'text-rose-600' : 'text-slate-600')), (d > 0 ? '+' : '') + d.toLocaleString('id-ID')) +
              et('td', 'py-2.5', et('div', 'font-mono-code font-bold text-slate-800', esc(l.refDoc || '-')) + et('div', 'text-[11px] text-slate-500', 'Oleh: ' + esc(l.actor || '-'))) +
              C_TAG + 'tr>';
          }).join('');

      c.innerHTML =
        et('div', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4',
          et('div', 'bg-white rounded-2xl border p-4', et('span', 'text-xs text-slate-500 font-semibold', 'Total Jurnal Mutasi') + et('div', 'text-2xl font-extrabold font-mono-code mt-1', list.length.toLocaleString('id-ID') + ' ' + et('span', 'text-xs font-normal text-slate-500', 'Baris'))) +
          et('div', 'bg-white rounded-2xl border p-4', et('span', 'text-xs text-slate-500 font-semibold', 'Total Stok Masuk (+)') + et('div', 'text-2xl font-extrabold font-mono-code text-emerald-600 mt-1', '+' + totIn.toLocaleString('id-ID'))) +
          et('div', 'bg-white rounded-2xl border p-4', et('span', 'text-xs text-slate-500 font-semibold', 'Total Stok Keluar (-)') + et('div', 'text-2xl font-extrabold font-mono-code text-rose-600 mt-1', '-' + totOut.toLocaleString('id-ID'))) +
          et('div', 'bg-white rounded-2xl border p-4', et('span', 'text-xs text-slate-500 font-semibold', 'Net Pergerakan Stok') + et('div', 'text-2xl font-extrabold font-mono-code ' + (netDelta >= 0 ? 'text-blue-700' : 'text-amber-600') + ' mt-1', (netDelta > 0 ? '+' : '') + netDelta.toLocaleString('id-ID')))
        ) +
        et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
          et('div', 'flex flex-wrap justify-between items-center gap-2 border-b pb-3',
            et('div', 'flex flex-wrap items-center gap-2',
              '<input value="' + esc(state.mutSearch || '') + '" oninput="state.mutSearch=this.value;pageMap.mut=1;renderActiveModule();" placeholder="Cari SKU / Rak / Ref / Pelaku..." class="px-3 py-2 rounded-xl border w-48" />' +
              '<select onchange="state.mutWhFilter=this.value;pageMap.mut=1;renderActiveModule();" class="px-3 py-2 rounded-xl border font-semibold bg-white">' + whOpts(state.mutWhFilter || 'ALL') + C_TAG + 'select>' +
              '<select onchange="state.mutTypeFilter=this.value;pageMap.mut=1;renderActiveModule();" class="px-3 py-2 rounded-xl border font-mono-code bg-white">' +
                types.map(function(t) { return '<option value="' + t + '"' + ((state.mutTypeFilter || 'ALL') === t ? ' selected' : '') + '>' + (t === 'ALL' ? 'Semua Jenis Mutasi' : t) + C_TAG + 'option>'; }).join('') +
              C_TAG + 'select>' +
              '<input type="date" value="' + esc(state.mutDateFrom || '') + '" onchange="state.mutDateFrom=this.value;pageMap.mut=1;renderActiveModule();" title="Dari Tanggal" class="px-2.5 py-2 rounded-xl border font-mono-code" />' +
              '<input type="date" value="' + esc(state.mutDateTo || '') + '" onchange="state.mutDateTo=this.value;pageMap.mut=1;renderActiveModule();" title="Sampai Tanggal" class="px-2.5 py-2 rounded-xl border font-mono-code" />' +
              '<button type="button" onclick="state.mutWhFilter=\'ALL\';state.mutTypeFilter=\'ALL\';state.mutDateFrom=\'\';state.mutDateTo=\'\';state.mutSearch=\'\';pageMap.mut=1;renderActiveModule();" class="px-3 py-2 rounded-xl border bg-slate-50 hover:bg-slate-100 font-semibold cursor-pointer">Reset' + C_TAG + 'button>'
            ) +
            et('div', 'flex gap-2',
              '<button onclick="exportExcel(getFilteredMutations().map(function(l){return {ID:l.id,Waktu:l.timestamp,Jenis:l.type,SKU:l.sku,Nama_Barang:resolveSkuName(l.sku,\'\'),Batch:l.batchNo,Rak:l.rackCode,Delta:l.delta,Referensi:l.refDoc,Pelaku:l.actor};}),\'StockLedger\',\'Mutasi_Stok_\'+todayIso()+\'.xlsx\')" class="px-3 py-2 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Export Excel' + C_TAG + 'button>' +
              '<button onclick="printMutationPdf()" class="px-3 py-2 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer">Cetak PDF' + C_TAG + 'button>'
            )
          ) +
          et('div', 'overflow-x-auto',
            '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Waktu &amp; ID' + C_TAG + 'th><th>Jenis Mutasi' + C_TAG + 'th><th>SKU &amp; Nama Material' + C_TAG + 'th><th>Lokasi Rak &amp; Gudang' + C_TAG + 'th><th class="text-right">Perubahan Qty' + C_TAG + 'th><th>Referensi &amp; Pelaku' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>'
          ) + renderCompactPagination('mut', pg)
        );
    }

    function printMutationPdf() {
      var list = getFilteredMutations().slice(0, 200);
      var html = docHeaderHtml('BUKU BESAR MUTASI STOK (STOCK LEDGER)', list.length + ' TRANSAKSI') +
        '<table class="doc-table" style="font-size:10px;"><thead><tr><th>Waktu' + C_TAG + 'th><th>Jenis Mutasi' + C_TAG + 'th><th>SKU &amp; Nama' + C_TAG + 'th><th>Rak' + C_TAG + 'th><th style="text-align:right;">Delta' + C_TAG + 'th><th>Ref &amp; Pelaku' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody>' +
        list.map(function(l) {
          var d = Number(l.delta || 0);
          return '<tr><td style="font-family:monospace;">' + esc(l.timestamp) + C_TAG + 'td><td style="font-family:monospace;font-weight:700;">' + esc(l.type) + C_TAG + 'td><td><strong>' + esc(l.sku) + '</strong> - ' + esc(resolveSkuName(l.sku, '')) + C_TAG + 'td><td style="font-family:monospace;">' + esc(l.rackCode) + C_TAG + 'td><td style="font-family:monospace;font-weight:800;text-align:right;">' + (d > 0 ? '+' : '') + d + C_TAG + 'td><td>' + esc(l.refDoc + ' (' + l.actor + ')') + C_TAG + 'td>' + C_TAG + 'tr>';
        }).join('') +
        C_TAG + 'tbody>' + C_TAG + 'table>';
      openPrintModal('Cetak Mutasi Stok (Stock Ledger)', html);
    }

    /* MOD-08: LAPORAN LENGKAP SEMUA MODUL & EXPORT EXCEL DASHBOARD */
    function buildFullReportData() {
      var pType = state.reportPeriodType || 'MONTHLY';
      var wh = state.reportWhFilter || 'ALL';
      var q = (state.reportSearch || '').toLowerCase();
      var dFrom = state.reportDateFrom;
      var dTo = state.reportDateTo;
      var lbl = '';
      if (pType === 'DAILY') { dFrom = dTo = state.reportDate; lbl = 'Harian: ' + dFrom; }
      else if (pType === 'WEEKLY') {
        var dt = new Date(state.reportDate);
        var s7 = new Date(dt.getTime() - 6 * 86400000);
        dFrom = s7.toISOString().slice(0, 10);
        dTo = state.reportDate;
        lbl = 'Mingguan: ' + dFrom + ' s/d ' + dTo;
      } else if (pType === 'MONTHLY') { dFrom = state.reportMonth + '-01'; dTo = state.reportMonth + '-31'; lbl = 'Bulanan: ' + state.reportMonth; }
      else lbl = 'Periode: ' + dFrom + ' s/d ' + dTo;

      var matchQ = function(str) { return !q || String(str || '').toLowerCase().indexOf(q) !== -1; };
      var inPeriod = function(dtStr) {
        var d = String(dtStr || '').slice(0, 10);
        if (!d) return true;
        return d >= dFrom && d <= dTo;
      };

      var racks = wh === 'ALL' ? state.racks : state.racks.filter(function(r) { return r.warehouseCategoryId === wh; });
      var inv = (wh === 'ALL' ? state.inventory : state.inventory.filter(function(i) { return i.warehouseCategoryId === wh; })).filter(function(i) {
        return Number(i.qtyPcs) > 0 && matchQ(i.sku + ' ' + i.name + ' ' + i.rackCode + ' ' + i.batchNo);
      });
      var occSet = {};
      inv.forEach(function(i) { if (Number(i.qtyPcs) > 0) occSet[i.rackCode] = true; });
      var occPct = racks.length ? ((racks.filter(function(r) { return occSet[r.code]; }).length / racks.length) * 100).toFixed(1) : '0.0';
      var totalUnits = inv.reduce(function(s, i) { return s + Number(i.qtyPcs || 0); }, 0);
      var totalVal = inv.reduce(function(s, i) { return s + (Number(i.qtyPcs || 0) * exactNum(i.unitPrice, 0)); }, 0);

      var pDos = state.deliveryOrders.filter(function(d) {
        return inPeriod(d.createdAt) && matchQ(d.id + ' ' + d.customer + ' ' + d.destination + ' ' + (d.items || []).map(function(i) { return i.sku + ' ' + i.name; }).join(' '));
      });
      var totDoItm = 0, fefoOk = 0;
      pDos.forEach(function(d) { d.items.forEach(function(it) { totDoItm++; if (it.fefoCompliant !== false) fefoOk++; }); });
      var fefoPct = totDoItm > 0 ? ((fefoOk / totDoItm) * 100).toFixed(1) : '100.0';

      var rmAll = inv.filter(function(i) { return i.materialCategory === 'RAW_MATERIAL' && Number(i.qtyPcs) > 0; });
      var rm6 = rmAll.map(function(i) { return Object.assign({}, i, { age: agingDays(i.receivedDate) }); }).filter(function(i) { return i.age >= 180; });
      var rm6Pct = rmAll.length ? ((rm6.length / rmAll.length) * 100).toFixed(1) : '0.0';

      var grns = state.supplierReceipts.filter(function(r) {
        return (wh === 'ALL' || r.warehouseCategoryId === wh) && inPeriod(r.date) && matchQ(r.id + ' ' + r.supplierName + ' ' + r.poNo + ' ' + r.sku + ' ' + r.skuName);
      });
      var docks = state.bongkarMuat.filter(function(b) {
        return (wh === 'ALL' || b.warehouseCategoryId === wh) && inPeriod(b.date) && matchQ(b.id + ' ' + b.plateNo + ' ' + b.originDestination + ' ' + dockItemsText(b));
      });
      var docksDone = docks.filter(function(b) { return b.status === 'SELESAI' && b.durationMins !== null && !isNaN(Number(b.durationMins)); });
      var avgTat = docksDone.length ? Math.round(docksDone.reduce(function(s, b) { return s + Number(b.durationMins || 0); }, 0) / docksDone.length) : 0;

      var whTrfs = state.warehouseTransfers.filter(function(t) {
        return (wh === 'ALL' || t.fromWarehouseId === wh || t.toWarehouseId === wh) && inPeriod(t.date) && matchQ(t.id + ' ' + t.sku + ' ' + t.skuName);
      });
      var adjs = state.stockAdjustments.filter(function(a) {
        return (wh === 'ALL' || a.warehouseCategoryId === wh) && inPeriod(a.date) && matchQ(a.id + ' ' + a.sku + ' ' + resolveSkuName(a.sku, a.skuName) + ' ' + a.reason);
      });
      var sos = state.stockOpnames.filter(function(so) {
        return (wh === 'ALL' || so.warehouseCategoryId === wh) && inPeriod(so.date) && matchQ(so.id + ' ' + so.title);
      });
      var ccs = state.cycleCounts.filter(function(cc) {
        var ccWh = cc.warehouseCategoryId;
        if (!ccWh) {
          var ccInv = state.inventory.find(function(i) { return i.id === cc.inventoryId; });
          var ccRack = state.racks.find(function(r) { return r.code === cc.rackCode; });
          ccWh = ccInv ? ccInv.warehouseCategoryId : (ccRack && ccRack.warehouseCategoryId);
        }
        return (wh === 'ALL' || ccWh === wh) && inPeriod(cc.date) && matchQ(cc.id + ' ' + cc.rackCode + ' ' + cc.sku + ' ' + (cc.skuName || '') + ' ' + cc.submittedBy + ' ' + cc.status);
      });
      var revCc = ccs.filter(function(x) { return x.status === 'APPROVED' || x.status === 'REJECTED'; });
      var sysCc = revCc.reduce(function(s, x) { return s + Math.max(0, Number(x.systemQty || 0)); }, 0);
      var varCc = revCc.reduce(function(s, x) { return s + Math.abs(Number(x.variance || 0)); }, 0);
      var iraPct = sysCc > 0 ? Math.max(0, ((sysCc - varCc) / sysCc) * 100).toFixed(1) : '100.0';

      var led = state.ledger.filter(function(l) {
        return inPeriod(l.date) && matchQ(l.type + ' ' + l.sku + ' ' + l.rackCode + ' ' + l.refDoc + ' ' + l.actor);
      });
      var assets = (wh === 'ALL' ? state.assets : state.assets.filter(function(a) { return a.warehouseCategoryId === wh; })).filter(function(a) { return matchQ(a.assetCode + ' ' + a.name + ' ' + a.category); });
      var emps = (wh === 'ALL' ? state.employees : state.employees.filter(function(e) { return e.warehouseCategoryId === wh; })).filter(function(e) { return matchQ(e.empCode + ' ' + e.name + ' ' + e.position); });

      return {
        lbl: lbl, dFrom: dFrom, dTo: dTo, wh: wh,
        occPct: occPct, fefoPct: fefoPct, rm6Pct: rm6Pct, iraPct: iraPct, avgTat: avgTat,
        totalUnits: totalUnits, totalVal: totalVal,
        inv: inv, grns: grns, pDos: pDos, docks: docks, docksDone: docksDone,
        whTrfs: whTrfs, adjs: adjs, sos: sos, ccs: ccs, led: led, rm6: rm6,
        assets: assets, emps: emps
      };
    }

    function buildKpiAnalysis(r) {
      var occ = Number(r.occPct);
      var occStatus = occ >= 75 && occ <= 85 ? 'BAIK' : (occ < 75 ? 'UNDERUTILIZED' : 'PERINGATAN');
      var fefo = Number(r.fefoPct);
      var ira = Number(r.iraPct);
      var rmPct = Number(r.rm6Pct);
      var tat = Number(r.avgTat);
      return [
        {
          indikator: 'Warehouse Occupancy',
          nilai: r.occPct + '%',
          target: '75% - 85%',
          status: occStatus,
          analisis: occ < 75
            ? 'Penggunaan slot gudang masih di bawah rentang ideal. Evaluasi konsolidasi stok atau layout untuk meningkatkan efisiensi.'
            : (occ <= 85
              ? 'Okupansi berada pada rentang target ideal dan masih memiliki ruang penanganan operasional.'
              : 'Okupansi mendekati kapasitas penuh; risiko kepadatan put-away, staging, dan pengambilan barang meningkat.'),
          tindakLanjut: occ > 85
            ? 'Prioritaskan konsolidasi stok, redistribusi rak/gudang, dan alokasi staging tambahan.'
            : 'Pertahankan pemantauan berkala dan optimalkan layout rak.'
        },
        {
          indikator: 'Kepatuhan FEFO',
          nilai: r.fefoPct + '%',
          target: '>=' + '98%',
          status: fefo >= 98 ? 'BAIK' : 'PERLU PERBAIKAN',
          analisis: fefo >= 98
            ? 'Pemilihan batch sudah mayoritas mengikuti prinsip FEFO sehingga risiko kedaluwarsa dapat dikendalikan.'
            : 'Terdapat transaksi outbound yang tidak memilih batch paling awal kadaluwarsa atau data FEFO belum lengkap.',
          tindakLanjut: 'Audit batch terpilih pada dokumen DO/SJ dan pastikan sortir otomatis selalu memilih expired date paling awal.'
        },
        {
          indikator: 'Raw Material > 6 Bulan',
          nilai: r.rm6.length + ' batch (' + r.rm6Pct + '%)',
          target: '0 batch / 0%',
          status: r.rm6.length === 0 ? 'BAIK' : (rmPct <= 10 ? 'PERHATIAN' : 'KRITIS'),
          analisis: r.rm6.length === 0
            ? 'Tidak ditemukan stok Raw Material berumur lebih dari 180 hari pada periode dan gudang terpilih.'
            : 'Terdapat stok Raw Material berumur lebih dari 180 hari yang berpotensi menjadi slow-moving atau tidak layak pakai.',
          tindakLanjut: 'Susun daftar prioritas pemakaian, cek kondisi fisik/batch, dan koordinasikan retur, redistribusi, atau disposisi.'
        },
        {
          indikator: 'Inventory Record Accuracy (IRA)',
          nilai: r.iraPct + '%',
          target: '>=' + '99%',
          status: ira >= 99 ? 'BAIK' : (ira >= 95 ? 'PERHATIAN' : 'KRITIS'),
          analisis: ira >= 99
            ? 'Selisih fisik terhadap catatan sistem sangat rendah dan akurasi persediaan berada pada standar.'
            : 'Akurasi catatan stok belum mencapai target; risiko salah lokasi, salah hitung, atau transaksi belum tercatat meningkat.',
          tindakLanjut: ira >= 99
            ? 'Pertahankan Cycle Count rutin pada lokasi high-turnover.'
            : 'Tinjau variance, lakukan Cycle Count pada rak bermasalah, dan audit mutasi serta bukti transaksi.'
        },
        {
          indikator: 'Rata-Rata Bongkar Muat (TAT)',
          nilai: r.avgTat + ' menit',
          target: '<= 45 menit',
          status: tat === 0 ? 'BELUM ADA DATA' : (tat <= 45 ? 'BAIK' : (tat <= 60 ? 'PERHATIAN' : 'KRITIS')),
          analisis: tat === 0
            ? 'Belum ada truk selesai dengan durasi valid pada periode dan gudang terpilih.'
            : (tat <= 45
              ? 'Waktu bongkar/muat rata-rata berada dalam target operasional.'
              : 'Waktu bongkar/muat rata-rata melampaui target, sehingga antrean dan waktu tunggu truk berpotensi meningkat.'),
          tindakLanjut: tat > 45
            ? 'Tinjau antrean loading dock, jumlah petugas, kesiapan dokumen, dan bottleneck proses.'
            : 'Lanjutkan pemantauan TAT per jenis bongkar/muat.'
        },
        {
          indikator: 'Valuasi Stok',
          nilai: fmtIDR(r.totalVal),
          target: 'Nilai informasi',
          status: 'MONITOR',
          analisis: 'Valuasi merupakan perkalian qty fisik dan harga satuan pada saldo aktif; nilainya dipengaruhi komposisi RM/PM dan mutasi.',
          tindakLanjut: 'Bandingkan dengan periode sebelumnya dan tindak lanjuti batch bernilai tinggi atau stok slow-moving.'
        }
      ];
    }

    function buildKpiAnalysisSection(r) {
      var rows = buildKpiAnalysis(r).map(function(x) {
        var statusClass = x.status === 'BAIK'
          ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
          : (x.status === 'MONITOR' || x.status === 'BELUM ADA DATA'
            ? 'text-slate-700 bg-slate-50 border-slate-200'
            : (x.status === 'UNDERUTILIZED' || x.status === 'PERHATIAN'
              ? 'text-amber-700 bg-amber-50 border-amber-200'
              : 'text-rose-700 bg-rose-50 border-rose-200'));
        return '<tr>' +
          et('td', 'py-2.5 font-bold text-slate-900', esc(x.indikator)) +
          et('td', 'py-2.5 font-mono-code font-bold text-blue-800', esc(x.nilai)) +
          et('td', 'py-2.5 font-mono-code', esc(x.target)) +
          et('td', 'py-2.5', '<span class="px-2 py-1 rounded-lg border text-[10px] font-mono-code font-bold ' + statusClass + '">' + esc(x.status) + C_TAG + 'span>') +
          et('td', 'py-2.5 text-slate-700', esc(x.analisis)) +
          et('td', 'py-2.5 text-slate-700', esc(x.tindakLanjut)) +
          C_TAG + 'tr>';
      }).join('');
      return et('div', 'bg-white rounded-2xl border p-5 space-y-3',
        et('div', '',
          et('h3', 'text-sm font-bold', 'Analisis Setiap Indikator KPI') +
          et('p', 'text-[11px] text-slate-500 mt-1', 'Evaluasi otomatis berdasarkan nilai aktual, target operasional, dan rekomendasi tindak lanjut.')
        ) +
        '<div class="overflow-x-auto"><table class="w-full text-left text-xs min-w-[900px]"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500">' +
        '<th class="py-2">Indikator' + C_TAG + 'th><th class="py-2">Nilai Aktual' + C_TAG + 'th><th class="py-2">Target' + C_TAG + 'th><th class="py-2">Status' + C_TAG + 'th><th class="py-2">Analisis' + C_TAG + 'th><th class="py-2">Tindak Lanjut' + C_TAG + 'th>' +
        C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>'
      );
    }

    function renderReports(c) {
      var pType = state.reportPeriodType || 'MONTHLY';
      var rTab = state.reportTab || 'ALL';
      var r = buildFullReportData();

      var dateCtrl = pType === 'MONTHLY'
        ? '<input type="month" value="' + esc(state.reportMonth) + '" onchange="state.reportMonth=this.value;renderActiveModule();" class="px-3 py-2 rounded-xl border font-mono-code" />'
        : (pType === 'CUSTOM'
          ? '<input type="date" value="' + esc(state.reportDateFrom) + '" onchange="state.reportDateFrom=this.value;renderActiveModule();" class="px-2.5 py-2 rounded-xl border font-mono-code" /><input type="date" value="' + esc(state.reportDateTo) + '" onchange="state.reportDateTo=this.value;renderActiveModule();" class="px-2.5 py-2 rounded-xl border font-mono-code" />'
          : '<input type="date" value="' + esc(state.reportDate) + '" onchange="state.reportDate=this.value;renderActiveModule();" class="px-3 py-2 rounded-xl border font-mono-code" />');

      var repTabs = [
        { id: 'ALL', lbl: 'Ringkasan Semua Modul' },
        { id: 'STOCK', lbl: 'Saldo Stok (' + r.inv.length + ')' },
        { id: 'INBOUND', lbl: 'Inbound Supplier (' + r.grns.length + ')' },
        { id: 'OUTBOUND', lbl: 'Outbound & SJ (' + r.pDos.length + ')' },
        { id: 'DOCK', lbl: 'Bongkar Muat (' + r.docks.length + ')' },
        { id: 'TRANSFER', lbl: 'Transfer Gudang (' + r.whTrfs.length + ')' },
        { id: 'ADJUSTMENT', lbl: 'Adjustment & SO (' + (r.adjs.length + r.sos.length) + ')' },
        { id: 'CYCLE_COUNT', lbl: 'Cycle Count (' + r.ccs.length + ')' },
        { id: 'LEDGER', lbl: 'Mutasi Ledger (' + r.led.length + ')' },
        { id: 'RM6', lbl: 'Monitoring RM (&ge;180 Hari) (' + r.rm6.length + ')' },
        { id: 'MASTER', lbl: 'Asset & SDM (' + (r.assets.length + r.emps.length) + ')' }
      ];

      var tabBar = repTabs.map(function(t) {
        return '<button onclick="state.reportTab=\'' + t.id + '\';renderActiveModule();" class="px-3 py-1.5 rounded-xl font-semibold cursor-pointer ' + (rTab === t.id ? 'bg-blue-700 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200') + '">' + t.lbl + C_TAG + 'button>';
      }).join('');

      var sectionHtml = '';
      if (rTab === 'ALL') {
        var modSummary = [
          { mod: 'MOD-03 Saldo Stok Aktif', cnt: r.inv.length + ' Batch (' + r.totalUnits.toLocaleString('id-ID') + ' Unit)', val: fmtIDR(r.totalVal), status: 'Okupansi ' + r.occPct + '%' },
          { mod: 'MOD-16 Penerimaan Barang Supplier (GRN)', cnt: r.grns.length + ' Dokumen GRN', val: r.grns.reduce(function(s, x) { return s + Number(x.receivedQty || 0); }, 0).toLocaleString('id-ID') + ' Unit Masuk', status: 'Periode ' + r.lbl },
          { mod: 'MOD-07/19 Delivery Order & Surat Jalan', cnt: r.pDos.length + ' DO / Pengiriman', val: 'Kepatuhan FEFO: ' + r.fefoPct + '%', status: r.pDos.filter(function(d) { return d.deliveryStatus === 'TEMUAN'; }).length + ' Temuan' },
          { mod: 'MOD-05 Bongkar Muat (Loading Dock)', cnt: r.docks.length + ' Truk (' + r.docksDone.length + ' Selesai)', val: 'Rata-rata TAT: ' + r.avgTat + ' Menit', status: 'Target <= 45 mnt' },
          { mod: 'MOD-20 Geseran / Transfer Antar Gudang', cnt: r.whTrfs.length + ' Transfer Lintas Gudang', val: r.whTrfs.filter(function(x) { return x.status === 'DISCREPANCY_REVIEW'; }).length + ' Temuan Selisih', status: r.whTrfs.filter(function(x) { return x.status === 'COMPLETED'; }).length + ' Selesai' },
          { mod: 'MOD-21 Penyesuaian Stok (Adjustment)', cnt: r.adjs.length + ' Pengajuan Koreksi', val: r.adjs.filter(function(x) { return x.status === 'APPROVED'; }).length + ' Approved', status: r.adjs.filter(function(x) { return x.status === 'PENDING_APPROVAL'; }).length + ' Pending' },
          { mod: 'MOD-22/06 Stock Opname & Cycle Count', cnt: r.sos.length + ' Sesi SO | ' + r.ccs.length + ' Cycle Count', val: 'Akurasi IRA: ' + r.iraPct + '%', status: 'Audit Terverifikasi' },
          { mod: 'MOD-23 Mutasi Stok (Stock Ledger)', cnt: r.led.length + ' Jurnal Pergerakan', val: 'Masuk: +' + r.led.filter(function(x) { return x.delta > 0; }).reduce(function(s, x) { return s + x.delta; }, 0) + ' | Keluar: ' + r.led.filter(function(x) { return x.delta < 0; }).reduce(function(s, x) { return s + x.delta; }, 0), status: 'Audit Trail Lengkap' },
          { mod: 'MOD-13/14 Inventaris Asset & Karyawan', cnt: r.assets.length + ' Unit Asset | ' + r.emps.length + ' Karyawan', val: 'Asset Baik: ' + r.assets.filter(function(a) { return a.condition === 'BAIK'; }).length, status: 'SDM Aktif: ' + r.emps.filter(function(e) { return e.status === 'ACTIVE'; }).length }
        ];
        sectionHtml = et('div', 'space-y-3',
          et('h4', 'font-bold text-sm text-slate-900', 'Rekapitulasi Terpadu Seluruh Modul Operasional (' + esc(r.lbl) + ')') +
          '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Modul Operasional' + C_TAG + 'th><th>Volume / Jumlah Aktivitas' + C_TAG + 'th><th>Metrik / Valuasi Utama' + C_TAG + 'th><th>Keterangan Status' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
          modSummary.map(function(m) {
            return '<tr>' + et('td', 'py-2.5 font-bold text-slate-900', esc(m.mod)) + et('td', 'py-2.5 font-mono-code', esc(m.cnt)) + et('td', 'py-2.5 font-mono-code font-bold text-blue-800', esc(m.val)) + et('td', 'py-2.5 text-slate-600', esc(m.status)) + C_TAG + 'tr>';
          }).join('') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>'
        );
      } else if (rTab === 'STOCK') {
        sectionHtml = '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>SKU &amp; Nama' + C_TAG + 'th><th>Gudang &amp; Rak' + C_TAG + 'th><th>Batch' + C_TAG + 'th><th>Saldo' + C_TAG + 'th><th>Valuasi' + C_TAG + 'th><th>Expired' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
          (r.inv.map(function(i) { return '<tr><td class="py-2 font-mono-code font-bold">' + esc(i.sku + ' - ' + i.name) + C_TAG + 'td><td class="py-2">' + esc(whName(i.warehouseCategoryId) + ' / ' + i.rackCode) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(i.batchNo) + C_TAG + 'td><td class="py-2 font-mono-code font-bold">' + i.qtyPcs + ' ' + esc(i.uom) + C_TAG + 'td><td class="py-2 font-mono-code">' + fmtIDR(Number(i.qtyPcs) * exactNum(i.unitPrice, 0)) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(i.expiryDate) + C_TAG + 'td>' + C_TAG + 'tr>'; }).join('') || '<tr><td colspan="6" class="py-6 text-center text-slate-400">Tidak ada data.' + C_TAG + 'td>' + C_TAG + 'tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>';
      } else if (rTab === 'INBOUND') {
        sectionHtml = '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>GRN &amp; Tgl' + C_TAG + 'th><th>Supplier &amp; PO' + C_TAG + 'th><th>SKU &amp; Nama' + C_TAG + 'th><th>Rak' + C_TAG + 'th><th>Qty Terima' + C_TAG + 'th><th>QC' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
          (r.grns.map(function(g) { return '<tr><td class="py-2 font-mono-code font-bold">' + esc(g.id + ' (' + g.date + ')') + C_TAG + 'td><td class="py-2">' + esc(g.supplierName + ' | PO: ' + g.poNo) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(g.sku + ' - ' + g.skuName) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(formatRackAllocationsText(g.rackAllocations, g.rackCode)) + C_TAG + 'td><td class="py-2 font-mono-code font-bold">' + g.receivedQty + ' ' + esc(g.uom) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(g.qcStatus) + C_TAG + 'td>' + C_TAG + 'tr>'; }).join('') || '<tr><td colspan="6" class="py-6 text-center text-slate-400">Tidak ada penerimaan pada periode ini.' + C_TAG + 'td>' + C_TAG + 'tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>';
      } else if (rTab === 'OUTBOUND') {
        sectionHtml = '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>DO &amp; SJ' + C_TAG + 'th><th>Customer' + C_TAG + 'th><th>Item SKU' + C_TAG + 'th><th>Status Kirim' + C_TAG + 'th><th>Catatan' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
          (r.pDos.map(function(d) { return '<tr><td class="py-2 font-mono-code font-bold">' + esc(d.id + (d.suratJalan ? ' / ' + d.suratJalan.sjNo : '')) + C_TAG + 'td><td class="py-2">' + esc(d.customer) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(d.items.map(function(i) { return i.sku + ' (' + i.reqQty + ' ' + i.uom + ')'; }).join(', ')) + C_TAG + 'td><td class="py-2 font-mono-code font-bold">' + esc(d.deliveryStatus || 'BELUM_DIKIRIM') + C_TAG + 'td><td class="py-2">' + esc(d.findingNotes || '-') + C_TAG + 'td>' + C_TAG + 'tr>'; }).join('') || '<tr><td colspan="5" class="py-6 text-center text-slate-400">Tidak ada pengiriman pada periode ini.' + C_TAG + 'td>' + C_TAG + 'tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>';
      } else if (rTab === 'DOCK') {
        sectionHtml = '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>ID &amp; Jenis' + C_TAG + 'th><th>Asal/Tujuan' + C_TAG + 'th><th>SKU &amp; Qty' + C_TAG + 'th><th>Armada' + C_TAG + 'th><th>Durasi TAT' + C_TAG + 'th><th>Status' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
          (r.docks.map(function(b) {
            var cargo = getDockItems(b).map(function(item) {
              return et('div', 'py-0.5', esc(item.sku + ' - ' + item.skuName + ' (' + item.qty + ' ' + item.uom + ')'));
            }).join('') || '-';
            return '<tr><td class="py-2 font-mono-code font-bold">' + esc(b.id + ' (' + b.type + ')') + C_TAG + 'td><td class="py-2">' + esc(b.originDestination || '-') + C_TAG + 'td><td class="py-2 font-mono-code">' + cargo + C_TAG + 'td><td class="py-2">' + esc(b.plateNo + ' / ' + b.expedition) + C_TAG + 'td><td class="py-2 font-mono-code font-bold">' + (b.durationMins ? b.durationMins + ' mnt' : '-') + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(b.status) + C_TAG + 'td>' + C_TAG + 'tr>';
          }).join('') || '<tr><td colspan="6" class="py-6 text-center text-slate-400">Tidak ada aktivitas bongkar muat pada periode ini.' + C_TAG + 'td>' + C_TAG + 'tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>';
      } else if (rTab === 'TRANSFER') {
        sectionHtml = '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>ID &amp; Tgl' + C_TAG + 'th><th>Gudang Asal &rarr; Tujuan' + C_TAG + 'th><th>SKU &amp; Nama' + C_TAG + 'th><th>Kirim / Terima' + C_TAG + 'th><th>Selisih' + C_TAG + 'th><th>Status' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
          (r.whTrfs.map(function(t) { return '<tr><td class="py-2 font-mono-code font-bold">' + esc(t.id + ' (' + t.date + ')') + C_TAG + 'td><td class="py-2">' + esc(whName(t.fromWarehouseId) + ' -> ' + whName(t.toWarehouseId)) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(t.sku + ' - ' + t.skuName) + C_TAG + 'td><td class="py-2 font-mono-code">' + t.qtySent + ' / ' + (t.qtyReceived !== null ? t.qtyReceived : '-') + C_TAG + 'td><td class="py-2 font-mono-code font-bold">' + t.discrepancyQty + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(t.status) + C_TAG + 'td>' + C_TAG + 'tr>'; }).join('') || '<tr><td colspan="6" class="py-6 text-center text-slate-400">Tidak ada transfer antar gudang pada periode ini.' + C_TAG + 'td>' + C_TAG + 'tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>';
      } else if (rTab === 'ADJUSTMENT') {
        sectionHtml = et('div', 'space-y-4',
          et('h4', 'font-bold', 'Penyesuaian Stok (' + r.adjs.length + ')') +
          '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>ID' + C_TAG + 'th><th>SKU &amp; Nama' + C_TAG + 'th><th>Rak' + C_TAG + 'th><th>Delta' + C_TAG + 'th><th>Alasan' + C_TAG + 'th><th>Status' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
          (r.adjs.map(function(a) { return '<tr><td class="py-2 font-mono-code">' + esc(a.id) + C_TAG + 'td><td class="py-2 font-mono-code font-bold">' + esc(a.sku + ' - ' + resolveSkuName(a.sku, a.skuName)) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(a.rackCode) + C_TAG + 'td><td class="py-2 font-mono-code font-bold">' + (a.qtyDelta > 0 ? '+' : '') + a.qtyDelta + C_TAG + 'td><td class="py-2">' + esc(a.reason) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(a.status) + C_TAG + 'td>' + C_TAG + 'tr>'; }).join('') || '<tr><td colspan="6" class="py-4 text-center text-slate-400">Nihil.' + C_TAG + 'td>' + C_TAG + 'tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>' +
          et('h4', 'font-bold pt-2 border-t', 'Stock Opname (' + r.sos.length + ')') +
          '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>ID' + C_TAG + 'th><th>Jenis / Judul' + C_TAG + 'th><th>Selisih' + C_TAG + 'th><th>Petugas' + C_TAG + 'th><th>Status' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
          (r.sos.map(function(s) { return '<tr><td class="py-2 font-mono-code font-bold">' + esc(s.id) + C_TAG + 'td><td class="py-2">SO: ' + esc(s.title) + C_TAG + 'td><td class="py-2 font-mono-code">' + s.totalVarianceUnit + ' Unit' + C_TAG + 'td><td class="py-2">' + esc(s.submittedBy) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(s.status) + C_TAG + 'td>' + C_TAG + 'tr>'; }).join('') || '<tr><td colspan="5" class="py-4 text-center text-slate-400">Tidak ada Stock Opname pada periode ini.' + C_TAG + 'td>' + C_TAG + 'tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>'
        );
      } else if (rTab === 'CYCLE_COUNT') {
        sectionHtml = et('div', 'space-y-3',
          et('div', '',
            et('h4', 'font-bold', 'Rincian Cycle Count (' + r.ccs.length + ')') +
            et('p', 'text-[11px] text-slate-500 mt-1', 'Hasil Blind Count sesuai periode dan gudang yang dipilih.')
          ) +
          '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Tanggal</th><th>ID</th><th>SKU &amp; Nama</th><th>Gudang / Rak</th><th class="text-right">Sistem</th><th class="text-right">Fisik</th><th class="text-right">Selisih</th><th>Petugas</th><th>Status</th></tr></thead><tbody class="divide-y">' +
          (r.ccs.map(function(x) {
            var ccWh = x.warehouseCategoryId;
            if (!ccWh) {
              var ccInv = state.inventory.find(function(i) { return i.id === x.inventoryId; });
              var ccRack = state.racks.find(function(rack) { return rack.code === x.rackCode; });
              ccWh = ccInv ? ccInv.warehouseCategoryId : (ccRack && ccRack.warehouseCategoryId);
            }
            var variance = Number(x.variance || 0);
            return '<tr>' +
              et('td', 'py-2 font-mono-code text-slate-500', esc(x.date || '-')) +
              et('td', 'py-2 font-mono-code font-bold', esc(x.id)) +
              et('td', 'py-2', '<strong class="font-mono-code">' + esc(x.sku) + C_TAG + 'strong><div class="text-[11px] text-slate-500">' + esc(x.skuName || '') + '</div>') +
              et('td', 'py-2 font-mono-code', esc(whName(ccWh) + ' / ' + x.rackCode)) +
              et('td', 'py-2 text-right font-mono-code', esc(x.systemQty)) +
              et('td', 'py-2 text-right font-mono-code font-bold', esc(x.physicalQty)) +
              et('td', 'py-2 text-right font-mono-code font-bold ' + (variance === 0 ? 'text-emerald-700' : 'text-rose-700'), (variance > 0 ? '+' : '') + variance) +
              et('td', 'py-2', esc(x.submittedBy || '-')) +
              et('td', 'py-2 font-mono-code', esc(x.status)) +
              C_TAG + 'tr>';
          }).join('') || '<tr><td colspan="9" class="py-6 text-center text-slate-400">Tidak ada Cycle Count pada periode dan filter ini.' + C_TAG + 'td>' + C_TAG + 'tr>') +
          '</tbody></table></div>'
        );
      } else if (rTab === 'LEDGER') {
        var pgLed = paginateList(r.led, 'repLedger');
        sectionHtml = '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Waktu' + C_TAG + 'th><th>Tipe' + C_TAG + 'th><th>SKU' + C_TAG + 'th><th>Rak' + C_TAG + 'th><th class="text-right">Delta' + C_TAG + 'th><th>Ref &amp; Pelaku' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
          (pgLed.items.map(function(l) { return '<tr><td class="py-2 font-mono-code">' + esc(l.timestamp) + C_TAG + 'td><td class="py-2 font-mono-code font-bold">' + esc(l.type) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(l.sku) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(l.rackCode) + C_TAG + 'td><td class="py-2 text-right font-mono-code font-bold ' + (l.delta >= 0 ? 'text-emerald-600' : 'text-rose-600') + '">' + (l.delta >= 0 ? '+' : '') + l.delta + C_TAG + 'td><td class="py-2">' + esc(l.refDoc + ' (' + l.actor + ')') + C_TAG + 'td>' + C_TAG + 'tr>'; }).join('') || '<tr><td colspan="6" class="py-6 text-center text-slate-400">Belum ada mutasi.' + C_TAG + 'td>' + C_TAG + 'tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>' + renderCompactPagination('repLedger', pgLed);
      } else if (rTab === 'RM6') {
        var pgRm6 = paginateList(r.rm6, 'repRm6', 8);
        sectionHtml = et('div', 'space-y-3',
          et('div', '',
            et('h4', 'font-bold', 'Monitoring Raw Material Mengendap Lebih Dari 6 Bulan (&ge; 180 Hari)') +
            et('p', 'text-[11px] text-slate-500 mt-1', 'Stok Raw Material aktif dihitung dari tanggal masuk; hanya saldo yang masih tersedia dan berumur minimal 180 hari.')
          ) +
          '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>SKU' + C_TAG + 'th><th>Nama Raw Material' + C_TAG + 'th><th>Gudang</th><th>Rak' + C_TAG + 'th><th>Batch</th><th>Tgl Masuk' + C_TAG + 'th><th>Umur' + C_TAG + 'th><th>Saldo' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
          (pgRm6.items.map(function(x) { return '<tr><td class="py-2 font-mono-code font-bold">' + esc(x.sku) + C_TAG + 'td><td class="py-2">' + esc(x.name) + C_TAG + 'td><td class="py-2">' + esc(whName(x.warehouseCategoryId)) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(x.rackCode) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(x.batchNo || '-') + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(x.receivedDate) + C_TAG + 'td><td class="py-2 font-mono-code font-bold text-rose-600">' + x.age + ' hari' + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(x.qtyPcs + ' ' + x.uom) + C_TAG + 'td>' + C_TAG + 'tr>'; }).join('') || '<tr><td colspan="8" class="py-6 text-center text-slate-400">Tidak ada Raw Material berumur &ge; 180 hari.' + C_TAG + 'td>' + C_TAG + 'tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>' + renderCompactPagination('repRm6', pgRm6)
        );
      } else {
        sectionHtml = '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Tipe' + C_TAG + 'th><th>Kode' + C_TAG + 'th><th>Nama' + C_TAG + 'th><th>Kategori / Jabatan' + C_TAG + 'th><th>Gudang' + C_TAG + 'th><th>Status / Kondisi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' +
          (r.assets.map(function(a) { return '<tr><td class="py-2 font-mono-code text-blue-700 font-bold">ASSET' + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(a.assetCode) + C_TAG + 'td><td class="py-2 font-semibold">' + esc(a.name) + C_TAG + 'td><td class="py-2">' + esc(a.category) + C_TAG + 'td><td class="py-2">' + esc(whName(a.warehouseCategoryId)) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(a.condition) + C_TAG + 'td>' + C_TAG + 'tr>'; }).join('') +
           r.emps.map(function(e) { return '<tr><td class="py-2 font-mono-code text-teal-700 font-bold">SDM' + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(e.empCode) + C_TAG + 'td><td class="py-2 font-semibold">' + esc(e.name) + C_TAG + 'td><td class="py-2">' + esc(e.position) + C_TAG + 'td><td class="py-2">' + esc(whName(e.warehouseCategoryId)) + C_TAG + 'td><td class="py-2 font-mono-code">' + esc(e.status) + C_TAG + 'td>' + C_TAG + 'tr>'; }).join('') || '<tr><td colspan="6" class="py-6 text-center text-slate-400">Tidak ada data Asset / Karyawan.' + C_TAG + 'td>' + C_TAG + 'tr>') +
          C_TAG + 'tbody>' + C_TAG + 'table>' + C_TAG + 'div>';
      }

      c.innerHTML = et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
        et('div', 'flex flex-wrap justify-between items-center gap-2 border-b pb-3',
          et('div', 'flex flex-wrap items-center gap-2',
            '<select onchange="state.reportPeriodType=this.value;renderActiveModule();" class="px-3 py-2 rounded-xl border font-semibold bg-slate-50">' +
              '<option value="DAILY"' + (pType === 'DAILY' ? ' selected' : '') + '>Harian (Daily)' + C_TAG + 'option>' +
              '<option value="WEEKLY"' + (pType === 'WEEKLY' ? ' selected' : '') + '>Mingguan (Weekly)' + C_TAG + 'option>' +
              '<option value="MONTHLY"' + (pType === 'MONTHLY' ? ' selected' : '') + '>Bulanan (Monthly)' + C_TAG + 'option>' +
              '<option value="CUSTOM"' + (pType === 'CUSTOM' ? ' selected' : '') + '>Rentang Tanggal' + C_TAG + 'option>' +
            C_TAG + 'select>' + dateCtrl +
            '<select onchange="state.reportWhFilter=this.value;renderActiveModule();" class="px-3 py-2 rounded-xl border font-semibold bg-white">' + whOpts(r.wh) + C_TAG + 'select>' +
            '<input value="' + esc(state.reportSearch || '') + '" oninput="state.reportSearch=this.value;renderActiveModule();" placeholder="Cari SKU / Rak / Ref..." class="px-3 py-2 rounded-xl border w-40" />'
          ) +
          et('div', 'flex gap-2',
            '<button onclick="exportRepExcel()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer">Export Excel Lengkap (+ Dashboard)' + C_TAG + 'button>' +
            '<button onclick="printRepPdf()" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer">Cetak PDF' + C_TAG + 'button>'
          )
        ) +
        et('div', 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3',
          et('div', 'p-3.5 rounded-xl bg-blue-50 border border-blue-200', et('div', 'font-semibold text-blue-900', 'Warehouse Occupancy') + et('div', 'text-xl font-extrabold font-mono-code text-blue-700 mt-1', r.occPct + '%')) +
          et('div', 'p-3.5 rounded-xl bg-emerald-50 border border-emerald-200', et('div', 'font-semibold text-emerald-900', 'Kepatuhan FEFO') + et('div', 'text-xl font-extrabold font-mono-code text-emerald-700 mt-1', r.fefoPct + '%')) +
          et('div', 'p-3.5 rounded-xl bg-amber-50 border border-amber-200', et('div', 'font-semibold text-amber-900', 'RM &gt; 6 Bulan') + et('div', 'text-xl font-extrabold font-mono-code text-amber-700 mt-1', r.rm6.length + ' (' + r.rm6Pct + '%)')) +
          et('div', 'p-3.5 rounded-xl bg-teal-50 border border-teal-200', et('div', 'font-semibold text-teal-900', 'Akurasi IRA') + et('div', 'text-xl font-extrabold font-mono-code text-teal-700 mt-1', r.iraPct + '%')) +
          et('div', 'p-3.5 rounded-xl bg-indigo-50 border border-indigo-200', et('div', 'font-semibold text-indigo-900', 'Rata-Rata Bongkar Muat') + et('div', 'text-xl font-extrabold font-mono-code text-indigo-700 mt-1', r.avgTat + ' mnt')) +
          et('div', 'p-3.5 rounded-xl bg-slate-100 border border-slate-300', et('div', 'font-semibold text-slate-800', 'Valuasi Stok') + et('div', 'text-base font-extrabold font-mono-code text-slate-900 mt-1', fmtIDR(r.totalVal)))
        ) +
        buildKpiAnalysisSection(r) +
        et('div', 'flex flex-wrap gap-1.5 pt-1', tabBar) +
        sectionHtml
      );
    }

    function exportRepExcel() {
      var r = buildFullReportData();
      var comp = getComp();
      var wb = XLSX.utils.book_new();

      var dashAoA = [
        [comp.companyName.toUpperCase() + ' — EXECUTIVE WAREHOUSE DASHBOARD & KPI REPORT'],
        ['Periode Laporan', r.lbl, '', 'Scope Gudang', whName(r.wh)],
        ['Dicetak Oleh', getUser().name, '', 'Waktu Cetak', nowTs()],
        [],
        ['1. EXECUTIVE KPI SCORECARD', '', '', '2. RINGKASAN SALDO & VALUASI PERSEDIAAN', ''],
        ['Indikator Kinerja (KPI)', 'Nilai Aktual', 'Target / Status', 'Metrik Persediaan', 'Nilai'],
        ['Warehouse Slot Occupancy (%)', r.occPct + '%', 'Ideal 75% - 85%', 'Total Batch Aktif', r.inv.length + ' Batch'],
        ['Kepatuhan FEFO Outbound (%)', r.fefoPct + '%', 'Target >= 98%', 'Total Saldo Fisik (Unit)', r.totalUnits],
        ['Raw Material > 6 Bulan (>=180 Hari)', r.rm6.length + ' Batch (' + r.rm6Pct + '%)', r.rm6.length === 0 ? 'AMAN' : 'PRIORITAS PAKAI', 'Total Valuasi Persediaan (IDR)', r.totalVal],
        ['Inventory Record Accuracy (IRA)', r.iraPct + '%', 'Target >= 99%', 'Stok Raw Material (Unit)', r.inv.filter(function(i) { return i.materialCategory === 'RAW_MATERIAL'; }).reduce(function(s, i) { return s + Number(i.qtyPcs || 0); }, 0)],
        ['Rata-Rata Waktu Bongkar Muat (TAT)', r.avgTat + ' Menit', 'Target <= 45 Menit', 'Stok Packaging Material (Unit)', r.inv.filter(function(i) { return i.materialCategory === 'PACKAGING_MATERIAL'; }).reduce(function(s, i) { return s + Number(i.qtyPcs || 0); }, 0)],
        [],
        ['3. REKAPITULASI AKTIVITAS SELURUH MODUL OPERASIONAL'],
        ['Kode Modul', 'Nama Modul / Proses', 'Jumlah Dokumen / Sesi', 'Total Kuantitas / Metrik', 'Status / Catatan'],
        ['MOD-16', 'Penerimaan Barang Supplier (GRN)', r.grns.length, r.grns.reduce(function(s, x) { return s + Number(x.receivedQty || 0); }, 0) + ' Unit Diterima', r.grns.filter(function(x) { return x.qcStatus === 'QUARANTINE'; }).length + ' Quarantine'],
        ['MOD-07/19', 'Delivery Order & Surat Jalan Keluar', r.pDos.length, r.pDos.reduce(function(s, d) { return s + d.items.reduce(function(a, b) { return a + Number(b.reqQty || 0); }, 0); }, 0) + ' Unit Keluar', r.pDos.filter(function(d) { return d.deliveryStatus === 'SELESAI'; }).length + ' Selesai | ' + r.pDos.filter(function(d) { return d.deliveryStatus === 'TEMUAN'; }).length + ' Temuan'],
        ['MOD-05', 'Bongkar Muat (Loading Dock)', r.docks.length, 'Rata-rata TAT: ' + r.avgTat + ' Menit', r.docksDone.length + ' Truk Selesai'],
        ['MOD-20', 'Geseran / Transfer Antar Gudang', r.whTrfs.length, r.whTrfs.reduce(function(s, x) { return s + Number(x.qtySent || 0); }, 0) + ' Unit Digeser', r.whTrfs.filter(function(x) { return x.status === 'DISCREPANCY_REVIEW'; }).length + ' Temuan Selisih'],
        ['MOD-21', 'Penyesuaian Stok (Stock Adjustment)', r.adjs.length, r.adjs.reduce(function(s, x) { return s + Number(x.qtyDelta || 0); }, 0) + ' Unit Delta', r.adjs.filter(function(x) { return x.status === 'APPROVED'; }).length + ' Approved'],
        ['MOD-22', 'Stock Opname Menyeluruh', r.sos.length, r.sos.reduce(function(s, x) { return s + Number(x.totalVarianceUnit || 0); }, 0) + ' Unit Selisih', r.sos.filter(function(x) { return x.status === 'APPROVED'; }).length + ' Approved'],
        ['MOD-06', 'Blind Cycle Count', r.ccs.length, r.ccs.reduce(function(s, x) { return s + Number(x.variance || 0); }, 0) + ' Unit Variance', 'IRA ' + r.iraPct + '%'],
        ['MOD-23', 'Mutasi Stok (Stock Ledger)', r.led.length, 'In: +' + r.led.filter(function(x) { return x.delta > 0; }).reduce(function(s, x) { return s + x.delta; }, 0) + ' | Out: ' + r.led.filter(function(x) { return x.delta < 0; }).reduce(function(s, x) { return s + x.delta; }, 0), 'Tercatat Kronologis'],
        ['MOD-13/14', 'Inventaris Asset & SDM Gudang', r.assets.length + ' Asset / ' + r.emps.length + ' SDM', 'Asset Kondisi Baik: ' + r.assets.filter(function(a) { return a.condition === 'BAIK'; }).length, 'SDM Aktif: ' + r.emps.filter(function(e) { return e.status === 'ACTIVE'; }).length]
      ];
      var wsDash = XLSX.utils.aoa_to_sheet(dashAoA);
      wsDash['!cols'] = [{ wch: 34 }, { wch: 30 }, { wch: 24 }, { wch: 30 }, { wch: 24 }];
      XLSX.utils.book_append_sheet(wb, wsDash, 'DASHBOARD_KPI');

      var kpiRows = buildKpiAnalysis(r).map(function(x) {
        return {
          Indikator: x.indikator,
          Nilai_Aktual: x.nilai,
          Target: x.target,
          Status: x.status,
          Analisis: x.analisis,
          Tindak_Lanjut: x.tindakLanjut
        };
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(kpiRows), 'ANALISIS_KPI');

      var addSheet = function(rows, name) {
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.length ? rows : [{ Keterangan: 'Tidak ada data pada periode/filter ini' }]), name);
      };

      addSheet(r.inv.map(function(i) { return { Kode_SKU: i.sku, Nama_SKU: i.name, Kategori: matName(i.materialCategory), Gudang: whName(i.warehouseCategoryId), Rak: i.rackCode, Batch: i.batchNo, Qty: i.qtyPcs, UoM: i.uom, Harga_Satuan: exactNum(i.unitPrice, 0), Total_Valuasi: Number(i.qtyPcs) * exactNum(i.unitPrice, 0), Bucket: i.bucket, Tgl_Masuk: i.receivedDate, Expired: i.expiryDate }; }), '1_Saldo_Stok');
      addSheet(r.grns.map(function(g) { return { No_GRN: g.id, Tanggal: g.date, Supplier: g.supplierName, No_PO: g.poNo, SJ_Supplier: g.sjSupplierNo, Gudang: whName(g.warehouseCategoryId), Rak: formatRackAllocationsText(g.rackAllocations, g.rackCode), Kode_SKU: g.sku, Nama_SKU: g.skuName, Batch: g.batchNo, Qty_SJ: g.sjQty, Qty_Terima: g.receivedQty, UoM: g.uom, Status_QC: g.qcStatus, Penerima: g.receivedBy }; }), '2_Penerimaan_Supplier');
      addSheet(r.pDos.map(function(d) { return { No_DO: d.id, No_SJ: d.suratJalan ? d.suratJalan.sjNo : '-', Tanggal: d.createdAt, Customer: d.customer, Tujuan: d.destination, Rincian_SKU: d.items.map(function(i) { return i.sku + ' - ' + i.name + ' (' + i.reqQty + ' ' + i.uom + ')'; }).join('; '), Status_Kirim: d.deliveryStatus || 'BELUM_DIKIRIM', Catatan_Temuan: d.findingNotes || '-' }; }), '3_Pengiriman_SJ');
      addSheet(r.docks.map(function(b) {
        var items = getDockItems(b);
        return {
          ID: b.id, Tanggal: b.date, Aktivitas: b.type, Gudang: whName(b.warehouseCategoryId),
          Dock: b.dockNo, Asal_Tujuan: b.originDestination || '-',
          Rincian_Muatan: items.map(function(item) { return item.sku + ' - ' + item.skuName + ' (' + item.qty + ' ' + item.uom + ')'; }).join('; '),
          Kode_SKU: b.sku || '-', Nama_SKU: b.skuName || '-', Qty: b.koliQty, UoM: b.uom,
          Ekspedisi: b.expedition, No_Polisi: b.plateNo, Sopir: b.driverName, PIC: b.teamName,
          Durasi_TAT_Menit: b.durationMins || 0, Status: b.status
        };
      }), '4_Bongkar_Muat');
      addSheet(r.whTrfs.map(function(t) { return { ID_Transfer: t.id, Tanggal: t.date, Gudang_Asal: whName(t.fromWarehouseId), Gudang_Tujuan: whName(t.toWarehouseId), Rak_Asal: t.fromRackCode, Rak_Tujuan: formatRackAllocationsText(t.receiverAllocations, t.toRackCode), Kode_SKU: t.sku, Nama_SKU: t.skuName, Qty_Kirim: t.qtySent, Qty_Terima: t.qtyReceived !== null ? t.qtyReceived : '-', Selisih: t.discrepancyQty, Status: t.status, Penyelesaian: t.resolutionNotes || '-' }; }), '5_Transfer_Gudang');
      addSheet(r.adjs.map(function(a) { return { ID_Adj: a.id, Tanggal: a.date, Gudang: whName(a.warehouseCategoryId), Rak: a.rackCode, Kode_SKU: a.sku, Nama_SKU: resolveSkuName(a.sku, a.skuName), Jenis: a.adjType, Qty_Delta: a.qtyDelta, UoM: a.uom, Alasan: a.reason, Pengaju: a.requestedBy, Status: a.status, Reviewer: a.reviewedBy || '-' }; }), '6_Penyesuaian_Stok');
      addSheet(r.sos.map(function(s) { return { ID_SO: s.id, Tanggal: s.date, Gudang: whName(s.warehouseCategoryId), Judul: s.title, Jumlah_Item: s.items ? s.items.length : 0, Total_Selisih_Unit: s.totalVarianceUnit, Nilai_Selisih: s.totalVarianceValue, Petugas: s.submittedBy, Status: s.status, Reviewer: s.reviewedBy || '-' }; }), '7_Stock_Opname');
      addSheet(r.sos.reduce(function(detailRows, s) {
        (s.items || []).forEach(function(it) {
          var systemQty = Number(it.systemQty || 0);
          var physicalQty = it.physicalQty === null || it.physicalQty === undefined ? null : Number(it.physicalQty);
          var variance = physicalQty === null ? null : physicalQty - systemQty;
          detailRows.push({
            ID_SO: s.id, Tanggal_SO: s.date, Judul_SO: s.title, Gudang_SO: whName(s.warehouseCategoryId),
            Status_SO: s.status, Kode_Rak: it.rackCode, Kode_SKU: it.sku, Nama_Barang: it.name,
            No_Batch: it.batchNo || '-', UoM: it.uom, Qty_Sistem: systemQty, Qty_Fisik: physicalQty,
            Selisih_Unit: variance, Harga_Satuan: exactNum(it.unitPrice, 0),
            Nilai_Selisih: variance === null ? 0 : variance * exactNum(it.unitPrice, 0),
            Petugas: s.submittedBy || '-', Reviewer: s.reviewedBy || '-'
          });
        });
        return detailRows;
      }, []), '7A_Detail_Stock_Opname');
      addSheet(r.ccs.map(function(x) { return { ID_CC: x.id, Tanggal: x.date, Rak: x.rackCode, Kode_SKU: x.sku, Nama_SKU: resolveSkuName(x.sku, x.skuName), Qty_Sistem: x.systemQty, Qty_Fisik: x.physicalQty, Variance: x.variance, Petugas: x.submittedBy, Status: x.status }; }), '8_Cycle_Count');
      addSheet(r.led.map(function(l) { return { ID: l.id, Waktu: l.timestamp, Jenis_Mutasi: l.type, Kode_SKU: l.sku, Batch: l.batchNo, Rak: l.rackCode, Delta: l.delta, Referensi: l.refDoc, Pelaku: l.actor }; }), '9_Mutasi_Ledger');
      addSheet(r.rm6.map(function(x) { return { Kode_SKU: x.sku, Nama_RM: x.name, Gudang: whName(x.warehouseCategoryId), Rak: x.rackCode, Tgl_Masuk: x.receivedDate, Umur_Hari: x.age, Saldo: x.qtyPcs, UoM: x.uom }; }), '10_RM_Lebih_6_Bulan');
      addSheet(r.assets.map(function(a) { return { Tipe: 'ASSET', Kode: a.assetCode, Nama: a.name, Kategori: a.category, Gudang: whName(a.warehouseCategoryId), PIC: empName(a.picEmployeeId), Status_Kondisi: a.condition }; }).concat(r.emps.map(function(e) { return { Tipe: 'KARYAWAN', Kode: e.empCode, Nama: e.name, Kategori: empCatName(e.categoryId) + ' - ' + e.position, Gudang: whName(e.warehouseCategoryId), PIC: '-', Status_Kondisi: e.status }; })), '11_Asset_dan_SDM');

      XLSX.writeFile(wb, 'Laporan_Lengkap_WMS_Dashboard_' + todayIso() + '.xlsx');
    }

    function printRepPdf() {
      var r = buildFullReportData();
      var html = docHeaderHtml('LAPORAN LENGKAP OPERASIONAL WAREHOUSE & KPI', r.lbl + ' | ' + whName(r.wh)) +
        '<table class="doc-table" style="font-size:11px;margin-bottom:14px;"><thead><tr><th>Warehouse Occupancy' + C_TAG + 'th><th>Kepatuhan FEFO' + C_TAG + 'th><th>Akurasi IRA' + C_TAG + 'th><th>Rata-Rata Bongkar Muat' + C_TAG + 'th><th>RM &gt; 6 Bulan' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody>' +
        '<tr><td style="text-align:center;font-weight:800;">' + r.occPct + '%' + C_TAG + 'td><td style="text-align:center;font-weight:800;">' + r.fefoPct + '%' + C_TAG + 'td><td style="text-align:center;font-weight:800;">' + r.iraPct + '%' + C_TAG + 'td><td style="text-align:center;font-weight:800;">' + r.avgTat + ' mnt' + C_TAG + 'td><td style="text-align:center;font-weight:800;">' + r.rm6.length + ' Batch (' + r.rm6Pct + '%)' + C_TAG + 'td>' + C_TAG + 'tr>' +
        C_TAG + 'tbody>' + C_TAG + 'table>' +
        '<h4 style="font-size:12px;font-weight:700;margin:14px 0 6px;">Analisis Setiap Indikator KPI' + C_TAG + 'h4>' +
        '<table class="doc-table" style="font-size:9px;margin-bottom:14px;"><thead><tr><th>Indikator' + C_TAG + 'th><th>Nilai / Target' + C_TAG + 'th><th>Status' + C_TAG + 'th><th>Analisis' + C_TAG + 'th><th>Tindak Lanjut' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody>' +
        buildKpiAnalysis(r).map(function(x) {
          return '<tr>' +
            '<td><strong>' + esc(x.indikator) + '</strong>' + C_TAG + 'td>' +
            '<td>' + esc(x.nilai) + '<br><span style="color:#64748b;">Target: ' + esc(x.target) + '</span>' + C_TAG + 'td>' +
            '<td><strong>' + esc(x.status) + '</strong>' + C_TAG + 'td>' +
            '<td>' + esc(x.analisis) + C_TAG + 'td>' +
            '<td>' + esc(x.tindakLanjut) + C_TAG + 'td>' +
            C_TAG + 'tr>';
        }).join('') +
        C_TAG + 'tbody>' + C_TAG + 'table>' +
        '<h4 style="font-size:12px;font-weight:700;margin-bottom:6px;">Ringkasan Aktivitas Seluruh Modul' + C_TAG + 'h4>' +
        '<table class="doc-table" style="font-size:11px;margin-bottom:14px;"><thead><tr><th>Modul' + C_TAG + 'th><th>Jumlah Transaksi' + C_TAG + 'th><th>Keterangan Utama' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody>' +
        '<tr><td>Saldo Stok Aktif' + C_TAG + 'td><td>' + r.inv.length + ' Batch (' + r.totalUnits.toLocaleString('id-ID') + ' Unit)' + C_TAG + 'td><td>Valuasi: ' + fmtIDR(r.totalVal) + C_TAG + 'td>' + C_TAG + 'tr>' +
        '<tr><td>Penerimaan Supplier (GRN)' + C_TAG + 'td><td>' + r.grns.length + ' Dokumen' + C_TAG + 'td><td>Total Diterima: ' + r.grns.reduce(function(s, x) { return s + Number(x.receivedQty || 0); }, 0) + ' Unit' + C_TAG + 'td>' + C_TAG + 'tr>' +
        '<tr><td>Delivery Order &amp; Surat Jalan' + C_TAG + 'td><td>' + r.pDos.length + ' DO' + C_TAG + 'td><td>FEFO: ' + r.fefoPct + '%' + C_TAG + 'td>' + C_TAG + 'tr>' +
        '<tr><td>Bongkar Muat (Loading Dock)' + C_TAG + 'td><td>' + r.docks.length + ' Truk' + C_TAG + 'td><td>Rata-rata TAT: ' + r.avgTat + ' Menit' + C_TAG + 'td>' + C_TAG + 'tr>' +
        '<tr><td>Transfer Antar Gudang' + C_TAG + 'td><td>' + r.whTrfs.length + ' Transfer' + C_TAG + 'td><td>Selisih Review: ' + r.whTrfs.filter(function(x) { return x.status === 'DISCREPANCY_REVIEW'; }).length + C_TAG + 'td>' + C_TAG + 'tr>' +
        '<tr><td>Penyesuaian Stok, SO &amp; Cycle Count' + C_TAG + 'td><td>' + r.adjs.length + ' Adj / ' + r.sos.length + ' SO / ' + r.ccs.length + ' CC' + C_TAG + 'td><td>IRA: ' + r.iraPct + '%' + C_TAG + 'td>' + C_TAG + 'tr>' +
        '<tr><td>Mutasi Stok (Stock Ledger)' + C_TAG + 'td><td>' + r.led.length + ' Jurnal' + C_TAG + 'td><td>Audit Trail Lengkap' + C_TAG + 'td>' + C_TAG + 'tr>' +
        C_TAG + 'tbody>' + C_TAG + 'table>';
      openPrintModal('Laporan Lengkap ' + r.lbl, html);
    }

    /* MOD-13: KELOLA KARYAWAN & KATEGORI */
    function renderEmployees(c) {
      var q = (state.empSearch || '').toLowerCase();
      var filteredEmp = state.employees.filter(function(e) {
        if (e.archivedAt) return false;
        return !q || (e.empCode + ' ' + e.name + ' ' + e.position + ' ' + empCatName(e.categoryId) + ' ' + whName(e.warehouseCategoryId)).toLowerCase().indexOf(q) !== -1;
      });
      var pgEmp = paginateList(filteredEmp, 'employees');
      var catCards = state.employeeCategories.filter(function(x) { return !x.archivedAt; }).map(function(x) {
        return et('div', 'p-3 rounded-xl border bg-slate-50 flex justify-between items-center',
          et('div', '', et('div', 'font-bold', esc(x.name)) + et('div', 'text-[11px] text-slate-500', esc(x.description || '-'))) +
          '<button onclick="delEmpCat(\'' + x.id + '\')" class="px-2 py-1 rounded bg-amber-50 text-amber-700 cursor-pointer">Arsip' + C_TAG + 'button>'
        );
      }).join('');

      var empRows = pgEmp.items.length === 0
        ? '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada karyawan.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pgEmp.items.map(function(e) {
            return '<tr>' +
              et('td', 'py-2 font-mono-code font-bold text-blue-800', esc(e.empCode) + et('div', 'font-sans font-semibold text-slate-900', esc(e.name))) +
              et('td', 'py-2', esc(empCatName(e.categoryId))) +
              et('td', 'py-2', esc(e.position)) +
              et('td', 'py-2', esc(whName(e.warehouseCategoryId))) +
              et('td', 'py-2 font-mono-code', esc(e.status)) +
              et('td', 'py-2 text-right space-x-1', '<button onclick="openEmpModal(\'' + e.id + '\')" class="px-2 py-1 rounded bg-slate-100 cursor-pointer">Edit' + C_TAG + 'button><button onclick="delEmp(\'' + e.id + '\')" class="px-2 py-1 rounded bg-amber-50 text-amber-700 cursor-pointer">Arsip' + C_TAG + 'button>') +
              C_TAG + 'tr>';
          }).join('');

      c.innerHTML = et('div', 'grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs',
        et('div', 'lg:col-span-4 bg-white rounded-2xl border p-5 space-y-3',
          et('div', 'flex justify-between items-center border-b pb-2', et('h3', 'text-sm font-bold', 'Kategori Karyawan') + '<button onclick="openEmpCatModal()" class="px-3 py-1.5 rounded-xl bg-teal-700 text-white font-semibold cursor-pointer">+ Kategori' + C_TAG + 'button>') + catCards
        ) +
        et('div', 'lg:col-span-8 bg-white rounded-2xl border p-5 space-y-3',
          et('div', 'flex flex-wrap justify-between items-center gap-2 border-b pb-2',
            et('div', 'flex flex-wrap items-center gap-2',
              et('h3', 'text-sm font-bold', 'Daftar Karyawan (' + filteredEmp.length + ')') +
              '<input value="' + esc(state.empSearch || '') + '" oninput="state.empSearch=this.value;pageMap.employees=1;renderActiveModule();" placeholder="Cari NIK / Nama / Jabatan..." class="px-3 py-1.5 rounded-xl border w-44" />'
            ) +
            '<button onclick="openEmpModal()" class="px-4 py-1.5 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Tambah Karyawan' + C_TAG + 'button>'
          ) +
          '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>NIK / Nama' + C_TAG + 'th><th>Kategori' + C_TAG + 'th><th>Jabatan' + C_TAG + 'th><th>Gudang' + C_TAG + 'th><th>Status' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + empRows + C_TAG + 'tbody>' + C_TAG + 'table>' +
          renderCompactPagination('employees', pgEmp)
        )
      );
    }
    function openEmpCatModal() { openCrudModal('KATEGORI KARYAWAN', 'Tambah Kategori', '<form onsubmit="saveEmpCat(event)" class="space-y-3 text-xs"><input id="ec-n" required placeholder="Nama Kategori" class="w-full px-3 py-2 rounded-xl border" /><input id="ec-d" placeholder="Deskripsi" class="w-full px-3 py-2 rounded-xl border" /><button type="submit" class="px-5 py-2 rounded-xl bg-teal-700 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>' + C_TAG + 'form>'); }
    function saveEmpCat(e) { e.preventDefault(); state.employeeCategories.push({ id: 'ECAT-' + Math.floor(100 + Math.random() * 899), name: $('ec-n').value.trim(), description: $('ec-d').value.trim() }); saveState(false, true); closeCrudModal(); renderActiveModule(); }
    function delEmpCat(id) { archiveMasterRecord('employeeCategories', id); }

    function openEmpModal(id) {
      var emp = id ? state.employees.find(function(x) { return x.id === id; }) : { empCode: 'EMP-' + Math.floor(100 + Math.random() * 899), name: '', categoryId: (state.employeeCategories[0] && state.employeeCategories[0].id) || 'ECAT-01', position: 'Operator Gudang', warehouseCategoryId: 'WH-ALL', phone: '', status: 'ACTIVE' };
      var catOpts = state.employeeCategories.filter(function(x) { return !x.archivedAt; }).map(function(x) { return '<option value="' + x.id + '"' + (emp.categoryId === x.id ? ' selected' : '') + '>' + esc(x.name) + C_TAG + 'option>'; }).join('');
      var html = '<form onsubmit="saveEmpModal(event,\'' + (id || '') + '\')" class="grid grid-cols-2 gap-3 text-xs">' +
        et('div', '', '<label class="font-semibold">NIK / ID' + C_TAG + 'label><input id="em-c" value="' + esc(emp.empCode) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />') +
        et('div', '', '<label class="font-semibold">Nama Lengkap' + C_TAG + 'label><input id="em-n" value="' + esc(emp.name) + '" required class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', '', '<label class="font-semibold">Kategori Karyawan' + C_TAG + 'label><select id="em-cat" class="w-full px-3 py-2 rounded-xl border">' + catOpts + C_TAG + 'select>') +
        et('div', '', '<label class="font-semibold">Jabatan' + C_TAG + 'label><input id="em-pos" value="' + esc(emp.position) + '" required class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', '', '<label class="font-semibold">Penempatan Gudang' + C_TAG + 'label><select id="em-wh" class="w-full px-3 py-2 rounded-xl border">' + whOpts(emp.warehouseCategoryId, 'WH-ALL') + C_TAG + 'select>') +
        et('div', '', '<label class="font-semibold">Status' + C_TAG + 'label><select id="em-st" class="w-full px-3 py-2 rounded-xl border"><option value="ACTIVE"' + (emp.status === 'ACTIVE' ? ' selected' : '') + '>ACTIVE' + C_TAG + 'option><option value="NONAKTIF"' + (emp.status !== 'ACTIVE' ? ' selected' : '') + '>NONAKTIF' + C_TAG + 'option>' + C_TAG + 'select>') +
        et('div', 'col-span-2 flex justify-end gap-2 pt-2', '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button><button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>') +
        C_TAG + 'form>';
      openCrudModal('MASTER KARYAWAN', id ? ('Edit ' + emp.name) : 'Tambah Karyawan', html);
    }
    function saveEmpModal(e, id) {
      e.preventDefault();
      var d = { empCode: $('em-c').value.toUpperCase(), name: $('em-n').value, categoryId: $('em-cat').value, position: $('em-pos').value, warehouseCategoryId: $('em-wh').value === 'ALL' ? 'WH-ALL' : $('em-wh').value, phone: '', status: $('em-st').value };
      if (id) { var i = state.employees.findIndex(function(x) { return x.id === id; }); if (i !== -1) state.employees[i] = Object.assign({}, state.employees[i], d); }
      else state.employees.unshift(Object.assign({ id: 'EMP-' + Math.floor(1000 + Math.random() * 8999) }, d));
      addLog('Karyawan', id ? 'UPDATE_EMP' : 'CREATE_EMP', d.name);
      closeCrudModal();
      saveState(false, true);
      renderActiveModule();
    }
    function delEmp(id) { archiveMasterRecord('employees', id); }

    /* MOD-14: KELOLA ASSET & BARCODE */
    function renderAssets(c) {
      var wh = state.assetWhFilter || 'ALL';
      var q = (state.assetSearch || '').toLowerCase();
      var list = state.assets.filter(function(a) {
        return (wh === 'ALL' || a.warehouseCategoryId === wh) &&
          (!q || (a.assetCode + ' ' + a.name + ' ' + a.category + ' ' + (a.serialNo || '') + ' ' + empName(a.picEmployeeId)).toLowerCase().indexOf(q) !== -1);
      });
      var cards = list.map(function(a, i) {
        return et('div', 'bg-white rounded-2xl border p-4 space-y-2.5 flex flex-col justify-between text-xs',
          et('div', 'space-y-1',
            et('div', 'flex justify-between items-center', et('span', 'font-mono-code font-bold text-blue-800', esc(a.assetCode)) + et('span', 'px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]', esc(a.condition))) +
            et('div', 'font-bold text-sm text-slate-900', esc(a.name)) +
            et('div', 'text-slate-500', esc(a.category + ' | ' + whName(a.warehouseCategoryId) + ' | PIC: ' + empName(a.picEmployeeId)))
          ) +
          et('div', 'flex items-center justify-between gap-2 bg-slate-50 p-2 rounded-xl border',
            et('div', 'flex-1 min-w-0 overflow-hidden', '<svg id="abc-' + i + '" class="w-full h-10 block">' + C_TAG + 'svg>') +
            '<div id="aqr-' + i + '" class="w-10 h-10 shrink-0 bg-white p-0.5 rounded border [&>img]:w-full [&>img]:h-full [&>canvas]:w-full [&>canvas]:h-full">' + C_TAG + 'div>'
          ) +
          et('div', 'flex justify-end gap-1 pt-1 border-t',
            '<button onclick="printAssetTag(\'' + a.id + '\')" class="px-2.5 py-1 rounded bg-slate-900 text-white cursor-pointer">Cetak Tag' + C_TAG + 'button>' +
            '<button onclick="openAssetModal(\'' + a.id + '\')" class="px-2.5 py-1 rounded bg-slate-100 cursor-pointer">Edit' + C_TAG + 'button>' +
            '<button onclick="delAsset(\'' + a.id + '\')" class="px-2.5 py-1 rounded bg-rose-50 text-rose-600 cursor-pointer">Hapus' + C_TAG + 'button>'
          )
        );
      }).join('');

      c.innerHTML =
        et('div', 'bg-white rounded-2xl border p-5 flex flex-wrap justify-between items-center gap-2 text-xs',
          et('div', 'flex flex-wrap items-center gap-2',
            et('h3', 'text-sm font-bold', 'Inventaris Asset &amp; Barcode (' + list.length + ')') +
            '<input value="' + esc(state.assetSearch || '') + '" oninput="state.assetSearch=this.value;renderActiveModule();" placeholder="Cari Kode / Nama / Serial..." class="px-3 py-1.5 rounded-xl border w-44" />' +
            '<select onchange="state.assetWhFilter=this.value;renderActiveModule();" class="px-3 py-1.5 rounded-xl border font-semibold bg-white">' + whOpts(wh) + C_TAG + 'select>'
          ) +
          '<button onclick="openAssetModal()" class="px-4 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Tambah Asset' + C_TAG + 'button>'
        ) +
        et('div', 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4', cards || et('div', 'col-span-full p-8 text-center bg-white rounded-2xl border text-xs text-slate-400', 'Belum ada asset terdaftar.'));

      setTimeout(function() { list.forEach(function(a, i) { renderBarcode('abc-' + i, a.assetCode); renderQr('aqr-' + i, a.assetCode, 40); }); }, 20);
    }

    function openAssetModal(id) {
      var a = id ? state.assets.find(function(x) { return x.id === id; }) : { assetCode: 'AST-WH-' + Math.floor(100 + Math.random() * 899), name: '', category: 'MHE / Forklift', serialNo: '', warehouseCategoryId: 'WH-ALL', purchaseDate: todayIso(), purchaseValue: 0, condition: 'BAIK', picEmployeeId: '', notes: '' };
      var empOpts = '<option value="">-- Pilih PIC Karyawan --' + C_TAG + 'option>' + state.employees.filter(function(e) { return !e.archivedAt; }).map(function(e) { return '<option value="' + e.id + '"' + (a.picEmployeeId === e.id ? ' selected' : '') + '>' + esc(e.empCode + ' - ' + e.name) + C_TAG + 'option>'; }).join('');
      var html = '<form onsubmit="saveAssetModal(event,\'' + (id || '') + '\')" class="grid grid-cols-2 gap-3 text-xs">' +
        et('div', '', '<label class="font-semibold">Kode Asset' + C_TAG + 'label><input id="as-c" value="' + esc(a.assetCode) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />') +
        et('div', '', '<label class="font-semibold">Kategori Asset' + C_TAG + 'label><input id="as-cat" value="' + esc(a.category) + '" required class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', 'col-span-2', '<label class="font-semibold">Nama Asset' + C_TAG + 'label><input id="as-n" value="' + esc(a.name) + '" required class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', '', '<label class="font-semibold">No. Seri' + C_TAG + 'label><input id="as-sn" value="' + esc(a.serialNo) + '" class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
        et('div', '', '<label class="font-semibold">Lokasi Gudang' + C_TAG + 'label><select id="as-wh" class="w-full px-3 py-2 rounded-xl border">' + whOpts(a.warehouseCategoryId, 'WH-ALL') + C_TAG + 'select>') +
        et('div', '', '<label class="font-semibold">PIC Karyawan' + C_TAG + 'label><select id="as-pic" class="w-full px-3 py-2 rounded-xl border">' + empOpts + C_TAG + 'select>') +
        et('div', '', '<label class="font-semibold">Kondisi' + C_TAG + 'label><select id="as-cond" class="w-full px-3 py-2 rounded-xl border"><option value="BAIK"' + (a.condition === 'BAIK' ? ' selected' : '') + '>BAIK' + C_TAG + 'option><option value="PERBAIKAN"' + (a.condition === 'PERBAIKAN' ? ' selected' : '') + '>PERBAIKAN' + C_TAG + 'option><option value="RUSAK"' + (a.condition === 'RUSAK' ? ' selected' : '') + '>RUSAK' + C_TAG + 'option>' + C_TAG + 'select>') +
        et('div', 'col-span-2 flex justify-end gap-2 pt-2', '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button><button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>') +
        C_TAG + 'form>';
      openCrudModal('MASTER ASSET', id ? ('Edit ' + a.assetCode) : 'Tambah Asset Baru', html);
    }

    function saveAssetModal(e, id) {
      e.preventDefault();
      var d = { assetCode: $('as-c').value.toUpperCase(), category: $('as-cat').value, name: $('as-n').value, serialNo: $('as-sn').value, warehouseCategoryId: $('as-wh').value === 'ALL' ? 'WH-ALL' : $('as-wh').value, picEmployeeId: $('as-pic').value, condition: $('as-cond').value, purchaseDate: todayIso(), purchaseValue: 0, notes: '' };
      if (id) { var i = state.assets.findIndex(function(x) { return x.id === id; }); if (i !== -1) state.assets[i] = Object.assign({}, state.assets[i], d); }
      else state.assets.unshift(Object.assign({ id: 'AST-' + Math.floor(1000 + Math.random() * 8999) }, d));
      addLog('Asset', id ? 'UPDATE_ASSET' : 'CREATE_ASSET', d.assetCode);
      closeCrudModal();
      saveState(false, true);
      renderActiveModule();
    }
    function delAsset(id) { state.assets = state.assets.filter(function(a) { return a.id !== id; }); saveState(false, true); renderActiveModule(); }

    function printAssetTag(id) {
      var a = state.assets.find(function(x) { return x.id === id; });
      if (!a) return;
      var html = '<section class="asset-label">' +
        '<div class="asset-code">' + esc(a.assetCode) + '</div>' +
        '<div class="asset-name">' + esc(a.name) + '</div>' +
        '<div class="asset-meta">' + esc(a.category + ' | ' + whName(a.warehouseCategoryId)) + '</div>' +
        '<div class="asset-art"><div class="asset-barcode"><svg id="p-abc">' + C_TAG + 'svg></div><div id="p-aqr" class="asset-qr"></div></div>' +
      C_TAG + 'section>';
      var labelPrintCss = '@page{size:100mm 50mm;margin:0}@media print{' +
        '#wms-print-root{box-sizing:border-box;width:100mm!important;height:50mm!important;margin:0!important;padding:0!important;overflow:hidden!important;font-size:10pt!important}' +
        '#wms-print-root .asset-label{box-sizing:border-box;width:100mm;height:50mm;padding:4mm;border:0.4mm solid #0f172a;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;break-after:page;page-break-after:always}' +
        '#wms-print-root .asset-code{font-size:13pt;font-weight:800;font-family:monospace;overflow-wrap:anywhere}' +
        '#wms-print-root .asset-name{font-size:11pt;font-weight:700;line-height:1.15;overflow:hidden}' +
        '#wms-print-root .asset-meta{font-size:8pt;color:#475569;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}' +
        '#wms-print-root .asset-art{height:16mm;display:flex;align-items:center;justify-content:space-between;gap:3mm;border-top:0.3mm solid #cbd5e1;padding-top:2mm}' +
        '#wms-print-root .asset-barcode{height:13mm;flex:1;min-width:0;overflow:hidden}' +
        '#wms-print-root .asset-barcode svg{display:block;width:100%;height:100%}' +
        '#wms-print-root .asset-qr{width:13mm;height:13mm;flex:none}' +
        '#wms-print-root .asset-qr img,#wms-print-root .asset-qr canvas{display:block;width:100%!important;height:100%!important}' +
      '}';
      openPrintModal('Tag Asset ' + a.assetCode, html, function() {
        renderBarcode('p-abc', a.assetCode);
        renderQr('p-aqr', a.assetCode, 52);
      }, labelPrintCss);
    }

    /* MOD-09: PENGATURAN PT, PIN DB, PT TUJUAN & KATEGORI */
    function renderMasterConfig(c) {
      var comp = getComp();
      var recCards = state.recipientCompanies.filter(function(r) { return !r.archivedAt; }).map(function(r) {
        var lg = r.logoDataUrl ? '<img src="' + r.logoDataUrl + '" class="w-10 h-10 rounded-lg object-contain border bg-white p-0.5 shrink-0" />' : et('div', 'w-10 h-10 rounded-lg bg-slate-200 flex items-center justify-center font-bold shrink-0', esc(r.code.slice(0, 3)));
        return et('div', 'p-3 rounded-xl border bg-slate-50 flex items-center justify-between gap-2',
          et('div', 'flex items-center gap-2.5 min-w-0', lg + et('div', 'min-w-0', et('div', 'font-bold truncate', esc(r.name)) + et('div', 'text-[11px] text-slate-500 truncate', esc(r.address)))) +
          et('div', 'flex gap-1 shrink-0',
            '<label class="px-2 py-1 rounded bg-white border cursor-pointer">Logo<input type="file" accept="image/*" onchange="upRecLogo(event,\'' + r.id + '\')" class="hidden" />' + C_TAG + 'label>' +
            '<button onclick="delRec(\'' + r.id + '\')" class="px-2 py-1 rounded bg-amber-50 text-amber-700 cursor-pointer">Arsip' + C_TAG + 'button>'
          )
        );
      }).join('');

      var matCards = state.materialCategories.filter(function(m) { return !m.archivedAt; }).map(function(m) {
        return et('div', 'p-3 rounded-xl border bg-slate-50 flex justify-between items-center',
          et('div', '', et('div', 'font-bold', esc(m.name)) + et('div', 'text-[11px] font-mono-code text-slate-500', esc(m.code))) +
          (!m.isCore ? '<button onclick="delMat(\'' + m.id + '\')" class="px-2 py-1 rounded bg-amber-50 text-amber-700 cursor-pointer">Arsip' + C_TAG + 'button>' : et('span', 'text-[10px] text-blue-700 font-bold', 'CORE'))
        );
      }).join('');

      var whCards = state.warehouseCategories.filter(function(w) { return !w.archivedAt; }).map(function(w) {
        return et('div', 'p-3 rounded-xl border bg-slate-50 flex justify-between items-center',
          et('div', '', et('div', 'font-bold', esc(w.code + ' - ' + w.name)) + et('div', 'text-[11px] text-slate-500', esc(w.temperature))) +
          '<button onclick="delWh(\'' + w.id + '\')" class="px-2 py-1 rounded bg-amber-50 text-amber-700 cursor-pointer">Arsip' + C_TAG + 'button>'
        );
      }).join('');

      c.innerHTML =
        et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
          et('div', 'flex flex-wrap justify-between items-center gap-2 border-b pb-3',
            et('div', '', et('h3', 'text-sm font-bold', 'Pengaturan Perusahaan') + et('p', 'text-[11px] text-slate-500 mt-1', 'Kelola profil, koneksi database/API, dan master tujuan pengiriman.')) +
            '<div class="flex flex-wrap items-center gap-2"><button type="button" onclick="openPinGate()" class="px-3 py-1.5 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Koneksi Spreadsheet / API</button>' +
            '<label class="px-3 py-1.5 rounded-xl bg-slate-100 border font-semibold cursor-pointer">Upload Logo PT<input type="file" accept="image/*" onchange="upCompLogo(event)" class="hidden" />' + C_TAG + 'label></div>'
          ) +
          '<form onsubmit="saveComp(event)" class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
            et('div', '', '<label class="font-semibold">Nama Perusahaan' + C_TAG + 'label><input id="cp-n" value="' + esc(comp.companyName) + '" required class="w-full px-3 py-2 rounded-xl border mt-1" />') +
            et('div', '', '<label class="font-semibold">Telepon' + C_TAG + 'label><input id="cp-p" value="' + esc(comp.companyPhone) + '" class="w-full px-3 py-2 rounded-xl border mt-1" />') +
            et('div', 'md:col-span-2', '<label class="font-semibold">Alamat Lengkap' + C_TAG + 'label><input id="cp-a" value="' + esc(comp.companyAddress) + '" required class="w-full px-3 py-2 rounded-xl border mt-1" />') +
            (isSA() ? et('div', '', '<label class="font-semibold text-rose-700">PIN Konfigurasi Spreadsheet &amp; API (Super Admin)' + C_TAG + 'label><input id="cp-pin" value="' + esc(comp.dbConfigPin || '') + '" required class="w-full px-3 py-2 rounded-xl border border-rose-300 font-mono-code font-bold mt-1" />') : '') +
            et('div', 'md:col-span-2 flex justify-end', '<button type="submit" class="px-5 py-2.5 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan Pengaturan PT' + C_TAG + 'button>') +
          C_TAG + 'form>'
        ) +
        et('div', 'bg-white rounded-2xl border p-5 space-y-3 text-xs',
          et('div', 'flex justify-between items-center border-b pb-2', et('h3', 'text-sm font-bold', 'Daftar PT Tujuan Pengiriman &amp; Logo') + '<button onclick="openRecModal()" class="px-3 py-1.5 rounded-xl bg-teal-700 text-white font-semibold cursor-pointer">+ Tambah PT Tujuan' + C_TAG + 'button>') +
          et('div', 'grid grid-cols-1 md:grid-cols-2 gap-3', recCards || et('div', 'text-slate-400', 'Belum ada PT tujuan terdaftar.'))
        ) +
        et('div', 'grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs',
          et('div', 'bg-white rounded-2xl border p-5 space-y-3', et('div', 'flex justify-between items-center', et('h3', 'text-sm font-bold', 'Kategori Material') + '<button onclick="openMatModal()" class="px-3 py-1.5 rounded-xl bg-slate-800 text-white font-semibold cursor-pointer">+ Kategori' + C_TAG + 'button>') + matCards) +
          et('div', 'bg-white rounded-2xl border p-5 space-y-3', et('div', 'flex justify-between items-center', et('h3', 'text-sm font-bold', 'Kategori / Area Gudang') + '<button onclick="openWhModal()" class="px-3 py-1.5 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Gudang' + C_TAG + 'button>') + (whCards || et('div', 'text-slate-400', 'Belum ada gudang spesifik.')))
        );
    }

    function upCompLogo(ev) { var f = ev.target.files && ev.target.files[0]; if (f) compressImage(f, 220, 220, 'image/png', 0.9).then(function(u) { getComp().logoDataUrl = u; saveState(false, true); renderApp(); }); }
    function saveComp(e) {
      e.preventDefault();
      var c = getComp();
      c.companyName = $('cp-n').value;
      c.companyPhone = $('cp-p').value;
      c.companyAddress = $('cp-a').value;
      if ($('cp-pin')) c.dbConfigPin = $('cp-pin').value.trim();
      addLog('Pengaturan PT', 'UPDATE_PT', 'Simpan profil PT & PIN');
      saveState(false, true);
      showToast('Tersimpan', 'Pengaturan PT & PIN diperbarui.', 'success');
      renderApp();
    }
    function openRecModal() {
      var html = '<form onsubmit="saveRec(event)" class="grid grid-cols-2 gap-3 text-xs">' +
        et('div', '', '<label class="font-semibold">Kode PT' + C_TAG + 'label><input id="rc-c" value="PT-' + Math.floor(100 + Math.random() * 899) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
        et('div', '', '<label class="font-semibold">Nama PT Tujuan' + C_TAG + 'label><input id="rc-n" required class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', 'col-span-2', '<label class="font-semibold">Alamat Lengkap' + C_TAG + 'label><input id="rc-a" required class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', 'col-span-2 flex justify-end gap-2', '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button><button type="submit" class="px-5 py-2 rounded-xl bg-teal-700 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>') +
        C_TAG + 'form>';
      openCrudModal('PT TUJUAN', 'Tambah PT Penerima Surat Jalan', html);
    }
    function saveRec(e) { e.preventDefault(); state.recipientCompanies.unshift({ id: 'REC-' + Math.floor(1000 + Math.random() * 8999), code: $('rc-c').value.toUpperCase(), name: $('rc-n').value, address: $('rc-a').value, city: '', picName: '', phone: '', logoDataUrl: '' }); closeCrudModal(); saveState(false, true); renderActiveModule(); }
    function upRecLogo(ev, id) { var f = ev.target.files && ev.target.files[0]; if (f) compressImage(f, 200, 200, 'image/png', 0.9).then(function(u) { var r = state.recipientCompanies.find(function(x) { return x.id === id; }); if (r) r.logoDataUrl = u; saveState(false, true); renderActiveModule(); }); }
    function delRec(id) { archiveMasterRecord('recipients', id); }
    function openMatModal() { openCrudModal('KATEGORI MATERIAL', 'Tambah Kategori', '<form onsubmit="saveMat(event)" class="space-y-3 text-xs"><input id="mc-c" required placeholder="Kode" class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" /><input id="mc-n" required placeholder="Nama" class="w-full px-3 py-2 rounded-xl border" /><button type="submit" class="px-5 py-2 rounded-xl bg-slate-800 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>' + C_TAG + 'form>'); }
    function saveMat(e) { e.preventDefault(); state.materialCategories.push({ id: 'CAT-' + Math.floor(100 + Math.random() * 899), code: $('mc-c').value.toUpperCase(), name: $('mc-n').value, description: '', defaultShelfLifeDays: 365, isCore: false }); closeCrudModal(); saveState(false, true); renderActiveModule(); }
    function delMat(id) { archiveMasterRecord('materialCategories', id); }
    function openWhModal() { openCrudModal('KATEGORI GUDANG', 'Tambah Gudang', '<form onsubmit="saveWh(event)" class="space-y-3 text-xs"><input id="wh-c" required placeholder="Kode Gudang (WH-RM-01)" class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" /><input id="wh-n" required placeholder="Nama Gudang" class="w-full px-3 py-2 rounded-xl border" /><input id="wh-t" value="Ambient (20-28 C)" required class="w-full px-3 py-2 rounded-xl border" /><input id="wh-p" type="number" value="200" required placeholder="Kapasitas Pallet" class="w-full px-3 py-2 rounded-xl border font-mono-code" /><input id="wh-kg" type="number" min="0" step="any" placeholder="Beban maksimum per pallet (kg)" class="w-full px-3 py-2 rounded-xl border font-mono-code" /><button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>' + C_TAG + 'form>'); }
    function saveWh(e) { e.preventDefault(); state.warehouseCategories.push({ id: 'WH-' + Math.floor(100 + Math.random() * 899), code: $('wh-c').value.toUpperCase(), name: $('wh-n').value, temperature: $('wh-t').value, capacityPallets: Number($('wh-p').value), maxLoadKgPerPallet: Number($('wh-kg').value) || 0, pic: 'Kepala Gudang', description: '' }); closeCrudModal(); saveState(false, true); renderActiveModule(); }
    function delWh(id) { archiveMasterRecord('warehouses', id); }

    /* MOD-12: SOP GEMINI AI (FIXED CONNECTION + SMART SYNTHESIS FALLBACK) */
    function renderSop(c) {
      var pgSop = paginateList(state.sopDocuments, 'sop');
      var sopRows = pgSop.items.length === 0
        ? '<tr><td colspan="4" class="py-6 text-center text-slate-400">Belum ada SOP.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pgSop.items.map(function(s) {
            return '<tr>' +
              et('td', 'py-2 font-mono-code font-bold', esc(s.sopNumber) + et('div', 'font-sans font-normal', esc(s.title))) +
              et('td', 'py-2', esc(s.department)) +
              et('td', 'py-2 font-mono-code', esc(s.effectiveDate)) +
              et('td', 'py-2 text-right space-x-1', '<button onclick="printSavedSop(\'' + s.id + '\')" class="px-2.5 py-1 rounded bg-slate-900 text-white cursor-pointer">Cetak PDF' + C_TAG + 'button>' + (isSA() ? '<button onclick="delSop(\'' + s.id + '\')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 cursor-pointer">Hapus' + C_TAG + 'button>' : '')) +
              C_TAG + 'tr>';
          }).join('');

      var body = state.sopTab === 'ai-generator'
        ? et('div', 'grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs',
            et('div', 'lg:col-span-5 bg-white rounded-2xl border p-5 space-y-3',
              et('h3', 'text-sm font-bold', 'AI Generator SOP (Terhubung Gemini AI)') +
              '<form onsubmit="genAiSop(event)" class="space-y-2.5">' +
                '<input id="ai-no" value="SOP-WH-' + Math.floor(100 + Math.random() * 899) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />' +
                '<input id="ai-title" required placeholder="Judul SOP (mis. Penerimaan Raw Material)" class="w-full px-3 py-2 rounded-xl border" />' +
                '<input id="ai-dept" value="Warehouse & Logistics" required class="w-full px-3 py-2 rounded-xl border" />' +
                '<textarea id="ai-scope" rows="4" required placeholder="Jelaskan poin-poin alur kerja, KPI, dan aturan K3..." class="w-full px-3 py-2 rounded-xl border">' + C_TAG + 'textarea>' +
                '<button type="submit" ' + (isAiBusy ? 'disabled' : '') + ' class="w-full py-2.5 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">' + (isAiBusy ? 'Menyusun SOP via Gemini...' : 'Generate SOP dengan Gemini AI') + C_TAG + 'button>' +
              C_TAG + 'form>'
            ) +
            et('div', 'lg:col-span-7 bg-white rounded-2xl border p-5 space-y-3',
              et('div', 'flex justify-between items-center',
                et('h3', 'text-sm font-bold', 'Pratinjau Dokumen SOP') +
                (aiDraft ? et('div', 'flex gap-2', '<button onclick="saveAiSop()" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Simpan ke Arsip' + C_TAG + 'button><button onclick="printDraftSop()" class="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer">Cetak PDF' + C_TAG + 'button>') : '')
              ) +
              '<div class="p-4 rounded-xl border bg-slate-50 min-h-[280px] whitespace-pre-wrap leading-relaxed">' + esc(aiDraft || 'Isi form di sebelah kiri lalu klik Generate SOP dengan Gemini AI.') + C_TAG + 'div>'
            )
          )
        : et('div', 'bg-white rounded-2xl border p-5 space-y-3 text-xs',
            et('div', 'flex justify-between items-center', et('h3', 'text-sm font-bold', 'Arsip Dokumen SOP') + '<button onclick="openUpSop()" class="px-4 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Upload SOP' + C_TAG + 'button>') +
            '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>No. SOP &amp; Judul' + C_TAG + 'th><th>Departemen' + C_TAG + 'th><th>Tanggal' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + sopRows + C_TAG + 'tbody>' + C_TAG + 'table>' +
            renderCompactPagination('sop', pgSop)
          );

      c.innerHTML =
        et('div', 'flex gap-2 text-xs',
          '<button onclick="state.sopTab=\'ai-generator\';renderActiveModule();" class="px-4 py-2 rounded-xl font-semibold cursor-pointer ' + (state.sopTab === 'ai-generator' ? 'bg-blue-700 text-white' : 'bg-white border') + '">AI Generator SOP (Gemini)' + C_TAG + 'button>' +
          '<button onclick="state.sopTab=\'archive\';renderActiveModule();" class="px-4 py-2 rounded-xl font-semibold cursor-pointer ' + (state.sopTab === 'archive' ? 'bg-blue-700 text-white' : 'bg-white border') + '">Arsip SOP (' + state.sopDocuments.length + ')' + C_TAG + 'button>'
        ) + body;
    }

    function buildLocalSopFallback(no, title, dept, scope) {
      var comp = getComp().companyName;
      return 'STANDAR OPERASIONAL PROSEDUR (SOP)\n' + comp.toUpperCase() + '\nNomor Dokumen: ' + no + ' | Departemen: ' + dept + '\n\n' +
        '1. TUJUAN\nMenetapkan standar pelaksanaan kerja yang baku, terukur, dan aman pada proses "' + title + '" di lingkungan ' + comp + ' guna menjamin akurasi stok, ketertelusuran batch (traceability), serta keamanan pangan.\n\n' +
        '2. RUANG LINGKUP\nBerlaku untuk seluruh personel operasional pada departemen ' + dept + ', mencakup aktivitas: ' + scope + '.\n\n' +
        '3. DEFINISI & REFERENSI\n- FEFO (First Expired First Out): Sistem pengeluaran barang berdasarkan tanggal kadaluarsa terdekat.\n- WMS (Warehouse Management System): Sistem pencatatan digital NexusWMS Enterprise.\n- Dokumen Terkait: PO, Surat Jalan, GRN, Picking List, dan Berita Acara Opname.\n\n' +
        '4. TANGGUNG JAWAB\n- Kepala Gudang: Melakukan supervisi, validasi selisih, dan otorisasi dokumen transaksi.\n- Admin Logistik: Memastikan kesesuaian input sistem dengan fisik dokumen.\n- Operator & Helper Gudang: Melaksanakan penanganan material sesuai standar K3 dan lokasi rak yang ditetapkan.\n\n' +
        '5. PROSEDUR KERJA DETAIL\n5.1 Persiapan & Verifikasi Dokumen\n- Petugas memastikan dokumen referensi dan identitas SKU (Raw Material / Packaging Material) terdaftar pada Master Database.\n- Pemeriksaan kondisi kemasan, kebersihan armada/area, serta kelengkapan APD sebelum pekerjaan dimulai.\n\n' +
        '5.2 Pelaksanaan Operasional (' + title + ')\n- Melaksanakan alur kerja sesuai ruang lingkup: ' + scope + '.\n- Setiap pergerakan barang wajib memindai/mencatat kode lokasi rak standar ([SITE]-[ZONE]-[AISLE]-[RACK]-[LEVEL]-[BIN]).\n- Apabila ditemukan selisih kuantitas atau kerusakan fisik, petugas wajib menahan barang pada status QUARANTINE/TEMUAN dan melapor ke Kepala Gudang.\n\n' +
        '6. K3 & KEAMANAN PANGAN (HACCP / GMP)\n- Dilarang meletakkan bahan baku langsung di atas lantai tanpa alas pallet.\n- Operator forklift/MHE wajib memiliki izin operasional aktif dan mematuhi batas kecepatan gudang.\n\n' +
        '7. KPI & DOKUMENTASI\n- Target Inventory Record Accuracy (IRA) >= 99.0%.\n- Kepatuhan FEFO Outbound = 100%.\n- Seluruh transaksi wajib tercatat pada Stock Ledger NexusWMS.';
    }

    function genAiSop(e) {
      e.preventDefault();
      var no = $('ai-no').value, title = $('ai-title').value, dept = $('ai-dept').value, scope = $('ai-scope').value;
      var prompt = 'Buatkan Standar Operasional Prosedur (SOP) resmi berbahasa Indonesia untuk ' + getComp().companyName + '.\nNomor SOP: ' + no + '\nJudul: ' + title + '\nDepartemen: ' + dept + '\nRuang Lingkup & Detail: ' + scope + '\n\nSusun dengan bab lengkap: 1. TUJUAN, 2. RUANG LINGKUP, 3. DEFINISI & REFERENSI, 4. TANGGUNG JAWAB, 5. PROSEDUR KERJA DETAIL, 6. K3 & KEAMANAN PANGAN, 7. KPI & DOKUMENTASI.';
      if (!isGasEnv()) {
        showToast('Aplikasi Offline', 'Buat SOP dengan AI hanya tersedia melalui deployment Apps Script privat.', 'warning');
        return;
      }
      isAiBusy = true;
      renderActiveModule();

      var done = function(txt, usedFallback) {
        isAiBusy = false;
        aiDraft = txt;
        if (usedFallback) showToast('SOP Tersusun', 'Draf SOP terstruktur berhasil disusun oleh NexusAI Engine.', 'success');
        else showToast('Gemini AI Berhasil', 'SOP berhasil disusun oleh Google Gemini AI.', 'success');
        renderActiveModule();
      };

      if (isGasEnv()) {
        callBackendApi('generateSop', { prompt: prompt })
          .then(function(r) {
            if (r && r.ok && r.text) done(r.text, false);
            else done(buildLocalSopFallback(no, title, dept, scope), true);
          })
          .catch(function() { done(buildLocalSopFallback(no, title, dept, scope), true); });
      }
    }

    function saveAiSop() {
      if (!aiDraft) return;
      state.sopDocuments.unshift({ id: 'SOP-' + Math.floor(1000 + Math.random() * 8999), sopNumber: $('ai-no').value, title: $('ai-title').value, department: $('ai-dept').value, effectiveDate: todayIso(), version: 'Rev 00', sourceType: 'AI_GEMINI', fileName: '', fileMime: '', contentText: aiDraft, createdBy: getUser().name, createdAt: nowTs() });
      saveState(false, true);
      showToast('Tersimpan', 'SOP disimpan ke arsip.', 'success');
      renderActiveModule();
    }
    function printDraftSop() { printSopBody($('ai-no').value, $('ai-title').value, $('ai-dept').value, aiDraft); }
    function printSavedSop(id) { var s = state.sopDocuments.find(function(x) { return x.id === id; }); if (s) printSopBody(s.sopNumber, s.title, s.department, s.contentText); }
    function printSopBody(no, title, dept, body) {
      var html = docHeaderHtml('STANDAR OPERASIONAL PROSEDUR (SOP)', no) +
        '<table class="doc-table" style="font-size:11px;margin-bottom:14px;"><tbody>' +
        '<tr><td style="width:140px;font-weight:700;">Judul SOP' + C_TAG + 'td><td>' + esc(title) + C_TAG + 'td><td style="width:120px;font-weight:700;">Departemen' + C_TAG + 'td><td>' + esc(dept) + C_TAG + 'td>' + C_TAG + 'tr>' +
        '<tr><td style="font-weight:700;">Tanggal Berlaku' + C_TAG + 'td><td>' + todayIso() + C_TAG + 'td><td style="font-weight:700;">Disusun Oleh' + C_TAG + 'td><td>' + esc(getUser().name) + C_TAG + 'td>' + C_TAG + 'tr>' +
        C_TAG + 'tbody>' + C_TAG + 'table>' +
        '<div style="font-size:12px;line-height:1.65;white-space:pre-wrap;">' + esc(body) + '</div>' +
        '<div class="print-page-break" style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:36px;text-align:center;font-size:11px;">' +
        '<div>Disusun Oleh<div style="margin-top:44px;border-top:1px solid #0f172a;padding-top:4px;">' + esc(getUser().name) + '</div></div>' +
        '<div>Diperiksa Oleh<div style="margin-top:44px;border-top:1px solid #0f172a;padding-top:4px;">Kepala Gudang</div></div>' +
        '<div>Disetujui Oleh<div style="margin-top:44px;border-top:1px solid #0f172a;padding-top:4px;">Direktur Operasional</div></div>' +
        C_TAG + 'div>';
      openPrintModal('Cetak SOP ' + no, html);
    }
    function openUpSop() { openCrudModal('UPLOAD SOP', 'Tambah Dokumen SOP', '<form onsubmit="saveUpSop(event)" class="space-y-3 text-xs"><input id="us-no" value="SOP-WH-' + Math.floor(100 + Math.random() * 899) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code" /><input id="us-t" required placeholder="Judul SOP" class="w-full px-3 py-2 rounded-xl border" /><textarea id="us-b" rows="5" required placeholder="Isi ringkasan / prosedur SOP..." class="w-full px-3 py-2 rounded-xl border">' + C_TAG + 'textarea><button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan SOP' + C_TAG + 'button>' + C_TAG + 'form>'); }
    function saveUpSop(e) { e.preventDefault(); state.sopDocuments.unshift({ id: 'SOP-' + Math.floor(1000 + Math.random() * 8999), sopNumber: $('us-no').value, title: $('us-t').value, department: 'Warehouse', effectiveDate: todayIso(), version: 'Rev 00', sourceType: 'MANUAL', fileName: '', fileMime: '', contentText: $('us-b').value, createdBy: getUser().name, createdAt: nowTs() }); closeCrudModal(); saveState(false, true); renderActiveModule(); }
    function delSop(id) { state.sopDocuments = state.sopDocuments.filter(function(s) { return s.id !== id; }); saveState(false, true); renderActiveModule(); }

    /* MOD-10: AKUN, BUKU PANDUAN FLOWCHART & USER */
    function renderAccount(c) {
      userPasswordCache = null;
      var u = getUser();
      var uq = (state.userSearch || '').toLowerCase();
      var filteredUsers = state.users.filter(function(x) { return !uq || (x.name + ' ' + x.username + ' ' + x.role + ' ' + x.empCode).toLowerCase().indexOf(uq) !== -1; });
      var pgUsers = paginateList(filteredUsers, 'users');
      var sel = state.selectedGuideMenus || MENUS.map(function(m) { return m.id; });
      var guideItems = MENUS.map(function(m) {
        var chk = sel.indexOf(m.id) !== -1;
        var steps = FLOWCHARTS[m.id] || [];
        var flowHtml = steps.map(function(st, idx) {
          return et('span', 'px-2 py-1 rounded bg-blue-50 border border-blue-200 text-blue-900 font-semibold', (idx + 1) + '. ' + esc(st)) + (idx < steps.length - 1 ? et('span', 'text-slate-400 font-bold', '&rarr;') : '');
        }).join(' ');
        return et('div', 'p-3 rounded-xl border ' + (chk ? 'border-blue-300 bg-white' : 'bg-slate-50 opacity-70'),
          '<label class="flex items-start gap-2.5 cursor-pointer"><input type="checkbox" ' + (chk ? 'checked' : '') + ' onchange="togGuide(\'' + m.id + '\',this.checked)" class="mt-1" />' +
          '<div class="space-y-1.5"><div class="font-bold text-slate-900">' + esc(m.code + ' — ' + m.label) + '</div>' +
          '<div class="text-slate-600">' + esc(m.desc) + '</div>' +
          '<div class="flex flex-wrap items-center gap-1 text-[10px]">' + flowHtml + '</div></div></label>'
        );
      }).join('');

      var userRows = pgUsers.items.map(function(x, idx) {
        var pwdCell = isSA()
          ? et('td', 'py-2 font-mono-code', '<span id="upwd-' + esc(x.id) + '" data-masked="1" class="align-middle">********' + C_TAG + 'span>' + eyeButtonHtml('toggleUserPwd(\'upwd-' + esc(x.id) + '\',\'' + esc(x.id) + '\',this)', 'ml-1.5 align-middle'))
          : et('td', 'py-2 font-mono-code text-slate-400', '********');
        var btns = isSA()
          ? et('td', 'py-2 text-right space-x-1', '<button onclick="openUserModal(\'' + x.id + '\')" class="px-2 py-1 rounded bg-slate-100 cursor-pointer">Edit' + C_TAG + 'button>' + (x.id !== 'USR-SA-00' ? '<button onclick="delUser(\'' + x.id + '\')" class="px-2 py-1 rounded bg-rose-50 text-rose-600 cursor-pointer">Hapus' + C_TAG + 'button>' : ''))
          : '';
        return '<tr>' +
          et('td', 'py-2 font-bold', esc(x.name + ' (' + x.empCode + ')')) +
          et('td', 'py-2 font-mono-code', esc(x.username)) + pwdCell +
          et('td', 'py-2 font-mono-code', esc(x.role)) +
          et('td', 'py-2', esc(x.status)) + btns +
          C_TAG + 'tr>';
      }).join('');

      c.innerHTML = et('div', 'grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs',
        et('div', 'lg:col-span-4 bg-white rounded-2xl border p-5 space-y-3',
          et('h3', 'text-sm font-bold', 'Profil &amp; Ganti Password') +
          '<label class="inline-block px-3 py-1.5 rounded-xl bg-slate-100 border font-semibold cursor-pointer">Upload Foto Profil<input type="file" accept="image/*" onchange="upAvatar(event)" class="hidden" />' + C_TAG + 'label>' +
          '<form onsubmit="saveOwnProfile(event)" class="space-y-2.5">' +
            '<input id="sf-n" value="' + esc(u.name) + '" required class="w-full px-3 py-2 rounded-xl border" />' +
            '<input id="sf-u" value="' + esc(u.username) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />' +
            '<button type="submit" class="w-full py-2.5 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer">Simpan Profil' + C_TAG + 'button>' +
          C_TAG + 'form>' +
          '<form onsubmit="chgPwd(event)" class="space-y-2.5 pt-2 border-t">' +
            '<div class="relative flex items-center"><input id="pw1" type="password" minlength="4" required autocomplete="new-password" placeholder="Password baru..." class="w-full pl-3 pr-10 py-2 rounded-xl border font-mono-code" />' + eyeButtonHtml('togglePwdVis(\'pw1\',this)', 'absolute right-1.5') + '</div>' +
            '<div class="relative flex items-center"><input id="pw2" type="password" minlength="4" required autocomplete="new-password" placeholder="Konfirmasi password baru..." class="w-full pl-3 pr-10 py-2 rounded-xl border font-mono-code" />' + eyeButtonHtml('togglePwdVis(\'pw2\',this)', 'absolute right-1.5') + '</div>' +
            '<button type="submit" class="w-full py-2.5 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan Password Baru' + C_TAG + 'button>' +
          C_TAG + 'form>'
        ) +
        et('div', 'lg:col-span-8 bg-white rounded-2xl border p-5 space-y-3',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('h3', 'text-sm font-bold', 'Buku Panduan &amp; Flowchart Setiap Menu') +
            et('div', 'flex gap-1.5',
              '<button onclick="selAllGuide(true)" class="px-2.5 py-1 rounded border cursor-pointer">Semua' + C_TAG + 'button>' +
              '<button onclick="dlGuideExcel()" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Excel' + C_TAG + 'button>' +
              '<button onclick="dlGuidePdf()" class="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-semibold cursor-pointer">PDF Flowchart' + C_TAG + 'button>'
            )
          ) +
          et('div', 'max-h-96 overflow-y-auto space-y-2', guideItems)
        ) +
        et('div', 'lg:col-span-12 bg-white rounded-2xl border p-5 space-y-3',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', 'flex flex-wrap items-center gap-2',
              et('h3', 'text-sm font-bold', 'Manajemen Akun Login (' + filteredUsers.length + ')') +
              '<input value="' + esc(state.userSearch || '') + '" oninput="state.userSearch=this.value;pageMap.users=1;renderActiveModule();" placeholder="Cari Nama / Username / Role..." class="px-3 py-1.5 rounded-xl border w-48" />'
            ) +
            (isSA() ? '<button onclick="openUserModal()" class="px-4 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Tambah User' + C_TAG + 'button>' : '')
          ) +
          '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Nama' + C_TAG + 'th><th>Username' + C_TAG + 'th><th>Password' + C_TAG + 'th><th>Role' + C_TAG + 'th><th>Status' + C_TAG + 'th>' + (isSA() ? '<th class="text-right">Aksi' + C_TAG + 'th>' : '') + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + userRows + C_TAG + 'tbody>' + C_TAG + 'table>' +
          renderCompactPagination('users', pgUsers)
        )
      );
    }

    function applyBackendUser(user) {
      accountDataRevision++;
      var index = state.users.findIndex(function(item) { return item.id === user.id; });
      if (index === -1) state.users.push(user); else state.users[index] = user;
      saveState(true);
      renderApp();
    }
    function updateOwnAccountOnBackend(data) {
      return callBackendApi('updateOwnProfile', data).then(function(result) {
        if (!result || !result.ok || !result.user) throw new Error(result && result.error || 'Perubahan akun belum dikonfirmasi.');
        return result.user;
      });
    }
    function upAvatar(ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      compressImage(f, 160, 160).then(function(url) {
        if (!isGasEnv()) { getUser().avatarUrl = url; saveState(false, true); renderApp(); return; }
        return updateOwnAccountOnBackend({ avatarUrl: url }).then(applyBackendUser);
      }).catch(function(error) { showToast('Foto Gagal Disimpan', error.message || 'Periksa koneksi.', 'error'); });
    }
    function saveOwnProfile(e) {
      e.preventDefault();
      if (isGasEnv()) {
        var name = $('sf-n').value.trim(), username = $('sf-u').value.trim().toLowerCase();
        return updateOwnAccountOnBackend({ name: name, username: username }).then(function(user) {
          applyBackendUser(user);
          showToast('Sukses', 'Profil tersimpan di database.', 'success');
        }).catch(function(error) { showToast('Profil Gagal Disimpan', error.message || 'Periksa koneksi.', 'error'); });
      }
      var u = getUser(), previousName = u.name, previousUsername = u.username;
      u.name = $('sf-n').value;
      u.username = $('sf-u').value.trim().toLowerCase();
      if (!u.username) { u.name = previousName; u.username = previousUsername; showToast('Username Kosong', 'Isi username terlebih dahulu.', 'error'); return; }
      if (!saveState(false, true)) { u.name = previousName; u.username = previousUsername; return; }
      showToast('Sukses', 'Profil disimpan di perangkat.', 'success');
      renderApp();
    }
    function chgPwd(e) {
      e.preventDefault();
      var password = $('pw1').value;
      if (password.length < 4) { showToast('Password Terlalu Pendek', 'Password minimal 4 karakter.', 'error'); return; }
      if (password !== $('pw2').value) { showToast('Password Tidak Cocok', 'Konfirmasi password tidak sama.', 'error'); return; }
      if (isGasEnv()) {
        if (state.pendingCloudSync || isCloudSyncing) { showToast('Sinkronisasi Belum Selesai', 'Tunggu sampai perubahan tersinkron sebelum mengganti password.', 'warning'); return; }
        return updateOwnAccountOnBackend({ password: password }).then(function() {
          logoutUser(true);
          showToast('Password Diubah', 'Silakan login kembali menggunakan password baru.', 'success');
        }).catch(function(error) { showToast('Password Gagal Diubah', error.message || 'Periksa koneksi.', 'error'); });
      }
      var u = getUser(), previousPassword = u.password;
      u.password = password;
      if (!saveState(false, true)) { u.password = previousPassword; return; }
      showToast('Berhasil', 'Password disimpan di perangkat. Periksa status sinkronisasi untuk penyimpanan ke database.', 'success');
      renderApp();
    }
    function togGuide(id, chk) { var s = state.selectedGuideMenus || []; if (chk && s.indexOf(id) === -1) s.push(id); if (!chk) s = s.filter(function(x) { return x !== id; }); state.selectedGuideMenus = s; saveState(true); }
    function selAllGuide(all) { state.selectedGuideMenus = all ? MENUS.map(function(m) { return m.id; }) : []; saveState(true); renderActiveModule(); }
    function dlGuideExcel() {
      var sel = state.selectedGuideMenus || [];
      var rows = MENUS.filter(function(m) { return sel.indexOf(m.id) !== -1; }).map(function(m) { return { Kode: m.code, Menu: m.label, Penjelasan: m.desc, Flowchart_Alur: (FLOWCHARTS[m.id] || []).join(' -> ') }; });
      exportExcel(rows, 'PanduanWMS', 'Buku_Panduan_Flowchart_WMS.xlsx');
    }
    function dlGuidePdf() {
      var sel = state.selectedGuideMenus || [];
      var list = MENUS.filter(function(m) { return sel.indexOf(m.id) !== -1; });
      if (!list.length) return;
      var body = list.map(function(m) {
        var steps = (FLOWCHARTS[m.id] || []).map(function(st, i) {
          return '<span style="display:inline-block;border:1px solid #1d4ed8;background:#eff6ff;color:#1e3a8a;padding:3px 7px;border-radius:6px;font-weight:700;font-size:10px;margin:2px;">' + (i + 1) + '. ' + esc(st) + '</span>';
        }).join(' &rarr; ');
        return '<div class="print-page-break" style="border:1.5px solid #0f172a;border-radius:8px;padding:10px;margin-bottom:10px;">' +
          '<div style="font-size:13px;font-weight:800;color:#0f172a;">' + esc(m.code + ' — ' + m.label) + '</div>' +
          '<div style="font-size:11px;color:#334155;margin:4px 0 6px 0;">' + esc(m.desc) + '</div>' +
          '<div>' + steps + '</div></div>';
      }).join('');
      openPrintModal('Buku Panduan & Flowchart WMS', docHeaderHtml('BUKU PANDUAN PENGGUNA & FLOWCHART ALUR KERJA', list.length + ' MODUL') + body);
    }

    function openUserModal(id) {
      var u = id ? state.users.find(function(x) { return x.id === id; }) : { empCode: 'USR-' + Math.floor(100 + Math.random() * 899), username: '', password: '', name: '', title: 'Staff Gudang', role: 'STAFF_GUDANG', assignedWarehouse: 'WH-ALL', status: 'ACTIVE' };
      migrateUserMenuAccess(u);
      var roles = ['SUPER_ADMIN', 'KEPALA_GUDANG', 'ADMIN_LOGISTIK', 'STAFF_GUDANG', 'SECURITY_GATE'];
      var access = Array.isArray(u.accessMenuIds) ? u.accessMenuIds : getDefaultMenuAccess(u.role);
      var assignableMenus = MENUS.filter(function(m) { return m.id !== 'return-receiving'; });
      var accessItems = assignableMenus.map(function(m) {
        return '<label class="flex items-start gap-2 p-2 rounded-lg border bg-slate-50"><input type="checkbox" name="um-access" value="' + m.id + '"' + (access.indexOf(m.id) !== -1 ? ' checked' : '') + ' onchange="updateUserAccessCount()" /><span><span class="font-bold">' + esc(m.code) + '</span><br/><span class="text-slate-600">' + esc(m.label) + '</span></span></label>';
      }).join('');
      var selectedAccessCount = assignableMenus.filter(function(menu) { return access.indexOf(menu.id) !== -1; }).length;
      var html = '<form onsubmit="saveUserModal(event,\'' + (id || '') + '\')" class="grid grid-cols-2 gap-3 text-xs">' +
        et('div', '', '<label class="font-semibold">ID Karyawan' + C_TAG + 'label><input id="um-c" value="' + esc(u.empCode) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
        et('div', '', '<label class="font-semibold">Nama' + C_TAG + 'label><input id="um-n" value="' + esc(u.name) + '" required class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', '', '<label class="font-semibold">Username' + C_TAG + 'label><input id="um-u" value="' + esc(u.username) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
        et('div', '', '<label class="font-semibold">Password' + C_TAG + 'label><div class="relative flex items-center"><input id="um-p" type="password" ' + (id && isGasEnv() ? 'placeholder="Kosongkan jika tidak diubah"' : 'value="' + esc(u.password) + '" required') + ' class="w-full pl-3 pr-10 py-2 rounded-xl border font-mono-code" />' + eyeButtonHtml('togglePwdVis(\'um-p\',this)', 'absolute right-1.5') + '</div>') +
        et('div', 'col-span-2', '<label class="font-semibold">Email Terdaftar' + C_TAG + 'label><input id="um-email" type="email" value="' + esc(u.email || '') + '" placeholder="nama@perusahaan.com" class="w-full px-3 py-2 rounded-xl border mt-1" />') +
        et('div', '', '<label class="font-semibold">Role' + C_TAG + 'label><select id="um-r" onchange="applyDefaultRoleAccess(this.value)" class="w-full px-3 py-2 rounded-xl border font-mono-code">' + roles.map(function(r) { return '<option value="' + r + '"' + (u.role === r ? ' selected' : '') + '>' + r + C_TAG + 'option>'; }).join('') + C_TAG + 'select>') +
        et('div', '', '<label class="font-semibold">Gudang' + C_TAG + 'label><select id="um-w" class="w-full px-3 py-2 rounded-xl border">' + whOpts(u.assignedWarehouse, 'WH-ALL') + C_TAG + 'select>') +
        et('div', 'col-span-2', '<div class="flex items-center justify-between gap-2 mb-2"><div><label class="font-semibold">Hak Akses Menu (' + assignableMenus.length + ' pilihan)</label><div class="text-[10px] text-slate-500">Penerimaan Retur mengikuti akses Penerimaan.</div><div id="um-access-count" class="text-[10px] text-slate-500">' + selectedAccessCount + ' modul dipilih untuk role ini.</div></div><button type="button" onclick="toggleAllUserAccess(this)" class="px-2.5 py-1 rounded border bg-slate-50 cursor-pointer">Pilih Semua / Lepas Semua</button></div><div class="grid grid-cols-1 sm:grid-cols-2 max-h-[55vh] overflow-y-auto gap-2">' + accessItems + C_TAG + 'div>') +
        et('div', 'col-span-2 flex justify-end gap-2 pt-2', '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button><button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>') +
        C_TAG + 'form>';
      openCrudModal('AKUN PENGGUNA', id ? ('Edit ' + u.name) : 'Tambah User Baru', html);
    }
    function toggleAllUserAccess(btn) {
      var boxes = document.querySelectorAll('#crud-modal-body input[name="um-access"]');
      var hasUnchecked = Array.prototype.some.call(boxes, function(b) { return !b.checked; });
      Array.prototype.forEach.call(boxes, function(b) { b.checked = hasUnchecked; });
      updateUserAccessCount();
    }
    function updateUserAccessCount() {
      var counter = $('um-access-count');
      if (!counter) return;
      var checked = document.querySelectorAll('#crud-modal-body input[name="um-access"]:checked').length;
      counter.textContent = checked + ' modul dipilih untuk role ini.';
    }
    function applyDefaultRoleAccess(role) {
      var defaults = getDefaultMenuAccess(role);
      document.querySelectorAll('#crud-modal-body input[name="um-access"]').forEach(function(box) {
        box.checked = defaults.indexOf(box.value) !== -1;
      });
      updateUserAccessCount();
    }
    function saveUserModal(e, id) {
      e.preventDefault();
      var access = Array.prototype.map.call(document.querySelectorAll('#crud-modal-body input[name="um-access"]:checked'), function(b) { return b.value; });
      var d = { empCode: $('um-c').value.trim().toUpperCase(), name: $('um-n').value, title: $('um-r').value, username: $('um-u').value.trim().toLowerCase(), password: $('um-p').value, email: ($('um-email').value || '').trim().toLowerCase(), role: $('um-r').value, assignedWarehouse: $('um-w').value === 'ALL' ? 'WH-ALL' : $('um-w').value, status: 'ACTIVE', avatarUrl: '', accessMenuIds: access, menuAccessVersion: MENU_ACCESS_VERSION };
      if (!d.username || !d.empCode) { showToast('Data Akun Belum Lengkap', 'Isi username dan ID karyawan.', 'error'); return; }
      if (isGasEnv()) {
        d.id = id || '';
        return callBackendApi('saveUser', { user: d }).then(function(result) {
          if (!result || !result.ok || !result.user) throw new Error(result && result.error || 'Akun belum dikonfirmasi.');
          closeCrudModal();
          if (id === state.currentUserId && d.password) {
            logoutUser(true);
            showToast('Password Diubah', 'Silakan login kembali menggunakan password baru.', 'success');
            return;
          }
          applyBackendUser(result.user);
          showToast('Akun Disimpan', 'Akun tersimpan di database.', 'success');
        }).catch(function(error) { showToast('Akun Gagal Disimpan', error.message || 'Periksa koneksi.', 'error'); });
      }
      var previousUsers = state.users.slice(), previousLogs = state.systemLogs.slice();
      var previousPending = state.pendingCloudSync, previousSavedAt = state.lastSavedAt;
      if (id) { var i = state.users.findIndex(function(x) { return x.id === id; }); if (i !== -1) state.users[i] = Object.assign({}, state.users[i], d); }
      else state.users.push(Object.assign({ id: 'USR-' + Math.floor(1000 + Math.random() * 8999) }, d));
      addLog('User', id ? 'UPDATE_USER' : 'CREATE_USER', d.username);
      if (!saveState(false, true)) {
        state.users = previousUsers;
        state.systemLogs = previousLogs;
        state.pendingCloudSync = previousPending;
        state.lastSavedAt = previousSavedAt;
        return;
      }
      closeCrudModal();
      renderApp();
      showToast('Akun Disimpan di Perangkat', 'Untuk login dari perangkat lain, aktifkan sinkronisasi dan tunggu status Sheets Synced.', 'warning');
    }
    function delUser(id) {
      if (id === 'USR-SA-00') return;
      if (isGasEnv()) {
        return callBackendApi('deleteUser', { id: id }).then(function(result) {
          if (!result || !result.ok) throw new Error(result && result.error || 'Penghapusan akun belum dikonfirmasi.');
          accountDataRevision++;
          state.users = state.users.filter(function(x) { return x.id !== id; });
          saveState(true);
          renderApp();
        }).catch(function(error) { showToast('Akun Gagal Dihapus', error.message || 'Periksa koneksi.', 'error'); });
      }
      state.users = state.users.filter(function(x) { return x.id !== id; });
      saveState(false, true);
      renderApp();
    }

    /* MOD-11: SYSTEM LOGS (SUPER ADMIN ONLY) */
    function getFilteredLogs() {
      var q = (state.logSearch || '').toLowerCase();
      return state.systemLogs.filter(function(l) { return !q || (l.module + ' ' + l.action + ' ' + l.actor + ' ' + l.detail).toLowerCase().indexOf(q) !== -1; });
    }

    function renderLogs(c) {
      if (!isSA()) {
        c.innerHTML = et('div', 'bg-white rounded-2xl border border-rose-200 p-8 text-center text-xs text-rose-700 font-bold', 'AKSES DITOLAK: Riwayat aktivitas hanya dapat diakses oleh SUPER_ADMIN.');
        return;
      }
      var logs = getFilteredLogs();
      var pgLogs = paginateList(logs, 'logs');
      var rows = pgLogs.items.length === 0
        ? '<tr><td colspan="6" class="py-6 text-center text-slate-400">Belum ada log aktivitas.' + C_TAG + 'td>' + C_TAG + 'tr>'
        : pgLogs.items.map(function(l) {
            return '<tr>' +
              et('td', 'py-2 font-mono-code', esc(l.timestamp)) +
              et('td', 'py-2 font-semibold', esc(l.module)) +
              et('td', 'py-2 font-mono-code font-bold text-blue-800', esc(l.action)) +
              et('td', 'py-2', esc(l.actor)) +
              et('td', 'py-2 font-mono-code', esc(l.role)) +
              et('td', 'py-2 text-slate-600', esc(l.detail)) +
              C_TAG + 'tr>';
          }).join('');

      c.innerHTML = et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
        et('div', 'flex flex-wrap justify-between items-center gap-2',
          et('div', 'flex items-center gap-2',
            et('h3', 'text-sm font-bold', 'System Log &amp; Audit Trail (' + logs.length + ')') +
            '<input value="' + esc(state.logSearch || '') + '" oninput="state.logSearch=this.value;pageMap.logs=1;renderActiveModule();" placeholder="Cari Aktivitas / User / Modul..." class="px-3 py-1.5 rounded-xl border w-52" />'
          ) +
          et('div', 'flex gap-2',
            '<button onclick="exportExcel(getFilteredLogs(),\'SystemLogs\',\'Audit_Trail_\'+todayIso()+\'.xlsx\')" class="px-3 py-2 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Export Excel' + C_TAG + 'button>' +
            '<button onclick="printLogsPdf()" class="px-3 py-2 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer">Cetak PDF' + C_TAG + 'button>'
          )
        ) +
        et('div', 'overflow-x-auto',
          '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Waktu' + C_TAG + 'th><th>Modul' + C_TAG + 'th><th>Aksi' + C_TAG + 'th><th>Pelaku' + C_TAG + 'th><th>Role' + C_TAG + 'th><th>Detail Aktivitas' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rows + C_TAG + 'tbody>' + C_TAG + 'table>'
        ) +
        renderCompactPagination('logs', pgLogs)
      );
    }

    function printLogsPdf() {
      var logs = getFilteredLogs().slice(0, 150);
      var html = docHeaderHtml('SYSTEM LOG & AUDIT TRAIL (SUPER ADMIN)', logs.length + ' ENTITIES') +
        '<table class="doc-table" style="font-size:10px;"><thead><tr><th>Waktu' + C_TAG + 'th><th>Modul' + C_TAG + 'th><th>Aksi' + C_TAG + 'th><th>Pelaku' + C_TAG + 'th><th>Detail' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody>' +
        logs.map(function(l) {
          return '<tr><td style="font-family:monospace;">' + esc(l.timestamp) + C_TAG + 'td><td>' + esc(l.module) + C_TAG + 'td><td style="font-family:monospace;font-weight:700;">' + esc(l.action) + C_TAG + 'td><td>' + esc(l.actor + ' (' + l.role + ')') + C_TAG + 'td><td>' + esc(l.detail) + C_TAG + 'td>' + C_TAG + 'tr>';
        }).join('') +
        C_TAG + 'tbody>' + C_TAG + 'table>';
      openPrintModal('Cetak Audit Trail', html);
    }

    var MASTER_ARCHIVE_ENTITIES = [
      { type: 'sku', key: 'skuMaster', label: 'SKU RM & PM', identity: 'id', name: function(x) { return x.sku + ' - ' + x.name; } },
      { type: 'racks', key: 'racks', label: 'Lokasi Rak', identity: 'code', name: function(x) { return x.code; } },
      { type: 'warehouses', key: 'warehouseCategories', label: 'Gudang', identity: 'id', name: function(x) { return x.code + ' - ' + x.name; } },
      { type: 'employees', key: 'employees', label: 'Karyawan', identity: 'id', name: function(x) { return x.empCode + ' - ' + x.name; } },
      { type: 'recipients', key: 'recipientCompanies', label: 'PT Tujuan', identity: 'id', name: function(x) { return x.code + ' - ' + x.name; } },
      { type: 'suppliers', key: 'suppliers', label: 'Vendor', identity: 'id', name: function(x) { return x.code + ' - ' + x.name; } },
      { type: 'employeeCategories', key: 'employeeCategories', label: 'Kategori Karyawan', identity: 'id', name: function(x) { return x.name; } },
      { type: 'materialCategories', key: 'materialCategories', label: 'Kategori Material', identity: 'id', name: function(x) { return x.code + ' - ' + x.name; } }
    ];

    function getMasterArchiveEntity(type) {
      return MASTER_ARCHIVE_ENTITIES.find(function(entity) { return entity.type === type; });
    }

    function getMasterDataIncompleteFields(type, item) {
      var missing = [];
      var required = {
        sku: [
          ['sku', 'Kode SKU'], ['name', 'Nama SKU'], ['materialCategory', 'Kategori Material'],
          ['uom', 'UoM'], ['gramasiGrams', 'Gramasi (g)'], ['storageTemperature', 'Suhu Penyimpanan'],
          ['unitWeightKg', 'Berat per UoM'], ['shelfLifeDays', 'Masa Simpan']
        ],
        racks: [['code', 'Kode Rak'], ['zone', 'Zona'], ['maxVolM3', 'Volume Maksimum'], ['maxPallets', 'Kapasitas Pallet']],
        warehouses: [['code', 'Kode Gudang'], ['name', 'Nama Gudang'], ['temperature', 'Suhu Gudang'], ['capacityPallets', 'Kapasitas Pallet']],
        employees: [['empCode', 'NIK'], ['name', 'Nama'], ['categoryId', 'Kategori'], ['position', 'Jabatan']],
        recipients: [['code', 'Kode PT'], ['name', 'Nama PT'], ['address', 'Alamat']],
        suppliers: [['code', 'Kode Vendor'], ['name', 'Nama Vendor'], ['category', 'Kategori Pasokan'], ['address', 'Alamat']]
      }[type] || [];
      required.forEach(function(field) {
        var value = item[field[0]];
        if (value === null || value === undefined || String(value).trim() === '' ||
            (['gramasiGrams', 'unitWeightKg', 'shelfLifeDays', 'maxVolM3', 'maxPallets', 'capacityPallets'].indexOf(field[0]) !== -1 &&
              (!isFinite(Number(value)) || Number(value) <= 0))) {
          missing.push(field[1]);
        }
      });
      if (type === 'sku') {
        if (!state.materialCategories.some(function(category) {
          return !category.archivedAt && category.code === item.materialCategory;
        })) missing.push('Kategori Material Aktif');
      } else if (type === 'racks') {
        var rackWarehouse = state.warehouseCategories.find(function(w) {
          return !w.archivedAt && w.id === item.warehouseCategoryId;
        });
        if (!rackWarehouse && item.warehouseCategoryId !== 'WH-ALL') missing.push('Gudang');
      } else if (type === 'employees' && item.categoryId &&
          !state.employeeCategories.some(function(category) { return !category.archivedAt && category.id === item.categoryId; })) {
        missing.push('Kategori Aktif');
      }
      return missing;
    }

    function getIncompleteMasterDataGroups() {
      return MASTER_ARCHIVE_ENTITIES.slice(0, 6).map(function(entity) {
        var items = (state[entity.key] || []).filter(function(item) {
          return !item.archivedAt && getMasterDataIncompleteFields(entity.type, item).length > 0;
        });
        return { entity: entity, items: items };
      }).filter(function(group) { return group.items.length > 0; });
    }

    function archiveMasterRecord(type, id) {
      var entity = getMasterArchiveEntity(type);
      var item = entity && (state[entity.key] || []).find(function(record) {
        return record[entity.identity] === id;
      });
      if (!item) {
        showToast('Data Tidak Ditemukan', 'Data Master yang dipilih sudah tidak tersedia.', 'error');
        return;
      }
      if (item.archivedAt) {
        showToast('Sudah Diarsipkan', 'Data ini sudah berada di arsip.', 'warning');
        return;
      }
      if (type === 'materialCategories' && item.isCore) {
        showToast('Kategori Inti', 'Kategori material inti tidak dapat diarsipkan.', 'warning');
        return;
      }
      if (!window.confirm('Arsipkan ' + entity.label + ' "' + entity.name(item) + '"? Data tidak dihapus permanen. Stok, transaksi, dan riwayat terkait tetap dipertahankan.')) return;
      item.archivedAt = nowTs();
      item.archivedBy = getUser().name;
      addLog('Master Data', 'ARCHIVE_' + type.toUpperCase(), entity.name(item));
      saveState(false, true);
      renderActiveModule();
      showToast('Data Diarsipkan', entity.name(item) + ' dipindahkan ke arsip. Stok dan riwayat tetap aman.', 'success');
    }

    function restoreMasterRecord(type, id) {
      var entity = getMasterArchiveEntity(type);
      var item = entity && (state[entity.key] || []).find(function(record) {
        return record[entity.identity] === id && record.archivedAt;
      });
      if (!item) {
        showToast('Arsip Tidak Ditemukan', 'Data arsip tidak tersedia untuk dipulihkan.', 'error');
        return;
      }
      delete item.archivedAt;
      delete item.archivedBy;
      addLog('Master Data', 'RESTORE_' + type.toUpperCase(), entity.name(item));
      saveState(false, true);
      renderActiveModule();
      showToast('Data Dipulihkan', entity.name(item) + ' kembali ke Master Data aktif.', 'success');
    }

    function openIncompleteMasterTab(type) {
      state.masterDbTab = type;
      state.masterDbIncompleteFilter = type;
      switchMenu('master-db');
    }

    var masterTabSearch = {};
    function masterTabQuery(tab) { return String(masterTabSearch[tab] || '').toLowerCase(); }
    function masterTabMatches(query, values) {
      return !query || values.map(function(value) { return value === null || value === undefined ? '' : value; }).join(' ').toLowerCase().indexOf(query) !== -1;
    }
    function masterTabSearchInput(tab, pageKey, placeholder) {
      return '<input value="' + esc(masterTabSearch[tab] || '') + '" oninput="masterTabSearch[\'' + tab + '\']=this.value;pageMap.' + pageKey + '=1;renderActiveModule();" placeholder="' + placeholder + '" class="px-3 py-2 rounded-xl border w-56" />';
    }

    function renderMasterArchive() {
      var archived = [];
      MASTER_ARCHIVE_ENTITIES.forEach(function(entity) {
        (state[entity.key] || []).filter(function(item) { return !!item.archivedAt; }).forEach(function(item) {
          archived.push({ entity: entity, item: item });
        });
      });
      var archiveQuery = masterTabQuery('archive');
      var searchBox = masterTabSearchInput('archive', 'masterArchive', 'Cari jenis / nama data arsip...');
      if (!archived.length) {
        return '<div class="rounded-xl border bg-white p-8 text-center text-slate-500">Belum ada data Master yang diarsipkan.</div>';
      }
      var visibleArchive = archived.filter(function(entry) {
        return masterTabMatches(archiveQuery, [entry.entity.label, entry.entity.name(entry.item), entry.item.archivedBy]);
      });
      var pgArchive = paginateList(visibleArchive, 'masterArchive');
      return et('div', 'space-y-3 text-xs', searchBox +
        '<div class="overflow-x-auto rounded-xl border bg-white"><table class="w-full text-left"><thead><tr class="border-b bg-slate-50 text-[11px] text-slate-500"><th>Jenis Data</th><th>Data</th><th>Waktu Arsip</th><th>Diarsipkan Oleh</th><th class="text-right">Aksi</th></tr></thead><tbody class="divide-y">' +
        (pgArchive.items.length ? pgArchive.items.map(function(entry) {
          return '<tr>' +
            et('td', 'py-2 font-semibold', esc(entry.entity.label)) +
            et('td', 'py-2', esc(entry.entity.name(entry.item))) +
            et('td', 'py-2 font-mono-code', esc(entry.item.archivedAt)) +
            et('td', 'py-2', esc(entry.item.archivedBy || '-')) +
            et('td', 'py-2 text-right', '<button onclick="restoreMasterRecord(\'' + entry.entity.type + '\',\'' + esc(entry.item[entry.entity.identity]) + '\')" class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-semibold cursor-pointer">Pulihkan</button>') +
            '</tr>';
        }).join('') : '<tr><td colspan="5" class="py-8 text-center text-slate-400">Data arsip tidak ditemukan.</td></tr>') +
        '</tbody></table></div>' + renderCompactPagination('masterArchive', pgArchive));
    }

    function exportAllMasterData() {
      if (typeof XLSX === 'undefined') {
        showToast('Ekspor Gagal', 'Pustaka Excel belum tersedia. Muat ulang aplikasi lalu coba lagi.', 'error');
        return;
      }
      var workbook = XLSX.utils.book_new();
      var sheets = [
        ['Master_SKU', 'skuMaster', function(x) { return { ID: x.id, Kode_SKU: x.sku, Nama_SKU: x.name, Kategori: x.materialCategory, UoM: x.uom, Gramasi_g: x.gramasiGrams || '', Suhu_Penyimpanan: x.storageTemperature || '', Berat_per_UoM_kg: x.unitWeightKg, Harga_Satuan: x.unitPrice, Masa_Simpan_Hari: x.shelfLifeDays, Status: x.archivedAt ? 'ARSIP' : 'AKTIF', Waktu_Arsip: x.archivedAt || '' }; }],
        ['Master_Rak', 'racks', function(x) { return { Kode_Rak: x.code, Zona: x.zone, Gudang: x.warehouseCategoryId || '', Max_Volume_m3: x.maxVolM3, Max_Pallet: x.maxPallets, Status: x.archivedAt ? 'ARSIP' : 'AKTIF', Waktu_Arsip: x.archivedAt || '' }; }],
        ['Master_Gudang', 'warehouseCategories', function(x) { return { ID: x.id, Kode_Gudang: x.code, Nama_Gudang: x.name, Suhu: x.temperature, Kapasitas_Pallet: x.capacityPallets, Beban_Maks_per_Pallet_kg: x.maxLoadKgPerPallet, Status: x.archivedAt ? 'ARSIP' : 'AKTIF', Waktu_Arsip: x.archivedAt || '' }; }],
        ['Master_Karyawan', 'employees', function(x) { return { ID: x.id, NIK: x.empCode, Nama: x.name, Kategori: x.categoryId, Jabatan: x.position, Gudang: x.warehouseCategoryId || '', Status_Karyawan: x.status, Status_Master: x.archivedAt ? 'ARSIP' : 'AKTIF', Waktu_Arsip: x.archivedAt || '' }; }],
        ['Master_PT_Tujuan', 'recipientCompanies', function(x) { return { ID: x.id, Kode_PT: x.code, Nama_PT: x.name, Alamat: x.address, Kota: x.city, PIC: x.picName, Telepon: x.phone, Status: x.archivedAt ? 'ARSIP' : 'AKTIF', Waktu_Arsip: x.archivedAt || '' }; }],
        ['Master_Vendor', 'suppliers', function(x) { return { ID: x.id, Kode_Vendor: x.code, Nama_Vendor: x.name, Kategori: x.category, Alamat: x.address, Kota: x.city, PIC: x.picName, Telepon: x.phone, Status: x.archivedAt ? 'ARSIP' : 'AKTIF', Waktu_Arsip: x.archivedAt || '' }; }],
        ['Kategori_Material', 'materialCategories', function(x) { return { ID: x.id, Kode: x.code, Nama: x.name, Deskripsi: x.description, Status: x.archivedAt ? 'ARSIP' : 'AKTIF' }; }],
        ['Kategori_Karyawan', 'employeeCategories', function(x) { return { ID: x.id, Nama: x.name, Deskripsi: x.description, Status: x.archivedAt ? 'ARSIP' : 'AKTIF' }; }]
      ];
      sheets.forEach(function(sheet) {
        var rows = (state[sheet[1]] || []).map(sheet[2]);
        XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows.length ? rows : [{ Keterangan: 'Tidak ada data' }]), sheet[0]);
      });
      XLSX.writeFile(workbook, 'Master_Data_' + todayIso() + '.xlsx');
    }

    /* MOD-15: MASTER DATABASE (FULL CRUD SELURUH MASTER DATA) */
    function renderMasterDb(c) {
      var tab = state.masterDbTab || 'sku';
      var incompleteGroups = getIncompleteMasterDataGroups();
      var archiveCount = MASTER_ARCHIVE_ENTITIES.reduce(function(total, entity) {
        return total + (state[entity.key] || []).filter(function(item) { return !!item.archivedAt; }).length;
      }, 0);
      var activeCount = function(key) {
        return (state[key] || []).filter(function(item) { return !item.archivedAt; }).length;
      };
      var filterActiveRows = function(type, rows) {
        return rows.filter(function(item) {
          return !item.archivedAt && (state.masterDbIncompleteFilter !== type || getMasterDataIncompleteFields(type, item).length > 0);
        });
      };
      var tabs = [
        { id: 'sku', lbl: 'Master SKU RM & PM (' + activeCount('skuMaster') + ')' },
        { id: 'racks', lbl: 'Master Lokasi Rak (' + activeCount('racks') + ')' },
        { id: 'warehouses', lbl: 'Master Gudang (' + activeCount('warehouseCategories') + ')' },
        { id: 'employees', lbl: 'Master Karyawan (' + activeCount('employees') + ')' },
        { id: 'recipients', lbl: 'Master PT Tujuan (' + activeCount('recipientCompanies') + ')' },
        { id: 'suppliers', lbl: 'Master Vendor (' + activeCount('suppliers') + ')' },
        { id: 'archive', lbl: 'Arsip (' + archiveCount + ')' }
      ];

      var tabBtns = tabs.map(function(t) {
        return '<button onclick="state.masterDbTab=\'' + t.id + '\';state.masterDbIncompleteFilter=\'\';renderActiveModule();" class="px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ' + (tab === t.id ? 'bg-blue-700 text-white shadow' : 'bg-white border text-slate-700 hover:bg-slate-50') + '">' + t.lbl + C_TAG + 'button>';
      }).join('');

      var body = '';
      if (tab === 'archive') {
        body = renderMasterArchive();
      } else if (tab === 'sku') {
        var sq = (state.masterSkuSearch || '').toLowerCase();
        var filteredSku = filterActiveRows('sku', state.skuMaster).filter(function(s) {
          return !sq || (s.sku + ' ' + s.name + ' ' + matName(s.materialCategory)).toLowerCase().indexOf(sq) !== -1;
        });
        var pgSku = paginateList(filteredSku, 'masterSku');
        var previewBox = pendingSkuMasterRows.length
          ? et('div', 'p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-2',
              et('span', 'font-bold text-blue-900', 'Siap Impor: ' + pendingSkuMasterRows.length + ' Master SKU dari Excel') +
              et('div', 'flex gap-2',
                '<button onclick="pendingSkuMasterRows=[];renderActiveModule();" class="px-3 py-1.5 rounded-xl bg-white border text-rose-600 cursor-pointer">Batal' + C_TAG + 'button>' +
                '<button onclick="commitSkuMaster()" class="px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer">Simpan ke Master Database' + C_TAG + 'button>'
              )
            )
          : '';
        var skuRows = pgSku.items.length === 0
          ?                     '<tr><td colspan="8" class="py-8 text-center text-slate-400">Belum ada Master SKU terdaftar.' + C_TAG + 'td>' + C_TAG + 'tr>'
          : pgSku.items.map(function(s) {
              return '<tr>' +
                et('td', 'py-2 font-mono-code font-bold text-blue-800', esc(s.sku)) +
                et('td', 'py-2 font-semibold text-slate-900', esc(s.name)) +
                et('td', 'py-2', esc(matName(s.materialCategory))) +
                et('td', 'py-2', esc((s.gramasiGrams || '-') + ' g')) +
                et('td', 'py-2', esc(s.storageTemperature || 'Belum diisi')) +
                et('td', 'py-2 font-mono-code', esc(s.uom + ' | ' + (Number(s.unitWeightKg) || (String(s.uom).toUpperCase() === 'KG' ? 1 : 0)) + ' kg/UoM | ' + s.shelfLifeDays + ' hari')) +
                et('td', 'py-2 font-mono-code', fmtIDR(s.unitPrice)) +
                et('td', 'py-2 text-right space-x-1', '<button onclick="openSkuModal(\'' + s.id + '\')" class="px-2.5 py-1 rounded bg-slate-100 cursor-pointer">Edit' + C_TAG + 'button><button onclick="archiveMasterRecord(\'sku\',\'' + s.id + '\')" class="px-2.5 py-1 rounded bg-amber-50 text-amber-700 cursor-pointer">Arsip' + C_TAG + 'button>') +
                C_TAG + 'tr>';
            }).join('');

        body = et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', 'flex flex-wrap items-center gap-2',
              '<input value="' + esc(state.masterSkuSearch || '') + '" oninput="state.masterSkuSearch=this.value;pageMap.masterSku=1;renderActiveModule();" placeholder="Cari Kode / Nama SKU..." class="px-3 py-2 rounded-xl border w-52" />' +
              (state.masterDbIncompleteFilter === 'sku' ? '<button onclick="state.masterDbIncompleteFilter=\'\';renderActiveModule();" class="px-3 py-2 rounded-xl border text-amber-800 bg-amber-50 cursor-pointer">Tampilkan Semua SKU</button>' : '')
            ) +
            et('div', 'flex gap-2',
              '<button onclick="exportExcel(state.skuMaster.filter(function(s){return !s.archivedAt;}),\'MasterSKU\',\'Master_SKU_\'+todayIso()+\'.xlsx\')" class="px-3 py-2 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Export Excel' + C_TAG + 'button>' +
              '<button onclick="openSkuModal()" class="px-4 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Tambah SKU' + C_TAG + 'button>'
            )
          ) + previewBox +
          et('div', 'overflow-x-auto',
            '<div style="min-width:950px"><table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Kode SKU' + C_TAG + 'th><th>Nama Material' + C_TAG + 'th><th>Kategori' + C_TAG + 'th><th>Gramasi' + C_TAG + 'th><th>Suhu Simpan' + C_TAG + 'th><th>UoM, Berat &amp; Shelf Life' + C_TAG + 'th><th>Harga Satuan' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + skuRows + C_TAG + 'tbody>' + C_TAG + 'table></div>'
          ) + renderCompactPagination('masterSku', pgSku)
        );
      } else if (tab === 'racks') {
        var rq = (state.masterSubSearch || '').toLowerCase();
        var filteredRacks = filterActiveRows('racks', state.racks).filter(function(r) { return !rq || (r.code + ' ' + r.zone + ' ' + whName(r.warehouseCategoryId)).toLowerCase().indexOf(rq) !== -1; });
        var pgRacks = paginateList(filteredRacks, 'masterRacks');
        var rackRows = pgRacks.items.length === 0
          ? '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada rak terdaftar.' + C_TAG + 'td>' + C_TAG + 'tr>'
          : pgRacks.items.map(function(r) {
              return '<tr>' +
                et('td', 'py-2 font-mono-code font-bold text-blue-800', esc(r.code)) +
                et('td', 'py-2 font-mono-code', esc(r.zone)) +
                et('td', 'py-2', esc(whName(r.warehouseCategoryId))) +
                et('td', 'py-2 font-mono-code', r.maxVolM3 + ' m3') +
                et('td', 'py-2 font-mono-code', r.maxPallets + ' Pallet') +
                et('td', 'py-2 text-right space-x-1', '<button onclick="openMasterRackModal(\'' + esc(r.code) + '\')" class="px-2.5 py-1 rounded bg-slate-100 cursor-pointer">Edit' + C_TAG + 'button>' + (isSA() ? '<button onclick="delRack(\'' + esc(r.code) + '\')" class="px-2.5 py-1 rounded bg-rose-50 text-rose-700 cursor-pointer">Hapus' + C_TAG + 'button>' : '')) +
                C_TAG + 'tr>';
            }).join('');
        body = et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            '<input value="' + esc(state.masterSubSearch || '') + '" oninput="state.masterSubSearch=this.value;pageMap.masterRacks=1;renderActiveModule();" placeholder="Cari Kode Rak / Zona / Gudang..." class="px-3 py-2 rounded-xl border w-52" />' +
            et('div', 'flex gap-2',
              '<button onclick="exportExcel(state.racks.filter(function(r){return !r.archivedAt;}),\'MasterRak\',\'Master_Rak_\'+todayIso()+\'.xlsx\')" class="px-3 py-2 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Export Excel' + C_TAG + 'button>' +
              '<button onclick="openMasterRackModal()" class="px-4 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Tambah Rak' + C_TAG + 'button>'
            )
          ) +
          '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Kode Rak' + C_TAG + 'th><th>Zona' + C_TAG + 'th><th>Gudang' + C_TAG + 'th><th>Max Vol' + C_TAG + 'th><th>Max Pallet' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + rackRows + C_TAG + 'tbody>' + C_TAG + 'table>' +
          renderCompactPagination('masterRacks', pgRacks)
        );
      } else if (tab === 'warehouses') {
        var whq = masterTabQuery('warehouses');
        var activeWarehouses = filterActiveRows('warehouses', state.warehouseCategories).filter(function(w) { return masterTabMatches(whq, [w.code, w.name, w.temperature]); });
        var pgWh = paginateList(activeWarehouses, 'masterWarehouses');
        var whRows = pgWh.items.length === 0
          ? '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada kategori gudang.' + C_TAG + 'td>' + C_TAG + 'tr>'
          : pgWh.items.map(function(w) {
              return '<tr>' +
                et('td', 'py-2 font-mono-code font-bold text-blue-800', esc(w.code)) +
                et('td', 'py-2 font-semibold', esc(w.name)) +
                et('td', 'py-2', esc(w.temperature)) +
                et('td', 'py-2 font-mono-code', w.capacityPallets + ' Pallet') +
                et('td', 'py-2 font-mono-code', (Number(w.maxLoadKgPerPallet) || 0).toLocaleString('id-ID') + ' kg/pallet') +
                et('td', 'py-2 text-right space-x-1', '<button onclick="openMasterWhEditModal(\'' + w.id + '\')" class="px-2.5 py-1 rounded bg-slate-100 cursor-pointer">Edit' + C_TAG + 'button><button onclick="archiveMasterRecord(\'warehouses\',\'' + w.id + '\')" class="px-2.5 py-1 rounded bg-amber-50 text-amber-700 cursor-pointer">Arsip' + C_TAG + 'button>') +
                C_TAG + 'tr>';
            }).join('');
        body = et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', 'flex flex-wrap items-center gap-2', et('h3', 'text-sm font-bold', 'Master Gudang Penyimpanan') + masterTabSearchInput('warehouses', 'masterWarehouses', 'Cari kode / nama / suhu gudang...')) +
            '<button onclick="openMasterWhEditModal()" class="px-4 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Tambah Gudang' + C_TAG + 'button>'
          ) +
          '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Kode' + C_TAG + 'th><th>Nama Gudang' + C_TAG + 'th><th>Suhu / Lingkungan' + C_TAG + 'th><th>Kapasitas</th><th>Beban Maks / Pallet</th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + whRows + C_TAG + 'tbody>' + C_TAG + 'table>' +
          renderCompactPagination('masterWarehouses', pgWh)
        );
      } else if (tab === 'employees') {
        var eq = masterTabQuery('employees');
        var activeEmployees = filterActiveRows('employees', state.employees).filter(function(e) { return masterTabMatches(eq, [e.empCode, e.name, empCatName(e.categoryId), e.position, whName(e.warehouseCategoryId)]); });
        var pgEmpMaster = paginateList(activeEmployees, 'masterEmployees');
        var empRows = pgEmpMaster.items.length === 0
          ? '<tr><td colspan="6" class="py-8 text-center text-slate-400">Belum ada karyawan terdaftar.' + C_TAG + 'td>' + C_TAG + 'tr>'
          : pgEmpMaster.items.map(function(e) {
              return '<tr>' +
                et('td', 'py-2 font-mono-code font-bold text-blue-800', esc(e.empCode)) +
                et('td', 'py-2 font-semibold', esc(e.name)) +
                et('td', 'py-2', esc(empCatName(e.categoryId))) +
                et('td', 'py-2', esc(e.position)) +
                et('td', 'py-2', esc(whName(e.warehouseCategoryId))) +
                et('td', 'py-2 text-right space-x-1', '<button onclick="openEmpModal(\'' + e.id + '\')" class="px-2.5 py-1 rounded bg-slate-100 cursor-pointer">Edit' + C_TAG + 'button><button onclick="archiveMasterRecord(\'employees\',\'' + e.id + '\')" class="px-2.5 py-1 rounded bg-amber-50 text-amber-700 cursor-pointer">Arsip' + C_TAG + 'button>') +
                C_TAG + 'tr>';
            }).join('');
        body = et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', 'flex flex-wrap items-center gap-2', et('h3', 'text-sm font-bold', 'Master Karyawan Operasional') + masterTabSearchInput('employees', 'masterEmployees', 'Cari NIK / nama / jabatan karyawan...')) +
            '<button onclick="openEmpModal()" class="px-4 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Tambah Karyawan' + C_TAG + 'button>'
          ) +
          '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>NIK' + C_TAG + 'th><th>Nama Lengkap' + C_TAG + 'th><th>Kategori' + C_TAG + 'th><th>Jabatan' + C_TAG + 'th><th>Gudang' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + empRows + C_TAG + 'tbody>' + C_TAG + 'table>' +
          renderCompactPagination('masterEmployees', pgEmpMaster)
        );
      } else if (tab === 'recipients') {
        var rcq = masterTabQuery('recipients');
        var activeRecipients = filterActiveRows('recipients', state.recipientCompanies).filter(function(p) { return masterTabMatches(rcq, [p.code, p.name, p.address, p.city, p.picName]); });
        var pgRec = paginateList(activeRecipients, 'masterRecipients');
        var recRows = pgRec.items.length === 0
          ? '<tr><td colspan="4" class="py-8 text-center text-slate-400">Belum ada PT Tujuan terdaftar.' + C_TAG + 'td>' + C_TAG + 'tr>'
          : pgRec.items.map(function(p) {
              return '<tr>' +
                et('td', 'py-2 font-mono-code font-bold text-blue-800', esc(p.code)) +
                et('td', 'py-2 font-semibold', esc(p.name)) +
                et('td', 'py-2', esc(p.address)) +
                et('td', 'py-2 text-right space-x-1', '<button onclick="openMasterRecEditModal(\'' + p.id + '\')" class="px-2.5 py-1 rounded bg-slate-100 cursor-pointer">Edit' + C_TAG + 'button><button onclick="archiveMasterRecord(\'recipients\',\'' + p.id + '\')" class="px-2.5 py-1 rounded bg-amber-50 text-amber-700 cursor-pointer">Arsip' + C_TAG + 'button>') +
                C_TAG + 'tr>';
            }).join('');
        body = et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', 'flex flex-wrap items-center gap-2', et('h3', 'text-sm font-bold', 'Master PT Tujuan Pengiriman') + masterTabSearchInput('recipients', 'masterRecipients', 'Cari kode / nama / alamat PT...')) +
            '<button onclick="openMasterRecEditModal()" class="px-4 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Tambah PT Tujuan' + C_TAG + 'button>'
          ) +
          '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Kode PT' + C_TAG + 'th><th>Nama PT Tujuan' + C_TAG + 'th><th>Alamat' + C_TAG + 'th><th class="text-right">Aksi' + C_TAG + 'th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + recRows + C_TAG + 'tbody>' + C_TAG + 'table>' +
          renderCompactPagination('masterRecipients', pgRec)
        );
      } else {
        var spq = masterTabQuery('suppliers');
        var activeSuppliers = filterActiveRows('suppliers', state.suppliers).filter(function(s) { return masterTabMatches(spq, [s.code, s.name, s.category, s.address, s.city, s.picName]); });
        var pgSup = paginateList(activeSuppliers, 'masterSuppliers');
        var supRows = pgSup.items.length === 0
          ? '<tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada Supplier terdaftar.' + C_TAG + 'td>' + C_TAG + 'tr>'
          : pgSup.items.map(function(s) {
              return '<tr>' +
                et('td', 'py-2 font-mono-code font-bold text-blue-800', esc(s.code)) +
                et('td', 'py-2 font-semibold', esc(s.name)) +
                et('td', 'py-2', esc(s.category)) +
                et('td', 'py-2', esc(s.address)) +
                et('td', 'py-2 text-right space-x-1', '<button onclick="openSupplierModal(\'' + s.id + '\')" class="px-2.5 py-1 rounded bg-slate-100 cursor-pointer">Edit' + C_TAG + 'button><button onclick="archiveMasterRecord(\'suppliers\',\'' + s.id + '\')" class="px-2.5 py-1 rounded bg-amber-50 text-amber-700 cursor-pointer">Arsip' + C_TAG + 'button>') +
                C_TAG + 'tr>';
            }).join('');
        body = et('div', 'bg-white rounded-2xl border p-5 space-y-4 text-xs',
          et('div', 'flex flex-wrap justify-between items-center gap-2',
            et('div', 'flex flex-wrap items-center gap-2', et('h3', 'text-sm font-bold', 'Database Master Vendor / Supplier') + masterTabSearchInput('suppliers', 'masterSuppliers', 'Cari kode / nama / kategori vendor...')) +
            et('div', 'flex flex-wrap gap-2',
              '<button onclick="exportExcel(state.suppliers.filter(function(s){return !s.archivedAt;}),\'MasterVendor\',\'Master_Vendor_\'+todayIso()+\'.xlsx\')" class="px-3 py-2 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Export Excel' + C_TAG + 'button>' +
              '<button onclick="openSupplierModal()" class="px-4 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">+ Tambah Vendor' + C_TAG + 'button>'
            )
          ) +
          '<table class="w-full text-left"><thead><tr class="border-b font-mono-code text-[11px] text-slate-500"><th>Kode Vendor</th><th>Nama Vendor</th><th>Kategori Pasokan</th><th>Alamat</th>          <th class="text-right">Aksi</th>' + C_TAG + 'tr>' + C_TAG + 'thead><tbody class="divide-y">' + supRows + C_TAG + 'tbody>' + C_TAG + 'table>' +
                    renderCompactPagination('masterSuppliers', pgSup)
        );
      }

      var templateName = tab === 'racks' ? 'Template_Master_Rak.xlsx'
        : tab === 'warehouses' ? 'Template_Master_Gudang.xlsx'
        : tab === 'employees' ? 'Template_Master_Karyawan.xlsx'
        : tab === 'recipients' ? 'Template_Master_PT_Tujuan.xlsx'
        : tab === 'suppliers' ? 'Template_Master_Vendor.xlsx' : 'Template_Master_SKU.xlsx';
      var uploadLabel = {
        sku: 'Master SKU', racks: 'Master Lokasi Rak', warehouses: 'Master Gudang',
        employees: 'Master Karyawan', recipients: 'Master PT Tujuan', suppliers: 'Master Vendor'
      }[tab];
      var templateAction = tab === 'sku' ? 'dlSkuTpl()' : 'dlMasterTemplate(\'' + tab + '\')';
      var uploadAction = tab === 'sku' ? 'upSkuMaster(event)' : 'uploadMasterTab(event,\'' + tab + '\')';
      var incompleteGroup = incompleteGroups.find(function(group) { return group.entity.type === tab; });
      var incompleteNotice = tab === 'archive' ? '' : incompleteGroup
        ? et('div', 'p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-900',
            et('div', 'font-bold', 'Perlu dilengkapi: ' + incompleteGroup.items.length + ' data ' + incompleteGroup.entity.label) +
            '<button onclick="openIncompleteMasterTab(\'' + tab + '\')" class="mt-2 px-2.5 py-1.5 rounded-lg bg-white border border-amber-200 text-amber-900 font-semibold cursor-pointer">Tampilkan data yang belum lengkap</button>'
          )
        : et('div', 'p-3 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 font-semibold', 'Data pada tab ini sudah lengkap.');
      var templateControls = tab === 'archive' ? '' : '<details class="rounded-xl border bg-white px-3 py-2">' +
        '<summary class="cursor-pointer font-semibold text-slate-700">Upload / Download Template</summary>' +
        '<div class="mt-3 flex flex-wrap gap-2">' +
        '<button onclick="' + templateAction + '" class="px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold cursor-pointer">Download ' + esc(templateName) + '</button>' +
        '<label class="px-3 py-2 rounded-xl bg-teal-700 text-white font-semibold cursor-pointer">Upload ' + esc(uploadLabel || 'Master Data') + '<input type="file" accept=".xlsx,.xls,.csv" onchange="' + uploadAction + '" class="hidden" /></label>' +
        '</div></details>';
      c.innerHTML = et('div', 'space-y-3',
        et('div', 'flex flex-wrap gap-2', tabBtns) +
        incompleteNotice +
        et('div', 'flex flex-wrap gap-2 items-center justify-between',
          templateControls +
          (state.masterDbIncompleteFilter ? '<button onclick="state.masterDbIncompleteFilter=\'\';renderActiveModule();" class="px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 font-semibold cursor-pointer">Hapus Filter Data Belum Lengkap</button>' : '') +
          '<button onclick="exportAllMasterData()" class="px-4 py-2 rounded-xl bg-emerald-700 text-white font-semibold cursor-pointer">Export Semua Master Data</button>'
        )
      ) + body;
    }

    function openMasterRackModal(code) {
      var r = code ? state.racks.find(function(x) { return x.code === code; }) : { code: 'JKT-DRY-A01-R01-L01-B01', zone: 'DRY', warehouseCategoryId: 'WH-ALL', maxVolM3: 4.5, maxPallets: 2 };
      var html = '<form onsubmit="saveMasterRack(event,\'' + esc(code || '') + '\')" class="grid grid-cols-2 gap-3 text-xs">' +
        et('div', 'col-span-2', '<label class="font-semibold">Kode Lokasi Rak' + C_TAG + 'label><input id="mr-c" value="' + esc(r.code) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase mt-1" />') +
        et('div', '', '<label class="font-semibold">Zona' + C_TAG + 'label><input id="mr-z" value="' + esc(r.zone) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase mt-1" />') +
        et('div', '', '<label class="font-semibold">Gudang' + C_TAG + 'label><select id="mr-wh" class="w-full px-3 py-2 rounded-xl border mt-1">' + whOpts(r.warehouseCategoryId, 'WH-ALL') + C_TAG + 'select>') +
        et('div', '', '<label class="font-semibold">Max Volume (m3)' + C_TAG + 'label><input id="mr-v" type="number" step="0.1" value="' + r.maxVolM3 + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code mt-1" />') +
        et('div', '', '<label class="font-semibold">Max Pallet' + C_TAG + 'label><input id="mr-p" type="number" min="1" value="' + r.maxPallets + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code mt-1" />') +
        et('div', 'col-span-2 flex justify-end gap-2 pt-2', '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button><button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan Rak' + C_TAG + 'button>') +
        C_TAG + 'form>';
      openCrudModal('MASTER LOKASI RAK', code ? ('Edit ' + r.code) : 'Tambah Lokasi Rak Baru', html);
    }

    function saveMasterRack(e, oldCode) {
      e.preventDefault();
      var nc = $('mr-c').value.trim().toUpperCase();
      var d = { code: nc, zone: $('mr-z').value.trim().toUpperCase(), warehouseCategoryId: $('mr-wh').value === 'ALL' ? 'WH-ALL' : $('mr-wh').value, aisle: 'A01', rack: 'R01', level: 'L01', bin: 'B01', maxVolM3: Number($('mr-v').value) || 4.5, maxPallets: Number($('mr-p').value) || 2 };
      var duplicateRack = state.racks.some(function(x) { return x.code !== oldCode && String(x.code).trim().toUpperCase() === nc; });
      if (duplicateRack) { showToast('Duplikat', 'Kode rak sudah ada.', 'error'); return; }
      if (oldCode) { var i = state.racks.findIndex(function(x) { return x.code === oldCode; }); if (i !== -1) state.racks[i] = Object.assign({}, state.racks[i], d); }
      else state.racks.push(d);
      closeCrudModal();
      saveState(false, true);
      renderActiveModule();
    }

    function openMasterWhEditModal(id) {
      var w = id ? state.warehouseCategories.find(function(x) { return x.id === id; }) : { code: 'WH-' + Math.floor(10 + Math.random() * 89), name: '', temperature: 'Ambient (20-28 C)', capacityPallets: 200, maxLoadKgPerPallet: 0 };
      var html = '<form onsubmit="saveMasterWhEdit(event,\'' + (id || '') + '\')" class="space-y-3 text-xs">' +
        '<input id="mwe-c" value="' + esc(w.code) + '" required placeholder="Kode Gudang" class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />' +
        '<input id="mwe-n" value="' + esc(w.name) + '" required placeholder="Nama Gudang" class="w-full px-3 py-2 rounded-xl border" />' +
        '<input id="mwe-t" value="' + esc(w.temperature) + '" required placeholder="Suhu" class="w-full px-3 py-2 rounded-xl border" />' +
        '<input id="mwe-p" type="number" value="' + w.capacityPallets + '" required placeholder="Kapasitas Pallet" class="w-full px-3 py-2 rounded-xl border font-mono-code" />' +
        '<label class="block font-semibold">Beban maksimum per pallet (kg)</label><input id="mwe-kg" type="number" min="0" step="any" value="' + (Number(w.maxLoadKgPerPallet) || '') + '" placeholder="Contoh: 1000" class="w-full px-3 py-2 rounded-xl border font-mono-code" />' +
        '<button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>' + C_TAG + 'form>';
      openCrudModal('MASTER GUDANG', id ? ('Edit ' + w.name) : 'Tambah Gudang', html);
    }
    function saveMasterWhEdit(e, id) {
      e.preventDefault();
      var maxLoadKgPerPallet = $('mwe-kg').value === '' ? 0 : Number($('mwe-kg').value);
      if (!isFinite(maxLoadKgPerPallet) || maxLoadKgPerPallet < 0) { showToast('Beban Tidak Valid', 'Beban maksimum per pallet harus berupa angka nol atau lebih.', 'error'); return; }
      var d = { code: $('mwe-c').value.trim().toUpperCase(), name: $('mwe-n').value.trim(), temperature: $('mwe-t').value.trim(), capacityPallets: Number($('mwe-p').value) || 0, maxLoadKgPerPallet: maxLoadKgPerPallet, pic: 'Kepala Gudang', description: '' };
      if (id) { var i = state.warehouseCategories.findIndex(function(x) { return x.id === id; }); if (i !== -1) state.warehouseCategories[i] = Object.assign({}, state.warehouseCategories[i], d); }
      else state.warehouseCategories.push(Object.assign({ id: 'WH-' + Math.floor(100 + Math.random() * 899) }, d));
      closeCrudModal();
      saveState(false, true);
      renderActiveModule();
    }

    function openMasterRecEditModal(id) {
      var p = id ? state.recipientCompanies.find(function(x) { return x.id === id; }) : { code: 'PT-' + Math.floor(100 + Math.random() * 899), name: '', address: '', city: '', picName: '', phone: '' };
      var html = '<form onsubmit="saveMasterRecEdit(event,\'' + (id || '') + '\')" class="space-y-3 text-xs">' +
        '<input id="mre-c" value="' + esc(p.code) + '" required placeholder="Kode PT" class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />' +
        '<input id="mre-n" value="' + esc(p.name) + '" required placeholder="Nama PT Tujuan" class="w-full px-3 py-2 rounded-xl border" />' +
        '<input id="mre-a" value="' + esc(p.address) + '" required placeholder="Alamat Lengkap" class="w-full px-3 py-2 rounded-xl border" />' +
        '<button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>' + C_TAG + 'form>';
      openCrudModal('MASTER PT TUJUAN', id ? ('Edit ' + p.name) : 'Tambah PT Tujuan', html);
    }
    function saveMasterRecEdit(e, id) {
      e.preventDefault();
      var d = { code: $('mre-c').value.trim().toUpperCase(), name: $('mre-n').value.trim(), address: $('mre-a').value.trim() };
      if (id) { var i = state.recipientCompanies.findIndex(function(x) { return x.id === id; }); if (i !== -1) state.recipientCompanies[i] = Object.assign({}, state.recipientCompanies[i], d); }
      else state.recipientCompanies.unshift(Object.assign({ id: 'REC-' + Math.floor(1000 + Math.random() * 8999), city: '', picName: '', phone: '', logoDataUrl: '' }, d));
      closeCrudModal();
      saveState(false, true);
      renderActiveModule();
    }

    function openSupplierModal(id) {
      var s = id ? state.suppliers.find(function(x) { return x.id === id; }) : { code: 'SUP-' + Math.floor(100 + Math.random() * 899), name: '', address: '', city: '', picName: '', phone: '', category: 'Raw Material' };
      var html = '<form onsubmit="saveSupplierModal(event,\'' + (id || '') + '\')" class="space-y-3 text-xs">' +
        '<input id="sp-c" value="' + esc(s.code) + '" required placeholder="Kode Supplier" class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />' +
        '<input id="sp-n" value="' + esc(s.name) + '" required placeholder="Nama PT Supplier" class="w-full px-3 py-2 rounded-xl border" />' +
        '<input id="sp-cat" value="' + esc(s.category) + '" required placeholder="Kategori Vendor (Raw Material / Packaging / Jasa)" class="w-full px-3 py-2 rounded-xl border" />' +
        '<input id="sp-a" value="' + esc(s.address) + '" required placeholder="Alamat Supplier" class="w-full px-3 py-2 rounded-xl border" />' +
        '<button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>' + C_TAG + 'form>';
      openCrudModal('MASTER SUPPLIER', id ? ('Edit ' + s.name) : 'Tambah Supplier', html);
    }
    function saveSupplierModal(e, id) {
      e.preventDefault();
      var d = { code: $('sp-c').value.trim().toUpperCase(), name: $('sp-n').value.trim(), category: $('sp-cat').value.trim(), address: $('sp-a').value.trim(), city: '', picName: '', phone: '' };
      if (id) { var i = state.suppliers.findIndex(function(x) { return x.id === id; }); if (i !== -1) state.suppliers[i] = Object.assign({}, state.suppliers[i], d); }
      else state.suppliers.unshift(Object.assign({ id: 'SUP-' + Math.floor(1000 + Math.random() * 8999) }, d));
      closeCrudModal();
      saveState(false, true);
      renderActiveModule();
    }
    function delSupplier(id) { archiveMasterRecord('suppliers', id); }

    function dlMasterTemplate(tab) {
      var templates = {
        racks: [{ kode_rak: 'JKT-DRY-A01-R01-L01-B01', zona: 'DRY', gudang: 'WH-ALL', max_volume_m3: 4.5, max_pallet: 2 }],
        warehouses: [{ kode_gudang: 'WH-01', nama_gudang: 'Gudang Utama', suhu: 'Ambient', kapasitas_pallet: 200, beban_maks_per_pallet_kg: 1000 }],
        employees: [{ nik: 'EMP-001', nama: 'Nama Karyawan', kategori: 'Staff Tetap Gudang', jabatan: 'Staff Gudang', gudang: 'WH-ALL' }],
        recipients: [{ kode_pt: 'PT-001', nama_pt: 'Nama PT Tujuan', alamat: 'Alamat Lengkap', kota: 'Jakarta', pic: '-', telepon: '-' }],
        suppliers: [{ kode_vendor: 'VEN-001', nama_vendor: 'Nama Vendor', kategori: 'Raw Material', alamat: 'Alamat Lengkap', kota: '-', pic: '-', telepon: '-' }],
        sku: [{ kode_sku: 'RM-001', nama_sku: 'Nama SKU', kategori: 'RAW_MATERIAL', uom: 'KG', gramasi_g: 1000, suhu_penyimpanan: 'Ambient (20-28 C)', berat_per_uom_kg: 1, harga_satuan: 0, shelf_life_hari: 180 }]
      };
      var fileNames = {
        sku: 'Template_Master_SKU.xlsx',
        racks: 'Template_Master_Rak.xlsx',
        warehouses: 'Template_Master_Gudang.xlsx',
        employees: 'Template_Master_Karyawan.xlsx',
        recipients: 'Template_Master_PT_Tujuan.xlsx',
        suppliers: 'Template_Master_Vendor.xlsx'
      };
      var fileName = fileNames[tab] || 'Template_Master_' + tab + '.xlsx';
      exportExcel(templates[tab] || templates.sku, tab === 'suppliers' ? 'MasterVendor' : 'TemplateMaster', fileName);
    }

    function uploadMasterTab(ev, tab) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function(e) {
        var wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
        var rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
        var count = 0;
        rows.forEach(function(row) {
          var get = function(names) { for (var i = 0; i < names.length; i++) { var k = Object.keys(row).find(function(x) { return x.trim().toLowerCase() === names[i]; }); if (k) return row[k]; } return ''; };
          if (tab === 'racks') {
            var code = String(get(['kode_rak', 'kode', 'rack_code'])).trim().toUpperCase();
            if (code) { var old = state.racks.findIndex(function(x) { return x.code === code; }); var d = { code: code, zone: String(get(['zona', 'zone']) || 'DRY').toUpperCase(), warehouseCategoryId: 'WH-ALL', maxVolM3: exactNum(get(['max_volume_m3', 'volume']), 4.5), maxPallets: exactNum(get(['max_pallet', 'pallet']), 2) }; if (old !== -1) state.racks[old] = d; else state.racks.push(d); count++; }
          } else if (tab === 'warehouses') {
            var whCode = String(get(['kode_gudang', 'kode'])).trim().toUpperCase();
            if (whCode) { var whNameVal = String(get(['nama_gudang', 'nama'])).trim(); var oldWh = state.warehouseCategories.findIndex(function(x) { return x.code === whCode; }); var wd = { code: whCode, name: whNameVal, temperature: String(get(['suhu', 'temperature']) || 'Ambient'), capacityPallets: exactNum(get(['kapasitas_pallet', 'kapasitas']), 200), maxLoadKgPerPallet: exactNum(get(['beban_maks_per_pallet_kg', 'max_load_kg_per_pallet', 'max_kg_per_pallet']), 0), pic: '-', description: '' }; if (oldWh !== -1) state.warehouseCategories[oldWh] = Object.assign({}, state.warehouseCategories[oldWh], wd); else state.warehouseCategories.push(Object.assign({ id: whCode }, wd)); count++; }
          } else if (tab === 'recipients') {
            var rc = String(get(['kode_pt', 'kode'])).trim().toUpperCase();
            if (rc) { var ri = state.recipientCompanies.findIndex(function(x) { return x.code === rc; }); var rd = { code: rc, name: String(get(['nama_pt', 'nama'])).trim(), address: String(get(['alamat', 'address'])).trim(), city: String(get(['kota', 'city']) || ''), picName: String(get(['pic']) || ''), phone: String(get(['telepon', 'phone']) || '') }; if (ri !== -1) state.recipientCompanies[ri] = Object.assign({}, state.recipientCompanies[ri], rd); else state.recipientCompanies.push(Object.assign({ id: 'REC-' + rc, logoDataUrl: '' }, rd)); count++; }
          } else if (tab === 'suppliers') {
            var sc = String(get(['kode_vendor', 'kode_supplier', 'kode'])).trim().toUpperCase();
            if (sc) { var si = state.suppliers.findIndex(function(x) { return x.code === sc; }); var sd = { code: sc, name: String(get(['nama_vendor', 'nama_supplier', 'nama'])).trim(), category: String(get(['kategori', 'category']) || 'Raw Material'), address: String(get(['alamat', 'address']) || ''), city: String(get(['kota']) || ''), picName: String(get(['pic']) || ''), phone: String(get(['telepon']) || '') }; if (si !== -1) state.suppliers[si] = Object.assign({}, state.suppliers[si], sd); else state.suppliers.push(Object.assign({ id: 'SUP-' + sc }, sd)); count++; }
          } else if (tab === 'employees') {
            var ec = String(get(['nik', 'kode', 'empcode'])).trim().toUpperCase();
            if (ec) { var ei = state.employees.findIndex(function(x) { return x.empCode === ec; }); var ed = { empCode: ec, name: String(get(['nama', 'name'])).trim(), categoryId: '', position: String(get(['jabatan', 'position']) || ''), warehouseCategoryId: 'WH-ALL' }; if (ei !== -1) state.employees[ei] = Object.assign({}, state.employees[ei], ed); else state.employees.push(Object.assign({ id: 'EMP-' + ec }, ed)); count++; }
          } else if (tab === 'sku') {
            var sk = String(get(['kode_sku', 'sku'])).trim().toUpperCase();
            if (sk) {
              var siS = state.skuMaster.findIndex(function(x) { return x.sku === sk; });
              var cat = String(get(['kategori', 'category']) || 'RAW_MATERIAL').toUpperCase();
              var skuUom = String(get(['uom']) || 'PCS').toUpperCase();
              var sd2 = {
                sku: sk, name: String(get(['nama_sku', 'nama', 'name'])).trim(),
                materialCategory: cat.indexOf('PACK') !== -1 ? 'PACKAGING_MATERIAL' : 'RAW_MATERIAL',
                uom: skuUom,
                gramasiGrams: exactNum(get(['gramasi_g', 'gramasi_gram', 'gramasi', 'berat_produk_gram']), 0),
                storageTemperature: String(get(['suhu_penyimpanan', 'suhu_simpan', 'storage_temperature', 'storage_temperature_c']) || '').trim(),
                unitWeightKg: exactNum(get(['berat_per_uom_kg', 'unit_weight_kg', 'berat_satuan_kg']), skuUom === 'KG' ? 1 : 0),
                unitPrice: exactNum(get(['harga_satuan', 'harga']), 0),
                shelfLifeDays: exactNum(get(['shelf_life_hari', 'masa_simpan']), 365),
                minStock: 0
              };
              if (siS !== -1) state.skuMaster[siS] = Object.assign({}, state.skuMaster[siS], sd2);
              else state.skuMaster.push(Object.assign({ id: 'SKU-' + sk }, sd2));
              count++;
            }
          }
        });
        saveState(false, true);
        showToast('Upload Selesai', count + ' baris master berhasil diproses.', 'success');
        renderActiveModule();
      };
      r.readAsArrayBuffer(f);
    }

    function dlSkuTpl() {
      exportExcel([
        { kode_sku: 'RM-001', nama_sku: 'Tepung Terigu', kategori: 'RAW_MATERIAL', uom: 'KG', gramasi_g: 1000, suhu_penyimpanan: 'Ambient (20-28 C)', berat_per_uom_kg: 1, harga_satuan: 12000, shelf_life_hari: 180 },
        { kode_sku: 'PM-001', nama_sku: 'Karton Box', kategori: 'PACKAGING_MATERIAL', uom: 'PCS', gramasi_g: 20, suhu_penyimpanan: 'Ambient (20-28 C)', berat_per_uom_kg: 0.02, harga_satuan: 0, shelf_life_hari: 730 }
      ], 'MasterSKU', 'Template_Master_SKU.xlsx');
    }

    function upSkuMaster(ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function(e) {
        var wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
        var rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
        pendingSkuMasterRows = rows.map(function(row) {
          var g = function(keys) { if (!Array.isArray(keys)) keys = [keys]; var fk = Object.keys(row).find(function(x) { return keys.indexOf(x.trim().toLowerCase()) !== -1; }); return fk ? row[fk] : ''; };
          var sku = String(g('kode_sku')).trim().toUpperCase();
          var name = String(g('nama_sku')).trim();
          var catStr = String(g('kategori')).toUpperCase();
          var materialCategory = (catStr.indexOf('PACK') !== -1 || sku.indexOf('PM') === 0) ? 'PACKAGING_MATERIAL' : 'RAW_MATERIAL';
          var uom = String(g('uom') || 'PCS').toUpperCase();
          return {
            sku: sku, name: name, materialCategory: materialCategory,
            uom: uom,
            gramasiGrams: exactNum(g(['gramasi_g', 'gramasi_gram', 'gramasi', 'berat_produk_gram']), 0),
            storageTemperature: String(g(['suhu_penyimpanan', 'suhu_simpan', 'storage_temperature', 'storage_temperature_c']) || '').trim(),
            unitWeightKg: exactNum(g(['berat_per_uom_kg', 'unit_weight_kg', 'berat_satuan_kg']), uom === 'KG' ? 1 : 0),
            unitPrice: exactNum(g('harga_satuan'), 0), shelfLifeDays: exactNum(g('shelf_life_hari'), 365)
          };
        }).filter(function(x) { return x.sku && x.name; });
        renderActiveModule();
      };
      r.readAsArrayBuffer(f);
    }

    function commitSkuMaster() {
      pendingSkuMasterRows.forEach(function(r) {
        var i = state.skuMaster.findIndex(function(x) { return x.sku === r.sku; });
        if (i !== -1) state.skuMaster[i] = Object.assign({}, state.skuMaster[i], r);
        else state.skuMaster.unshift(Object.assign({ id: 'SKU-' + Math.floor(1000 + Math.random() * 8999), minStock: 0 }, r));
      });
      addLog('Master Database', 'IMPORT_SKU', 'Impor ' + pendingSkuMasterRows.length + ' SKU');
      pendingSkuMasterRows = [];
      saveState(false, true);
      renderActiveModule();
    }

    function openSkuModal(id) {
      var s = id ? state.skuMaster.find(function(x) { return x.id === id; }) : { sku: '', name: '', materialCategory: 'RAW_MATERIAL', uom: 'KG', gramasiGrams: '', storageTemperature: '', unitWeightKg: 1, unitPrice: 0, shelfLifeDays: 180, minStock: 0 };
      var catOpts = state.materialCategories.filter(function(c) { return !c.archivedAt; }).map(function(c) { return '<option value="' + esc(c.code) + '"' + (s.materialCategory === c.code ? ' selected' : '') + '>' + esc(c.name) + C_TAG + 'option>'; }).join('');
      var html = '<form onsubmit="saveSkuModal(event,\'' + (id || '') + '\')" class="grid grid-cols-2 gap-3 text-xs">' +
        et('div', '', '<label class="font-semibold">Kode SKU' + C_TAG + 'label><input id="ms-sku" value="' + esc(s.sku) + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code uppercase" />') +
        et('div', '', '<label class="font-semibold">Kategori Material' + C_TAG + 'label><select id="ms-cat" class="w-full px-3 py-2 rounded-xl border">' + catOpts + C_TAG + 'select>') +
        et('div', 'col-span-2', '<label class="font-semibold">Nama SKU' + C_TAG + 'label><input id="ms-name" value="' + esc(s.name) + '" required class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', '', '<label class="font-semibold">UoM' + C_TAG + 'label><select id="ms-uom" required onchange="if(this.value===\'KG\' && !$(&quot;ms-weight&quot;).value) $(&quot;ms-weight&quot;).value=1" class="w-full px-3 py-2 rounded-xl border font-mono-code">' + uomOptionsHtml(s.uom) + C_TAG + 'select>') +
        et('div', '', '<label class="font-semibold">Gramasi (gram)</label><input id="ms-gramasi" type="number" min="0.001" step="any" value="' + (Number(s.gramasiGrams) || '') + '" required placeholder="Contoh: 500" class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
        et('div', '', '<label class="font-semibold">Suhu Penyimpanan</label><input id="ms-storage-temp" value="' + esc(s.storageTemperature || '') + '" required placeholder="Contoh: Ambient (20-28 C) / 2-8 C" class="w-full px-3 py-2 rounded-xl border" />') +
        et('div', '', '<label class="font-semibold">Berat per UoM (kg)</label><input id="ms-weight" type="number" min="0.001" step="any" value="' + (Number(s.unitWeightKg) || (String(s.uom).toUpperCase() === 'KG' ? 1 : '')) + '" required placeholder="Contoh PCS: 0.02" class="w-full px-3 py-2 rounded-xl border font-mono-code" /><div class="text-[10px] text-slate-400 mt-1">Isi berat bersih satu unit UoM.</div>') +
        et('div', '', '<label class="font-semibold">Harga Satuan' + C_TAG + 'label><input id="ms-price" type="text" inputmode="numeric" value="' + fmtIDR(s.unitPrice) + '" onfocus="unformatMoneyInput(this)" onblur="formatMoneyInput(this)" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
        et('div', '', '<label class="font-semibold">Masa Simpan (Hari)' + C_TAG + 'label><input id="ms-shelf" type="number" min="1" value="' + s.shelfLifeDays + '" required class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
        et('div', '', '<label class="font-semibold">Min Stok' + C_TAG + 'label><input id="ms-min" type="number" min="0" value="' + (s.minStock || 0) + '" class="w-full px-3 py-2 rounded-xl border font-mono-code" />') +
        et('div', 'col-span-2 flex justify-end gap-2 pt-2', '<button type="button" onclick="closeCrudModal()" class="px-4 py-2 rounded-xl border cursor-pointer">Batal' + C_TAG + 'button><button type="submit" class="px-5 py-2 rounded-xl bg-blue-700 text-white font-semibold cursor-pointer">Simpan' + C_TAG + 'button>') +
        C_TAG + 'form>';
      openCrudModal('MASTER DATABASE SKU', id ? ('Edit ' + s.sku) : 'Tambah Master SKU RM / PM', html);
    }

    function saveSkuModal(e, id) {
      e.preventDefault();
      var unitPrice = readMoneyInput('ms-price');
      if (!isFinite(unitPrice)) { showToast('Harga Tidak Valid', 'Masukkan harga Rupiah yang valid dan tidak negatif.', 'error'); return; }
      var uom = $('ms-uom').value.trim().toUpperCase();
      var weightValue = $('ms-weight').value === '' && uom === 'KG' ? 1 : Number($('ms-weight').value);
      if (!isFinite(weightValue) || weightValue <= 0) { showToast('Berat Tidak Valid', 'Berat per UoM harus berupa angka lebih besar dari nol.', 'error'); return; }
      var gramasiGrams = Number($('ms-gramasi').value);
      if (!isFinite(gramasiGrams) || gramasiGrams <= 0) { showToast('Gramasi Tidak Valid', 'Gramasi harus berupa angka gram lebih besar dari nol.', 'error'); return; }
      if (!$('ms-storage-temp').value.trim()) { showToast('Suhu Belum Diisi', 'Isi suhu penyimpanan untuk SKU ini.', 'error'); return; }
      var d = {
        sku: $('ms-sku').value.trim().toUpperCase(), materialCategory: $('ms-cat').value,
        name: $('ms-name').value.trim(), uom: uom,
        gramasiGrams: gramasiGrams, storageTemperature: $('ms-storage-temp').value.trim(),
        unitWeightKg: weightValue, unitPrice: unitPrice,
        shelfLifeDays: exactNum($('ms-shelf').value, 365), minStock: exactNum($('ms-min').value, 0)
      };
      if (id) { var i = state.skuMaster.findIndex(function(x) { return x.id === id; }); if (i !== -1) state.skuMaster[i] = Object.assign({}, state.skuMaster[i], d); }
      else { if (state.skuMaster.some(function(x) { return x.sku === d.sku; })) { showToast('Duplikat', 'Kode SKU sudah terdaftar.', 'error'); return; } state.skuMaster.unshift(Object.assign({ id: 'SKU-' + Math.floor(1000 + Math.random() * 8999) }, d)); }
      addLog('Master Database', id ? 'UPDATE_SKU' : 'CREATE_SKU', d.sku + ' - ' + d.name);
      closeCrudModal();
      saveState(false, true);
      renderActiveModule();
    }

    function delSku(id) { archiveMasterRecord('sku', id); }

    function openForgotPassword() {
      $('forgot-password-panel').classList.remove('hidden');
      $('fp-email').focus();
    }
    function closeForgotPassword() {
      $('forgot-password-panel').classList.add('hidden');
      $('fp-verify-box').classList.add('hidden');
      $('fp-reset-status').classList.add('hidden');
      $('fp-request-form').reset();
      $('fp-verify-box').reset();
      $('fp-send-button').disabled = false;
      $('fp-send-button').textContent = 'Kirim Kode Verifikasi';
      $('fp-confirm-button').disabled = false;
      $('fp-confirm-button').textContent = 'Verifikasi & Ganti Password';
      passwordResetEmail = '';
    }
    var passwordResetEmail = '';
    function setPasswordResetStatus(message, type) {
      var box = $('fp-reset-status');
      box.textContent = message;
      box.className = 'p-3 rounded-xl text-xs ' + (type === 'error'
        ? 'bg-rose-50 border border-rose-200 text-rose-800'
        : 'bg-emerald-50 border border-emerald-200 text-emerald-800');
    }
    function requestPasswordReset(e) {
      e.preventDefault();
      var email = ($('fp-email').value || '').trim().toLowerCase();
      var button = $('fp-send-button');
      button.disabled = true;
      button.textContent = 'Mengirim Kode...';
      passwordResetEmail = '';
      $('fp-verify-box').reset();
      $('fp-verify-box').classList.add('hidden');
      $('fp-reset-status').classList.add('hidden');
      callBackendApi('requestPasswordReset', { email: email })
        .then(function(res) {
          if (!res || res.ok !== true) throw new Error((res && res.error) || 'Layanan email belum mengonfirmasi pengiriman.');
          passwordResetEmail = email;
          $('fp-verify-box').classList.remove('hidden');
          setPasswordResetStatus('Jika email tersebut terdaftar, kode verifikasi akan dikirim. Periksa Inbox dan folder Spam.', 'success');
          $('fp-code').focus();
          button.disabled = false;
          button.textContent = 'Kirim Ulang Kode';
        })
        .catch(function(err) {
          setPasswordResetStatus('Email belum dapat dihubungkan. Periksa konfigurasi Web App/API email, lalu coba lagi. ' + err.message, 'error');
          showToast('Kode Tidak Terkirim', 'Layanan email belum terhubung atau sedang gagal.', 'error');
          button.disabled = false;
          button.textContent = 'Coba Kirim Lagi';
        });
    }
    function confirmPasswordReset(e) {
      e.preventDefault();
      var code = ($('fp-code').value || '').trim();
      var pass = $('fp-new-password').value || '';
      if (pass.length < 6) { showToast('Password Lemah', 'Minimal 6 karakter.', 'error'); return; }
      if (pass !== $('fp-confirm-password').value) {
        showToast('Password Tidak Cocok', 'Ulangi password baru dengan benar.', 'error');
        return;
      }
      if (!passwordResetEmail) {
        showToast('Kode Belum Diminta', 'Kirim kode verifikasi ke email terlebih dahulu.', 'error');
        return;
      }
      var button = $('fp-confirm-button');
      button.disabled = true;
      button.textContent = 'Memverifikasi...';
      callBackendApi('verifyPasswordReset', { email: passwordResetEmail, code: code, newPassword: pass })
        .then(function(res) {
          if (!res || res.ok !== true) throw new Error((res && res.error) || 'Kode verifikasi tidak valid atau telah kedaluwarsa.');
          var u = state.users.find(function(x) { return (x.email || '').trim().toLowerCase() === passwordResetEmail; });
          if (!u) throw new Error('Akun lokal untuk email ini tidak ditemukan. Sinkronkan data akun lalu coba lagi.');
          u.password = pass;
          saveState(false, true);
          closeForgotPassword();
          showToast('Password Berhasil Diubah', 'Silakan masuk menggunakan password baru.', 'success');
        })
        .catch(function(err) {
          setPasswordResetStatus(err.message, 'error');
          showToast('Reset Password Gagal', err.message, 'error');
          button.disabled = false;
          button.textContent = 'Verifikasi & Ganti Password';
        });
    }

    function enhanceSearchableSelects(root) {
      var scope = root || document;
      scope.querySelectorAll('select:not([data-searchable])').forEach(function(sel) {
        var parent = sel.parentNode;
        if (!parent || !scope.contains(sel)) return;
        var wrap = document.createElement('div');
        wrap.className = 'searchable-select-wrap';
        var input = document.createElement('input');
        input.type = 'search';
        input.className = 'searchable-select-input px-3 py-2 rounded-xl border bg-white';
        var firstOption = sel.options[0];
        var placeholderText = firstOption && firstOption.disabled && firstOption.text
          ? firstOption.text.replace(/^Pilih\s+/i, '').replace(/\.\.\.$/, '').toLowerCase()
          : '';
        input.placeholder = sel.getAttribute('data-placeholder') ||
          (placeholderText ? 'Cari & pilih ' + placeholderText + '...' : 'Cari dan pilih...');
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('role', 'combobox');
        input.setAttribute('aria-autocomplete', 'list');
        input.setAttribute('aria-expanded', 'false');
        var hasExplicitSelection = Array.prototype.some.call(sel.options, function(option) {
          return option.defaultSelected;
        });
        if (!hasExplicitSelection) sel.selectedIndex = -1;
        var wasRequired = sel.required;
        input.required = wasRequired;
        sel.required = false;
        var optionsBox = document.createElement('div');
        optionsBox.className = 'searchable-select-options';
        sel.setAttribute('data-searchable', '1');
        parent.insertBefore(wrap, sel);
        wrap.appendChild(input);
        wrap.appendChild(sel);
        wrap.appendChild(optionsBox);

        var activeIndex = -1;
        var selectedOption = sel.options[sel.selectedIndex];
        if (selectedOption && selectedOption.value) input.value = selectedOption.text;

        function closeOptions() {
          optionsBox.classList.remove('open');
          input.setAttribute('aria-expanded', 'false');
          activeIndex = -1;
        }
        function chooseOption(option) {
          if (!option || option.disabled || !option.value) return;
          sel.value = option.value;
          input.value = option.text;
          input.setCustomValidity('');
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          closeOptions();
        }
        function renderOptions(query) {
          var q = (query || '').trim().toLowerCase();
          var options = Array.prototype.filter.call(sel.options, function(option) {
            return option.value && (!q || option.text.toLowerCase().indexOf(q) !== -1);
          });
          optionsBox.innerHTML = '';
          if (!options.length) {
            optionsBox.innerHTML = '<div class="searchable-select-empty">Tidak ada hasil</div>';
          } else {
            options.forEach(function(option) {
              var item = document.createElement('button');
              item.type = 'button';
              item.className = 'searchable-select-option';
              item.textContent = option.text;
              item.setAttribute('role', 'option');
              item.addEventListener('pointerdown', function(e) {
                e.preventDefault();
                chooseOption(option);
              });
              item.addEventListener('click', function() { chooseOption(option); });
              optionsBox.appendChild(item);
            });
          }
          activeIndex = -1;
          optionsBox.classList.add('open');
          input.setAttribute('aria-expanded', 'true');
        }
        input.addEventListener('focus', function() { renderOptions(input.value); });
        input.addEventListener('input', function() {
          var option = sel.options[sel.selectedIndex];
          if (!option || option.text !== input.value) {
            sel.value = '';
            input.setCustomValidity(wasRequired ? 'Pilih salah satu saran yang tampil.' : '');
          }
          renderOptions(input.value);
        });
        wrap.addEventListener('focusout', function(e) {
          if (!wrap.contains(e.relatedTarget)) closeOptions();
        });
        input.addEventListener('keydown', function(e) {
          var items = Array.prototype.slice.call(optionsBox.querySelectorAll('.searchable-select-option'));
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!optionsBox.classList.contains('open')) renderOptions(input.value);
            items = Array.prototype.slice.call(optionsBox.querySelectorAll('.searchable-select-option'));
            if (!items.length) return;
            activeIndex = e.key === 'ArrowDown'
              ? (activeIndex + 1) % items.length
              : (activeIndex <= 0 ? items.length - 1 : activeIndex - 1);
            items.forEach(function(item, index) { item.classList.toggle('active', index === activeIndex); });
            items[activeIndex].scrollIntoView({ block: 'nearest' });
          } else if (e.key === 'Enter' && activeIndex >= 0) {
            e.preventDefault();
            items[activeIndex].click();
          } else if (e.key === 'Escape') {
            closeOptions();
          }
        });
        sel.addEventListener('change', function() {
          var option = sel.options[sel.selectedIndex];
          if (option && option.value) {
            input.value = option.text;
            input.setCustomValidity('');
          }
        });
      });
    }

    window.addEventListener('beforeinstallprompt', function(e) {
      e.preventDefault();
      var btn = $('pwa-install-btn');
      if (btn) btn.classList.remove('hidden');
    });
    function installPwa() {
      var isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
      var steps = isAppleMobile
        ? '<ol class="list-decimal pl-5 space-y-2"><li>Buka halaman ini di Safari.</li><li>Tekan tombol Bagikan.</li><li>Pilih <strong>Tambahkan ke Layar Utama</strong>, lalu konfirmasi dari menu perangkat.</li></ol>'
        : '<ol class="list-decimal pl-5 space-y-2"><li>Buka menu browser (ikon titik tiga) atau ikon instal di bilah alamat.</li><li>Pilih <strong>Instal Aplikasi</strong> atau <strong>Tambahkan ke Layar Utama</strong>.</li><li>Ikuti instruksi browser untuk menyelesaikan instalasi.</li></ol>';
      openCrudModal('PANDUAN INSTALASI', 'Instal Aplikasi WMS', et('div', 'space-y-4 text-sm text-slate-700',
        et('p', '', 'Aplikasi dapat dipasang melalui menu browser tanpa membuka dialog instalasi dari sistem.') +
        et('div', 'p-4 rounded-xl bg-blue-50 border border-blue-200', steps)
      ));
    }

    window.addEventListener('DOMContentLoaded', function() {
      var routeMatch = location.hash.match(/^#menu=([a-z-]+)$/);
      if (routeMatch && MENUS.some(function(m) { return m.id === routeMatch[1]; }) &&
          canAccessMenu(getUser(), routeMatch[1])) {
        state.activeMenu = routeMatch[1];
      } else if (routeMatch) {
        history.replaceState({ menu: 'dashboard' }, '', '#menu=dashboard');
        state.activeMenu = 'dashboard';
      }
      applyUiPreferences();
      renderApp();
      setupTeamChatSync();
      updateDigitalClock();
      updateChatBadge();
      setInterval(updateDigitalClock, 1000);
      setInterval(updateChatBadge, 5000);
      setInterval(pullTeamMessages, 5000);
      setInterval(function() {
        if (palletLabelSaving) return;
        if (state.isAuthenticated && state.activeMenu === 'pallet-label') {
          if (palletLabelTab === 'history') loadPalletLabelBatches(false, true);
          return;
        }
        pullFromSpreadsheetBackground(true);
      }, 10000);
      enhanceSearchableSelects();
      if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function() {});
      var observer = new MutationObserver(function() { enhanceSearchableSelects(); });
      observer.observe(document.body, { childList: true, subtree: true });
      setTimeout(function() {
        pullFromSpreadsheetBackground(true);
        pullTeamMessages();
      }, 350);
    });

    function handleMenuRoute() {
      var routeMatch = location.hash.match(/^#menu=([a-z-]+)$/);
      if (!routeMatch) return;
      var menuId = routeMatch[1];
      if (!MENUS.some(function(m) { return m.id === menuId; })) return;
      if (!canAccessMenu(getUser(), menuId)) return;
      if (menuId !== state.activeMenu && !confirmLeaveWarehouseLayout()) {
        history.replaceState({ menu: state.activeMenu }, '', '#menu=' + state.activeMenu);
        return;
      }
      state.activeMenu = menuId;
      toggleSidebar(false);
      renderApp();
    }

    window.addEventListener('hashchange', handleMenuRoute);
    window.addEventListener('popstate', handleMenuRoute);
