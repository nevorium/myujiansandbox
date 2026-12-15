# Modul Persiapan Ujian — Pointer, Array & Pointer Arithmetic

**Mata kuliah:** Pemrograman C/C++
**Fokus:** hanya kasus yang sering mengecoh saat tracing kode
**Asumsi mesin:** x86-64, `g++ -std=c++17`, `sizeof(int) = 4`, `sizeof(int*) = 8`
**Output:** semua sudah diverifikasi dengan compiler. Alamat memori berubah tiap run — yang penting pola dan selisihnya.

> Cara pakai: baca Bagian 1 (± 10 menit), trace Bagian 2 sambil menutup output, lalu kerjakan Bagian 3 tanpa melihat kunci.

---

## Bagian 1 — Rangkuman Konsep & Aturan Main

### 1.1 Tiga benda yang berbeda: `ptr`, `*ptr`, `&ptr`

Analogi: `ptr` itu **kertas berisi alamat rumah**. `*ptr` adalah kamu **pergi ke rumah itu** dan melihat isinya. `&ptr` adalah **alamat kertas itu sendiri** di laci meja.

| Ekspresi | Arti | Tipe | Contoh isi |
|---|---|---|---|
| `ptr` | alamat objek yang ditunjuk | `int*` | `0x...c4c` |
| `*ptr` | nilai di alamat itu | `int` | `42` |
| `&ptr` | alamat variabel pointer | `int**` | `0x...c40` |

Aturan main:
- `ptr == &x` jika `ptr = &x`.
- `&ptr != ptr` hampir selalu (variabel pointer punya alamat sendiri).
- Mencetak `ptr` akan mencetak alamat, **kecuali** `ptr` bertipe `char*` (lihat 1.4).

---

### 1.2 Precedence: `*p++`, `(*p)++`, `*++p`, `++*p`

Analogi: **postfix** (`++` di belakang) = "pakai dulu, baru geser". **prefix** (`++` di depan) = "geser dulu, baru pakai". Kurung menentukan **siapa** yang di-`++`: pointernya atau nilainya.

| Ekspresi | Ekuivalen | Nilai ekspresi | Efek samping | Array berubah? |
|---|---|---|---|---|
| `*p++` | `*(p++)` | `*p` lama | `p = p + 1` | tidak |
| `(*p)++` | — | `*p` lama | `(*p) = *p + 1` | ya, +1 |
| `*++p` | `*(++p)` | `*(p+1)` | `p = p + 1` | tidak |
| `++*p` | `++(*p)` | `*p + 1` | `(*p) = *p + 1` | ya, +1 |

Aturan main:
- Postfix menghasilkan **nilai lama**, prefix menghasilkan **nilai baru**.
- `*` dan `++` punya precedence berbeda: postfix `++` lebih tinggi dari `*`, prefix `++` setara `*` dan dievaluasi kanan-ke-kiri.
- **Jangan** menulis dua efek samping pada variabel yang sama dalam satu ekspresi (mis. `cout << *p++ << *p;`) — urutannya tidak dijamin dan bisa UB.

---

### 1.3 Array decay & `sizeof`

Analogi: array itu **rumah dengan banyak kamar**. Begitu masuk ke fungsi, yang dikirim cuma **alamat rumah**-nya, bukan rumahnya. Dari alamat saja kamu tidak tahu ada berapa kamar.

Aturan main:
- Nama array meluruh (decay) menjadi pointer ke elemen pertama dalam ekspresi.
- Parameter `int arr[]` **identik** dengan `int* arr`; jumlah elemen hilang.
- `sizeof(arr)` di `main` = total byte array. Di fungsi = `sizeof(pointer)` = 8.
- Ukuran harus dikirim terpisah, atau pakai `std::array`/`std::vector`/template `int (&arr)[N]`.

---

### 1.4 `char*` punya hak istimewa saat dicetak

Analogi: `cout` melihat `char*` dan mengira kamu memberi **alamat awal sebuah kalimat**. Ia berjalan terus sampai menemukan titik (NUL, `\0`).

Aturan main:
- `cout << char*` → mencetak karakter sampai `\0`.
- `cout << int*` → mencetak alamat.
- `cout << unsigned char*` / `void*` → mencetak alamat.
- `char*` tanpa `\0` → `cout` membaca melewati batas (undefined behavior).

---

