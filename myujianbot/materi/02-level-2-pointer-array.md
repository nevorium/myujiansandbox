# Level 2 — Pointer, Array & Memori

> Target: bisa menggambar peta memori dan men-trace pointer tanpa compile.
> Modul ujian yang lebih ringkas ada di [03-modul-jebakan-pointer.md](03-modul-jebakan-pointer.md).

---

## 1. Model memori dalam satu gambar

```
STACK (otomatis, cepat, kecil)          HEAP (manual, fleksibel, lambat)
┌──────────────────────────┐            ┌──────────────────────────┐
│ int x = 42;              │            │ new int(5)               │
│  alamat 0x...c4c         │            │  alamat 0x...a80         │
├──────────────────────────┤            └──────────────────────────┘
│ int* p = &x;             │                       ▲
│  alamat 0x...c40         │                       │
│  isi: 0x...c4c ──────────┼──┐                    │
└──────────────────────────┘  │                    │
                              └──► nilai 42        │
                                                   │
int* q = new int(5); ──────────────────────────────┘
```

- **Stack**: variabel lokal, dibebaskan otomatis saat keluar blok.
- **Heap**: hasil `new` / `malloc`, harus dibebaskan manual (atau oleh smart pointer).
- Pointer hanyalah angka alamat. Tidak ada sihir.

---

## 2. Deklarasi pointer & `const`

Baca dari kanan ke kiri:

```cpp
int* p;                  // p adalah pointer ke int
const int* p1;           // pointer ke int yang tidak boleh diubah lewat p1
int* const p2 = &x;      // pointer tetap; nilai yang ditunjuk boleh diubah
const int* const p3 = &x;// keduanya tidak boleh diubah
int** pp = &p;           // pointer ke pointer ke int
```

| Deklarasi | `*p` bisa diubah? | `p` bisa diganti? |
|---|---|---|
| `int* p` | ya | ya |
| `const int* p` | tidak | ya |
| `int* const p` | ya | tidak |
| `const int* const p` | tidak | tidak |

**Trap:** `const int* p` bukan "pointer konstan", tapi "pointer ke const int". Ini soal favorit.

---

## 3. Pointer arithmetic

Pointer bergerak **per elemen**, bukan per byte:

```cpp
int a[5] = {10, 20, 30, 40, 50};
int* p = a;

p + 1        // alamat a[1] = alamat p + 4 byte
*(p + 2)     // 30
p[3]         // 40  (≡ *(p + 3))
p[-1]        // sah HANYA jika masih dalam array
p2 - p1      // selisih dalam ELEMEN
```

- `p + 1` untuk `int*` menambah `sizeof(int)` = 4 byte.
- Untuk `char*` menambah 1 byte; untuk `double*` menambah 8 byte.
- Pointer hanya sah dibandingkan/dikurangi jika menunjuk **array yang sama** (atau satu lewat ujung).
- `void*` tidak bisa di-aritmetika (kecuali ekstensi compiler).

---

## 4. Array & decay

```cpp
int a[5];
sizeof(a)        // 20  (5 × 4)
sizeof(a[0])     // 4
sizeof(a)/sizeof(a[0])  // 5  ← hanya benar di scope yang sama
```

Saat array dipakai sebagai nilai:

```cpp
int* p = a;          // decay: &a[0]
void f(int arr[]);   // parameter = int*
void g(int arr[5]);  // tetap = int* ; angka 5 diabaikan
```

**Kenapa `sizeof` beda di fungsi:**

```
main:  a[10]  -> compiler tahu tipe int[10] -> sizeof = 40
fungsi: arr   -> tipe int*                 -> sizeof = 8
```

Solusi:

```cpp
// 1. kirim ukuran
void f(const int* a, size_t n);

// 2. pakai std::array / std::vector
void f(const std::vector<int>& v) { v.size(); }

// 3. template reference ke array
template <size_t N>
void f(const int (&a)[N]) { /* N diketahui */ }
```

**Trap:** `sizeof(arr)/sizeof(arr[0])` di dalam fungsi tidak pernah menghasilkan jumlah elemen. Di x86-64 jawabannya 2 (8/4).

---

## 5. `char*`, string literal, dan `cout`

```cpp
char s[] = "UTBK";        // array 5 byte: U T B K \0  (bisa diubah)
char* lit = "UTBK";       // pointer ke string literal (JANGAN diubah)
const char* aman = "UTBK";

cout << s;                // UTBK
cout << s + 1;            // TBK
cout << *s;               // U
cout << (void*)s;         // alamat
```

- `char*` **tidak** mencetak alamat karena `operator<<` punya overload string.
- `unsigned char*` dan `signed char*` **tidak** dianggap string → mencetak alamat.
- Mengubah string literal (`lit[0] = 'x'`) = UB (biasanya crash).
- `strlen` butuh `\0`; array char tanpa `\0` bukan string sah.

---

## 6. Array 2D (row-major)

