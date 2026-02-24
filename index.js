/* =============================================
   LOCKMATE — script.js
   ============================================= */

'use strict';

/* ---- CUSTOM CURSOR ---- */
(function initCursor() {
  const cursor = document.getElementById('cursor');
  const trail  = document.getElementById('cursorTrail');
  if (!cursor || !trail) return;
  let mx = 0, my = 0, tx = 0, ty = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  function animateTrail() {
    tx += (mx - tx) * 0.15;
    ty += (my - ty) * 0.15;
    trail.style.left = tx + 'px';
    trail.style.top  = ty + 'px';
    requestAnimationFrame(animateTrail);
  }
  animateTrail();

  document.querySelectorAll('button, a, input, [data-cat], .oath-toggle, .ltab, .pricing-toggle').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(2.5)';
      trail.style.transform  = 'translate(-50%, -50%) scale(0.6)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      trail.style.transform  = 'translate(-50%, -50%) scale(1)';
    });
  });
})();

/* ---- NAVBAR SCROLL ---- */
(function initNavbar() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });
})();

/* ---- HAMBURGER MENU ---- */
(function initHamburger() {
  const btn  = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => menu.classList.toggle('open'));
  menu.querySelectorAll('.mob-link').forEach(a => {
    a.addEventListener('click', () => menu.classList.remove('open'));
  });
})();

/* ---- MODAL ---- */
(function initModal() {
  const overlay = document.getElementById('modalOverlay');
  const close   = document.getElementById('modalClose');
  const submit  = document.getElementById('modalSubmit');
  const emailIn = document.getElementById('modalEmail');
  const triggers = ['heroBtn', 'navCta'].map(id => document.getElementById(id)).filter(Boolean);

  function open()  { overlay.classList.add('open'); }
  function closeM(){ overlay.classList.remove('open'); }

  triggers.forEach(t => t.addEventListener('click', open));
  if (close)   close.addEventListener('click', closeM);
  if (overlay) overlay.addEventListener('click', e => { if (e.target === overlay) closeM(); });

  if (submit) {
    submit.addEventListener('click', () => {
      const val = emailIn ? emailIn.value.trim() : '';
      if (!val || !val.includes('@')) {
        emailIn.style.borderColor = '#ff4d4d';
        setTimeout(() => emailIn.style.borderColor = '', 1500);
        return;
      }
      submit.textContent = '✓ You\'re Locked In!';
      submit.style.background = 'var(--accent3)';
      setTimeout(closeM, 2000);
      setTimeout(() => {
        submit.textContent = 'Lock Me In';
        submit.style.background = '';
      }, 2500);
    });
  }
})();

/* ---- SCROLL TO LEARN ---- */
(function initLearnBtn() {
  const btn = document.getElementById('heroLearnBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    document.getElementById('oath')?.scrollIntoView({ behavior: 'smooth' });
  });
})();

/* ---- COUNTER ANIMATION ---- */
(function initCounters() {
  const nums = document.querySelectorAll('.stat-num[data-target]');
  const seen = new Set();

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || seen.has(entry.target)) return;
      seen.add(entry.target);
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1500;
      const start  = performance.now();

      function step(now) {
        const p   = Math.min((now - start) / duration, 1);
        const val = Math.round(easeOut(p) * target);
        el.textContent = val.toLocaleString();
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });

  nums.forEach(n => observer.observe(n));
})();

function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

/* ---- HERO RING + MINI CHART ---- */
(function initHeroVisuals() {
  // Animate ring fill
  const ring = document.getElementById('heroRing');
  const val  = document.getElementById('heroRingVal');
  if (ring && val) {
    const circumference = 314;
    let score = 0;
    const target = 78;
    const total = 1500;
    const start = performance.now();
    function animateRing(now) {
      const p = Math.min((now - start) / total, 1);
      score = Math.round(easeOut(p) * target);
      const offset = circumference - (score / 100) * circumference;
      ring.style.strokeDashoffset = offset;
      val.textContent = score;
      if (p < 1) requestAnimationFrame(animateRing);
    }
    requestAnimationFrame(animateRing);
  }

  // Mini sparkline chart
  const canvas = document.getElementById('heroChart');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const data = [40, 55, 48, 70, 62, 80, 75, 88, 78];

  function drawSparkline() {
    ctx.clearRect(0, 0, W, H);
    const min = Math.min(...data), max = Math.max(...data);
    const range = max - min || 1;
    const pad = 8;
    const points = data.map((v, i) => ({
      x: pad + (i / (data.length - 1)) * (W - pad * 2),
      y: H - pad - ((v - min) / range) * (H - pad * 2)
    }));

    // Gradient fill
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, 'rgba(232,255,0,0.25)');
    grad.addColorStop(1, 'rgba(232,255,0,0)');
    ctx.beginPath();
    ctx.moveTo(points[0].x, H);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length-1].x, H);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.strokeStyle = '#e8ff00';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Last dot
    const last = points[points.length - 1];
    ctx.beginPath();
    ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#e8ff00';
    ctx.fill();
  }
  drawSparkline();
})();

