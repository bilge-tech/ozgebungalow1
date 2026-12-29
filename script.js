// Sayfa adresi dil değişiminde değişebilir. Dosyalar hep betiğin yanından yüklenir.
const phoneAssets = new URL('vendor/intl-tel-input-17.0.8/', document.currentScript.src);

function whenNear(element, callback, margin) {
    if (!('IntersectionObserver' in window)) return callback();
    const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        callback();
    }, { rootMargin: margin + 'px' });
    observer.observe(element);
}

// Oda ve yoga fotoğrafları
const roomSliders = document.querySelectorAll('.oda-slider');

function loadPhoto(photo) {
    if (!photo.dataset.src) return;
    if (photo.dataset.srcset) {
        photo.srcset = photo.dataset.srcset;
        delete photo.dataset.srcset;
    }
    photo.src = photo.dataset.src;
    delete photo.dataset.src;
}

// Yalnızca ekrana yaklaşan kartın mevcut ve sonraki karesini hazırla.
const nearby = new Set();
function prepareSlides(slider) {
    const active = slider.querySelector('.slide-item.active');
    const next = active.nextElementSibling || active.parentElement.firstElementChild;
    for (const frame of [active, next]) frame.querySelectorAll('img[data-src]').forEach(loadPhoto);
}

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            const slider = entry.target.querySelector('.oda-slider');
            if (entry.isIntersecting) {
                nearby.add(slider);
                prepareSlides(slider);
            } else {
                nearby.delete(slider);
            }
        }
    }, { rootMargin: '350px' });
    roomSliders.forEach(slider => observer.observe(slider.closest('.oda-kart')));
} else {
    roomSliders.forEach(slider => {
        nearby.add(slider);
        prepareSlides(slider);
    });
}

const autoSlider = setInterval(() => {
    if (document.hidden) return;
    nearby.forEach(slider => moveSlider(slider.querySelector('.next-btn'), 1, true));
}, 2000);

function moveSlider(button, direction, isAuto = false) {
    const slider = button.closest('.oda-slider');
    if (!isAuto) {
        clearInterval(autoSlider);
    }

    const slides = slider.querySelectorAll('.slide-item');
    if (!slides.length) return;

    const index = Array.from(slides).findIndex(slide => slide.classList.contains('active'));
    const next = (index + direction + slides.length) % slides.length;
    slides[index]?.classList.remove('active');
    slides[next].classList.add('active');
    prepareSlides(slider);
}

function toggleOverlay(button) {
    const card = button.closest('.oda-kart');
    const openButton = card.querySelector('.detay-ac-btn');
    const overlay = card.querySelector('.oda-bilgi-overlay');
    const isOpen = overlay.classList.toggle('active');

    card.querySelector('.slider-nav').hidden = isOpen;
    card.querySelector('.oda-slider').inert = isOpen;
    overlay.inert = !isOpen;
    openButton.setAttribute('aria-expanded', String(isOpen));
    const target = isOpen ? overlay.querySelector('.kapat-btn') : openButton;
    target.focus({ preventScroll: true });
    if (isOpen) window.siteAnalytics?.(openButton.dataset.detail + '_view');
}

// Menü ve klavye erişimi
const navToggle = document.getElementById('nav-toggle');
const header = document.querySelector('.main-header');
const navLinks = document.querySelectorAll('.nav-menu li > a');
const sections = document.querySelectorAll('section[id]');

document.querySelector('.nav-menu').addEventListener('click', event => {
    if (event.target.closest('a')) navToggle.checked = false;
});

// Sabit menünün arkasında kalan başlıkları görünür konuma getir.
function scrollToSection(section) {
    const top = Math.max(0, section.offsetTop - header.offsetHeight);
    window.scrollTo({ top });
}

document.querySelectorAll('.logo, .nav-menu li > a, .footer-nav a').forEach(link => {
    link.addEventListener('click', event => {
        const section = document.getElementById(link.hash.slice(1));
        if (!section || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, '', link.href);
        scrollToSection(section);
    });
});

window.addEventListener('load', () => {
    const section = document.getElementById(location.hash.slice(1));
    if (section?.matches('section')) scrollToSection(section);
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        navToggle.checked = false;
        document.querySelectorAll('.oda-bilgi-overlay.active .kapat-btn').forEach(toggleOverlay);
    }
    if (event.target.matches('[role="button"]') && ['Enter', ' '].includes(event.key)) {
        event.preventDefault();
        event.target.click();
    }
});

function updateMenu() {
    let current = 'anasayfa';
    for (const section of sections) {
        if (section.offsetTop > window.scrollY + 150) break;
        current = section.id;
    }

    navLinks.forEach(link => {
        const active = link.hash === '#' + current;
        link.classList.toggle('active', active);
    });
}

// Galeri

let currentGalleryIndex = 0;
const slides = document.querySelectorAll('.main-slide');
const thumbs = document.querySelectorAll('.thumb');

whenNear(document.querySelector('.main-gallery-slider'), () => {
    loadPhoto(slides[currentGalleryIndex]);
}, 650);

function showSlide(index) {
    if (!slides.length) return;
    currentGalleryIndex = (index + slides.length) % slides.length;
    const photo = slides[currentGalleryIndex];

    // İlk açılışta küçük önizlemeleri, seçimde uygun boyuttaki fotoğrafı yükle.
    if (photo.dataset.src) {
        // Seçilen büyük dosya gelene kadar küçük önizlemeyi göster.
        photo.src = thumbs[currentGalleryIndex].src;
        loadPhoto(photo);
    }
    slides.forEach(slide => slide.classList.toggle('active', slide === photo));
    thumbs.forEach((thumb, i) => thumb.classList.toggle('active', i === currentGalleryIndex));
    thumbs[currentGalleryIndex]?.scrollIntoView({
        behavior: 'smooth', block: 'nearest', inline: 'center'
    });
}

