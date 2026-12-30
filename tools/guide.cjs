// Bağlantılar ilgili bölümde yer alır. Değişken saat ve ücretler kaynaktan okunur.
const references = {
    arrival: ['Kültür ve Turizm Bakanlığı · Ulaşım', 'https://tanitma.ktb.gov.tr/TR-22691/ulasim.html'],
    turtles: ['Kemer Kaymakamlığı · Caretta caretta', 'https://www.kemer.gov.tr/cirali-sahiline-cikan-ilk-caretta-caretta-yumurtladi'],
    olympos: ['Müze.gov.tr · Olympos', 'https://muze.gov.tr/muze-detay?DistId=OLY&SectionId=OLY01'],
    yanartas: ['Likya Yolu · Yanartaş', 'https://likyayolu.ktb.gov.tr/tr/bolumler/1101'],
    trail: ['Likya Yolu · 11.01', 'https://likyayolu.ktb.gov.tr/tr/bolumler/1101']
};

module.exports = function guide({page, d, images, esc, home, back}) {
    const entries = Object.entries(page.sections);
    const contents = entries.map(([key,[heading]]) =>
        `<a href="#${key}">${esc(heading)}</a>`).join('\n            ');
    const photos = {beach: images[1], olympos: images[2], yanartas: images[3], trail: images[4]};
    const sections = entries.map(([key,[heading,text]]) => {
        const links = [];
        if (references[key]) {
            const [label,href] = references[key];
            links.push(`<a lang="tr" href="${esc(href)}">${esc(label)} ↗</a>`);
        }
        if (key === 'arrival') links.push(`<a href="https://maps.google.com/?cid=11531813356474858719">${esc(page.map)} ↗</a>`);
        if (key === 'stay') {
            links.push(`<a href="${home}#odalarimiz">${esc(d.rooms)} →</a>`);
            for (const type of ['family','yoga']) links.push(`<a href="${home}${d[type+'Path']}">${esc(d[type+'Link'])}</a>`);
        }
        return `<section id="${key}">
            <h2>${esc(heading)}</h2>
            <p>${esc(text)}</p>
            ${photos[key] || ''}
            ${links.join('\n            ')}
        </section>`;
    }).join('\n        ');
    return `<article class="guide">
        <div class="guide-intro">
            ${images[0]}
            <div>
                <h1>${esc(page.title)}</h1>
                <p>${esc(page.intro)}</p>
            </div>
        </div>
        <div class="contents">
            ${contents}
        </div>
        ${sections}
        <small>${esc(page.sources)} · <time datetime="2026-12-30">${esc(page.checked)}</time></small>
        ${back}
    </article>`;
};
