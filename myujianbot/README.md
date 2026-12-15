# MyUjianBot — C++ & Algorithm Grind

Bot Discord + web app untuk persiapan ujian **Pemrograman C/C++ dan Algoritma**.
Dibangun ulang dari [`nevorium/utbkbot`](https://github.com/nevorium/utbkbot): mesin kuis, sesi, skor, dan API import dipertahankan; seluruh isi diganti menjadi kurikulum C++ bertingkat.

## Isi

| Bagian | Apa yang kamu dapat |
|---|---|
| **Peta belajar** | 4 level, 5 modul, 29 topik, progres tersimpan di browser |
| **Materi** | penjelasan, kode C++17, output terverifikasi, jebakan, best practice |
| **Modul jebakan ujian** | pointer/array/pointer arithmetic: 6 konsep, 6 contoh kode, 5 soal tracing + kunci langkah-demi-langkah |
| **Lab sorting** | visualizer bubble, selection, insertion, merge, quick + hitungan comparison/swap |
| **Kuis** | 25 soal tracing (20 kuis + 5 ujian), pembahasan instan, skor, review |
| **Referensi** | cheat sheet pointer, tabel kompleksitas, glosarium |
| **Long-form** | 7 file markdown di [`materi/`](materi/) |

## Jalankan web app (tanpa database, tanpa API key)

```bash
cd myujianbot
npm run web
# buka http://localhost:8080
```

Tidak perlu `npm install` — server statisnya hanya memakai modul bawaan Node.

Atau buka `public/index.html` langsung di browser (semua data di-embed sebagai file JS).

## Jalankan bot Discord

```bash
cp .env.example .env      # isi token Discord, Supabase, Upstash
npm install
npm run deploy            # daftarkan slash command
npm run seed              # opsional: isi bank soal awal (25 soal)
npm start                 # bot + web app + API di :3000
```

### Slash command

| Command | Fungsi |
|---|---|
| `/kuis <modul> [subtopik] [kesulitan]` | sesi kuis C++ |
| `/topik [grup]` | daftar modul, level, jumlah soal |
| `/profil` | statistik belajar |
| `/leaderboard` | peringkat |
| `/bantuan` | panduan |
| `/gencp <modul>` *(admin)* | buat prompt soal untuk LLM, lalu import JSON-nya |
| `/generate <modul>` *(admin)* | generate soal via Gemini |

## Modul

| Kode | Nama | Level | Fokus |
|---|---|---|---|
| `DASAR` | Fundamental C++ | 1 | tipe data, referensi, fungsi, scope, IO |
| `MEMORI` | Pointer, Array & Memori | 2 | alamat vs nilai, precedence, array decay, UB |
| `ALGO` | Algoritma & Sorting | 2 | Big-O, bubble→quick, stabilitas, `std::sort` |
| `STL` | STL & Generic | 3 | vector, map, algorithm, lambda, template |
| `MODERN` | Modern C++ | 4 | RAII, smart pointer, move, concurrency, UB |

## Struktur

```
myujianbot/
├── public/                 # web app (vanilla JS, tanpa build)
│   ├── index.html
│   ├── app.js              # router, renderer, kuis, sorting lab
│   ├── data*.js            # konten kurikulum + bank soal
│   └── styles.css
├── materi/                 # materi long-form (markdown)
│   ├── 00-peta-belajar.md
│   ├── 01-level-1-fondasi.md
│   ├── 02-level-2-pointer-array.md
│   ├── 03-modul-jebakan-pointer.md
│   ├── 04-algoritma-sorting.md
│   ├── 05-level-3-stl-modern.md
│   └── 06-best-practice-use-case.md
├── data/seed_questions.json
├── scripts/
│   ├── serve.js            # static server (npm run web)
│   ├── check-content.js    # validasi konten (npm run check)
│   └── build-seed.js       # regenerate seed dari bank soal web
└── src/                    # bot Discord + API + worker
    ├── config/constants.js # silabus & level (single source of truth)
    ├── services/ai/        # prompt generator C++
    ├── bot/                # command & handler
    ├── database/           # Supabase + Redis
    └── server/             # Express (mount public/ & /materi)
```

## Verifikasi

```bash
npm run check        # 29 topik, 25 soal, kunci valid
```

Semua contoh C++ di web app dan markdown sudah di-compile dengan `g++ -std=c++17` dan output-nya dicocokkan (kecuali contoh yang sengaja menampilkan alamat memori atau butuh input).

## Lisensi

MIT. Berbasis `utbkbot` (ISC) — mesin kuis & infrastruktur awalnya dari sana.
