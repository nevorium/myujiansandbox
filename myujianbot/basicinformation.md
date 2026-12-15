# MyUjianBot — Ringkasan Arsitektur

Dokumen ini menggantikan catatan awal proyek UTBK. Versi sekarang adalah bot edukasi
untuk **Pemrograman C/C++ dan Algoritma**, dengan kurikulum bertingkat dan bank soal tracing.

## 1. Tujuan

1. Menyediakan jalur belajar C++ dari fondasi sampai modern C++ yang bisa diselesaikan dalam beberapa hari sebelum ujian.
2. Melatih kemampuan **menebak output kode** (tracing), bukan menghafal definisi.
3. Menyediakan alat bantu visual (sorting) supaya sifat algoritma terlihat, bukan sekadar dihafal.
4. Menjaga satu sumber kebenaran untuk konten: web app, seed database, dan prompt AI memakai data yang sama.

## 2. Komponen

```
┌──────────────────────────────┐
│  public/ (web app statis)    │  materi, kuis, lab sorting
│  data*.js = sumber konten    │
└──────────────┬───────────────┘
               │ dipakai ulang
┌──────────────▼───────────────┐
│  scripts/build-seed.js       │→ data/seed_questions.json
└──────────────┬───────────────┘
               │
┌──────────────▼───────────────┐        ┌─────────────────────┐
│  Discord bot (src/bot)       │◄──────►│ Supabase (Postgres) │
│  /kuis /topik /profil        │        │ soal + sesi + skor  │
└──────────────┬───────────────┘        └─────────────────────┘
               │ status sesi
┌──────────────▼───────────────┐        ┌─────────────────────┐
│  Redis (Upstash)             │        │ Gemini (opsional)   │
│  state kuis, lock jawaban    │        │ /generate, /gencp   │
└──────────────────────────────┘        └─────────────────────┘
```

## 3. Model konten

- **Level** (`LEVELS`): 1 Fondasi, 2 Memori & Algoritma, 3 STL, 4 Modern C++.
- **Modul** (`SYLLABUS`): `DASAR`, `MEMORI`, `ALGO`, `STL`, `MODERN` — masing-masing punya `subTopics`, `focus`, warna, emoji.
- **Soal**: `{ code, question_text, options{A..E}, correct_answer, rationalization, trap }` + metadata `module`, `sub_topic`, `difficulty`, `cognitive_level`.
- **Topik materi**: `{ id, title, points[], code, output, table?, notes[] }` — dipakai web app; `notes` bertipe `trap | best | info`.

Karena soal selalu berbentuk potongan kode, embed Discord menampilkan field **Kode** (dipotong 900 karakter) di atas pertanyaan.

## 4. Alur sesi kuis

1. `/kuis MEMORI "Pointer Precedence..."` → ambil soal acak dari database.
2. Buat sesi di PostgreSQL; simpan state navigasi + konten soal di Redis (TTL 5 menit).
3. User menekan tombol A–E → handler melakukan:
   - lock anti double-answer (debounce),
   - validasi jawaban terhadap konten di Redis,
   - hitung skor: base + bonus kecepatan dengan exponential decay per tingkat kesulitan,
   - simpan respons, tampilkan pembahasan + jebakan.
4. `/profil` dan `/leaderboard` membaca agregat respons.

## 5. Pipeline generasi soal

```
/ generate <modul>
   → pilih sub-topik acak
   → prompt khusus modul (aturan: 5 opsi, distraktor dari miskonsepsi, output C++17 valid)
   → Gemini (JSON mode)
   → validasi 5 opsi + kunci + pembahasan
   → simpan (hash kode+pertanyaan+jawaban untuk deduplikasi)
```

`/generate` tidak memakai web scraping: soal C++ bersifat mandiri, jadi cukup satu panggilan LLM. Ini menghilangkan ketergantungan Firecrawl dan sumber eksternal.

## 6. Prinsip desain

- **Satu sumber kebenaran.** `public/data*.js` adalah konten kanonik; `scripts/build-seed.js` menurunkannya ke `seed_questions.json`.
- **Verifikasi, bukan asumsi.** Semua contoh C++ di-compile dan output-nya dicocokkan sebelum ditulis ke materi.
- **Tanpa build step.** Web app memakai vanilla JS + CSS supaya bisa dibuka langsung dan mudah di-host di mana saja.
- **Kegagalan terisolasi.** Bot butuh database/Redis; web app tidak. `npm run web` selalu jalan tanpa konfigurasi.

## 7. Batasan yang disengaja

- Tidak ada eksekusi kode C++ di browser (tidak ada compiler WASM). Output disajikan sebagai data terverifikasi.
- Bank soal kecil (25 soal) dan sengaja dikurasi; fokus pada kualitas distraktor, bukan jumlah.
- Tidak ada autentikasi pada panel admin web; gunakan di lingkungan lokal/tepercaya.
