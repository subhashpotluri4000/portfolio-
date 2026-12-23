import { animate, scroll, inView, stagger } from 'motion';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const small = window.matchMedia('(max-width: 640px)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------- Opening letterbox ---------- */
const bars = $('.bars');
if (bars) setTimeout(() => bars.remove(), reduce ? 0 : 1400);

/* ---------- Title: letters flip up in 3D ---------- */
$$('.title .line').forEach((line) => {
  const text = line.textContent;
  line.textContent = '';
  for (const c of text) {
    const s = document.createElement('span');
    s.className = 'ch';
    s.textContent = c;
    line.appendChild(s);
  }
});
if (!reduce) {
  const chars = $$('.title .ch');
  chars.forEach((c) => { c.style.opacity = '0'; c.style.transform = 'translateY(40%) rotateX(-95deg)'; });
  animate(chars, { opacity: [0, 1], transform: ['translateY(40%) rotateX(-95deg)', 'translateY(0) rotateX(0deg)'] },
    { delay: stagger(0.045, { startDelay: 1.05 }), duration: 0.9, ease: [0.2, 0.8, 0.2, 1] });
}

/* ---------- Scroll reveals ---------- */
const reveals = $$('.reveal');
if (reduce) reveals.forEach((el) => el.classList.add('in'));
else reveals.forEach((el) => inView(el, () => { el.classList.add('in'); }, { margin: '0px 0px -8% 0px' }));

/* Scene titles wipe in like a film cut */
if (!reduce) {
  $$('.scene-head h2').forEach((h) => {
    h.style.clipPath = 'inset(0 100% 0 0)';
    inView(h.parentElement, () => { animate(h, { clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] }, { duration: 0.9, ease: [0.7, 0, 0.2, 1] }); }, { amount: 0.3 });
  });
  /* Kit chips drop in one by one */
  $$('.chips').forEach((ul) => {
    const lis = $$('li', ul);
    lis.forEach((l) => (l.style.opacity = '0'));
    inView(ul, () => { animate(lis, { opacity: [0, 1], y: [16, 0] }, { delay: stagger(0.05), duration: 0.5 }); }, { amount: 0.3 });
  });
}

/* ---------- Stats count up ---------- */
$$('[data-count]').forEach((el) => {
  const end = Number(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  if (reduce) return;
  el.textContent = '0' + suffix;
  inView(el, () => {
    animate(0, end, { duration: 1.4, ease: [0.2, 0.8, 0.2, 1], onUpdate: (v) => { el.textContent = Math.round(v) + suffix; } });
  }, { amount: 0.6 });
});

/* ---------- Timecode + progress line follow the scroll ---------- */
const tc = $('#tc');
const pad = (n) => String(n).padStart(2, '0');
const line = $('.progress-line');
scroll((p) => {
  const frames = Math.round(p * 60 * 24);
  tc.textContent = `00:00:${pad(Math.floor(frames / 24))}:${pad(frames % 24)}`;
  if (line) line.style.transform = `scaleX(${p})`;
});

/* ---------- Timeline playhead scrubs with scroll ---------- */
const timeline = $('.timeline');
const playhead = $('.playhead');
if (timeline && playhead && !reduce) {
  scroll((p) => {
    playhead.style.left = `calc(72px + (100% - 92px) * ${p.toFixed(4)})`;
  }, { target: timeline, offset: ['start end', 'end start'] });
}

/* ---------- Hero monitor leans back, then settles as you scroll ---------- */
const heroMon = $('.hero-monitor');
if (heroMon && !reduce && !small) {
  scroll((p) => {
    heroMon.style.setProperty('--sy', (p * 14).toFixed(2));
  }, { target: $('.hero'), offset: ['start start', 'end start'] });
}

/* ---------- 3D tilt (mouse only) ---------- */
if (finePointer && !reduce) {
  $$('[data-tilt]').forEach((el) => {
    const max = el.classList.contains('hero-monitor') ? 9 : 6;
    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, hovering = false;
    const glare = $('.glare', el);
    const loop = () => {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      const extra = Number(getComputedStyle(el).getPropertyValue('--sy') || 0);
      el.style.transform = `perspective(1100px) rotateX(${(cy + extra).toFixed(2)}deg) rotateY(${cx.toFixed(2)}deg) translateZ(0)`;
      if (Math.abs(tx - cx) > 0.02 || Math.abs(ty - cy) > 0.02 || hovering) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      tx = (px - 0.5) * 2 * max; ty = -(py - 0.5) * 2 * max;
      el.style.setProperty('--mx', `${px * 100}%`); el.style.setProperty('--my', `${py * 100}%`);
      if (glare) { el.style.setProperty('--gx', `${px * 100}%`); el.style.setProperty('--gy', `${py * 100}%`); }
      hovering = true; kick();
    });
    el.addEventListener('pointerleave', () => { tx = 0; ty = 0; hovering = false; kick(); });
  });
  /* hero monitor also follows the scroll lean when idle */
  if (heroMon) {
    scroll(() => {
      const extra = Number(getComputedStyle(heroMon).getPropertyValue('--sy') || 0);
      if (!heroMon.matches(':hover')) heroMon.style.transform = `perspective(1100px) rotateX(${extra.toFixed(2)}deg)`;
    }, { target: $('.hero'), offset: ['start start', 'end start'] });
  }
} else if (heroMon && !reduce && !small) {
  scroll(() => {
    const extra = Number(getComputedStyle(heroMon).getPropertyValue('--sy') || 0);
    heroMon.style.transform = `perspective(1100px) rotateX(${extra.toFixed(2)}deg)`;
  }, { target: $('.hero'), offset: ['start start', 'end start'] });
}

