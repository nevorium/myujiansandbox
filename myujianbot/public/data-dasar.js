/* Level 1 — Fondasi C++ */
window.MODULES.DASAR = {
    code: 'DASAR',
    level: 1,
    name: 'Fundamental C++',
    emoji: '🧱',
    color: '#22d3ee',
    tagline: 'Tipe data, referensi, fungsi, scope, dan cara compile yang benar.',
    intro: 'Sebagian besar kehilangan nilai di ujian C++ bukan karena pointer, tapi karena hal "sepele": pembagian integer, overflow, referensi yang ternyata menyalin, dan `cin` yang meninggalkan newline. Enam topik ini menutup celah itu.',
    topics: [
        {
            id: 'tipe-data',
            title: 'Tipe data, overflow & casting',
            kicker: 'Level 1 · 12 menit',
            points: [
                'Ukuran umum di x86-64: `char` 1 byte, `int` 4, `long long` 8, `size_t` 8 (unsigned), `bool` 1. Ukuran `int` tidak dijamin 4 byte oleh standar — selalu cek `sizeof`.',
                '**Integer division memotong ke arah nol**: `7/2 = 3`, `-7/2 = -3`. Kalau butuh pecahan, salah satu operand harus `double`.',
                '**Unsigned wrap-around bersifat modular** (didefinisikan), sedangkan **signed overflow adalah undefined behavior**.',
                '`uint8_t`/`unsigned char` dicetak `cout` sebagai karakter, bukan angka → cast ke `int` dulu.',
            ],
            code: String.raw`#include <iostream>
using namespace std;

int main() {
    unsigned int u = 0;
    u--;                          // 0 - 1 -> wrap ke nilai maksimum
    cout << u << "\n";            // 4294967295

    cout << 7 / 2 << " " << 7 % 2 << "\n";     // 3 1
    cout << -7 / 2 << " " << -7 % 2 << "\n";   // -3 -1

    unsigned char kecil = 250;
    kecil += 10;                  // 260 % 256 = 4
    cout << int(kecil) << "\n";   // 4 (tanpa cast: karakter tak terlihat)
}`,
            output: `4294967295
3 1
-3 -1
4`,
            notes: [
                { t: 'trap', text: '`for (int i = 0; i < v.size(); i++)` memunculkan warning *comparison of integer and unsigned*. Kalau `v.size() - 1` dipakai saat kosong, hasilnya `SIZE_MAX` — loop raksasa, bukan -1.' },
                { t: 'best', text: 'Untuk uang/hitungan besar pakai `long long` atau `int64_t`. Untuk cek batas pakai `#include <limits>` → `numeric_limits<int>::max()`.' },
            ],
        },
        {
            id: 'referensi',
            title: 'Value, reference, dan const-correctness',
            kicker: 'Level 1 · 12 menit',
            points: [
                '**Pass-by-value** menyalin: fungsi mengubah salinan, variabel asli aman.',
                '**Pass-by-reference** (`int&`) memberi alias: perubahan terlihat di pemanggil. Referensi wajib diinisialisasi dan tidak bisa di-rebind ke objek lain.',
                '`const int&` bisa mengikat ke temporary dan memperpanjang umurnya — dasar kenapa `const&` aman untuk parameter mahal.',
                'Pointer bisa `nullptr` dan bisa diganti target; reference tidak bisa keduanya. Kalau "wajib ada", reference lebih tepat.',
            ],
            code: String.raw`#include <iostream>
using namespace std;

void byValue(int x) { x = 99; }       // salinan
void byRef(int& x)  { x = 99; }       // alias
void byPtr(int* x)  { *x = 99; }      // lewat alamat

int main() {
    int a = 1;
    byValue(a);  cout << a << " ";    // 1  (tidak berubah)
    byRef(a);    cout << a << " ";    // 99
    byPtr(&a);   cout << a << "\n";   // 99

    const int& r = 42;                // temporary, umur diperpanjang
    cout << r << "\n";                // 42
}`,
            output: `1 99 99
42`,
            notes: [
                { t: 'trap', text: 'Mengubah *parameter pointer* tidak mengubah pointer pemanggil: `void f(int* p) { p++; }` hanya menggeser salinan pointer. Yang berubah di pemanggil hanya bila kamu menulis `*p = ...`.' },
                { t: 'best', text: 'Aturan praktis: tipe kecil (int, double, pointer) → by value. Tipe mahal (`string`, `vector`, struct besar) → `const&`. Perlu diubah → `&` (atau pointer kalau boleh null).' },
            ],
        },
        {
            id: 'fungsi-scope',
            title: 'Fungsi, overloading & lifetime',
            kicker: 'Level 1 · 10 menit',
            points: [
                'Overloading dipilih berdasarkan tipe **statis** argumen. `char` dipromosikan ke `int` (promotion) lebih dipilih daripada konversi ke `double`.',
                'Argumen default harus diletakkan paling kanan.',
                'Variabel lokal mati di akhir blok. `static` lokal hidup sampai program selesai dan diinisialisasi sekali.',
                'Mengembalikan referensi ke variabel lokal = dangling reference (UB).',
            ],
            code: String.raw`#include <iostream>
using namespace std;

void cetak(int x)    { cout << "int:"    << x << "\n"; }
void cetak(double x) { cout << "double:" << x << "\n"; }

int& counter() {
    static int c = 0;      // hanya diinisialisasi sekali
    return ++c;
}

int main() {
    cetak(7);      // int:7
    cetak(7.0);    // double:7
    cetak('A');    // int:65  (promotion char -> int)

    cout << counter() << "\n";  // 1
    cout << counter() << "\n";  // 2
    cout << counter() << "\n";  // 3
}`,
            output: `int:7
double:7
int:65
1
2
3`,
            notes: [
                { t: 'trap', text: 'Menulis `cout << counter() << counter()` dalam satu ekspresi membuat urutan pemanggilan *unspecified* — jangan pernah bergantung pada urutan efek samping dalam satu ekspresi.' },
                { t: 'best', text: 'Biasakan `static` lokal hanya untuk cache/state yang jelas. Kalau butuh state lebih dari itu, jadikan kelas.' },
            ],
        },
        {
            id: 'loop',
            title: 'Loop & off-by-one (termasuk jebakan unsigned)',
            kicker: 'Level 1 · 8 menit',
            points: [
                'Loop `for (unsigned i = n; i >= 0; --i)` **tidak pernah berhenti**: `i` unsigned selalu ≥ 0, setelah 0 ia wrap ke nilai maksimum.',
                '`i <= n` pada array berukuran n membaca satu elemen di luar batas (UB).',
                'Pola mundur yang aman: `for (size_t i = n; i-- > 0; )` atau pakai iterator/`std::views::reverse`.',
                '`do { } while` selalu jalan minimal sekali.',
            ],
            code: String.raw`#include <iostream>
using namespace std;

int main() {
    int a[5] = {1, 2, 3, 4, 5};

    for (int i = 0; i < 5; ++i) cout << a[i];      // 12345
    cout << "\n";

    for (size_t i = 5; i-- > 0; ) cout << a[i];    // 54321
    cout << "\n";

    // JANGAN: for (size_t i = 4; i >= 0; --i)  -> infinite loop
    // JANGAN: for (int i = 0; i <= 5; ++i) a[i] -> baca a[5] (UB)
}`,
            output: `12345
54321`,
            notes: [
                { t: 'trap', text: 'Kalau soal ujian menampilkan loop `unsigned` yang menghitung mundur dengan kondisi `>= 0`, jawabannya biasanya "infinite loop", bukan array terbalik.' },
            ],
        },
        {
            id: 'io',
            title: 'cin, getline & formatting',
            kicker: 'Level 1 · 8 menit',
            points: [
                '`cin >> n` berhenti sebelum newline, dan **newline itu tertinggal** di buffer.',
                '`getline(cin, s)` setelah `cin >> n` langsung membaca sisa baris → string kosong.',
                'Solusi: `cin.ignore(numeric_limits<streamsize>::max(), \'\\n\')` atau `cin >> ws`.',
                'Format angka: `cout << fixed << setprecision(2)` (butuh `<iomanip>`), `setw` untuk lebar kolom.',
            ],
            code: String.raw`#include <iostream>
#include <string>
using namespace std;

int main() {
    int n;
    string s;
    cin >> n;                 // input: 3
    getline(cin, s);          // menelan sisa baris -> s = ""
    getline(cin, s);          // baru membaca "halo dunia"
    cout << "n=" << n << " s=[" << s << "]\n";
}`,
            output: `# input:
3
halo dunia

# output:
n=3 s=[halo dunia]`,
            notes: [
                { t: 'best', text: 'Kalau satu baris berisi angka lalu teks, baca seluruh baris dengan `getline` lalu parse pakai `stringstream`. Lebih jarang salah.' },
            ],
        },
        {
            id: 'compile',
            title: 'Compile, warning & sanitizer',
            kicker: 'Level 1 · 10 menit',
            points: [
                'Selalu compile dengan standar eksplisit: `g++ -std=c++17 -Wall -Wextra -O2`.',
                '`-fsanitize=address,undefined` menangkap out-of-bounds, use-after-free, signed overflow saat runtime.',
                '`printf("%d", sizeof(x))` adalah UB: `sizeof` bertipe `size_t`. Pakai `%zu` atau `cout`.',
                'Baca error dari **baris pertama**, bukan yang terakhir — error terakhir sering hanya efek domino.',
            ],
            code: String.raw`# compile dengan peringatan penuh
g++ -std=c++17 -Wall -Wextra -Wpedantic main.cpp -o main

# tambah sanitizer saat debugging
g++ -std=c++17 -g -fsanitize=address,undefined main.cpp -o main_dbg
./main_dbg

# cek undefined behavior & kebocoran memori
valgrind --leak-check=full ./main`,
            codeLang: 'bash',
            notes: [
                { t: 'trap', text: 'Kode yang "jalan" di mesinmu belum tentu benar. Tanpa sanitizer, out-of-bounds sering tidak crash dan malah menghasilkan nilai yang terlihat masuk akal.' },
            ],
        },
    ],
};
