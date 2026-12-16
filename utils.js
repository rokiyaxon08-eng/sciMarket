(function (window) {
  'use strict';

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatSum(amount) {
    const n = Number(amount) || 0;
    if (n === 0) return 'Bepul';
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
  }

  function formatNumber(n) {
    return (Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${formatDate(iso)} ${hh}:${min}`;
  }

  function formatBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[oʻo'‘’`]+/g, 'o')
      .replace(/[gʻg'‘’`]+/g, 'g')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 72) || 'material';
  }

  // Uzbek Cyrillic -> Latin transliteration for SRCH-06
  const CYR_TO_LAT = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo',
    'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
    'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
    'ф': 'f', 'х': 'x', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh',
    'ъ': "'", 'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
    'ў': "o'", 'қ': 'q', 'ғ': "g'", 'ҳ': 'h'
  };

  function toLatinNormalized(str, stripApostrophes = true) {
    let out = String(str || '').toLowerCase();
    let converted = '';
    for (let i = 0; i < out.length; i++) {
      const ch = out[i];
      converted += CYR_TO_LAT[ch] !== undefined ? CYR_TO_LAT[ch] : ch;
    }
    converted = converted.replace(/[ʻ’‘`]/g, "'");
    if (stripApostrophes) {
      converted = converted.replace(/'/g, '');
    }
    return converted.replace(/\s+/g, ' ').trim();
  }

  function matchesSearch(haystack, query) {
    if (!query || !query.trim()) return true;
    const normHay = toLatinNormalized(haystack, true);
    const normQ = toLatinNormalized(query, true);
    const tokens = normQ.split(' ').filter(Boolean);
    return tokens.every((t) => normHay.includes(t));
  }

  function highlightText(text, query) {
    const safe = escapeHtml(text || '');
    if (!query || !query.trim()) return safe;
    const normQ = toLatinNormalized(query, false);
    const tokens = normQ.split(' ').filter((t) => t.length >= 2);
    if (!tokens.length) return safe;
    let result = safe;
    tokens.forEach((tok) => {
      const escapedTok = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escapedTok})`, 'gi');
      result = result.replace(regex, '<mark class="hl">$1</mark>');
    });
    return result;
  }

  function renderStars(rating) {
    const val = Math.round((Number(rating) || 0) * 2) / 2;
    const full = Math.floor(val);
    const empty = 5 - full;
    return `<span class="stars" aria-label="Reyting ${val} dan 5">${'★'.repeat(full)}${'☆'.repeat(empty)}</span>`;
  }

  function statusBadge(status) {
    const map = {
      draft: ['Qoralama', 'badge-slate'],
      pending: ['Moderatsiyada', 'badge-amber'],
      approved: ['Tasdiqlangan', 'badge-emerald'],
      rejected: ['Rad etilgan', 'badge-rose'],
      archived: ['Arxivlangan', 'badge-slate'],
      paid: ["To'langan", 'badge-emerald'],
      failed: ['Muvaffaqiyatsiz', 'badge-rose'],
      refunded: ['Qaytarilgan', 'badge-amber'],
      requested: ["So'ralgan", 'badge-amber'],
      open: ['Ochiq', 'badge-rose'],
      resolved: ['Hal qilingan', 'badge-emerald'],
      active: ['Faol', 'badge-emerald'],
      blocked: ['Bloklangan', 'badge-rose']
    };
    const [label, cls] = map[status] || [status, 'badge-slate'];
    return `<span class="badge ${cls}">${escapeHtml(label)}</span>`;
  }

  function downloadMaterialFile(material, buyer) {
    const watermark = buyer
      ? `LITSENZIYA / WATERMARK: Ushbu nusxa ${buyer.first_name} ${buyer.last_name} (${buyer.email}) uchun shaxsiy foydalanishga berildi.`
      : 'SciMarket ilmiy platformasi namunasi';

    const content = [
      '====================================================================',
      'SCIMARKET — ILMIY MAQOLA VA TEZISLAR PLATFORMASI',
      '====================================================================',
      `Sarlavha: ${material.title}`,
      `Tur: ${material.type} | Til: ${material.language} | Yil: ${material.year}`,
      `Sahifalar soni: ${material.pages_count}`,
      `Kalit so'zlar: ${(material.keywords || []).join(', ')}`,
      '--------------------------------------------------------------------',
      watermark,
      `Yuklab olingan vaqt: ${new Date().toLocaleString('uz-UZ')}`,
      'AKADEMIK HALOLLIK ESLATMASI: Materialni o\'z nomingizdan topshirish akademik qoidalarni buzishi mumkin.',
      '====================================================================',
      '',
      'ANNOTATSIYA:',
      material.abstract,
      '',
      'ASOSIY MATN (NAMUNA / TO\'LIQ HUJJAT SIMULYATSIYASI):',
      material.preview_text,
      '',
      '--- HUJJAT YAKUNI (SciMarket Signed Download) ---'
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${material.slug || 'material'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsv(filename, rows) {
    if (!rows || !rows.length) return;
    const headers = Object.keys(rows[0]);
    const lines = [
      headers.join(','),
      ...rows.map((r) =>
        headers
          .map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderBarChartSvg(items, height = 180) {
    if (!items || !items.length) return '<p class="form-hint">Ma\'lumot yo\'q</p>';
    const maxVal = Math.max(...items.map((i) => i.value), 1);
    const width = 560;
    const padX = 28;
    const padTop = 20;
    const padBottom = 34;
    const chartH = height - padTop - padBottom;
    const barW = Math.min(44, Math.floor((width - padX * 2) / items.length) - 10);
    const step = (width - padX * 2) / items.length;

    const bars = items
      .map((item, idx) => {
        const h = Math.max(4, Math.round((item.value / maxVal) * chartH));
        const x = padX + idx * step + (step - barW) / 2;
        const y = padTop + chartH - h;
        return `
          <g>
            <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="5" fill="#1d4ed8" opacity="0.88"></rect>
            <text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-size="10.5" fill="#334155" font-weight="600">${escapeHtml(item.display || item.value)}</text>
            <text x="${x + barW / 2}" y="${height - 10}" text-anchor="middle" font-size="11" fill="#64748b">${escapeHtml(item.label)}</text>
          </g>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;display:block" role="img" aria-label="Statistika grafigi">
        <line x1="${padX}" y1="${padTop + chartH}" x2="${width - padX}" y2="${padTop + chartH}" stroke="#cbd5e1" stroke-width="1" />
        ${bars}
      </svg>
    `;
  }

  window.SciUtils = {
    escapeHtml,
    formatSum,
    formatNumber,
    formatDate,
    formatDateTime,
    formatBytes,
    slugify,
    toLatinNormalized,
    matchesSearch,
    highlightText,
    renderStars,
    statusBadge,
    downloadMaterialFile,
    exportCsv,
    renderBarChartSvg
  };
})(window);
