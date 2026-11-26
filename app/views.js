// Dapur & Dompet — views. One job: turn state into HTML for each hash route.

import { CATEGORIES, DAYS_IN_MONTH, MONTH_LABEL, TODAY } from './data.js';
import {
  biggestExpense, budgetTotal, categoryById, dailyAllowanceLeft, daysLeft,
  expenseTotal, formatDate, formatRupiah, formatShort, incomeTotal,
  spentByCategory, state, weeklySpend,
} from './state.js';
import { barChart, donutChart } from './charts.js';

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function navActive(route) {
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
}

function statCard(label, value, sub, cls) {
  return '<section class="card stat"><div class="label">' + label + '</div>' +
    '<div class="big num ' + (cls || '') + '">' + value + '</div>' +
    '<div class="sub">' + sub + '</div></section>';
}

function recentTable(rows) {
  if (!rows.length) return '<p class="empty">Belum ada transaksi.</p>';
  const body = rows.map((t) => {
    const cat = t.type === 'income' ? { name: 'Pemasukan', color: '#2e7d4f' } : categoryById(t.category);
    return '<tr><td class="num">' + formatDate(t.date) + '</td>' +
      '<td>' + esc(t.desc) + '</td>' +
      '<td><span class="cat"><span class="dot" style="background:' + cat.color + '"></span>' + esc(cat.name) + '</span></td>' +
      '<td class="amt num ' + (t.type === 'income' ? 'pos' : 'neg') + '">' +
      (t.type === 'income' ? '+' : '−') + ' ' + formatRupiah(t.amount) + '</td></tr>';
  }).join('');
  return '<div class="table-scroll"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="amt">Jumlah</th></tr></thead><tbody>' +
    body + '</tbody></table></div>';
}

export function viewDashboard() {
  navActive('dashboard');
  const income = incomeTotal();
  const spent = expenseTotal();
  const left = income - spent;
  const byCat = spentByCategory();
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: byCat[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const top5 = slices.slice(0, 5);
  const legend = top5.map((s) => '<li><span class="dot" style="background:' + s.color + '"></span>' +
    esc(s.label) + '<span class="amt num">' + formatShort(s.value) + '</span></li>').join('');
  const weeks = weeklySpend();
  const recent = state.transactions.slice(0, 7);
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.due - b.due);
  const billsHtml = unpaid.length
    ? unpaid.map((b) => '<li><b>' + esc(b.name) + '</b> — ' + formatRupiah(b.amount) +
        ' <span class="muted">· jatuh tempo ' + b.due + ' Nov</span></li>').join('')
    : '<li>Semua tagihan bulan ini sudah lunas. 🎉</li>';

  return '' +
    '<p class="kicker">Ringkasan bulan ini</p>' +
    '<h1>Uang keluarga bulan November</h1>' +
    '<p class="lede">Pemasukan ' + formatRupiah(income) + ', belanja ' + formatRupiah(spent) + ' sampai 26 November. Masih ada ' +
    formatRupiah(left) + ' di tangan dan ' + daysLeft() + ' hari lagi sebelum bulan berganti.</p>' +
    '<div class="grid grid-4">' +
    statCard('Pemasukan', formatShort(income), 'Gaji + freelance desain') +
    statCard('Pengeluaran', formatShort(spent), '30 transaksi · 26 hari', 'neg') +
    statCard('Sisa uang', formatShort(left), 'Tabungan bulan ini: ' + Math.round((left / income) * 100) + '% dari pemasukan', 'pos') +
    statCard('Sisa belanja / hari', formatShort(dailyAllowanceLeft()), 'Dari anggaran · ' + daysLeft() + ' hari tersisa') +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<section class="card"><h2>Ke mana uang pergi?</h2>' +
    '<div class="chart-wrap">' + donutChart(slices) +
    '<ul class="donut-legend">' + legend + '</ul></div>' +
    '<p class="muted small">Belanja dapur paling besar: ' + formatRupiah(byCat.dapur || 0) +
    ' — sudah lewat anggarannya. Lihat <a href="#/anggaran">Anggaran</a> untuk rinciannya.</p></section>' +
    '<section class="card"><h2>Belanja per minggu</h2>' +
    barChart(weeks, ['1–7 Nov', '8–14 Nov', '15–21 Nov', '22–26 Nov']) +
    '<p class="muted small">Minggu pertama paling boros (' + formatShort(weeks[0]) +
    ') karena belanja awal bulan dan SPP. Minggu ini ' + formatShort(weeks[3]) + ' sejauh ini.</p></section>' +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<section class="card"><h2>Transaksi terakhir</h2>' + recentTable(recent) +
    '<p style="margin:12px 0 0"><a href="#/transaksi">Lihat semua transaksi →</a></p></section>' +
    '<section class="card"><h2>Tagihan yang belum dibayar</h2><ul>' + billsHtml + '</ul>' +
    '<p style="margin:12px 0 0"><a href="#/tagihan">Kelola tagihan →</a></p>' +
    '<h3 style="margin-top:18px">Target tabungan</h3><p class="muted">Dana darurat sudah ' +
    Math.round((state.goals[0].saved / state.goals[0].target) * 100) + '% — ' +
    formatShort(state.goals[0].target - state.goals[0].saved) + ' lagi menuju Rp 10 juta. ' +
    '<a href="#/tujuan">Lihat semua tujuan →</a></p></section>' +
    '</div>';
}

