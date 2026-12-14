(() => {
  // 1. Interactive Stadium Particle & Pitch Overlay Canvas (layered over stadium photo + mesh gradients)
  const canvas = document.getElementById('hero-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const particles = [];

    function resize() {
      w = canvas.offsetWidth || window.innerWidth;
      h = canvas.offsetHeight || window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initParticles() {
      particles.length = 0;
      const count = Math.min(44, Math.max(20, Math.floor(w / 34)));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1 + Math.random() * 2,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.16 - Math.random() * 0.35,
          a: 0.2 + Math.random() * 0.45,
          volt: Math.random() > 0.45
        });
      }
    }

    resize();
    initParticles();
    window.addEventListener('resize', () => { resize(); initParticles(); });

    function draw() {
      ctx.clearRect(0, 0, w, h);

      // Faint architectural pitch circle
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      const cx = w * 0.52, cy = h * 0.52;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.26, 0, Math.PI * 2);
      ctx.stroke();

      particles.forEach(p => {
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.volt ? `rgba(198, 244, 50, ${p.a})` : `rgba(225, 236, 252, ${p.a * 0.65})`;
        ctx.fill();
      });

      if (!prefersReduced) requestAnimationFrame(draw);
    }
    draw();
  }

  // Subtle 3D mouse tilt on hero iPhone
  const hero = document.getElementById('hero');
  const phone = document.getElementById('hero-phone');
  if (hero && phone && window.innerWidth > 1024) {
    hero.addEventListener('mousemove', e => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      phone.style.transform = `perspective(1000px) rotateY(${x * 9}deg) rotateX(${-y * 7}deg)`;
    });
    hero.addEventListener('mouseleave', () => {
      phone.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg)';
    });
  }

  const CARD_IMGS = [
    'assets/img/news_striker_action.jpg',
    'assets/img/article_corner_pitch.jpg',
    'assets/img/news_stadium_crowd.jpg',
    'assets/img/wall_floodlights.jpg',
    'assets/img/wall_pitch_drone.jpg',
    'assets/img/wall_stadium_night.jpg'
  ];

  const FALLBACK_ITEMS = [
    {
      title: 'Premier League clubs monitor January striker options as winter window nears',
      desc: 'Multiple top-flight sides are weighing structured loan-to-buy offers ahead of the winter transfer window.',
      source: 'Sky Sports',
      heat: 84,
      tag: 'hot',
      time: 'Live',
      link: 'https://www.skysports.com/football/transfer-news'
    },
    {
      title: 'European giants step up scouting race for Eredivisie teenage defender',
      desc: 'Scouts from England and Spain have tracked the highly rated centre-back across recent league fixtures.',
      source: 'BBC Sport',
      heat: 76,
      tag: 'hot',
      time: 'Live',
      link: 'https://www.bbc.com/sport/football/transfers'
    },
    {
      title: 'Midfield contract extensions and confirmed squad renewals across Top 5 leagues',
      desc: 'Clubs lock down key core players with long-term extensions before rival bids arrive.',
      source: 'talkSPORT',
      heat: 68,
      tag: 'done',
      time: 'Live',
      link: 'https://talksport.com/football/'
    }
  ];

  function truncate(text, max = 155) {
    const clean = (text || '').replace(/\s+/g, ' ').trim();
    return clean.length > max ? clean.slice(0, max - 1).trimEnd() + '…' : clean;
  }

  function isBlockedHeadline(title) {
    return /\b(bet|bets|betting|odds|tips|accumulator|bookmaker|casino|gambling|died|dies|obituary|tribute)\b/i.test(title);
  }

  function scoreHeat(title, source) {
    const t = title.toLowerCase();
    let score = 58;
    if (/done deal|official|confirmed|signs|signed|joins|complete/i.test(t)) score += 26;
    else if (/transfer|bid|offer|talks|target|deal|loan|move|clause/i.test(t)) score += 18;
    else if (/rumour|gossip|interest|linked|eye|watch/i.test(t)) score += 12;
    if (/bbc/i.test(source)) score += 8;
    else if (/sky/i.test(source)) score += 6;
    return Math.min(95, Math.max(52, score));
  }

  function classifyTag(title) {
    return /done deal|official|confirmed|signs|signed|joins|agreed|contract/i.test(title) ? 'done' : 'hot';
  }

  function timeAgo(pubDate) {
    if (!pubDate) return 'Live';
    const diffMin = Math.max(1, Math.floor((Date.now() - new Date(pubDate).getTime()) / 60000));
    if (diffMin < 60) return `${diffMin}m ago`;
    const h = Math.floor(diffMin / 60);
    return h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`;
  }

  let liveItems = [...FALLBACK_ITEMS];
  let activeFilter = 'all';

  function renderPhoneAndTicker(items) {
    const top = items[0];
    if (top) {
      const hTitle = document.getElementById('phone-hero-title');
      const hBadge = document.getElementById('phone-hero-badge');
      const hSrc = document.getElementById('phone-hero-source');
      const hBar = document.getElementById('phone-hero-bar');
      const bVal = document.getElementById('bento-heat-val');
      const bBar = document.getElementById('bento-heat-bar');
      if (hTitle) hTitle.textContent = top.title;
      if (hBadge) hBadge.textContent = `${top.heat}% HOT`;
      if (hSrc) hSrc.textContent = top.source.toUpperCase();
      if (hBar) hBar.style.width = `${top.heat}%`;
      if (bVal) bVal.textContent = `${top.heat}% HOT`;
      if (bBar) bBar.style.width = `${top.heat}%`;
    }

    const radarEl = document.getElementById('phone-radar-list');
    if (radarEl) {
      radarEl.innerHTML = items.slice(1, 3).map(it => `
        <div class="app-radar-row">
          <div class="app-radar-info">
            <strong>${it.title}</strong>
            <small>${it.source} · ${it.time}</small>
          </div>
          <span class="app-pct-pill">${it.heat}%</span>
        </div>
      `).join('');
    }

    const tickerEl = document.getElementById('live-ticker');
    if (tickerEl) {
      const row = items.slice(0, 6).map(it =>
        `<span class="marquee-item"><span class="tag">●</span> ${it.title.toUpperCase()} <span class="tag">${it.heat}%</span></span>`
      ).join('');
      tickerEl.innerHTML = row + row;
    }
  }

  function renderFeedGrid() {
    const grid = document.getElementById('live-feed-grid');
    if (!grid) return;
    const limit = Number(grid.dataset.limit) || 6;
    const base = grid.dataset.base || '';
    const filtered = activeFilter === 'all' ? liveItems : liveItems.filter(i => i.tag === activeFilter);
    const list = (filtered.length ? filtered : liveItems).slice(0, limit);

    grid.innerHTML = list.map((it, idx) => `
      <a class="vfeed-card" href="${it.link}" target="_blank" rel="noopener">
        <img src="${base}${CARD_IMGS[idx % CARD_IMGS.length]}" alt="${it.title.replace(/"/g, '&quot;')} — ${it.source} football transfer update" loading="lazy" />
        <div class="vfeed-scrim"></div>
        <div class="vfeed-top">
          <span class="app-heat-pill">${it.heat}% ${it.tag === 'done' ? 'DEAL' : 'HOT'}</span>
          <span class="app-src-pill">${it.source.toUpperCase()} · ${it.time}</span>
        </div>
        <div class="vfeed-bottom">
          <h3>${it.title}</h3>
          <div class="app-heat-bar"><div class="app-heat-fill" style="width:${it.heat}%"></div></div>
          <div class="vfeed-meta">
            <span>VERIFIED SIGNAL</span>
            <span class="volt-txt">OPEN →</span>
          </div>
        </div>
      </a>
    `).join('');
  }

  function renderHeatLab(items) {
    const sagas = items.slice(0, 3);
    const listEl = document.getElementById('saga-list');
    if (!listEl || !sagas.length) return;

    listEl.innerHTML = sagas.map((s, idx) => `
      <button class="saga-btn ${idx === 0 ? 'active' : ''}" data-idx="${idx}" type="button">
        <div>
          <strong>${s.title}</strong>
          <span>${s.source} · ${s.time}</span>
        </div>
        <span class="saga-badge">${s.heat}%</span>
      </button>
    `).join('');

    function selectSaga(idx) {
      const s = sagas[idx];
      if (!s) return;
      listEl.querySelectorAll('.saga-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
      const tEl = document.getElementById('heat-title');
      const stEl = document.getElementById('heat-status');
      const nEl = document.getElementById('heat-num');
      const fEl = document.getElementById('heat-fill');
      const sumEl = document.getElementById('heat-summary');
      const imgEl = document.getElementById('heat-img');
      const srcEl = document.getElementById('heat-sources');

      if (tEl) tEl.textContent = s.title;
      if (stEl) stEl.textContent = s.heat >= 80 ? 'VERY HOT · HIGH VELOCITY' : 'HOT · ACTIVE SIGNAL';
      if (nEl) nEl.textContent = `${s.heat}%`;
      if (fEl) fEl.style.width = `${s.heat}%`;
      if (sumEl) sumEl.textContent = s.desc;
      if (imgEl) imgEl.src = CARD_IMGS[idx % CARD_IMGS.length];
      if (srcEl) {
        srcEl.innerHTML = `
          <span class="source-pill">${s.source}</span>
          <span class="source-pill">${s.time}</span>
          <span class="source-pill">Auto-Scored RSS</span>
        `;
      }
    }

    listEl.querySelectorAll('.saga-btn').forEach(btn => {
      btn.addEventListener('click', () => selectSaga(Number(btn.dataset.idx)));
    });
    selectSaga(0);
  }

  document.querySelectorAll('.filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-pill').forEach(b => b.classList.toggle('active', b === btn));
      renderFeedGrid();
    });
  });

  async function loadLiveFeeds() {
    renderPhoneAndTicker(liveItems);
    renderFeedGrid();
    renderHeatLab(liveItems);

    const feeds = [
      { name: 'BBC Sport', url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffeeds.bbci.co.uk%2Fsport%2Ffootball%2Frss.xml' },
      { name: 'Sky Sports', url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.skysports.com%2Frss%2F11095' },
      { name: 'talkSPORT', url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ftalksport.com%2Ffootball%2Ffeed%2F' }
    ];

    try {
      const results = await Promise.allSettled(feeds.map(f => fetch(f.url).then(r => r.json()).then(d => ({ name: f.name, items: d.items || [] }))));
      const merged = [];
      results.forEach(res => {
        if (res.status === 'fulfilled') {
          res.value.items.slice(0, 10).forEach(it => {
            const title = (it.title || '').trim();
            if (!title || isBlockedHeadline(title)) return;
            const rawDesc = (it.description || '').replace(/<[^>]+>/g, ' ').trim();
            merged.push({
              title,
              desc: truncate(rawDesc || 'Live football update sourced directly from public sports feeds.', 155),
              source: res.value.name,
              heat: scoreHeat(title, res.value.name),
              tag: classifyTag(title),
              time: timeAgo(it.pubDate),
              ts: it.pubDate ? new Date(it.pubDate).getTime() : 0,
              link: it.link || '#'
            });
          });
        }
      });

      if (merged.length >= 3) {
        merged.sort((a, b) => b.heat - a.heat || b.ts - a.ts);
        liveItems = merged.slice(0, 12);
        renderPhoneAndTicker(liveItems);
        renderFeedGrid();
        renderHeatLab(liveItems);
      }
    } catch (_) {}
  }

  // Live Top 5 League Standings (ESPN Free Public Soccer API)
  const STANDINGS_FALLBACK = [
    { pos: 1, name: 'Liverpool', gp: 15, pts: 36 },
    { pos: 2, name: 'Chelsea', gp: 16, pts: 34 },
    { pos: 3, name: 'Arsenal', gp: 16, pts: 30 }
  ];

  async function loadStandings(slug) {
    const container = document.getElementById('live-standings-rows');
    if (!container) return;
    try {
      const res = await fetch(`https://site.api.espn.com/apis/v2/sports/soccer/${slug}/standings`);
      const data = await res.json();
      const entries = data?.children?.[0]?.standings?.entries || [];
      if (entries.length) {
        const rows = entries.slice(0, 3).map((e, i) => {
          const stats = e.stats || [];
          const gp = stats.find(s => s.name === 'gamesPlayed')?.displayValue || '—';
          const pts = stats.find(s => s.name === 'points')?.displayValue || '—';
          return { pos: i + 1, name: e.team?.shortDisplayName || e.team?.displayName || 'Club', gp, pts };
        });
        container.innerHTML = rows.map(r =>
          `<div class="table-mini-row"><span class="pos">${r.pos}</span><span>${r.name}</span><span>${r.gp}</span><span class="pts">${r.pts}</span></div>`
        ).join('');
        return;
      }
    } catch (_) {}

    container.innerHTML = STANDINGS_FALLBACK.map(r =>
      `<div class="table-mini-row"><span class="pos">${r.pos}</span><span>${r.name}</span><span>${r.gp}</span><span class="pts">${r.pts}</span></div>`
    ).join('');
  }

  document.querySelectorAll('.lg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lg-btn').forEach(b => b.classList.toggle('active', b === btn));
      loadStandings(btn.dataset.league);
    });
  });

  // Smooth Zero-Flicker Entrance Animations
  const animEls = document.querySelectorAll('[data-anim]');
  if ('IntersectionObserver' in window && animEls.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('anim-ready');
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    animEls.forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        el.classList.add('in-view');
      } else {
        obs.observe(el);
      }
    });
  }

  // Download Confirmation Modal
  const modal = document.getElementById('download-modal');
  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  };
  document.querySelectorAll('[data-open-download]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!modal) return;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    });
  });
  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  document.getElementById('modal-cancel')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  loadLiveFeeds();
  loadStandings('eng.1');
})();
