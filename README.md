# MiDocs Extension (Chrome)

Ambil gambar utama dari halaman web, simpan sebagai PDF, ZIP, foto satu-satu (GIF tetap animasi), atau satu gambar panjang. Bisa mengambil **semua halaman galeri sekaligus**.

## Pasang / update
1. Ekstrak zip. Buka `chrome://extensions`, nyalakan **Developer mode**, **Load unpacked**, pilih folder `MiDocs-Extension`.
2. Update dari versi lama: klik reload di kartu ekstensi, lalu refresh halaman web.
3. Buka/tutup panel: klik ikonnya atau **Alt+Shift+P**.

## Dua mode (tab "Pilih gambar")
- **Halaman ini**: gambar utama halaman muncul otomatis. Klik gambar untuk memilih, atau isi "dari ... sampai ...". Untuk halaman panjang yang gambarnya muncul saat digulir, pakai "Gulir halaman otomatis" di Alat lainnya.
- **Galeri berhalaman** (seperti eh_helper): thumbnail + nomor halaman. Ekstensi mengambil semua halaman di latar belakang sampai halaman terakhir, mengambil ukuran penuh (bukan thumbnail), lalu langsung menyiapkan "1 sampai N". Tinggal klik **Unduh**.

**Fokus gambar** memilih apa yang ditampilkan: Otomatis, Hanya gambar tinggi, Hanya gambar lebar, Semua gambar besar, atau Semua gambar.

## Unduh
Pilih bentuk hasil di dropdown bawah (PDF, Foto satu-satu, ZIP, Gambar panjang), lalu klik **Unduh**. Satu klik langsung selesai.

## Lokasi simpan (tab "Pengaturan")
- **Folder Downloads Chrome**: otomatis `Downloads/MiDocs/<judul halaman>/`.
- **Folder pilihan saya**: pilih folder mana saja (mis. `D:\Gambar`). Klik "Pilih folder...", pilih di jendela kecil MiDocs yang terbuka, lalu biarkan jendela itu terbuka (boleh diminimalkan) saat mengunduh. Folder utama `MiDocs/<judul>/` tetap dibuat di dalamnya.
- Susunan folder, nama folder judul, pola nama file, dan nomor awal bisa diatur.

## Pengaturan lain
Kualitas, ukuran halaman PDF, margin, batas ukuran PDF, pecah PDF, kecepatan galeri, ukuran minimum gambar utama, GIF, tema, posisi panel, tutup panel otomatis, dan kembalikan ke bawaan.

## Catatan
GIF/WebP/APNG animasi disimpan utuh di ZIP, dan foto satu-satu; di PDF dan gambar panjang hanya frame pertama. Situs yang membatasi permintaan: pilih kecepatan Pelan.
