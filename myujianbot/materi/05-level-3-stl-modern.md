# Level 3 & 4 — STL, Generic Programming, dan Modern C++

> Target: menulis C++ yang pendek, aman, dan cepat — lalu tahu kapan "aman" berubah jadi undefined behavior.

---

# BAGIAN A — STL

## 1. Peta container

| Container | Struktur | Akses | Insert/Delete | Urut | Catatan |
|---|---|---|---|---|---|
| `vector` | array dinamis | O(1) indeks | O(1) amortized di akhir | input | default pilihan pertama |
| `deque` | array bertingkat | O(1) indeks | O(1) dua ujung | input | antrean dua ujung |
| `list` | linked list ganda | O(n) | O(1) di posisi iterator | input | jarang lebih cepat dari vector |
| `array<T,N>` | array statis | O(1) | — | input | ukuran compile-time |
| `map` | red-black tree | O(log n) | O(log n) | **terurut** | kunci unik |
| `set` | red-black tree | O(log n) | O(log n) | **terurut** | nilai unik |
| `unordered_map` | hash table | rata-rata O(1) | rata-rata O(1) | tidak | butuh hash |
| `stack`/`queue` | adaptor | terbatas | O(1) | — | di atas deque |
| `priority_queue` | binary heap | O(1) top | O(log n) | heap order | default max-heap |

**Aturan praktis:** mulai dari `vector`. Ganti hanya kalau ada kebutuhan yang jelas (lookup by key → `unordered_map`, selalu terurut → `map`).

---

## 2. `vector`: size, capacity, invalidasi

```cpp
vector<int> v;          // size 0, capacity 0
v.reserve(10);          // size 0, capacity 10
v.push_back(1);         // size 1, capacity 10

vector<int> w(10);      // size 10, semua 0
vector<int> x(10, 7);   // size 10, semua 7
```

- `size()` jumlah elemen; `capacity()` memori teralokasi.
- `push_back` melebihi capacity → reallokasi (biasanya ×2 di libstdc++) dan **semua iterator/pointer/reference ke elemen lama jadi dangling**.
- `reserve(n)` hanya mengubah capacity; `resize(n)` mengubah size.
- `v[i]` tanpa cek; `v.at(i)` melempar `std::out_of_range`.
- `clear()` mengosongkan (size 0) tapi capacity tetap; `shrink_to_fit()` melepas.

**Jebakan ujian:**

```cpp
vector<int> v(10);      // 10 elemen 0
v.push_back(5);         // size 11
// vs
vector<int> v;
v.reserve(10);
v.push_back(5);         // size 1
```

---

## 3. `map`, `set`, `unordered_map`

```cpp
map<string, int> m;
m["apel"]++;                 // menyisipkan {apel,0} lalu +1
m.count("apel");             // 1 (tidak menyisipkan)
m.at("apel");                // error kalau tidak ada
m.find("durian") == m.end(); // cara benar cek keberadaan
```

| | `map` | `unordered_map` |
|---|---|---|
| Kompleksitas | O(log n) | rata-rata O(1), worst O(n) |
| Urutan iterasi | terurut kunci | tidak dijamin |
| Syarat kunci | `operator<` | `hash` + `operator==` |
| Memori | lebih hemat | lebih boros |

**Trap:** `m[k]` **selalu** bisa menyisipkan. Untuk pengecekan pakai `find`, `count`, atau `contains` (C++20).

---

## 4. `<algorithm>` + lambda

```cpp
#include <algorithm>
#include <numeric>

sort(v.begin(), v.end());
reverse(v.begin(), v.end());
auto it = find(v.begin(), v.end(), 42);
int n = count_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; });
int total = accumulate(v.begin(), v.end(), 0);
auto lb = lower_bound(v.begin(), v.end(), 42);   // v harus terurut

// remove-erase idiom
v.erase(remove_if(v.begin(), v.end(), [](int x) { return x < 0; }), v.end());
```

**Lambda:**

```cpp
int batas = 10;
auto f = [batas](int x) { return x > batas; };   // capture by value
auto g = [&batas](int x) { return x > batas; };  // capture by reference
auto h = [](int& x) { x *= 2; };                 // ubah elemen
```