/* ---- OATH CARD TOGGLES ---- */
(function initOathCards() {
  const cards    = document.querySelectorAll('.oath-card');
  const tagsWrap = document.getElementById('oathTags');
  const catNames = { apps: '📵 App Blocking', web: '🌐 Web Filter', tamper: '🛡️ Tamper Detection', schedule: '⏱️ Scheduling' };
  const active   = new Set(['apps']);

  function render() {
    tagsWrap.innerHTML = '';
    catNames && Object.keys(catNames).forEach(cat => {
      const span = document.createElement('span');
      span.className = 'otag' + (active.has(cat) ? ' active-tag' : '');
      span.textContent = catNames[cat];
      tagsWrap.appendChild(span);
    });
  }

  cards.forEach(card => {
    const cat = card.dataset.cat;
    const tog = card.querySelector('.oath-toggle');

    card.addEventListener('click', () => {
      const isOn = tog.getAttribute('data-active') === 'true';
      tog.setAttribute('data-active', String(!isOn));
      if (!isOn) { active.add(cat); card.classList.add('active'); }
      else        { active.delete(cat); card.classList.remove('active'); }
      render();
    });
  });

  render();
})();

/* ---- LIVE SCORER ---- */
(function initLiveScorer() {
  const adherSlider = document.getElementById('adherenceSlider');
  const adherVal    = document.getElementById('adherenceVal');
  const violInc     = document.getElementById('violInc');
  const violDec     = document.getElementById('violDec');
  const violVal     = document.getElementById('violVal');
  const penSlider   = document.getElementById('penaltySlider');
  const penVal      = document.getElementById('penaltyVal');
  const wpsVal      = document.getElementById('lsWpsVal');
  const ring        = document.getElementById('lsRingFill');
  const zone        = document.getElementById('lsZone');

  let violations = 2;
  const circumference = 251;

  function getZone(wps) {
    if (wps >= 60) return { text: 'Promotion Zone 🚀', color: 'var(--accent3)', bg: 'rgba(0,255,163,.07)', border: 'rgba(0,255,163,.2)' };
    if (wps >= 20) return { text: 'Safe Zone ✅', color: '#aaa', bg: 'rgba(255,255,255,.04)', border: 'rgba(255,255,255,.1)' };
    if (wps >= 0)  return { text: 'At Risk ⚠️', color: 'var(--gold)', bg: 'rgba(255,193,61,.07)', border: 'rgba(255,193,61,.2)' };
    return { text: 'Relegation Zone 🔻', color: 'var(--accent2)', bg: 'rgba(255,77,77,.07)', border: 'rgba(255,77,77,.2)' };
  }

  function calc() {
    const adher = parseInt(adherSlider.value, 10);
    const pen   = parseInt(penSlider.value, 10);
    const raw   = adher - (pen * violations);
    const wps   = Math.max(-100, Math.min(100, raw));

    adherVal.textContent = adher;
    penVal.textContent   = pen;
    wpsVal.textContent   = wps;

    // Update ring
    const pct    = (wps + 100) / 200; // map -100..100 to 0..1
    const offset = circumference - pct * circumference;
    ring.style.strokeDashoffset = offset;
    ring.style.stroke = wps >= 0 ? 'var(--accent3)' : 'var(--accent2)';

    const z = getZone(wps);
    zone.textContent    = z.text;
    zone.style.color    = z.color;
    zone.style.background = z.bg;
    zone.style.borderColor = z.border;
  }

  if (adherSlider) adherSlider.addEventListener('input', calc);
  if (penSlider)   penSlider.addEventListener('input', calc);
  if (violInc) violInc.addEventListener('click', () => { violations = Math.min(10, violations + 1); violVal.textContent = violations; calc(); });
  if (violDec) violDec.addEventListener('click', () => { violations = Math.max(0, violations - 1); violVal.textContent = violations; calc(); });

  calc();
})();

