# Best Practice, Alternatif & Use Case

> Ini bagian yang membedakan "kode yang jalan di laptop" dengan "kode yang bisa dipercaya".
> Isinya: aturan praktis, pilihan alternatif, dan kapan memakai apa.

---

## 1. Sepuluh aturan yang menyelesaikan 90% masalah C++

1. **Inisialisasi semua variabel.** Angka acak dari memori adalah sumber bug terburuk.
   ```cpp
   int x = 0;              // bukan int x;
   int a[10]{};            // semua 0
   ```
2. **Utamakan nilai di stack, bukan `new`.** `vector`, `string`, `array` membebaskan dirinya sendiri.
3. **Kalau butuh heap, pakai `unique_ptr`.** `new`/`delete` manual hanya untuk kode library.
4. **`const` di mana-mana.** `const` pada parameter referensi mencegah salinan dan menunjukkan niat.
5. **Pakai `const&` untuk parameter mahal**, `&` kalau perlu diubah, nilai untuk tipe kecil.
6. **Selalu cek ukuran dan batas.** `v.at(i)` saat ragu; kirim `size` ke fungsi array.
7. **Compile dengan `-Wall -Wextra`.** Warning hampir selalu bug.
8. **Aktifkan sanitizer saat development.** `-fsanitize=address,undefined`.
9. **Jangan menulis sorting sendiri** kecuali belajar atau butuh sifat khusus. `std::sort` sudah sangat dioptimalkan.
10. **Ukur sebelum optimasi.** `-O2` + profiler, bukan tebakan.

---

## 2. Alternatif: pilih yang mana?

### Array

| Kebutuhan | Pilihan | Alasan |
|---|---|---|
| Ukuran diketahui saat compile | `std::array<T, N>` | value semantics, `.size()`, tidak decay |
| Ukuran runtime | `std::vector<T>` | default; cepat, aman |
| Data C / API lama | `T*` + `n` | hanya di batas interop |
| Peta 2D | `vector<vector<T>>` atau 1D `vector<T>` + indeks | 1D lebih cache-friendly |

```cpp
vector<vector<int>> grid(3, vector<int>(4, 0));       // mudah dibaca
vector<int> flat(3 * 4, 0); flat[r * 4 + c] = 1;      // lebih cepat
```

### Lookup

| Kebutuhan | Pilihan |
|---|---|
| Key → value, butuh urut | `std::map` |
| Key → value, cepat, tidak butuh urut | `std::unordered_map` |
| Hanya cek keberadaan | `std::set` / `unordered_set` |
| Data kecil (< 100) | `vector` + `find` (lebih cache-friendly) |
| Key bilangan bulat rentang kecil | `vector` langsung (array lookup) |

### Kepemilikan

| Situasi | Pilihan |
|---|---|
| Objek biasa | nilai (`T`) |
| Parameter wajib ada | `T&` / `const T&` |
| Boleh tidak ada | `T*` (tidak memiliki) / `optional<T>` |
| Satu pemilik heap | `unique_ptr<T>` |
| Banyak pemilik | `shared_ptr<T>` |
| Observasi tanpa memiliki | `T*`, `weak_ptr<T>` |

### String

| Kebutuhan | Pilihan |
|---|---|
| Menyimpan teks | `std::string` |
| Parameter baca-saja | `std::string_view` (hati-hati lifetime) |
| Interop C | `const char*` |
| Teks compile-time | `constexpr std::string_view` |
| Unicode serius | library khusus (ICU), bukan `char` |

### Error handling

| Situasi | Pilihan |
|---|---|
| Kesalahan luar biasa (file hilang, koneksi putus) | exception |
| Nilai "mungkin tidak ada" | `std::optional<T>` |
| Butuh kode error tanpa exception | `expected<T, E>` (C++23) atau `variant` |
| Embedded / tanpa exception | kode error + `noexcept` |

### Konstanta & utilitas

