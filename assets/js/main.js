/* Syed Hassan — interaction layer (ES module, no dependencies). */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Toast & copy ---------- */
const toastEl = $('.toast'); let tt;
const toast = (m) => { if (!toastEl) return; toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 2200); };
const copy = async (t) => { try { await navigator.clipboard.writeText(t); toast('Copied to clipboard'); } catch { toast(t); } };
$$('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(b.dataset.copy)));

/* ---------- Theme ---------- */
let hero3d = null;
const setTheme = (t) => {
  root.dataset.theme = t;
  try { localStorage.setItem('sh-theme', t); } catch {}
  hero3d?.setTheme(t);
};
const toggleTheme = () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
$$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', toggleTheme));

/* ---------- Scroll-driven: progress, nav, dock, parallax, stack ---------- */
const nav = $('.nav'), dock = $('.dock'), heroEl = $('.hero') || $('.page-hero');
const pEls = reduce ? [] : $$('[data-speed]');
const projCards = $$('.proj');
let ticking = false;
function onScroll() {
  const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
  root.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
  nav?.classList.toggle('scrolled', y > 40);
  dock?.classList.toggle('show', y > (heroEl ? heroEl.offsetHeight * 0.6 : 300));
  for (const el of pEls) el.style.setProperty('--ty', (y * parseFloat(el.dataset.speed) * -0.12).toFixed(1) + 'px');
  if (!reduce && innerWidth > 960) {
    projCards.forEach((p, i) => {
      const next = projCards[i + 1];
      const card = p.firstElementChild;
      if (!next) { card.style.setProperty('--sc', 1); return; }
      const d = next.getBoundingClientRect().top - p.getBoundingClientRect().top;
      const k = Math.min(1, Math.max(0, 1 - d / vh));
      card.style.setProperty('--sc', (1 - k * 0.05).toFixed(4));
    });
  }
  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* ---------- Active nav link ---------- */
const navLinks = $$('.nav-links a[href^="/#"]');
if (navLinks.length && 'IntersectionObserver' in window) {
  const map = new Map(navLinks.map((a) => [a.getAttribute('href').slice(2), a]));
  const nio = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { navLinks.forEach((l) => l.classList.remove('active')); map.get(e.target.id)?.classList.add('active'); }
  }), { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) nio.observe(s); });
}

/* ---------- Mobile menu ---------- */
const tog = $('.nav-toggle'), mm = $('#mobile-menu');
if (tog && mm) {
  const set = (o) => { tog.setAttribute('aria-expanded', String(o)); $('.sr-only', tog).textContent = o ? 'Close menu' : 'Open menu'; mm.hidden = !o; };
  tog.addEventListener('click', () => set(tog.getAttribute('aria-expanded') !== 'true'));
  mm.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mm.hidden) { set(false); tog.focus(); } });
}

/* ---------- Reveal, counters, timeline ---------- */
const countUp = (el) => {
  const end = parseFloat(el.dataset.count), suf = el.dataset.suffix || '';
  if (reduce) { el.textContent = end + suf; return; }
  const t0 = performance.now(), dur = 1400;
  const step = (now) => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(end * e) + suf; if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
const revealTargets = $$('[data-reveal], .timeline');
if (reduce || !('IntersectionObserver' in window)) revealTargets.forEach((el) => el.classList.add('in'));
else {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
    if (e.target.matches('[data-count]')) countUp(e.target);
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  revealTargets.forEach((el) => io.observe(el));
}

/* ---------- Cursor glow, magnetic, tilt, spotlight (off: calm, credible motion) ---------- */
if (false) {
  const g = document.createElement('div'); g.className = 'cursor-glow'; g.setAttribute('aria-hidden', 'true'); document.body.appendChild(g);
  let tx = -999, ty = -999, cx = -999, cy = -999;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
  (function loop() { cx += (tx - cx) * 0.1; cy += (ty - cy) * 0.1; g.style.setProperty('--cx', cx.toFixed(1) + 'px'); g.style.setProperty('--cy', cy.toFixed(1) + 'px'); requestAnimationFrame(loop); })();

  $$('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1) + 'px'); el.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + 'px'); });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); });
  });
  const tilt = (host, target, amt = 8) => {
    host.addEventListener('pointermove', (e) => {
      const r = host.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      target.style.setProperty('--ry', ((x - 0.5) * amt).toFixed(2) + 'deg');
      target.style.setProperty('--rx', ((0.5 - y) * amt).toFixed(2) + 'deg');
      target.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); target.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    host.addEventListener('pointerleave', () => { target.style.setProperty('--rx', '0deg'); target.style.setProperty('--ry', '0deg'); });
  };
  $$('.tilt').forEach((el) => tilt(el, el, 7));
  $$('.proj-visual').forEach((el) => { const b = $('.browser', el); if (b) tilt(el, b, 10); });
  $$('.svc').forEach((el) => el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--sx', (e.clientX - r.left) + 'px'); el.style.setProperty('--sy', (e.clientY - r.top) + 'px'); }));
}

/* ---------- Clock ---------- */
const tz = root.dataset.tz || 'Asia/Karachi', clocks = $$('[data-clock]');
const tick = () => { let t; try { t = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz }).format(new Date()); } catch { t = ''; } clocks.forEach((c) => (c.textContent = t)); };
if (clocks.length) { tick(); setInterval(tick, 30000); }

