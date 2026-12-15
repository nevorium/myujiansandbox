/* ============================================================
   MyUjianBot — data kurikulum
   Dimuat sebelum app.js. Modul dipecah ke beberapa file:
   data-dasar.js, data-memori.js, data-algo.js, data-stl.js,
   data-modern.js, data-quiz.js
   ============================================================ */

window.MODULES = {};
window.QUIZ = [];

window.LEVELS = [
    {
        id: 1,
        slug: 'fondasi',
        name: 'Level 1 · Fondasi',
        tagline: 'Bisa menulis program C++ yang benar sebelum menulis yang pintar.',
        desc: 'Syntax, tipe data, referensi, fungsi, scope. Semua jebakan level ini muncul di soal ujian karena dianggap "terlalu gampang" — justru di situ nilainya hilang.',
        modules: ['DASAR'],
    },
    {
        id: 2,
        slug: 'memori',
        name: 'Level 2 · Memori & Algoritma',
        tagline: 'Pointer, array, dan cara komputer benar-benar mengurutkan data.',
        desc: 'Inti ujian C/C++. Pointer arithmetic, array decay, alamat vs nilai, lalu sorting dari yang sederhana sampai divide-and-conquer.',
        modules: ['MEMORI', 'ALGO'],
    },
    {
        id: 3,
        slug: 'stl',
        name: 'Level 3 · STL & Generic',
        tagline: 'Berhenti menulis ulang roda: container, iterator, algorithm, template.',
        desc: 'Cara menulis C++ yang dipakai di dunia nyata: vector, map, lambda, std::sort, string_view. Lebih pendek, lebih aman, lebih cepat.',
        modules: ['STL'],
    },
    {
        id: 4,
        slug: 'modern',
        name: 'Level 4 · Modern C++',
        tagline: 'RAII, ownership, move semantics, concurrency, dan undefined behavior.',
        desc: 'Yang membedakan kode "jalan di laptop" dengan kode produksi: siapa yang memiliki memori, kapan disalin, kapan dipindah, dan apa yang bikin UB.',
        modules: ['MODERN'],
    },
];

/* ============================================================
   MODUL UJIAN — "Pointer, Array, dan Pointer Arithmetic"
   Struktur mengikuti prompt dosen penguji: 3 bagian.
   ============================================================ */
