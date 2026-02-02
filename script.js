// ===== HEATMAP ANIMATION =====
function createAnimatedHeatmap() {
    const heatmap = document.getElementById('heroHeatmap');
    if (!heatmap) return;

    const assets = ['BTC', 'ETH', 'SPY', 'GOLD', 'OIL', 'EUR', 'AAPL', 'TSLA', 'BOND', 'VIX'];
    const colors = [
        { value: -1, color: 'hsl(0, 70%, 50%)' },
        { value: -0.5, color: 'hsl(15, 60%, 55%)' },
        { value: 0, color: 'hsl(220, 10%, 40%)' },
        { value: 0.5, color: 'hsl(140, 50%, 50%)' },
        { value: 1, color: 'hsl(140, 70%, 45%)' }
    ];

    // Create initial cells
    assets.forEach((asset, i) => {
        const cell = document.createElement('div');
        cell.className = 'heatmap-cell';
        const correlation = (Math.random() * 2 - 1).toFixed(2);
        const color = getCorrelationColor(parseFloat(correlation));
        cell.style.background = color;
        cell.textContent = correlation;
        cell.setAttribute('data-asset', asset);
        heatmap.appendChild(cell);
    });

    // Animate cells
    setInterval(() => {
        const cells = heatmap.querySelectorAll('.heatmap-cell');
        cells.forEach(cell => {
            const newCorrelation = (Math.random() * 2 - 1).toFixed(2);
            const color = getCorrelationColor(parseFloat(newCorrelation));
            cell.style.background = color;
            cell.textContent = newCorrelation;
        });
    }, 3000);

    function getCorrelationColor(value) {
        if (value <= -0.5) return colors[0].color;
        if (value <= 0) return colors[1].color;
        if (value <= 0.5) return colors[3].color;
        return colors[4].color;
    }
}

// ===== FAQ ACCORDION =====
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');

        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            // Close all items
            faqItems.forEach(i => i.classList.remove('active'));

            // Open clicked item if it wasn't active
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

// ===== SMOOTH SCROLL =====
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = target.offsetTop - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===== NAVBAR SCROLL EFFECT =====
function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 100) {
            navbar.style.background = 'rgba(15, 23, 42, 0.95)';
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
        } else {
            navbar.style.background = 'rgba(15, 23, 42, 0.8)';
            navbar.style.boxShadow = 'none';
        }

        lastScroll = currentScroll;
    });
}

// ===== NEWSLETTER FORM =====
function initNewsletter() {
    const form = document.querySelector('.newsletter-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('.newsletter-input');
        const email = input.value;

        // Simple email validation
        if (email && /\S+@\S+\.\S+/.test(email)) {
            alert(`Thanks for subscribing! We'll send market insights to ${email}`);
            input.value = '';
        } else {
            alert('Please enter a valid email address');
        }
    });
}

// ===== INTERSECTION OBSERVER FOR ANIMATIONS =====
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe feature cards
    document.querySelectorAll('.feature-card, .pricing-card, .testimonial-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s ease-out';
        observer.observe(card);
    });
}

// ===== INITIALIZE ALL =====
document.addEventListener('DOMContentLoaded', () => {
    createAnimatedHeatmap();
    initFAQ();
    initSmoothScroll();
    initNavbarScroll();
    initNewsletter();
    initScrollAnimations();
});

// ===== PRELOADER (optional) =====
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});
