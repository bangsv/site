// Reveal on scroll animations for elements with `data-animate` attribute
;(function () {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                el.classList.add('is-visible');
                obs.unobserve(el);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('[data-animate]').forEach(el => {
        const delay = parseFloat(el.getAttribute('data-delay') || '0');
        el.style.transitionDelay = `${delay}s`;
        el.classList.add('reveal');
        observer.observe(el);
    });
})();
