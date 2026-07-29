// ==========================================================================
// Pura Vida Spray Tan — interactions
// ==========================================================================

(function () {
  'use strict';

  // --- Always load at the top of the page, even if the URL has a leftover #hash ---
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  if (window.location.hash) {
    // Strip the hash so a refresh never jumps to a section, then force scroll to top.
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  window.scrollTo(0, 0);
  window.addEventListener('load', function () {
    window.scrollTo(0, 0);
  });

  // --- Before/After drag-split on Oriana's photo ---
  var compareEl = document.getElementById('orianaCompare');
  var afterWrap = document.getElementById('orianaAfterWrap');
  var divider = document.getElementById('orianaDivider');

  if (compareEl && afterWrap && divider) {
    function setSplit(pct) {
      pct = Math.max(0, Math.min(100, pct));
      afterWrap.style.clipPath = 'polygon(0 0, ' + pct + '% 0, ' + pct + '% 100%, 0 100%)';
      divider.style.left = pct + '%';
    }

    function pctFromClientX(clientX) {
      var rect = compareEl.getBoundingClientRect();
      return ((clientX - rect.left) / rect.width) * 100;
    }

    var dragging = false;
    function onPointerDown(e) {
      dragging = true;
      compareEl.setPointerCapture(e.pointerId);
      setSplit(pctFromClientX(e.clientX));
    }
    function onPointerMove(e) {
      if (!dragging) return;
      setSplit(pctFromClientX(e.clientX));
    }
    function onPointerUp() { dragging = false; }

    compareEl.addEventListener('pointerdown', onPointerDown);
    compareEl.addEventListener('pointermove', onPointerMove);
    compareEl.addEventListener('pointerup', onPointerUp);
    compareEl.addEventListener('pointercancel', onPointerUp);

    setSplit(62);
  }

  // --- Animated stat counters ---
  var statNums = document.querySelectorAll('.stat-num[data-count]');
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1700;
    var start = null;
    function tick(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.floor(eased * target);
      el.textContent = value.toLocaleString('he-IL') + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target.toLocaleString('he-IL') + suffix;
      }
    }
    requestAnimationFrame(tick);
  }
  if (statNums.length && 'IntersectionObserver' in window) {
    var statIo = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    statNums.forEach(function (el) { statIo.observe(el); });
  } else {
    statNums.forEach(function (el) {
      el.textContent = parseInt(el.getAttribute('data-count'), 10).toLocaleString('he-IL') + (el.getAttribute('data-suffix') || '');
    });
  }

  // --- Results carousel: arrows + lightbox ---
  var track = document.getElementById('carouselTrack');
  var prevBtn = document.getElementById('carouselPrev');
  var nextBtn = document.getElementById('carouselNext');
  var lightbox = document.getElementById('lightbox');
  var lightboxContent = document.getElementById('lightboxContent');
  var lightboxClose = document.getElementById('lightboxClose');

  if (track && prevBtn && nextBtn) {
    function scrollAmount() {
      var item = track.querySelector('.carousel-item');
      return item ? item.getBoundingClientRect().width + 18 : 300;
    }
    // RTL: "next" (visually left arrow in our markup) should scroll toward the end of the track
    nextBtn.addEventListener('click', function () {
      track.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
    });
    prevBtn.addEventListener('click', function () {
      track.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
    });
  }

  function openLightbox(type, src) {
    lightboxContent.innerHTML = '';
    if (type === 'video') {
      var v = document.createElement('video');
      v.src = src;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      lightboxContent.appendChild(v);
    } else {
      var img = document.createElement('img');
      img.src = src;
      img.alt = '';
      lightboxContent.appendChild(img);
    }
    lightbox.classList.add('open');
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    var media = lightboxContent.querySelector('video');
    if (media) media.pause();
    lightboxContent.innerHTML = '';
  }

  if (track) {
    track.querySelectorAll('.carousel-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLightbox(btn.getAttribute('data-type'), btn.getAttribute('data-src'));
      });
    });
  }

  // --- Reviews carousel: arrows + shared lightbox ---
  var reviewsTrack = document.getElementById('reviewsTrack');
  var reviewsPrev = document.getElementById('reviewsPrev');
  var reviewsNext = document.getElementById('reviewsNext');

  if (reviewsTrack && reviewsPrev && reviewsNext) {
    function reviewsScrollAmount() {
      var item = reviewsTrack.querySelector('.review-card');
      return item ? item.getBoundingClientRect().width + 38 : 260;
    }
    reviewsNext.addEventListener('click', function () {
      reviewsTrack.scrollBy({ left: -reviewsScrollAmount(), behavior: 'smooth' });
    });
    reviewsPrev.addEventListener('click', function () {
      reviewsTrack.scrollBy({ left: reviewsScrollAmount(), behavior: 'smooth' });
    });
    reviewsTrack.querySelectorAll('.review-card').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLightbox(btn.getAttribute('data-type'), btn.getAttribute('data-src'));
      });
    });
  }

  if (lightbox) {
    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLightbox();
    });
  }

  // --- Sticky nav background on scroll ---
  var nav = document.getElementById('nav');
  function onScroll() {
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // --- Accessibility widget ---
  (function a11yWidget() {
    var toggleBtn = document.getElementById('a11yToggle');
    var panel = document.getElementById('a11yPanel');
    var closeBtn = document.getElementById('a11yClose');
    var resetBtn = document.getElementById('a11yReset');
    if (!toggleBtn || !panel) return;

    var root = document.documentElement;
    var STORAGE_KEY = 'pv_a11y_prefs';
    var TOGGLE_CLASSES = ['contrast', 'grayscale', 'underline', 'readable-font', 'stop-animations', 'big-cursor'];
    var FONT_MIN = 80, FONT_MAX = 160, FONT_STEP = 10;

    function loadPrefs() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      } catch (e) {
        return {};
      }
    }
    function savePrefs(prefs) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      } catch (e) { /* ignore (private browsing etc.) */ }
    }

    var prefs = loadPrefs();
    if (!prefs.fontSize) prefs.fontSize = 100;

    function applyFontSize() {
      root.style.fontSize = prefs.fontSize + '%';
    }

    function applyToggle(name, on) {
      root.classList.toggle('a11y-' + name, on);
      var btn = panel.querySelector('[data-a11y="' + name + '"]');
      if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    function applyAll() {
      applyFontSize();
      TOGGLE_CLASSES.forEach(function (name) {
        applyToggle(name, !!prefs[name]);
      });
    }
    applyAll();

    function openPanel() {
      panel.classList.add('open');
      toggleBtn.setAttribute('aria-expanded', 'true');
    }
    function closePanel() {
      panel.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    toggleBtn.addEventListener('click', function () {
      if (panel.classList.contains('open')) closePanel(); else openPanel();
    });
    if (closeBtn) closeBtn.addEventListener('click', closePanel);

    document.addEventListener('click', function (e) {
      if (panel.classList.contains('open') &&
          !panel.contains(e.target) &&
          e.target !== toggleBtn &&
          !toggleBtn.contains(e.target)) {
        closePanel();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closePanel();
    });

    panel.querySelectorAll('.a11y-toggle-row').forEach(function (btn) {
      var name = btn.getAttribute('data-a11y');
      btn.addEventListener('click', function () {
        prefs[name] = !prefs[name];
        applyToggle(name, prefs[name]);
        savePrefs(prefs);
      });
    });

    var incBtn = panel.querySelector('[data-a11y="font-inc"]');
    var decBtn = panel.querySelector('[data-a11y="font-dec"]');
    var resetSingleBtn = panel.querySelector('[data-a11y="font-reset-single"]');
    if (incBtn) incBtn.addEventListener('click', function () {
      prefs.fontSize = Math.min(FONT_MAX, prefs.fontSize + FONT_STEP);
      applyFontSize();
      savePrefs(prefs);
    });
    if (decBtn) decBtn.addEventListener('click', function () {
      prefs.fontSize = Math.max(FONT_MIN, prefs.fontSize - FONT_STEP);
      applyFontSize();
      savePrefs(prefs);
    });
    if (resetSingleBtn) resetSingleBtn.addEventListener('click', function () {
      prefs.fontSize = 100;
      applyFontSize();
      savePrefs(prefs);
    });

    if (resetBtn) resetBtn.addEventListener('click', function () {
      prefs = { fontSize: 100 };
      TOGGLE_CLASSES.forEach(function (name) { prefs[name] = false; });
      applyAll();
      savePrefs(prefs);
    });
  })();

  // --- Mobile menu ---
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  var backdrop = document.getElementById('navBackdrop');
  var closeBtn = document.getElementById('navLinksClose');

  function openMenu() {
    links.classList.add('open');
    toggle.classList.add('active');
    if (backdrop) backdrop.classList.add('open');
  }

  function closeMenu() {
    links.classList.remove('open');
    toggle.classList.remove('active');
    if (backdrop) backdrop.classList.remove('open');
  }

  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  toggle.addEventListener('click', function () {
    if (links.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  if (backdrop) {
    backdrop.addEventListener('click', closeMenu);
  }

  // Clicking a nav link scrolls to the section but keeps the menu open.
  // The menu only closes via the X button or the backdrop (tapping outside it).
  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) === '#' && href.length > 1) {
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });


  // --- Reveal on scroll ---
  var revealTargets = document.querySelectorAll(
    '.about-text, .about-media, .why-head, .why-card, .service-row, .gallery-item, ' +
    '.course-text, .course-side, .stat, .contact-inner, .services-head, .gallery-head, ' +
    '.reviews-head, .course-cert-card'
  );
  revealTargets.forEach(function (el) { el.classList.add('reveal'); });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('in'); });
  }

  // --- Contact form: build a pre-filled WhatsApp message ---
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('name');
      var phone = document.getElementById('phone');
      var topic = document.getElementById('topic');
      var message = document.getElementById('message');

      if (!name.value.trim() || !phone.value.trim()) {
        (name.value.trim() ? phone : name).focus();
        return;
      }

      var lines = [
        'היי אוריאנה, קוראים לי ' + name.value.trim() + '.',
        'הטלפון שלי ' + phone.value.trim() + '.',
        'מה שמעניין אותי לדעת פרטים זה על ' + topic.value + '.'
      ];
      if (message.value.trim()) {
        lines.push(message.value.trim());
      }
      lines.push('אשמח לשמוע עוד פרטים :)');

      var text = encodeURIComponent(lines.join('\n'));
      var waUrl = 'https://wa.me/972506681605?text=' + text;
      window.open(waUrl, '_blank');
      form.reset();
    });
  }

  // --- Year ---
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
