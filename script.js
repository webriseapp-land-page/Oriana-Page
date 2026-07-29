// ==========================================================================
// Pura Vida Spray Tan — interactions
// ==========================================================================

(function () {
  'use strict';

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

  // --- Mobile menu ---
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  var savedScrollY = 0;

  function openMenu() {
    savedScrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = (-savedScrollY) + 'px';
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    links.classList.add('open');
    toggle.classList.add('active');
  }

  function closeMenu() {
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    window.scrollTo(0, savedScrollY);
    links.classList.remove('open');
    toggle.classList.remove('active');
  }

  toggle.addEventListener('click', function () {
    if (links.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });
  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      closeMenu();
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
