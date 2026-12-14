(() => {
  // 1. Scroll-Scrubbed Google Flow Hero Video + Parallax Depth
  const stage = document.getElementById('hero-stage');
  const video = document.getElementById('hero-video');
  const phone = document.getElementById('hero-phone');
  const chipTop = document.getElementById('chip-top');
  const chipBottom = document.getElementById('chip-bottom');

  let targetTime = 0;
  let currentTime = 0;
  let videoReady = false;

  if (video) {
    video.addEventListener('loadedmetadata', () => {
      videoReady = true;
      video.pause();
    });
    // Fallback if metadata already loaded
    if (video.readyState >= 1) {
      videoReady = true;
      video.pause();
    }
  }

  function updateParallax() {
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));

    if (videoReady && video && video.duration && window.innerWidth > 980) {
      targetTime = progress * Math.max(0.1, video.duration - 0.05);
    }

    if (phone && window.innerWidth > 980) {
      const rotY = -8 + progress * 12;
      const rotX = 4 - progress * 6;
      const shiftY = -progress * 22;
      phone.style.transform = `translateY(${shiftY}px) rotateY(${rotY}deg) rotateX(${rotX}deg)`;
    }

    if (chipTop && window.innerWidth > 980) {
      chipTop.style.transform = `translate3d(0, ${-progress * 44}px, 0)`;
    }
    if (chipBottom && window.innerWidth > 980) {
      chipBottom.style.transform = `translate3d(0, ${progress * 36}px, 0)`;
    }
  }

  function rafLoop() {
    if (videoReady && video && window.innerWidth > 980) {
      const diff = targetTime - currentTime;
      if (Math.abs(diff) > 0.008) {
        currentTime += diff * 0.14;
        try { video.currentTime = currentTime; } catch (_) {}
      }
    }
    requestAnimationFrame(rafLoop);
  }

  // On mobile, let the ambient video loop smoothly
  if (video && window.innerWidth <= 980) {
    video.loop = true;
    video.play().catch(() => {});
  }

  window.addEventListener('scroll', updateParallax, { passive: true });
  updateParallax();
  requestAnimationFrame(rafLoop);

  // 2. Interactive Rumour Heat Lab
  const SAGAS = {
    endrick: {
      title: 'Endrick → AC Milan',
      heat: 74,
      status: 'HOT · ADVANCED TALKS',
      summary: '€60M–€70M package or structured January loan being explored; Real Madrid stance remains the key hurdle.',
      img: 'assets/img/news_striker_action.jpg',
      sources: ['Gazzetta (Tier 2)', 'Corriere (Tier 2)', 'PL Watch · 3 Clubs']
    },
    gabriel: {
      title: 'JJ Gabriel → Real Madrid',
      heat: 89,
      status: 'VERY HOT · MEDICAL LINED UP',
      summary: 'Highly rated 16-year-old forward moving from Manchester United with January agreement & medical lined up.',
      img: 'assets/img/article_corner_pitch.jpg',
      sources: ['TeamTalk (Tier 2)', 'Madrid Universal', 'Jan 2027 Move']
    },
    nijstad: {
      title: 'Ruud Nijstad → Liverpool / Barça',
      heat: 68,
      status: 'WARM · SCOUTING RACE',
      summary: 'Both Liverpool and Barcelona tracking FC Twente’s young centre-back ahead of the winter window.',
      img: 'assets/img/news_stadium_crowd.jpg',
      sources: ['SportsMole (Tier 2)', 'Multi-Club Interest', 'Defender Radar']
    }
  };

  const buttons = document.querySelectorAll('.saga-btn');
  const stageTitle = document.getElementById('heat-title');
  const stageStatus = document.getElementById('heat-status');
  const stageNum = document.getElementById('heat-num');
  const stageFill = document.getElementById('heat-fill');
  const stageSummary = document.getElementById('heat-summary');
  const stageImg = document.getElementById('heat-img');
  const stageSources = document.getElementById('heat-sources');

  function renderSaga(key) {
    const s = SAGAS[key];
    if (!s) return;
    buttons.forEach(b => b.classList.toggle('active', b.dataset.saga === key));
    if (stageTitle) stageTitle.textContent = s.title;
    if (stageStatus) stageStatus.textContent = s.status;
    if (stageNum) stageNum.textContent = `${s.heat}%`;
    if (stageFill) stageFill.style.width = `${s.heat}%`;
    if (stageSummary) stageSummary.textContent = s.summary;
    if (stageImg) stageImg.src = s.img;
    if (stageSources) {
      stageSources.innerHTML = s.sources.map(src => `<span class="source-pill">${src}</span>`).join('');
    }
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => renderSaga(btn.dataset.saga));
  });
  renderSaga('endrick');

  // 3. Scroll Reveal Observer
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
    { threshold: 0.04, rootMargin: '0px 0px -20px 0px' }
  );
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();
