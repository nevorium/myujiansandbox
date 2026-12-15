# Peta Belajar — C/C++ & Algoritma

> Tujuan modul ini: kamu bisa **menebak output kode C++ dengan benar**, tahu **kenapa** hasilnya begitu, dan bisa **memilih algoritma** berdasarkan kebutuhan — bukan hafal.
>
> Semua contoh output diverifikasi dengan **g++ 12, `-std=c++17`, x86-64** (`int` = 4 byte, pointer = 8 byte). Alamat memori berubah tiap run; yang penting polanya.

---

## 1. Empat level, satu jalur

| Level | Nama | Fokus | Kamu dianggap lulus kalau… |
|---|---|---|---|
| **1** | Fondasi | tipe data, referensi, fungsi, scope, IO | bisa menebak output kode 20 baris tanpa compile |
| **2** | Memori & Algoritma | pointer, array, pointer arithmetic, sorting | bisa trace pointer dan sorting langkah demi langkah |
| **3** | STL & Generic | vector, map, iterator, algorithm, template | bisa mengganti 30 baris loop manual dengan 3 baris STL |
| **4** | Modern C++ | RAII, ownership, move, concurrency, UB | tahu siapa yang memiliki memori dan kapan program jadi UB |

**Jangan lompat.** Sebagian besar bug "modern C++" (memory leak, use-after-free, iterator invalid) sebenarnya bug pointer di Level 2.

---

## 2. Urutan belajar yang efisien

### Level 1 — Fondasi (≈ 2 jam)
1. Tipe data, overflow, casting
2. Value vs reference vs const
3. Fungsi, overloading, `static` lokal
4. Loop & off-by-one (termasuk jebakan unsigned)
5. `cin` / `getline` / formatting
6. Compile flags + sanitizer

**Latihan:** untuk tiap topik, tutup bagian output, tulis jawabanmu, baru cek.

### Level 2 — Memori (≈ 3 jam) ← *paling penting*
1. `ptr` vs `*ptr` vs `&ptr`
2. `*p++`, `(*p)++`, `*++p`, `++*p`
3. Array decay & `sizeof`
4. `char*` vs `int*` saat dicetak
5. Past-the-end pointer
6. `arr[i]` ≡ `*(arr+i)` ≡ `i[arr]`
7. `new`/`delete`, dangling, smart pointer

**Latihan:** kerjakan [modul jebakan ujian](03-modul-jebakan-pointer.md) tanpa melihat kunci.

### Level 2 — Algoritma (≈ 3 jam)
1. Big-O dari kode
2. Bubble, selection, insertion
3. Merge sort
4. Quick sort + kasus terburuk
5. Memilih algoritma (`std::sort`, `stable_sort`)
6. Binary search

**Latihan:** jalankan `npm run web` → tab **Lab Sorting**, coba semua algoritma pada data *sudah terurut*.

### Level 3 — STL (≈ 2 jam)
`vector` (size/capacity, invalidasi iterator) → `map`/`set`/`unordered_map` → `algorithm` + lambda → `string_view` → template.

### Level 4 — Modern C++ (≈ 2 jam)
RAII & smart pointer → move semantics & Rule of 0/5 → thread & mutex → undefined behavior → cache locality.

---

## 3. Rencana 7 hari sebelum ujian

| Hari | Pagi (30 mnt) | Sore (45 mnt) |
|---|---|---|
| 1 | Level 1: tipe data & referensi | 10 soal kuis Level 1 |
| 2 | Level 1: loop & IO | trace ulang semua contoh tanpa lihat output |
| 3 | Level 2: 3 jebakan pointer pertama | kuis pointer |
| 4 | Level 2: array decay, `char*`, past-the-end | modul jebakan (soal 1–3) |
| 5 | Sorting sederhana + merge | tulis merge sort dari nol tanpa lihat |
| 6 | Quick sort + tabel kompleksitas | modul jebakan (soal 4–5) |
| 7 | STL + modern (review cepat) | kuis campuran 20 soal, review yang salah |

Kalau waktu tinggal 1 hari: baca **modul jebakan** + tabel kompleksitas, lalu kerjakan 5 soal tracing. Itu memberi hasil terbesar per menit.

---

## 4. Checklist "siap ujian"

Centang kalau kamu bisa menjelaskan **tanpa melihat catatan**:

**Pointer & array**
- [ ] Bedanya `ptr`, `*ptr`, `&ptr`, dan tipe masing-masing
- [ ] Efek `*p++` vs `(*p)++` vs `*++p` vs `++*p`
- [ ] Kenapa `sizeof(arr)` di fungsi = 8, bukan ukuran array
- [ ] Kenapa `cout << char*` mencetak string, `cout << int*` mencetak alamat
- [ ] Kenapa `arr + n` boleh tapi `*(arr + n)` tidak
- [ ] Kenapa `2[arr]` sah
- [ ] Kapan pointer jadi dangling / wild / null

**Algoritma**
- [ ] Hitung Big-O dari loop bersarang dan `i *= 2`
- [ ] Kenapa merge sort stabil dan butuh O(n) ruang
- [ ] Kenapa quick sort bisa O(n²) pada data terurut
- [ ] Sorting mana yang in-place, mana yang stabil
- [ ] Kapan pakai `std::sort` vs `std::stable_sort`

**Modern C++**
- [ ] RAII dan kenapa destructor lebih aman daripada `delete` manual
- [ ] `unique_ptr` vs `shared_ptr`, dan bahaya siklus `shared_ptr`
- [ ] `std::move` itu cast, bukan memindahkan
- [ ] Daftar UB yang sering muncul di soal

---

## 5. Cara membaca soal tracing (strategi ujian)

1. **Tulis tipe setiap variabel** di margin: `p: int*`, `*p: int`, `&p: int**`.
2. **Gambar kotak memori** untuk array + panah pointer. Ini 10 detik yang menyelamatkan 1 soal.
3. **Eksekusi per statement**, bukan per baris visual. `cout << a << b;` = dua langkah.
4. **Hati-hati urutan evaluasi**: hindari menyimpulkan dari ekspresi yang punya beberapa efek samping.
5. **Kalau ada pembacaan di luar batas / signed overflow / use-after-free → jawab "undefined behavior"**, jangan menebak angka.
6. **Cek tipe sebelum nilai**: soal sering menanyakan output, dan output ditentukan oleh tipe (`char` vs `int`, `char*` vs `int*`).

---

## 6. Konvensi yang dipakai di semua contoh

```cpp
#include <iostream>
using namespace std;

int main() {
    int a[5] = {10, 20, 30, 40, 50};
    // address: anggap 0x...c40, elemen berikutnya +4 byte
}
```

- `sizeof(int) == 4`, `sizeof(int*) == 8`.
- Alamat ditulis `0x7ffd...` (contoh). **Jangan pernah menghafal alamat.**
- Yang ditanyakan biasanya **selisih** alamat atau **jenis** yang tercetak.

---

## 7. File di folder ini

| File | Isi |
|---|---|
| `00-peta-belajar.md` | dokumen ini |
| `01-level-1-fondasi.md` | fondasi + jebakan level 1 |
| `02-level-2-pointer-array.md` | pointer & array long-form |
| `03-modul-jebakan-pointer.md` | **modul ujian 3 bagian + kunci** |
| `04-algoritma-sorting.md` | semua sorting + trace + use case |
| `05-level-3-stl-modern.md` | STL, template, RAII, move, concurrency |
| `06-best-practice-use-case.md` | best practice, alternatif, use case |

Versi interaktif (kuis + visualizer): jalankan `npm run web` di folder `myujianbot`, lalu buka `http://localhost:8080`.
