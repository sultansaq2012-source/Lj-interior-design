/* LJ Design — interactions: reveal on scroll, work filters, mobile nav, contact form */

// ---------- Always open at the top ----------
// Stop the browser from restoring the previous scroll position, drop any
// section anchor from the URL, and force the top on every way a page can
// (re)appear — initial load, full load, and back/forward cache restores.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
const forceTop = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
forceTop();
window.addEventListener('load', forceTop);
window.addEventListener('pageshow', () => {
  forceTop();
  setTimeout(forceTop, 0); // Safari restores scroll async — beat it to it
});

// In-page menu links scroll without putting a #section in the URL,
// so reloading or sharing the address always opens at the top.
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const href = link.getAttribute('href');
  const target = document.querySelector(href);
  if (!target) return;
  e.preventDefault();
  // Home (and the logo) go cleanly to the very top of the page.
  if (href === '#home') {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  } else {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

// ---------- Reveal on scroll ----------
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// ---------- Mobile nav ----------
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
});

navLinks.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }
});

// ---------- Work filter tabs ----------
const tabs = document.querySelectorAll('.tab-btn');
const cards = document.querySelectorAll('.project-card');
const workEmpty = document.getElementById('workEmpty');

tabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabs.forEach((b) => {
      b.dataset.active = 'false';
      b.setAttribute('aria-selected', 'false');
    });
    btn.dataset.active = 'true';
    btn.setAttribute('aria-selected', 'true');

    const filter = btn.dataset.tab;
    let visible = 0;
    cards.forEach((card) => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('filtered-out', !show);
      if (show) {
        visible += 1;
        card.classList.add('in'); // re-shown cards must not stay in the pre-reveal state
      }
    });
    workEmpty.hidden = visible > 0;
  });
});

// ---------- Deep link from the Projects page: ?project=villaX ----------
// Opens the Work gallery filtered to that project, then scrolls to it.
// (A query string survives the "always open at the top" logic above, which
//  only strips #hash anchors — so this intentional jump still works.)
(() => {
  const project = new URLSearchParams(location.search).get('project');
  if (!project) return;
  // Defer to the end of the current script so the Work and Gallery filter
  // click handlers (defined further down this file) are already attached.
  setTimeout(() => {
    const workBtn = document.querySelector(`.tab-btn[data-tab="${project}"]`);
    const work = document.getElementById('work');
    let target = null;
    if (workBtn && work) {
      // Project is shown in the Work gallery — filter it there.
      workBtn.click();
      target = work;
    } else {
      // Otherwise open it in the full gallery filtered to that project.
      const galBtn = document.querySelector(`.fg-tab[data-filter="${project}"]`);
      const gallery = document.getElementById('gallery-full');
      if (galBtn && gallery) { galBtn.click(); target = gallery; }
    }
    if (!target) return;
    const go = () => target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.addEventListener('load', () => setTimeout(go, 180));
    setTimeout(go, 200);
  }, 0);
})();

// ---------- Linear project cards (projects.html) ----------
document.querySelectorAll('.linear-card-toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.linear-card');
    const open = card.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
});

// ---------- Contact form ----------
const form = document.getElementById('contactForm');
const submitBtn = form ? document.getElementById('submitBtn') : null;
const btnText = submitBtn && submitBtn.querySelector('.btn-text');
const btnLoading = submitBtn && submitBtn.querySelector('.btn-loading');
const formSuccess = document.getElementById('formSuccess');
const formFail = document.getElementById('formFail');

function setFieldError(id, message) {
  const input = document.getElementById(id);
  const error = document.getElementById(id + 'Error');
  input.closest('.form-field').classList.toggle('has-error', Boolean(message));
  error.textContent = message || '';
}

function validate() {
  let ok = true;
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const message = form.message.value.trim();

  if (!name) {
    setFieldError('name', 'Please tell us your name.');
    ok = false;
  } else setFieldError('name', '');

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError('email', 'Please enter a valid email address.');
    ok = false;
  } else setFieldError('email', '');

  if (!message) {
    setFieldError('message', 'Tell us a little about the space.');
    ok = false;
  } else setFieldError('message', '');

  return ok;
}

if (form) form.addEventListener('submit', (e) => {
  e.preventDefault();
  formSuccess.hidden = true;
  formFail.hidden = true;
  if (!validate()) return;

  // No backend yet — hand the enquiry to WhatsApp with the form contents prefilled.
  submitBtn.disabled = true;
  btnText.hidden = true;
  btnLoading.hidden = false;

  try {
    const lines = [
      'Hello LJ Design, I would like to start a project.',
      'Name: ' + form.name.value.trim(),
      'Email: ' + form.email.value.trim(),
      form.phone.value.trim() && 'Phone: ' + form.phone.value.trim(),
      form.service.value && 'Project type: ' + form.service.value,
      'Message: ' + form.message.value.trim(),
    ].filter(Boolean);

    window.open(
      'https://wa.me/966505538629?text=' + encodeURIComponent(lines.join('\n')),
      '_blank',
      'noopener'
    );
    formSuccess.hidden = false;
    form.reset();
  } catch (err) {
    formFail.hidden = false;
  } finally {
    submitBtn.disabled = false;
    btnText.hidden = false;
    btnLoading.hidden = true;
  }
});

// ---------- Full gallery project filter ----------
(() => {
  const tabs = document.querySelectorAll('.fg-tab');
  const items = document.querySelectorAll('.fg-item');
  if (!tabs.length || !items.length) return;
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter');
      tabs.forEach((t) => t.setAttribute('data-active', String(t === tab)));
      items.forEach((it) => {
        const show = filter === 'all' || it.getAttribute('data-project') === filter;
        it.classList.toggle('fg-hidden', !show);
      });
    });
  });
})();

// ---------- Full gallery lightbox ----------
(() => {
  const lb = document.getElementById('fgLightbox');
  const lbImg = document.getElementById('fgLbImg');
  const closeBtn = document.getElementById('fgClose');
  if (!lb || !lbImg) return;

  const open = (src, alt) => {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
  };
  const close = () => {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    lbImg.src = '';
  };

  document.querySelectorAll('.fg-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const img = btn.querySelector('img');
      open(btn.getAttribute('data-full') || (img && img.src), img && img.alt);
    });
  });
  if (closeBtn) closeBtn.addEventListener('click', close);
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lb.classList.contains('open')) close();
  });
})();
