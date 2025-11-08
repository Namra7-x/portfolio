
if (typeof gsap === 'undefined') {
  // gsap not loaded — nothing to do
  console.warn('GSAP not found — main.js animations skipped.');
} else {
  gsap.registerPlugin(ScrollTrigger);

  (function initAnimations(){
    // accessibility: respect reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // 1) Section staggered reveal (h1, cards, p, buttons, skill pills)
    gsap.utils.toArray('section').forEach(section => {
      const targets = section.querySelectorAll('h1, h2, .card, p, .buttons a, .skills button, .paragraph');
      if (!targets || targets.length === 0) return;
      gsap.from(targets, {
        y: 36,
        opacity: 0,
        stagger: 0.08,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      });
    });

    // 2) Hero subtle parallax (small translate on scroll)
    if (document.querySelector('.hero')) {
      gsap.to('.hero', {
        yPercent: -2,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6
        }
      });
    }

    // 3) Skills pop animation
    if (document.querySelectorAll('.skills button').length) {
      gsap.from('.skills button', {
        scale: 0.92,
        opacity: 0,
        stagger: 0.06,
        duration: 0.6,
        ease: 'back.out(1.4)',
        scrollTrigger: { trigger: '.aboutme', start: 'top 85%' }
      });
    }

    // 4) Card tilt + shine interaction (mouse + touch)
    document.querySelectorAll('.projects .card').forEach(card => {
      // safety: ensure transform-style preserved in CSS (.projects .card already has it)
      const strength = 12; // rotation degrees

      // smooth update via GSAP
      function onMove(e){
        // support touch events
        const clientX = e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches && e.touches[0] ? e.touches[0].clientY : e.clientY;
        const r = card.getBoundingClientRect();
        const px = (clientX - r.left) / r.width; // 0..1
        const py = (clientY - r.top) / r.height; // 0..1
        const rotY = (px - 0.5) * strength;
        const rotX = (0.5 - py) * strength;
        gsap.to(card, { rotationY: rotY, rotationX: rotX, duration: 0.35, ease: 'power3.out', transformOrigin: 'center' });
        // update CSS variables used for the radial shine (if present in CSS)
        card.style.setProperty('--mx', (px*100).toFixed(2) + '%');
        card.style.setProperty('--my', (py*100).toFixed(2) + '%');
      }
      function onLeave(){
        gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'power3.out' });
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '50%');
      }

      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
      // touch fallback (passive listeners for performance)
      card.addEventListener('touchstart', onMove, { passive: true });
      card.addEventListener('touchmove', onMove, { passive: true });
      card.addEventListener('touchend', onLeave, { passive: true });
    });

    // 5) IntersectionObserver hybrid fallback for elements with [data-reveal]
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(en => {
          if (!en.isIntersecting) return;
          en.target.classList.add('is-revealed');
          obs.unobserve(en.target);
        });
      }, { threshold: 0.12 });
      document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
    } else {
      // if no IO support, reveal everything (graceful)
      document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-revealed'));
    }

  })();

(function addTypewriterLoop(){
  try {
    // choose breakpoint here:
    const mq = window.matchMedia('(max-width: 800px)'); 

    // respect reduced-motion
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // if currently small, don't start the loop — reveal static name and remove cursor
    if (mq.matches) {
      const nameSpan = document.querySelector('.intro h1 span');
      if (nameSpan) {
        nameSpan.textContent = nameSpan.textContent.trim(); // show full name
        const next = nameSpan.nextElementSibling;
        if (next && next.classList.contains('typewriter__cursor')) next.remove();
      }
      return;
    }

    const nameSpan = document.querySelector('.intro h1 span');
    if (!nameSpan) return;
    const fullText = nameSpan.textContent.trim();
    if (!fullText) return;

    nameSpan.classList.add('typewriter');
    nameSpan.textContent = '';

    let cursor = nameSpan.nextElementSibling;
    if (!cursor || !cursor.classList.contains('typewriter__cursor')) {
      cursor = document.createElement('span');
      cursor.className = 'typewriter__cursor';
      cursor.setAttribute('aria-hidden', 'true');
      cursor.textContent = '|';
      nameSpan.after(cursor);
    }

    // loop state
    let index = 0;
    let forward = true;
    const typeSpeed = 150;
    const deleteSpeed = 150;
    const pauseAfter = 1200;
    const pauseBefore = 300;

    let alive = true; // simple flag (optional for future dynamic stop)
    function step(){
      if (!alive) return;
      if (forward) {
        index++;
        nameSpan.textContent = fullText.slice(0, index);
        if (index >= fullText.length) {
          forward = false;
          setTimeout(step, pauseAfter);
        } else {
          setTimeout(step, typeSpeed + Math.random() * 30);
        }
      } else {
        index--;
        nameSpan.textContent = fullText.slice(0, index);
        if (index <= 0) {
          forward = true;
          setTimeout(step, pauseBefore);
        } else {
          setTimeout(step, deleteSpeed + Math.random() * 20);
        }
      }
    }

    // start after small delay
    setTimeout(step, 500);

    // optional: react to viewport changes — when goes small, stop and reveal full text
    if (mq.addEventListener) {
      mq.addEventListener('change', e => {
        if (e.matches) {
          alive = false;
          nameSpan.textContent = fullText;
          cursor && cursor.remove();
        } else {
          // leaving small: reload to re-init cleanly (or implement restart logic)
          location.reload();
        }
      });
    }

  } catch (err) { console.error('Typewriter init failed:', err); }
})();
}