window.EXAM = {
    title: 'Pointer, Array, dan Pointer Arithmetic',
    subtitle: 'Modul jebakan ujian — 6 kasus yang paling sering bikin mahasiswa salah trace.',
    intro: 'Modul ini sengaja sempit: hanya kasus yang mengecoh saat tracing kode. Semua output di bawah sudah diverifikasi dengan g++ 12 (x86-64, int = 4 byte, pointer = 8 byte). Alamat memori berubah tiap run — yang penting adalah pola dan selisihnya.',
    rules: [
        {
            no: '01',
            title: 'ptr vs *ptr vs &ptr',
            analogy: 'Bayangkan `ptr` itu kertas berisi alamat rumah. `*ptr` adalah kamu pergi ke rumah itu dan melihat isinya. `&ptr` adalah alamat kertas itu sendiri di laci meja.',
            body: '`ptr` (alamat), `*ptr` (nilai yang ditunjuk), `&ptr` (alamat variabel pointer, bertipe `int**`). Tiga-tiganya benda berbeda.',
        },
        {
            no: '02',
            title: 'Precedence: *p++ vs (*p)++ vs *++p vs ++*p',
            analogy: 'Postfix (`++` di belakang) itu "pakai dulu, baru geser". Prefix (`++` di depan) itu "geser dulu, baru pakai". Kurung mengubah siapa yang di-`++`.',
            body: '`*p++` = ambil `*p` lalu p maju. `(*p)++` = nilai yang ditunjuk naik 1, pointer tetap. `*++p` = p maju dulu, lalu ambil nilainya. `++*p` = nilai yang ditunjuk naik 1, hasilnya nilai baru.',
        },
        {
            no: '03',
            title: 'Array decay',
            analogy: 'Array itu seperti rumah dengan banyak kamar; begitu masuk ke fungsi, yang dikirim cuma "alamat rumah"-nya, bukan rumahnya. Jadi tidak ada cara tahu jumlah kamar dari alamat saja.',
            body: 'Nama array meluruh (decay) menjadi pointer ke elemen pertama. `sizeof(arr)` di `main()` = ukuran seluruh array; di dalam fungsi = ukuran pointer (8), karena parameter `int arr[]` sebenarnya `int*`.',
        },
        {
            no: '04',
            title: 'char* dicetak jadi string',
            analogy: '`cout` melihat `char*` dan mengira kamu memberi alamat awal sebuah kalimat. Ia jalan terus sampai menemukan tanda titik (NUL).',
            body: '`cout << char*` mencetak karakter sampai `\\0`. `cout << int*` mencetak alamat. `cout << unsigned char*` juga alamat. `char*` tanpa `\\0` = membaca di luar batas (UB).',
        },
        {
            no: '05',
            title: 'Past-the-end pointer',
            analogy: 'Pagar di ujung jalan: boleh jadi patokan "sudah sampai", tapi bukan rumah untuk didatangi.',
            body: '`arr + n` sah dipakai sebagai batas loop dan untuk pengurangan pointer. Melakukan dereference pada pointer itu (`*end`) adalah undefined behavior — bisa garbage, bisa crash.',
        },
        {
            no: '06',
            title: 'Ekuivalensi arr[i]',
            analogy: 'Penjumlahan alamat itu komutatif, jadi "mulai dari arr lalu geser i" sama dengan "mulai dari i lalu geser arr". Aneh, tapi sah.',
            body: '`arr[i]` ≡ `*(arr + i)` ≡ `*(i + arr)` ≡ `i[arr]`. Untuk 2D: `m[i][j]` ≡ `*(*(m + i) + j)`, dan baris disimpan berurutan (row-major).',
        },
    ],
    questions: [
        {
            id: 'exam1',
            code: `int arr[4] = {10, 20, 30, 40};
int* p = arr;
p++;
cout << *p << " " << p[-1] << " " << *(p + 2);`,
            q: 'Apa output yang dihasilkan?',
            options: {
                A: '20 10 40',
                B: '10 20 30',
                C: '20 20 40',
                D: '11 20 30',
                E: '20 10 30',
            },
            answer: 'A',
            steps: [
                '`p = arr` → p menunjuk `arr[0]` (nilai 10).',
                '`p++` → p bergeser satu elemen (bukan satu byte): sekarang menunjuk `arr[1]`.',
                '`*p` → 20.',
                '`p[-1]` ≡ `*(p - 1)` → kembali satu elemen → `arr[0]` = 10. Indeks negatif sah selama masih di dalam array.',
                '`*(p + 2)` → dari `arr[1]` maju dua → `arr[3]` = 40.',
                'Hasil: `20 10 40`.',
            ],
            trap: 'Yang menjebak: `p++` bukan menambah 1 byte, tapi `sizeof(int)` byte; dan `p[-1]` terlihat ilegal padahal sah.',
        },
        {
            id: 'exam2',
            code: `int a[3] = {5, 10, 15};
int* p = a;
cout << *p++ << " ";
cout << ++*p << " ";
cout << *++p << " ";
cout << (*p)++ << " ";
cout << a[0] << a[1] << a[2];`,
            q: 'Apa output lengkapnya?',
            options: {
                A: '5 11 15 15 51116',
                B: '5 10 15 15 51015',
                C: '6 11 15 15 61115',
                D: '5 11 15 16 51116',
                E: '5 10 15 16 51016',
            },
            answer: 'A',
            steps: [
                '`*p++` → postfix: pakai nilai sekarang (`*p` = 5), lalu p maju ke `a[1]`. Output: 5. a = {5,10,15}.',
                '`++*p` → prefix pada nilai: `a[1]` naik jadi 11, hasil ekspresi 11. Output: 11. a = {5,11,15}.',
                '`*++p` → p maju dulu ke `a[2]`, lalu dereference → 15. Output: 15.',
                '`(*p)++` → nilai `a[2]` (15) dipakai dulu, baru dinaikkan jadi 16. Output tetap 15. a = {5,11,16}.',
                'Terakhir: `a[0] a[1] a[2]` dicetak tanpa spasi → `51116`.',
                'Total: `5 11 15 15 51116`.',
            ],
            trap: 'Dua `++` yang terlihat sama menghasilkan efek berbeda: `++*p` mengubah nilai, `*++p` menggeser pointer.',
        },
        {
            id: 'exam3',
            code: `void cetak(int arr[]) {
    cout << sizeof(arr) << " " << arr[2];
}
int main() {
    int a[10] = {};
    a[2] = 7;
    cout << sizeof(a) << " ";
    cetak(a);
}`,
            q: 'Apa output di mesin 64-bit (int = 4 byte, pointer = 8 byte)?',
            options: {
                A: '40 8 7',
                B: '40 40 7',
                C: '8 8 7',
                D: '40 4 7',
                E: '10 8 7',
            },
            answer: 'A',
            steps: [
                'Di `main`, `a` masih bertipe `int[10]`, jadi `sizeof(a)` = 10 × 4 = 40.',
                'Saat dikirim ke fungsi, array decay menjadi `int*`. Parameter `int arr[]` **identik** dengan `int* arr`.',
                'Di dalam fungsi, `sizeof(arr)` = ukuran pointer = 8 (bukan 10, bukan 40).',
                '`arr[2]` masih mengakses elemen yang sama → 7.',
                'Hasil: `40 8 7`.',
            ],
            trap: '`int arr[]` di parameter terlihat seperti array, tapi compiler membacanya sebagai pointer. Ukuran array harus dikirim terpisah.',
        },
        {
            id: 'exam4',
            code: `char s[] = "UTBK";
char* cp = s;
int a[2] = {65, 66};
int* ip = a;
cout << cp + 1 << " ";
cout << *(cp + 1) << " ";
cout << ip << " ";
cout << *ip;`,
            q: 'Apa yang tercetak?',
            options: {
                A: 'TBK T alamat_memori 65',
                B: '0x... 84 alamat_memori 65',
                C: 'UTBK U 65 66',
                D: 'TBK T 65 66',
                E: 'B 84 alamat_memori 65',
            },
            answer: 'A',
            steps: [
                '`cp + 1` bertipe `char*`, dan `cout` punya overload yang mencetak C-string sampai `\\0`. Mulai dari karakter kedua → `TBK`.',
                '`*(cp + 1)` bertipe `char`, jadi dicetak sebagai satu karakter → `T` (bukan 84, karena bukan `unsigned char*`).',
                '`ip` bertipe `int*`: tidak ada overload string, jadi yang dicetak adalah alamat → `0x...`.',
                '`*ip` bertipe `int` → 65, dicetak sebagai angka.',
                'Hasil: `TBK T 0x7ffd... 65` (alamat berubah tiap run).',
            ],
            trap: 'Satu tipe pointer dicetak sebagai string, tipe lain sebagai alamat. Ini satu-satunya pengecualian besar di `operator<<`.',
        },
        {
            id: 'exam5',
            code: `int a[5] = {2, 4, 6, 8, 10};
cout << a[3] << *(a + 3) << *(3 + a) << " ";
cout << 2[a] << " ";
int* e = a + 5;
cout << (e - a);`,
            q: 'Apa output yang dihasilkan?',
            options: {
                A: '888 6 5',
                B: '888 6 4',
                C: '888 6 alamat_memori',
                D: '333 6 5',
                E: '888 8 5',
            },
            answer: 'A',
            steps: [
                '`a[3]`, `*(a + 3)`, dan `*(3 + a)` semuanya `a[3]` = 8. Dicetak tanpa spasi → `888`.',
                '`2[a]` ≡ `*(2 + a)` = `a[2]` = 6.',
                '`e = a + 5` adalah past-the-end pointer: sah dibentuk, sah dikurangi pointer lain.',
                '`e - a` = 5 (selisih dalam jumlah elemen, bukan byte).',
                'Hasil: `888 6 5`.',
            ],
            trap: '`i[arr]` sah secara bahasa. Dan `a + 5` boleh dipakai sebagai batas, tapi `*(a + 5)` tidak boleh dibaca.',
        },
    ],
    closing: 'Pola yang harus nempel: pointer bergerak per-elemen, `sizeof` melihat tipe statis (dan array kehilangan tipe array-nya saat jadi parameter), `char*` punya hak istimewa saat dicetak, dan satu-satunya alamat yang boleh dibentuk melewati elemen terakhir adalah tepat satu langkah (`end`), bukan lebih.',
};

