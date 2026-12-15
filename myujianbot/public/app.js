/* ============================================================
   MyUjianBot — app shell
   Vanilla JS: hash router, renderer, progress, quiz, sorting lab.
   ============================================================ */
(() => {
    'use strict';

    const app = document.getElementById('app');
    const nav = document.getElementById('nav');
    const PROGRESS_KEY = 'myujianbot.read.v1';

    // localStorage bisa diblokir (mode privat, file://, iframe sandbox).
    const store = {
        get(key) {
            try { return localStorage.getItem(key); } catch { return null; }
        },
        set(key, value) {
            try { localStorage.setItem(key, value); } catch { /* abaikan */ }
        },
    };

    /* ---------------- utils ---------------- */
    const escapeHtml = (s) => String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const KW = new Set(('alignas auto break case catch class const constexpr continue default do else enum explicit ' +
        'extern false for friend goto if inline mutable namespace new noexcept nullptr operator private protected public ' +
        'return sizeof static struct switch template this throw true try typedef typename union using virtual while ' +
        'delete override final static_cast dynamic_cast const_cast reinterpret_cast').split(' '));

    const TYPES = new Set(('bool char double float int long short signed unsigned void size_t string vector map set ' +
        'unordered_map pair tuple optional unique_ptr shared_ptr thread mutex').split(' '));

    function highlight(code) {
        const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(^[ \t]*#[^\n]*)|(\b\d+(?:\.\d+)?[uUlLfF]*\b)|([A-Za-z_]\w*)|([\s\S])/gm;
        let out = '';
        let m;
        while ((m = re.exec(code)) !== null) {
            const [, com, str, pre, num, ident, other] = m;
            if (com) { out += `<span class="tok-com">${escapeHtml(com)}</span>`; continue; }
            if (str) { out += `<span class="tok-str">${escapeHtml(str)}</span>`; continue; }
            if (pre) { out += `<span class="tok-pre">${escapeHtml(pre)}</span>`; continue; }
            if (num) { out += `<span class="tok-num">${escapeHtml(num)}</span>`; continue; }
            if (ident) {
                const after = code.slice(re.lastIndex);
                if (KW.has(ident)) out += `<span class="tok-key">${ident}</span>`;
                else if (TYPES.has(ident)) out += `<span class="tok-type">${ident}</span>`;
                else if (/^\s*\(/.test(after)) out += `<span class="tok-fn">${ident}</span>`;
                else out += escapeHtml(ident);
                continue;
            }
            out += escapeHtml(other);
        }
        return out;
    }

    function codeBlock(src, lang = 'cpp') {
        const label = lang === 'bash' ? 'terminal' : 'C++17';
        const id = 'cb' + Math.random().toString(36).slice(2, 8);
        const body = lang === 'bash' ? highlightBash(src) : highlight(src);
        return `<div class="codeblock">
            <div class="cb-head">
                <span class="lang">${label}</span>
                <button class="cb-copy" data-copy="${id}" type="button">copy</button>
            </div>
            <pre><code id="${id}">${body}</code></pre>
        </div>`;
    }

    function highlightBash(src) {
        return escapeHtml(src)
            .replace(/^(#.*)$/gm, '<span class="tok-com">$1</span>')
            .replace(/\b(g\+\+|valgrind|cmake|make)\b/g, '<span class="tok-fn">$1</span>');
    }

    function inline(text) {
        return String(text)
            .split(/(`[^`]+`)/g)
            .map((part) => {
                if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
                    return `<code>${escapeHtml(part.slice(1, -1))}</code>`;
                }
                return escapeHtml(part).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
            })
            .join('');
    }

    function table(t) {
        if (!t) return '';
        const head = t.head.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
        const rows = t.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('');
        return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    }

    function note(n) {
        const icons = { trap: '⚠️', best: '✅', info: '💡' };
        return `<div class="note ${n.t}"><span class="ico">${icons[n.t] || '•'}</span><div>${inline(n.text)}</div></div>`;
    }

    function toast(msg, kind = '') {
        const wrap = document.getElementById('toastWrap');
        const el = document.createElement('div');
        el.className = `toast ${kind}`;
        el.textContent = msg;
        wrap.appendChild(el);
        setTimeout(() => el.remove(), 2200);
    }

    function readSet() {
        try { return new Set(JSON.parse(store.get(PROGRESS_KEY) || '[]')); }
        catch { return new Set(); }
    }
    function saveRead(set) {
        store.set(PROGRESS_KEY, JSON.stringify([...set]));
    }
    function markRead(id, on) {
        const s = readSet();
        on ? s.add(id) : s.delete(id);
        saveRead(s);
    }

    const allTopics = () => Object.values(MODULES).flatMap((m) => m.topics.map((t) => ({ ...t, module: m.code })));
    const topicCount = allTopics().length;
    const moduleProgress = (code) => {
        const read = readSet();
        const mod = MODULES[code];
        if (!mod) return 0;
        const done = mod.topics.filter((t) => read.has(t.id)).length;
        return Math.round((done / mod.topics.length) * 100);
    };
    const totalProgress = () => {
        const read = readSet();
        const done = allTopics().filter((t) => read.has(t.id)).length;
        return { done, total: topicCount, pct: Math.round((done / topicCount) * 100) };
    };

    /* ---------------- router ---------------- */
    function parseRoute() {
        const hash = location.hash.replace(/^#\/?/, '');
        const parts = hash.split('/').filter(Boolean);
        return { view: parts[0] || 'peta', arg: parts[1] || null, sub: parts[2] || null };
    }

    function setActiveNav(view) {
        document.querySelectorAll('#nav a').forEach((a) => {
            a.classList.toggle('active', a.dataset.nav === view);
        });
        nav.classList.remove('open');
    }

    function render() {
        const { view, arg, sub } = parseRoute();
        stopLab();
        app.innerHTML = '';
        if (view === 'materi') renderMateri(arg || 'DASAR', sub);
        else if (view === 'ujian') renderExam();
        else if (view === 'lab') renderLab();
        else if (view === 'kuis') renderQuiz();
        else if (view === 'ref') renderRef();
        else renderHome();
        setActiveNav(view === 'materi' ? 'materi' : view);
        window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
        app.focus({ preventScroll: true });
    }

    /* ---------------- home ---------------- */
    function renderHome() {
        const { done, total, pct } = totalProgress();
        const levelsHtml = LEVELS.map((lv) => {
            const mods = lv.modules.map((c) => MODULES[c]).filter(Boolean);
            const chips = mods.map((m) => `<a class="chip" href="#/materi/${m.code}">${m.emoji} ${m.name}</a>`).join('');
            const p = mods.length ? Math.round(mods.reduce((a, m) => a + moduleProgress(m.code), 0) / mods.length) : 0;
            return `<article class="level-card">
                <span class="lvl-no">Level ${lv.id}</span>
                <h3>${escapeHtml(lv.name.split('·')[1] || lv.name)}</h3>
                <p>${inline(lv.tagline)}</p>
                <div class="chip-row">${chips}</div>
                <div class="progress-line">
                    <div class="progress-track"><div class="progress-fill" style="width:${p}%"></div></div>
                    <span class="progress-val">${p}%</span>
                </div>
            </article>`;
        }).join('');

        app.innerHTML = `
        <section class="hero">
            <div class="hero-copy">
                <span class="eyebrow">C++17 · algoritma · siap ujian</span>
                <h1>Grind C++ dari <span class="grad">fondasi</span> sampai <span class="grad">pointer jebakan</span>.</h1>
                <p class="lead">Materi bertingkat, contoh kode yang output-nya sudah diverifikasi compiler, kuis tracing, dan lab sorting interaktif. Dibangun ulang dari <code>utbkbot</code> untuk mata kuliah Pemrograman C/C++.</p>
                <div class="hero-actions">
                    <a class="btn btn-primary" href="#/materi/DASAR">Mulai dari Level 1 →</a>
                    <a class="btn" href="#/ujian">Modul jebakan ujian</a>
                    <a class="btn btn-ghost" href="#/kuis">Uji diri</a>
                </div>
            </div>
            <div class="hero-terminal">
                <div class="term-bar">
                    <span class="term-dot r"></span><span class="term-dot y"></span><span class="term-dot g"></span>
                    <span class="term-title">trace.cpp — output</span>
                </div>
                <div class="term-body">${highlight(String.raw`int a[3] = {5, 10, 15};
int* p = a;

cout << *p++;    // 5   p -> a[1]
cout << ++*p;    // 11  a[1] = 11
cout << *++p;    // 15  p -> a[2]
cout << (*p)++;  // 15  a[2] = 16
`)}</div>
            </div>
        </section>

        <div class="stat-strip">
            <div class="stat"><b>${total}</b><span>topik terstruktur</span></div>
            <div class="stat"><b>${Object.keys(MODULES).length}</b><span>modul · 4 level</span></div>
            <div class="stat"><b>${EXAM.questions.length + QUIZ.length}</b><span>soal tracing</span></div>
            <div class="stat"><b>${pct}%</b><span>progres kamu (${done}/${total})</span></div>
        </div>

        <section>
            <div class="page-head" style="margin-bottom:18px">
                <span class="eyebrow">Peta belajar</span>
                <h2>Empat level, satu jalur</h2>
                <p class="lead">Jangan lompat ke Level 4 sebelum Level 2 benar-benar nempel. Kebanyakan bug C++ modern sebenarnya bug pointer.</p>
            </div>
            <div class="level-grid">${levelsHtml}</div>
        </section>

        <section class="grid-2">
            <div class="card">
                <h3>🎯 Cara pakai (30 menit/hari)</h3>
                <ul>
                    <li>Baca satu topik, lalu <b>trace kode di kepala</b> sebelum melihat output.</li>
                    <li>Tandai topik selesai; progres tersimpan di browser.</li>
                    <li>Kerjakan 5 soal kuis campuran tiap hari, ulangi yang salah.</li>
                    <li>Sebelum ujian: buka modul jebakan dan kerjakan tanpa lihat kunci.</li>
                </ul>
                <div class="link-row">
                    <a class="btn btn-sm" href="#/materi/MEMORI">Pointer &amp; Array</a>
                    <a class="btn btn-sm" href="#/materi/ALGO">Sorting</a>
                </div>
            </div>
            <div class="card">
                <h3>🧪 Lab sorting</h3>
                <p>Lihat langsung kenapa quick sort bisa O(n²) di data terurut, dan berapa swap yang dilakukan selection sort.</p>
                <p class="small muted">Bubble · Selection · Insertion · Merge · Quick</p>
                <div class="link-row"><a class="btn btn-sm btn-primary" href="#/lab">Buka lab →</a></div>
            </div>
        </section>`;
    }

    /* ---------------- materi ---------------- */
    function renderSidebar(activeCode, activeTopic) {
        const read = readSet();
        return `<aside class="side" id="side">
            <h4>Level 1</h4>
            ${MODULES.DASAR ? sideGroup(MODULES.DASAR, activeCode, activeTopic, read) : ''}
            <h4>Level 2</h4>
            ${MODULES.MEMORI ? sideGroup(MODULES.MEMORI, activeCode, activeTopic, read) : ''}
            ${MODULES.ALGO ? sideGroup(MODULES.ALGO, activeCode, activeTopic, read) : ''}
            <h4>Level 3</h4>
            ${MODULES.STL ? sideGroup(MODULES.STL, activeCode, activeTopic, read) : ''}
            <h4>Level 4</h4>
            ${MODULES.MODERN ? sideGroup(MODULES.MODERN, activeCode, activeTopic, read) : ''}
        </aside>`;
    }

    function sideGroup(mod, activeCode, activeTopic, read) {
        const links = mod.topics.map((t) => `
            <a class="side-link ${activeCode === mod.code && activeTopic === t.id ? 'active' : ''}"
               href="#/materi/${mod.code}/${t.id}">
                <span class="tick">${read.has(t.id) ? '✓' : '·'}</span>
                <span>${escapeHtml(t.title)}</span>
            </a>`).join('');
        return `<div class="side-group">
            <a class="side-link ${activeCode === mod.code && !activeTopic ? 'active' : ''}" href="#/materi/${mod.code}">
                <span class="tick">${moduleProgress(mod.code) === 100 ? '✓' : '▸'}</span>
                <b>${mod.emoji} ${escapeHtml(mod.name)}</b>
            </a>
            ${links}
        </div>`;
    }

    function renderMateri(code, topicId) {
        const mod = MODULES[code] || MODULES.DASAR;
        const read = readSet();
        const topics = mod.topics.map((t, i) => {
            const done = read.has(t.id);
            return `<article class="topic" id="t-${t.id}">
                <div class="topic-head">
                    <div>
                        <div class="kicker">${escapeHtml(t.kicker || `Topik ${i + 1}`)}</div>
                        <h2>${escapeHtml(t.title)}</h2>
                    </div>
                    <button class="read-toggle ${done ? 'done' : ''}" data-topic="${t.id}" type="button">
                        ${done ? '✓ selesai' : 'tandai selesai'}
                    </button>
                </div>
                <ul class="bullets">${t.points.map((p) => `<li>${inline(p)}</li>`).join('')}</ul>
                ${t.code ? codeBlock(t.code, t.codeLang || 'cpp') : ''}
                ${t.output ? `<div class="output-block"><div class="out-label">output</div><pre>${escapeHtml(t.output)}</pre></div>` : ''}
                ${t.table ? table(t.table) : ''}
                ${(t.notes || []).map(note).join('')}
            </article>`;
        }).join('');

        app.innerHTML = `
        <div class="page-head">
            <span class="eyebrow">Level ${mod.level} · ${escapeHtml(mod.code)}</span>
            <h1>${mod.emoji} ${escapeHtml(mod.name)}</h1>
            <p class="lead">${inline(mod.intro || '')}</p>
            <div class="link-row">
                <span class="chip accent">${mod.topics.length} topik</span>
                <span class="chip">${moduleProgress(mod.code)}% selesai</span>
                ${mod.code === 'MEMORI' ? '<a class="chip good" href="#/ujian">modul jebakan ujian →</a>' : ''}
                ${mod.code === 'ALGO' ? '<a class="chip good" href="#/lab">lab sorting →</a>' : ''}
            </div>
        </div>
        <div class="materi-layout">
            ${renderSidebar(mod.code, topicId)}
            <div>${topics}
                <div class="panel" style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">
                    <span class="small muted">Sudah paham modul ini?</span>
                    <a class="btn btn-sm btn-primary" href="#/kuis">Kerjakan kuis →</a>
                </div>
            </div>
        </div>`;

        if (topicId) {
            const el = document.getElementById(`t-${topicId}`);
            if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
        }
    }

    /* ---------------- exam module ---------------- */
    function renderExam() {
        const mem = MODULES.MEMORI;
        const demoIds = ['alamat-vs-nilai', 'precedence', 'array-decay', 'char-vs-int', 'past-the-end', 'ekuivalensi'];
        const demos = demoIds.map((id) => mem.topics.find((t) => t.id === id)).filter(Boolean);

        const rules = EXAM.rules.map((r) => `<div class="card">
            <span class="chip" style="margin-bottom:8px">${r.no}</span>
            <h3>${escapeHtml(r.title)}</h3>
            <p>${inline(r.body)}</p>
            <p class="small muted">🧩 ${inline(r.analogy)}</p>
        </div>`).join('');

        const demosHtml = demos.map((t, i) => `
            <article class="topic">
                <div class="kicker">Kasus ${String(i + 1).padStart(2, '0')}</div>
                <h2>${escapeHtml(t.title)}</h2>
                <ul class="bullets">${t.points.slice(0, 3).map((p) => `<li>${inline(p)}</li>`).join('')}</ul>
                ${codeBlock(t.code)}
                ${t.output ? `<div class="output-block"><div class="out-label">output pasti</div><pre>${escapeHtml(t.output)}</pre></div>` : ''}
                ${(t.notes || []).map(note).join('')}
            </article>`).join('');

        const qs = EXAM.questions.map((q, i) => `
            <div class="qa">
                <div class="qno">SOAL ${i + 1}</div>
                ${codeBlock(q.code)}
                <div class="q-text">${escapeHtml(q.q)}</div>
                <div class="opts">
                    ${Object.entries(q.options).map(([k, v]) => `<div><b>${k}.</b> ${escapeHtml(v)}</div>`).join('')}
                </div>
                <button class="btn btn-sm" data-reveal="${q.id}" type="button">Lihat kunci &amp; pembahasan</button>
                <div class="answer-key" id="key-${q.id}">
                    <span class="key-badge">Jawaban: ${q.answer}</span>
                    <ol>${q.steps.map((s) => `<li>${inline(s)}</li>`).join('')}</ol>
                    <p class="small" style="margin:10px 0 0"><b>Kenapa menjebak:</b> ${inline(q.trap)}</p>
                </div>
            </div>`).join('');

        app.innerHTML = `
        <div class="page-head">
            <span class="eyebrow">Modul ujian · Level 2</span>
            <h1>${escapeHtml(EXAM.title)}</h1>
            <p class="lead">${inline(EXAM.subtitle)}</p>
            <div class="link-row">
                <button class="btn btn-sm" id="revealAll" type="button">Buka semua kunci</button>
                <a class="btn btn-sm btn-ghost" href="#/kuis">Mode kuis campuran →</a>
            </div>
        </div>
        <div class="exam-note">${inline(EXAM.intro)}</div>

        <div class="exam-part">Bagian 1 · Rangkuman konsep &amp; aturan main</div>
        <div class="grid-2">${rules}</div>

        <div class="exam-part">Bagian 2 · Contoh kode &amp; simulasi output</div>
        ${demosHtml}

        <div class="exam-part">Bagian 3 · Latihan kuis ujian (5 soal tracing)</div>
        <p class="small muted">Kerjakan dulu di kertas. Kunci dan pembahasan langkah-demi-langkah ada di bawah tiap soal.</p>
        ${qs}

        <div class="panel" style="margin-top:20px">
            <h3>Closing</h3>
            <p class="small">${inline(EXAM.closing)}</p>
            <div class="link-row">
                <a class="btn btn-sm btn-primary" href="#/materi/MEMORI">Baca ulang materi pointer →</a>
                <a class="btn btn-sm" href="#/ref">Cheat sheet →</a>
            </div>
        </div>`;
    }

    /* ---------------- reference ---------------- */
    function renderRef() {
        const glossary = GLOSSARY.map((g) => `<tr><td><strong>${escapeHtml(g.term)}</strong></td><td>${inline(g.def)}</td></tr>`).join('');
        app.innerHTML = `
        <div class="page-head">
            <span class="eyebrow">Referensi cepat</span>
            <h1>Cheat sheet &amp; glosarium</h1>
            <p class="lead">Hal-hal yang paling sering lupa saat ujian, plus bahan bacaan lengkap di folder <code>materi/</code>.</p>
        </div>

        <div class="grid-2">
            <div class="card">
                <h3>Pointer dalam 10 detik</h3>
                <ul>
                    <li><code>p</code> alamat · <code>*p</code> nilai · <code>&amp;p</code> alamat pointer</li>
                    <li><code>*p++</code> ambil lalu maju · <code>(*p)++</code> nilai naik</li>
                    <li><code>*++p</code> maju lalu ambil · <code>++*p</code> nilai naik, hasil baru</li>
                    <li><code>a[i] ≡ *(a+i) ≡ i[a]</code></li>
                    <li><code>a + n</code> boleh · <code>*(a + n)</code> UB</li>
                </ul>
            </div>
            <div class="card">
                <h3>Compile yang benar</h3>
                <ul>
                    <li><code>g++ -std=c++17 -Wall -Wextra -Wpedantic</code></li>
                    <li><code>-fsanitize=address,undefined</code> untuk UB</li>
                    <li><code>-O2 -g</code> saat profiling</li>
                    <li><code>valgrind --leak-check=full</code> untuk kebocoran</li>
                </ul>
            </div>
        </div>

        <h2 style="margin-top:32px">Kompleksitas sorting</h2>
        ${table({
            head: ['Algoritma', 'Average', 'Worst', 'Ruang', 'Stabil', 'Catatan'],
            rows: [
                ['Bubble', 'O(n²)', 'O(n²)', 'O(1)', 'ya', 'hanya untuk belajar'],
                ['Selection', 'O(n²)', 'O(n²)', 'O(1)', 'tidak', 'swap paling sedikit'],
                ['Insertion', 'O(n²)', 'O(n²)', 'O(1)', 'ya', 'hebat untuk n kecil / hampir terurut'],
                ['Merge', 'O(n log n)', 'O(n log n)', 'O(n)', 'ya', 'pilihan kalau butuh stabil'],
                ['Quick', 'O(n log n)', 'O(n²)', 'O(log n)', 'tidak', 'paling cepat rata-rata in-memory'],
                ['Heap', 'O(n log n)', 'O(n log n)', 'O(1)', 'tidak', 'worst-case terjamin'],
                ['std::sort', 'O(n log n)', 'O(n log n)', 'O(log n)', 'tidak', 'introsort — default di C++'],
                ['std::stable_sort', 'O(n log n)', 'O(n log² n)', 'O(n)', 'ya', 'kalau stabilitas wajib'],
            ],
        })}

        <h2 style="margin-top:32px">Glosarium</h2>
        <div class="table-wrap"><table><thead><tr><th>Istilah</th><th>Arti</th></tr></thead><tbody>${glossary}</tbody></table></div>

        <h2 style="margin-top:32px">Bahan bacaan lengkap (markdown)</h2>
        <div class="card">
            <p class="small muted">Modul long-form ada di folder <code>myujianbot/materi/</code>.</p>
            <ul>
                <li><a href="../materi/00-peta-belajar.md">00 — Peta belajar &amp; jadwal</a></li>
                <li><a href="../materi/01-level-1-fondasi.md">01 — Level 1: Fondasi C++</a></li>
                <li><a href="../materi/02-level-2-pointer-array.md">02 — Level 2: Pointer, Array &amp; Memori</a></li>
                <li><a href="../materi/03-modul-jebakan-pointer.md">03 — Modul jebakan ujian (Bagian 1–3)</a></li>
                <li><a href="../materi/04-algoritma-sorting.md">04 — Algoritma &amp; Sorting</a></li>
                <li><a href="../materi/05-level-3-stl-modern.md">05 — Level 3–4: STL &amp; Modern C++</a></li>
                <li><a href="../materi/06-best-practice-use-case.md">06 — Best practice, alternatif, use case</a></li>
            </ul>
        </div>`;
    }

    /* ---------------- quiz ---------------- */
    const quizState = {
        pool: [],
        idx: 0,
        score: 0,
        answers: [],
        active: false,
    };

    function examAsQuiz() {
        return EXAM.questions.map((q) => ({
            id: q.id,
            module: 'MEMORI',
            level: 2,
            difficulty: 4,
            code: q.code,
            q: q.q,
            options: q.options,
            answer: q.answer,
            explain: q.steps,
            trap: q.trap,
        }));
    }

    function shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function renderQuiz() {
        if (!quizState.active) {
            const counts = ['DASAR', 'MEMORI', 'ALGO', 'STL', 'MODERN'].map((c) => {
                const n = QUIZ.filter((q) => q.module === c).length + (c === 'MEMORI' ? EXAM.questions.length : 0);
                return `<option value="${c}">${MODULES[c].emoji} ${MODULES[c].name} (${n} soal)</option>`;
            }).join('');

            app.innerHTML = `
            <div class="quiz-shell">
                <div class="page-head" style="text-align:center">
                    <span class="eyebrow" style="justify-content:center">Latihan</span>
                    <h1>Kuis tracing</h1>
                    <p class="lead" style="margin:0 auto">Pilih modul dan jumlah soal. Setiap jawaban langsung dibahas langkah demi langkah.</p>
                </div>
                <div class="panel">
                    <div class="range-row"><span>Modul</span>
                        <select id="quizModule" style="flex:1;padding:9px;border-radius:9px;border:1px solid var(--border);background:var(--panel-solid);color:var(--text);font:inherit">
                            <option value="campur">🎲 Campur semua modul</option>
                            ${counts}
                        </select>
                    </div>
                    <div class="range-row"><span>Jumlah</span>
                        <select id="quizCount" style="flex:1;padding:9px;border-radius:9px;border:1px solid var(--border);background:var(--panel-solid);color:var(--text);font:inherit">
                            <option value="5">5 soal (cepat)</option>
                            <option value="10" selected>10 soal</option>
                            <option value="20">20 soal (panjang)</option>
                        </select>
                    </div>
                    <button class="btn btn-primary" id="startQuiz" type="button" style="width:100%;justify-content:center;margin-top:8px">Mulai kuis →</button>
                    <p class="small muted" style="margin:14px 0 0;text-align:center">${QUIZ.length + EXAM.questions.length} soal tersedia · tanpa batas waktu</p>
                </div>
            </div>`;
            document.getElementById('startQuiz').addEventListener('click', () => {
                const mod = document.getElementById('quizModule').value;
                const count = Number(document.getElementById('quizCount').value);
                let pool = [...QUIZ, ...examAsQuiz()];
                if (mod !== 'campur') pool = pool.filter((q) => q.module === mod);
                quizState.pool = shuffle(pool).slice(0, count);
                quizState.idx = 0;
                quizState.score = 0;
                quizState.answers = [];
                quizState.active = true;
                renderQuiz();
            });
            return;
        }

        if (quizState.idx >= quizState.pool.length) {
            renderQuizResult();
            return;
        }

        const q = quizState.pool[quizState.idx];
        const pct = Math.round((quizState.idx / quizState.pool.length) * 100);
        app.innerHTML = `
        <div class="quiz-shell">
            <div class="quiz-top">
                <span class="chip accent">Soal ${quizState.idx + 1}/${quizState.pool.length}</span>
                <div class="quiz-progress"><div style="width:${pct}%"></div></div>
                <span class="chip">skor ${quizState.score}</span>
            </div>
            <div class="panel">
                <div class="q-meta">
                    <span class="chip">${MODULES[q.module].emoji} ${escapeHtml(MODULES[q.module].name)}</span>
                    <span class="chip">${'★'.repeat(q.difficulty)}${'☆'.repeat(5 - q.difficulty)}</span>
                </div>
                ${codeBlock(q.code)}
                <div class="q-text">${inline(q.q)}</div>
                <div class="options" id="options">
                    ${Object.entries(q.options).map(([k, v]) => `
                        <button class="option" data-ans="${k}" type="button">
                            <span class="letter">${k}</span>
                            <span class="opt-text">${escapeHtml(v)}</span>
                        </button>`).join('')}
                </div>
                <div id="quizFeedback"></div>
            </div>
        </div>`;

        document.querySelectorAll('#options .option').forEach((btn) => {
            btn.addEventListener('click', () => answerQuestion(q, btn.dataset.ans));
        });
    }

    function answerQuestion(q, choice) {
        const correct = choice === q.answer;
        quizState.answers.push({ q, choice, correct });
        if (correct) quizState.score++;

        document.querySelectorAll('#options .option').forEach((btn) => {
            btn.disabled = true;
            if (btn.dataset.ans === q.answer) btn.classList.add('correct');
            if (btn.dataset.ans === choice && !correct) btn.classList.add('wrong');
        });

        const last = quizState.idx === quizState.pool.length - 1;
        const fb = document.getElementById('quizFeedback');
        fb.innerHTML = `
            <div class="explain">
                <h4>${correct ? '✓ Benar' : `✗ Kurang tepat — jawaban: ${q.answer}`}</h4>
                <ol>${q.explain.map((s) => `<li>${inline(s)}</li>`).join('')}</ol>
                ${q.trap ? `<p class="small" style="margin:10px 0 0"><b>Jebakan:</b> ${inline(q.trap)}</p>` : ''}
            </div>
            <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
                <button class="btn btn-primary" id="nextQ" type="button">${last ? 'Lihat hasil →' : 'Soal berikutnya →'}</button>
                <button class="btn btn-ghost" id="quitQ" type="button">Berhenti</button>
            </div>`;

        document.getElementById('nextQ').addEventListener('click', () => {
            quizState.idx++;
            renderQuiz();
        });
        document.getElementById('quitQ').addEventListener('click', () => {
            quizState.active = false;
            renderQuiz();
        });
    }

    function renderQuizResult() {
        const total = quizState.pool.length;
        const pct = total ? Math.round((quizState.score / total) * 100) : 0;
        const verdict = pct >= 80 ? 'Solid. Siap ujian.' : pct >= 50 ? 'Lumayan — ulangi topik yang salah.' : 'Balik ke materi dulu, terutama pointer & precedence.';
        const review = quizState.answers.map((a, i) => `
            <div class="review-item">
                <div class="ri-head">
                    <span class="badge ${a.correct ? 'good' : 'bad'}">${a.correct ? 'benar' : 'salah'}</span>
                    <span>Soal ${i + 1} · ${escapeHtml(MODULES[a.q.module].name)}</span>
                </div>
                <p class="small muted" style="margin-bottom:4px">Jawabanmu: <b>${a.choice}</b> · kunci: <b>${a.q.answer}</b></p>
                <p>${inline(a.q.explain[0] || '')}</p>
            </div>`).join('');

        app.innerHTML = `
        <div class="quiz-shell">
            <div class="panel quiz-result">
                <div class="score-ring" style="--pct:${pct}%">
                    <div class="val">${pct}%<small>${quizState.score}/${total}</small></div>
                </div>
                <h2>${escapeHtml(verdict)}</h2>
                <p class="lead" style="margin:0 auto 18px">Kamu menjawab benar ${quizState.score} dari ${total} soal.</p>
                <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
                    <button class="btn btn-primary" id="retryQuiz" type="button">Ulangi</button>
                    <a class="btn" href="#/materi/${quizState.answers[0]?.q.module || 'MEMORI'}">Baca materi</a>
                    <a class="btn btn-ghost" href="#/ujian">Modul jebakan</a>
                </div>
            </div>
            <h2 style="margin:26px 0 12px">Review jawaban</h2>
            ${review}
        </div>`;

        document.getElementById('retryQuiz').addEventListener('click', () => {
            quizState.active = false;
            renderQuiz();
        });
    }

    /* ---------------- sorting lab ---------------- */
    const LAB_ALGOS = {
        bubble: { name: 'Bubble', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'ya' },
        selection: { name: 'Selection', best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'tidak' },
        insertion: { name: 'Insertion', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'ya' },
        merge: { name: 'Merge', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: 'ya' },
        quick: { name: 'Quick', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: 'tidak' },
    };

    const lab = {
        algo: 'bubble',
        arr: [],
        steps: [],
        cursor: 0,
        timer: null,
        playing: false,
        speed: 220,
        size: 14,
    };

    function stopLab() {
        if (lab.timer) { clearTimeout(lab.timer); lab.timer = null; }
        lab.playing = false;
    }

    function genSteps(algo, input) {
        const a = [...input];
        const steps = [];
        let cmp = 0, swp = 0;
        const snap = (extra = {}) => steps.push({ arr: [...a], cmp, swp, ...extra });

        if (algo === 'bubble') {
            const n = a.length;
            const sorted = new Set();
            for (let i = 0; i < n - 1; i++) {
                let swapped = false;
                for (let j = 0; j < n - 1 - i; j++) {
                    cmp++;
                    snap({ cmpPair: [j, j + 1], sorted: [...sorted] });
                    if (a[j] > a[j + 1]) {
                        [a[j], a[j + 1]] = [a[j + 1], a[j]];
                        swp++; swapped = true;
                        snap({ swapPair: [j, j + 1], sorted: [...sorted] });
                    }
                }
                sorted.add(n - 1 - i);
                snap({ sorted: [...sorted] });
                if (!swapped) break;
            }
        } else if (algo === 'selection') {
            const n = a.length;
            const sorted = new Set();
            for (let i = 0; i < n - 1; i++) {
                let m = i;
                for (let j = i + 1; j < n; j++) {
                    cmp++;
                    snap({ cmpPair: [m, j], sorted: [...sorted], pivot: i });
                    if (a[j] < a[m]) m = j;
                }
                if (m !== i) {
                    [a[i], a[m]] = [a[m], a[i]];
                    swp++;
                    snap({ swapPair: [i, m], sorted: [...sorted], pivot: i });
                }
                sorted.add(i);
                snap({ sorted: [...sorted] });
            }
        } else if (algo === 'insertion') {
            for (let i = 1; i < a.length; i++) {
                const key = a[i];
                let j = i - 1;
                snap({ active: i, sorted: [] });
                while (j >= 0 && a[j] > key) {
                    cmp++;
                    snap({ cmpPair: [j, j + 1], active: i });
                    a[j + 1] = a[j];
                    swp++;
                    snap({ swapPair: [j, j + 1], active: i });
                    --j;
                }
                a[j + 1] = key;
                snap({ active: j + 1 });
            }
        } else if (algo === 'merge') {
            const mergeSort = (l, r) => {
                if (l >= r) return;
                const mid = l + Math.floor((r - l) / 2);
                mergeSort(l, mid);
                mergeSort(mid + 1, r);
                const tmp = [];
                let i = l, j = mid + 1;
                while (i <= mid && j <= r) {
                    cmp++;
                    snap({ cmpPair: [i, j], range: [l, r] });
                    if (a[i] <= a[j]) tmp.push(a[i++]);
                    else tmp.push(a[j++]);
                }
                while (i <= mid) tmp.push(a[i++]);
                while (j <= r) tmp.push(a[j++]);
                for (let k = 0; k < tmp.length; k++) {
                    a[l + k] = tmp[k];
                    swp++;
                    snap({ swapPair: [l + k, l + k], range: [l, r] });
                }
            };
            mergeSort(0, a.length - 1);
        } else if (algo === 'quick') {
            const sorted = new Set();
            const partition = (lo, hi) => {
                const pivot = a[hi];
                let i = lo - 1;
                for (let j = lo; j < hi; j++) {
                    cmp++;
                    snap({ cmpPair: [j, hi], pivot: hi, sorted: [...sorted] });
                    if (a[j] <= pivot) {
                        i++;
                        if (i !== j) {
                            [a[i], a[j]] = [a[j], a[i]];
                            swp++;
                            snap({ swapPair: [i, j], pivot: hi, sorted: [...sorted] });
                        }
                    }
                }
                [a[i + 1], a[hi]] = [a[hi], a[i + 1]];
                swp++;
                sorted.add(i + 1);
                snap({ swapPair: [i + 1, hi], pivot: i + 1, sorted: [...sorted] });
                return i + 1;
            };
            const qs = (lo, hi) => {
                if (lo >= hi) {
                    if (lo === hi) { sorted.add(lo); snap({ sorted: [...sorted] }); }
                    return;
                }
                const p = partition(lo, hi);
                qs(lo, p - 1);
                qs(p + 1, hi);
            };
            qs(0, a.length - 1);
        }

        steps.push({ arr: [...a], cmp, swp, sorted: a.map((_, i) => i), done: true });
        return steps;
    }

    function randomArr(n, presets) {
        if (presets === 'sorted') return Array.from({ length: n }, (_, i) => i + 1);
        if (presets === 'reverse') return Array.from({ length: n }, (_, i) => n - i);
        if (presets === 'dupes') return Array.from({ length: n }, () => 2 + Math.floor(Math.random() * 4));
        return Array.from({ length: n }, () => 2 + Math.floor(Math.random() * 48));
    }

    function renderLab() {
        app.innerHTML = `
        <div class="page-head">
            <span class="eyebrow">Laboratorium</span>
            <h1>Sorting visualizer</h1>
            <p class="lead">Step through algoritma, lihat perbandingan (kuning), swap (merah), pivot (ungu), dan bagian yang sudah final (hijau).</p>
        </div>
        <div class="algo-tabs" id="algoTabs">
            ${Object.entries(LAB_ALGOS).map(([k, v]) => `<button class="algo-tab ${k === lab.algo ? 'active' : ''}" data-algo="${k}" type="button">${v.name}</button>`).join('')}
        </div>
        <div class="lab-grid">
            <div class="panel">
                <div class="bars" id="bars"></div>
                <div class="lab-controls">
                    <button class="btn btn-sm" id="labPlay" type="button">▶ Play</button>
                    <button class="btn btn-sm" id="labPrev" type="button">←</button>
                    <button class="btn btn-sm" id="labNext" type="button">→</button>
                    <button class="btn btn-sm" id="labReset" type="button">Reset</button>
                    <button class="btn btn-sm" id="labShuffle" type="button">Acak</button>
                    <select id="labPreset" class="btn btn-sm" style="padding:7px 10px">
                        <option value="random">data acak</option>
                        <option value="sorted">sudah terurut</option>
                        <option value="reverse">terbalik</option>
                        <option value="dupes">banyak duplikat</option>
                    </select>
                </div>
                <div class="range-row"><span>n</span><input type="range" id="labSize" min="6" max="30" value="${lab.size}" /><span id="labSizeVal">${lab.size}</span></div>
                <div class="range-row"><span>speed</span><input type="range" id="labSpeed" min="1" max="10" value="6" /><span id="labSpeedVal">6×</span></div>
                <div class="lab-stats">
                    <span>step <b id="stStep">0/0</b></span>
                    <span>comparisons <b id="stCmp">0</b></span>
                    <span>swaps/writes <b id="stSwp">0</b></span>
                </div>
                <div class="legend">
                    <span><i style="background:var(--warm)"></i>dibandingkan</span>
                    <span><i style="background:var(--bad)"></i>swap / tulis</span>
                    <span><i style="background:var(--accent-2)"></i>pivot</span>
                    <span><i style="background:var(--good)"></i>final</span>
                </div>
            </div>
            <div class="panel">
                <h3 id="algoTitle">Bubble sort</h3>
                <div id="algoMeta"></div>
                <p class="small muted" id="algoHint"></p>
                <div class="note info" style="margin-top:14px">
                    <span class="ico">🧪</span>
                    <div>Coba preset <b>sudah terurut</b> dengan <b>Quick</b>: perhatikan jumlah perbandingan meledak. Itulah kasus terburuk O(n²).</div>
                </div>
            </div>
        </div>`;

        document.getElementById('algoTabs').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-algo]');
            if (!btn) return;
            lab.algo = btn.dataset.algo;
            document.querySelectorAll('.algo-tab').forEach((b) => b.classList.toggle('active', b === btn));
            resetLab();
        });

        document.getElementById('labPlay').addEventListener('click', toggleLab);
        document.getElementById('labNext').addEventListener('click', () => { pauseLab(); moveLab(1); });
        document.getElementById('labPrev').addEventListener('click', () => { pauseLab(); moveLab(-1); });
        document.getElementById('labReset').addEventListener('click', () => { pauseLab(); lab.cursor = 0; drawLab(); });
        document.getElementById('labShuffle').addEventListener('click', () => { pauseLab(); resetLab(); });
        document.getElementById('labPreset').addEventListener('change', () => { pauseLab(); resetLab(); });
        document.getElementById('labSize').addEventListener('input', (e) => {
            lab.size = Number(e.target.value);
            document.getElementById('labSizeVal').textContent = lab.size;
            pauseLab();
            resetLab();
        });
        document.getElementById('labSpeed').addEventListener('input', (e) => {
            const v = Number(e.target.value);
            lab.speed = 1250 / v;
            document.getElementById('labSpeedVal').textContent = `${v}×`;
            if (lab.playing) { pauseLab(); playLab(); }
        });

        resetLab();
    }

    function resetLab() {
        lab.arr = randomArr(lab.size, document.getElementById('labPreset')?.value || 'random');
        lab.steps = genSteps(lab.algo, lab.arr);
        lab.cursor = 0;
        drawLab();
        drawAlgoMeta();
    }

    function drawAlgoMeta() {
        const m = LAB_ALGOS[lab.algo];
        const meta = document.getElementById('algoMeta');
        meta.innerHTML = `
            <div class="table-wrap" style="margin-top:0"><table style="min-width:0">
                <tbody>
                    <tr><td>best</td><td><b>${m.best}</b></td></tr>
                    <tr><td>average</td><td><b>${m.avg}</b></td></tr>
                    <tr><td>worst</td><td><b>${m.worst}</b></td></tr>
                    <tr><td>space</td><td><b>${m.space}</b></td></tr>
                    <tr><td>stabil</td><td><b>${m.stable}</b></td></tr>
                </tbody>
            </table></div>`;
        const hints = {
            bubble: 'Membandingkan pasangan bersebelahan. Dengan flag swapped, data yang sudah terurut selesai dalam satu pass.',
            selection: 'Cari minimum lalu tukar ke depan. Swap paling sedikit, perbandingan selalu n(n-1)/2.',
            insertion: 'Menyisipkan elemen ke posisi yang benar. Sangat cepat kalau data hampir terurut.',
            merge: 'Bagi dua terus-menerus lalu merge. Stabil; butuh array bantu O(n).',
            quick: 'Partisi di sekitar pivot. Coba data terurut untuk melihat worst case O(n²).',
        };
        document.getElementById('algoHint').textContent = hints[lab.algo];
    }

    function drawLab() {
        const step = lab.steps[lab.cursor];
        if (!step) return;
        const bars = document.getElementById('bars');
        const max = Math.max(...step.arr);
        const showVal = step.arr.length <= 20;
        const sortedSet = new Set(step.sorted || []);
        const [ca, cb] = step.cmpPair || [];
        const [sa, sb] = step.swapPair || [];

        bars.innerHTML = step.arr.map((v, i) => {
            let cls = 'bar';
            if (sortedSet.has(i)) cls += ' sorted';
            else if (i === step.pivot) cls += ' pivot';
            else if (i === ca || i === cb) cls += ' cmp';
            else if (i === sa || i === sb) cls += ' swap';
            const h = 8 + (v / max) * 92;
            return `<div class="${cls}" style="height:${h}%">${showVal ? `<span class="v">${v}</span>` : ''}</div>`;
        }).join('');

        document.getElementById('stStep').textContent = `${lab.cursor + 1}/${lab.steps.length}`;
        document.getElementById('stCmp').textContent = step.cmp;
        document.getElementById('stSwp').textContent = step.swp;

        const playBtn = document.getElementById('labPlay');
        if (playBtn) playBtn.textContent = lab.playing ? '❚❚ Pause' : '▶ Play';
    }

    function moveLab(d) {
        const next = lab.cursor + d;
        if (next < 0 || next >= lab.steps.length) return;
        lab.cursor = next;
        drawLab();
        if (lab.cursor === lab.steps.length - 1) pauseLab();
    }

    function playLab() {
        if (lab.cursor >= lab.steps.length - 1) lab.cursor = 0;
        lab.playing = true;
        const tick = () => {
            if (!lab.playing) return;
            if (lab.cursor >= lab.steps.length - 1) { pauseLab(); drawLab(); return; }
            lab.cursor++;
            drawLab();
            lab.timer = setTimeout(tick, lab.speed);
        };
        tick();
        drawLab();
    }

    function pauseLab() {
        lab.playing = false;
        if (lab.timer) { clearTimeout(lab.timer); lab.timer = null; }
        drawLab();
    }

    function toggleLab() {
        if (lab.playing) pauseLab();
        else playLab();
    }

    /* ---------------- global events ---------------- */
    document.addEventListener('click', (e) => {
        const copyBtn = e.target.closest('.cb-copy');
        if (copyBtn) {
            const el = document.getElementById(copyBtn.dataset.copy);
            const text = el ? el.textContent : '';
            navigator.clipboard?.writeText(text).then(() => toast('Kode disalin', 'good'))
                .catch(() => toast('Gagal menyalin', 'bad'));
            return;
        }

        const readBtn = e.target.closest('.read-toggle');
        if (readBtn) {
            const id = readBtn.dataset.topic;
            const on = !readSet().has(id);
            markRead(id, on);
            readBtn.classList.toggle('done', on);
            readBtn.textContent = on ? '✓ selesai' : 'tandai selesai';
            toast(on ? 'Ditandai selesai' : 'Tanda dihapus', on ? 'good' : '');
            return;
        }

        const reveal = e.target.closest('[data-reveal]');
        if (reveal) {
            const key = document.getElementById(`key-${reveal.dataset.reveal}`);
            if (key) {
                const open = key.classList.toggle('open');
                reveal.textContent = open ? 'Sembunyikan kunci' : 'Lihat kunci & pembahasan';
            }
            return;
        }

        if (e.target.id === 'revealAll') {
            document.querySelectorAll('.answer-key').forEach((k) => k.classList.add('open'));
            document.querySelectorAll('[data-reveal]').forEach((b) => { b.textContent = 'Sembunyikan kunci'; });
            toast('Semua kunci dibuka');
            return;
        }

        if (e.target.closest('#menuBtn')) {
            nav.classList.toggle('open');
            document.getElementById('side')?.classList.toggle('open');
            return;
        }

        if (e.target.closest('#themeToggle')) {
            const cur = document.documentElement.getAttribute('data-theme');
            const next = cur === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', next);
            store.set('myujianbot.theme', next);
            return;
        }

        if (e.target.closest('#nav a')) nav.classList.remove('open');
    });

    window.addEventListener('hashchange', render);
    window.addEventListener('keydown', (e) => {
        if (parseRoute().view !== 'lab') return;
        if (e.target.matches('input, select, textarea')) return;
        if (e.key === 'ArrowRight') { pauseLab(); moveLab(1); }
        if (e.key === 'ArrowLeft') { pauseLab(); moveLab(-1); }
        if (e.key === ' ') { e.preventDefault(); toggleLab(); }
    });

    const savedTheme = store.get('myujianbot.theme');
    if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);

    render();
})();
