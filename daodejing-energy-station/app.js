/**
 * 《道法自然 · 能量平衡站》原生全屏展卷引擎
 * 特性：
 * 1. 60fps 青绿水墨远山 + 浮尘光粒 Canvas（翻页/摇签触发清风粒子推流）
 * 2. 10 屏原生页面切换（方向感知丝滑转场，无上下滚动）
 * 3. 每页“点一下即展开动画”的自动编排（点击舞台任意处 / 空格 / 右方向键）
 * 4. 自动演播模式（可解放双手，自动按节奏展开动画并翻页）
 */

(function () {
  'use strict';

  const DATA = window.DAO_DATA;
  if (!DATA) return;

  const METER_SEQUENCE = ['low', 'high', 'balanced'];
  const STATE_LEVEL_MAP = { low: 15, balanced: 50, high: 88 };

  const state = {
    slides: [],
    currentSlide: 0,
    currentStage: 0,
    activeBalanceKey: 'low',
    energyLevel: 50,
    lastFortuneIndex: 0,
    isDrawing: false,
    autoplay: false,
    autoplayTimer: null,
    windImpulse: 0,
    burstParticles: null,
  };

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2200);
  }

  /* ========================================================================
     1. 60fps 青绿水墨远山 + 能量微粒 Canvas
     ======================================================================== */
  function initInkCanvas() {
    const canvas = document.getElementById('ink-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let t = 0;
    const particles = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle(burst) {
      return {
        x: burst ? w * 0.5 + (Math.random() - 0.5) * 240 : Math.random() * w,
        y: burst ? h * 0.52 + (Math.random() - 0.5) * 140 : Math.random() * h,
        r: burst ? 1.8 + Math.random() * 2.8 : 1.0 + Math.random() * 2.1,
        vx: burst ? (Math.random() - 0.5) * 4.5 : (Math.random() - 0.35) * 0.45,
        vy: burst ? -1.2 - Math.random() * 2.8 : -0.22 - Math.random() * 0.45,
        alpha: burst ? 0.85 : 0.16 + Math.random() * 0.32,
        decay: burst ? 0.012 : 0,
        hue: Math.random() > 0.38 ? '31, 92, 82' : '184, 122, 40',
      };
    }

    resize();
    for (let i = 0; i < 42; i++) {
      particles.push(createParticle(false));
    }

    window.addEventListener('resize', resize, { passive: true });

    state.burstParticles = function (count = 26) {
      for (let i = 0; i < count; i++) {
        particles.push(createParticle(true));
      }
    };

    const mountains = [
      { yRatio: 0.78, amp: 44, freq: 0.0021, speed: 0.32, color: 'rgba(31, 92, 82, 0.055)' },
      { yRatio: 0.85, amp: 32, freq: 0.0031, speed: 0.52, color: 'rgba(31, 92, 82, 0.075)' },
      { yRatio: 0.92, amp: 20, freq: 0.0044, speed: 0.75, color: 'rgba(184, 122, 40, 0.05)' },
    ];

    function render() {
      ctx.clearRect(0, 0, w, h);

      const level = state.energyLevel;
      const speedMult = level < 33 ? 0.45 : level > 67 ? 1.9 : 1.0;
      t += 0.0085 * speedMult;

      // 翻页清风推力自然衰减
      state.windImpulse *= 0.93;

      // 绘青绿水墨远山层
      mountains.forEach((m, idx) => {
        ctx.beginPath();
        const baseY = h * m.yRatio;
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 24) {
          const y =
            baseY +
            Math.sin(x * m.freq + t * m.speed + idx * 1.4) * m.amp +
            Math.cos(x * m.freq * 2.1 - t * 0.6) * (m.amp * 0.32);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = m.color;
        ctx.fill();
      });

      // 绘能量微光浮尘
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx + state.windImpulse * 0.45;
        p.y += p.vy * speedMult;

        if (p.decay > 0) {
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }
        } else {
          if (p.y < -12) {
            p.y = h + 12;
            p.x = Math.random() * w;
          }
          if (p.x > w + 12) p.x = -12;
          if (p.x < -12) p.x = w + 12;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${p.alpha.toFixed(3)})`;
        ctx.fill();
      }

      requestAnimationFrame(render);
    }

    render();
  }

  /* ========================================================================
     2. 动态生成 7 个独立全屏典籍展页 (Slides 2..8)
     ======================================================================== */
  function buildChapterSlides() {
    const anchor = document.getElementById('dynamic-slides-anchor');
    if (!anchor) return;

    const fragment = document.createDocumentFragment();

    DATA.prescriptions.forEach((item, idx) => {
      const slideIndex = idx + 2;
      const numStr = String(idx + 1).padStart(2, '0');
      const sec = document.createElement('section');
      sec.className = 'slide slide-chapter';
      sec.dataset.slide = String(slideIndex);
      sec.dataset.stages = '2'; // Stage 0: 经典原文；Stage 1: 点击展开当代解读与心得
      sec.dataset.label = `贰 · ${item.title}`;

      const keywordsHtml = item.keywords
        .map((kw) => `<span class="keyword-tag"># ${kw}</span>`)
        .join('');

      sec.innerHTML = `
        <div class="slide-inner">
          <article class="chapter-plate">
            <div class="plate-left">
              <span class="plate-watermark" aria-hidden="true">${item.seal.charAt(0)}</span>

              <div>
                <div class="plate-header-bar anim-item" style="--d: 0.08s">
                  <div class="plate-meta-row">
                    <span class="chapter-pill">第 ${numStr} 味 · 《道德经 · ${item.chapter}》</span>
                    <span class="category-pill">${item.categoryLabel}</span>
                  </div>
                  <span class="plate-seal stamp-anim" aria-hidden="true">${item.seal}</span>
                </div>

                <div class="plate-title-group anim-item" style="--d: 0.18s">
                  <h2 class="plate-title">${item.title}</h2>
                  <p class="plate-subtitle">${item.subtitle}</p>
                </div>
              </div>

              <div class="plate-symptom anim-item" style="--d: 0.28s">
                <strong>对照心境</strong>${item.symptom}
              </div>

              <div class="plate-classic anim-item" style="--d: 0.36s">
                <span class="plate-classic-label">典籍原文与白话译注</span>
                <p class="classical-text">${item.original}</p>
                <p class="translation-text">${item.translation}</p>
              </div>
            </div>

            <div class="plate-right">
              <div class="plate-await-prompt">
                <span class="await-circle" aria-hidden="true">悟</span>
                <p>轻点画面 · 展开当代解读与阅读心得</p>
                <small>点击任意处或按空格键即可触发动画</small>
              </div>

              <div class="plate-right-content">
                <div class="plate-section sub-reveal" style="--sd: 0.05s">
                  <h4>当代诊脉</h4>
                  <p>${item.diagnosis}</p>
                </div>

                <div class="plate-section plate-reflection sub-reveal" style="--sd: 0.2s">
                  <h4>阅读深读与心得</h4>
                  <p>${item.reflection}</p>
                </div>

                <div class="plate-section plate-action sub-reveal" style="--sd: 0.36s">
                  <h4>今日可行小处方</h4>
                  <p>${item.action}</p>
                </div>

                <div class="keyword-list sub-reveal" style="--sd: 0.48s">
                  ${keywordsHtml}
                </div>
              </div>
            </div>
          </article>
        </div>
      `;

      fragment.appendChild(sec);
    });

    anchor.replaceWith(fragment);
  }

  /* ========================================================================
     3. 观心三态（能量平衡仪波形 + 丝滑切态）
     ======================================================================== */
  let selectBalanceState = () => {};

  function initBalanceView() {
    const tabs = document.querySelectorAll('.state-tab');
    const badge = document.getElementById('meter-badge');
    const efficiency = document.getElementById('meter-efficiency');
    const title = document.getElementById('meter-title');
    const quote = document.getElementById('meter-quote');
    const chapter = document.getElementById('meter-chapter');
    const diagnosis = document.getElementById('meter-diagnosis');
    const tip = document.getElementById('meter-tip');
    const waveStage = document.getElementById('wave-stage');
    const panel = document.getElementById('diagnosis-panel');
    const wavePath = document.getElementById('wave-path');
    const waveArea = document.getElementById('wave-area');

    if (!wavePath || !waveArea) return;

    selectBalanceState = function (key, animate = true) {
      const info = DATA.balanceStates[key];
      if (!info) return;

      state.activeBalanceKey = key;
      state.energyLevel = STATE_LEVEL_MAP[key] ?? 50;

      tabs.forEach((tab) => {
        const isActive = tab.dataset.state === key;
        tab.classList.toggle('active', isActive);
      });

      const applyContent = () => {
        badge.textContent = info.badge;
        badge.className = `status-badge ${info.badgeType}`;
        efficiency.textContent = info.efficiency;
        title.textContent = info.title;
        quote.textContent = info.quote;
        chapter.textContent = info.chapter;
        diagnosis.textContent = info.diagnosis;
        tip.textContent = info.energyTip;

        waveStage.classList.remove('state-low', 'state-high');
        if (key === 'low') waveStage.classList.add('state-low');
        if (key === 'high') waveStage.classList.add('state-high');
      };

      if (animate && panel) {
        panel.classList.add('is-switching');
        setTimeout(() => {
          applyContent();
          panel.classList.remove('is-switching');
        }, 160);
      } else {
        applyContent();
      }
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = tab.dataset.state;
        const seqIdx = METER_SEQUENCE.indexOf(key);
        if (seqIdx >= 0 && state.currentSlide === 1) {
          state.currentStage = seqIdx;
          updateNavUI();
        }
        selectBalanceState(key, true);
      });
    });

    // 默认进入平衡页时从第一态开始演示
    selectBalanceState('low', false);

    // 实时平滑插值波形动画
    let phase = 0;
    let curAmp = 10;
    let curFreq = 1.2;
    let curNoise = 0;
    let curStep = 0.018;

    function animateWave() {
      const key = state.activeBalanceKey;
      let targetAmp = 36;
      let targetFreq = 2.2;
      let targetNoise = 0;
      let targetStep = 0.042;

      if (key === 'low') {
        targetAmp = 10;
        targetFreq = 1.15;
        targetNoise = 0;
        targetStep = 0.018;
      } else if (key === 'high') {
        targetAmp = 38;
        targetFreq = 4.2;
        targetNoise = 11;
        targetStep = 0.105;
      }

      // 丝滑阻尼过渡，切换状态时波形像流体一样渐变
      curAmp += (targetAmp - curAmp) * 0.08;
      curFreq += (targetFreq - curFreq) * 0.08;
      curNoise += (targetNoise - curNoise) * 0.08;
      curStep += (targetStep - curStep) * 0.08;
      phase += curStep;

      const w = 560;
      const midY = 88;
      const points = 160;
      const pts = [];

      for (let i = 0; i <= points; i++) {
        const norm = i / points;
        const x = norm * w;
        const envelope = Math.pow(Math.sin(norm * Math.PI), 0.85);
        const harmonic =
          Math.sin(norm * Math.PI * 2 * curFreq + phase) * curAmp +
          Math.sin(norm * Math.PI * 2 * (curFreq * 1.65) - phase * 1.4) * curNoise;
        const y = midY + harmonic * envelope;
        pts.push({ x, y });
      }

      // 使用二次贝塞尔曲线（中点平滑法）彻底消除折线感
      let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const xc = (pts[i].x + pts[i + 1].x) * 0.5;
        const yc = (pts[i].y + pts[i + 1].y) * 0.5;
        d += ` Q ${pts[i].x.toFixed(2)} ${pts[i].y.toFixed(2)}, ${xc.toFixed(2)} ${yc.toFixed(2)}`;
      }
      const last = pts[pts.length - 1];
      d += ` T ${last.x.toFixed(2)} ${last.y.toFixed(2)}`;

      wavePath.setAttribute('d', d);
      waveArea.setAttribute('d', `${d} L ${w} 175 L 0 175 Z`);

      requestAnimationFrame(animateWave);
    }

    animateWave();
  }

  /* ========================================================================
     4. 今日一签（摇签 + 粒子喷发 + 签文展卷）
     ======================================================================== */
  function initFortune() {
    const tube = document.getElementById('bamboo-tube');
    const drawBtn = document.getElementById('draw-btn');
    const activeView = document.getElementById('fortune-active');

    if (!tube || !drawBtn || !activeView) return;

    function renderFortune(fortune) {
      document.getElementById('f-code').textContent = fortune.code;
      document.getElementById('f-keyword').textContent = fortune.keyword;
      document.getElementById('f-title').textContent = fortune.title;
      document.getElementById('f-chapter').textContent = `《道德经 · ${fortune.chapter}》`;
      document.getElementById('f-quote').textContent = fortune.quote;
      document.getElementById('f-message').textContent = fortune.message;
    }

    renderFortune(DATA.fortunes[0]);

    function drawNewFortune(e) {
      if (e) e.stopPropagation();
      if (state.isDrawing) return;
      state.isDrawing = true;

      tube.classList.remove('shaking');
      void tube.offsetWidth;
      tube.classList.add('shaking');

      drawBtn.disabled = true;
      drawBtn.textContent = '摇签中…';

      setTimeout(() => {
        const list = DATA.fortunes;
        let idx = Math.floor(Math.random() * list.length);
        if (list.length > 1 && idx === state.lastFortuneIndex) {
          idx = (idx + 1) % list.length;
        }
        state.lastFortuneIndex = idx;
        renderFortune(list[idx]);

        activeView.classList.remove('pop-in');
        void activeView.offsetWidth;
        activeView.classList.add('pop-in');

        if (state.burstParticles) state.burstParticles(28);

        tube.classList.remove('shaking');
        drawBtn.disabled = false;
        drawBtn.textContent = '摇一摇 · 换一支能量签';
        state.isDrawing = false;
      }, 680);
    }

    tube.addEventListener('click', drawNewFortune);
    tube.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        drawNewFortune(e);
      }
    });
    drawBtn.addEventListener('click', drawNewFortune);
  }

  /* ========================================================================
     5. 原生翻页引擎 + 每页分步动画 + 自动演播
     ======================================================================== */
  let updateNavUI = () => {};

  function initDeckEngine() {
    state.slides = Array.from(document.querySelectorAll('#deck-stage > .slide'));
    const stage = document.getElementById('deck-stage');
    const dotsWrap = document.getElementById('slide-dots');
    const counter = document.getElementById('slide-counter');
    const labelEl = document.getElementById('slide-label');
    const progressFill = document.getElementById('progress-fill');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const nextBtnText = document.getElementById('next-btn-text');
    const brandHome = document.getElementById('brand-home');
    const autoplayBtn = document.getElementById('autoplay-btn');
    const autoplayLabel = document.getElementById('autoplay-label');
    const fullscreenBtn = document.getElementById('fullscreen-btn');
    const fullscreenLabel = document.getElementById('fullscreen-label');

    // 生成底部圆点导航
    state.slides.forEach((sec, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot-btn';
      dot.title = sec.dataset.label || `第 ${idx + 1} 页`;
      dot.setAttribute('aria-label', dot.title);
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSlide(idx, idx >= state.currentSlide ? 1 : -1);
      });
      dotsWrap.appendChild(dot);
    });

    function getMaxStage(slideEl) {
      return Math.max(0, Number(slideEl.dataset.stages || 1) - 1);
    }

    function applySlideStage(slideIdx, stageIdx) {
      const slideEl = state.slides[slideIdx];
      if (!slideEl) return;

      // Slide 0: 卷首导语展开
      if (slideIdx === 0) {
        const target = slideEl.querySelector('.stage-target[data-reveal-stage="1"]');
        const cueText = document.getElementById('hero-cue-text');
        if (target) target.classList.toggle('is-revealed', stageIdx >= 1);
        if (cueText) {
          cueText.textContent =
            stageIdx >= 1
              ? '再次轻点画面，进入「壹 · 观心三态」'
              : '轻点屏幕任意处，或按空格键展开卷首导语';
        }
      }

      // Slide 1: 观心三态依次演示
      if (slideIdx === 1) {
        const key = METER_SEQUENCE[Math.min(stageIdx, METER_SEQUENCE.length - 1)];
        selectBalanceState(key, true);
      }

      // Slides 2..8: 七味处方右栏解读展开
      if (slideEl.classList.contains('slide-chapter')) {
        const prompt = slideEl.querySelector('.plate-await-prompt');
        const rightContent = slideEl.querySelector('.plate-right-content');
        const revealed = stageIdx >= 1;
        if (prompt) prompt.classList.toggle('is-hidden', revealed);
        if (rightContent) rightContent.classList.toggle('is-revealed', revealed);
      }
    }

    updateNavUI = function () {
      const total = state.slides.length;
      const cur = state.currentSlide;
      const slideEl = state.slides[cur];
      const maxStage = getMaxStage(slideEl);

      counter.textContent = `${String(cur + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      labelEl.textContent = slideEl.dataset.label || '';

      // 进度条综合当前页与页内步骤
      const subProgress = maxStage > 0 ? state.currentStage / (maxStage + 1) : 0;
      const pct = ((cur + 0.35 + subProgress * 0.65) / total) * 100;
      progressFill.style.width = `${Math.min(100, Math.max(8, pct)).toFixed(1)}%`;

      dotsWrap.querySelectorAll('.dot-btn').forEach((d, idx) => {
        d.classList.toggle('active', idx === cur);
      });

      prevBtn.disabled = cur === 0 && state.currentStage === 0;

      if (cur === total - 1 && state.currentStage >= maxStage) {
        nextBtnText.textContent = '回到卷首';
      } else if (state.currentStage < maxStage) {
        nextBtnText.textContent = cur === 1 ? '下一状态' : '展开动画';
      } else {
        nextBtnText.textContent = '下一页';
      }
    };

    function goToSlide(targetIdx, direction = 1) {
      if (targetIdx < 0 || targetIdx >= state.slides.length) return;
      if (targetIdx === state.currentSlide) return;

      const prevEl = state.slides[state.currentSlide];
      const nextEl = state.slides[targetIdx];

      // 翻页触发背景清风粒子动效
      state.windImpulse = direction > 0 ? -10 : 10;

      prevEl.classList.remove('is-active', 'from-left', 'exit-left', 'exit-right');
      prevEl.classList.add(direction > 0 ? 'exit-left' : 'exit-right');

      nextEl.classList.remove('exit-left', 'exit-right', 'from-left');
      if (direction < 0) {
        nextEl.classList.add('from-left');
        void nextEl.offsetWidth;
      }

      nextEl.classList.add('is-active');
      nextEl.classList.remove('from-left');

      state.currentSlide = targetIdx;
      state.currentStage = 0;

      // 切到新页时默认回到优雅平静的能量基线（平衡页除外）
      if (targetIdx !== 1) {
        state.energyLevel = 50;
      }

      applySlideStage(targetIdx, 0);
      updateNavUI();
    }

    function stepForward() {
      const slideEl = state.slides[state.currentSlide];
      const maxStage = getMaxStage(slideEl);

      if (state.currentStage < maxStage) {
        state.currentStage += 1;
        applySlideStage(state.currentSlide, state.currentStage);
        updateNavUI();
      } else if (state.currentSlide < state.slides.length - 1) {
        goToSlide(state.currentSlide + 1, 1);
      } else {
        // 最后一页再点回到卷首，便于循环展示
        goToSlide(0, -1);
      }
    }

    function stepBackward() {
      if (state.currentStage > 0) {
        state.currentStage -= 1;
        applySlideStage(state.currentSlide, state.currentStage);
        updateNavUI();
      } else if (state.currentSlide > 0) {
        goToSlide(state.currentSlide - 1, -1);
      }
    }

    // 点击舞台任意处自动推进动画/翻页
    stage.addEventListener('click', (e) => {
      if (e.target.closest('[data-no-advance="true"], button, a')) return;
      // 如果用户在选中复制文字则不触发翻页
      const sel = window.getSelection();
      if (sel && sel.toString().trim().length > 0) return;
      stepForward();
    });

    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      stepBackward();
    });

    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      stepForward();
    });

    brandHome.addEventListener('click', () => goToSlide(0, -1));

    // 键盘快捷键：→ / 空格 / PageDown 下一步；← / PageUp 上一步；F 全屏
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        stepForward();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        stepBackward();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      }
    });

    // 自动演播开关（每 4.8 秒自动推进一步动画或翻页）
    function setAutoplay(enabled) {
      state.autoplay = enabled;
      autoplayBtn.classList.toggle('is-on', enabled);
      autoplayLabel.textContent = enabled ? '暂停演播' : '自动演播';
      clearInterval(state.autoplayTimer);

      if (enabled) {
        showToast('已开启自动演播，将按节奏自动展开动画与翻页');
        state.autoplayTimer = setInterval(() => {
          if (state.currentSlide === state.slides.length - 1) {
            setAutoplay(false);
            showToast('全卷演播完毕');
            return;
          }
          stepForward();
        }, 4800);
      }
    }

    autoplayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setAutoplay(!state.autoplay);
    });

    // 全屏切换
    function toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    }

    fullscreenBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFullscreen();
    });

    document.addEventListener('fullscreenchange', () => {
      const isFull = Boolean(document.fullscreenElement);
      fullscreenLabel.textContent = isFull ? '退出全屏' : '全屏';
    });

    // 初始化第 0 页状态
    applySlideStage(0, 0);
    updateNavUI();
  }

  // 启动展卷
  buildChapterSlides();
  initInkCanvas();
  initBalanceView();
  initFortune();
  initDeckEngine();
})();
