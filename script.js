/* ==========================================
   KAREVIO STUDIO PREMIUM CLIENT-SIDE ENGINE
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initAmbientEffects();
    initScrollAnimations();
    initTypingEffect();
    initPortfolioFilters();
    initLightbox();
    initAccordions();
    initSkillBars();
    initBackToTop();
});

// Mobile Menu Navigation & Sticky Header Blur Control
function initNavigation() {
    const header = document.querySelector('.header-nav');
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const bars = document.querySelectorAll('.menu-bar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        bars[0].style.transform = navMenu.classList.contains('active') ? 'rotate(45deg) translate(6px, 6px)' : 'none';
        bars[1].style.opacity = navMenu.classList.contains('active') ? '0' : '1';
        bars[2].style.transform = navMenu.classList.contains('active') ? 'rotate(-45deg) translate(5px, -5px)' : 'none';
    });
}

// Interactive Mouse Tracker & Custom Smooth Trailing Glow
function initAmbientEffects() {
    const cursorGlow = document.createElement('div');
    cursorGlow.id = 'cursor-glow';
    document.body.appendChild(cursorGlow);

    document.addEventListener('mousemove', (e) => {
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
    });
}

// Smooth On-Scroll Visual Reveals using Intersection Observer
function initScrollAnimations() {
    const revealElements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.15 });

    revealElements.forEach(el => observer.observe(el));
}

// Typing Visual Subheading Loops for Cinematic Header Look
function initTypingEffect() {
    const element = document.querySelector('.typing-target');
    if (!element) return;

    const phrases = [
        "Book Trailer Videos",
        "Book Cover Design",
        "Flyer Design",
        "Logo Design",
        "Book Mockups",
        "AI Renovation Videos",
        "AI Time-lapse Videos"
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
        const currentPhrase = phrases[phraseIndex];
        if (isDeleting) {
            element.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            element.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? 40 : 100;
        if (!isDeleting && charIndex === currentPhrase.length) {
            speed = 2000; // Pause at end of text
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            speed = 500; // Pause before typing next word
        }

        setTimeout(type, speed);
    }
    type();
}

// Portfolio Multi-Category Filter Architecture
function initPortfolioFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const items = document.querySelectorAll('.portfolio-item');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const category = btn.getAttribute('data-filter');
            
            items.forEach(item => {
                if (category === 'all' || item.getAttribute('data-category') === category) {
                    item.style.display = 'block';
                    setTimeout(() => { item.style.opacity = '1'; item.style.transform = 'scale(1)'; }, 10);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.85)';
                    setTimeout(() => { item.style.display = 'none'; }, 300);
                }
            });
        });
    });
}

// Premium Lightbox Overlay Supporting Images & Video Embeds
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const wrapper = document.querySelector('.lightbox-content-wrapper');
    const closeBtn = document.querySelector('.lightbox-close');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    if (!lightbox) return;

    portfolioItems.forEach(item => {
        item.addEventListener('click', () => {
            const mediaType = item.getAttribute('data-media-type');
            const mediaSrc = item.getAttribute('data-media-src');
            
            wrapper.innerHTML = ''; // Reset wrapper contents
            
            if (mediaType === 'image') {
                const img = document.createElement('img');
                img.className = 'lightbox-media';
                img.src = mediaSrc;
                img.alt = 'Portfolio Image Preview';
                wrapper.appendChild(img);
            } else if (mediaType === 'video') {
                const iframe = document.createElement('iframe');
                iframe.className = 'lightbox-iframe';
                iframe.src = mediaSrc;
                iframe.allow = "autoplay; encrypted-media";
                iframe.allowFullscreen = true;
                wrapper.appendChild(iframe);
            }
            
            lightbox.classList.add('active');
        });
    });

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        setTimeout(() => { wrapper.innerHTML = ''; }, 300); // Wait for animations
    };

    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });
}

// Classic Premium Accordion Logic
function initAccordions() {
    const faqHeaders = document.querySelectorAll('.faq-header');
    
    faqHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const currentItem = header.parentElement;
            const isActive = currentItem.classList.contains('active');
            
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
                item.querySelector('.faq-content').style.maxHeight = null;
            });

            if (!isActive) {
                currentItem.classList.add('active');
                const content = currentItem.querySelector('.faq-content');
                content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    });
}

// Dynamic Animated Skill Loading Progress Indicator
function initSkillBars() {
    const skillContainer = document.querySelector('.skills-container');
    if (!skillContainer) return;

    const bars = document.querySelectorAll('.skill-progress');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                bars.forEach(bar => {
                    const percent = bar.getAttribute('data-percent');
                    bar.style.width = percent;
                });
            }
        });
    }, { threshold: 0.2 });

    observer.observe(skillContainer);
}

// Back to Top Button Control Actions
function initBackToTop() {
    const btt = document.getElementById('backToTop');
    if (!btt) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            btt.classList.add('show');
        } else {
            btt.classList.remove('show');
        }
    });

    btt.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}