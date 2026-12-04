// ==================== DATA & STATE MANAGEMENT ====================

// State aplikasi
const AppState = {
  user: {
    id: 1,
    nama: "Admin Mahasiswa",
    username: "admin",
    email: "admin@gmail.com",
  },
  dompet: [
    { id: 1, nama: "Dompet Utama", saldo: 500000 },
    { id: 2, nama: "Tabungan", saldo: 200000 },
    { id: 3, nama: "Uang Jajan", saldo: 150000 },
  ],
  kategori: {
    Pemasukan: [
      { id: 1, nama: "Uang Saku" },
      { id: 2, nama: "Gaji Part Time" },
      { id: 3, nama: "Beasiswa" },
      { id: 4, nama: "Hadiah" },
      { id: 5, nama: "Lainnya" },
    ],
    Pengeluaran: [
      { id: 6, nama: "Makanan" },
      { id: 7, nama: "Transportasi" },
      { id: 8, nama: "Kuliah" },
      { id: 9, nama: "Belanja" },
      { id: 10, nama: "Hiburan" },
      { id: 11, nama: "Internet" },
      { id: 12, nama: "Tagihan" },
      { id: 13, nama: "Lainnya" },
    ],
  },
  transaksi: [
    {
      id: 1,
      tipe: "Pemasukan",
      judul: "Uang Bulanan",
      jumlah: 1000000,
      kategori: "Uang Saku",
      dompet: "Dompet Utama",
      deskripsi: "Kiriman orang tua",
      tanggal: "2026-05-10",
    },
    {
      id: 2,
      tipe: "Pengeluaran",
      judul: "Makan Siang",
      jumlah: 25000,
      kategori: "Makanan",
      dompet: "Dompet Utama",
      deskripsi: "Makan ayam geprek",
      tanggal: "2026-05-10",
    },
    {
      id: 3,
      tipe: "Pengeluaran",
      judul: "Kuota Internet",
      jumlah: 100000,
      kategori: "Internet",
      dompet: "Uang Jajan",
      deskripsi: "Beli kuota 50GB",
      tanggal: "2026-05-09",
    },
    {
      id: 4,
      tipe: "Pemasukan",
      judul: "Gaji Part Time",
      jumlah: 500000,
      kategori: "Gaji Part Time",
      dompet: "Tabungan",
      deskripsi: "Ngajar les mingguan",
      tanggal: "2026-05-08",
    },
    {
      id: 5,
      tipe: "Pengeluaran",
      judul: "Transport Gojek",
      jumlah: 50000,
      kategori: "Transportasi",
      dompet: "Dompet Utama",
      deskripsi: "Pulang pergi kampus",
      tanggal: "2026-05-07",
    },
  ],
  target: [
    {
      id: 1,
      nama: "Beli Laptop Baru",
      targetNominal: 8000000,
      terkumpul: 2000000,
      deadline: "2026-08-30",
    },
    {
      id: 2,
      nama: "Liburan Akhir Tahun",
      targetNominal: 3000000,
      terkumpul: 500000,
      deadline: "2026-12-15",
    },
  ],
  notifikasi: [
    {
      id: 1,
      judul: "Budget Hampir Habis!",
      deskripsi: "Kategori Makanan sudah mencapai 80% dari budget bulanan.",
      tipe: "warning",
      waktu: "2 jam yang lalu",
      dibaca: false,
    },
    {
      id: 2,
      judul: "Target Tercapai!",
      deskripsi: 'Target "Beli Laptop" sudah mencapai 25%.',
      tipe: "success",
      waktu: "1 hari yang lalu",
      dibaca: false,
    },
  ],
};

// Next ID counters
let nextTransaksiId = 6;
let nextDompetId = 4;
let nextTargetId = 3;

// Format currency
function formatRupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}

// Format date
function formatTanggal(tanggalStr) {
  const tanggal = new Date(tanggalStr);
  const options = { day: "numeric", month: "short", year: "numeric" };
  return tanggal.toLocaleDateString("id-ID", options);
}

// Get total pemasukan
function getTotalPemasukan() {
  return AppState.transaksi
    .filter((t) => t.tipe === "Pemasukan")
    .reduce((sum, t) => sum + t.jumlah, 0);
}

// Get total pengeluaran
function getTotalPengeluaran() {
  return AppState.transaksi
    .filter((t) => t.tipe === "Pengeluaran")
    .reduce((sum, t) => sum + t.jumlah, 0);
}

// Get saldo dompet
function getSaldoDompet(namaDompet) {
  const dompet = AppState.dompet.find((d) => d.nama === namaDompet);
  return dompet ? dompet.saldo : 0;
}

// Update saldo dompet after transaction
function updateSaldoDompet(namaDompet, jumlah, tipe) {
  const dompet = AppState.dompet.find((d) => d.nama === namaDompet);
  if (dompet) {
    if (tipe === "Pemasukan") {
      dompet.saldo += jumlah;
    } else {
      dompet.saldo -= jumlah;
    }
  }
}

// Get target progress
function getTargetProgress() {
  const total = AppState.target.length;
  const tercapai = AppState.target.filter(
    (t) => t.terkumpul >= t.targetNominal
  ).length;
  return { total, tercapai };
}
