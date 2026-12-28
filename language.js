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
    hotel.description = translate('hotelDescription');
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
    function fromUrl() {
        applyLanguage(new URLSearchParams(location.search).get('lang'));
    }
    for (const button of document.querySelectorAll('[data-language]')) {
        button.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const lang = button.dataset.language;
            applyLanguage(lang);
            const url = new URL(location.href);
            if (lang === 'tr') url.searchParams.delete('lang');
            else url.searchParams.set('lang', lang);
            try {
                history.replaceState(history.state, '', url);
            } catch {
                // Bazı tarayıcılar file:// adresinin değiştirilmesine izin vermez.
            }
        });
    }
    window.addEventListener('popstate', fromUrl);
    fromUrl();
}
