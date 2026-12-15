/* Bank soal kuis — semua output sudah diverifikasi dengan g++ 12 / C++17 */
window.QUIZ = [
    /* ---------------- LEVEL 1 ---------------- */
    {
        id: 'q-div',
        module: 'DASAR',
        level: 1,
        difficulty: 1,
        code: `int a = 7, b = 2;
cout << a / b << " " << a / 2.0;`,
        q: 'Apa output-nya?',
        options: { A: '3 3.5', B: '3.5 3.5', C: '3 3', D: '3.5 3' },
        answer: 'A',
        explain: [
            '`a / b` bertipe int karena kedua operand int → pembagian integer, hasil 3 (dipotong, bukan dibulatkan).',
            '`a / 2.0` memaksa konversi `a` ke double → 3.5.',
        ],
    },
    {
        id: 'q-ref',
        module: 'DASAR',
        level: 1,
        difficulty: 1,
        code: `void f(int x)  { x = 5; }
void g(int& x) { x = 5; }

int main() {
    int a = 1;
    f(a);
    g(a);
    cout << a;
}`,
        q: 'Apa yang tercetak?',
        options: { A: '1', B: '5', C: '6', D: 'compile error' },
        answer: 'B',
        explain: [
            '`f(a)` menerima salinan → `a` tetap 1.',
            '`g(a)` menerima referensi (alias objek yang sama) → `a` menjadi 5.',
        ],
    },
    {
        id: 'q-unsigned-loop',
        module: 'DASAR',
        level: 2,
        difficulty: 3,
        code: `for (unsigned int i = 2; i < 5; --i)
    cout << i << " ";`,
        q: 'Apa yang terjadi?',
        options: {
            A: 'Mencetak 2 1 0 lalu berhenti',
            B: 'Infinite loop (setelah 0 wrap ke 4294967295)',
            C: 'Tidak mencetak apa pun',
            D: 'Compile error',
        },
        answer: 'B',
        explain: [
            '`i` unsigned: saat `i == 0`, `--i` menghasilkan wrap ke `UINT_MAX` (4294967295).',
            'Kondisi `i < 5` tetap benar, jadi loop berjalan terus — bukan berhenti di 0.',
        ],
    },
    {
        id: 'q-static',
        module: 'DASAR',
        level: 2,
        difficulty: 2,
        code: `int f() {
    static int x = 0;
    ++x;
    return x;
}

int main() {
    f();
    f();
    cout << f();
}`,
        q: 'Apa output-nya?',
        options: { A: '1', B: '2', C: '3', D: '0' },
        answer: 'C',
        explain: [
            '`static` lokal diinisialisasi sekali dan hidup sampai program selesai.',
            'Pemanggilan pertama → 1, kedua → 2, ketiga → 3.',
        ],
    },

    /* ---------------- LEVEL 2: POINTER ---------------- */
    {
        id: 'q-ptr-param',
        module: 'MEMORI',
        level: 2,
        difficulty: 3,
        code: `void maju(int* p) { p += 2; }

int main() {
    int a[4] = {1, 2, 3, 4};
    int* p = a;
    maju(p);
    cout << *p;
}`,
        q: 'Apa yang tercetak?',
        options: { A: '1', B: '3', C: 'alamat memori', D: '4' },
        answer: 'A',
        explain: [
            'Pointer dikirim **by value**: `p` di dalam fungsi adalah salinan.',
            '`p += 2` hanya menggeser salinan; pointer di `main` tetap menunjuk `a[0]`.',
            'Agar berubah, parameter harus `int*&` atau `int**`.',
        ],
    },
    {
        id: 'q-star-plus',
        module: 'MEMORI',
        level: 2,
        difficulty: 3,
        code: `int a[3] = {10, 20, 30};
cout << *a + 1 << " " << *(a + 1);`,
        q: 'Apa output-nya?',
        options: { A: '11 20', B: '10 20', C: '11 11', D: '10 11' },
        answer: 'A',
        explain: [
            '`*a` = `a[0]` = 10, lalu `+ 1` → 11. Precedence `*` lebih tinggi dari `+`.',
            '`*(a + 1)` = `a[1]` = 20.',
        ],
    },
    {
        id: 'q-oob',
        module: 'MEMORI',
        level: 3,
        difficulty: 3,
        code: `int a[3] = {1, 2, 3};
cout << a[3];`,
        q: 'Apa jaminan output-nya?',
        options: {
            A: 'Selalu 0',
            B: 'Selalu nilai elemen terakhir (3)',
            C: 'Tidak ada jaminan — undefined behavior',
            D: 'Compile error',
        },
        answer: 'C',
        explain: [
            'Indeks sah 0..2. `a[3]` membaca di luar array → UB.',
            'Bisa mencetak 0, angka acak, atau crash — tidak ada jawaban pasti. Di ujian, pilih "undefined behavior".',
        ],
    },
    {
        id: 'q-sizeof-str',
        module: 'MEMORI',
        level: 2,
        difficulty: 2,
        code: `char s[] = "C++";
cout << sizeof(s) << " " << strlen(s);`,
        q: 'Apa output-nya?',
        options: { A: '3 3', B: '4 3', C: '4 4', D: '8 3' },
        answer: 'B',
        explain: [
            '`sizeof(s)` menghitung seluruh array termasuk `\\0` → 4 byte.',
            '`strlen` menghitung karakter sebelum `\\0` → 3.',
        ],
    },
    {
        id: 'q-ptr-arith',
        module: 'MEMORI',
        level: 2,
        difficulty: 2,
        code: `int a[5] = {1, 2, 3, 4, 5};
int* p = a + 4;
cout << *p << " " << p - a;`,
        q: 'Apa output-nya?',
        options: { A: '5 4', B: '5 16', C: '4 4', D: '1 0' },
        answer: 'A',
        explain: [
            '`a + 4` menunjuk elemen indeks 4 → nilainya 5.',
            '`p - a` menghasilkan selisih **elemen** (bukan byte) → 4.',
        ],
    },
    {
        id: 'q-delete',
        module: 'MEMORI',
        level: 3,
        difficulty: 3,
        code: `int* p = new int[5];
delete p;`,
        q: 'Apa masalah kode ini?',
        options: {
            A: 'Tidak ada masalah',
            B: 'Harus `delete[] p;` — mismatch = undefined behavior',
            C: '`new int[5]` mengembalikan nullptr',
            D: 'Seharusnya `free(p)`',
        },
        answer: 'B',
        explain: [
            'Alokasi `new[]` wajib dibebaskan dengan `delete[]`.',
            'Mencampur `new[]` dengan `delete` adalah UB (bisa merusak heap).',
        ],
    },

    /* ---------------- LEVEL 2: ALGORITMA ---------------- */
    {
        id: 'q-bubble-best',
        module: 'ALGO',
        level: 2,
        difficulty: 3,
        code: `void bubble(int a[], int n) {
    for (int i = 0; i < n - 1; ++i) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; ++j)
            if (a[j] > a[j + 1]) { swap(a[j], a[j + 1]); swapped = true; }
        if (!swapped) break;
    }
}
// dipanggil dengan array 5 elemen yang SUDAH terurut`,
        q: 'Berapa perbandingan yang dilakukan?',
        options: { A: '4', B: '10', C: '20', D: '0' },
        answer: 'A',
        explain: [
            'Pass pertama membandingkan 4 pasangan, tidak ada swap.',
            '`swapped` tetap false → `break`. Total 4 perbandingan → best case O(n).',
        ],
    },
    {
        id: 'q-merge-space',
        module: 'ALGO',
        level: 3,
        difficulty: 2,
        code: `void mergeSort(vector<int>& a, int l, int r);`,
        q: 'Kompleksitas waktu dan ruang tambahan merge sort adalah…',
        options: {
            A: 'Waktu O(n log n), ruang O(n)',
            B: 'Waktu O(n log n), ruang O(1)',
            C: 'Waktu O(n²), ruang O(n)',
            D: 'Waktu O(n), ruang O(log n)',
        },
        answer: 'A',
        explain: [
            'Ada log n level rekursi, tiap level total kerja O(n) untuk merge → O(n log n).',
            'Butuh array bantu sebesar n saat merge → O(n). Karena itu merge sort bukan in-place.',
        ],
    },
    {
        id: 'q-quick-worst',
        module: 'ALGO',
        level: 3,
        difficulty: 4,
        code: `int partitionLomuto(vector<int>& a, int lo, int hi) {
    int pivot = a[hi];
    int i = lo - 1;
    for (int j = lo; j < hi; ++j)
        if (a[j] <= pivot) swap(a[++i], a[j]);
    swap(a[i + 1], a[hi]);
    return i + 1;
}
// quickSort dipanggil pada array yang sudah terurut menaik`,
        q: 'Apa yang terjadi pada array yang sudah terurut?',
        options: {
            A: 'Tetap O(n log n) karena partisi seimbang',
            B: 'Menjadi O(n²) karena partisi selalu 0 vs n-1',
            C: 'Menjadi O(n) karena tidak ada swap',
            D: 'Tidak bisa mengurutkan array terurut',
        },
        answer: 'B',
        explain: [
            'Pivot = elemen terakhir = nilai terbesar. Semua elemen lain lebih kecil, jadi partisi menghasilkan 0 elemen di kiri dan n-1 di kanan.',
            'Rekursi sedalam n dengan kerja O(n) per level → O(n²). Solusi: pivot acak atau median-of-three.',
        ],
    },
    {
        id: 'q-stable',
        module: 'ALGO',
        level: 2,
        difficulty: 2,
        code: `// sort array of struct {string nama; int nilai;}
// dua siswa punya nilai sama, urutan input harus dipertahankan`,
        q: 'Algoritma mana yang menjamin urutan tersebut?',
        options: {
            A: 'Quick sort',
            B: 'Selection sort',
            C: 'Merge sort',
            D: 'Heap sort',
        },
        answer: 'C',
        explain: [
            'Merge sort stabil karena saat merge, elemen kiri dipilih ketika nilainya sama (`<=`).',
            'Quick, selection, dan heap sort tidak stabil — urutan elemen berkunci sama bisa berubah.',
        ],
    },
    {
        id: 'q-log-loop',
        module: 'ALGO',
        level: 2,
        difficulty: 2,
        code: `for (int i = 1; i < n; i *= 3)
    cout << i << " ";`,
        q: 'Kompleksitas loop ini adalah…',
        options: { A: 'O(n)', B: 'O(log n)', C: 'O(n log n)', D: 'O(n²)' },
        answer: 'B',
        explain: [
            '`i` berkembang 1, 3, 9, 27, … (3^k). Loop berhenti saat 3^k ≥ n → k ≈ log₃ n.',
            'Basis logaritma tidak ditulis dalam Big-O: O(log n).',
        ],
    },

    /* ---------------- LEVEL 3: STL ---------------- */
    {
        id: 'q-map-size',
        module: 'STL',
        level: 3,
        difficulty: 3,
        code: `map<string, int> m;
if (m["apel"] == 0) { /* ... */ }
cout << m.size();`,
        q: 'Apa output-nya?',
        options: { A: '0', B: '1', C: 'compile error', D: 'tidak bisa ditentukan' },
        answer: 'B',
        explain: [
            '`m["apel"]` pada map **menyisipkan** pasangan baru dengan nilai default 0 bila belum ada.',
            'Setelah ekspresi itu, map punya 1 elemen → `size()` = 1.',
        ],
    },
    {
        id: 'q-vector-cap',
        module: 'STL',
        level: 3,
        difficulty: 3,
        code: `vector<int> v;
v.reserve(10);
for (int i = 0; i < 5; ++i) v.push_back(i);
cout << v.size() << " " << v.capacity();`,
        q: 'Apa output-nya?',
        options: { A: '5 8', B: '5 10', C: '10 10', D: '5 5' },
        answer: 'B',
        explain: [
            '`size()` = jumlah elemen sebenarnya = 5.',
            '`reserve(10)` menaikkan capacity ke 10 dan belum ada reallokasi karena 5 ≤ 10.',
        ],
    },
    {
        id: 'q-remove-erase',
        module: 'STL',
        level: 3,
        difficulty: 4,
        code: `vector<int> v = {1, 2, 3, 4, 5};
remove_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; });
cout << v.size();`,
        q: 'Apa output-nya?',
        options: { A: '3', B: '5', C: '2', D: '0' },
        answer: 'B',
        explain: [
            '`remove_if` hanya memindahkan elemen yang tidak memenuhi ke depan dan mengembalikan iterator baru.',
            'Ia **tidak** mengubah ukuran container. Tanpa `erase`, `v.size()` tetap 5.',
        ],
    },

    /* ---------------- LEVEL 4: MODERN ---------------- */
    {
        id: 'q-unique-copy',
        module: 'MODERN',
        level: 4,
        difficulty: 2,
        code: `auto a = make_unique<int>(5);
auto b = a;`,
        q: 'Apa yang terjadi?',
        options: {
            A: 'Kedua pointer menunjuk objek yang sama',
            B: 'Compile error — unique_ptr tidak bisa dicopy',
            C: 'Terjadi memory leak',
            D: '`b` bernilai nullptr',
        },
        answer: 'B',
        explain: [
            '`unique_ptr` bersifat move-only; copy constructor dihapus (`= delete`).',
            'Kepemilikan harus dipindah eksplisit: `auto b = std::move(a);`.',
        ],
    },
    {
        id: 'q-shared-cycle',
        module: 'MODERN',
        level: 4,
        difficulty: 4,
        code: `struct Node {
    shared_ptr<Node> next;
};
auto a = make_shared<Node>();
auto b = make_shared<Node>();
a->next = b;
b->next = a;
// a dan b keluar scope`,
        q: 'Apa yang terjadi pada memori?',
        options: {
            A: 'Dibebaskan normal',
            B: 'Bocor karena reference count tidak pernah 0',
            C: 'Compile error',
            D: 'Double free',
        },
        answer: 'B',
        explain: [
            '`a->next` memegang `b`, `b->next` memegang `a`: siklus reference count.',
            'Saat variabel keluar scope, tiap objek masih punya count 1 → tidak pernah dihapus. Putuskan dengan `weak_ptr` pada salah satu arah.',
        ],
    },
];