### 1.5 Past-the-end pointer

Analogi: **pagar di ujung jalan** — sah jadi patokan "sudah sampai", tapi bukan rumah untuk didatangi.

Aturan main:
- `arr + n` **sah** dibentuk dan sah dipakai sebagai batas loop / pengurangan pointer.
- `*(arr + n)` **undefined behavior** — bisa 0, garbage, atau crash. Bukan "elemen terakhir".
- `arr + n + 1` bahkan tidak sah dibentuk.
- `end - begin` menghasilkan jumlah **elemen**, bukan byte.

---

### 1.6 Ekuivalensi `arr[i]`

Analogi: penjumlahan alamat itu komutatif — "mulai dari `arr` lalu geser `i`" sama dengan "mulai dari `i` lalu geser `arr`". Aneh, tapi sah.

Aturan main:
- `arr[i]` ≡ `*(arr + i)` ≡ `*(i + arr)` ≡ `i[arr]`.
- `*arr + 1` **berbeda**: itu `arr[0] + 1`.
- 2D: `m[i][j]` ≡ `*(*(m + i) + j)`, data disimpan **row-major**.
- `sizeof(m[0])` = ukuran satu baris; `sizeof(m)` = seluruh matriks.

---

## Bagian 2 — Contoh Kode & Simulasi Output

### Kasus 1 — alamat vs nilai

```cpp
#include <iostream>
using namespace std;

int main() {
    int x = 42;
    int* ptr = &x;

    cout << ptr       << "\n";
    cout << *ptr      << "\n";
    cout << &ptr      << "\n";
    cout << sizeof(ptr) << "\n";
}
```

**Output (contoh run):**

```
0x7ffd...c4c
42
0x7ffd...c40
8
```

**Kenapa:** `ptr` menyimpan alamat `x`; `*ptr` pergi ke alamat itu dan mengambil 42; `&ptr` adalah alamat variabel `ptr` itu sendiri (bertipe `int**`), jadi berbeda dari `ptr`. Di x86-64 semua pointer 8 byte.

---

### Kasus 2 — empat bentuk `*` dan `++`

```cpp
#include <iostream>
using namespace std;

int main() {
    int a[3] = {5, 10, 15};
    int* p = a;

    cout << *p++ << " ";    // 5
    cout << p - a << " ";   // 1
    cout << ++*p << " ";    // 11
    cout << *++p << " ";    // 15
    cout << (*p)++ << " ";  // 15
    cout << a[2] << "\n";   // 16
}
```

**Output:**

```
5 1 11 15 15 16
```

**Kenapa (trace):**

| Langkah | Ekspresi | Output | State setelahnya |
|---|---|---|---|
| 1 | `*p++` | 5 | `p` → `a[1]` |
| 2 | `p - a` | 1 | tidak berubah |
| 3 | `++*p` | 11 | `a[1] = 11` |
| 4 | `*++p` | 15 | `p` → `a[2]` |
| 5 | `(*p)++` | 15 | `a[2] = 16` |
| 6 | `a[2]` | 16 | — |

---

### Kasus 3 — `sizeof` di dalam fungsi

```cpp
#include <iostream>
using namespace std;

void cetak(int arr[]) {
    cout << sizeof(arr) << " " << arr[2] << "\n";
}

int main() {
    int a[10] = {};
    a[2] = 7;
    cout << sizeof(a) << " ";
    cetak(a);
}
```

**Output:**

```
40 8 7
```

**Kenapa:** di `main`, `a` masih `int[10]` → 10 × 4 = 40. Saat dikirim ke fungsi, array decay jadi `int*` → `sizeof` = 8. `arr[2]` tetap mengakses elemen yang sama → 7. **Ukuran array hilang saat masuk fungsi.**

---

### Kasus 4 — `char*` vs `int*`

```cpp
#include <iostream>
using namespace std;

int main() {
    char s[] = "UTBK";
    char* cp = s;
    int a[2] = {65, 66};
    int* ip = a;

    cout << cp + 1 << "\n";        // TBK
    cout << *(cp + 1) << "\n";     // T
    cout << ip << "\n";            // alamat
    cout << *ip << "\n";           // 65
    cout << (void*)s << "\n";      // alamat
}
```

**Output:**

```
TBK
T
0x7ffd...940
65
0x7ffd...940
```

