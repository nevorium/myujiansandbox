/* Level 4 — Modern C++ & Rekayasa */
window.MODULES.MODERN = {
    code: 'MODERN',
    level: 4,
    name: 'Modern C++ & Rekayasa',
    emoji: '🚀',
    color: '#ef4444',
    tagline: 'RAII, ownership, move semantics, concurrency, dan undefined behavior.',
    intro: 'Level ini bukan tentang sintaks baru, tapi tentang cara berpikir: siapa yang memiliki resource, kapan disalin, kapan dipindah, dan apa yang membuat program berhenti bisa dipercaya.',
    topics: [
        {
            id: 'raii',
            title: 'RAII & smart pointer: biarkan destructor bekerja',
            kicker: 'Level 4 · 14 menit',
            points: [
                '**RAII**: resource diikat ke umur objek. Constructor mengambil, destructor melepas — termasuk saat exception.',
                '`unique_ptr` = kepemilikan tunggal, move-only, overhead nol dibanding pointer mentah.',
                '`shared_ptr` = kepemilikan bersama dengan reference count (atomic). Siklus antar `shared_ptr` bocor → putuskan dengan `weak_ptr`.',
                '`make_unique`/`make_shared` lebih aman (exception-safe) dan lebih efisien daripada `new` manual.',
            ],
            code: String.raw`#include <iostream>
#include <memory>
using namespace std;

int main() {
    auto a = make_unique<int>(10);
    // auto b = a;             // ERROR: unique_ptr tidak bisa dicopy
    auto b = move(a);          // kepemilikan pindah, a jadi null
    cout << *b << " " << (a == nullptr) << "\n";   // 10 1

    auto s1 = make_shared<int>(7);
    {
        auto s2 = s1;          // count naik
        cout << s1.use_count() << "\n";   // 2
    }
    cout << s1.use_count() << "\n";       // 1
}`,
            output: `10 1
2
1`,
            notes: [
                { t: 'trap', text: '`shared_ptr` dua arah (A punya B, B punya A) membuat count tidak pernah 0 → memory leak walau sudah pakai smart pointer. Ini soal favorit.' },
                { t: 'best', text: 'Default: nilai biasa. Butuh polimorfisme/optional → `unique_ptr`. Kepemilikan bersama benar-benar perlu → `shared_ptr`, dan simpan `weak_ptr` untuk back-reference.' },
            ],
        },
        {
            id: 'move',
            title: 'Move semantics & Rule of Zero',
            kicker: 'Level 4 · 16 menit',
            points: [
                '`std::move` tidak memindahkan apa pun — ia hanya **cast** ke rvalue reference supaya move constructor/assignment dipilih.',
                'Objek yang sudah di-move tetap **valid tapi unspecified**; jangan baca nilainya, aman untuk di-assign ulang.',
                '**Rule of Zero**: kalau tidak mengelola resource mentah, jangan tulis destructor/copy/move sama sekali.',
                '**Rule of Five**: kalau menulis salah satu dari destructor, copy ctor, copy assign, move ctor, move assign — tulis semuanya.',
            ],
            code: String.raw`#include <iostream>
using namespace std;

struct Buffer {
    int* data;
    explicit Buffer(int n) : data(new int[n]) { cout << "ctor "; }
    Buffer(const Buffer& o) : data(new int[1]) { cout << "copy "; }
    Buffer(Buffer&& o) noexcept : data(o.data) { o.data = nullptr; cout << "move "; }
    ~Buffer() { delete[] data; }
};

Buffer buat() { return Buffer(4); }    // copy elision (C++17 dijamin)

int main() {
    Buffer a(4);
    Buffer b = a;              // copy
    Buffer c = move(a);        // move
    cout << "\n";
    Buffer d = buat();         // ctor saja, tanpa copy/move
}`,
            output: `ctor copy move 
ctor `,
            notes: [
                { t: 'trap', text: 'Setelah `Buffer c = move(a)`, `a.data` adalah `nullptr`. Kalau soal menanyakan isi `a`, jawabannya "valid tapi tidak ditentukan" — bukan nilai lama.' },
                { t: 'best', text: 'Tulis move constructor sebagai `noexcept`. Kalau tidak, `vector` akan memilih copy saat reallokasi dan performa drop tanpa error.' },
            ],
        },
        {
            id: 'concurrency',
            title: 'Thread & data race',
            kicker: 'Level 4 · 14 menit',
            points: [
                'Dua thread menulis variabel yang sama tanpa sinkronisasi = **data race** = undefined behavior (bukan sekadar "hasil bisa salah").',
                '`std::lock_guard`/`std::scoped_lock` mengunci dengan aman (RAII), termasuk saat exception.',
                '`std::thread` harus di-`join()` atau `detach()` sebelum destructor, kalau tidak program terminate.',
                '`std::atomic<int>` cukup untuk counter sederhana dan lebih murah daripada mutex.',
            ],
            code: String.raw`#include <iostream>
#include <mutex>
#include <thread>
using namespace std;

int counter = 0;
mutex mtx;

void tambah() {
    for (int i = 0; i < 100000; ++i) {
        lock_guard<mutex> lock(mtx);   // unlock otomatis
        ++counter;
    }
}

int main() {
    thread t1(tambah), t2(tambah);
    t1.join();
    t2.join();
    cout << counter << "\n";           // 200000 (deterministik)
}`,
            output: `200000`,
            notes: [
                { t: 'trap', text: 'Tanpa `mutex`, hasilnya sering terlihat benar (mis. 198234) sehingga bug lolos. Data race tetap UB, dan nilai apa pun bisa muncul.' },
                { t: 'best', text: 'Kunci selama mungkin sedikit kerja. Untuk counter, `atomic<int>::fetch_add` jauh lebih cepat daripada mengunci seluruh loop.' },
            ],
        },
        {
            id: 'ub',
            title: 'Undefined behavior: yang membuat jawaban ujian "tidak bisa ditentukan"',
            kicker: 'Level 4 · 12 menit',
            points: [
                'UB bukan "hasil acak" — compiler boleh mengasumsikan UB tidak terjadi, sehingga kode bisa berperilaku aneh saat optimasi.',
                'Contoh UB: signed overflow, out-of-bounds, use-after-free, dereference null, data race, `delete` ganda.',
                'Gunakan `-fsanitize=address,undefined` saat development; `-O2` menyembunyikan banyak bug UB.',
                'Bandingkan: unsigned overflow **didefinisikan** (wrap), signed overflow **UB**.',
            ],
            code: String.raw`#include <iostream>
using namespace std;

int main() {
    int a[3] = {1, 2, 3};
    int i = 3;
    // cout << a[i];       // UB: out-of-bounds (bukan "0")

    int x = 2147483647;
    // x = x + 1;          // UB: signed overflow

    int* p = nullptr;
    // cout << *p;         // UB: dereference null -> crash

    unsigned u = 0;
    u = u - 1;             // DIDEHINISIKAN: wrap ke 4294967295
    cout << u << "\n";
}`,
            output: `4294967295`,
            notes: [
                { t: 'trap', text: 'Kalau soal menampilkan pembacaan di luar array, jawaban yang benar biasanya "undefined behavior", bukan angka tertentu. Jangan tergoda memilih angka.' },
                { t: 'best', text: 'Aktifkan sanitizer sejak awal proyek, bukan setelah bug muncul. Biaya satu kali compile jauh lebih murah daripada debugging semalam.' },
            ],
        },
        {
            id: 'performance',
            title: 'Performa praktis & cache locality',
            kicker: 'Level 4 · 10 menit',
            points: [
                'Data di memori berurutan jauh lebih cepat diakses daripada linked structure — cache line 64 byte.',
                '`vector` mengalahkan `list` untuk hampir semua kasus nyata, walau `list` punya O(1) insert.',
                'Ukur, jangan menebak: `-O2`, `benchmark`, dan profiler. Optimasi tanpa pengukuran sering memperlambat.',
                'Hindari salinan tak perlu: `const&`, `move`, `emplace_back`, `reserve`.',
            ],
            code: String.raw`#include <iostream>
#include <vector>
using namespace std;

struct Besar { int data[100]; };

int main() {
    // Struct of Arrays vs Array of Structs
    vector<Besar> aos(1000);          // tiap elemen 400 byte
    vector<int> field(1000);          // hanya yang dipakai

    for (auto& b : aos) b.data[0] = 1;  // menyentuh 1 dari 100 int
    // untuk akses satu field, SoA jauh lebih cache-friendly

    vector<int> v;
    v.reserve(1000);                  // hindari reallokasi
    for (int i = 0; i < 1000; ++i) v.emplace_back(i);

    cout << v.size() << " " << v.capacity() << "\n";  // 1000 1000
}`,
            output: `1000 1000`,
            notes: [
                { t: 'info', text: 'Kompleksitas bukan segalanya: `list` O(1) insert tapi tiap node alokasi terpisah dan pointer chasing. Untuk 99% kasus, `vector` lebih cepat.' },
                { t: 'best', text: 'Aturan urutan optimasi: benar → terukur → sederhana → cepat. Kebalikannya menghasilkan kode rumit yang tetap lambat.' },
            ],
        },
    ],
};