```cpp
int m[2][3] = {{1,2,3}, {4,5,6}};

m[1][2]        // 6
*(*(m + 1) + 2) // 6
m[0][3]        // UB: melewati batas baris (secara memori jatuh ke m[1][0], tapi UB)
sizeof(m)      // 24
sizeof(m[0])   // 12
```

Di memori:

```
indeks: 0  1  2 | 3  4  5
nilai : 1  2  3 | 4  5  6
baris :  m[0]   |  m[1]
```

`m` decay ke `int (*)[3]` (pointer ke array 3 int), **bukan** `int**`. Itu sebabnya `int**` tidak bisa menerima `int[2][3]`.

---

## 7. Alokasi dinamis

```cpp
int* p = new int(5);          // satu int, nilai 5
delete p;

int* arr = new int[10];       // 10 int (tidak diinisialisasi)
int* arr0 = new int[10]{};    // 10 int = 0
delete[] arr;
delete[] arr0;
```

Aturan:

| Alokasi | Dealokasi |
|---|---|
| `new T` | `delete` |
| `new T[n]` | `delete[]` |
| `malloc` | `free` |

Kesalahan umum:
- `delete` untuk hasil `new[]` → UB.
- `delete` dua kali → UB.
- Lupa `delete` → memory leak.
- Menggunakan pointer setelah `delete` → **dangling**.
- Pointer tak diinisialisasi → **wild**.
- `delete` pada pointer yang menunjuk ke stack → UB.

Cara modern (tanpa `delete` manual):

```cpp
auto p = make_unique<int>(5);              // satu objek
auto arr = make_unique<int[]>(10);         // array
vector<int> v(10);                         // paling sering ini yang kamu butuhkan
```

---

## 8. Reference vs pointer

```cpp
int x = 1;
int& r = x;      // alias, wajib init, tidak bisa rebind
int* p = &x;     // alamat, bisa null, bisa ganti target

r = 2;           // x = 2
p = nullptr;     // sah
```

**Kapan pakai apa:**
- Parameter yang wajib ada dan diubah → `T&`.
- Parameter yang wajib ada dan hanya dibaca → `const T&`.
- "Boleh tidak ada" / struktur data dinamis → `T*` atau `unique_ptr<T>`.
- Iterasi array → pointer atau iterator.

---

## 9. Pointer ke fungsi (pengantar)

```cpp
int tambah(int a, int b) { return a + b; }
int kali(int a, int b) { return a * b; }

int hitung(int a, int b, int (*op)(int, int)) { return op(a, b); }

cout << hitung(3, 4, tambah);   // 7
cout << hitung(3, 4, kali);     // 12
```

Di C++ modern biasanya lebih baik pakai `std::function` atau lambda + template:

```cpp
auto op = [](int a, int b) { return a * b; };
```

---

## 10. Tabel UB yang wajib dikenali

| Kode | Masalah |
|---|---|
| `a[n]` (n = size) | out-of-bounds |
| `*(a + n)` | dereference past-the-end |
| `int x = INT_MAX; x + 1` | signed overflow |
| `delete p; *p` | use-after-free |
| `p = p + 1` pada pointer non-array | UB |
| `char* s = "abc"; s[0] = 'x'` | modifikasi literal |
| `int* p; *p = 5` | wild pointer |
| `delete p; delete p` | double free |
| dua thread `++x` tanpa sinkronisasi | data race |

---

## 11. Latihan (kunci di bawah)

**A.**

```cpp
int a[4] = {1, 2, 3, 4};
int* p = a + 1;
cout << *p << " " << p[2] << " " << p[-1];
```

**B.**

```cpp
void f(int* p) { *p = 7; p++; }
int main() {
    int a[3] = {1, 2, 3};
    f(a);
    cout << a[0] << " " << a[1];
}
```

**C.**

```cpp
char s[] = "Halo";
char* p = s;
p += 2;
cout << p << " " << *p << " " << p - s;
```

<details>
<summary>Kunci</summary>

**A.** `p` menunjuk `a[1]`. `*p` = 2, `p[2]` = `a[3]` = 4, `p[-1]` = `a[0]` = 1 → `2 4 1`.

**B.** `*p = 7` mengubah `a[0]`; `p++` hanya menggeser salinan pointer. Output `7 2`.

**C.** `p` menunjuk `'l'` (indeks 2). `cout << p` mencetak `lo`; `*p` = `l`; `p - s` = 2 → `lo l 2`.

</details>

---

## Rangkuman Level 2

1. `ptr` alamat, `*ptr` nilai, `&ptr` alamat pointer.
2. Pointer bergerak per elemen; selisih pointer dalam elemen.
3. Array decay → `sizeof` di fungsi = ukuran pointer.
4. `char*` dicetak sebagai string; `int*` sebagai alamat.
5. `arr + n` sah, `*(arr + n)` UB.
6. `a[i] ≡ *(a+i) ≡ i[a]`; `*a + 1 ≠ *(a + 1)`.
7. `new[]` ↔ `delete[]`; modern: `vector` / `unique_ptr`.
8. Tahu bedanya dangling, wild, null, dan leak.
