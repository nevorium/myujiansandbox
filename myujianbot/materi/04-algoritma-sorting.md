# Algoritma & Sorting — dari bubble sampai quick sort

> Target: bisa memilih algoritma berdasarkan kebutuhan, menghitung kompleksitasnya, dan men-trace isi array setelah beberapa langkah.

---

## 1. Kompleksitas: cara cepat membacanya

| Pola kode | Kompleksitas |
|---|---|
| satu loop 0..n | O(n) |
| dua loop bersarang penuh | O(n²) |
| `for (i = 1; i < n; i *= 2)` | O(log n) |
| loop luar n, loop dalam log n | O(n log n) |
| dua loop berurutan | O(n) + O(n) = O(n) |
| loop dalam `j = i` | O(n²) (n(n+1)/2) |
| rekursi `T(n) = 2T(n/2) + O(n)` | O(n log n) |

Pertumbuhan untuk n = 1.000.000:

| Kompleksitas | Operasi kira-kira | Waktu (asumsi 10⁸ ops/detik) |
|---|---|---|
| O(log n) | 20 | instan |
| O(n) | 1.000.000 | 0,01 s |
| O(n log n) | 20.000.000 | 0,2 s |
| O(n²) | 10¹² | **± 3 jam** |
| O(n³) | 10¹⁸ | berhari-hari |

**Kesimpulan:** O(n²) hanya untuk n kecil atau data hampir terurut (insertion sort).

---

## 2. Bubble sort

**Ide:** bandingkan pasangan bersebelahan; tukar jika salah urutan. Setelah satu pass, elemen terbesar "menggelembung" ke ujung.

```cpp
void bubbleSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; ++i) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; ++j) {
            if (a[j] > a[j + 1]) {
                swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;        // sudah terurut -> berhenti
    }
}
```

**Trace `{5, 2, 9, 1}`:**

| Pass | Proses | Hasil |
|---|---|---|
| 1 | (5,2) tukar, (5,9) tetap, (9,1) tukar | `2 5 1 9` |
| 2 | (2,5) tetap, (5,1) tukar | `2 1 5 9` |
| 3 | (2,1) tukar | `1 2 5 9` |

| Best | Average | Worst | Ruang | Stabil | In-place |
|---|---|---|---|---|---|
| O(n) *(dengan flag)* | O(n²) | O(n²) | O(1) | ya | ya |

**Use case:** hampir tidak ada di produksi. Nilainya: mengajarkan pertukaran, dan mendeteksi "apakah array sudah terurut" dalam satu pass.

**Jebakan ujian:** tanpa `swapped`, best case tetap O(n²). Dengan `swapped`, array terurut n elemen butuh **n-1 perbandingan**.

---

## 3. Selection sort

**Ide:** cari minimum di sisa array, tukar ke posisi `i`. Jumlah swap paling sedikit.

```cpp
void selectionSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; ++i) {
        int m = i;
        for (int j = i + 1; j < n; ++j)
            if (a[j] < a[m]) m = j;
        if (m != i) swap(a[i], a[m]);
    }
}
```

**Trace `{5, 2, 9, 1}`:**

| i | Minimum ditemukan | Setelah swap |
|---|---|---|
| 0 | 1 (indeks 3) | `1 2 9 5` |
| 1 | 2 (indeks 1) | `1 2 9 5` |
| 2 | 5 (indeks 3) | `1 2 5 9` |

| Best | Average | Worst | Ruang | Stabil | In-place |
|---|---|---|---|---|---|
| O(n²) | O(n²) | O(n²) | O(1) | **tidak** | ya |

**Use case:** ketika **menulis** jauh lebih mahal daripada membaca (flash memory/EEPROM): maksimal n-1 swap. Juga untuk n sangat kecil.

**Kenapa tidak stabil:** swap jarak jauh bisa memindahkan elemen berkunci sama melewati kembarannya.

---

## 4. Insertion sort

**Ide:** seperti mengurutkan kartu di tangan. Ambil `key`, geser elemen yang lebih besar, sisipkan.

```cpp
void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); ++i) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            --j;
        }
        a[j + 1] = key;
    }
}
```

**Trace `{5, 2, 4}`:**

| i | key | Proses | Hasil |
|---|---|---|---|
| 1 | 2 | 5 > 2 geser | `2 5 4` |
| 2 | 4 | 5 > 4 geser; 2 ≤ 4 berhenti | `2 4 5` |

| Best | Average | Worst | Ruang | Stabil | In-place |
|---|---|---|---|---|---|
| O(n) | O(n²) | O(n²) | O(1) | ya | ya |

**Use case:** data **hampir terurut**, n kecil, atau data datang streaming (bisa disisipkan sambil jalan). `std::sort` memakai insertion sort untuk partisi < ~16 elemen.

**Kenapa best case O(n):** jika sudah terurut, `while` langsung gagal di perbandingan pertama → n-1 perbandingan, tanpa pergeseran.

---

## 5. Merge sort

