/* Level 3 — STL & Generic Programming */
window.MODULES.STL = {
    code: 'STL',
    level: 3,
    name: 'STL & Generic Programming',
    emoji: '🧰',
    color: '#10b981',
    tagline: 'vector, map, iterator, algorithm, lambda, template.',
    intro: 'Setelah paham pointer manual, langkah berikutnya adalah berhenti menulis loop manual untuk hal yang sudah ada di standar. STL membuat kode lebih pendek, lebih aman, dan biasanya lebih cepat.',
    topics: [
        {
            id: 'vector',
            title: 'vector: size, capacity & iterator invalidation',
            kicker: 'Level 3 · 12 menit',
            points: [
                '`size()` = jumlah elemen, `capacity()` = memori yang sudah dialokasikan. `push_back` yang melebihi capacity memicu reallokasi (biasanya capacity × 2).',
                '`reserve(n)` mengalokaskan kapasitas di depan → menghindari reallokasi berulang, tapi tidak mengubah `size()`.',
                '`v[i]` tidak memeriksa batas; `v.at(i)` melempar `std::out_of_range`.',
                'Reallokasi membuat **semua iterator/reference/pointer** ke elemen lama menjadi dangling.',
            ],
            code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> v;
    v.reserve(4);
    for (int i = 0; i < 8; ++i) {
        v.push_back(i);
        cout << v.size() << "/" << v.capacity() << " ";
    }
    cout << "\n";

    // JANGAN: iterator dipakai setelah push_back
    // auto it = v.begin();
    // v.push_back(99);        // bisa realloc -> it dangling
    // cout << *it;
}`,
            output: `1/4 2/4 3/4 4/4 5/8 6/8 7/8 8/8`,
            notes: [
                { t: 'trap', text: '`vector<int> v(10)` membuat **10 elemen bernilai 0**; `vector<int> v; v.reserve(10)` membuat **0 elemen** dengan kapasitas 10. Soal ujian sering menukar keduanya.' },
                { t: 'best', text: 'Kalau jumlah elemen sudah diketahui, `reserve` sekali di awal. Untuk mengosongkan tanpa melepas kapasitas: `clear()`; untuk melepas: `shrink_to_fit()`.' },
            ],
        },
        {
            id: 'map-set',
            title: 'map, set, unordered_map: pilih berdasarkan kebutuhan',
            kicker: 'Level 3 · 12 menit',
            points: [
                '`map`/`set` berbasis red-black tree: terurut, operasi O(log n).',
                '`unordered_map`/`unordered_set` berbasis hash: rata-rata O(1), urutan iterasi tidak dijamin.',
                '`m["kunci"]` **menyisipkan** nilai default kalau belum ada — jangan pakai untuk mengecek keberadaan, pakai `find`/`count`.',
                'Kunci `map` harus punya urutan (`operator<`); kunci `unordered_map` harus punya hash dan `operator==`.',
            ],
            code: String.raw`#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    map<string, int> freq;
    freq["apel"]++;              // default 0 -> 1
    cout << freq.size() << "\n"; // 1

    cout << freq.count("durian") << "\n";  // 0, tanpa menyisipkan
    cout << freq.size() << "\n";           // 1

    freq["durian"];                        // MENYISIPKAN {durian, 0}
    cout << freq.size() << "\n";           // 2

    for (const auto& [kunci, nilai] : freq)
        cout << kunci << "=" << nilai << " ";   // urut alfabet
}`,
            output: `1
0
1
2
apel=1 durian=0 `,
            notes: [
                { t: 'trap', text: '`if (m[k])` untuk mengecek keberadaan akan membuat entri baru dan bisa mengubah `size()` — klasik di soal "apa output size setelah ini".' },
                { t: 'best', text: 'Butuh urutan → `map`. Butuh lookup cepat dan tidak peduli urutan → `unordered_map`. Data kecil (< 100) → `vector` + linear search sering lebih cepat karena cache.' },
            ],
        },
        {
            id: 'algorithm-lambda',
            title: 'std::algorithm + lambda: loop yang tidak perlu ditulis',
            kicker: 'Level 3 · 14 menit',
            points: [
                '`<algorithm>` menyediakan `sort`, `find`, `count`, `any_of`, `accumulate` (di `<numeric>`), `lower_bound`.',
                'Lambda `[capture](params) { body }`: `[&]` menangkap per referensi, `[=]` per nilai, `[x, &y]` campur.',
                'Hapus elemen yang memenuhi syarat: **remove-erase idiom** — `v.erase(remove_if(...), v.end())`.',
                '`std::sort` butuh iterator random-access dan comparator strict weak ordering.',
            ],
            code: String.raw`#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {5, 2, 9, 1, 7};
    sort(v.begin(), v.end());
    for (int x : v) cout << x << " ";        // 1 2 5 7 9
    cout << "\n";

    int total = accumulate(v.begin(), v.end(), 0);
    cout << total << "\n";                   // 24

    int genap = count_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; });
    cout << genap << "\n";                   // 2

    v.erase(remove_if(v.begin(), v.end(), [](int x) { return x < 5; }), v.end());
    for (int x : v) cout << x << " ";        // 5 7 9
    cout << "\n";

    cout << boolalpha << binary_search(v.begin(), v.end(), 7) << "\n";  // true
}`,
            output: `1 2 5 7 9
