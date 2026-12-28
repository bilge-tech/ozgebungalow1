// Oda ve yoga fotoğrafları
const roomSliders = document.querySelectorAll('.oda-slider');

function loadOriginal(photo) {
    if (!photo.dataset.src) return;
    photo.src = photo.dataset.src;
    delete photo.dataset.src;
}

// Bölüm yaklaşana kadar görünmeyen kareler için büyük fotoğrafları indirme.
function loadSlider(slider) {
    slider.querySelectorAll('img[data-src]').forEach(loadOriginal);
}

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            loadSlider(entry.target);
            observer.unobserve(entry.target);
        }
    }, { rootMargin: '350px' });
    roomSliders.forEach(slider => observer.observe(slider.closest('.oda-kart')));
} else {
    roomSliders.forEach(loadSlider);
}

const autoSlider = setInterval(() => {
    roomSliders.forEach(slider => moveSlider(slider.querySelector('.next-btn'), 1, true));
}, 2000);

function moveSlider(button, direction, isAuto = false) {
    const slider = button.closest('.oda-slider');
    if (!isAuto) {
        clearInterval(autoSlider);
        loadSlider(slider);
    }

    const slides = slider.querySelectorAll('.slide-item');
    if (!slides.length) return;

    const index = Array.from(slides).findIndex(slide => slide.classList.contains('active'));
    const next = (index + direction + slides.length) % slides.length;
    slides[index]?.classList.remove('active');
    slides[next].classList.add('active');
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
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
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

function showSlide(index) {
    if (!slides.length) return;
    currentGalleryIndex = (index + slides.length) % slides.length;
    const photo = slides[currentGalleryIndex];

    // İlk açılışta küçük önizlemeleri, seçimde orijinal fotoğrafı yükle.
    loadOriginal(photo);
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

function initPhoneInput() {
    if (!phoneInput || !window.intlTelInput) return;
    iti = window.intlTelInput(phoneInput, {
        initialCountry: 'tr',
        separateDialCode: true
    });
}

function getContactMessage() {
    const message = document.getElementById('userMessage').value.trim();
    if (!message) {
        alert('Lütfen bir mesaj yazın.');
        return '';
    }
    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail');
    if (!email.reportValidity()) return '';

    let phone = phoneInput.value.trim();
    if (phone && iti && !phone.startsWith('+') && !phone.startsWith('00')) {
        const code = iti.getSelectedCountryData().dialCode;
        phone = iti.getNumber() || (code ? '+' + code + ' ' + phone : phone);
    }

    return [
        name && 'Ad soyad: ' + name,
        email.value && 'E-posta: ' + email.value,
        phone && 'Telefon: ' + phone,
        message
    ].filter(Boolean).join('\n');
}

function sendWhatsApp() {
    const message = getContactMessage();
    if (!message) return;
    const url = `https://wa.me/905336315400?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
}

function sendEmail() {
    const message = getContactMessage();
    if (!message) return;
    const subject = encodeURIComponent('Otel Rezervasyon/Bilgi Talebi');
    const mailtoLink = `mailto:info@ozgehotel.com?subject=${subject}&body=${encodeURIComponent(message)}`;
    window.location.href = mailtoLink;
}

// Dil seçenekleri
function googleTranslateElementInit() {
    new google.translate.TranslateElement({
        pageLanguage: 'tr',
        includedLanguages: 'tr,en,de,ru',
        autoDisplay: false
    }, 'google_translate_element');
}

function translatePage(langCode, retryCount = 0) {
    const googleCombo = document.querySelector('.goog-te-combo');

    if (googleCombo) {
        googleCombo.value = langCode;
        googleCombo.dispatchEvent(new Event('change'));
    } else if (retryCount < 10) {
        setTimeout(() => translatePage(langCode, retryCount + 1), 500);
    } else {
        console.error('Google Translate yüklenemedi.');
    }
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

const googleYorumlari = [
    {
        isim: "Tuba Altun",
        yorum: "15 senedir geliyoruz güzel küçük bir aile işletmesi çalışanlar güleryüzlü ve odaların temizliği güzeldi , akşam yemeği yok ama kahvaltısı lezzetli ve çeşitli huzurlu sakin bir tatil için güzel bir işletme",
        puan: "⭐⭐⭐⭐⭐"
    },
    {
        isim: "Zeynep Özen",
        yorum: "Çıralı’da çok güzel bir tatil geçirdim. Odalar çok konforluydu, herkes güler yüzlü ve ilgiliydi çok memnun kaldım. Keyifli ve huzurlu bir tatil geçirmek isteyen herkese tavsiye ederim.",
        puan: "⭐⭐⭐⭐⭐"
    },
    {
        isim: "Fly Yoga",
        yorum: "Прекрасное уютное место!И очень душевные хозяева, вкусные завтраки и супер йога зал",
        puan: "⭐⭐⭐⭐⭐"
    },
    {
        isim: "Claudia Kostka",
        yorum: "Cirali, für mich die schönste Bucht am Mittelmeer und das Özge-Hotel eine traumhafte Oase - 5 Minuten vom Meer. Bungalows in einem Garten mit Obstbäumen, Palmen und Blumen geführt von einer bezauberten Familie. Das reichhaltige Frühstück besteht aus im Garten gereiften Gemüse, selbst hergestellter Marmelade und anderen Leckereien. Wunderbar. Das Paradis!",
        puan: "⭐⭐⭐⭐⭐"
    },
    {
        isim: "Wilma Busker",
        yorum: "For nature, peace and a quiet place you must visit Özge Hotel & Bungalows. Clean bungalows in a beautiful garden and on walking distance of a lovely beach. Very friendly owners and staff. After one visit you want to return every year!",
        puan: "⭐⭐⭐⭐⭐"
    },
];

function yorumlariGoster() {
    const container = document.getElementById('dynamic-reviews-container');
    if (!container) return;

    // Yorum havuzunu karıştır ve ilk 3 tanesini al
    const secilenYorumlar = [...googleYorumlari]
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);

    container.innerHTML = secilenYorumlar.map(item => `
        <div class="review-card">
            <div class="stars">${item.puan}</div>
            <p>"${item.yorum}"</p>
            <span class="reviewer">- ${item.isim}</span>
        </div>
    `).join('');
}

// Sayfa yüklendiğinde yorumları getir
document.addEventListener('DOMContentLoaded', yorumlariGoster);
