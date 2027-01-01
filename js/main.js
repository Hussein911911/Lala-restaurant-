/* ============================================================
   لالا — تفاعلات الموقع: الظهور الهادئ، القائمة، التصفية، الحجز
   ============================================================ */
(function () {
  'use strict';

  /* إعدادات Supabase — مفتاح عام (publishable) مصمم للاستخدام من المتصفح */
  var SUPABASE_URL = 'https://hvdamdqhypapbnplouqr.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_TTUeJjmAEdWeHg9j89sMhg_Ab223Utx';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- السنة في التذييل ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- حالة الترويسة عند التمرير ---------- */
  var header = document.getElementById('header');
  function onScrollHeader() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- تأخيرات الظهور المتدرجة ---------- */
  document.querySelectorAll('.reveal[data-d]').forEach(function (el) {
    el.style.setProperty('--d', el.getAttribute('data-d'));
  });

  /* ---------- الظهور عند التمرير ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- قائمة الجوال ---------- */
  var burger = document.getElementById('burger');
  var mobileMenu = document.getElementById('mobileMenu');
  var menuTimer = null;

  function openMenu() {
    clearTimeout(menuTimer);
    mobileMenu.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { mobileMenu.classList.add('open'); });
    });
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'إغلاق القائمة');
    document.body.style.overflow = 'hidden';
    document.body.classList.add('menu-open');
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'فتح القائمة');
    document.body.style.overflow = '';
    document.body.classList.remove('menu-open');
    clearTimeout(menuTimer);
    menuTimer = setTimeout(function () { mobileMenu.hidden = true; }, 480);
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      if (burger.getAttribute('aria-expanded') === 'true') closeMenu(); else openMenu();
    });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) closeMenu();
    });
  }

  /* ---------- الرابط النشط حسب القسم ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var spySections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  function spy() {
    var pos = window.scrollY + 140;
    var currentId = null;
    spySections.forEach(function (section) {
      if (section.offsetTop <= pos) currentId = section.id;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });
  }
  if (spySections.length) {
    window.addEventListener('scroll', spy, { passive: true });
    spy();
  }

  /* ---------- تصفية المنيو ---------- */
  var filters = document.getElementById('filters');
  if (filters) {
    filters.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter');
      if (!btn) return;
      filters.querySelectorAll('.filter').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      var cat = btn.getAttribute('data-filter');
      document.querySelectorAll('.menu-group').forEach(function (group) {
        var show = cat === 'all' || group.getAttribute('data-cat') === cat;
        group.classList.toggle('hide', !show);
      });
    });
  }

  /* ---------- الحد الأدنى لتاريخ الحجز: اليوم ---------- */
  var dateInput = document.getElementById('date');
  if (dateInput) {
    var now = new Date();
    var iso = now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0');
    dateInput.min = iso;
  }

  /* ---------- نموذج الحجز ---------- */
  var form = document.getElementById('reservationForm');
  if (form) {
    var submitBtn = document.getElementById('submitBtn');
    var submitLabel = submitBtn.querySelector('.btn__label');
    var successBox = document.getElementById('formSuccess');
    var errorBox = document.getElementById('formError');
    var errorText = document.getElementById('formErrorText');

    var fName = document.getElementById('name');
    var fPhone = document.getElementById('phone');
    var fDate = document.getElementById('date');
    var fTime = document.getElementById('time');
    var fGuests = document.getElementById('guests');
    var fNotes = document.getElementById('notes');

    function setInvalid(input, invalid) {
      var field = input.closest('.field');
      if (field) field.classList.toggle('invalid', invalid);
    }

    form.addEventListener('input', function (e) {
      var field = e.target.closest('.field');
      if (field) field.classList.remove('invalid');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      successBox.hidden = true;
      errorBox.hidden = true;

      var name = fName.value.trim();
      var phone = fPhone.value.trim();
      var date = fDate.value;
      var time = fTime.value;
      var guests = parseInt(fGuests.value, 10);

      var valid = true;

      if (name.length < 2) { setInvalid(fName, true); valid = false; }
      if (!/^[+\d][\d\s\-()]{6,19}$/.test(phone)) { setInvalid(fPhone, true); valid = false; }
      if (!date || (dateInput.min && date < dateInput.min)) { setInvalid(fDate, true); valid = false; }
      if (!time) { setInvalid(fTime, true); valid = false; }
      if (!(guests >= 1 && guests <= 30)) { setInvalid(fGuests, true); valid = false; }
      if (!valid) return;

      var payload = {
        name: name,
        phone: phone,
        reservation_date: date,
        reservation_time: time,
        guests: guests,
        notes: fNotes.value.trim() || null
      };

      submitBtn.disabled = true;
      submitLabel.textContent = 'جارٍ إرسال الطلب…';

      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 15000);

      fetch(SUPABASE_URL + '/rest/v1/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      }).then(function (res) {
        clearTimeout(timer);
        if (res.ok) {
          successBox.hidden = false;
          form.reset();
          fGuests.value = '2';
          successBox.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
        } else {
          throw new Error('status ' + res.status);
        }
      }).catch(function () {
        errorBox.hidden = false;
        errorText.textContent = 'تعذّر إرسال الطلب. الرجاء التحقق من الاتصال والمحاولة لاحقاً، أو الاتصال بنا مباشرة على الرقم الموجود أعلى الصفحة.';
      }).then(function () {
        submitBtn.disabled = false;
        submitLabel.textContent = 'أرسل طلب الحجز';
      });
    });
  }
})();
