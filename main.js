/* ==========================================================================
   Roshan Joseph — Portfolio Scripts
   No frameworks, no build step. Vanilla JS only.
   ========================================================================== */

(function () {
  'use strict';

  var root = document.documentElement;
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Theme toggle ---------------- */
  (function initTheme() {
    var toggle = document.getElementById('themeToggle');
    var stored = null;
    try { stored = localStorage.getItem('rj-theme'); } catch (e) { /* storage unavailable */ }

    var initial = stored || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    applyTheme(initial);

    if (toggle) {
      toggle.addEventListener('click', function () {
        var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        var next = current === 'light' ? 'dark' : 'light';
        applyTheme(next);
        try { localStorage.setItem('rj-theme', next); } catch (e) { /* storage unavailable */ }
      });
    }

    function applyTheme(mode) {
      if (mode === 'light') {
        root.setAttribute('data-theme', 'light');
      } else {
        root.removeAttribute('data-theme');
      }
      if (toggle) {
        toggle.setAttribute('aria-pressed', mode === 'light' ? 'true' : 'false');
        toggle.setAttribute('aria-label', mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
      }
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', mode === 'light' ? '#EEF1F3' : '#0A0E14');
    }
  })();

  /* ---------------- Mobile nav ---------------- */
  (function initNav() {
    var navToggle = document.getElementById('navToggle');
    var nav = document.getElementById('mainNav');
    if (!navToggle || !nav) return;

    navToggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  })();

  /* ---------------- Header state + scroll progress + back-to-top ---------------- */
  (function initScrollUI() {
    var header = document.getElementById('siteHeader');
    var progress = document.getElementById('scrollProgress');
    var backToTop = document.getElementById('backToTop');
    var ticking = false;

    function update() {
      var scrollY = window.scrollY || window.pageYOffset;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

      if (header) header.classList.toggle('is-scrolled', scrollY > 8);
      if (progress) progress.style.width = pct + '%';
      if (backToTop) backToTop.style.opacity = scrollY > 480 ? '1' : '0';
      if (backToTop) backToTop.style.pointerEvents = scrollY > 480 ? 'auto' : 'none';

      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    update();

    if (backToTop) {
      backToTop.style.transition = 'opacity 200ms ease';
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }
  })();

  /* ---------------- Active nav link on scroll ---------------- */
  (function initActiveNav() {
    var sections = document.querySelectorAll('main section[id]');
    var links = document.querySelectorAll('.main-nav a');
    if (!sections.length || !links.length) return;

    var map = {};
    links.forEach(function (link) {
      var id = link.getAttribute('href').replace('#', '');
      map[id] = link;
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = map[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) { observer.observe(section); });
  })();

  /* ---------------- Reveal-on-scroll ---------------- */
  (function initReveal() {
    if (prefersReducedMotion) return; // base styles are already fully visible

    var targets = Array.prototype.slice.call(document.querySelectorAll(
      '.about-grid, .timeline-item, .project-card, .service-card, .portfolio-card, .skill-item, .contact-grid > *'
    ));
    if (!targets.length) return;

    targets.forEach(function (el) { el.classList.add('reveal-init'); });

    // Plain scroll-position check rather than IntersectionObserver alone.
    // IntersectionObserver can miss elements entirely if the user scrolls
    // very fast or jumps straight to an anchor link (e.g. clicking a nav
    // link), leaving content stuck at opacity:0 forever. Checking
    // getBoundingClientRect on every scroll/resize is cheap here and is
    // guaranteed to catch every element the user has scrolled past,
    // regardless of how that scroll happened.
    var pending = targets.slice();
    var ticking = false;

    function checkPending() {
      var viewH = window.innerHeight;
      pending = pending.filter(function (el) {
        if (el.getBoundingClientRect().top < viewH - 40) {
          el.classList.add('reveal-show');
          return false;
        }
        return true;
      });
      ticking = false;
      if (!pending.length) {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(checkPending);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    checkPending(); // reveal anything already in view on first paint
  })();

  /* ---------------- Skill progress bars ---------------- */
  (function initSkillBars() {
    var fills = document.querySelectorAll('.skill-fill');
    if (!fills.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var level = el.getAttribute('data-level') || '0';
        el.style.width = level + '%';
        el.setAttribute('aria-valuenow', level);
        observer.unobserve(el);
      });
    }, { threshold: 0.4 });

    fills.forEach(function (el) { observer.observe(el); });
  })();

  /* ---------------- Generic filter (Projects + Portfolio) ---------------- */
  (function wireFilters() {
    var projectBar = document.querySelector('#projects .filter-bar');
    var portfolioBar = document.querySelector('#portfolio .filter-bar');

    function wire(bar, cardSelector) {
      if (!bar) return;
      var cards = document.querySelectorAll(cardSelector);
      bar.addEventListener('click', function (e) {
        var btn = e.target.closest('.filter-btn');
        if (!btn) return;
        bar.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        var filter = btn.getAttribute('data-filter');
        cards.forEach(function (card) {
          var match = filter === 'all' || card.getAttribute('data-category') === filter;
          card.classList.toggle('is-hidden', !match);
        });
      });
    }

    wire(projectBar, '#projectGrid .project-card');
    wire(portfolioBar, '#portfolioGrid .portfolio-card');
  })();

  /* ---------------- Testimonial slider ---------------- */
  (function initTestimonials() {
    var track = document.getElementById('testimonialTrack');
    var dotsWrap = document.getElementById('testimonialDots');
    var prevBtn = document.getElementById('testimonialPrev');
    var nextBtn = document.getElementById('testimonialNext');
    if (!track || !dotsWrap) return;

    var slides = track.querySelectorAll('.testimonial-slide');
    var index = 0;

    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'Show testimonial ' + (i + 1));
      if (i === 0) dot.classList.add('is-active');
      dot.addEventListener('click', function () { goTo(i); });
      dotsWrap.appendChild(dot);
    });

    var dots = dotsWrap.querySelectorAll('button');

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
      track.style.transition = prefersReducedMotion ? 'none' : 'transform 420ms cubic-bezier(0.23,1,0.32,1)';
      dots.forEach(function (d, di) { d.classList.toggle('is-active', di === index); });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(index - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(index + 1); });
  })();

  /* ---------------- Contact form (front-end only) ---------------- */
  (function initContactForm() {
    var form = document.getElementById('contactForm');
    var status = document.getElementById('formStatus');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        if (status) status.textContent = 'Please fill in the required fields.';
        return;
      }
      // No backend is wired up yet. Replace this block with a real submission
      // (Formspree, Cloudflare Pages Function, or your own API) — see README.
      if (status) status.textContent = "Thanks! This demo form doesn't send yet, see the note below.";
      form.reset();
    });
  })();

  /* ---------------- Footer year ---------------- */
  (function setYear() {
    var el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  })();

})();