/* ---- LEAGUE PANEL ---- */
(function initLeagues() {
  const friendsData = [
    { rank: 1, avatar: '🧑‍💻', name: 'Alex K.',  tier: 'elite',  wps:  94, change: 'promo',  changeText: '▲ Promoted' },
    { rank: 2, avatar: '👩‍🎨', name: 'Mia J.',   tier: 'gold',   wps:  82, change: '',       changeText: '→ Safe' },
    { rank: 3, avatar: '🧔',   name: 'You',      tier: 'gold',   wps:  78, change: 'promo',  changeText: '▲ Top 20%' },
    { rank: 4, avatar: '👩',   name: 'Sam T.',   tier: 'silver', wps:  61, change: 'revive', changeText: '🔄 Revived' },
    { rank: 5, avatar: '🧑',   name: 'Chris M.', tier: 'silver', wps:  44, change: '',       changeText: '→ Safe' },
    { rank: 6, avatar: '👦',   name: 'Jordan M.',tier: 'bronze', wps:  12, change: '',       changeText: '→ Safe' },
    { rank: 7, avatar: '👧',   name: 'Pat L.',   tier: 'bronze', wps: -18, change: 'releg',  changeText: '▼ Relegate' },
  ];

  const townData = [
    { rank: 1, avatar: '👤', name: 'Ruiru, Coding', tier: 'elite',  wps: 91, change: 'promo', changeText: '▲ Promoted' },
    { rank: 2, avatar: '👤', name: 'Juja, Trading', tier: 'gold',   wps: 85, change: '',      changeText: '→ Safe' },
    { rank: 3, avatar: '👤', name: 'Ruiru, Fitness',tier: 'gold',   wps: 77, change: '',      changeText: '→ Safe' },
    { rank: 4, avatar: '👤', name: 'Thika, Writing',tier: 'silver', wps: 55, change: '',      changeText: '→ Safe' },
    { rank: 5, avatar: '👤', name: 'Juja, Reading', tier: 'bronze', wps: 30, change: '',      changeText: '→ Safe' },
  ];

  const goalData = [
    { rank: 1, avatar: '💻', name: 'CodeGrinder_77', tier: 'elite',  wps: 97, change: 'promo', changeText: '▲ Champion' },
    { rank: 2, avatar: '💻', name: 'AlgoKing',       tier: 'elite',  wps: 91, change: 'promo', changeText: '▲ Top 10%' },
    { rank: 3, avatar: '💻', name: 'You',            tier: 'gold',   wps: 78, change: '',      changeText: '→ Safe' },
    { rank: 4, avatar: '💻', name: 'DevMonk',        tier: 'silver', wps: 62, change: '',      changeText: '→ Safe' },
    { rank: 5, avatar: '💻', name: 'StackOverflow',  tier: 'bronze', wps: 11, change: 'releg', changeText: '▼ Relegate' },
  ];

  const groupData = [
    { rank: 1, avatar: '👨‍👩‍👧', name: 'Alex K.',   tier: 'elite',  wps:  94, change: '',      changeText: 'Group Score: 61' },
    { rank: 2, avatar: '👨‍👩‍👧', name: 'Mia J.',    tier: 'gold',   wps:  82, change: '',      changeText: 'Dragging down' },
    { rank: 3, avatar: '👨‍👩‍👧', name: 'You',       tier: 'gold',   wps:  78, change: '',      changeText: 'Avg WPS: 58' },
    { rank: 4, avatar: '👨‍👩‍👧', name: 'Pat L.',    tier: 'bronze', wps: -18, change: 'releg', changeText: '⚠️ Review vote' },
  ];

  const weeklyHighlights = {
    friends: { leader: 'Alex K.', leaderPts: '+94 WPS', revived: 'Jordan M.', revivedPts: '+32% comeback', improved: 'Sam T.', improvedPts: '+61 WPS jump' },
    town:    { leader: 'Ruiru, Coding', leaderPts: '+91 WPS', revived: 'Thika, Writing', revivedPts: '+28% comeback', improved: 'Juja, Fitness', improvedPts: '+45 WPS jump' },
    goal:    { leader: 'CodeGrinder_77', leaderPts: '+97 WPS', revived: 'StackOverflow', revivedPts: '+35% comeback', improved: 'AlgoKing', improvedPts: '+22 WPS jump' },
    group:   { leader: 'Alex K.', leaderPts: 'GWS +61', revived: 'Pat L.', revivedPts: 'Revival shield used', improved: 'Mia J.', improvedPts: '+12 GWS boost' },
  };

  const datasets = { friends: friendsData, town: townData, goal: goalData, group: groupData };
  const panel = document.getElementById('leaguePanel');
  const tabs  = document.querySelectorAll('.ltab');

  function renderPanel(tab) {
    const data = datasets[tab] || friendsData;
    const hl   = weeklyHighlights[tab] || weeklyHighlights.friends;

    // Update highlights
    const el = id => document.getElementById(id);
    if (el('weekLeader'))      el('weekLeader').textContent      = hl.leader;
    if (el('weekLeaderPts'))   el('weekLeaderPts').textContent   = hl.leaderPts;
    if (el('weekRevived'))     el('weekRevived').textContent     = hl.revived;
    if (el('weekRevivedPts'))  el('weekRevivedPts').textContent  = hl.revivedPts;
    if (el('weekImproved'))    el('weekImproved').textContent    = hl.improved;
    if (el('weekImprovedPts')) el('weekImprovedPts').textContent = hl.improvedPts;

    panel.innerHTML = `
      <div class="lp-header">
        <span>Player</span>
        <span>WPS</span>
        <span>Status</span>
      </div>
      ${data.map(r => `
        <div class="league-row ${r.rank <= 1 ? 'top-row' : ''}">
          <span class="lr-rank ${r.rank === 1 ? 'gold-rank' : ''}">${r.rank === 1 ? '🥇' : r.rank}</span>
          <span class="lr-avatar">${r.avatar}</span>
          <span class="lr-name">${r.name}</span>
          <span class="lr-tier ${r.tier}">${r.tier.charAt(0).toUpperCase() + r.tier.slice(1)}</span>
          <span class="lr-wps ${r.wps >= 0 ? 'up' : 'down'}">${r.wps >= 0 ? '+' : ''}${r.wps}</span>
          <span class="lr-change"><span class="${r.change}">${r.changeText}</span></span>
        </div>
      `).join('')}
    `;
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderPanel(tab.dataset.tab);
    });
  });

  renderPanel('friends');
})();