/* ---------- Command menu ---------- */
const cmdk = $('#cmdk');
if (cmdk) {
  const input = $('#cmdk-input', cmdk), items = $$('[role="option"]', cmdk);
  let active = 0, last = null;
  items.forEach((i, n) => (i.id = 'cmd-' + n));
  const vis = () => items.filter((i) => !i.hidden);
  const paint = () => { const v = vis(); items.forEach((i) => i.setAttribute('aria-selected', 'false')); if (v[active]) { v[active].setAttribute('aria-selected', 'true'); v[active].scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', v[active].id); } };
  const filter = () => { const q = input.value.trim().toLowerCase(); items.forEach((i) => (i.hidden = q && !i.textContent.toLowerCase().includes(q))); active = 0; paint(); };
  const open = () => { last = document.activeElement; cmdk.hidden = false; input.value = ''; filter(); input.focus(); document.body.style.overflow = 'hidden'; };
  const close = () => { cmdk.hidden = true; document.body.style.overflow = ''; last?.focus(); };
  const run = (it) => {
    if (!it) return; close();
    if (it.dataset.action === 'copy-email') return copy($('[data-copy]')?.dataset.copy || '');
    if (it.dataset.action === 'theme') return toggleTheme();
    if (it.dataset.external !== undefined) return void window.open(it.dataset.href, '_blank', 'noopener');
    location.href = it.dataset.href;
  };
  $$('[data-cmdk-open]').forEach((b) => b.addEventListener('click', open));
  $$('[data-cmdk-close]', cmdk).forEach((b) => b.addEventListener('click', close));
  input.addEventListener('input', filter);
  items.forEach((i) => { i.addEventListener('click', () => run(i)); i.addEventListener('pointermove', () => { active = vis().indexOf(i); paint(); }); });
  addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmdk.hidden ? open() : close(); return; }
    if (cmdk.hidden) return;
    const v = vis();
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % v.length; paint(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + v.length) % v.length; paint(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(v[active]); }
    else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
  });
}

/* ---------- Capability map ---------- */
const map = $('.map');
if (map) {
  const nodes = $$('.om-node button', map), panel = $('.map-panel', map);
  let data = []; try { data = JSON.parse($('#skills-data').textContent); } catch {}
  const select = (id) => {
    const d = data.find((x) => x.id === id); if (!d) return;
    nodes.forEach((n) => n.setAttribute('aria-pressed', String(n.dataset.id === id)));
    panel.style.setProperty('--nc', d.color);
    $('[data-mp-name]', panel).textContent = d.name;
    $('[data-mp-desc]', panel).textContent = d.description;
    $('[data-mp-use]', panel).textContent = d.use;
    $('[data-mp-count]', panel).textContent = String(d.tools.length).padStart(2, '0') + ' tools';
    $('.mp-tools', panel).innerHTML = d.tools.map((t, i) => `<li style="--i:${i}">${esc(t)}</li>`).join('');
  };
  nodes.forEach((n) => { n.addEventListener('click', () => select(n.dataset.id)); if (fine) n.addEventListener('pointerenter', () => select(n.dataset.id)); });
}

