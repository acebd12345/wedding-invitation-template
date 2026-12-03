/**
 * Shared Interactive Polish Layer for the 8 MIT Motion-Design Templates
 * Follows wedding-website-from-card principles:
 *  - Alternating section bands + theme-loyal motif dividers
 *  - Scroll-triggered IntersectionObserver reveals & draw-ins
 *  - Centered line-art icons on 2x2 schedule cards
 *  - Tactile click ripple + icon pulse on interactive cards
 *  - RSVP corner ornaments pop-in
 *  - Per-theme interactive Hero micro-delights
 */
(function () {
  'use strict';

  const SCHED_ICONS = [
    // 0: Welcome drinks (cocktail glass)
    '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6h16l-8 9-8-9z"/><path d="M14 15v8"/><path d="M9.5 23h9"/><circle cx="15.5" cy="9" r="1.1" fill="currentColor" stroke="none"/></svg>',
    // 1: Guest seating (arch doorway)
    '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 24V12a7 7 0 0 1 14 0v12"/><path d="M4.5 24h19"/><path d="M11.5 14h5M14 11.5v5"/></svg>',
    // 2: Luncheon service (dining cloche)
    '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19a9 9 0 0 1 18 0"/><path d="M3.5 22h21"/><circle cx="14" cy="8" r="1.6"/></svg>',
    // 3: Farewell photos (heart frame)
    '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 23s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/></svg>'
  ];

  function advanceHeroSlide() {
    const wrap = document.querySelector('[data-hero-slideshow]');
    if (!wrap) return 0;
    const slides = Array.from(wrap.querySelectorAll('.slide'));
    if (slides.length <= 1) return 0;
    const cur = Math.max(0, slides.findIndex(s => s.classList.contains('is-active')));
    const next = (cur + 1) % slides.length;
    slides[cur].classList.remove('is-active');
    slides[next].classList.add('is-active');
    return next;
  }

  function spawnRipple(target, clientX, clientY) {
    if (!target || target.dataset.rippling === '1') return;
    target.classList.remove('is-clicked');
    void target.offsetWidth;
    target.classList.add('is-clicked');
    setTimeout(() => target.classList.remove('is-clicked'), 700);

    const rect = target.getBoundingClientRect();
    const x = typeof clientX === 'number' && clientX > 0 ? (clientX - rect.left) : rect.width / 2;
    const y = typeof clientY === 'number' && clientY > 0 ? (clientY - rect.top) : rect.height / 2;

    const ripple = document.createElement('span');
    ripple.className = 'm-ripple';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  }

  function enhanceScheduleCards(root) {
    const host = root || document.querySelector('[data-bind="schedule"]');
    if (!host) return;
    const cards = Array.from(host.querySelectorAll('.sched-card'));
    cards.forEach((card, idx) => {
      card.classList.add('m-reveal', 'm-stagger-' + Math.min(4, idx + 1), 'in-view');
      if (!card.querySelector('.m-sched-icon')) {
        const iconWrap = document.createElement('span');
        iconWrap.className = 'm-sched-icon';
        iconWrap.innerHTML = SCHED_ICONS[idx % SCHED_ICONS.length];
        card.insertBefore(iconWrap, card.firstChild);
      }
      if (!card.dataset.mWired) {
        card.dataset.mWired = '1';
        card.addEventListener('click', (e) => {
          if (e.target.closest('a, button')) return;
          spawnRipple(card, e.clientX, e.clientY);
        });
      }
    });
  }

  function enhanceRsvpCard() {
    const card = document.querySelector('.ecms-rsvp-card');
    if (!card || card.querySelector('.m-rsvp-corner')) return;
    ['tl', 'tr', 'bl', 'br'].forEach(pos => {
      const sp = document.createElement('span');
      sp.className = 'm-rsvp-corner ' + pos;
      sp.setAttribute('aria-hidden', 'true');
      card.appendChild(sp);
    });
  }

  function enhanceStoryBlock() {
    const story = document.querySelector('.m-story');
    if (!story || story.parentElement.classList.contains('m-story-wrap')) return;

    const wrap = document.createElement('div');
    wrap.className = 'm-story-wrap m-reveal m-stagger-1';
    story.parentNode.insertBefore(wrap, story);
    wrap.appendChild(story);

    const sign = document.createElement('div');
    sign.className = 'm-story-sign';
    const coupleEl = document.querySelector('[data-bind="coupleEn"]');
    sign.textContent = (coupleEl && coupleEl.textContent.trim()) || 'Julian & Claire';
    wrap.insertAdjacentElement('afterend', sign);
  }

  function enhanceSections() {
    const sections = Array.from(document.querySelectorAll('main.mobile-app-shell > section.m-sec'));
    sections.forEach((sec, idx) => {
      if (idx % 2 === 1) sec.classList.add('is-alt');
      if (idx < sections.length - 1 && !sec.querySelector('.m-sec-divider')) {
        const div = document.createElement('div');
        div.className = 'm-sec-divider';
        div.setAttribute('aria-hidden', 'true');
        div.innerHTML = '<span class="m-ln"></span><span class="m-motif-orn"></span><span class="m-ln m-ln-r"></span>';
        sec.appendChild(div);
      }
    });
  }

  function setupScrollReveal() {
    const isPreviewShot = new URLSearchParams(window.location.search).get('preview_shot') === '1';
    const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = document.querySelectorAll('section.m-sec, .m-reveal');

    if (isPreviewShot || reduceMotion || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('in-view'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });

    targets.forEach(el => io.observe(el));
  }

  function setupDelegatedCardRipples() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('.highlight-card, .cd-unit');
      if (!target) return;
      if (e.target.closest('a, button')) return;
      spawnRipple(target, e.clientX, e.clientY);
    });
  }

  function setupScrollCue() {
    const isPreviewShot = new URLSearchParams(window.location.search).get('preview_shot') === '1';
    const hero = document.querySelector('.m-hero');
    if (isPreviewShot || !hero || hero.querySelector('.m-scroll-cue')) return;

    const cue = document.createElement('span');
    cue.className = 'm-scroll-cue';
    cue.setAttribute('aria-hidden', 'true');
    cue.textContent = 'SCROLL ↓';
    hero.appendChild(cue);

    const syncCue = () => {
      if (window.scrollY > 45) cue.classList.add('is-hidden');
    };
    window.addEventListener('scroll', syncCue, { passive: true });
    syncCue();
  }

  function wireThemeHeroInteractivity() {
    const theme = document.body.getAttribute('data-theme') || '';

    if (theme === 'mg-aurora') {
      const glass = document.querySelector('.aur-glass-card');
      const photo = document.querySelector('.aur-photo-card');
      if (glass) {
        const updateGlow = (clientX, clientY) => {
          const r = glass.getBoundingClientRect();
          const px = (((clientX - r.left) / Math.max(1, r.width)) * 100).toFixed(1) + '%';
          const py = (((clientY - r.top) / Math.max(1, r.height)) * 100).toFixed(1) + '%';
          glass.style.background = 'radial-gradient(circle at ' + px + ' ' + py + ', rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.76) 58%)';
        };
        glass.addEventListener('pointermove', (e) => updateGlow(e.clientX, e.clientY));
      }
      if (photo) photo.addEventListener('click', () => advanceHeroSlide());
    }

    if (theme === 'mg-lineart') {
      const stage = document.querySelector('.ln-stage');
      if (stage) {
        stage.addEventListener('click', () => {
          advanceHeroSlide();
          const stroke = stage.querySelector('.ln-stroke-main');
          if (stroke) {
            stroke.style.animation = 'none';
            void stroke.getBoundingClientRect();
            stroke.style.animation = '';
          }
        });
      }
    }

    if (theme === 'mg-bauhaus') {
      const dial = document.querySelector('.bau-dial');
      let deg = 0;
      const stepDial = () => {
        deg += 90;
        if (dial) {
          dial.style.animation = 'none';
          dial.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
          dial.style.transform = 'rotate(' + deg + 'deg)';
        }
      };
      const photo = document.querySelector('.bau-arch-photo');
      const circleCell = document.querySelector('.bau-circle-cell');
      const dialCell = document.querySelector('.bau-dial-cell');
      if (photo) photo.addEventListener('click', () => { stepDial(); advanceHeroSlide(); });
      if (circleCell) circleCell.addEventListener('click', () => stepDial());
      if (dialCell) dialCell.addEventListener('click', () => stepDial());
    }

    if (theme === 'mg-collage') {
      const mini = document.querySelector('.col-mini-clip');
      const cutout = document.querySelector('.col-cutout');
      const stamp = document.querySelector('.col-stamp');
      if (mini) {
        mini.addEventListener('click', (e) => {
          e.stopPropagation();
          const miniImg = mini.querySelector('img');
          const activeMain = document.querySelector('.col-photo-box .slide.is-active');
          if (miniImg && activeMain) {
            const tmpSrc = miniImg.src;
            miniImg.src = activeMain.src;
            activeMain.src = tmpSrc;
          }
          mini.classList.remove('is-popped');
          void mini.offsetWidth;
          mini.classList.add('is-popped');
          setTimeout(() => mini.classList.remove('is-popped'), 420);
        });
      }
      if (cutout) cutout.addEventListener('click', () => advanceHeroSlide());
      if (stamp) {
        stamp.addEventListener('click', () => {
          stamp.classList.remove('is-stamped');
          void stamp.offsetWidth;
          stamp.classList.add('is-stamped');
          setTimeout(() => stamp.classList.remove('is-stamped'), 380);
        });
      }
    }

    if (theme === 'mg-celboil') {
      const frame = document.querySelector('.cel-frame-wrap');
      if (frame) {
        frame.addEventListener('click', (e) => {
          advanceHeroSlide();
          const rect = frame.getBoundingClientRect();
          const baseX = e.clientX ? e.clientX - rect.left : rect.width / 2;
          const baseY = e.clientY ? e.clientY - rect.top : rect.height / 2;
          const specs = [
            { dx: -26, dy: -36, fill: '#ffe29a' },
            { dx: 18, dy: -42, fill: '#f29aa4' },
            { dx: 4, dy: -22, fill: '#6da37a' }
          ];
          specs.forEach(sp => {
            const star = document.createElement('span');
            star.className = 'm-cel-burst';
            star.style.left = (baseX - 9) + 'px';
            star.style.top = (baseY - 9) + 'px';
            star.style.setProperty('--bx', sp.dx + 'px');
            star.style.setProperty('--by', sp.dy + 'px');
            star.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="' + sp.fill + '" stroke="#2e2924" stroke-width="1.8"/></svg>';
            frame.appendChild(star);
            setTimeout(() => star.remove(), 880);
          });
        });
      }
    }

    if (theme === 'mg-liquid') {
      const blob = document.querySelector('.liq-photo-blob');
      if (blob) {
        blob.addEventListener('click', () => {
          advanceHeroSlide();
          blob.style.transform = 'scale(1.03)';
          setTimeout(() => { blob.style.transform = ''; }, 320);
        });
      }
    }

    if (theme === 'mg-pixel') {
      const viewport = document.querySelector('.pix-viewport');
      const stageChip = document.querySelector('.pix-stage-chip');
      const dialog = document.querySelector('.pix-dialog');
      const zhTitle = document.querySelector('.pix-zh');
      const lines = [
        null, // 0 restores coupleZh
        '♥ 按一下照片切換寫真集',
        '★ 10/16 中午晴空廳見！'
      ];
      let lineIdx = 0;
      if (viewport) {
        viewport.addEventListener('click', () => {
          const nextIdx = advanceHeroSlide();
          if (stageChip) stageChip.textContent = 'STAGE 10-16 · ' + (nextIdx + 1) + '/3';
        });
      }
      if (dialog && zhTitle) {
        dialog.addEventListener('click', () => {
          if (!zhTitle.dataset.defaultName) zhTitle.dataset.defaultName = zhTitle.textContent;
          lineIdx = (lineIdx + 1) % lines.length;
          zhTitle.textContent = lines[lineIdx] || zhTitle.dataset.defaultName;
        });
      }
    }

    if (theme === 'mg-paperclip') {
      const sticker = document.querySelector('.pap-sticker');
      const badge = document.querySelector('.pap-callout--tl');
      if (sticker) {
        sticker.addEventListener('click', () => {
          const nextIdx = advanceHeroSlide();
          if (badge) badge.textContent = 'PHOTO · 0' + (nextIdx + 1) + '/03';
          sticker.classList.remove('is-lifted');
          void sticker.offsetWidth;
          sticker.classList.add('is-lifted');
          setTimeout(() => sticker.classList.remove('is-lifted'), 360);
        });
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.motionInit === '1') return;
    document.body.dataset.motionInit = '1';

    enhanceSections();
    enhanceStoryBlock();
    enhanceScheduleCards();
    enhanceRsvpCard();
    setupDelegatedCardRipples();
    setupScrollCue();
    wireThemeHeroInteractivity();

    // Observe dynamic CMS re-renders (language toggle or Google Sheet fetch)
    const schedHost = document.querySelector('[data-bind="schedule"]');
    if (schedHost && typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => enhanceScheduleCards(schedHost)).observe(schedHost, { childList: true });
    }
    const rsvpHost = document.querySelector('[data-mobile-rsvp]');
    if (rsvpHost && typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => enhanceRsvpCard()).observe(rsvpHost, { childList: true });
    }

    setupScrollReveal();
  });
})();
