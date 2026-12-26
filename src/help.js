export const topics = [
  [
    "music",
    "Musik",
    "lagu audio musik putar mp3 player playlist artis",
    "Buka Musik dan pilih Layar Malam atau Tambah untuk memilih audio dari HP. Cari judul atau artis di playlist. Pemutaran bisa tetap berjalan ketika kamu pindah tab.",
  ],
  [
    "theme",
    "Tema",
    "warna tampilan tema theme ganti komik comic amoled gelap",
    "Pilih XEN Original atau XEN 3D Comic di tab Tema. Sentuh kotak warna untuk mengubah palet. Semua perubahan tersimpan di browser ini.",
  ],
  [
    "settings",
    "Profil",
    "akun profil avatar sandi password login nama bahasa pengaturan",
    "Nama tampilan, avatar, dan bahasa navigasi bisa diubah lewat Profil. Profil bersandi hanya tersimpan di browser ini. Jika sandi hilang, buat profil baru atau gunakan mode tamu.",
  ],
  [
    "wallet",
    "TabunganKu",
    "uang dompet tabungan saldo pengeluaran pemasukan catat",
    "Buka TabunganKu. Pilih Masuk atau Keluar lalu isi nominal dan keterangan. Saldo dihitung dari catatan yang kamu buat di perangkat ini.",
  ],
  [
    "device",
    "Perangkat",
    "rat hp baterai perangkat browser izin layar memori device",
    "Buka RAT lalu geser di antara enam pemeriksaan lokal. Status izin mengikuti pengaturan browser di HP ini.",
  ],
  [
    "bot",
    "Userbot Manager",
    "bot userbot telegram botfather command perintah",
    "Isi username bot milikmu. Pilih contoh perintah, edit deskripsinya, lalu salin ke BotFather memakai /setcommands. Verifikasi server membutuhkan konfigurasi pemilik.",
  ],
  [
    "notes",
    "Catatan",
    "catatan tulis simpan ekspor impor notes",
    "Buka Catatan untuk menulis, lalu tekan Simpan. Ekspor dan impor TXT ada di Profil.",
  ],
  [
    "game",
    "Ocean Memory",
    "game games main permainan kartu ocean memory",
    "Buka dua kartu untuk mencari simbol yang sama. Pasangkan enam simbol dengan jumlah langkah sesedikit mungkin.",
  ],
  [
    "ai",
    "AI Tools",
    "prompt susun naskah ai video cerita belajar",
    "Pilih salah satu templat dan tulis idemu. Tekan Simpan untuk menyimpannya atau Salin untuk dipakai di situs XEN AI.",
  ],
  [
    "stream",
    "Stream",
    "video stream film pemutar mp4 tonton",
    "Di Stream kamu bisa menonton panduan atau memilih beberapa video dari perangkat. Pemutar akan lanjut ke file berikutnya.",
  ],
  [
    "latency",
    "Uji koneksi",
    "jaringan koneksi internet ping lambat network",
    "Uji koneksi mengukur durasi satu permintaan ke server XEN dalam milidetik. Hasilnya dipengaruhi kondisi jaringan dan waktu pemrosesan server.",
  ],
  [
    "guide",
    "Pusat Guide",
    "instal install offline pasang unduh pwa download",
    "Buka XEN saat online dahulu agar aset tersedia. Di Android, pilih Instal aplikasi lewat menu Chrome. Di iPhone, buka Bagikan di Safari lalu Tambah ke Layar Utama.",
  ],
  [
    "tools",
    "Tools Gateway",
    "tools kategori fitur menu fungsi alat",
    "Buka Tools untuk menemukan 18 kategori atau Menu untuk memilih 7 modul. Gunakan fitur pencarian untuk membuka alat yang diinginkan.",
  ],
  [
    "gram",
    "XENGRAM",
    "gram xengram status story feed",
    "Tulis status untuk feed pribadi atau buat story 24 jam. Postingan hanya disimpan lokal dan tidak dikirim ke orang lain.",
  ],
  [
    "news",
    "Berita",
    "berita news antara",
    "Beranda menampilkan beberapa berita ANTARA. Tekan Semua untuk melihat daftar lengkap dan pilih berita untuk membuka sumbernya.",
  ],
  [
    "web",
    "Web Studio",
    "web html css website studio",
    "Isi HTML dan CSS lalu tekan Pratinjau. Kode ditampilkan di ruang terpisah dengan JavaScript dinonaktifkan.",
  ],
];
export function helpResult(input) {
  const words = new Set(input.toLowerCase().match(/[a-z0-9]+/g) || []);
  let best,
    score = 0;
  for (const entry of topics) {
    const points = entry[2].split(" ").filter((w) => words.has(w)).length;
    if (points > score) {
      best = entry;
      score = points;
    }
  }
  if (!best)
    return {
      content:
        "Panduan lokal bisa mencari petunjuk fitur Xen-Apk. Coba ketik “cara ganti tema”, “putar lagu”, atau “cara instal”. Untuk pertanyaan umum, buka situs XEN AI.",
      route: "guide",
      label: "Pusat Guide",
    };
  return { content: best[3], route: best[0], label: best[1] };
}