**Trap:** `remove_if` tidak menghapus; ukuran baru berubah setelah `erase`. Ini soal favorit: "berapa `v.size()` setelah `remove_if`?" — jawabannya tetap.

---

## 5. `string` & `string_view`

```cpp
string s = "belajar cpp";
s.substr(0, 7);          // "belajar" (menyalin, O(n))
s.find("java");          // string::npos kalau tidak ada
s += "!";                // bisa O(n) berulang -> reserve dulu

string_view sv = s;      // pointer + panjang, tanpa salinan
sv.substr(0, 7);         // masih view
```

- `string_view` **tidak memiliki** data. Jangan simpan view dari string sementara:

```cpp
string_view bad = string("abc").substr(0, 2);   // dangling!
```

- Parameter `string_view` aman (hanya dipakai selama pemanggilan).
- `stoi`/`stod` melempar `invalid_argument`/`out_of_range`; `atoi` diam-diam mengembalikan 0.

---

## 6. Template & generic programming

```cpp
template <typename T>
T maks(T a, T b) { return a > b ? a : b; }

template <typename T, size_t N>
void cetak(const array<T, N>& a) {
    for (const auto& x : a) cout << x << " ";
}

// C++20 concepts
template <integral T>
T tambah(T a, T b) { return a + b; }
```

- Template di-instantiate saat dipakai → definisi harus terlihat, jadi taruh di **header**.
- `maks(3, 4.5)` gagal: `T` tidak bisa deduksi konsisten.
- Sebelum menulis template, cek `std::max`, `std::swap`, `std::clamp`, `std::sort`.
- `auto` mengurangi verbositas, tapi jangan menyembunyikan tipe mahal:

```cpp
auto x = v[0];        // SALINAN — mungkin mahal
const auto& y = v[0]; // referensi
```

---

# BAGIAN B — MODERN C++

## 7. RAII

**Resource Acquisition Is Initialization:** resource diambil di constructor, dilepas di destructor. Destructor dipanggil otomatis saat keluar scope — termasuk saat exception.

```cpp
class File {
    FILE* f;
public:
    explicit File(const char* path) : f(fopen(path, "r")) {
        if (!f) throw runtime_error("gagal buka");
    }
    ~File() { if (f) fclose(f); }
    File(const File&) = delete;             // tidak boleh dicopy
    File& operator=(const File&) = delete;
};
```

Tanpa RAII: `fopen` … `return` awal … `throw` … lupa `fclose` → bocor.

Dengan RAII: tidak mungkin lupa, karena tidak ada `close` manual.

---

## 8. Smart pointer

| Pointer | Kepemilikan | Copy | Kapan dipakai |
|---|---|---|---|
| `unique_ptr<T>` | tunggal | tidak (move) | default untuk heap/polimorfisme |
| `shared_ptr<T>` | bersama (ref count) | ya | benar-benar dipakai bersama |
| `weak_ptr<T>` | tidak memiliki | ya | memutus siklus / cache |

```cpp
auto p = make_unique<int>(5);
// auto q = p;              // ERROR
auto q = move(p);           // p jadi null

auto a = make_shared<int>(7);
auto b = a;                 // ref count 2
cout << a.use_count();      // 2
```

**Siklus `shared_ptr` = memory leak:**

```cpp
struct Node {
    shared_ptr<Node> next;   // A -> B dan B -> A
};
```

Solusi: salah satu arah pakai `weak_ptr` dan `lock()`.

---

## 9. Move semantics & Rule of 0/5

```cpp
vector<int> a(1000000);
vector<int> b = a;              // copy: O(n)
vector<int> c = move(a);        // move: O(1), a jadi kosong/unspecified
```

- `std::move` hanyalah **cast ke rvalue**. Tidak memindahkan apa pun sendirian.
- Setelah move, objek tetap **valid tetapi unspecified** — jangan baca nilainya, aman untuk di-assign ulang.
- Move constructor sebaiknya `noexcept`, kalau tidak `vector` memilih copy saat reallokasi (performa turun diam-diam).