/* ---------- Magnetic buttons (spring back home on leave) ---------- */
if (finePointer && !reduce) {
  $$('.magnetic').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.28;
      b.style.transition = 'transform .15s ease-out, background .2s, border-color .2s, color .2s';
      b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
    const home = () => {
      b.style.transition = 'transform .6s cubic-bezier(.3,1.6,.5,1), background .2s, border-color .2s, color .2s';
      b.style.transform = '';
    };
    b.addEventListener('pointerleave', home);
    b.addEventListener('blur', home);
  });
}

/* ---------- Clapperboard pointer + action label ---------- */
if (finePointer) {
  document.documentElement.classList.add('clap');
  const cur = $('.cursor');
  const label = $('.cursor-label');
  document.documentElement.classList.add('has-cursor');
  let x = -200, y = -200;
  let raf = 0;
  const paint = () => { raf = 0; cur.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
  window.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    if (t) { label.textContent = t.dataset.cursor; cur.classList.add('active'); }
    else cur.classList.remove('active');
  });
  document.addEventListener('pointerleave', () => cur.classList.remove('active'));
}

/* ---------- Rewind: back to the titles and replay them ---------- */
const rewind = $('.rewind');
if (rewind) {
  rewind.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#top');
    if (reduce) return;
    const chars = $$('.title .ch');
    const replay = () => {
      animate(chars, { opacity: [0, 1], transform: ['translateY(40%) rotateX(-95deg)', 'translateY(0) rotateX(0deg)'] },
        { delay: stagger(0.045), duration: 0.9, ease: [0.2, 0.8, 0.2, 1] });
    };
    const wait = () => { if (window.scrollY < 40) replay(); else requestAnimationFrame(wait); };
    setTimeout(wait, 200);
  });
}

/* ---------- Credits roll upward as you reach the end ---------- */
const roll = $('.roll');
if (roll && !reduce) {
  scroll(animate(roll, { y: [90, -40] }, { ease: 'linear' }), { target: $('.credits'), offset: ['start end', 'end end'] });
}

/* ---------- MOVA 3D reel ---------- */
const stage = $('.reel-stage');
if (stage) {
  const slides = $$('.slide', stage);
  const tabs = $$('.bin [role="tab"]');
  const lbl = $('.reel-label'), txt = $('.reel-text');
  let active = 0;
  const layout = () => {
    slides.forEach((s, i) => {
      const o = i - active, a = Math.abs(o);
      const sx = small ? 62 : 58, rot = small ? 28 : 38, depth = small ? 160 : 230;
      s.style.transform = `translateX(${o * sx}%) translateZ(${-a * depth}px) rotateY(${o === 0 ? 0 : (o < 0 ? rot : -rot)}deg) scale(${o === 0 ? 1 : 0.92})`;
      s.style.opacity = a > 2 ? '0' : String(1 - a * 0.28);
      s.style.filter = o === 0 ? 'none' : `brightness(${0.55 - a * 0.1})`;
      s.style.zIndex = String(10 - a);
      s.classList.toggle('active', o === 0);
      s.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
      s.style.pointerEvents = a > 2 ? 'none' : 'auto';
    });
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === active ? 'true' : 'false'); t.tabIndex = i === active ? 0 : -1; });
    const cur = slides[active];
    lbl.textContent = 'SOURCE · ' + cur.dataset.label;
    txt.textContent = cur.dataset.cap;
  };
  const go = (i) => { active = Math.max(0, Math.min(slides.length - 1, i)); layout(); };
  slides.forEach((s, i) => s.addEventListener('click', () => { if (!moved && i !== active) go(i); }));
  $$('.reel-nav').forEach((b) => b.addEventListener('click', () => go(active + Number(b.dataset.dir))));
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => go(i));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); tabs[active].focus(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); tabs[active].focus(); }
    });
  });
  /* drag or swipe */
  let startX = 0, dx = 0, dragging = false, moved = false;
  stage.addEventListener('pointerdown', (e) => { dragging = true; moved = false; startX = e.clientX; dx = 0; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dx = e.clientX - startX;
    if (Math.abs(dx) > 8) moved = true;
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    if (dx < -50) go(active + 1); else if (dx > 50) go(active - 1);
    setTimeout(() => { moved = false; }, 0);
  });
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(active + 1);
    if (e.key === 'ArrowLeft') go(active - 1);
  });
  window.addEventListener('resize', layout);
  layout();
}

