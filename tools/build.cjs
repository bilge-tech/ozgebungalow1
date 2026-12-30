// node tools/build.cjs — Türkçe index.html şablonunu ve lang/*.js dosyalarını kullanır.
const fs = require('node:fs');
const assert = require('node:assert/strict');
process.chdir(__dirname + '/..');
const origin = 'https://ozgebungalow.com/';
const hotelName = 'Özge Hotel & Bungalow';
const siteName = 'Özge Bungalow';
const languages = ['tr', 'en', 'de', 'ru'];
const website = {
    inLanguage: languages,
    '@context': 'https://schema.org', '@type': 'WebSite', '@id': origin + '#website',
    url: origin, name: siteName, alternateName: hotelName, publisher: {'@id': origin + '#hotel'}
};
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

// Aynı konunun dil adresleri, bayraklar ve arama etiketleri için tek kaynak.
function pageUrl(lang, topic) {
    if (!topic) return url(lang);
    const slug = window.siteLanguages[lang][topic + 'Path'];
    assert(/^[a-z0-9-]+\/$/.test(slug), lang + ': ' + topic);
    return url(lang) + slug;
}

function languageTags(lang, topic) {
    const tags = [`<link rel="canonical" href="${pageUrl(lang, topic)}">`];
    for (const code of [...languages, 'x-default']) {
        const target = pageUrl(code === 'x-default' ? 'tr' : code, topic);
        tags.push(`<link rel="alternate" hreflang="${code}" href="${target}">`);
    }
    return tags;
}

function seo(lang) {
    return ['<!-- SEO -->', ...languageTags(lang),
        `<meta property="og:site_name" content="${escapeHtml(siteName)}">`,
        `<meta property="og:locale" data-content="locale" content="">`,
        `<meta property="og:image:alt" data-content="gallery20" content="">`,
        '<!-- /SEO -->'].join('\n        ');
}

function hotelPlaces(d) {
    const room = (key, bed) => ({
        '@type': 'HotelRoom', '@id': origin + '#' + key + '-room', name: d[key],
        floorSize: {'@type': 'QuantitativeValue', value: 30, unitCode: 'MTK'}, bed
    });
    return {
        standard: room('standard', [d.bed]),
        family: room('family', [d.bed, d.bunk]),
        yoga: {'@type': 'Place', '@id': origin + '#yoga-studio', name: d.yoga}
    };
}

function hotel(lang, d) {
    return {
        '@context': 'https://schema.org', '@type': 'Hotel', '@id': origin + '#hotel',
        name: hotelName, alternateName: siteName, url: url(lang), description: d.hotelDescription,
        image: ['galeri1','standart1','ranza1','yoga2'].map(name => origin + 'images/' + name + '-1600.webp'),
        address: {
            '@type': 'PostalAddress', streetAddress: 'Ulupınar Mah. Çıralı Sok. No: 445/1',
            addressLocality: 'Kemer', addressRegion: 'Antalya', postalCode: '07982', addressCountry: 'TR'
        },
        telephone: '+905336315400', email: 'info@ozgehotel.com', numberOfRooms: 13,
        foundingDate: '2007-05',
        logo: origin + 'icons/logo.webp',
        geo: {'@type': 'GeoCoordinates', latitude: 36.414384, longitude: 30.479455},
        hasMap: 'https://maps.google.com/?cid=11531813356474858719',
        sameAs: ['https://instagram.com/ozgebungalow'],
        amenityFeature: ['wifi','beachChairs','yogaMats'].map(key =>
            ({'@type': 'LocationFeatureSpecification', name: d[key], value: true})),
        containsPlace: Object.values(hotelPlaces(d))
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
    const schema = data => JSON.stringify(data, null, 2).replaceAll('<','\\u003c').replaceAll('\n','\n            ');
    let html = source.replace('<html lang="tr">', '<html lang="' + lang + '">')
        .replace(/<!-- SEO -->[\s\S]*?<!-- \/SEO -->/, seo(lang))
        .replace(/property="og:url" content="[^"]+"/, 'property="og:url" content="' + url(lang) + '"')
        .replace(/(<script type="application\/ld\+json">)[\s\S]*?<\/script>/, (_, tag) =>
            tag + '\n            ' + schema(hotel(lang, d)) + '\n        </script>')
        .replace(/(<script type="application\/ld\+json" id="website-data">)[\s\S]*?<\/script>/, (_, tag) =>
            tag + '\n            ' + schema(website) + '\n        </script>')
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
    html = html.replace(/href="[^"#]*(#[^"]*)?" data-topic-link="(\w+)"/g, (_, hash, topic) =>
        `href="${text(topic+'Path')}${hash || ''}" data-topic-link="${topic}"`);
    const dir = lang === 'tr' ? '.' : lang;
    fs.mkdirSync(dir, {recursive:true});
    return [dir + '/index.html', html];
}

const outputs = languages.map(build);
const {topics, detailPage} = require('./details.cjs');
for (const topic of Object.keys(topics)) {
    for (const lang of languages) {
        const mainEntity = hotelPlaces(window.siteLanguages[lang])[topic];
        outputs.push(detailPage({lang, topic, pageUrl, languageTags, dictionaries: window.siteLanguages, origin, url, escapeHtml, source, siteName, mainEntity}));
    }
}
const paths = outputs.map(([file]) => file.replace(/^\.\//, '').replace(/index\.html$/, ''));
assert.equal(new Set(paths).size, outputs.length);
require('./verify-locales.cjs')(outputs, origin, languages);
const sitemap = require('./image-sitemap.cjs')(outputs, origin);
outputs.push(['_redirects', paths.map(path => '/' + path + 'index.html  /' + path + '  301!').join('\n') + '\n']);
outputs.push(['sitemap.xml', sitemap]);
for (const [file, content] of outputs) {
    if (process.argv.includes('--check')) assert(fs.readFileSync(file,'utf8') === content, file + ' güncel değil');
    else {
        fs.mkdirSync(require('node:path').dirname(file), {recursive:true});
        fs.writeFileSync(file, content);
    }
}