**Rule of Zero:** kalau class tidak mengelola resource mentah, jangan tulis destructor/copy/move — biarkan compiler.
**Rule of Five:** kalau menulis salah satu (destructor, copy ctor, copy assign, move ctor, move assign), tulis kelimanya.
**Rule of Three:** versi C++98 (tanpa move).

**Copy elision / RVO:** C++17 menjamin `return Obj(...)` tidak memanggil copy/move sama sekali.

---

## 10. Concurrency dasar

```cpp
#include <thread>
#include <mutex>

int counter = 0;
mutex mtx;

void kerja() {
    for (int i = 0; i < 100000; ++i) {
        lock_guard<mutex> lock(mtx);
        ++counter;
    }
}

int main() {
    thread t1(kerja), t2(kerja);
    t1.join();
    t2.join();
    cout << counter;   // 200000
}
```

- Dua thread menulis variabel yang sama tanpa sinkronisasi = **data race = UB**, bukan sekadar "hasil bisa salah".
- `lock_guard`/`scoped_lock` mengunci dengan aman (RAII).
- `std::thread` wajib `join()` atau `detach()` sebelum destructor, kalau tidak `std::terminate`.
- `atomic<int>` lebih murah untuk counter sederhana.

---

## 11. Undefined behavior & sanitizer

| UB | Contoh |
|---|---|
| signed overflow | `INT_MAX + 1` |
| out-of-bounds | `a[n]` |
| use-after-free | `delete p; *p` |
| nulll deref | `int* p = nullptr; *p` |
| double free | `delete p; delete p;` |
| data race | `++x` dari dua thread |
| bandingkan pointer beda array | `p1 < p2` untuk array berbeda |
| shift ≥ lebar tipe | `1 << 32` pada `int` |

**Unsigned overflow bukan UB** — ia wrap (didefinisikan). Ini perbedaan yang sering jadi soal.

```bash
g++ -fsanitize=address,undefined -g main.cpp && ./a.out
```

Sanitizer menunjuk baris dan jenis pelanggarannya. Jauh lebih murah daripada menebak.

---

## 12. Performa & cache locality

- CPU mengambil memori per **cache line 64 byte**. Data berurutan jauh lebih cepat.
- `vector` hampir selalu mengalahkan `list`, walaupun `list` punya O(1) insert — karena `vector` ramah cache dan tidak melakukan pointer chasing.
- **SoA vs AoS:** kalau hanya butuh satu field dari sejuta struct, simpan field itu di array sendiri.
- `reserve` menghindari reallokasi; `emplace_back` menghindari temporary.
- **Ukur dulu** (`-O2`, profiler, benchmark). Optimasi tanpa pengukuran biasanya memperlambat.

---

## 13. Ringkasan jebakan Level 3–4

1. `m[k]` menyisipkan; `v[i]` tidak mengecek batas.
2. `remove_if` tanpa `erase` tidak mengubah ukuran.
3. `reserve` ≠ `resize`.
4. Iterator hilang setelah reallokasi.
5. `string_view` ke temporary = dangling.
6. `unique_ptr` tidak bisa dicopy; pakai `move`.
7. Siklus `shared_ptr` bocor.
8. `std::move` tidak memindahkan; objek hasil move unspecified.
9. Tanpa `mutex`, `++counter` dari dua thread = UB.
10. `std::sort` tidak stabil; comparator harus strict weak ordering.

---

## Latihan singkat

**1.** `vector<int> v; v.reserve(5); v.push_back(1); cout << v.size() << v.capacity();`
**2.** `map<string,int> m; m["a"]; m["b"]; cout << m.size();`
**3.** `auto p = make_unique<int>(1); auto q = p;` — apa yang terjadi?
**4.** Kapan `shared_ptr` bocor walaupun tidak ada `new` tanpa `delete`?

<details>
<summary>Kunci</summary>

1. `1` dan `5` — reserve hanya capacity.
2. `2` — `operator[]` menyisipkan.
3. Compile error: `unique_ptr` move-only.
4. Saat ada siklus antar `shared_ptr` (A memegang B, B memegang A). Ref count tidak pernah 0.

</details>
