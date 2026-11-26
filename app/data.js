// Dapur & Dompet — seed data. One job: the example household's November 2026 figures.
// All amounts are in Indonesian rupiah (IDR). A family of four: two working parents,
// two school-age children, living in a house in Bandung. Edit freely in the app; the
// app saves changes to localStorage and never sends them anywhere.

export const MONTH_LABEL = 'November 2026';
export const DAYS_IN_MONTH = 30;
export const TODAY = 26; // day of the month the example is "up to"

export const CATEGORIES = [
  { id: 'dapur',     name: 'Belanja Dapur',     color: '#2e7d4f', budget: 2500000 },
  { id: 'makan',     name: 'Makan di Luar',     color: '#c96f3f', budget: 900000 },
  { id: 'transport', name: 'Transport & Bensin', color: '#33617e', budget: 1200000 },
  { id: 'listrik',   name: 'Listrik & Air',     color: '#c99a2e', budget: 650000 },
  { id: 'internet',  name: 'Internet & HP',     color: '#6a5a8c', budget: 450000 },
  { id: 'hiburan',   name: 'Hiburan & Langganan', color: '#b3402e', budget: 400000 },
  { id: 'kesehatan', name: 'Kesehatan',         color: '#3e8f86', budget: 500000 },
  { id: 'pendidikan', name: 'Pendidikan Anak',  color: '#7a6a2f', budget: 1000000 },
  { id: 'rumah',     name: 'Perawatan Rumah',   color: '#8a7a5a', budget: 600000 },
  { id: 'lainnya',   name: 'Lainnya',            color: '#8a8f96', budget: 300000 },
];

