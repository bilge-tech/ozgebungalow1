// Yalnızca derlemede kullanılır. Konu sayfaları JavaScript olmadan da okunabilir.
const guide = require('./guide.cjs');
const topics = {
    guide: {section: 'cirali', photos: [['galeri18','gallery18',1067], ['galeri12','gallery12',1067], ['olimpos','ruinsPhoto',321], ['yanartas','flamesPhoto',534], ['likya','trailPhoto',450]]},
    yoga: {section: 'yoga', photos: [['yoga2','blocks'], ['yoga3','windows'], ['yoga4','practice']]},
    family: {section: 'odalarimiz', photos: [['ranza1','familyPhoto'], ['galeri20','gallery20'], ['galeri8','gallery8']]}
};
const labels = {tr:'Türkçe', en:'English', de:'Deutsch', ru:'Русский'};

function detailPage({lang, topic, pageUrl, languageTags, dictionaries, origin, url, escapeHtml: esc, source, siteName, mainEntity}) {
    const {section, photos} = topics[topic];
    const d = dictionaries[lang];
    const copy = require('../lang/details/' + lang + '.json');
    const isGuide = topic === 'guide';
    const page = isGuide ? require('../lang/guide/' + lang + '.json') : copy[topic];
    const home = new URL(url(lang)).pathname;
    const path = code => new URL(pageUrl(code, topic)).pathname;
    const canonical = pageUrl(lang, topic);
    const title = esc((page.searchTitle || page.title) + ' | ' + siteName);
    const flags = Object.entries(labels).map(([code,label]) =>
        `<a href="${path(code)}" hreflang="${code}" lang="${code}" aria-label="${label}" title="${label}"${lang === code ? ' aria-current="page"' : ''}><img src="/flags/${code === 'en' ? 'gb' : code}.png" alt="${code.toUpperCase()}" width="30"></a>`).join('\n        ');
    const hotel = {'@id': origin + '#hotel'};
    const schema = {
        '@context':'https://schema.org', '@type':'WebPage', url: canonical, name: page.title,
        inLanguage: lang, description: page.description, isPartOf: {'@id':origin+'#website'},
        about: isGuide ? {'@type':'Place', name:'Çıralı', address:'Kemer, Antalya, Türkiye'} : hotel,
        ...(mainEntity && {mainEntity}),
        image: photos.map(([id]) => origin+'images/'+id+'-1600.webp'),
        breadcrumb: {'@type':'BreadcrumbList', itemListElement:[
            {'@type':'ListItem',position:1,name:d.home,item:url(lang)},
            {'@type':'ListItem',position:2,name:page.title,item:canonical}
        ]}
    };
    const images = photos.map(([id,key,height=533],i) => `<img src="/images/${id}-800.webp"
            srcset="/images/${id}-800.webp 800w, /images/${id}-1600.webp 1600w"
            sizes="${isGuide ? "(max-width: 880px) 95vw, 840px" : `(max-width: 750px) ${i ? '46' : '92'}vw, (max-width: 1200px) ${i ? '26' : '55'}vw, ${i ? '303' : '635'}px`}"
            width="800" height="${height}" alt="${esc(d[key])}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`);
    const questions = page.questions?.map(([q,a]) =>
        `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n        ');
    const notice = source.match(/<aside id="cookie-notice"[\s\S]*?<\/aside>/)[0]
        .replace(/ data-i18n="(\w+)">[^<]*/g, (_,key) => '>'+esc(d[key]));
    const back = `<a class="return" href="${home}#${section}">← ${esc(page.back)}</a>`;
    const ask = isGuide ? null : `<a class="ask" href="https://wa.me/905336315400?text=${encodeURIComponent(page.message)}">${esc(copy.ask)} →</a>`;
    return [path(lang).slice(1)+'index.html', `<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <meta name="description" content="${esc(page.description)}">
    ${languageTags(lang, topic).join('\n    ')}
    <meta property="og:locale" content="${esc(d.locale)}">
    <meta property="og:image:alt" content="${esc(d[photos[0][1]])}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${esc(siteName)}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${esc(page.description)}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${schema.image[0]}">
    <script type="application/ld+json">${JSON.stringify(schema,null,2).replaceAll('<','\\u003c')}</script>
    <link rel="icon" href="/logo.png">
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="/details.css">
    ${isGuide ? '<link rel="stylesheet" href="/guide.css">' : ''}
    <link rel="stylesheet" href="/consent.css">
</head>
<body data-topic="${topic}">
<header class="main-header">
    <div class="container header-grid">
        <a class="logo" href="${home}" aria-label="${esc(d.home)}">
            <img class="main-logo" src="/icons/logo.webp" alt="" width="250" height="267">
            <span class="logo-text"><span class="brand-name">ÖZGE</span><span class="brand-sub">HOTEL &amp; BUNGALOW</span></span>
        </a>
        <nav>${flags}</nav>
    </div>
</header>
<main class="container">
    ${back}
    ${isGuide ? guide({page, d, images, esc, home, back}) : `<article>
        <div class="photos">${images.join('\n        ')}</div>
        <div class="info">
            <h1>${esc(page.title)}</h1>
            <p>${esc(page.intro)}</p>
            <ul>${(topic === 'yoga' ? ['yogaMats','groups','aerial'] : ['bed','bunk','comfort']).map(key => '<li>'+esc(d[key])+'</li>').join('')}</ul>
            ${ask}
        </div>
    </article>
    <section class="questions">
        <h2>${esc(copy.faq)}</h2>
        ${questions}
        ${ask}
        ${back}
    </section>`}
</main>
<footer class="main-footer">
    <h2>Özge Hotel &amp; Bungalow</h2>
    <p>Ulupınar Mah. Çıralı Sok. No: 445/1, Kemer / Antalya</p>
    <a href="tel:+905336315400">+90 533 631 54 00</a>
    <a href="mailto:info@ozgehotel.com">info@ozgehotel.com</a>
    <div class="footer-bottom">
        <p>${esc(d.copyright)}</p>
        <button type="button" id="cookie-settings" aria-controls="cookie-notice" hidden>${esc(d.cookies)}</button>
    </div>
</footer>
${notice}
<script src="/analytics.js"></script>
</body>
</html>
`.replace(/^[ \t]+$/gm, '')];
}
module.exports = {topics, detailPage};
