#!/usr/bin/env node
/**
 * Static server untuk app belajar (tanpa dependency, tanpa database).
 * Jalankan: npm run web  ->  http://localhost:8080
 *
 * Bind ke 0.0.0.0 supaya bisa diakses lewat preview / container.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.WEB_PORT || process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.md': 'text/plain; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
};

function send(res, status, body, type = 'text/plain; charset=utf-8') {
    res.writeHead(status, {
        'Content-Type': type,
        'Cache-Control': 'no-cache',
        'Access-Control-Allow-Origin': '*',
    });
    res.end(body);
}

const server = http.createServer((req, res) => {
    let urlPath;
    try {
        urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
        return send(res, 400, 'Bad request');
    }

    if (urlPath === '/') urlPath = '/index.html';

    // Cari di root repo, lalu di public/ — supaya app bisa dibuka dari
    // "/" maupun "/public/index.html" dengan aset relatif yang sama.
    const candidates = [
        path.normalize(path.join(ROOT, 'public', urlPath)),
        path.normalize(path.join(ROOT, urlPath)),
    ].filter((p, i, arr) => p.startsWith(ROOT) && arr.indexOf(p) === i);

    const filePath = candidates.find((p) => {
        try { return fs.statSync(p).isFile(); } catch { return false; }
    });

    if (!filePath) {
        return send(res, 404, 'Not found');
    }

    fs.stat(filePath, (err, stat) => {
        if (err || !stat.isFile()) {
            return send(res, 404, 'Not found');
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
            'Content-Type': MIME[ext] || 'application/octet-stream',
            'Cache-Control': 'no-cache',
            'Access-Control-Allow-Origin': '*',
        });
        fs.createReadStream(filePath).pipe(res);
    });
});

server.listen(PORT, HOST, () => {
    console.log(`MyUjianBot web app → http://${HOST}:${PORT}/`);
});