/* ---- TIER HOVER EFFECTS ---- */
(function initTierEffects() {
  const nodes = document.querySelectorAll('.tier-node');
  const colors = { bronze: '#cd7f32', silver: '#c0c0c0', gold: '#ffc13d', elite: '#bf5af2' };

  nodes.forEach(node => {
    const tier = node.dataset.tier;
    const color = colors[tier];
    if (!color) return;
    node.addEventListener('mouseenter', () => {
      node.style.boxShadow = `0 8px 40px ${color}33, inset 0 1px 0 ${color}22`;
    });
    node.addEventListener('mouseleave', () => {
      node.style.boxShadow = '';
    });
  });
})();

/* ---- PRICING TOGGLE ---- */
(function initPricing() {
  const toggle  = document.getElementById('pricingToggle');
  const knob    = document.getElementById('ptKnob');
  const amounts = document.querySelectorAll('.pc-amt');
  let yearly = false;

  if (toggle) {
    toggle.addEventListener('click', () => {
      yearly = !yearly;
      toggle.classList.toggle('on', yearly);
      amounts.forEach(el => {
        el.textContent = yearly ? el.dataset.yearly : el.dataset.monthly;
      });
    });
  }
})();

/* ---- SCROLL REVEAL ---- */
(function initReveal() {
  const els = document.querySelectorAll(
    '.section-title, .section-desc, .oath-card, .formula-box, .violation-levels, .live-scorer, .league-panel, .week-summary, .ws-card, .tier-node, .price-card, .integrity-explainer'
  );
  els.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
})();

/* ---- STAGGER ANIMATIONS FOR GRIDS ---- */
(function staggerCards() {
  const grids = [
    document.querySelectorAll('.oath-card'),
    document.querySelectorAll('.tier-node'),
    document.querySelectorAll('.price-card'),
    document.querySelectorAll('.ws-card'),
  ];
  grids.forEach(cards => {
    cards.forEach((card, i) => {
      card.style.transitionDelay = (i * 0.08) + 's';
    });
  });
})();

/* ---- ACTIVE NAV LINK HIGHLIGHTING ---- */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}` ? 'var(--accent)' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

/* ---- FLOATING RING PULSE (hero) ---- */
(function initPulse() {
  const mockup = document.querySelector('.phone-mockup');
  if (!mockup) return;
  mockup.addEventListener('mouseenter', () => {
    mockup.style.transform = 'rotate(-2deg) scale(1.03)';
    mockup.style.transition = 'transform .3s ease';
  });
  mockup.addEventListener('mouseleave', () => {
    mockup.style.transform = 'rotate(0deg) scale(1)';
  });
})();