// Gerçek sayfa çıktılarından görsel listesi çıkar. Önizlemeler site haritasına girmez.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createHash} = require('node:crypto');

function imageSitemap(outputs, origin) {
    const hashes = new Map();
    function localFile(src, page) {
        const url = new URL(src, page);
        assert.equal(url.origin, new URL(origin).origin);
        const file = decodeURIComponent(url.pathname.slice(1));
        assert(fs.existsSync(file) && fs.statSync(file).isFile(), 'Eksik görsel: ' + file);
        return {file, url: url.href};
    }
    function photos(html, page) {
        const unique = new Map();
        for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
            const attrs = Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1],m[2]]));
            assert(attrs.src && attrs.alt !== undefined, tag);
            const src = localFile(attrs.src, page);
            if (attrs.class === 'blurred-bg') {
                assert.equal(attrs.alt, '', tag);
                continue;
            }
            if (!src.file.startsWith('images/') && !/^[^/]+\.jpe?g$/i.test(src.file)) continue;
            assert(attrs.alt.trim(), tag);
            let best = src;
            let width = 0;
            for (const candidate of (attrs.srcset || '').split(',')) {
                if (!candidate.trim()) continue;
                const [path, size] = candidate.trim().split(/\s+/);
                const file = localFile(path, page);
                assert(/^\d+w$/.test(size), candidate);
                if (parseInt(size, 10) > width) {
                    width = parseInt(size, 10);
                    best = file;
                }
            }
            if (!hashes.has(best.file)) {
                hashes.set(best.file, createHash('sha256').update(fs.readFileSync(best.file)).digest('hex'));
            }
            const hash = hashes.get(best.file);
            if (!unique.has(hash)) unique.set(hash, best.url);
        }
        return [...unique.values()];
    }
    const entries = outputs.map(([file, html]) => {
        const page = new URL(file, origin).href.replace(/index\.html$/, '');
        const urls = photos(html, page);
        assert(urls.length > 0 && urls.length <= 1000, page);
        const images = urls.map(src =>
            `    <image:image><image:loc>${src.replaceAll('&','&amp;')}</image:loc></image:image>`);
        return ['  <url>', '    <loc>'+page+'</loc>', ...images, '  </url>'].join('\n');
    });
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>
`;
}
module.exports = imageSitemap;
