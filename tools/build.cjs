// node tools/build.cjs — Türkçe index.html şablonunu ve lang/*.js dosyalarını kullanır.
const fs = require('node:fs');
const assert = require('node:assert/strict');
process.chdir(__dirname + '/..');
const origin = 'https://ozgebungalow.com/';
const languages = ['tr', 'en', 'de', 'ru'];
const url = lang => origin + (lang === 'tr' ? '' : lang + '/');
const escapeHtml = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
// Kapak fotoğrafı için tarayıcıya HTML gövdesinden önce aynı boyut seçeneklerini ver.
const template = fs.readFileSync('index.html', 'utf8');
const hero = template.match(/<img [^>]+data-alt="nature"[^>]*>/)[0];
const candidates = hero.match(/ srcset="([^"]+)"/)[1];
const sizes = hero.match(/ sizes="([^"]+)"/)[1];
const source = template
    .replace(/        <link rel="preload" as="image" imagesrcset=.*\n/, '')
    .replace(/(<meta name="viewport"[^>]+>)/,
        `$1\n        <link rel="preload" as="image" imagesrcset="${candidates}" imagesizes="${sizes}" fetchpriority="high">`);
global.window = {};
for (const lang of languages) require('../lang/' + lang + '.js');

function seo(lang) {
    const links = [...languages, 'x-default'].map(code =>
        `<link rel="alternate" hreflang="${code}" href="${url(code === 'x-default' ? 'tr' : code)}">`);
    return ['<!-- SEO -->', `<link rel="canonical" href="${url(lang)}">`, ...links, '<!-- /SEO -->'].join('\n        ');
}

function hotel(lang, d) {
    const room = key => ({
        '@type': 'HotelRoom', name: d[key],
        floorSize: {'@type': 'QuantitativeValue', value: 30, unitCode: 'MTK'}
    });
    return {
        '@context': 'https://schema.org', '@type': 'Hotel', '@id': origin + '#hotel',
        name: 'Çıralı Özge Bungalow', url: url(lang), description: d.hotelDescription,
        image: ['galeri1','standart1','ranza1','yoga2'].map(name => origin + 'images/' + name + '-1600.webp'),
        address: {
            '@type': 'PostalAddress', streetAddress: 'Ulupınar Mah. Çıralı Sok. No: 445/1',
            addressLocality: 'Kemer', addressRegion: 'Antalya', addressCountry: 'TR'
        },
        telephone: '+905336315400', email: 'info@ozgehotel.com', numberOfRooms: 13,
        foundingDate: '2007-05',
        sameAs: ['https://instagram.com/ozgebungalow', 'https://facebook.com/ozgebungalow'],
        amenityFeature: ['wifi','beachChairs','yogaMats'].map(key =>
            ({'@type': 'LocationFeatureSpecification', name: d[key], value: true})),
        containsPlace: [room('standard'), room('family'), {'@type': 'Place', name: d.yoga}]
    };
}

// JavaScript çalışmazsa da üç yorum okunabilir.
function staticReviews(lang, text) {
    const guests = [
        ['zeynep', 'Zeynep Özen', 'tr'],
        ['fly', 'Fly Yoga', 'ru'],
        ['wilma', 'Wilma Busker', 'en']
    ];
    return guests.map(([key, name, original]) => {
        const label = lang === original ? '' : ' (' + text('translated') + ')';
        return `                    <div class="review-card">
                        <div class="stars">⭐⭐⭐⭐⭐</div>
                        <p>"${text(key)}"</p>
                        <span class="reviewer">- ${name}${label}</span>
                    </div>`;
    }).join('\n');
}

function build(lang) {
    const d = window.siteLanguages[lang];
    assert.deepEqual(Object.keys(d).sort(), Object.keys(window.siteLanguages.tr).sort());
    function text(key) {
        assert(d[key]?.trim(), lang + ': ' + key);
        return escapeHtml(d[key]);
    }
    const schema = JSON.stringify(hotel(lang,d), null, 2).replaceAll('<','\\u003c').replaceAll('\n','\n            ');
    let html = source.replace('<html lang="tr">', '<html lang="' + lang + '">')
        .replace(/<!-- SEO -->[\s\S]*?<!-- \/SEO -->/, seo(lang))
        .replace(/property="og:url" content="[^"]+"/, 'property="og:url" content="' + url(lang) + '"')
        .replace(/(<script type="application\/ld\+json">)[\s\S]*?<\/script>/, (_, tag) =>
            tag + '\n            ' + schema + '\n        </script>')
        .replace(/(<[^<>]* data-i18n="(\w+)"[^>]*>(?:<span>✔<\/span>)?\s*)[^<]*?(\s*)(?=<\/)/g,
            (_, start, key, end) => start + text(key) + end)
        .replace(/<[^<>]* data-(?:alt|title|aria-label|placeholder|content)="[^<>]+>/g, tag => {
            for (const [, attr, key] of tag.matchAll(/ data-(alt|title|aria-label|placeholder|content)="(\w+)"/g)) {
                tag = tag.replace(new RegExp(' ' + attr + '="[^"]*"'), () => ' ' + attr + '="' + text(key) + '"');
            }
            return tag;
        });
    html = html.replace(/(id="dynamic-reviews-container">)[\s\S]*?(\n                <\/div>\n                <div class="all-reviews-btn">)/,
        (_, start, end) => start + '\n' + staticReviews(lang, text) + end);
    if (lang !== 'tr') {
        // Sayfa bağlantıları ve görseller alt dizinden de çalışır.
        html = html.replace(/ ((?:data-)?src|href)="(?!https?:|tel:|mailto:|#)/g, ' $1="../')
            .replaceAll('href=".././"', 'href="../"')
            .replace(/((?:data-)?srcset=")([^"]+)"/g, (_, start, set) =>
                start + set.split(', ').map(item => '../' + item).join(', ') + '"')
            .replace(/(<iframe[^>]+src="[^"]+)"/, '$1&amp;hl=' + lang + '"');
    }
    const dir = lang === 'tr' ? '.' : lang;
    fs.mkdirSync(dir, {recursive:true});
    return [dir + '/index.html', html];
}

const outputs = languages.map(build);
const urls = languages.map(lang => '  <url><loc>' + url(lang) + '</loc></url>').join('\n');
outputs.push(['sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n']);
for (const [file, content] of outputs) {
    if (process.argv.includes('--check')) assert(fs.readFileSync(file,'utf8') === content, file + ' güncel değil');
    else fs.writeFileSync(file, content);
}