**Kenapa:** `cp + 1` bertipe `char*` dan ada overload `operator<<` untuk C-string → dicetak `TBK` sampai `\0`. `*(cp + 1)` bertipe `char` → satu karakter. `ip` bertipe `int*` → alamat. `(void*)s` memaksa alamat.

---

### Kasus 5 — past-the-end

```cpp
#include <iostream>
using namespace std;

int main() {
    int a[5] = {2, 4, 6, 8, 10};
    int sum = 0;

    for (int* p = a; p != a + 5; ++p)
        sum += *p;

    cout << sum << "\n";            // 30
    cout << (a + 5) - a << "\n";    // 5

    // int x = *(a + 5);            // UB: jangan dibaca
}
```

**Output:**

```
30
5
```

**Kenapa:** `a + 5` adalah satu langkah setelah elemen terakhir — sah sebagai pembanding loop. Yang tidak sah adalah **membaca** `*(a + 5)`. Selisih pointer dihitung dalam elemen.

---

### Kasus 6 — ekuivalensi & 2D

```cpp
#include <iostream>
using namespace std;

int main() {
    int a[5] = {2, 4, 6, 8, 10};
    cout << a[3] << *(a + 3) << *(3 + a) << " ";   // 888
    cout << 2[a] << " ";                           // 6
    cout << *a + 1 << "\n";                        // 3

    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
    cout << m[1][2] << " " << *(*(m + 1) + 2) << "\n";  // 6 6
    cout << sizeof(m) << " " << sizeof(m[0]) << "\n";    // 24 12
}
```

**Output:**

```
888 6 3
6 6
24 12
```

**Kenapa:** `a[3]`, `*(a+3)`, `*(3+a)` semuanya elemen indeks 3 (8), dicetak tanpa spasi → `888`. `2[a]` = `a[2]` = 6. `*a + 1` = `a[0] + 1` = 3 (precedence!). 2D row-major: `m[1][2]` = 6. Ukuran total 2×3×4 = 24, satu baris 3×4 = 12.

---

## Bagian 3 — Latihan Kuis Ujian (5 Soal Tracing)

> Kerjakan dulu, jangan lihat kunci. Jawaban + pembahasan langkah-demi-langkah ada di bagian bawah.

### Soal 1

```cpp
int arr[4] = {10, 20, 30, 40};
int* p = arr;
p++;
cout << *p << " " << p[-1] << " " << *(p + 2);
```

A. `20 10 40`
B. `10 20 30`
C. `20 20 40`
D. `11 20 30`
E. `20 10 30`

---

### Soal 2

```cpp
int a[3] = {5, 10, 15};
int* p = a;
cout << *p++ << " ";
cout << ++*p << " ";
cout << *++p << " ";
cout << (*p)++ << " ";
cout << a[0] << a[1] << a[2];
```

A. `5 11 15 15 51116`
B. `5 10 15 15 51015`
C. `6 11 15 15 61115`
D. `5 11 15 16 51116`
E. `5 10 15 16 51016`

---

### Soal 3

```cpp
void cetak(int arr[]) {
    cout << sizeof(arr) << " " << arr[2];
}
int main() {
    int a[10] = {};
    a[2] = 7;
    cout << sizeof(a) << " ";
    cetak(a);
}
```

A. `40 8 7`
B. `40 40 7`
C. `8 8 7`
D. `40 4 7`
E. `10 8 7`

---

### Soal 4

```cpp
char s[] = "UTBK";
char* cp = s;
int a[2] = {65, 66};
int* ip = a;
cout << cp + 1 << " ";
cout << *(cp + 1) << " ";
cout << ip << " ";
cout << *ip;
```

A. `TBK T alamat_memori 65`
B. `0x... 84 alamat_memori 65`
C. `UTBK U 65 66`
D. `TBK T 65 66`
E. `B 84 alamat_memori 65`

---

### Soal 5

```cpp
int a[5] = {2, 4, 6, 8, 10};
cout << a[3] << *(a + 3) << *(3 + a) << " ";
cout << 2[a] << " ";
int* e = a + 5;
cout << (e - a);
```

A. `888 6 5`
B. `888 6 4`
C. `888 6 alamat_memori`
D. `333 6 5`
E. `888 8 5`

---

## Kunci Jawaban & Pembahasan

### Soal 1 — Jawaban: **A**