function changeMainSlide(direction) {
    showSlide(currentGalleryIndex + direction);
}

thumbs.forEach((thumb, index) => {
    thumb.addEventListener('click', () => showSlide(index));
});

// İletişim
const phoneInput = document.getElementById('userPhone');
let iti;

// Ülke listesi ve numara araçları, iletişim alanına yaklaşınca yüklenir.
let phoneReady;
function loadPhoneInput() {
    if (phoneReady) return phoneReady;
    function asset(file, stylesheet = false) {
        return new Promise((resolve, reject) => {
            const node = document.createElement(stylesheet ? 'link' : 'script');
            node.onload = resolve;
            node.onerror = reject;
            const url = new URL(file, phoneAssets).href;
            if (stylesheet) {
                node.rel = 'stylesheet';
                node.href = url;
                document.head.prepend(node);
            } else {
                node.src = url;
                document.head.append(node);
            }
        });
    }
    phoneReady = Promise.all([
        asset('css/intlTelInput.min.css', true),
        asset('js/intlTelInput.min.js')
    ]).then(initPhoneInput).catch(() => {
        // Bir bağlantı hatasında alan düz metin olarak çalışmaya devam eder.
        phoneReady = null;
    });
    asset('js/utils.js').then(() => iti?.handleUtils()).catch(() => {});
    return phoneReady;
}
whenNear(phoneInput, loadPhoneInput, 1000);
phoneInput.addEventListener('focus', loadPhoneInput);
document.querySelectorAll('a[href="#iletisim"]').forEach(link =>
    link.addEventListener('click', loadPhoneInput));

function initPhoneInput() {
    if (!phoneInput || !window.intlTelInput) return;
    iti = window.intlTelInput(phoneInput, {
        initialCountry: 'tr',
        separateDialCode: true,
        localizedCountries: countryNames()
    });
    updateCountryLabels();
}

document.getElementById('userEmail').addEventListener('input', event => {
    event.target.setCustomValidity('');
});

function getContactMessage() {
    const message = document.getElementById('userMessage').value.trim();
    if (!message) {
        alert(translate('missing'));
        return '';
    }
    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail');
    email.setCustomValidity(email.validity.typeMismatch ? translate('invalid') : '');
    if (!email.reportValidity()) return '';

    let phone = phoneInput.value.trim();
    if (phone && iti && !phone.startsWith('+') && !phone.startsWith('00')) {
        const code = iti.getSelectedCountryData().dialCode;
        phone = iti.getNumber() || (code ? '+' + code + ' ' + phone : phone);
    }

    return [
        name && translate('sender') + ' ' + name,
        email.value && translate('email') + ' ' + email.value,
        phone && translate('phone') + ' ' + phone,
        message
    ].filter(Boolean).join('\n');
}

function sendWhatsApp() {
    const message = getContactMessage();
    if (!message) return;
    const url = `https://wa.me/905336315400?text=${encodeURIComponent(message)}`;
    window.siteAnalytics?.('whatsapp_click', { source: 'form' });
    window.open(url, '_blank', 'noopener,noreferrer');
}

function sendEmail() {
    const message = getContactMessage();
    if (!message) return;
    const subject = encodeURIComponent(translate('subject'));
    const mailtoLink = `mailto:info@ozgehotel.com?subject=${subject}&body=${encodeURIComponent(message)}`;
    window.siteAnalytics?.('email_click', { source: 'form' });
    window.location.href = mailtoLink;
}

// Bölümleri kaydırma sırasında göster.
// JavaScript çalışmadığında içerik görünür kalır.
const reveals = document.querySelectorAll('[data-reveal]');
reveals.forEach(section => section.classList.add('reveal'));

function reveal() {
    for (const section of reveals) {
        if (section.getBoundingClientRect().top < window.innerHeight - 150) {
            section.classList.add('active');
        }
    }
}

window.addEventListener('scroll', reveal, { passive: true });
window.addEventListener('scroll', updateMenu, { passive: true });
window.addEventListener('resize', reveal);
reveal();

// Misafir yorumları

const reviews = [
    { name: 'Tuba Altun', key: 'tuba', original: 'tr' },
    { name: 'Zeynep Özen', key: 'zeynep', original: 'tr' },
    { name: 'Fly Yoga', key: 'fly', original: 'ru' },
    { name: 'Claudia Kostka', key: 'claudia', original: 'de' },
    { name: 'Wilma Busker', key: 'wilma', original: 'en' }
].sort(() => 0.5 - Math.random()).slice(0, 3);

function renderReviews() {
    const container = document.getElementById('dynamic-reviews-container');
    container.replaceChildren();
    for (const { name, key, original } of reviews) {
        const card = document.createElement('div');
        card.className = 'review-card';
        const stars = document.createElement('div');
        stars.className = 'stars';
        stars.textContent = '⭐⭐⭐⭐⭐';
        const quote = document.createElement('p');
        quote.textContent = '"' + translate(key) + '"';
        const reviewer = document.createElement('span');
        reviewer.className = 'reviewer';
        reviewer.textContent = '- ' + name;
        if (original !== document.documentElement.lang) {
            quote.title = window.siteLanguages[original][key];
            reviewer.textContent += ' (' + translate('translated') + ')';
        }
        card.append(stars, quote, reviewer);
        container.append(card);
    }
}

initLanguage();