| Jangan | Pakai |
|---|---|
| `#define MAX 100` | `constexpr int MAX = 100;` |
| `#define SQR(x) x*x` | `constexpr`/`inline` function |
| `atoi` | `std::stoi` (dengan try/catch) |
| `printf("%d", sizeof(x))` | `cout` atau `%zu` |
| `rand()` | `<random>` (`mt19937`) |
| `using namespace std;` di header | tulis `std::` |
| `NULL` | `nullptr` |

---

## 3. Best practice per topik

### Pointer & memori
- Satu pointer, satu pemilik yang jelas.
- Set `nullptr` setelah `delete` (kalau tetap pakai manual).
- Jangan kembalikan alamat variabel lokal.
- Untuk parameter array: `const T* data, size_t n` atau `span<const T>`.
- Bandingkan pointer hanya dalam array yang sama.

### Fungsi
- Fungsi pendek dan satu tanggung jawab.
- Parameter input dulu, output di return (bukan parameter pointer semua).
- `[[nodiscard]]` untuk fungsi yang hasilnya tidak boleh diabaikan.
- Hindari lebih dari ~5 parameter; bungkus jadi struct.

### Class
- **Rule of Zero** sebagai default.
- Constructor `explicit` kalau satu argumen (mencegah konversi implisit).
- Anggota privat; akses lewat method.
- Jangan menulis `getter`/`setter` untuk semua field — itu tanda class tanpa invarian.

### Algoritma
- Bandingkan kompleksitas **dan konstanta**: untuk n=50, insertion sort bisa menang.
- Sorting struct: comparator yang jelas dan konsisten.
- Cari dulu, baru urutkan hanya kalau perlu banyak pencarian.

---

## 4. Use case nyata

