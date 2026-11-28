// Content stays visible when JavaScript is unavailable or reduced motion is preferred.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });
  for (const section of document.querySelectorAll('main > .section, .work')) {
    section.classList.add('reveal-pending');
    observer.observe(section);
  }
}