1. `p = arr` → `p` menunjuk `arr[0]` (nilai 10).
2. `p++` → `p` bergeser **satu elemen** (4 byte), sekarang `arr[1]`.
3. `*p` → 20.
4. `p[-1]` ≡ `*(p - 1)` → kembali ke `arr[0]` → 10. Indeks negatif sah selama masih di dalam array.
5. `*(p + 2)` → dari `arr[1]` maju dua → `arr[3]` → 40.
6. Hasil: `20 10 40`.

**Pengecoh:** B jika lupa `p++`; C jika menganggap `p[-1]` = `*p`; D jika menganggap `p++` menambah nilai.

**Jebakan:** pointer bergerak per elemen, bukan per byte; dan `p[-1]` terlihat ilegal padahal sah.

---

### Soal 2 — Jawaban: **A**

1. `*p++`: pakai `*p` (5), lalu `p` maju ke `a[1]`. Output **5**. Array `{5,10,15}`.
2. `++*p`: nilai `a[1]` naik jadi 11, hasil ekspresi 11. Output **11**. Array `{5,11,15}`.
3. `*++p`: `p` maju dulu ke `a[2]`, lalu dereference → **15**. Array tetap.
4. `(*p)++`: pakai 15, lalu `a[2]` naik jadi 16. Output **15**.
5. `a[0] a[1] a[2]` tanpa spasi → `51116`.
6. Hasil: `5 11 15 15 51116`.

**Pengecoh:** D jika lupa postfix `(*p)++` mencetak nilai lama; B jika menganggap `++*p` tidak mengubah nilai.

**Jebakan:** `++*p` mengubah **nilai**, `*++p` menggeser **pointer**.

---

### Soal 3 — Jawaban: **A**

1. Di `main`, `a` bertipe `int[10]` → `sizeof(a)` = 10 × 4 = **40**.
2. Saat dikirim ke `cetak`, array decay → `int*`. Parameter `int arr[]` = `int*`.
3. Di fungsi, `sizeof(arr)` = **8**.
4. `arr[2]` masih elemen yang sama → **7**.
5. Hasil: `40 8 7`.

**Pengecoh:** B jika mengira ukuran array ikut tersalin; C jika lupa `sizeof(a)` dihitung di `main`.

**Jebakan:** `int arr[]` di parameter **bukan** array.

---

### Soal 4 — Jawaban: **A**

1. `cp + 1` bertipe `char*` → `cout` mencetak string mulai karakter kedua → **TBK**.
2. `*(cp + 1)` bertipe `char` → satu karakter **T** (bukan 84).
3. `ip` bertipe `int*` → tidak ada overload string → **alamat**.
4. `*ip` bertipe `int` → **65**.
5. Hasil: `TBK T 0x7ffd... 65`.

**Pengecoh:** B jika mengira `char*` selalu mencetak alamat; D jika mengira `int*` mencetak nilai pertama.

**Jebakan:** `operator<<` memperlakukan `char*` secara istimewa.

---

### Soal 5 — Jawaban: **A**

1. `a[3]`, `*(a + 3)`, `*(3 + a)` semuanya elemen indeks 3 = 8 → dicetak `888`.
2. `2[a]` ≡ `*(2 + a)` = `a[2]` = 6.
3. `e = a + 5` adalah past-the-end — sah dibentuk.
4. `e - a` = 5 (dalam elemen, bukan byte).
5. Hasil: `888 6 5`.

**Pengecoh:** B jika mengira `e - a` menghitung byte (20/4); C jika mengira selisih pointer dicetak sebagai alamat.

**Jebakan:** `i[arr]` sah; dan `a + 5` boleh dipakai sebagai batas, tapi `*(a + 5)` UB.

---

## Pola yang harus nempel

1. **Tipe menentukan output.** `char` vs `int`, `char*` vs `int*`.
2. **Pointer bergerak per elemen.** `p + 1` = `p + sizeof(*p)` byte.
3. **Postfix = nilai lama; prefix = nilai baru.**
4. **Array kehilangan tipe array saat jadi parameter.**
5. **`arr + n` boleh; `*(arr + n)` tidak.**
6. **`a[i] ≡ *(a+i) ≡ i[a]`**, dan `*a + 1 ≠ *(a + 1)`.
7. **Kalau ada out-of-bounds / signed overflow / use-after-free, jawabannya UB — bukan angka.**
