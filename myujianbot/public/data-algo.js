/* Level 2 — Algoritma & Sorting */
window.MODULES.ALGO = {
    code: 'ALGO',
    level: 2,
    name: 'Algoritma & Sorting',
    emoji: '📊',
    color: '#8b5cf6',
    tagline: 'Dari bubble sort sampai quick sort: kompleksitas, stabilitas, dan kapan dipakai.',
    intro: 'Menghafal kode sorting tidak cukup. Yang diuji: bisa menghitung kompleksitas, tahu kapan sebuah algoritma jadi O(n²), dan bisa memilih algoritma berdasarkan kebutuhan (stabil? hemat memori? data hampir terurut?).',
    topics: [
        {
            id: 'big-o',
            title: 'Membaca kompleksitas dari kode',
            kicker: 'Level 2 · 12 menit',
            points: [
                'Loop tunggal yang naik linear → **O(n)**. Loop bersarang penuh → **O(n²)**.',
                'Loop dengan `i *= 2` atau `i /= 2` → **O(log n)**.',
                'Dua loop berurutan **dijumlah**, bukan dikali: O(n) + O(n) = O(n).',
                'Loop bersarang dengan batas `j = i` tetap O(n²) (n + (n-1) + … = n(n+1)/2).',
                'Big-O mengabaikan konstanta: 3n² + 100n + 7 = O(n²).',
            ],
            code: String.raw`// O(n)
for (int i = 0; i < n; ++i) proses(i);

// O(n^2)
for (int i = 0; i < n; ++i)
    for (int j = 0; j < n; ++j) proses(i, j);

// O(log n)
for (int i = 1; i < n; i *= 2) proses(i);

// O(n^2) juga, walau segitiga: n + (n-1) + ... + 1
for (int i = 0; i < n; ++i)
    for (int j = i; j < n; ++j) proses(i, j);`,
            notes: [
                { t: 'info', text: 'Tabel pertumbuhan: n=1.000 → n log n ≈ 10.000, n² = 1.000.000, n³ = 1.000.000.000. Itu sebabnya O(n²) "cukup" untuk n kecil dan bencana untuk n besar.' },
                { t: 'trap', text: 'Rekursi `T(n) = 2T(n/2) + O(n)` (merge sort) menghasilkan O(n log n), bukan O(n²) — ada log n level, masing-masing O(n) kerja.' },
            ],
        },
        {
            id: 'simple-sorts',
            title: 'Tiga sorting sederhana: bubble, selection, insertion',
            kicker: 'Level 2 · 18 menit',
            points: [
                '**Bubble**: bandingkan pasangan bersebelahan, tukar jika salah urutan. `n-1` pass; dengan flag `swapped` jadi O(n) untuk data yang sudah terurut.',
                '**Selection**: cari minimum di sisa array, tukar ke posisi `i`. Jumlah swap paling sedikit (≤ n-1), tapi selalu O(n²) perbandingan.',
                '**Insertion**: ambil `key`, geser elemen yang lebih besar ke kanan, sisipkan. Sangat cepat untuk data hampir terurut; dipakai `std::sort` untuk partisi kecil.',
                'Ketiganya **in-place** dan **stabil** — kecuali selection (swap jarak jauh bisa membalik urutan elemen sama).',
            ],
            code: String.raw`#include <iostream>
#include <vector>
using namespace std;

void bubbleSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; ++i) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; ++j)
            if (a[j] > a[j + 1]) { swap(a[j], a[j + 1]); swapped = true; }
        if (!swapped) break;          // sudah terurut
    }
}

void selectionSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; ++i) {
        int m = i;
        for (int j = i + 1; j < n; ++j)
            if (a[j] < a[m]) m = j;
        if (m != i) swap(a[i], a[m]);
    }
}

void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); ++i) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; --j; }
        a[j + 1] = key;
    }
}

void print(const vector<int>& a) {
    for (size_t i = 0; i < a.size(); ++i) cout << (i ? " " : "") << a[i];
    cout << "\n";
}

int main() {
    vector<int> base = {5, 2, 9, 1, 5, 6};
    auto b = base; bubbleSort(b);      print(b);
    auto s = base; selectionSort(s);   print(s);
    auto i = base; insertionSort(i);   print(i);
}`,
            output: `1 2 5 5 6 9
1 2 5 5 6 9
1 2 5 5 6 9`,
            table: {
                head: ['Algoritma', 'Best', 'Average', 'Worst', 'Swap', 'Stabil'],
                rows: [
                    ['Bubble', 'O(n)', 'O(n²)', 'O(n²)', 'O(n²)', 'ya'],
                    ['Selection', 'O(n²)', 'O(n²)', 'O(n²)', 'O(n)', 'tidak'],
                    ['Insertion', 'O(n)', 'O(n²)', 'O(n²)', 'O(n²)', 'ya'],
                ],
            },
            notes: [
                { t: 'trap', text: 'Bubble sort dengan flag `swapped` punya best case O(n), bukan O(n²). Soal sering menanyakan "berapa perbandingan untuk array yang sudah terurut" — jawabannya n-1.' },
                { t: 'best', text: 'Di produksi jangan pakai ketiganya untuk data besar; pakai `std::sort`. Tapi insertion sort tetap relevan sebagai optimasi untuk array kecil.' },
            ],
        },
        {
            id: 'merge-sort',
            title: 'Merge sort: divide and conquer yang stabil',
            kicker: 'Level 2 · 18 menit',
            points: [
                'Bagi array jadi dua, urutkan rekursif, lalu **merge** dua bagian terurut dengan dua pointer.',
                'Relasi rekurens `T(n) = 2T(n/2) + O(n)` → **O(n log n)** di semua kasus (best = average = worst).',
                'Butuh array bantu O(n) — jadi **bukan in-place**.',
                '**Stabil** jika saat merge kamu memilih elemen kiri ketika nilainya sama (`<=`).',
                'Cocok untuk linked list (merge tanpa alokasi tambahan) dan external sort (data tak muat RAM).',
            ],
            code: String.raw`#include <iostream>
#include <vector>
using namespace std;

void mergeSort(vector<int>& a, int l, int r) {
    if (l >= r) return;                       // base case: 0/1 elemen
    int m = l + (r - l) / 2;                  // hindari overflow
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

int main() {
    vector<int> a = {38, 27, 43, 3, 9, 82, 10};
    mergeSort(a, 0, a.size() - 1);
    for (int x : a) cout << x << " ";         // 3 9 10 27 38 43 82
}`,
            output: `3 9 10 27 38 43 82`,
            notes: [
                { t: 'trap', text: 'Merge sort bukan in-place: kompleksitas ruang O(n) (plus O(log n) stack rekursi). Soal sering menanyakan "space complexity" dan jawaban O(1) itu salah.' },
                { t: 'info', text: 'Contoh merge: [3,27,38,43] + [9,10,82] → bandingkan 3 vs 9 → 3; 27 vs 9 → 9; 27 vs 10 → 10; 27 vs 82 → 27; 38 vs 82 → 38; 43 vs 82 → 43; sisa 82.' },
            ],
        },
        {
            id: 'quick-sort',
            title: 'Quick sort: cepat, tapi punya kasus terburuk O(n²)',
            kicker: 'Level 2 · 20 menit',
            points: [
                'Pilih pivot, partisi (kecil di kiri, besar di kanan), lalu rekursi ke kedua sisi. Pivot berada di posisi finalnya.',
                'Partisi **Lomuto** memakai pivot elemen terakhir dan indeks `i` sebagai batas elemen kecil.',
                'Worst case **O(n²)** saat partisi sangat tidak seimbang — misalnya array sudah terurut + pivot selalu ujung.',
                'Rata-rata O(n log n), in-place (O(log n) stack), tapi **tidak stabil**.',
                'Penyebab "quick sort saya lambat": pivot ujung pada data terurut. Solusi: pivot acak / median-of-three / introsort.',
            ],
            code: String.raw`#include <iostream>
#include <vector>
using namespace std;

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
    return i + 1;                  // posisi final pivot
}

void quickSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partitionLomuto(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}

int main() {
    vector<int> a = {5, 2, 9, 1, 5, 6};
    quickSort(a, 0, a.size() - 1);
    for (int x : a) cout << x << " ";   // 1 2 5 5 6 9
}`,
            output: `1 2 5 5 6 9`,
            notes: [
                { t: 'trap', text: 'Quick sort dengan pivot ujung pada array **sudah terurut** melakukan partisi 0 vs n-1 setiap level → rekursi sedalam n → O(n²) dan berisiko stack overflow.' },
                { t: 'best', text: 'Di C++ cukup `std::sort` (introsort: quick + heap + insertion, worst case O(n log n)). Butuh stabil? `std::stable_sort`.' },
            ],
        },
        {
            id: 'perbandingan',
            title: 'Memilih algoritma: tabel & use case',
            kicker: 'Level 2 · 12 menit',
            points: [
                'Tidak ada "algoritma terbaik". Pilih berdasarkan: ukuran data, apakah data hampir terurut, butuh stabil atau tidak, dan seberapa mahal memori.',
                'Data kecil (n < 20) → insertion sort sering paling cepat karena overhead rekursi minim.',
                'Butuh stabil untuk data besar → merge sort / `stable_sort`.',
                'Butuh in-place dan cepat → quick sort / `std::sort`.',
                'Data terurut sebagian besar → insertion sort hampir O(n).',
            ],
            table: {
                head: ['Algoritma', 'Best', 'Average', 'Worst', 'Ruang', 'Stabil', 'Kapan dipakai'],
                rows: [
                    ['Bubble', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'ya', 'belajar / deteksi terurut'],
                    ['Selection', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 'tidak', 'swap mahal (EEPROM)'],
                    ['Insertion', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'ya', 'n kecil, hampir terurut'],
                    ['Merge', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'ya', 'butuh stabil, linked list, external'],
                    ['Quick', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)', 'tidak', 'general purpose in-memory'],
                    ['Heap', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)', 'tidak', 'butuh worst-case + in-place'],
                    ['Counting', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'O(k)', 'ya', 'integer dengan rentang kecil'],
                ],
            },
            code: String.raw`#include <algorithm>
#include <string>
#include <vector>
using namespace std;

struct Siswa { string nama; int nilai; };

int main() {
    vector<int> v = {5, 2, 9, 1};

    sort(v.begin(), v.end());                    // ascending, introsort
    sort(v.begin(), v.end(), greater<int>());    // descending
    stable_sort(v.begin(), v.end());             // stabil, O(n log n) + O(n)

    vector<Siswa> s = {{"Ani", 80}, {"Budi", 90}, {"Cici", 80}};
    sort(s.begin(), s.end(), [](const Siswa& a, const Siswa& b) {
        return a.nilai > b.nilai;                // descending
    });
    // comparator WAJIB strict weak ordering: jangan pakai <=
}`,
            notes: [
                { t: 'trap', text: 'Comparator `a.nilai <= b.nilai` melanggar strict weak ordering dan bisa membuat `std::sort` membaca di luar batas (crash). Selalu pakai `<` atau `>`.' },
                { t: 'best', text: '`std::sort` tidak stabil. Kalau dua elemen dengan nilai sama harus mempertahankan urutan input, pakai `std::stable_sort`.' },
            ],
        },
        {
            id: 'binary-search',
            title: 'Binary search: kekuatan data terurut',
            kicker: 'Level 2 · 10 menit',
            points: [
                'Syarat mutlak: data **sudah terurut**. Kalau tidak, hasilnya tidak bisa dipercaya.',
                'Setiap langkah membuang separuh ruang → O(log n), 1.000.000 data ≈ 20 perbandingan.',
                'Hitung `mid = lo + (hi - lo) / 2`, bukan `(lo + hi) / 2` (overflow int).',
                'Di STL: `lower_bound`/`upper_bound`/`binary_search` di `<algorithm>`.',
            ],
            code: String.raw`int binarySearch(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target)  lo = mid + 1;
        else                  hi = mid - 1;
    }
    return -1;                       // tidak ditemukan
}`,
            notes: [
                { t: 'trap', text: 'Kondisi `lo < hi` vs `lo <= hi` menentukan apakah elemen terakhir dicek. Untuk pencarian nilai eksak, gunakan `lo <= hi`.' },
                { t: 'info', text: 'Sorting + binary search = O(n log n + log n) per banyak pencarian. Kalau hanya satu pencarian, linear scan O(n) lebih murah daripada sorting.' },
            ],
        },
    ],
};
