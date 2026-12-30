// Temel izin modu. Önizlemeler ve yerel testler işletmenin raporlarına girmez.
(() => {
    const id = 'G-PFR1ZR2CG1';
    const production = ['https://ozgebungalow.com', 'https://www.ozgebungalow.com'].includes(location.origin);
    const key = 'ozge.analytics.v1';
    const notice = document.getElementById('cookie-notice');
    const settings = document.getElementById('cookie-settings');
    let started = false;
    let enabled = false;

    function preference() {
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            if (saved?.until > Date.now() && ['granted', 'denied'].includes(saved.choice)) return saved.choice;
        } catch { /* Depolama kapalıyken varsayılan tercih ret. */ }
        return null;
    }

    function gtag() {
        window.dataLayer.push(arguments);
    }

    function start() {
        window.dataLayer = window.dataLayer || [];
        window.gtag = gtag;
        gtag('consent', 'default', {
            analytics_storage: 'denied', ad_storage: 'denied',
            ad_user_data: 'denied', ad_personalization: 'denied'
        });
        gtag('consent', 'update', { analytics_storage: 'granted' });
        gtag('js', new Date());
        // Sayfa gösterimlerini Google etiketi yönetir. Elle ikinci kez göndermiyoruz.
        gtag('config', id, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            cookie_expires: 180 * 86400,
            cookie_update: false
        });
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
        document.head.append(script);
        started = true;
    }

    function apply(choice) {
        notice.hidden = !!choice;
        settings.setAttribute('aria-expanded', String(!notice.hidden));
        enabled = production && choice === 'granted';
        if (!production) return;
        window['ga-disable-' + id] = !enabled;
        if (started) gtag('consent', 'update', { analytics_storage: enabled ? 'granted' : 'denied' });
        if (enabled && !started) start();
        if (!enabled) {
            for (const name of ['_ga', '_ga_' + id.slice(2)]) {
                for (const domain of ['', '; Domain=ozgebungalow.com', '; Domain=' + location.hostname]) {
                    document.cookie = name + '=; Path=/; Max-Age=0' + domain;
                }
            }
        }
    }

    settings.hidden = false;
    settings.addEventListener('click', () => {
        notice.hidden = false;
        settings.setAttribute('aria-expanded', 'true');
        notice.querySelector('button').focus({preventScroll:true});
    });
    for (const button of notice.querySelectorAll('button')) {
        button.addEventListener('click', () => {
            const choice = button.dataset.choice;
            try {
                localStorage.setItem(key, JSON.stringify({choice, until: Date.now() + 180 * 86400000}));
            } catch { /* Tercih yalnızca açık sayfada geçerli. */ }
            apply(choice);
        });
    }
    window.addEventListener('storage', event => {
        if (!event.key || event.key === key) apply(preference());
    });

    // Yalnızca sabit olay adları ve seçim bilgileri. Form içeriği ve hedef URL kullanılmaz.
    window.siteAnalytics = (event, details = {}) => {
        if (enabled) gtag('event', event, {site_language: document.documentElement.lang, ...details});
    };
    document.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (!link) return;
        const source = document.body.dataset.topic || (link.closest('.side-menu-container') ? 'sidebar' : 'contact');
        if (link.protocol === 'tel:') window.siteAnalytics('phone_click', {source});
        if (link.protocol === 'mailto:') window.siteAnalytics('email_click', {source});
        if (link.hostname === 'wa.me') window.siteAnalytics('whatsapp_click', {source});
    });
    apply(preference());
})();
