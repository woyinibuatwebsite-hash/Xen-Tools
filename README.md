# XEN APK Ultimate 10.0

PWA berbasis Vite. Jalankan npm ci, npm test, lalu npm run build. Untuk pratinjau lokal gunakan npx vite preview. API di folder api berjalan lewat Vercel Functions. Build membuat dist dan service worker dengan versi dari isi aset.

Menu awal membuka Tools Gateway pada slide keempat. Geser atau gunakan panah. RAT hanya memeriksa browser lokal. Profil, pendaftaran lokal, catatan dan percakapan menggunakan localStorage. Audio dibaca dari file lokal selama sesi. Untuk penggunaan pada komputer bersama hapus percakapan dan data situs setelah selesai.

Konfigurasi opsional di environment Vercel

- XEN_ACCESS_KEY untuk membatasi pemakaian layanan privat. Gunakan nilai acak yang panjang. Masukkan kunci akses aplikasi ini melalui formulir saat diperlukan.
- GROQ_API_KEY untuk chat. XEN_MODEL opsional untuk memilih model Groq.
- TELEGRAM_BOT_TOKEN untuk verifikasi nama satu bot Telegram melalui getMe. Putus sesi hanya menghapus status koneksi lokal. Token tetap di server.
- Berita menggunakan RSS ANTARA Teknologi. Jika feed tidak tersedia, buka tautan sumber.

Jangan simpan kredensial provider di browser atau di Git. Untuk pemakaian banyak pengguna, tambahkan autentikasi per pengguna dan pembatasan permintaan sebelum membagikan akses AI.
