# Chord Progression Notebook

Aplikasi web untuk mencatat, mencari, dan mendengarkan chord progression. Dibuat untuk pemula music production, gitar, dan piano, termasuk yang punya file MIDI tapi belum tahu chord atau key-nya.

Dibangun dengan Node.js, Express, MySQL, dan JavaScript biasa (Web Audio API, @tonejs/midi).

## Fitur

- Catat, ubah, dan hapus progression
- Input dengan nama chord (`C Am F G`) atau angka romawi (`I vi IV V`)
- Tag genre/mood dan catatan referensi
- Cari berdasarkan genre, filter berdasarkan key
- Putar progression dengan synth bawaan browser
- Import `.mid` dengan tebakan chord dan key otomatis
- Unduh progression sebagai `.mid`

## Instalasi

**Kebutuhan:** Node.js 18 atau lebih baru, dan MySQL (MySQL Server + Workbench, atau XAMPP).

1. Unduh atau clone proyek ini, lalu buka terminal di foldernya.
2. Install dependency:
   ```bash
   npm install
   ```
3. Buat database: buka `schema.sql` di MySQL Workbench lalu klik ⚡ (atau import lewat phpMyAdmin).
4. Jika MySQL memakai password, isi di terminal:
   ```powershell
   $env:DB_PASS="password_kamu"     # PowerShell
   ```
   ```cmd
   set DB_PASS=password_kamu        :: Command Prompt
   ```
   ```bash
   export DB_PASS=password_kamu     # macOS / Linux
   ```
5. Jalankan:
   ```bash
   npm start
   ```
6. Buka <http://localhost:3000>.

### Konfigurasi

| Variabel | Default |
|---|---|
| `DB_HOST` | `localhost` |
| `DB_USER` | `root` |
| `DB_PASS` | kosong |
| `DB_NAME` | `chord_notebook` |

## Cara pakai

**Input manual:** pilih key, tulis chord, isi genre/mood, lalu klik **Simpan**.

**Angka romawi:** ubah **Mode input** ke *Angka romawi*. Contoh: `I vi IV V` di C major menjadi `C Am F G`.

**Import MIDI:** pilih file di **Import file MIDI**, cek hasil tebakannya, isi genre, lalu simpan.

**Unduh:** klik **Unduh .mid** pada progression di Koleksi.

## Format MIDI yang didukung

- Satu file berisi satu progression, maksimal 16 chord
- Block chord (note dibunyikan bersamaan), bukan arpeggio
- Triad mayor, minor, dan diminished
- Ukuran maksimal 1 MB
- Jika ada beberapa track, dipakai track pertama yang berisi note (track drum diabaikan)

Key hasil import adalah **tebakan**, jadi periksa sebelum menyimpan. File `.mid` asli tidak disimpan; file unduhan dibuat ulang dari data chord.

## Testing

```bash
npm test
```

Menguji konversi angka romawi (7 derajat di 3 key major) serta contoh deteksi chord dan key.

## Troubleshooting

| Masalah | Solusi |
|---|---|
| `ER_ACCESS_DENIED_ERROR` | Cek `DB_PASS` dan `DB_USER` |
| `ER_BAD_DB_ERROR` / `ER_NO_SUCH_TABLE` | Jalankan `schema.sql` |
| `ECONNREFUSED` | Nyalakan MySQL |
| Import MIDI tidak berfungsi | Buka lewat `http://localhost:3000`, bukan klik dua kali `index.html` |

## Batasan

- Belum mendukung chord 7th, sus, chord pinjaman, dan modulasi
- Key minor memakai tangga nada natural minor
- Tidak ada login; dibuat untuk dijalankan lokal

## Tim

Proyek UTS Manajemen Proyek Teknologi Informasi, Universitas Pendidikan Nasional (Undiknas), 2026.

- Evan Safi Maulana Malik Ibrahim: manajer proyek
- Yosua Theo Fraktus Michael Jagga Wali: backend dan database
- Mochammad Akmal Anfal: frontend dan audio
- Zecharian Zerach Putra Bahagia: audio/MIDI dan deteksi chord
- Arefcy Theneven Saban: analis dan penguji