/* ---------- Automation lab ---------- */
const lab = $('.lab-win'), labData = $('#lab-data');
if (lab && labData) {
  let sc = []; try { sc = JSON.parse(labData.textContent); } catch {}
  const flow = $('.flow', lab), term = $('.term', lab), desc = $('[data-lab-desc]', lab), runBtn = $('[data-lab-run]', lab), btns = $$('.scn', lab);
  let cur = sc[0], timer = null, running = false;
  const render = () => { flow.innerHTML = cur.nodes.map((n) => `<div class="node"><span class="nt">${esc(n.type)}<i class="st"></i></span><span class="nn">${esc(n.name)}</span></div>`).join(''); term.innerHTML = '<span class="ln"><i>$</i>ready — press Run workflow</span>'; desc.textContent = cur.description; };
  const stamp = (ms) => (ms / 1000).toFixed(2).padStart(5, '0') + 's';
  const run = () => {
    if (running) return; running = true; runBtn.disabled = true; runBtn.textContent = 'Running…';
    const ns = $$('.node', flow); ns.forEach((n) => n.classList.remove('running', 'done'));
    term.innerHTML = `<span class="ln"><i>$</i>execute ${esc(cur.id)} --live</span>`;
    let i = 0, t = 0;
    const step = () => {
      if (i > 0) ns[i - 1].classList.replace('running', 'done');
      if (i === ns.length) { term.insertAdjacentHTML('beforeend', `<span class="ln ok"><i>${stamp(t)}</i>✓ workflow completed</span><span class="ln out"><i>→</i>${esc(cur.output)}</span>`); term.scrollTop = term.scrollHeight; running = false; runBtn.disabled = false; runBtn.textContent = 'Run again'; return; }
      ns[i].classList.add('running'); t += 380 + Math.round(Math.random() * 420);
      term.insertAdjacentHTML('beforeend', `<span class="ln"><i>${stamp(t)}</i>${esc(cur.nodes[i].log)}</span>`); term.scrollTop = term.scrollHeight;
      i++; timer = setTimeout(step, reduce ? 150 : 750);
    };
    step();
  };
  btns.forEach((b) => b.addEventListener('click', () => { clearTimeout(timer); running = false; runBtn.disabled = false; runBtn.textContent = 'Run workflow'; btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); cur = sc.find((s) => s.id === b.dataset.id) || sc[0]; render(); }));
  runBtn.addEventListener('click', run);
  if (cur) render();
}

/* ---------- Testimonials ---------- */
$$('.quotes').forEach((q) => {
  const slides = $$('.q-slide', q), dots = $$('.q-dots button', q);
  if (slides.length < 2) return;
  let i = 0, auto;
  const go = (n) => { i = (n + slides.length) % slides.length; slides.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i))); };
  dots.forEach((d, k) => d.addEventListener('click', () => { go(k); stop(); }));
  $('[data-q="prev"]', q)?.addEventListener('click', () => { go(i - 1); stop(); });
  $('[data-q="next"]', q)?.addEventListener('click', () => { go(i + 1); stop(); });
  const stop = () => clearInterval(auto);
  if (!reduce) auto = setInterval(() => go(i + 1), 7000);
  q.addEventListener('focusin', stop);
});