24
1
5 7 9
true`,
            notes: [
                { t: 'trap', text: '`remove_if` **tidak menghapus** apa pun. Ia hanya memindahkan elemen yang tidak lolos ke depan dan mengembalikan iterator baru; ukuran vector tetap sampai `erase` dipanggil.' },
                { t: 'best', text: 'Kalau butuh indeks, pakai `std::distance(v.begin(), it)`. Kalau butuh mengubah semua elemen, `std::transform` lebih ekspresif daripada loop manual.' },
            ],
        },
        {
            id: 'string',
            title: 'string & string_view',
            kicker: 'Level 3 · 10 menit',
            points: [
                '`std::string` memiliki memori sendiri; `substr` menyalin (O(n)), `find` mengembalikan `npos` kalau tidak ketemu.',
                '`std::string_view` hanya pointer + panjang: tidak menyalin, tapi **tidak memiliki** data — jangan simpan view dari string sementara.',
                '`s += "x"` bisa O(n) berulang; `reserve` dulu kalau banyak konkatenasi.',
                '`stoi`/`stod` melempar exception kalau format salah (beda dengan `atoi` yang diam-diam mengembalikan 0).',
            ],
            code: String.raw`#include <iostream>
#include <string>
#include <string_view>
using namespace std;

void cetak(string_view sv) { cout << sv << "\n"; }   // tanpa copy

int main() {
    string s = "belajar cpp";
    cout << s.substr(0, 7) << "\n";     // belajar
    cout << (s.find("java") == string::npos) << "\n";  // 1

    cetak(s);                            // belajar cpp
    cetak(s.substr(8));                  // cpp (temporary! aman selama call)

    string_view bad = s.substr(8);       // DANGLING: temporary sudah mati
    // cout << bad;                      // UB
}`,
            output: `belajar
1
belajar cpp
cpp`,
            notes: [
                { t: 'trap', text: '`string_view` ke temporary adalah bug kelas berat: kelihatan aman, lalu mencetak sampah. Parameter `string_view` aman; variabel `string_view` yang menyimpan hasil `substr` tidak.' },
                { t: 'best', text: 'Gunakan `string_view` untuk parameter baca-saja, `const string&` kalau butuh kepemilikan/nol-terminasi, dan `string` untuk menyimpan.' },
            ],
        },
        {
            id: 'template',
            title: 'Template: menulis sekali untuk banyak tipe',
            kicker: 'Level 3 · 12 menit',
            points: [
                'Template membuat compiler menghasilkan versi fungsi/kelas untuk tiap tipe yang dipakai (monomorphization).',
                'Deduction `max(3, 5)` → `T = int`; `max(3, 5.5)` gagal karena `T` bertentangan.',
                'Definisi template harus terlihat saat dipakai → taruh di header.',
                'C++20 concepts membuat error tipe jauh lebih terbaca (`template <integral T>`).',
            ],
            code: String.raw`#include <iostream>
#include <string>
using namespace std;

template <typename T>
T maks(T a, T b) { return (a > b) ? a : b; }

template <typename T>
void tukar(T& a, T& b) { T tmp = a; a = b; b = tmp; }

int main() {
    cout << maks(3, 7) << "\n";                 // 7
    cout << maks(string("ani"), string("budi")) << "\n";  // budi

    int x = 1, y = 2;
    tukar(x, y);
    cout << x << y << "\n";                     // 21
}`,
            output: `7
budi
21`,
            notes: [
                { t: 'trap', text: '`maks(3, 4.5)` tidak compile karena deduksi `T` ambigu (int vs double). Solusinya dua parameter template atau cast eksplisit — ini sering jadi soal "kenapa error".' },
                { t: 'best', text: 'Sebelum menulis template, cek `<algorithm>`: `std::max`, `std::swap`, `std::clamp` sudah ada. Jangan reinvent.' },
            ],
        },
    ],
};