export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Gaji bulanan — Budi', category: 'gaji', type: 'income', amount: 12500000 },
  { id: 't02', date: '2026-11-01', desc: 'Belanja mingguan — pasar & supermarket', category: 'dapur', type: 'expense', amount: 612000 },
  { id: 't03', date: '2026-11-02', desc: 'Bensin motor (Pertalite)', category: 'transport', type: 'expense', amount: 85000 },
  { id: 't04', date: '2026-11-03', desc: 'SPP sekolah anak (2 anak)', category: 'pendidikan', type: 'expense', amount: 650000 },
  { id: 't05', date: '2026-11-03', desc: 'Makan siang keluarga di warung', category: 'makan', type: 'expense', amount: 124000 },
  { id: 't06', date: '2026-11-04', desc: 'Gas LPG & galon air isi ulang', category: 'rumah', type: 'expense', amount: 320000 },
  { id: 't07', date: '2026-11-05', desc: 'Iuran RT & keamanan', category: 'rumah', type: 'expense', amount: 75000 },
  { id: 't08', date: '2026-11-06', desc: 'Belanja dapur — ayam, sayur, buah', category: 'dapur', type: 'expense', amount: 438000 },
  { id: 't09', date: '2026-11-07', desc: 'Nonton bioskop + popcorn (4 orang)', category: 'hiburan', type: 'expense', amount: 285000 },
  { id: 't10', date: '2026-11-08', desc: 'Bensin mobil', category: 'transport', type: 'expense', amount: 210000 },
  { id: 't11', date: '2026-11-09', desc: 'Belanja mingguan — beras 10 kg & minyak', category: 'dapur', type: 'expense', amount: 527000 },
  { id: 't12', date: '2026-11-10', desc: 'Tagihan listrik PLN', category: 'listrik', type: 'expense', amount: 487000 },
  { id: 't13', date: '2026-11-11', desc: 'Ongkos ojek online (seminggu)', category: 'transport', type: 'expense', amount: 156000 },
  { id: 't14', date: '2026-11-12', desc: 'Tagihan air PDAM', category: 'listrik', type: 'expense', amount: 163000 },
  { id: 't15', date: '2026-11-13', desc: 'Makan malam — ayam geprek & es teh', category: 'makan', type: 'expense', amount: 98000 },
  { id: 't16', date: '2026-11-14', desc: 'Freelance desain — Rahma', category: 'gaji', type: 'income', amount: 1200000 },
  { id: 't17', date: '2026-11-14', desc: 'Belanja dapur — stok lauk seminggu', category: 'dapur', type: 'expense', amount: 489000 },
  { id: 't18', date: '2026-11-15', desc: 'Tagihan internet rumah', category: 'internet', type: 'expense', amount: 329000 },
  { id: 't19', date: '2026-11-16', desc: 'Buku & alat tulis anak', category: 'pendidikan', type: 'expense', amount: 212000 },
  { id: 't20', date: '2026-11-17', desc: 'Periksa gigi anak di puskesmas', category: 'kesehatan', type: 'expense', amount: 175000 },
  { id: 't21', date: '2026-11-18', desc: 'Langganan streaming film', category: 'hiburan', type: 'expense', amount: 149000 },
  { id: 't22', date: '2026-11-19', desc: 'Belanja dapur — sayur & telur', category: 'dapur', type: 'expense', amount: 356000 },
  { id: 't23', date: '2026-11-20', desc: 'Servis AC ruang keluarga', category: 'rumah', type: 'expense', amount: 250000 },
  { id: 't24', date: '2026-11-21', desc: 'Makan di luar — bakso & mie ayam', category: 'makan', type: 'expense', amount: 142000 },
  { id: 't25', date: '2026-11-22', desc: 'Pulsa & paket data (2 nomor)', category: 'internet', type: 'expense', amount: 165000 },
  { id: 't26', date: '2026-11-23', desc: 'Belanja mingguan — daging & ikan', category: 'dapur', type: 'expense', amount: 518000 },
  { id: 't27', date: '2026-11-24', desc: 'Obat flu & vitamin keluarga', category: 'kesehatan', type: 'expense', amount: 128000 },
  { id: 't28', date: '2026-11-25', desc: 'Parkir & tol (seminggu)', category: 'transport', type: 'expense', amount: 94000 },
  { id: 't29', date: '2026-11-26', desc: 'Kopi & camilan — kerja dari rumah', category: 'makan', type: 'expense', amount: 67000 },
  { id: 't30', date: '2026-11-26', desc: 'Sabun, sampo & kebutuhan mandi', category: 'lainnya', type: 'expense', amount: 186000 },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Dana Darurat', note: 'Cadangan 3 bulan biaya hidup', target: 10000000, saved: 6400000 },
  { id: 'g2', name: 'Liburan Keluarga', note: 'Pantai Pangandaran, libur sekolah', target: 5000000, saved: 2150000 },
  { id: 'g3', name: 'DP Motor Baru', note: 'Ganti motor lama yang sering mogok', target: 8000000, saved: 3750000 },
  { id: 'g4', name: 'Renovasi Dapur', note: 'Ganti meja & rak dapur', target: 3500000, saved: 900000 },
];

export const SEED_BILLS = [
  { id: 'b1', name: 'SPP Sekolah Anak', detail: 'Dua anak · transfer bank', due: 3, amount: 650000, paid: true },
  { id: 'b2', name: 'Iuran RT & Keamanan', detail: 'Tunai ke bendahara RT', due: 5, amount: 75000, paid: true },
  { id: 'b3', name: 'Listrik PLN', detail: 'Token + tagihan bulanan', due: 10, amount: 487000, paid: true },
  { id: 'b4', name: 'Air PDAM', detail: 'Meteran rumah', due: 12, amount: 163000, paid: true },
  { id: 'b5', name: 'Internet Rumah', detail: 'Paket 50 Mbps', due: 15, amount: 329000, paid: true },
  { id: 'b6', name: 'Langganan Streaming', detail: 'Paket keluarga, 4 layar', due: 20, amount: 149000, paid: true },
  { id: 'b7', name: 'BPJS Kesehatan', detail: 'Iuran 4 anggota keluarga', due: 27, amount: 210000, paid: false },
  { id: 'b8', name: 'Cicilan Motor', detail: 'Angsuran ke-14 dari 24', due: 28, amount: 850000, paid: false },
];

export function seedState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
  };
}