/* ---------- Booking + video facades ---------- */
$$('[data-calendly]').forEach((b) => b.addEventListener('click', () => {
  const box = b.closest('.booker'), url = b.dataset.calendly, sep = url.includes('?') ? '&' : '?';
  const dark = root.dataset.theme !== 'light';
  box.innerHTML = `<iframe title="Schedule a call with Syed Hassan" src="${url}${sep}hide_gdpr_banner=1&background_color=${dark ? '0e0e14' : 'ffffff'}&text_color=${dark ? 'f4f4f6' : '0b0b10'}&primary_color=7d95ff" loading="lazy"></iframe>`;
}));
$$('[data-video]').forEach((el) => el.addEventListener('click', () => {
  const { video, src, title } = el.dataset;
  el.innerHTML = video === 'mp4' ? `<video src="${src}" controls autoplay playsinline></video>` : `<iframe src="${src}" title="${esc(title || 'Video')}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
}));

/* ---------- Case study TOC ---------- */
const toc = $('.toc');
if (toc && 'IntersectionObserver' in window) {
  const links = $$('a', toc), m = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const tio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { links.forEach((l) => l.classList.remove('active')); m.get(e.target.id)?.classList.add('active'); } }), { rootMargin: '-30% 0px -60% 0px' });
  m.forEach((_, id) => { const s = document.getElementById(id); if (s) tio.observe(s); });
}

/* ---------- Multi-step contact form ---------- */
const form = $('#contact-form');
if (form) {
  const steps = $$('.step', form), prev = $('[data-prev]', form), next = $('[data-next]', form), submit = $('[type="submit"]', form);
  const status = $('.form-status', form), now = $('[data-step-now]', form), done = $('.form-done', form);
  let cur = 1;
  form.elements.startedAt.value = String(Date.now());
  const show = (n) => {
    cur = n;
    steps.forEach((s) => { const on = +s.dataset.step === n; s.hidden = !on; s.classList.toggle('is-active', on); });
    prev.hidden = n === 1; next.hidden = n === 3; const sl = $('[data-wa-send]', form); if (sl) sl.hidden = n !== 3;
    now.textContent = n; form.style.setProperty('--p', n);
    $('.form-progress span', form).style.width = (n / 3 * 100) + '%';
    const first = $(`.step[data-step="${n}"] input, .step[data-step="${n}"] textarea`, form); first?.focus({ preventScroll: true });
  };
  const err = (id, field, msg) => { const e = document.getElementById(id); if (e) e.textContent = msg; if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false'); return !msg; };
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const checked = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value || '';
  const valid = (n) => {
    const f = form.elements;
    if (n === 1) return err('cf-service-err', null, checked('service') ? '' : 'Please choose what you need help with.');
    if (n === 3) {
      const r = [
        err('cf-name-err', f.name, f.name.value.trim().length >= 2 ? '' : 'Please enter your name.'),
        err('cf-email-err', f.email, emailRe.test(f.email.value.trim()) ? '' : 'Please enter a valid email address.'),
        err('cf-message-err', f.message, f.message.value.trim().length >= 20 ? '' : 'A sentence or two helps (20+ characters).'),
        err('cf-consent-err', f.consent, f.consent.checked ? '' : 'Please accept the privacy policy so I can reply.')
      ];
      if (r.includes(false)) { form.querySelector('[aria-invalid="true"]')?.focus(); return false; }
    }
    return true;
  };
  $$('input[name="service"]', form).forEach((r) => r.addEventListener('change', () => { err('cf-service-err', null, ''); setTimeout(() => show(2), reduce ? 0 : 280); }));
  next.addEventListener('click', () => { if (valid(cur)) show(cur + 1); });
  prev.addEventListener('click', () => show(cur - 1));
  ['name', 'email', 'message'].forEach((n) => form.elements[n].addEventListener('input', () => form.elements[n].getAttribute('aria-invalid') === 'true' && valid(3) && 0));

  const siteKey = form.dataset.recaptcha; let rc = null;
  const loadRc = () => { if (!siteKey) return Promise.resolve(null); if (rc) return rc; rc = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://www.google.com/recaptcha/api.js?render=' + encodeURIComponent(siteKey); s.async = true; s.onload = () => window.grecaptcha.ready(() => res(window.grecaptcha)); s.onerror = () => rej(new Error('reCAPTCHA failed to load')); document.head.appendChild(s); }); return rc; };
  form.addEventListener('focusin', () => loadRc().catch(() => {}), { once: true });

  const sendLink = $('[data-wa-send]', form);
  const briefUrl = () => {
    const f = form.elements, timeline = checked('timeline');
    const lines = ['Hi Syed, new project brief from the website', '', `Name: ${f.name.value.trim()}`, `Email: ${f.email.value.trim()}`];
    if (f.company.value.trim()) lines.push(`Company: ${f.company.value.trim()}`);
    if (checked('service')) lines.push(`Service: ${checked('service')}`);
    if (checked('budget')) lines.push(`Budget: ${checked('budget')}`);
    if (timeline) lines.push(`Timeline: ${timeline}`);
    lines.push('', f.message.value.trim());
    return `${(form.dataset.wa || '').replace(/\/$/, '')}?text=${encodeURIComponent(lines.join('\n'))}`;
  };
  const syncLink = () => { if (sendLink) sendLink.href = briefUrl(); };
  form.addEventListener('input', syncLink); form.addEventListener('change', syncLink);
  const finish = () => {
    const f = form.elements, timeline = checked('timeline'), url = briefUrl();
    const link = $('[data-wa-open]', form); if (link) link.href = url;
    try { if (navigator.sendBeacon && location.protocol === 'https:' && !/claude|github\.io/.test(location.hostname)) navigator.sendBeacon(form.action, new Blob([JSON.stringify({ name: f.name.value, email: f.email.value, service: checked('service'), budget: checked('budget'), company: f.company.value, message: (timeline ? `Timeline: ${timeline}\n\n` : '') + f.message.value, website: f.website.value, startedAt: f.startedAt.value, recaptchaToken: '' })], { type: 'application/json' })); } catch {}
    setTimeout(() => { steps.forEach((s) => (s.hidden = true)); $('.form-nav', form).hidden = true; $('.form-progress span', form).style.width = '100%'; done.hidden = false; }, 150);
  };
  // the WhatsApp link is a real link the visitor taps, so it always opens outside the page (WhatsApp refuses to load inside other sites)
  sendLink?.addEventListener('click', (e) => { syncLink(); if (!valid(3)) { e.preventDefault(); return; } finish(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); status.textContent = ''; if (cur !== 3) { next.click(); return; } if (valid(3)) { syncLink(); sendLink?.focus(); status.textContent = 'All set. Tap “Send brief on WhatsApp”.'; } });
}

/* ---------- Hero 3D ----------
   Loads only with a hardware GPU (software renderers such as SwiftShader/llvmpipe get the
   static logo), after the page is idle and the visitor has interacted or 2.5 s have passed. */
const canvas = $('#hero-canvas');
const gpuOK = (() => {
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(r);
  } catch { return false; }
})();
if (canvas && gpuOK && !navigator.connection?.saveData) {
  let started = false;
  const start = () => {
    if (started) return; started = true;
    ['pointermove', 'touchstart', 'scroll', 'keydown'].forEach((ev) => removeEventListener(ev, start));
    import('./hero3d.js').then((m) => {
      hero3d = m.mountHero3D(canvas, { theme: root.dataset.theme, reduceMotion: reduce });
      canvas.closest('.hero-stage')?.classList.add('has-3d');
    }).catch(() => {});
  };
  const arm = () => {
    ['pointermove', 'touchstart', 'scroll', 'keydown'].forEach((ev) => addEventListener(ev, start, { once: true, passive: true }));
    setTimeout(start, 2500);
  };
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  if (document.readyState === 'complete') idle(arm); else addEventListener('load', () => idle(arm), { once: true });
}

/* ---------- Featured slideshow ---------- */
(() => {
  const show = document.querySelector('.sshow'); if (!show) return;
  const slides = [...show.querySelectorAll('.show-slide')], dots = [...show.querySelectorAll('.show-dots button')];
  const pauseBtn = show.querySelector('[data-show="pause"]'), DUR = 7000;
  let i = 0, t0 = performance.now(), paused = reduce, hover = false, raf = 0;
  const go = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => { const on = k === i; s.classList.toggle('on', on); s.setAttribute('aria-hidden', String(!on)); s.querySelectorAll('a').forEach((a) => { if (on) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1'); }); });
    dots.forEach((d, k) => { d.setAttribute('aria-current', String(k === i)); d.classList.toggle('done', k < i); d.style.removeProperty('--p'); });
    show.style.setProperty('--pc', getComputedStyle(slides[i]).getPropertyValue('--pc'));
    t0 = performance.now();
  };
  const tick = (now) => {
    if (!paused && !hover && !document.hidden) { const p = Math.min(1, (now - t0) / DUR); dots[i]?.style.setProperty('--p', (p * 100).toFixed(1) + '%'); if (p >= 1) go(i + 1); } else t0 = now - (parseFloat(dots[i]?.style.getPropertyValue('--p')) || 0) / 100 * DUR;
    raf = requestAnimationFrame(tick);
  };
  show.querySelector('[data-show="prev"]').addEventListener('click', () => go(i - 1));
  show.querySelector('[data-show="next"]').addEventListener('click', () => go(i + 1));
  dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
  pauseBtn.addEventListener('click', () => { paused = !paused; pauseBtn.setAttribute('aria-pressed', String(paused)); pauseBtn.textContent = paused ? '▶' : '❚❚'; pauseBtn.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow'); });
  if (reduce) { pauseBtn.textContent = '▶'; pauseBtn.setAttribute('aria-pressed', 'true'); pauseBtn.setAttribute('aria-label', 'Play slideshow'); }
  show.addEventListener('mouseenter', () => { hover = true; }); show.addEventListener('mouseleave', () => { hover = false; });
  show.addEventListener('focusin', () => { hover = true; }); show.addEventListener('focusout', () => { hover = false; });
  show.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
  let sx = null; show.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  show.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); sx = null; });
  go(0); raf = requestAnimationFrame(tick);
})();

/* ---------- Project dashboard: filter + search ---------- */
(() => {
  const dash = document.querySelector('.dash'); if (!dash) return;
  const cards = [...dash.querySelectorAll('.pcard')], chips = [...dash.querySelectorAll('.chipf')], input = dash.querySelector('[data-psearch]');
  const empty = dash.querySelector('.pempty'), live = dash.querySelector('[data-pcount]');
  let cat = '*';
  const apply = () => {
    const q = (input.value || '').trim().toLowerCase(); let n = 0;
    cards.forEach((c) => { const ok = (cat === '*' || c.dataset.cats.split('|').includes(cat)) && (!q || c.dataset.text.includes(q)); c.classList.toggle('is-hidden', !ok); if (ok) { n++; c.classList.add('in'); } });
    empty.hidden = n > 0; live.textContent = `${n} project${n === 1 ? '' : 's'} shown`;
  };
  chips.forEach((b) => b.addEventListener('click', () => { cat = b.dataset.filter; chips.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); apply(); }));
  input.addEventListener('input', apply);
  dash.querySelector('[data-preset]')?.addEventListener('click', () => { input.value = ''; cat = '*'; chips.forEach((x, k) => x.setAttribute('aria-pressed', String(k === 0))); apply(); });
  if (reduce) document.documentElement.classList.add('reduce');
})();

/* ---------- Reviews: star rating + WhatsApp submit ---------- */
(() => {
  const rf = document.getElementById('review-form'); if (!rf) return;
  const hint = rf.querySelector('[data-rv-hint]'), errEl = rf.querySelector('[data-rv-err]');
  const words = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very good', 5: 'Excellent' };
  rf.querySelectorAll('input[name="rating"]').forEach((r) => r.addEventListener('change', () => { hint.textContent = `${r.value} / 5 · ${words[r.value]}`; }));
  const rvUrl = () => {
    const f = rf.elements, rating = rf.querySelector('input[name="rating"]:checked')?.value || '';
    const text = [`New review for StackHive (${rating}/5 ${'★'.repeat(+rating || 0)})`, '', `Name: ${f.name.value.trim()}`, f.role.value.trim() && `Role: ${f.role.value.trim()}`, f.project.value.trim() && `Project: ${f.project.value.trim()}`, '', f.review.value.trim()].filter((x) => x !== false).join('\n');
    return `${(rf.dataset.wa || '').replace(/\/$/, '')}?text=${encodeURIComponent(text)}`;
  };
  const send = rf.querySelector('[data-rv-send]');
  const check = () => { const f = rf.elements, rating = rf.querySelector('input[name="rating"]:checked')?.value; return !rating ? 'Please choose a star rating.' : f.name.value.trim().length < 2 ? 'Please enter your name.' : f.review.value.trim().length < 20 ? 'Please write at least a sentence (20+ characters).' : !f.consent.checked ? 'Please confirm you worked with me and agree to publishing.' : ''; };
  const sync = () => { send.href = rvUrl(); };
  rf.addEventListener('input', sync); rf.addEventListener('change', sync);
  send.addEventListener('click', (e) => {
    sync(); const msg = check(); errEl.textContent = msg; if (msg) { e.preventDefault(); return; }
    rf.querySelector('[data-rv-open]').href = send.href;
    setTimeout(() => { [...rf.children].forEach((c) => { if (!c.classList.contains('rv-done')) c.hidden = true; }); rf.querySelector('.rv-done').hidden = false; }, 150);
  });
  rf.addEventListener('submit', (e) => { e.preventDefault(); const msg = check(); errEl.textContent = msg; if (!msg) { sync(); send.focus(); } });
})();
