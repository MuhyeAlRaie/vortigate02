/* Vortigate — site interactions */
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');

  // Header shadow on scroll
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A' && nav.classList.contains('open')) toggle.click();
    });
  }

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en, i) {
        if (en.isIntersecting) {
          en.target.style.transitionDelay = (i % 5) * 80 + 'ms';
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Portfolio video modal (Google Drive preview, loaded only on click)
  var modal = document.getElementById('pf-modal');
  if (modal) {
    var frame = modal.querySelector('.pf-frame'), mt = document.getElementById('pf-modal-title'), lastBtn = null;
    var closeModal = function () {
      modal.hidden = true; frame.innerHTML = ''; document.body.classList.remove('pf-lock');
      if (lastBtn) lastBtn.focus();
    };
    document.querySelectorAll('.pf-open').forEach(function (btn) {
      btn.addEventListener('click', function () {
        lastBtn = btn; mt.textContent = btn.getAttribute('data-title');
        frame.innerHTML = '<iframe src="https://drive.google.com/file/d/' + btn.getAttribute('data-video') +
          '/preview" allow="autoplay; fullscreen" allowfullscreen title="' + btn.getAttribute('data-title').replace(/"/g, '&quot;') + '"></iframe>';
        modal.hidden = false; document.body.classList.add('pf-lock');
        modal.querySelector('.pf-close').focus();
      });
    });
    modal.querySelector('.pf-close').addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  }

  // Footer year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