window.GLOSSARY = [
    { term: 'decay', def: 'Konversi otomatis nama array menjadi pointer ke elemen pertama saat dipakai di ekspresi atau dikirim ke fungsi.' },
    { term: 'dereference', def: 'Mengambil nilai di alamat yang ditunjuk pointer, ditulis `*p`.' },
    { term: 'past-the-end', def: 'Pointer `arr + n`. Boleh sebagai batas (seperti `end()`), tidak boleh di-dereference.' },
    { term: 'UB (undefined behavior)', def: 'Perilaku yang tidak dijamin standar C++; compiler bebas melakukan apa saja. Contoh: baca `arr[n]`, signed overflow.' },
    { term: 'dangling pointer', def: 'Pointer ke memori yang sudah dibebaskan (mis. setelah `delete`).' },
    { term: 'wild pointer', def: 'Pointer yang tidak diinisialisasi, menunjuk alamat acak.' },
    { term: 'RAII', def: 'Resource Acquisition Is Initialization: sumber daya dipegang objek, dibebaskan otomatis oleh destructor.' },
    { term: 'stable sort', def: 'Elemen dengan kunci sama tetap mempertahankan urutan aslinya.' },
    { term: 'in-place', def: 'Mengurutkan tanpa memori bantu sebanding n (O(1) tambahan).' },
    { term: 'introsort', def: 'Algoritma `std::sort`: quick sort + heap sort + insertion sort, worst case O(n log n).' },
];
