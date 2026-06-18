/* =====================================================================
   GLOBAL HELPERS
===================================================================== */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initFooterYear();
  initRevealOnScroll();
  initCounters();
  initSkillBars();
  initCompetencyRadar();
  initAboutTerminal();
  initHeroTyped();
  initRadarCanvas();
});

/* =====================================================================
   MOBILE NAV
===================================================================== */
function initNav() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* =====================================================================
   FOOTER YEAR
===================================================================== */
function initFooterYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
}

/* =====================================================================
   SCROLL REVEAL
===================================================================== */
function initRevealOnScroll() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach((el) => observer.observe(el));
}

/* =====================================================================
   ANIMATED COUNTERS (hero stats)
===================================================================== */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    if (prefersReducedMotion) { el.textContent = target + suffix; return; }

    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animate);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach((el) => observer.observe(el));
}

/* =====================================================================
   SKILL BARS
===================================================================== */
function initSkillBars() {
  const bars = document.querySelectorAll('.skill-bars__fill');
  if (!bars.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    bars.forEach((el) => { el.style.width = (el.getAttribute('data-pct') || 0) + '%'; });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.style.width = (el.getAttribute('data-pct') || 0) + '%';
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach((el) => observer.observe(el));
}

/* =====================================================================
   COMPETENCY RADAR CHART (SVG, generated)
===================================================================== */
function initCompetencyRadar() {
  const svg = document.getElementById('competencyRadar');
  if (!svg) return;

  const data = [
    { label: 'SOC / SIEM',     value: 88 },
    { label: 'VAPT',           value: 85 },
    { label: 'DIGITAL FORENS', value: 80 },
    { label: 'NETWORK SEC',    value: 82 },
    { label: 'FRAMEWORKS',     value: 65 },
    { label: 'SCRIPTING',      value: 60 },
  ];

  const NS = 'http://www.w3.org/2000/svg';
  const cx = 200, cy = 200, maxR = 140;
  const n = data.length;
  const angleFor = (i) => (-90 + (360 / n) * i) * (Math.PI / 180);
  const pointFor = (i, r) => [cx + r * Math.cos(angleFor(i)), cy + r * Math.sin(angleFor(i))];

  const make = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  };

  // grid rings
  [0.25, 0.5, 0.75, 1].forEach((f) => {
    const pts = data.map((_, i) => pointFor(i, maxR * f).join(',')).join(' ');
    svg.appendChild(make('polygon', {
      points: pts, fill: 'none', stroke: 'rgba(72,222,196,0.18)', 'stroke-width': '1'
    }));
  });

  // axis lines + labels
  data.forEach((d, i) => {
    const [x, y] = pointFor(i, maxR);
    svg.appendChild(make('line', {
      x1: cx, y1: cy, x2: x, y2: y, stroke: 'rgba(72,222,196,0.18)', 'stroke-width': '1'
    }));

    const [lx, ly] = pointFor(i, maxR + 26);
    const label = make('text', {
      x: lx, y: ly, fill: '#7d8d96', 'font-size': '10', 'font-family': "'JetBrains Mono', monospace",
      'text-anchor': 'middle', 'dominant-baseline': 'middle'
    });
    label.textContent = d.label;
    svg.appendChild(label);
  });

  // data polygon
  const dataPoints = data.map((d, i) => pointFor(i, (d.value / 100) * maxR));
  const polygon = make('polygon', {
    points: dataPoints.map((p) => p.join(',')).join(' '),
    fill: 'rgba(45,226,196,0.16)',
    stroke: '#2de2c0',
    'stroke-width': '2',
    'stroke-linejoin': 'round'
  });
  polygon.style.transformOrigin = '200px 200px';
  polygon.style.transform = 'scale(0.001)';
  polygon.style.transition = 'transform 1s cubic-bezier(.2,.8,.2,1)';
  svg.appendChild(polygon);

  // vertex dots
  dataPoints.forEach(([x, y]) => {
    svg.appendChild(make('circle', { cx: x, cy: y, r: 3.5, fill: '#2de2c0' }));
  });

  // center dot
  svg.appendChild(make('circle', { cx, cy, r: 2, fill: 'rgba(72,222,196,0.5)' }));

  const trigger = () => { polygon.style.transform = 'scale(1)'; };

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    trigger();
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { trigger(); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.3 });
  observer.observe(svg);
}

