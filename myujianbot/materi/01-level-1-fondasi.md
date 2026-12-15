# Level 1 — Fondasi C++

> Target: bisa menebak output program 20 baris tanpa compile, dan tahu kapan program itu UB.

---

## 1. Compile & jalankan

```bash
# cara paling aman untuk belajar
g++ -std=c++17 -Wall -Wextra -Wpedantic -O0 main.cpp -o main && ./main

# saat mengejar bug yang tidak kelihatan
g++ -std=c++17 -g -fsanitize=address,undefined main.cpp -o main_dbg && ./main_dbg

# cek kebocoran memori
valgrind --leak-check=full ./main
```

- `-Wall -Wextra` memunculkan jebakan seperti perbandingan signed/unsigned dan variabel tak terpakai.
- `-O0` = tanpa optimasi, paling mudah di-debug. `-O2` untuk performa.
- **Sanitizer** menangkap out-of-bounds, use-after-free, dan signed overflow saat runtime.
- Selalu tentukan standar (`-std=c++17`); default compiler bisa berbeda.

---

## 2. Tipe data & representasi

| Tipe | Ukuran umum (x86-64) | Rentang |
|---|---|---|
| `char` | 1 byte | -128…127 (atau 0…255) |
| `bool` | 1 byte | 0 / 1 |
| `short` | 2 byte | -32.768…32.767 |
| `int` | 4 byte | ±2,1 miliar |
| `unsigned int` | 4 byte | 0…4.294.967.295 |
| `long long` | 8 byte | ±9,2 × 10¹⁸ |
| `size_t` | 8 byte | unsigned, untuk ukuran |
| `float` / `double` | 4 / 8 byte | presisi 7 / 15 digit |

**Jangan hafal angka — hafal cara kerjanya:**

- **Unsigned wrap-around didefinisikan**: `0u - 1 == 4294967295u`.
- **Signed overflow adalah undefined behavior**: compiler boleh melakukan apa saja.
- `char` bisa signed atau unsigned tergantung platform → jangan andalkan.
- `sizeof` menghasilkan `size_t`; mencetaknya dengan `%d` adalah UB.

### Konversi yang sering salah

```cpp
cout << 7 / 2;          // 3   (integer division)
cout << 7 / 2.0;        // 3.5 (salah satu operand double)
cout << -7 / 2;         // -3  (truncation ke arah nol, bukan floor)
cout << (double)7 / 2;  // 3.5
```

```cpp
int x = 3.99;              // 3   (truncation, bukan pembulatan)
int y = static_cast<int>(3.99);  // 3
unsigned u = -1;           // 4294967295 (konversi didefinisikan, bukan UB)
```

**Aturan ujian:** kalau soal menampilkan pembagian dua int dan jawaban berisi desimal → itu pengecoh.

---

## 3. Ekspresi & precedence (yang perlu dihafal)

Urutan dari **tinggi** ke **rendah**:

| Prioritas | Operator | Catatan |
|---|---|---|
| 1 | `()` `[]` `->` `.` `++`/`--` postfix | postfix paling kuat |
| 2 | `!` `~` `*` (deref) `&` (alamat) `++`/`--` prefix | unary kanan-ke-kiri |
| 3 | `*` `/` `%` | kiri-ke-kanan |
| 4 | `+` `-` | kiri-ke-kanan |
| 5 | `<` `<=` `>` `>=` | |
| 6 | `==` `!=` | |
| 7 | `&&` | short-circuit |
| 8 | `\|\|` | short-circuit |
| 9 | `?:` | ternary |
| 10 | `=` `+=` `-=` … | kanan-ke-kiri |
| 11 | `,` | urutan |

Jebakan favorit:
- `*p + 1` → `(*p) + 1`, bukan `*(p + 1)`.
- `if (a = b)` → assignment, selalu true kecuali b == 0.
- `a & 1 == 0` → `a & (1 == 0)` = `a & 0` = 0. Pakai `(a & 1) == 0`.
- `cout << a << b` → dua langkah, bukan satu.

---

## 4. Value, reference, pointer

| | Value | Reference (`int&`) | Pointer (`int*`) |
|---|---|---|---|
| Bisa null? | — | tidak | ya (`nullptr`) |
| Bisa rebind? | — | tidak | ya |
| Perlu dereference? | tidak | otomatis | ya (`*p`) |
| Mengubah asli? | tidak | ya | ya (via `*p`) |
| Alamat sendiri? | `&x` | `&r` = alamat objek | `&p` |

```cpp
void byValue(int x) { x = 99; }      // salinan
void byRef(int& x)  { x = 99; }      // alias
void byPtr(int* x)  { *x = 99; }     // lewat alamat
```

**Aturan praktis:**
- Tipe kecil → by value.
- Tipe mahal (`string`, `vector`, struct besar) → `const&` kalau hanya dibaca, `&` kalau diubah.
- Pointer hanya kalau "boleh tidak ada" (`nullptr`) atau untuk array/iterasi.

**Trap:** mengubah **parameter pointer** tidak mengubah pointer pemanggil:

