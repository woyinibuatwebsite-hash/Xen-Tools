# Xen-Apk • Ultimate 10.0

Aplikasi web Vite dengan ilustrasi anime orisinal. Halaman awal menampilkan pintu, catatan pembuka, profil lokal, pelayaran malam, lalu pemilih musik. Pilih **Lewati intro → Tamu → Lewati musik** untuk jalur singkat. Profil dan preferensi tersimpan di browser saat ini.

## Pengembangan

Gunakan Node 22 atau lebih baru. Jalankan `npm ci`, `npm test`, lalu `npm run build`. Untuk pratinjau gunakan `npx vite preview`. Fungsi di dalam `api` memerlukan runtime Vercel untuk pengujian jaringan. Vercel membangun dari branch main dengan keluaran dist. Rute aplikasi menggunakan hash.

## Fitur

- Beranda memuat kartu sorotan, Ocean Memory, profil, dompet lokal, panduan, musik, dan RSS ANTARA Teknologi.
- Menu berisi tujuh modul geser. WhatsApp Web dan BotFather dibuka di situs resmi. Reaksi disalin secara manual.
- RAT menampilkan enam pemeriksaan untuk browser ini. Pendaftaran perangkat berupa penanda lokal. Status izin dibaca menggunakan Permissions API saat tersedia.
- Tools Gateway berisi 18 kategori. Statistik pengikut dan transaksi diisi sendiri. XENGRAM menyimpan feed dan story pribadi. Hosting menyimpan tautan proyek. Uji koneksi mengukur satu permintaan ke XEN. Web Tools menampilkan HTML dan CSS dalam iframe sandbox tanpa skrip. Stream menyediakan tur aplikasi tanpa suara selama 24 detik. Musik menyertakan instrumental orisinal Layar Malam selama 32 detik. Kedua pemutar mendukung file lokal. Playlist dapat dicari berdasarkan judul, nama file, atau artis yang terbaca. Downloader menyediakan aset XEN. Daftar anime dan drama menyimpan episode beserta tautan tontonan yang ditambahkan pengguna. Pilihan Netflix mengikuti wilayah dan langganan pengguna.
- Tema mendukung XEN Original dan XEN 3D Comic dengan preset, empat warna, kontrol animasi, karakter dan suara. Pengaturan memuat ekspor dan impor catatan TXT.
- Service worker memakai versi berdasarkan isi aset. HTML, font, gambar, tur, instrumental dan modul lokal tersedia offline setelah pemasangan. API dan situs eksternal memerlukan koneksi. Pembaruan berikutnya dapat dipasang melalui tombol Perbarui XEN.

## Data dan integrasi

Profil bersandi memakai Web Crypto dengan PBKDF2 dan AES-GCM. Kunci disimpan di memori sesi. Nama profil untuk pemilihan akun tersimpan di browser. Konten profil terenkripsi dan tidak bisa dipulihkan jika sandi hilang. Mode tamu memakai penyimpanan lokal tanpa enkripsi dan mempertahankan catatan dari versi sebelumnya. Ekspor catatan sebelum menghapus data situs. Audio dan video lokal tersedia selama sesi saja.

AI Tools menyimpan templat prompt di profil dan mengirim draf ke halaman XEN AI. Panduan lokal memakai pencarian kata kunci dan tetap bisa digunakan offline. Model browser berbahasa Inggris hanya ditawarkan bila sudah terpasang dan didukung. Tautan XEN AI membuka situs terpisah. Salin dan tempel pesan secara manual. Userbot Manager dapat menyimpan nama bot dan menyusun daftar perintah lokal untuk BotFather.

Konfigurasi opsional melalui environment Vercel

- XEN_ACCESS_KEY membatasi penggunaan layanan privat.
- GROQ_API_KEY mengaktifkan chat jika kunci akses tersedia. XEN_MODEL menentukan model opsional.
- TELEGRAM_BOT_TOKEN mengaktifkan pemeriksaan identitas satu bot Telegram via getMe jika kunci akses tersedia. Putus sesi menghapus hubungan lokal.
- RSS memakai sumber publik. Saat sumber bermasalah aplikasi menyediakan tautan ke ANTARA.

Simpan kredensial penyedia di server. Tambahkan autentikasi multi-pengguna dan pembatasan permintaan jika ingin membuka layanan privat ke publik.

## Uji browser

Setelah build, gunakan Python dengan Playwright dan Chromium terpasang, lalu jalankan `python tests/smoke.py`. Variabel CHROME_PATH dapat menunjuk binary Chromium lokal. Tes memakai respons API contoh, berkas audio senyap dan video sintetis lokal. Periksa layanan produksi secara terpisah.

## Passkey dan cadangan

Untuk membuka profil lokal dengan verifikasi perangkat, pilih Profil → Aktifkan sidik jari. Masukkan sandi lokal lalu selesaikan pembuatan dan verifikasi passkey. Saat masuk kembali, isi username lokal dan pilih Sidik jari / Passkey. Browser serta autentikator harus mendukung WebAuthn PRF pada HTTPS. Kunci AES profil dibungkus dengan AES-KW menggunakan keluaran PRF. Binding hanya tersimpan di browser asal. Simpan sandi lokal untuk pemulihan. Putuskan passkey lokal menghapus binding, bukan entri pengelola passkey sistem.

Jalankan supabase/migrations/202612270001_xen_apk.sql di proyek yang dipilih. Gunakan Supabase Auth dengan email dan sandi. Atur VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY (sb_publishable_...) sebelum build. Tanpa keduanya, mode lokal tetap aktif. Jangan gunakan service role. Setiap akun punya satu cadangan manual terenkripsi. Pemulihan lewat Profil termasuk mode tamu memerlukan sandi asli profil dan nama lokal yang belum dipakai. Media perangkat dan binding passkey tidak dicadangkan.
