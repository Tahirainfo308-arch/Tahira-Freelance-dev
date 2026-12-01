(function () {
  'use strict';

  var header = document.getElementById('siteHead');
  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('primaryNav');

  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function closeNav() {
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.querySelector('.nav-toggle-label').textContent = 'Menu';
  }

  navToggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.querySelector('.nav-toggle-label').textContent = open ? 'Close' : 'Menu';
  });

  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeNav);
  });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });

  var navLinks = {};
  nav.querySelectorAll('a[href^="#"]').forEach(function (a) {
    navLinks[a.getAttribute('href').slice(1)] = a;
  });

  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(navLinks).forEach(function (id) {
          navLinks[id].classList.remove('is-active');
        });
        if (navLinks[entry.target.id]) navLinks[entry.target.id].classList.add('is-active');
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

    Object.keys(navLinks).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  var filterChips = document.querySelectorAll('.filters .chip');
  var subfilterChips = document.querySelectorAll('.subfilters .chip');
  var canvaSubfilters = document.getElementById('canvaSubfilters');
  var filterEmpty = document.getElementById('filterEmpty');
  var projectGrid = document.getElementById('projectGrid');
  var projects = document.querySelectorAll('.project-card');
  var activeFilter = 'all';
  var activeSub = 'all';

  function updateChipState(chips, attribute, value) {
    chips.forEach(function (chip) {
      var isOn = chip.getAttribute(attribute) === value;
      chip.classList.toggle('is-on', isOn);
      chip.setAttribute('aria-pressed', String(isOn));
    });
  }

  function applyVisibility() {
    var visible = 0;

    projects.forEach(function (project) {
      var category = project.getAttribute('data-cat');
      var isCta = category === 'cta';
      var categoryMatches = isCta ? activeFilter === 'all' :
        activeFilter === 'all' || category === activeFilter;
      var subMatches = activeFilter !== 'canva' || activeSub === 'all' ||
        project.getAttribute('data-sub') === activeSub;
      var show = categoryMatches && subMatches;
      project.hidden = !show;
      if (show) visible++;
    });

    if (!filterEmpty) return;
    filterEmpty.hidden = visible > 0;

    if (visible > 0) {
      filterEmpty.textContent = '';
    } else if (activeFilter === 'resume') {
      filterEmpty.textContent = 'Resume and CV samples are being prepared. They will appear here once a real sample is available.';
    } else if (activeFilter === 'canva' && activeSub !== 'all') {
      filterEmpty.textContent = 'No verified samples in this Canva subcategory yet. Designs will be filed here once they are identified.';
    } else {
      filterEmpty.textContent = 'No verified samples in this view yet. New work will be added as it is ready.';
    }
  }

  function setFilter(filter) {
    activeFilter = filter;
    if (filter !== 'canva') activeSub = 'all';
    updateChipState(filterChips, 'data-filter', filter);
    updateChipState(subfilterChips, 'data-subfilter', activeSub);
    if (canvaSubfilters) canvaSubfilters.hidden = filter !== 'canva';
    if (projectGrid) projectGrid.classList.toggle('is-filtered', filter !== 'all');
    applyVisibility();
  }

  function setSubfilter(sub) {
    activeSub = sub;
    updateChipState(subfilterChips, 'data-subfilter', sub);
    applyVisibility();
  }

  filterChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      setFilter(chip.getAttribute('data-filter'));
    });
  });

  subfilterChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      setSubfilter(chip.getAttribute('data-subfilter'));
    });
  });

  document.querySelectorAll('[data-filter-link]').forEach(function (link) {
    link.addEventListener('click', function () {
      setFilter(link.getAttribute('data-filter-link'));
    });
  });

  var lightboxTriggers = Array.prototype.slice.call(document.querySelectorAll('.lightbox-trigger'));
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var currentIndex = 0;
  var lastFocused = null;

  function openLightbox(index) {
    if (!lightboxTriggers.length) return;
    currentIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
    var trigger = lightboxTriggers[currentIndex];
    var card = trigger.closest('.project-card, .feedback-card');
    var image = trigger.querySelector('img') || (card && card.querySelector('img'));
    lightboxImg.src = image ? (image.currentSrc || image.src) : trigger.getAttribute('data-full');
    lightboxImg.alt = image ? image.alt : 'Preview';
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    lightboxImg.removeAttribute('src');
    if (lastFocused) lastFocused.focus();
  }

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('.lightbox-trigger');
    if (!trigger) return;
    e.preventDefault();
    var index = lightboxTriggers.indexOf(trigger);
    if (index < 0) return;
    lastFocused = trigger;
    openLightbox(index);
  });

  if (lightbox) {
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', function () { openLightbox(currentIndex - 1); });
    lightboxNext.addEventListener('click', function () { openLightbox(currentIndex + 1); });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openLightbox(currentIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(currentIndex + 1);
    });
  }

  var form = document.getElementById('contactForm');
  var msg = document.getElementById('formMsg');
  var submitBtn = form.querySelector('button[type="submit"]');
  var submitLabel = submitBtn.innerHTML;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var name = document.getElementById('cName');
    var email = document.getElementById('cEmail');
    var text = document.getElementById('cMsg');
    var valid = true;

    [name, email, text].forEach(function (field) {
      field.removeAttribute('aria-invalid');
    });

    if (!name.value.trim()) { name.setAttribute('aria-invalid', 'true'); valid = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { email.setAttribute('aria-invalid', 'true'); valid = false; }
    if (!text.value.trim()) { text.setAttribute('aria-invalid', 'true'); valid = false; }

    if (!valid) {
      msg.className = 'form-msg err';
      msg.textContent = 'Please add your name, a valid email and a message.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    msg.className = 'form-msg';
    msg.textContent = 'Sending your message...';

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    })
      .then(function (response) {
        if (response.ok) return null;
        return response.json().catch(function () { return {}; }).then(function (data) {
          var detail = data && data.errors
            ? data.errors.map(function (item) { return item.message; }).join(', ')
            : 'Please try again.';
          throw new Error(detail);
        });
      })
      .then(function () {
        form.reset();
        msg.className = 'form-msg ok';
        msg.textContent = 'Thanks! Your message has been sent — I will reply soon.';
      })
      .catch(function (error) {
        msg.className = 'form-msg err';
        msg.textContent = (error && error.message ? 'Could not send: ' + error.message + ' ' : 'Something went wrong. ') +
          'You can also email tahirashafique135@gmail.com.';
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.innerHTML = submitLabel;
      });
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