```cpp
void maju(int* p) { p += 2; }   // hanya menggeser salinan
void maju2(int*& p) { p += 2; } // baru mengubah pointer asli
```

---

## 5. Fungsi

```cpp
int tambah(int a, int b = 10);   // default arg di kanan
int tambah(int a, int b) { return a + b; }
```

- **Overload** dipilih dari tipe statis argumen; `char` → `int` adalah *promotion*, lebih dipilih daripada konversi ke `double`.
- **Default argument** harus di paling kanan dan hanya di deklarasi (biasanya header).
- **`static` lokal** diinisialisasi sekali, hidup sampai program selesai.
- **Mengembalikan referensi ke lokal** = dangling reference:

```cpp
int& salah() { int x = 5; return x; }   // UB
```

**Urutan evaluasi:** jangan gabungkan efek samping dalam satu ekspresi:

```cpp
cout << f() << f();   // urutan pemanggilan tidak dijamin
```

---

## 6. Scope & lifetime

| Tempat | Lifetime | Catatan |
|---|---|---|
| Lokal blok | sampai `}` | stack, hilang otomatis |
| `static` lokal | sampai program selesai | inisialisasi sekali |
| Global / namespace | sampai program selesai | hindari, susah dilacak |
| `new` (heap) | sampai `delete` | manual / smart pointer |
| Member objek | mengikuti objek | urutan destructor terbalik dari konstruksi |

**Shadowing** (nama sama di blok dalam) membuat variabel luar tidak terlihat — bukan error, tapi sumber bug:

```cpp
int x = 1;
{
    int x = 2;      // variabel baru
    cout << x;      // 2
}
cout << x;          // 1
```

---

## 7. Kontrol alur: off-by-one & unsigned

```cpp
int a[5] = {1,2,3,4,5};

for (int i = 0; i < 5; ++i) cout << a[i];     // 12345
for (int i = 0; i <= 5; ++i) cout << a[i];    // UB di i == 5

for (size_t i = 4; i >= 0; --i) /* infinite */ ;
for (size_t i = 5; i-- > 0; ) cout << a[i];   // 54321 (aman)
```

- `do { } while` minimal sekali.
- `break` keluar dari loop terdekat; `continue` lompat ke iterasi berikutnya.
- `switch` butuh `break` (kecuali sengaja fallthrough).

---

## 8. Input / Output

```cpp
int n;
string s;
cin >> n;                                 // berhenti sebelum newline
getline(cin, s);                          // membaca sisa newline -> ""
getline(cin, s);                          // baru membaca baris berikutnya
```

Solusi:

```cpp
cin >> n;
cin.ignore(numeric_limits<streamsize>::max(), '\n');
getline(cin, s);
```

Formatting:

```cpp
cout << fixed << setprecision(2) << 3.14159;   // 3.14 (butuh <iomanip>)
cout << setw(8) << 42 << "|\n";                // "      42|"
```

**Trap:** `cin >>` pada input gagal (mis. huruf saat minta int) akan mengeset `failbit`; semua pembacaan berikutnya ikut gagal sampai `cin.clear()`.

---

## 9. Tiga jenis "salah" yang harus dibedakan

| Jenis | Contoh | Apa yang terjadi |
|---|---|---|
| Compile error | tipe tidak cocok, nama tak dikenal | program tidak jadi |
| Runtime error | `v.at(10)`, `stoi("abc")` | exception / crash |
| **Undefined behavior** | `a[5]`, signed overflow, `*(int*)0` | **tidak ada jaminan apa pun** |

Di soal tracing, kalau ada UB, jawaban yang benar adalah "undefined behavior / tidak bisa ditentukan" — bukan angka yang kebetulan muncul di mesinmu.

---

## 10. Latihan cepat (jawab dulu, baru cek)

**1.**

```cpp
int a = 5;
int b = a++ + ++a;
cout << a << " " << b;
```

Kemungkinan besar soal seperti ini **tidak valid** untuk ujian (modifikasi `a` dua kali tanpa urutan → UB sebelum C++17; di C++17 urutannya masih *unspecified* untuk operand `+`). Jawaban benar: **tidak bisa ditentukan**. Kalau gurumu memberi angka pasti, kode itu buruk — bukan kamu yang salah.

**2.**

```cpp
unsigned int i = 3;
while (i >= 0) { cout << i; if (i == 0) break; --i; }
```

Output `3210` — karena ada `break`, loop berhenti. Tanpa `break`, infinite.

**3.**

```cpp
int x = 10;
int& r = x;
r = 20;
cout << x;
```

Output `20`: referensi adalah alias, bukan salinan.

---

## Rangkuman Level 1

- `int/int` = int; salah satu `double` baru pecahan.
- Signed overflow UB; unsigned wrap.
- Reference = alias wajib init; pointer = alamat boleh null.
- `static` lokal hidup terus; referensi ke lokal = dangling.
- Loop unsigned yang `>= 0` tidak pernah berhenti.
- `cin >>` meninggalkan newline; `getline` menelannya.
- Pahami beda compile error, runtime error, dan UB.
