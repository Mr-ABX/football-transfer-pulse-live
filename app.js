(() => {
  // 1. Live 60fps Canvas Motion Backdrop (Obsidian Night Stadium + Volt Floodlight Beams)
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
      const count = Math.min(48, Math.max(24, Math.floor(w / 32)));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.15 - Math.random() * 0.35,
          a: 0.15 + Math.random() * 0.45,
          volt: Math.random() > 0.55
        });
      }
    }

    resize();
    initParticles();
    window.addEventListener('resize', () => { resize(); initParticles(); });

    let t = 0;
    function draw() {
      t += 0.008;
      ctx.fillStyle = '#070A0F';
      ctx.fillRect(0, 0, w, h);

      // Subtle animated stadium floodlight beams
      const beams = [
        { x: w * 0.18 + Math.sin(t) * 50, y: -40, r: Math.max(w, h) * 0.55, c: 'rgba(198, 244, 50, 0.085)' },
        { x: w * 0.82 + Math.cos(t * 0.8) * 60, y: h * 0.15, r: Math.max(w, h) * 0.5, c: 'rgba(56, 130, 246, 0.08)' },
        { x: w * 0.52, y: h * 0.85, r: Math.max(w, h) * 0.45, c: 'rgba(198, 244, 50, 0.05)' }
      ];
      beams.forEach(b => {
        const g = ctx.createRadialGradient(b.x, b.y, 10, b.x, b.y, b.r);
        g.addColorStop(0, b.c);
        g.addColorStop(1, 'rgba(7, 10, 15, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });

      // Faint architectural pitch grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
      ctx.lineWidth = 1;
      const cx = w * 0.5, cy = h * 0.52;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(w, cy);
      ctx.stroke();

      // Floating stadium light particles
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
        ctx.fillStyle = p.volt ? `rgba(198, 244, 50, ${p.a})` : `rgba(210, 224, 245, ${p.a * 0.6})`;
        ctx.fill();
      });

      if (!prefersReduced) requestAnimationFrame(draw);
    }
    draw();
  }

  // 2. Fallback Live Data (Used immediately if RSS/ESPN APIs are offline)
  const FALLBACK_ITEMS = [
    {
      title: 'Premier League clubs monitor January striker options as winter window nears',
      desc: 'Multiple top-flight sides are weighing structured loan-to-buy offers ahead of the winter transfer window.',
      source: 'Sky Sports',
      heat: 84,
      tag: 'hot',
      time: 'Live',
      link: 'https://www.skysports.com/football/transfer-news',
      img: 'assets/img/news_striker_action.jpg'
    },
    {
      title: 'European giants step up scouting race for Eredivisie teenage defender',
      desc: 'Scouts from England and Spain have tracked the highly rated centre-back across recent league fixtures.',
      source: 'BBC Sport',
      heat: 76,
      tag: 'hot',
      time: 'Live',
      link: 'https://www.bbc.com/sport/football/transfers',
      img: 'assets/img/article_corner_pitch.jpg'
    },
    {
      title: 'Midfield contract extensions and confirmed squad renewals across Top 5 leagues',
      desc: 'Clubs lock down key core players with long-term extensions before rival bids arrive.',
      source: 'talkSPORT',
      heat: 68,
      tag: 'done',
      time: 'Live',
      link: 'https://talksport.com/football/',
      img: 'assets/img/news_stadium_crowd.jpg'
    }
  ];

  const STAGE_IMGS = [
    'assets/img/news_striker_action.jpg',
    'assets/img/article_corner_pitch.jpg',
    'assets/img/news_stadium_crowd.jpg'
  ];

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

  function truncate(text, max = 165) {
    const clean = (text || '').replace(/\s+/g, ' ').trim();
    return clean.length > max ? clean.slice(0, max - 1).trimEnd() + '…' : clean;
  }

  function isBlockedHeadline(title) {
    return /\b(bet|bets|betting|odds|tips|accumulator|bookmaker|casino|gambling|died|dies|obituary|tribute)\b/i.test(title);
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
    const filtered = activeFilter === 'all'
      ? liveItems
      : liveItems.filter(i => i.tag === activeFilter);
    const list = (filtered.length ? filtered : liveItems).slice(0, 6);

    grid.innerHTML = list.map(it => `
      <a class="feed-card" href="${it.link}" target="_blank" rel="noopener">
        <div>
          <div class="feed-card-top">
            <span class="app-heat-pill">${it.heat}% ${it.tag === 'done' ? 'DEAL' : 'HOT'}</span>
            <span class="feed-src">${it.source.toUpperCase()} · ${it.time}</span>
          </div>
          <h3 style="margin-top:12px;">${it.title}</h3>
          <p style="margin-top:8px;">${it.desc}</p>
        </div>
        <div>
          <div class="app-heat-bar"><div class="app-heat-fill" style="width:${it.heat}%"></div></div>
          <div class="feed-card-foot" style="margin-top:12px;">
            <span>Automated Heat Signal</span>
            <span class="volt-txt">Read Source →</span>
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
      if (imgEl) imgEl.src = STAGE_IMGS[idx % STAGE_IMGS.length];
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
              desc: truncate(rawDesc || 'Live football update sourced directly from public sports feeds.', 165),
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
    } catch (_) {
      // Keep fallback cleanly
    }
  }

  // 3. Live Top 5 League Standings (ESPN Free Public Soccer API)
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

  // 4. Scroll Reveal Observer
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
    { threshold: 0.04, rootMargin: '0px 0px -20px 0px' }
  );
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  loadLiveFeeds();
  loadStandings('eng.1');
})();