### A. Competitive programming / ujian
- `vector`, `sort`, `lower_bound`.
- Input cepat: `ios::sync_with_stdio(false); cin.tie(nullptr);`
- Waspadai overflow: pakai `long long` untuk penjumlahan besar.
- Kompleksitas target: 10⁸ operasi ≈ 1 detik.

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    cout << a[n / 2] << "\n";
}
```

### B. Embedded / sistem tertanam
- Hindari alokasi dinamis setelah startup.
- `std::array` + buffer statis; tanpa exception; tanpa RTTI.
- Selection sort masuk akal kalau menulis flash mahal.
- Hati-hati stack kecil: rekursi dalam (quick sort worst case) bisa overflow.

### C. Aplikasi/backend
- `vector`, `unordered_map`, `string`, `unique_ptr`.
- RAII untuk file, socket, lock, transaksi.
- Ukur latency; alokasi di hot path sering jadi bottleneck.
- Log yang bisa dilacak, error yang tidak menelan konteks.

### D. Pemrosesan data / numerik
- Data berurutan: `vector`, SoA, akses linear.
- Hindari `vector<vector<double>>` untuk matriks besar (fragmentasi); pakai 1D.
- Pertimbangkan library (Eigen, BLAS) sebelum menulis sendiri.

---

## 5. Anti-pattern yang sering muncul di ujian dan code review

| Anti-pattern | Kenapa buruk | Perbaikan |
|---|---|---|
| `int* p = new int[10]; ... return;` | leak | `vector`/`unique_ptr` |
| `delete` tanpa `[]` untuk `new[]` | UB | pasangkan |
| `char* p = "literal"; p[0]='x';` | modifikasi literal | `const char*` / `string` |
| `while (!feof(f))` | memproses baris terakhir dua kali | cek hasil baca |
| `for (unsigned i = n-1; i >= 0; --i)` | infinite | `i-- > 0` |
| `if (a = b)` | assignment | `if (a == b)` |
| `using namespace std;` di header | tabrakan nama | kualifikasi `std::` |
| `catch (...) {}` | menelan error | tangkap spesifik, log |
| `sort(..., [](int a,int b){return a<=b;})` | bukan strict weak ordering | pakai `<` |
| `vector<int> v; for(...) v[i]=...` | out-of-bounds | `push_back`/`resize` |
| `std::move` lalu baca nilainya | unspecified | jangan baca setelah move |
| `shared_ptr` dua arah | bocor | `weak_ptr` |

---

## 6. Alur debugging yang efektif

1. **Reproduksi** dengan input terkecil.
2. **Compile ulang** dengan `-g -O0 -fsanitize=address,undefined`.
3. **Baca error dari baris pertama**; error berikutnya sering efek domino.
4. **Print/trace** nilai variabel kunci; untuk pointer, cetak alamat dan selisihnya:
   ```cpp
   cout << "p=" << (void*)p << " idx=" << (p - a) << " val=" << *p << "\n";
   ```
5. **Bisect**: matikan separuh kode/perubahan.
6. **Baru** pakai debugger (`gdb`: `break`, `run`, `next`, `print`, `bt`).
7. Setelah ketemu: **tambahkan test/assert** supaya tidak kembali.

---

## 7. Checklist review sebelum mengumpulkan ujian/kode

- [ ] Semua variabel diinisialisasi.
- [ ] Tidak ada akses `a[n]` atau `*(a+n)`.
- [ ] Setiap `new[]` punya `delete[]` (atau diganti `vector`).
- [ ] Tidak ada pointer yang dipakai setelah `delete`.
- [ ] Loop unsigned tidak menghitung mundur dengan `>= 0`.
- [ ] Pembagian integer disengaja (atau diganti `double`).
- [ ] Comparator sorting memakai `<`/`>`.
- [ ] Parameter array disertai ukuran.
- [ ] `const` dipakai untuk data yang tidak diubah.
- [ ] Tidak ada `using namespace std;` di header.
- [ ] Compile bersih dengan `-Wall -Wextra`.
- [ ] Untuk soal tracing: cek tipe setiap variabel sebelum menjawab.

---

## 8. Peta keputusan cepat (ringkas)

```
Butuh menyimpan banyak elemen?
├── ukuran tetap kecil        → std::array
├── ukuran dinamis            → std::vector  (default)
├── butuh urut + key          → std::map / set
├── butuh lookup cepat        → std::unordered_map / set
└── antrean prioritas         → std::priority_queue

Butuh objek di heap?
├── satu pemilik              → std::unique_ptr
├── banyak pemilik            → std::shared_ptr (+ weak_ptr untuk balik)
└── tidak memiliki            → T* / reference

Butuh mengurutkan?
├── default                   → std::sort
├── butuh stabil              → std::stable_sort
├── n kecil / hampir terurut  → insertion sort
├── butuh worst-case O(nlogn) → heap sort / std::sort (introsort)
└── data terurut, cari nilai  → lower_bound / binary_search

Butuh parameter?
├── tipe kecil                → by value
├── tipe besar, baca saja     → const T&
├── perlu diubah              → T&
└── boleh null                → T* / optional<T>
```

---

## 9. Kalau mau lanjut belajar

- **cppreference.com** — referensi paling akurat (bukan tutorial).
- **C++ Core Guidelines** (Bjarne Stroustrup & Herb Sutter) — aturan best practice resmi.
- **Effective Modern C++** (Scott Meyers) — move semantics, smart pointer, type deduction.
- **Competitive Programmer's Handbook** — algoritma & struktur data untuk lomba/ujian.
- Latihan: kerjakan ulang semua soal tracing di app ini dari nol, tanpa melihat output.

---

## Rangkuman

- Default: nilai, `vector`, `unique_ptr`, `std::sort`, `const&`.
- Ukur dan uji; jangan menebak.
- UB tidak bisa "dites" — ia bisa bersembunyi sampai produksi.
- Pilihan algoritma ditentukan kebutuhan (stabil? hemat memori? data hampir terurut?), bukan hafalan.