/* ---------- Projector beam (WebGL) behind the hero ---------- */
const canvas = $('.beam');
if (canvas && !reduce) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (gl) startBeam(gl, canvas);
}

function startBeam(gl, cv) {
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float dust(vec2 p,float s,vec2 v){vec2 q=p*s+v*t;vec2 id=floor(q);float k=h(id);
 vec2 c=vec2(h(id+3.1),h(id+7.7))*.6+.2;float d=length(fract(q)-c);
 return step(.93,k)*smoothstep(.09,0.,d)*(.6+.4*sin(t*2.+k*40.));}
void main(){
 vec2 uv=gl_FragCoord.xy/r;float a=r.x/r.y;vec2 p=vec2(uv.x*a,uv.y);
 vec2 o=vec2((.9+m.x*.03)*a,1.12);
 vec2 tg=vec2((.40+m.x*.08)*a,.10+m.y*.06);
 vec2 d=normalize(tg-o);vec2 v=p-o;float dist=length(v);
 float c=dot(v/dist,d);
 float cone=smoothstep(.935,.995,c);float core=smoothstep(.988,1.,c);
 float haze=n(p*2.5+vec2(t*.04,-t*.02))*.55+n(p*6.-vec2(t*.03,t*.05))*.45;
 float flick=.93+.07*sin(t*21.)*sin(t*6.7);
 float fall=exp(-dist*.5);
 float ds=dust(p,38.,vec2(.6,-.9))+dust(p,22.,vec2(-.4,-.5))*.8;
 float I=(cone*(.25+.75*haze)*.5+core*.22)*fall*flick+ds*cone*1.4;
 I+=smoothstep(.25,0.,length(p-o))*.35;
 vec3 col=mix(vec3(1.,.42,.17),vec3(1.,.88,.74),clamp(core*1.2+ds,0.,1.));
 gl_FragColor=vec4(col*I,I);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm');
  const scale = small ? 0.35 : 0.5;
  const size = () => {
    const w = Math.max(1, Math.round(cv.clientWidth * scale)), h = Math.max(1, Math.round(cv.clientHeight * scale));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
  };
  let mx = 0, my = 0, tmx = 0, tmy = 0, visible = true, raf = 0;
  if (finePointer) window.addEventListener('pointermove', (e) => {
    tmx = e.clientX / window.innerWidth - 0.5; tmy = 0.5 - e.clientY / window.innerHeight;
  }, { passive: true });
  const t0 = performance.now();
  const frame = (now) => {
    raf = 0;
    if (!visible || document.hidden) return;
    size();
    mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
    gl.uniform2f(uR, cv.width, cv.height);
    gl.uniform1f(uT, (now - t0) / 1000);
    gl.uniform2f(uM, mx, my);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) start(); }).observe(cv);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  setTimeout(() => cv.classList.add('on'), 900);
  start();
}

/* ---------- Pop-up reels (extra screens live here, not on the page) ---------- */
$$('[data-open]').forEach((btn) => {
  const dlg = document.getElementById(btn.dataset.open);
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const video = $('video', dlg);
  const close = () => dlg.close();
  btn.addEventListener('click', () => {
    if (video) {
      const src = $('source[data-src]', video);
      if (src && !src.src) { src.src = src.dataset.src; video.load(); }
    }
    dlg.showModal();
    document.documentElement.classList.add('pop-open');
    dlg.scrollTop = 0;
    (window.__playTitleCard ? window.__playTitleCard(dlg, btn.dataset) : Promise.resolve()).then(() => {
      if (video && !reduce && dlg.open) video.play().catch(() => {});
    });
  });
  $('[data-close]', dlg)?.addEventListener('click', close);
  const full = $('[data-full]', dlg);
  const setFull = (on) => {
    dlg.classList.toggle('is-full', on);
    if (full) {
      full.setAttribute('aria-pressed', String(on));
      full.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
      full.title = on ? 'Exit full screen' : 'Full screen';
      const t = $('.pop-full-txt', full); if (t) t.textContent = on ? 'Exit full screen' : 'Full screen';
    }
  };
  full?.addEventListener('click', () => setFull(!dlg.classList.contains('is-full')));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('close', () => {
    document.documentElement.classList.remove('pop-open');
    setFull(false);
    if (video) video.pause();
    btn.focus();
  });
});