function transactionRow(t) {
  const cat = t.type === 'income' ? { name: 'Pemasukan', color: '#2e7d4f' } : categoryById(t.category);
  return '<tr><td class="num">' + formatDate(t.date) + '</td>' +
    '<td>' + esc(t.desc) + '</td>' +
    '<td><span class="cat"><span class="dot" style="background:' + cat.color + '"></span>' + esc(cat.name) + '</span></td>' +
    '<td><span class="pill ' + (t.type === 'income' ? 'pill-green' : 'pill-grey') + '">' +
    (t.type === 'income' ? 'Masuk' : 'Keluar') + '</span></td>' +
    '<td class="amt num ' + (t.type === 'income' ? 'pos' : 'neg') + '">' +
    (t.type === 'income' ? '+' : '−') + ' ' + formatRupiah(t.amount) + '</td>' +
    '<td><button class="small-btn secondary" data-edit="' + t.id + '">Ubah</button> ' +
    '<button class="small-btn danger" data-del="' + t.id + '">Hapus</button></td></tr>';
}

export function viewTransactions(filter) {
  navActive('transaksi');
  const q = (filter.q || '').toLowerCase();
  const rows = state.transactions.filter((t) => {
    if (filter.cat && filter.cat !== 'semua' && t.category !== filter.cat && !(filter.cat === 'gaji' && t.type === 'income')) return false;
    if (filter.type && filter.type !== 'semua' && t.type !== filter.type) return false;
    if (q && !(t.desc.toLowerCase().includes(q) || categoryById(t.category).name.toLowerCase().includes(q))) return false;
    return true;
  });
  const options = ['<option value="semua">Semua kategori</option>']
    .concat(CATEGORIES.map((c) => '<option value="' + c.id + '"' + (filter.cat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'))
    .join('');
  const body = rows.length ? rows.map(transactionRow).join('') : '';
  return '' +
    '<p class="kicker">Catat setiap rupiah</p>' +
    '<h1>Transaksi</h1>' +
    '<p class="lede">' + state.transactions.length + ' transaksi di ' + MONTH_LABEL +
    ' — pemasukan ' + formatRupiah(incomeTotal()) + ', pengeluaran ' + formatRupiah(expenseTotal()) +
    '. Tambah, ubah, atau hapus; semua tersimpan otomatis di peramban ini.</p>' +
    '<section class="card" style="margin-bottom:16px"><h2 id="formTitle">Tambah transaksi</h2>' +
    '<form class="inline-form" id="txForm">' +
    '<div class="field"><label for="fDate">Tanggal</label><input id="fDate" type="date" value="2026-11-26" min="2026-11-01" max="2026-11-30" required></div>' +
    '<div class="field wide"><label for="fDesc">Keterangan</label><input id="fDesc" type="text" placeholder="cth: Belanja sayur di pasar" maxlength="80" required></div>' +
    '<div class="field"><label for="fCat">Kategori</label><select id="fCat">' +
    CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') +
    '<option value="gaji">Pemasukan</option></select></div>' +
    '<div class="field"><label for="fType">Jenis</label><select id="fType"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></div>' +
    '<div class="field"><label for="fAmount">Jumlah (Rp)</label><input id="fAmount" type="number" min="1000" step="500" placeholder="50000" required></div>' +
    '<div class="field"><button type="submit" id="txSubmit">Tambah</button></div>' +
    '</form><p class="muted small" id="formHint">Pilih “Pemasukan” pada jenis untuk mencatat gaji atau penghasilan lain.</p></section>' +
    '<section class="card"><h2>Daftar transaksi</h2>' +
    '<div class="toolbar">' +
    '<div class="field"><label for="q">Cari</label><input id="q" type="search" placeholder="cth: pasar, bensin…" value="' + esc(filter.q || '') + '"></div>' +
    '<div class="field"><label for="fCatFilter">Kategori</label><select id="fCatFilter">' + options + '</select></div>' +
    '<div class="field"><label for="fTypeFilter">Jenis</label><select id="fTypeFilter">' +
    '<option value="semua"' + (filter.type === 'semua' || !filter.type ? ' selected' : '') + '>Semua</option>' +
    '<option value="expense"' + (filter.type === 'expense' ? ' selected' : '') + '>Pengeluaran</option>' +
    '<option value="income"' + (filter.type === 'income' ? ' selected' : '') + '>Pemasukan</option></select></div>' +
    '<button class="secondary" id="resetData">Muat ulang contoh</button>' +
    '</div>' +
    (rows.length
      ? '<div class="table-scroll"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jenis</th><th class="amt">Jumlah</th><th>Aksi</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
        '<p class="muted small">Menampilkan ' + rows.length + ' dari ' + state.transactions.length + ' transaksi.</p>'
      : '<p class="empty">Tidak ada transaksi yang cocok. Ubah pencarian atau filter.</p>') +
    '</section>';
}

export function viewBudget() {
  navActive('anggaran');
  const byCat = spentByCategory();
  const total = budgetTotal();
  const spent = expenseTotal();
  const rows = CATEGORIES.map((c) => {
    const used = byCat[c.id] || 0;
    const pct = c.budget > 0 ? Math.round((used / c.budget) * 100) : 0;
    const over = used > c.budget;
    const cls = over ? 'over' : pct >= 80 ? 'warn' : '';
    const status = over
      ? '<span class="pill pill-red">Lewat ' + formatShort(used - c.budget) + '</span>'
      : '<span class="pill pill-green">Sisa ' + formatShort(c.budget - used) + '</span>';
    return '<div class="budget-row"><div class="budget-head"><b><span class="dot" style="background:' + c.color + ';display:inline-block;margin-right:8px"></span>' +
      esc(c.name) + '</b><span>' + status + '</span></div>' +
      '<div class="progress ' + cls + '" role="img" aria-label="' + esc(c.name) + ' ' + pct + '% dari anggaran">' +
      '<span style="width:' + Math.min(pct, 100) + '%"></span></div>' +
      '<div class="budget-meta"><span class="num">' + formatRupiah(used) + ' dari ' + formatRupiah(c.budget) + '</span>' +
      '<span class="num"><b>' + pct + '%</b></span></div></div>';
  }).join('');
  const pctTotal = Math.round((spent / total) * 100);
  return '' +
    '<p class="kicker">Rencana vs kenyataan</p>' +
    '<h1>Anggaran ' + MONTH_LABEL + '</h1>' +
    '<p class="lede">Total rencana belanja ' + formatRupiah(total) + '. Sampai 26 November sudah terpakai ' +
    formatRupiah(spent) + ' (' + pctTotal + '%) — tersisa ' + formatRupiah(total - spent) +
    ' untuk 4 hari terakhir bulan ini.</p>' +
    (spentByCategory().dapur > 2500000
      ? '<p class="notice"><b>Perhatian:</b> Belanja Dapur sudah lewat anggaran Rp 440.000. Coba masak dari stok yang ada sampai akhir bulan — lihat tips di <a href="#/wawasan">Wawasan</a>.</p>'
      : '') +
    '<section class="card"><h2>Per kategori</h2>' + rows + '</section>' +
    '<section class="card" style="margin-top:16px"><h2>Cara membaca anggaran ini</h2>' +
    '<p>Anggaran disusun di awal bulan dari kebiasaan keluarga: dapur paling besar karena masak di rumah hampir setiap hari. ' +
    'Batang hijau berarti masih dalam rencana, kuning berarti sudah di atas 80%, merah berarti sudah lewat. ' +
    'Anggaran bukan hukuman — kalau satu kategori lewat, geser dari kategori lain yang masih longgar, misalnya Transport yang baru terpakai 45%.</p></section>';
}

export function viewGoals() {
  navActive('tujuan');
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const rows = state.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const done = g.saved >= g.target;
    return '<div class="goal-row"><div class="goal-top"><b>' + esc(g.name) + '</b>' +
      '<span class="num"><b>' + formatRupiah(g.saved) + '</b> <span class="muted">dari ' + formatRupiah(g.target) + '</span></span></div>' +
      '<div class="progress" role="img" aria-label="' + esc(g.name) + ' ' + pct + '% tercapai"><span style="width:' + pct + '%"></span></div>' +
      '<div class="budget-meta"><span>' + esc(g.note) + '</span><span class="num"><b>' + pct + '%</b>' +
      (done ? ' · <span class="pill pill-green">Tercapai!</span>' : ' · kurang ' + formatShort(g.target - g.saved)) + '</span></div>' +
      '<div class="goal-actions"><label class="small" for="add-' + g.id + '">Tambah tabungan (Rp)</label>' +
      '<input id="add-' + g.id + '" type="number" min="1000" step="5000" placeholder="100000">' +
      '<button class="small-btn" data-goal="' + g.id + '">Simpan ke tujuan ini</button></div></div>';
  }).join('');
  return '' +
    '<p class="kicker">Menabung dengan target</p>' +
    '<h1>Tujuan Tabungan</h1>' +
    '<p class="lede">Total terkumpul ' + formatRupiah(totalSaved) + ' dari target ' + formatRupiah(totalTarget) +
    ' (' + Math.round((totalSaved / totalTarget) * 100) + '%). Sisihkan dari sisa uang bulan ini — ' +
    formatRupiah(incomeTotal() - expenseTotal()) + ' masih tersedia.</p>' +
    '<section class="card">' + rows + '</section>' +
    '<section class="card" style="margin-top:16px"><h2>Kenapa dana darurat didahulukan?</h2>' +
    '<p>Target Rp 10 juta sama dengan kira-kira 6 minggu biaya hidup keluarga. Kalau motor mogok atau ada yang sakit, ' +
    'dana ini yang dipakai — bukan utang dan bukan mengganggu anggaran dapur. Setelah dana darurat penuh, giliran liburan keluarga.</p></section>';
}

export function viewBills() {
  navActive('tagihan');
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const unpaidSum = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidSum = paid.reduce((s, b) => s + b.amount, 0);
  const next = unpaid.slice().sort((a, b) => a.due - b.due)[0];
  const row = (b) => {
    const late = !b.paid && b.due < TODAY;
    return '<div class="bill-row"><div class="bill-main"><b>' + esc(b.name) + '</b><br>' +
      '<span class="bill-due">' + esc(b.detail) + ' · jatuh tempo ' + b.due + ' Nov 2026' +
      (late ? ' · <span class="pill pill-red">Terlambat</span>' : '') +
      (b.paid ? ' · <span class="pill pill-green">Lunas</span>' : ' · <span class="pill pill-gold">Belum dibayar</span>') +
      '</span></div>' +
      '<span class="bill-amt num">' + formatRupiah(b.amount) + '</span>' +
      '<button class="' + (b.paid ? 'secondary' : '') + ' small-btn" data-bill="' + b.id + '">' +
      (b.paid ? 'Batalkan lunas' : 'Tandai lunas') + '</button></div>';
  };
  return '' +
    '<p class="kicker">Jangan sampai telat bayar</p>' +
    '<h1>Tagihan Bulanan</h1>' +
    '<p class="lede">' + paid.length + ' dari ' + state.bills.length + ' tagihan sudah lunas (' + formatRupiah(paidSum) +
    '). Masih ada ' + formatRupiah(unpaidSum) + ' yang harus dibayar sebelum bulan berakhir' +
    (next ? ' — paling dekat <b>' + esc(next.name) + '</b> tanggal ' + next.due + ' November.' : '.') + '</p>' +
    '<section class="card"><h2>Belum dibayar (' + unpaid.length + ')</h2>' +
    (unpaid.length ? unpaid.sort((a, b) => a.due - b.due).map(row).join('') : '<p class="empty">Semua tagihan sudah lunas. 🎉</p>') +
    '</section>' +
    '<section class="card" style="margin-top:16px"><h2>Sudah lunas (' + paid.length + ')</h2>' +
    (paid.length ? paid.sort((a, b) => a.due - b.due).map(row).join('') : '<p class="empty">Belum ada tagihan yang lunas.</p>') +
    '</section>';
}

export function viewInsights() {
  navActive('wawasan');
  const byCat = spentByCategory();
  const top = CATEGORIES.map((c) => ({ ...c, used: byCat[c.id] || 0 }))
    .sort((a, b) => b.used - a.used).slice(0, 3);
  const big = biggestExpense();
  const avgDay = Math.round(expenseTotal() / TODAY);
  const over = CATEGORIES.filter((c) => (byCat[c.id] || 0) > c.budget);
  const saveRate = Math.round(((incomeTotal() - expenseTotal()) / incomeTotal()) * 100);
  const tips = [];
  if (byCat.dapur > 2500000) {
    tips.push({ cls: 'warn', title: 'Belanja dapur melewati anggaran',
      body: 'Rp 2,94 juta dari rencana Rp 2,5 juta. Masak dari stok kulkas dan freezer sampai 30 November — cukup untuk 4 hari tanpa belanja besar.' });
  }
  tips.push({ cls: '', title: 'Transport masih longgar ' + formatShort(1200000 - (byCat.transport || 0)),
    body: 'Baru 45% dari anggaran Rp 1,2 juta. Sisa ini bisa menutup kelebihan belanja dapur tanpa mengusik tabungan.' });
  if (byCat.makan < 450000) {
    tips.push({ cls: '', title: 'Makan di luar terkendali',
      body: 'Hanya ' + formatRupiah(byCat.makan || 0) + ' dari Rp 900.000. Masak di rumah menghemat sekitar Rp 470.000 bulan ini dibanding jatahnya.' });
  }
  tips.push({ cls: '', title: 'Sisihkan sisa uang sebelum bulan berakhir',
    body: 'Sisa ' + formatRupiah(incomeTotal() - expenseTotal()) + ' sebaiknya langsung dipindah ke Dana Darurat begitu gajian berikutnya masuk — jangan menunggu sisa akhir bulan.' });

  return '' +
    '<p class="kicker">Apa yang bisa dipelajari bulan ini</p>' +
    '<h1>Wawasan</h1>' +
    '<p class="lede">Ringkasan otomatis dari ' + state.transactions.length + ' transaksi ' + MONTH_LABEL +
    '. Tingkat tabungan bulan ini ' + saveRate + '% dari pemasukan — di atas patokan sehat 20%.</p>' +
    '<div class="grid grid-3">' +
    statCard('Pengeluaran terbesar', big ? formatShort(big.amount) : '—', big ? esc(big.desc) + ' · ' + formatDate(big.date) : '', 'neg') +
    statCard('Rata-rata belanja / hari', formatShort(avgDay), 'Selama 26 hari pertama bulan ini') +
    statCard('Kategori lewat anggaran', String(over.length) + ' dari 10', over.length ? over.map((c) => esc(c.name)).join(', ') : 'Tidak ada') +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<section class="card"><h2>Tiga kategori terbesar</h2>' +
    top.map((c, i) => '<div class="budget-row"><div class="budget-head"><b>' + (i + 1) + '. ' + esc(c.name) + '</b>' +
      '<span class="num">' + formatRupiah(c.used) + '</span></div>' +
      '<div class="progress"><span style="width:' + Math.min(Math.round((c.used / (top[0].used || 1)) * 100), 100) + '%"></span></div>' +
      '<div class="budget-meta"><span>' + Math.round((c.used / expenseTotal()) * 100) + '% dari semua pengeluaran</span>' +
      '<span>Anggaran ' + formatShort(c.budget) + '</span></div></div>').join('') +
    '<p class="muted small">Belanja dapur, pendidikan, dan listrik-air menelan ' +
    formatShort(top.reduce((s, c) => s + c.used, 0)) + ' — ' +
    Math.round((top.reduce((s, c) => s + c.used, 0) / expenseTotal()) * 100) + '% dari total belanja.</p></section>' +
    '<section class="card"><h2>Tips untuk sisa bulan ini</h2>' +
    tips.map((t) => '<div class="tip ' + t.cls + '"><b>' + esc(t.title) + '</b>' + esc(t.body) + '</div>').join('') +
    '</section></div>' +
    '<section class="card" style="margin-top:16px"><h2>Bulan ini vs rencana</h2>' +
    '<p>Anggaran total ' + formatRupiah(budgetTotal()) + ', terpakai ' + formatRupiah(expenseTotal()) +
    ' (' + Math.round((expenseTotal() / budgetTotal()) * 100) + '%). Dengan 4 hari tersisa dan sisa anggaran ' +
    formatRupiah(budgetTotal() - expenseTotal()) + ', keluarga ini masih bisa menutup bulan tanpa utang — ' +
    'asal belanja harian dijaga di bawah ' + formatRupiah(dailyAllowanceLeft()) + ' per hari.</p>' +
    '<p class="muted">Bulan depan, pertimbangkan menaikkan anggaran dapur menjadi Rp 2,9 juta (sesuai kenyataan bulan ini) ' +
    'dan menurunkan anggaran transport menjadi Rp 800.000 — anggaran yang jujur lebih berguna daripada anggaran yang ketat tapi selalu dilanggar.</p></section>';
}
