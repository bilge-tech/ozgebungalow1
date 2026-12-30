// Yerel sözlükler doğrudan dosyadan açılan önizlemede de çalışır.
function translate(key) {
    const languages = window.siteLanguages;
    return languages[document.documentElement.lang]?.[key] ?? languages.tr[key];
}

function countryNames() {
    if (!Intl.DisplayNames || !window.intlTelInputGlobals) return {};
    const regions = new Intl.DisplayNames([document.documentElement.lang], { type: 'region' });
    const names = {};
    for (const { iso2 } of window.intlTelInputGlobals.getCountryData()) {
        names[iso2] = regions.of(iso2.toUpperCase());
    }
    return names;
}

function updateCountryLabels() {
    if (!iti) return;
    const names = countryNames();
    for (const country of window.intlTelInputGlobals.getCountryData()) {
        if (names[country.iso2]) country.name = names[country.iso2];
    }
    for (const row of document.querySelectorAll('.iti__country')) {
        const name = names[row.dataset.countryCode];
        if (name) row.querySelector('.iti__country-name').textContent = name;
    }
    const flag = document.querySelector('.iti__selected-flag');
    const country = iti.getSelectedCountryData();
    flag.setAttribute('aria-label', translate('dial'));
    if (country.name) flag.title = country.name + ': +' + country.dialCode;
}

function applyLanguage(code) {
    const lang = Object.hasOwn(window.siteLanguages, code) ? code : 'tr';
    document.documentElement.lang = lang;
    for (const element of document.querySelectorAll('[data-i18n]')) {
        // Özellik listesindeki onay simgelerini ve diğer alt öğeleri koru.
        const text = Array.from(element.childNodes).find(node =>
            node.nodeType === Node.TEXT_NODE && node.data.trim());
        if (text) text.data = text.data.replace(/\S[\s\S]*\S|\S/, () => translate(element.dataset.i18n));
    }
    for (const attr of ['alt', 'title', 'aria-label', 'placeholder', 'content']) {
        for (const element of document.querySelectorAll('[data-' + attr + ']')) {
            element.setAttribute(attr, translate(element.getAttribute('data-' + attr)));
        }
    }
    for (const button of document.querySelectorAll('[data-language]')) {
        button.setAttribute(button.matches('a') ? 'aria-current' : 'aria-pressed',
            String(button.dataset.language === lang));
    }
    const schema = document.querySelector('script[type="application/ld+json"]');
    const hotel = JSON.parse(schema.textContent);
    const page = document.querySelector('link[hreflang="' + lang + '"]').href;
    document.querySelector('link[rel="canonical"]').href = page;
    document.querySelector('meta[property="og:url"]').content = page;
    hotel.url = page;
    hotel.description = translate('hotelDescription');
    ['wifi', 'beachChairs', 'yogaMats'].forEach((key, i) => {
        hotel.amenityFeature[i].name = translate(key);
    });
    ['standard', 'family', 'yoga'].forEach((key, i) => {
        hotel.containsPlace[i].name = translate(key);
    });
    const [standard, family] = hotel.containsPlace;
    standard.bed = [translate('bed')];
    family.bed = [translate('bed'), translate('bunk')];
    schema.textContent = JSON.stringify(hotel);
    const map = document.querySelector('.contact-map iframe');
    const url = new URL(map.src);
    if ((url.searchParams.get('hl') || 'tr') !== lang) {
        url.searchParams.set('hl', lang);
        map.src = url.href;
    }
    updateCountryLabels();
    renderReviews();
    updateMenu();
    reveal();
}

function initLanguage() {
    const offline = location.protocol === 'file:';
    const initial = document.documentElement.lang;
    const links = document.querySelectorAll('[data-language]');
    const paths = new Map();
    for (const link of links) paths.set(link.dataset.language, new URL(link.href).pathname);

    // Dil değişse de sonradan yüklenen görseller ilk HTML dosyasına göre çözülür.
    if (!offline) {
        const base = document.createElement('base');
        base.href = new URL('.', location.href).href;
        document.head.prepend(base);
    }
    const anchors = document.querySelectorAll('a[href^="#"]');

    function select(lang) {
        const url = new URL(location.href);
        if (offline) {
            if (lang === initial) url.searchParams.delete('lang');
            else url.searchParams.set('lang', lang);
        } else {
            url.pathname = paths.get(lang);
            url.searchParams.delete('lang');
        }
        if (url.href !== location.href) {
            try {
                history.replaceState(history.state, '', url);
            } catch {
                if (!offline) return location.assign(url);
            }
        }
        for (const anchor of anchors) anchor.href = url.pathname + url.search + anchor.hash;
        for (const link of document.querySelectorAll('[data-topic-link]')) {
            const target = window.siteLanguages[lang][link.dataset.topicLink + 'Path'];
            link.href = new URL(target + link.hash, new URL(paths.get(lang), location.href)).href;
        }
        applyLanguage(lang);
    }

    function fromUrl() {
        const legacy = new URLSearchParams(location.search).get('lang');
        const current = [...paths].find(([, path]) => path === location.pathname);
        select(paths.has(legacy) ? legacy : current?.[0] || initial);
    }
    for (const link of links) {
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const previous = document.documentElement.lang;
            select(link.dataset.language);
            if (previous !== document.documentElement.lang) {
                window.siteAnalytics?.('language_change', { previous_language: previous });
            }
        });
    }
    window.addEventListener('popstate', fromUrl);
    fromUrl();
}