/* ---------- Title cards (one template for every project) ---------- */
const TC_MS = 1900;
function playTitleCard(host, d) {
  return new Promise((done) => {
    if (reduce || !d.tcTitle) { done(); return; }
    const card = document.createElement('div');
    card.className = 'tcard';
    card.style.setProperty('--tc', d.tcColor || 'var(--accent)');
    card.setAttribute('role', 'presentation');
    const el = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; n.textContent = text; return n; };
    card.append(
      el('p', 'tc-tag', d.tcTag || ''),
      el('p', 'tc-title', d.tcTitle),
      el('p', 'tc-line', d.tcLine || ''),
      el('p', 'tc-credit', 'A P.V.S Subhash production · 2026'),
      el('span', 'tc-skip', 'Click to skip')
    );
    let t = 0;
    const finish = () => { clearTimeout(t); card.remove(); host.removeEventListener('keydown', onKey, true); done(); };
    const onKey = (e) => { if (e.key !== 'Escape') { e.preventDefault(); finish(); } };
    card.addEventListener('click', (e) => { e.stopPropagation(); finish(); });
    host.addEventListener('keydown', onKey, true);
    host.prepend(card);
    t = setTimeout(finish, TC_MS);
  });
}
window.__playTitleCard = playTitleCard;

/* Clips that link to a scene (MOVA): title card first, then go to the scene */
const tcStage = $('#tc-stage');
$$('a[data-tc-title]').forEach((a) => {
  a.addEventListener('click', (e) => {
    if (reduce || !tcStage || typeof tcStage.showModal !== 'function') return;
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    tcStage.showModal();
    let gone = false;
    const go = () => {
      if (gone) return; gone = true;
      if (tcStage.open) tcStage.close();
      if (target) { document.documentElement.style.scrollBehavior = 'auto'; target.scrollIntoView(); document.documentElement.style.scrollBehavior = ''; history.replaceState(null, '', a.getAttribute('href')); }
    };
    tcStage.addEventListener('cancel', go, { once: true });
    playTitleCard(tcStage, a.dataset).then(go);
  });
});

/* ---------- Screenshot viewer: full screen only when a thumbnail is clicked ---------- */
const sv = $('#shot-view');
if (sv && typeof sv.showModal === 'function') {
  const svImg = $('img', sv), svCap = $('figcaption', sv);
  let list = [], idx = 0, opener = null;
  const show = (i) => {
    idx = (i + list.length) % list.length;
    const b = list[idx], im = $('img', b);
    svImg.src = im.currentSrc || im.src; svImg.alt = im.alt;
    svCap.textContent = `${idx + 1} / ${list.length} · ${b.parentElement.querySelector('span')?.textContent || ''}`;
    const many = list.length > 1;
    $('[data-sv-prev]', sv).hidden = !many; $('[data-sv-next]', sv).hidden = !many;
  };
  $$('[data-shot]').forEach((b) => b.addEventListener('click', () => {
    list = $$('[data-shot]', b.closest('ul') || document); opener = b;
    sv.classList.toggle('accent-xray', !!b.closest('.accent-xray'));
    show(list.indexOf(b)); sv.showModal();
  }));
  $('[data-sv-close]', sv).addEventListener('click', () => sv.close());
  $('[data-sv-prev]', sv).addEventListener('click', () => show(idx - 1));
  $('[data-sv-next]', sv).addEventListener('click', () => show(idx + 1));
  sv.addEventListener('click', (e) => { if (e.target === sv) sv.close(); });
  sv.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
  sv.addEventListener('close', () => { opener?.focus(); });
}

/* ---------- Menu shows which scene you are in ---------- */
const navLinks = $$('.topbar nav a');
if (navLinks.length && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const a = navLinks.find((l) => l.getAttribute('href') === `#${e.target.id}`);
      if (!a) return;
      if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }, { rootMargin: '-45% 0px -54% 0px' });
  navLinks.forEach((l) => { const t = $(l.getAttribute('href')); if (t) seen.observe(t); });
}