/* =====================================================================
   ABOUT TERMINAL TYPEWRITER
===================================================================== */
function initAboutTerminal() {
  const el = document.getElementById('aboutTerminal');
  if (!el) return;

  const script = [
    'guest@secure-term:~$ whoami',
    'ishan_verma — aspiring SOC analyst (L1) · VAPT',
    '',
    'guest@secure-term:~$ cat focus.txt',
    '> SOC Monitoring & SIEM Analysis (Splunk)',
    '> Vulnerability Assessment & Penetration Testing',
    '> Digital Forensics & Chain-of-Custody',
    '> Incident Triage & IOC Analysis',
    '',
    'guest@secure-term:~$ cat experience.txt',
    '> 4 internships · 1+ year hands-on',
    '> 3 live apps pentested in production',
    '> Digital forensics casework @ EnReach Solution',
    '',
    'guest@secure-term:~$ ./status.sh',
    '[OK] Open to SOC Analyst (L1) opportunities',
    '[OK] Based in Delhi NCR · Remote & on-site',
    '[IN PROGRESS] CompTIA Security+',
    '[OK] Response time: < 24 hours',
    '',
    'guest@secure-term:~$ _'
  ].join('\n');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    el.textContent = script;
    return;
  }

  let typed = false;
  const typeIt = () => {
    if (typed) return;
    typed = true;
    let i = 0;
    el.textContent = '';
    const speed = 14; // ms per character
    const tick = () => {
      el.textContent = script.slice(0, i);
      i++;
      if (i <= script.length) {
        setTimeout(tick, speed);
      }
    };
    tick();
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) typeIt(); });
  }, { threshold: 0.3 });
  observer.observe(el);
}

/* =====================================================================
   HERO ROLE TYPEWRITER (loop)
===================================================================== */
function initHeroTyped() {
  const el = document.getElementById('heroTyped');
  const role = document.querySelector('.hero__role');
  if (!el || !role) return;

  if (prefersReducedMotion) return; // fallback static text already in DOM

  role.classList.add('js-typed');
  // el keeps aria-hidden="true" — the static .hero__role-fallback text
  // (visually hidden, still in the accessibility tree) is what
  // screen readers announce instead of the animated typing.

  const phrases = [
    'SOC Monitoring & SIEM Analysis',
    'Vulnerability Assessment & Penetration Testing',
    'Digital Forensics & Incident Response'
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const cursor = document.createElement('span');
  cursor.className = 'cursor-blink';
  cursor.textContent = '_';

  const tick = () => {
    const phrase = phrases[phraseIndex];

    if (!deleting) {
      charIndex++;
      el.textContent = phrase.slice(0, charIndex);
      el.appendChild(cursor);
      if (charIndex === phrase.length) {
        deleting = true;
        setTimeout(tick, 1600);
        return;
      }
    } else {
      charIndex--;
      el.textContent = phrase.slice(0, charIndex);
      el.appendChild(cursor);
      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
      }
    }
    setTimeout(tick, deleting ? 28 : 46);
  };

  tick();
}

