document.addEventListener('DOMContentLoaded', () => {

    /* ---------- Navbar scroll state ---------- */
    const navbar = document.getElementById('navbar');
    const onScroll = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    /* ---------- Mobile menu ---------- */
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');

    const setMenu = (open) => {
        navMenu.classList.toggle('active', open);
        menuToggle.classList.toggle('active', open);
        document.body.classList.toggle('menu-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    };

    menuToggle.addEventListener('click', () => setMenu(!navMenu.classList.contains('active')));
    navMenu.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            setMenu(false);
            menuToggle.focus();
        }
    });
    document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('active') && !navbar.contains(e.target)) setMenu(false);
    });

    /* ---------- Scroll reveal ---------- */
    const revealItems = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    revealItems.forEach(item => revealObserver.observe(item));

    /* ---------- Founders carousel ---------- */
    const track = document.getElementById('foundersTrack');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dotsWrap = document.getElementById('carouselDots');

    if (track) {
        const slides = track.querySelectorAll('.carousel-slide');
        let index = 0;
        let autoTimer;

        slides.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            if (i === 0) dot.classList.add('active');
            dot.setAttribute('aria-label', `Ir a la persona ${i + 1}`);
            dot.addEventListener('click', () => goTo(i));
            dotsWrap.appendChild(dot);
        });
        const dots = dotsWrap.querySelectorAll('button');

        function render() {
            track.style.transform = `translateX(-${index * 100}%)`;
            dots.forEach((d, i) => {
                d.classList.toggle('active', i === index);
                d.setAttribute('aria-current', String(i === index));
            });
            slides.forEach((s, i) => s.setAttribute('aria-hidden', String(i !== index)));
        }

        function goTo(i) {
            index = (i + slides.length) % slides.length;
            render();
            restartAuto();
        }

        // El avance automático se detiene si la persona está leyendo o usando
        // el carrusel, o si pidió menos movimiento en su dispositivo.
        const carousel = track.closest('.carousel');
        const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const stopAuto = () => clearInterval(autoTimer);
        carousel.addEventListener('mouseenter', stopAuto);
        carousel.addEventListener('focusin', stopAuto);
        carousel.addEventListener('mouseleave', () => restartAuto());
        carousel.addEventListener('focusout', () => restartAuto());

        function restartAuto() {
            stopAuto();
            if (lessMotion || carousel.matches(':hover') || carousel.contains(document.activeElement)) return;
            autoTimer = setInterval(() => goTo(index + 1), 6000);
        }

        nextBtn.addEventListener('click', () => goTo(index + 1));
        prevBtn.addEventListener('click', () => goTo(index - 1));

        // Swipe support
        let startX = null;
        track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
        track.addEventListener('touchend', (e) => {
            if (startX === null) return;
            const diff = e.changedTouches[0].clientX - startX;
            if (Math.abs(diff) > 40) goTo(index + (diff < 0 ? 1 : -1));
            startX = null;
        });

        render();
        restartAuto();
    }

    /* ---------- Gallery scroll arrow (only present on multimedia.html) ---------- */
    const galleryScroller = document.getElementById('galleryScroller');
    const galleryScrollBtn = document.getElementById('galleryScrollBtn');
    if (galleryScroller && galleryScrollBtn) {
        galleryScrollBtn.addEventListener('click', () => {
            galleryScroller.scrollBy({ left: 340, behavior: 'smooth' });
        });
        const updateScrollBtn = () => {
            const atEnd = galleryScroller.scrollLeft + galleryScroller.clientWidth >= galleryScroller.scrollWidth - 10;
            galleryScrollBtn.style.opacity = atEnd ? '0' : '1';
            galleryScrollBtn.style.pointerEvents = atEnd ? 'none' : 'auto';
        };
        galleryScroller.addEventListener('scroll', updateScrollBtn, { passive: true });
        updateScrollBtn();
    }

    /* ---------- Gallery lightbox (only present on multimedia.html) ---------- */
    const lightbox = document.getElementById('lightbox');
    const lightboxContent = document.getElementById('lightboxContent');
    const lightboxClose = document.getElementById('lightboxClose');

    if (lightbox && lightboxContent && lightboxClose) {
        let lastItem = null;
        document.querySelectorAll('.gallery-item').forEach(item => {
            item.addEventListener('click', () => {
                lastItem = item;
                const type = item.dataset.type;
                const src = item.dataset.src;
                lightboxContent.innerHTML = type === 'video'
                    ? `<video src="${src}" controls autoplay playsinline></video>`
                    : `<img src="${src}" alt="">`;
                const thumb = item.querySelector('img');
                if (thumb) lightboxContent.querySelector('img').alt = thumb.alt;
                lightbox.classList.add('active');
                lightboxClose.focus();
            });
        });

        const closeLightbox = () => {
            if (!lightbox.classList.contains('active')) return;
            lightbox.classList.remove('active');
            lightboxContent.innerHTML = '';
            if (lastItem) lastItem.focus();
        };

        lightboxClose.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'Tab' && !lightboxContent.querySelector('video')) {
                e.preventDefault();
                lightboxClose.focus();
            }
        });
    }

    /* ---------- Gallery inline video preview autoplay on hover/viewport ---------- */
    document.querySelectorAll('.gallery-item[data-type="video"] video').forEach(video => {
        const item = video.closest('.gallery-item');
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) video.play().catch(() => { });
                else video.pause();
            });
        }, { threshold: 0.5 });
        io.observe(item);
    });

    /* ---------- Copy alias ---------- */
    const copyBtn = document.getElementById('copyAliasBtn');
    const aliasText = document.getElementById('aliasText');
    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(aliasText.textContent.trim());
                const original = copyBtn.innerHTML;
                copyBtn.innerHTML = '<i class="fas fa-check"></i> ¡Copiado!';
                setTimeout(() => { copyBtn.innerHTML = original; }, 2000);
            } catch {
                /* clipboard unavailable, ignore */
            }
        });
    }

    /* ---------- Contact form ---------- */
    // Sin servicio de envío configurado, el formulario abre WhatsApp con el
    // mensaje ya escrito. Para recibirlo por email: crear un formulario en
    // https://formspree.io y pegar acá su dirección (https://formspree.io/f/...).
    const FORM_ENDPOINT = '';
    const WHATSAPP = '5493434057010';

    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('form-status');

    if (contactForm) {
        const submitBtn = document.getElementById('contactSubmit');
        const submitLabel = submitBtn.querySelector('span');

        if (!FORM_ENDPOINT) {
            const emailGroup = document.getElementById('emailGroup');
            emailGroup.hidden = true;
            emailGroup.querySelector('input').required = false;
            emailGroup.parentElement.classList.add('single');
            submitBtn.querySelector('i').className = 'fab fa-whatsapp';
            submitLabel.textContent = 'Continuar por WhatsApp';
        }

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = new FormData(contactForm);
            if (data.get('_gotcha')) return; // campo trampa: solo lo completan los bots
            formStatus.className = '';

            if (!FORM_ENDPOINT) {
                const text = `Hola, soy ${data.get('name').trim()}. ${data.get('message').trim()}`;
                const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
                formStatus.innerHTML = `Se abrió WhatsApp con tu mensaje listo para enviar. Si no se abrió, <a href="${url}" target="_blank" rel="noopener">tocá acá</a>.`;
                window.open(url, '_blank', 'noopener');
                return;
            }

            const originalText = submitLabel.textContent;
            submitLabel.textContent = 'Enviando...';
            submitBtn.disabled = true;
            formStatus.textContent = '';
            try {
                const res = await fetch(FORM_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Accept': 'application/json' },
                    body: data
                });
                if (!res.ok) throw new Error('submit failed');
                formStatus.textContent = 'Gracias. Recibimos tu mensaje.';
                formStatus.classList.add('ok');
                contactForm.reset();
            } catch {
                formStatus.innerHTML = `No pudimos enviar el mensaje. Escribinos por <a href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a>.`;
                formStatus.classList.add('err');
            } finally {
                submitLabel.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});
