// Derlenmiş HTML'yi denetle. Yalnızca adres üreticisinin çıktısına güvenme.
const assert = require('node:assert/strict');

module.exports = function verifyLocales(outputs, origin, languages) {
    const pages = new Map();
    const descriptions = new Set();
    const titles = new Set();
    for (const [file, html] of outputs) {
        const address = new URL(file, origin).href.replace(/index\.html$/, '');
        const read = pattern => {
            const values = [...html.matchAll(pattern)];
            assert.equal(values.length, 1, file + ' ' + pattern);
            assert(values[0][1].trim(), file);
            return values[0][1];
        };
        const lang = read(/<html lang="([^"]+)"/g);
        const topic = html.match(/<body data-topic="([^"]+)"/)?.[1] || 'home';
        const canonical = read(/<link rel="canonical" href="([^"]+)"/g);
        assert.equal(canonical, address, file);
        assert.equal(read(/property="og:url" content="([^"]+)"/g), address);
        assert.equal(read(/property="og:locale"[^>]* content="([^"]+)"/g).split('_')[0], lang);
        read(/property="og:image:alt"[^>]* content="([^"]+)"/g);
        const title = read(/<title[^>]*>([^<]+)<\/title>/g);
        const desc = read(/name="description"[^>]* content="([^"]+)"/g);
        assert(!titles.has(title) && !descriptions.has(desc), file + ' yinelenen başlık veya açıklama');
        titles.add(title);
        descriptions.add(desc);
        const entries = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
        const links = new Map(entries.map(([, code, href]) => [code,href]));
        assert.equal(entries.length, languages.length + 1, file);
        assert.equal(links.get(lang), address);
        assert.equal(links.get('x-default'), links.get('tr'));
        pages.set(address, {lang, topic, links});
    }
    for (const [address, page] of pages) {
        for (const code of languages) {
            const target = pages.get(page.links.get(code));
            assert(target && target.lang === code && target.topic === page.topic, address + ' → ' + code);
            assert.equal(target.links.get(page.lang), address);
        }
    }
};