/* =====================================================================
   HERO RADAR CANVAS — "Mission Control" sweep + scanning nodes
===================================================================== */
function initRadarCanvas() {
  const canvas = document.getElementById('radarCanvas');
  const hero = document.getElementById('hero');
  if (!canvas || !hero) return;

  const ctx = canvas.getContext('2d');
  let width, height, dpr;
  let nodes = [];
  let sweepAngle = 0;
  let rafId = null;

  const colors = {
    grid: 'rgba(72,222,196,0.12)',
    gridStrong: 'rgba(72,222,196,0.22)',
    sweep: 'rgba(45,226,196,0.55)',
    nodeIdle: 'rgba(125,141,150,0.6)',
    nodeAlert: '#ff3b5c',
    nodeOk: '#2de2c0'
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = hero.clientWidth;
    height = hero.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildNodes();
  }

  function buildNodes() {
    const cx = width * 0.74;
    const cy = height * 0.46;
    const maxR = Math.min(width, height) * 0.42;
    const count = 11;
    nodes = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (i % 2 === 0 ? 0.3 : -0.2);
      const radius = maxR * (0.35 + 0.6 * ((i * 37) % 10) / 10);
      nodes.push({
        angle, radius, cx, cy,
        state: 'idle', // idle | flagged | secured
        flashUntil: 0
      });
    }
    radarCenter = { cx, cy, maxR };
  }

  let radarCenter = { cx: 0, cy: 0, maxR: 0 };

  function angleDiff(a, b) {
    let d = Math.abs(a - b) % (Math.PI * 2);
    if (d > Math.PI) d = Math.PI * 2 - d;
    return d;
  }

  function draw(timestamp) {
    ctx.clearRect(0, 0, width, height);

    const { cx, cy, maxR } = radarCenter;

    // concentric rings
    ctx.lineWidth = 1;
    for (let r = maxR * 0.25; r <= maxR; r += maxR * 0.25) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = colors.grid;
      ctx.stroke();
    }

    // crosshair
    ctx.beginPath();
    ctx.moveTo(cx - maxR, cy); ctx.lineTo(cx + maxR, cy);
    ctx.moveTo(cx, cy - maxR); ctx.lineTo(cx, cy + maxR);
    ctx.strokeStyle = colors.grid;
    ctx.stroke();

    // outer ring strong
    ctx.beginPath();
    ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
    ctx.strokeStyle = colors.gridStrong;
    ctx.stroke();

    // sweep gradient wedge
    const sweepWidth = 0.55; // radians
    const grad = ctx.createConicGradient
      ? ctx.createConicGradient(sweepAngle - sweepWidth, cx, cy)
      : null;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, maxR, sweepAngle - sweepWidth, sweepAngle);
    ctx.closePath();
    if (grad) {
      grad.addColorStop(0, 'rgba(45,226,196,0)');
      grad.addColorStop(1, colors.sweep);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = 'rgba(45,226,196,0.18)';
    }
    ctx.fill();
    ctx.restore();

    // sweep line
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + maxR * Math.cos(sweepAngle), cy + maxR * Math.sin(sweepAngle));
    ctx.strokeStyle = colors.sweep;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // nodes
    nodes.forEach((node) => {
      const nx = cx + node.radius * Math.cos(node.angle);
      const ny = cy + node.radius * Math.sin(node.angle);

      const hit = angleDiff(sweepAngle, node.angle) < 0.07;
      if (hit) {
        node.state = Math.random() > 0.72 ? 'flagged' : 'secured';
        node.flashUntil = timestamp + 900;
      }
      if (node.flashUntil && timestamp > node.flashUntil) {
        node.state = 'idle';
        node.flashUntil = 0;
      }

      let color = colors.nodeIdle;
      let radius = 3;
      if (node.state === 'flagged') { color = colors.nodeAlert; radius = 5; }
      if (node.state === 'secured') { color = colors.nodeOk; radius = 4.5; }

      if (node.state !== 'idle') {
        ctx.beginPath();
        ctx.arc(nx, ny, radius + 6, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.beginPath();
      ctx.arc(nx, ny, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      // connecting line to center, faint
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(nx, ny);
      ctx.strokeStyle = node.state === 'idle' ? colors.grid : color;
      ctx.globalAlpha = node.state === 'idle' ? 1 : 0.25;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    sweepAngle += 0.012;
    if (sweepAngle > Math.PI * 2) sweepAngle -= Math.PI * 2;

    rafId = requestAnimationFrame(draw);
  }

  function drawStatic() {
    const { cx, cy, maxR } = radarCenter;
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;
    for (let r = maxR * 0.25; r <= maxR; r += maxR * 0.25) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = colors.grid; ctx.stroke();
    }
    nodes.forEach((node) => {
      const nx = cx + node.radius * Math.cos(node.angle);
      const ny = cy + node.radius * Math.sin(node.angle);
      ctx.beginPath(); ctx.arc(nx, ny, 3, 0, Math.PI * 2);
      ctx.fillStyle = colors.nodeOk; ctx.fill();
    });
  }

  window.addEventListener('resize', () => {
    cancelAnimationFrame(rafId);
    resize();
    if (prefersReducedMotion) { drawStatic(); } else { rafId = requestAnimationFrame(draw); }
  });

  resize();
  if (prefersReducedMotion) {
    drawStatic();
  } else {
    rafId = requestAnimationFrame(draw);
  }
}




/* =====================================================================
   CAL.COM BOOKING EMBED
===================================================================== */

(function (C, A, L) {
  let p = function (a, ar) {
    a.q.push(ar);
  };

  let d = C.document;

  C.Cal = C.Cal || function () {
    let cal = C.Cal;
    let ar = arguments;

    if (!cal.loaded) {
      cal.ns = {};
      cal.q = cal.q || [];
      d.head.appendChild(d.createElement("script")).src = A;
      cal.loaded = true;
    }

    if (ar[0] === L) {
      const api = function () {
        p(api, arguments);
      };

      const namespace = ar[1];
      api.q = api.q || [];

      if (typeof namespace === "string") {
        cal.ns[namespace] = cal.ns[namespace] || api;
        p(cal.ns[namespace], ar);
        p(cal, ["initNamespace", namespace]);
      } else {
        p(cal, ar);
      }

      return;
    }

    p(cal, ar);
  };
})(window, "https://app.cal.com/embed/embed.js", "init");

Cal("init", "30min", {
  origin: "https://app.cal.com"
});

Cal.config = Cal.config || {};
Cal.config.forwardQueryParams = true;

Cal.ns["30min"]("inline", {
  elementOrSelector: "#my-cal-inline-30min",
  config: {
    layout: "month_view",
    useSlotsViewOnSmallScreen: true
  },
  calLink: "ishanverma104/60min"
});

Cal.ns["30min"]("ui", {
  hideEventTypeDetails: false,
  layout: "month_view"
});