**Ide:** bagi dua, urutkan masing-masing, lalu gabungkan (merge) dua bagian terurut.

```cpp
void mergeSort(vector<int>& a, int l, int r) {
    if (l >= r) return;                    // 0/1 elemen sudah terurut
    int m = l + (r - l) / 2;               // hindari overflow
    mergeSort(a, l, m);
    mergeSort(a, m + 1, r);

    vector<int> tmp;
    tmp.reserve(r - l + 1);
    int i = l, j = m + 1;
    while (i <= m && j <= r)
        tmp.push_back(a[i] <= a[j] ? a[i++] : a[j++]);   // <= -> stabil
    while (i <= m) tmp.push_back(a[i++]);
    while (j <= r) tmp.push_back(a[j++]);

    for (int k = 0; k < (int)tmp.size(); ++k) a[l + k] = tmp[k];
}

// panggil: mergeSort(a, 0, a.size() - 1);
```

**Trace `{38, 27, 43, 3, 9, 82, 10}`:**

```
[38 27 43 3] [9 82 10]
 ├─ [38 27] → [27 38]      ├─ [9 82] → [9 82]
 ├─ [43 3]  → [3 43]       └─ [10]    → [10]
 └─ merge → [3 27 38 43]   └─ merge → [9 10 82]

merge akhir:
3 vs 9   -> 3
27 vs 9  -> 9
27 vs 10 -> 10
27 vs 82 -> 27
38 vs 82 -> 38
43 vs 82 -> 43
sisa     -> 82
hasil: 3 9 10 27 38 43 82
```

| Best | Average | Worst | Ruang | Stabil | In-place |
|---|---|---|---|---|---|
| O(n log n) | O(n log n) | O(n log n) | **O(n)** | ya | tidak |

**Kenapa O(n log n):** ada log₂ n level pembagian; setiap level total kerja merge = n.

**Use case:** butuh **stabilitas**, mengurutkan **linked list** (merge tanpa alokasi tambahan), **external sort** (data tidak muat di RAM), dan sorting paralel.

**Jebakan:** merge sort **bukan** in-place. Menjawab O(1) untuk ruang adalah salah.

---

## 6. Quick sort

**Ide:** pilih pivot, partisi (kecil kiri, besar kanan), lalu rekursi. Setelah partisi, pivot ada di posisi finalnya.

### Partisi Lomuto

```cpp
int partitionLomuto(vector<int>& a, int lo, int hi) {
    int pivot = a[hi];
    int i = lo - 1;
    for (int j = lo; j < hi; ++j) {
        if (a[j] <= pivot) {
            ++i;
            swap(a[i], a[j]);
        }
    }
    swap(a[i + 1], a[hi]);
    return i + 1;
}

void quickSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partitionLomuto(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}
```

**Trace partisi `{5, 2, 9, 1, 5, 6}`, pivot 6 (indeks 5):**

| j | a[j] | ≤ 6? | Aksi | Array |
|---|---|---|---|---|
| 0 | 5 | ya | i=0, swap(0,0) | `5 2 9 1 5 6` |
| 1 | 2 | ya | i=1, swap(1,1) | `5 2 9 1 5 6` |
| 2 | 9 | tidak | — | `5 2 9 1 5 6` |
| 3 | 1 | ya | i=2, swap(2,3) | `5 2 1 9 5 6` |
| 4 | 5 | ya | i=3, swap(3,4) | `5 2 1 5 9 6` |
| — | — | — | swap(i+1=4, hi=5) | `5 2 1 5 6 9` |

Pivot 6 berakhir di indeks 4 (posisi final). Rekursi kiri `{5,2,1,5}`, kanan `{9}`.

| Best | Average | Worst | Ruang | Stabil | In-place |
|---|---|---|---|---|---|
| O(n log n) | O(n log n) | **O(n²)** | O(log n) stack | tidak | ya |

**Kapan jadi O(n²):** partisi sangat tidak seimbang. Kasus klasik: **array sudah terurut + pivot selalu elemen terakhir/pertama**. Setiap level memotong 0 vs n-1 → rekursi sedalam n → O(n²), dan bisa stack overflow.

**Solusi:**
- Pivot acak (`swap(a[hi], a[lo + rand() % (hi-lo+1)])`).
- **Median-of-three** (pertama, tengah, terakhir).
- **Introsort**: quick sort + heap sort saat rekursi terlalu dalam + insertion sort untuk partisi kecil. Inilah `std::sort`.

**Partisi Hoare** (alternatif): dua pointer bergerak dari ujung, berhenti saat menemukan pasangan salah, lalu tukar. Lebih sedikit swap dan lebih baik untuk data duplikat, tapi lebih mudah salah tulis.

---

## 7. Tabel perbandingan lengkap

