/* Level 2 — Pointer, Array & Memori */
window.MODULES.MEMORI = {
    code: 'MEMORI',
    level: 2,
    name: 'Pointer, Array & Memori',
    emoji: '🧠',
    color: '#f59e0b',
    tagline: 'Alamat vs nilai, pointer arithmetic, array decay, dan undefined behavior.',
    intro: 'Ini modul inti ujian C/C++. Semua contoh sudah diverifikasi dengan g++ 12 di x86-64 (int = 4 byte, pointer = 8 byte). Alamat memori berubah setiap run; polanya yang harus kamu hafal.',
    topics: [
        {
            id: 'alamat-vs-nilai',
            title: 'ptr, *ptr, dan &ptr: tiga benda berbeda',
            kicker: 'Level 2 · 10 menit',
            points: [
                '`ptr` bernilai **alamat** objek yang ditunjuk (tipe `int*`).',
                '`*ptr` adalah **nilai** di alamat itu (tipe `int`).',
                '`&ptr` adalah **alamat variabel pointer itu sendiri** (tipe `int**`) — beda objek, beda alamat.',
                'Pointer arithmetic bergerak per-elemen: `ptr + 1` menambah `sizeof(*ptr)` byte (4 untuk `int`), bukan 1 byte.',
            ],
            code: String.raw`#include <iostream>
using namespace std;

int main() {
    int x = 42;
    int* ptr = &x;

    cout << ptr      << "\n";   // alamat x
    cout << *ptr     << "\n";   // 42
    cout << &ptr     << "\n";   // alamat variabel ptr (int**)
    cout << sizeof(ptr) << "\n";// 8 (x86-64)

    int arr[3] = {10, 20, 30};
    int* p = arr;
    cout << (p + 1) - p << "\n";      // 1  (selisih elemen)
    cout << *(p + 1) << "\n";         // 20
}`,
            output: `0x7ffd...c4c
42
0x7ffd...c40
8
1
20`,
            notes: [
                { t: 'trap', text: '`cout << &ptr` bukan "alamat yang ditunjuk". Kalau soal menanyakan "apakah `ptr` dan `&ptr` sama?", jawabannya tidak — berbeda objek dan biasanya berbeda nilai.' },
                { t: 'best', text: 'Jangan pernah mengandalkan nilai alamat spesifik. Di ujian, tulis "alamat memori (0x...)" kecuali soal meminta selisih dua pointer.' },
            ],
        },
        {
            id: 'precedence',
            title: '*p++, (*p)++, *++p, ++*p',
            kicker: 'Level 2 · 15 menit',
            points: [
                '`*p++` ≡ `*(p++)`: ambil nilai sekarang, **lalu pointer maju**. Nilai ekspresi = nilai lama.',
                '`(*p)++`: nilai yang ditunjuk naik 1, **pointer tidak bergeser**. Nilai ekspresi = nilai lama.',
                '`*++p`: pointer maju **dulu**, lalu dereference. Nilai ekspresi = elemen baru.',
                '`++*p` ≡ `++(*p)`: nilai yang ditunjuk naik 1, hasilnya **nilai baru**. Pointer tidak bergeser.',
            ],
            code: String.raw`#include <iostream>
using namespace std;

int main() {
    int a[3] = {5, 10, 15};
    int* p = a;

    cout << *p++ << " ";    // 5   -> p maju ke a[1]
    cout << p - a << " ";   // 1
    cout << ++*p << " ";    // 11  -> a[1] jadi 11
    cout << *++p << " ";    // 15  -> p maju ke a[2]
    cout << (*p)++ << " ";  // 15  -> a[2] jadi 16
    cout << a[2] << "\n";   // 16
}`,
            output: `5 1 11 15 15 16`,
            notes: [
                { t: 'trap', text: '`(*p)++` dan `*p++` terlihat cuma beda kurung, tapi yang satu mengubah **nilai**, yang lain menggeser **pointer**. Ini soal favorit dosen.' },
                { t: 'best', text: 'Di kode nyata, jangan gabungkan `*` dan `++` dalam satu ekspresi. Tulis dua baris: `int v = *p; ++p;` — jelas dan tidak bikin bug.' },
            ],
            table: {
                head: ['Ekspresi', 'Nilai ekspresi', 'Setelah itu', 'Array berubah?'],
                rows: [
                    ['`*p++`', '`*p` (lama)', 'p = p + 1', 'tidak'],
                    ['`(*p)++`', '`*p` (lama)', 'p tetap', 'ya, +1'],
                    ['`*++p`', '`*(p+1)`', 'p = p + 1', 'tidak'],
                    ['`++*p`', '`*p + 1`', 'p tetap', 'ya, +1'],
                ],
            },
        },
        {
            id: 'array-decay',
            title: 'Array decay & kenapa sizeof beda di fungsi',
            kicker: 'Level 2 · 12 menit',
            points: [
                'Nama array **meluruh** menjadi pointer ke elemen pertama saat dipakai sebagai nilai (termasuk argumen fungsi).',
                '`int arr[]` sebagai parameter **identik** dengan `int* arr` — informasi jumlah elemen hilang.',
                '`sizeof(arr)` di `main` = total byte array; di fungsi = 8 (ukuran pointer).',
                'Solusi: kirim ukuran terpisah, pakai `std::size`, `std::array`, atau template `int (&arr)[N]`.',
            ],
            code: String.raw`#include <iostream>
using namespace std;

void cetak(int arr[]) {          // sama dengan int* arr
    cout << sizeof(arr) << " " << arr[2] << "\n";
}

template <size_t N>
void cetakAman(const int (&arr)[N]) {
    cout << N << " elemen\n";    // N masih diketahui
}

int main() {
    int a[10] = {};
    a[2] = 7;
    cout << sizeof(a) << " ";    // 40
    cetak(a);                    // 8 7

    int* p = a;
    cout << sizeof(p) << "\n";   // 8
    cetakAman(a);                // 10 elemen
}`,
            output: `40 8 7
8
10 elemen`,
            notes: [
                { t: 'trap', text: 'Di dalam fungsi, `sizeof(arr)/sizeof(arr[0])` menghasilkan 2 (8/4), bukan 10. Ini sumber bug legendaris; jangan pakai pola itu di parameter.' },
                { t: 'best', text: 'C++ modern: pakai `std::array<int,10>` atau `std::vector<int>`; `.size()` selalu benar dan tidak decay.' },
            ],
        },
        {
            id: 'char-vs-int',
            title: 'char* dicetak sebagai string, int* sebagai alamat',
            kicker: 'Level 2 · 10 menit',
            points: [
                '`operator<<` punya overload untuk `char*`/`const char*` yang mencetak karakter sampai menemukan `\\0`.',
                'Untuk `int*` tidak ada overload seperti itu → yang dicetak alamat.',
                '`unsigned char*` dan `signed char*` **tidak** dianggap string; `void*` juga mencetak alamat.',
                '`char*` yang tidak null-terminated → `cout` membaca melewati batas (UB), bisa crash atau mencetak sampah.',
            ],
            code: String.raw`#include <iostream>
using namespace std;

int main() {
    char s[] = "UTBK";           // 5 byte: U T B K \0
    char* cp = s;
    int a[2] = {65, 66};
    int* ip = a;

    cout << s << "\n";           // UTBK
    cout << cp + 1 << "\n";      // TBK
    cout << *(cp + 1) << "\n";   // T
    cout << ip << "\n";          // alamat (0x...)
    cout << *ip << "\n";         // 65
    cout << (void*)s << "\n";    // alamat, bukan string
    cout << *ip << "\n";         // 65
}`,
            output: `UTBK
TBK
T
0x7ffd...940
65
0x7ffd...94b
65`,
            notes: [
                { t: 'trap', text: 'Kalau soal menanyakan output `cout << (cp + 1)` di mana `cp` adalah `char*`, jawabannya **string sisa**, bukan alamat dan bukan angka ASCII.' },
                { t: 'best', text: 'Untuk debugging alamat: `cout << static_cast<const void*>(p)`. Untuk teks: `std::string`, bukan `char*`.' },
            ],
        },
        {
            id: 'past-the-end',
            title: 'Past-the-end: boleh ditunjuk, tidak boleh dibaca',
            kicker: 'Level 2 · 10 menit',
            points: [
                '`arr + n` adalah **one-past-the-end pointer** — sah dibentuk dan sah jadi batas loop.',
                'Dereference `*(arr + n)` = **undefined behavior**: bisa garbage, bisa 0, bisa crash. Bukan "nilai terakhir".',
                'Selisih dua pointer (`end - begin`) menghasilkan jumlah **elemen**, bukan byte.',
                'Pola standar: `for (int* p = arr; p != arr + n; ++p)`. Bandingkan dengan `!=`, bukan `<=`.',
            ],
            code: String.raw`#include <iostream>
using namespace std;

int main() {
    int a[5] = {2, 4, 6, 8, 10};
    int sum = 0;

    for (int* p = a; p != a + 5; ++p)
        sum += *p;

    cout << sum << "\n";             // 30
    cout << (a + 5) - a << "\n";     // 5

    // int x = *(a + 5);  // UB: jangan pernah dibaca
    // int y = *(a + 6);  // UB dan pointer-nya pun tidak sah dibentuk
}`,
            output: `30
5`,
            notes: [
                { t: 'trap', text: '`arr + n` boleh, `arr + n + 1` tidak. Banyak soal menjebak dengan loop `p <= arr + n` yang lalu membaca satu elemen melewati batas.' },
                { t: 'best', text: 'Gunakan `std::begin`/`std::end`, atau range-for. Kalau perlu pointer, buat `end` sekali dan bandingkan dengan `!=`.' },
            ],
        },
        {
            id: 'ekuivalensi',
            title: 'arr[i] ≡ *(arr+i) ≡ i[arr], dan 2D row-major',
            kicker: 'Level 2 · 10 menit',
            points: [
                '`arr[i]` didefinisikan sebagai `*(arr + i)`; karena penjumlahan komutatif, `*(i + arr)` juga sama, dan sintaks `i[arr]` sah.',
                '`*arr + 1` **berbeda**: itu `arr[0] + 1`, bukan `arr[1]`.',
                'Array 2D disimpan **row-major**: `m[i][j]` ≡ `*(*(m + i) + j)`.',
                '`sizeof(m[0])` = ukuran satu baris; `sizeof(m)` = seluruh matriks. `m` decay ke `int (*)[3]`, bukan `int**`.',
            ],
            code: String.raw`#include <iostream>
using namespace std;

int main() {
    int a[5] = {2, 4, 6, 8, 10};
    cout << a[3] << *(a + 3) << *(3 + a) << " ";  // 888
    cout << 2[a] << " ";                          // 6
    cout << *a + 1 << "\n";                       // 3  (bukan 4!)

    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
    cout << m[1][2] << " " << *(*(m + 1) + 2) << "\n";   // 6 6
    cout << sizeof(m) << " " << sizeof(m[0]) << "\n";     // 24 12
}`,
            output: `888 6 3
6 6
24 12`,
            notes: [
                { t: 'trap', text: '`*a + 1` vs `*(a + 1)`: precedence `*` lebih tinggi dari `+`, jadi yang pertama menambah **nilai**, yang kedua menggeser **alamat**.' },
                { t: 'best', text: 'Tulis `a[i]` di kode nyata. Ekuivalensi ini untuk memahami ujian dan implementasi library, bukan untuk gaya penulisan.' },
            ],
        },
        {
            id: 'dynamic-memory',
            title: 'new/delete, dangling, dan smart pointer',
            kicker: 'Level 2 · 14 menit',
            points: [
                '`new T` harus dipasangkan `delete`; `new T[n]` harus `delete[]`. Salah pasangan = UB.',
                'Setelah `delete p`, pointer masih menyimpan alamat lama → **dangling pointer**. Set ke `nullptr`.',
                'Pointer yang tidak diinisialisasi = **wild pointer**; dereference-nya UB.',
                'C++ modern: `std::unique_ptr`/`std::make_unique` membebaskan otomatis lewat destructor (RAII).',
            ],
            code: String.raw`#include <iostream>
#include <memory>
using namespace std;

int main() {
    int* p = new int(5);
    cout << *p << "\n";        // 5
    delete p;
    p = nullptr;               // hindari dangling

    int* arr = new int[3]{1, 2, 3};
    cout << arr[2] << "\n";    // 3
    delete[] arr;              // wajib delete[]

    // cara modern: tidak perlu delete manual
    auto q = make_unique<int>(7);
    cout << *q << "\n";        // 7
}`,
            output: `5
3
7`,
            notes: [
                { t: 'trap', text: '`delete` pada pointer yang sudah dihapus (double free) dan `delete` untuk alokasi `new[]` adalah dua bug yang sering muncul di soal "apa yang salah".' },
                { t: 'best', text: 'Aturan: jangan pernah `new`/`delete` mentah di kode aplikasi. Pakai `vector`, `string`, `unique_ptr` (Rule of Zero).' },
            ],
        },
    ],
};