| Algoritma | Best | Average | Worst | Ruang | Stabil | In-place | Catatan |
|---|---|---|---|---|---|---|---|
| Bubble | O(n) | O(n²) | O(n²) | O(1) | ya | ya | hanya untuk belajar |
| Selection | O(n²) | O(n²) | O(n²) | O(1) | tidak | ya | swap paling sedikit |
| Insertion | O(n) | O(n²) | O(n²) | O(1) | ya | ya | n kecil / hampir terurut |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) | ya | tidak | stabil, linked list, external |
| Quick | O(n log n) | O(n log n) | O(n²) | O(log n) | tidak | ya | cepat, cache-friendly |
| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) | tidak | ya | worst-case terjamin |
| Counting | O(n+k) | O(n+k) | O(n+k) | O(k) | ya | tidak | integer, rentang kecil |
| Radix | O(d(n+k)) | O(d(n+k)) | O(d(n+k)) | O(n+k) | ya | tidak | angka/string panjang tetap |

**Cara memilih:**

1. Butuh **stabil**? → merge sort / `std::stable_sort`.
2. Butuh **in-place** + cepat? → quick sort / `std::sort`.
3. Butuh **worst-case terjamin** + in-place? → heap sort.
4. Data **hampir terurut**? → insertion sort.
5. Bilangan bulat **rentang kecil**? → counting sort.
6. **Ragu**? → `std::sort`. Kecuali ada alasan kuat, jangan menulis sorting sendiri.

---

## 8. `std::sort` dan comparator

```cpp
#include <algorithm>
#include <vector>
using namespace std;

vector<int> v = {5, 2, 9, 1};
sort(v.begin(), v.end());                    // naik
sort(v.begin(), v.end(), greater<int>());    // turun
stable_sort(v.begin(), v.end());             // stabil

struct Siswa { string nama; int nilai; };
vector<Siswa> s;
sort(s.begin(), s.end(), [](const Siswa& a, const Siswa& b) {
    if (a.nilai != b.nilai) return a.nilai > b.nilai;  // nilai turun
    return a.nama < b.nama;                            // nama naik
});
```

**Aturan comparator:** harus **strict weak ordering** — `comp(a, a)` harus `false`, dan `comp(a,b) && comp(b,a)` tidak boleh keduanya true.

```cpp
sort(v.begin(), v.end(), [](int a, int b) { return a <= b; });  // SALAH
```

Comparator `<=` melanggar aturan dan bisa membuat `std::sort` mengakses di luar batas (crash). Selalu `<` atau `>`.

**Stabilitas:** `std::sort` **tidak** stabil dan worst-case-nya O(n log n) (introsort). `std::stable_sort` stabil dengan biaya memori O(n).

---

## 9. Binary search (bonus yang selalu keluar)

```cpp
int binarySearch(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;    // hindari overflow
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
```

- Syarat: **terurut**.
- O(log n): 1.000.000 elemen ≈ 20 perbandingan.
- `lo <= hi` untuk pencarian eksak; `lo < hi` untuk mencari posisi sisip (`lower_bound`).
- STL: `binary_search`, `lower_bound` (elemen pertama ≥), `upper_bound` (elemen pertama >).

**Jebakan:** `int mid = (lo + hi) / 2` bisa overflow untuk `lo`, `hi` besar. Selalu `lo + (hi - lo) / 2`.

---

## 10. Latihan

**1.** Array `{5, 1, 4, 2, 8}` diurutkan dengan **bubble sort** (dengan flag). Berapa perbandingan pada pass pertama?

**2.** `{3, 1, 2}` diurutkan dengan **quick sort** pivot Lomuto = elemen terakhir. Tulis isi array setelah partisi pertama dan indeks final pivot.

**3.** Kapan **insertion sort** mengalahkan **merge sort** secara praktis, walaupun kompleksitas asimtotiknya lebih buruk?

<details>
<summary>Kunci</summary>

**1.** 4 perbandingan: (5,1) tukar → `1 5 4 2 8`; (5,4) tukar → `1 4 5 2 8`; (5,2) tukar → `1 4 2 5 8`; (5,8) tetap.

**2.** Pivot 2, lo=0, hi=2. j=0: 3 ≤ 2? tidak. j=1: 1 ≤ 2 ya → i=0, swap(0,1) → `1 3 2`. Lalu swap(i+1=1, hi=2) → `1 2 3`. Pivot 2 di indeks 1.

**3.** Saat n kecil (≤ ~20–50), data hampir terurut, atau data datang streaming. Konstanta insertion sort jauh lebih kecil (tanpa rekursi dan alokasi array bantu), sehingga untuk n kecil ia lebih cepat walau Big-O-nya "lebih buruk". `std::sort` sendiri memakai insertion sort untuk partisi kecil.

</details>

---

## Rangkuman

- Sorting sederhana O(n²): bubble (belajar), selection (hemat swap), insertion (n kecil/hampir terurut).
- Merge: stabil, O(n log n) semua kasus, butuh O(n) ruang.
- Quick: cepat rata-rata, O(n²) di kasus buruk, tidak stabil, in-place.
- `std::sort` = introsort; `std::stable_sort` kalau butuh stabilitas.
- Comparator wajib strict weak ordering (`<` / `>`, bukan `<=`).
- Binary search butuh data terurut, O(log n).
