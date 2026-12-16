(function () {
  // ── Load shared header & footer ──
  const headerEl = document.getElementById("header");
  const footerEl = document.getElementById("footer");

  if (headerEl) {
    fetch("/Persoal/components/header.html?v=56")
      .then(function (r) { return r.text(); })
      .then(function (h) { headerEl.innerHTML = h; });
  }

  if (footerEl) {
    fetch("/Persoal/components/footer.html?v=56")
      .then(function (r) { return r.text(); })
      .then(function (h) {
        footerEl.innerHTML = h;
        observeStaggerItems();
      });
  }

  // ── Navigation initialization ──
  let navEl;
  const obs = new MutationObserver(function () {
    navEl = document.querySelector(".site-nav");
    if (navEl) {
      obs.disconnect();
      initNav();
    }
  });
  obs.observe(document.body, { childList: true, subtree: true });

  function initNav() {
    var lastScrollY = 0;
    var tickingNav = false;

    window.addEventListener("scroll", function () {
      if (!tickingNav) {
        requestAnimationFrame(function () {
          var currentY = window.scrollY;
          if (currentY > 70) {
            navEl.classList.add("scrolled");
            navEl.classList.toggle("nav-hidden", currentY > lastScrollY && currentY > 140);
          } else {
            navEl.classList.remove("nav-hidden");
            navEl.classList.remove("scrolled");
          }
          lastScrollY = currentY;
          tickingNav = false;
        });
        tickingNav = true;
      }
    });

    var toggle = document.getElementById("navToggle");
    var links = document.getElementById("navLinks");
    if (toggle && links) {
      toggle.addEventListener("click", function () { links.classList.toggle("open"); });
      document.addEventListener("click", function (e) {
        if (!toggle.contains(e.target) && !links.contains(e.target)) links.classList.remove("open");
      });
    }

    // AI dropdown
    var aiToggle = document.getElementById("aiToggle");
    var aiPanel = document.getElementById("aiPanel");
    var settingsToggle = document.getElementById("settingsToggle");
    var settingsPanel = document.getElementById("settingsPanel");

    if (aiToggle && aiPanel) {
      aiToggle.addEventListener("click", function (e) {
        e.stopPropagation();
        aiPanel.classList.toggle("open");
        if (settingsPanel) settingsPanel.classList.remove("open");
      });
      document.addEventListener("click", function (e) {
        if (!aiPanel.contains(e.target) && e.target !== aiToggle) aiPanel.classList.remove("open");
      });
    }

    // Settings panel
    if (settingsToggle && settingsPanel) {
      settingsToggle.addEventListener("click", function (e) {
        e.stopPropagation();
        settingsPanel.classList.toggle("open");
        if (aiPanel) aiPanel.classList.remove("open");
      });
      document.addEventListener("click", function (e) {
        if (!settingsPanel.contains(e.target) && e.target !== settingsToggle) settingsPanel.classList.remove("open");
      });
      settingsPanel.querySelectorAll(".settings-option").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var group = this.parentElement;
          var key = group.dataset.key;
          var val = this.dataset.value;
          group.querySelectorAll(".settings-option").forEach(function (b) { b.classList.remove("active"); });
          this.classList.add("active");
          applySetting(key, val);
        });
      });
      syncSettingsUI();
    }

    // Highlight active nav link
    var path = window.location.pathname;
    navEl.querySelectorAll(".nav-links a[href]").forEach(function (a) {
      var href = a.getAttribute("href");
      if (href && href.indexOf("/Persoal/") === 0 && href !== "/Persoal/") {
        if (path.indexOf(href) === 0) a.classList.add("active");
      }
    });
  }

  // ── Settings engine ──
  function applySetting(key, val) {
    document.documentElement.setAttribute("data-" + key, val);
    try { localStorage.setItem("site_" + key, val); } catch (_) {}
  }

  function syncSettingsUI() {
    var panel = document.getElementById("settingsPanel");
    if (!panel) return;
    ["theme", "font", "fsize", "width"].forEach(function (key) {
      var saved;
      try { saved = localStorage.getItem("site_" + key); } catch (_) {}
      if (!saved) return;
      var group = panel.querySelector('.settings-options[data-key="' + key + '"]');
      if (group) {
        group.querySelectorAll(".settings-option").forEach(function (b) {
          b.classList.toggle("active", b.dataset.value === saved);
        });
      }
    });
  }

  (function restoreSettings() {
    ["theme", "font", "fsize", "width"].forEach(function (key) {
      var saved;
      try { saved = localStorage.getItem("site_" + key); } catch (_) {}
      if (saved) document.documentElement.setAttribute("data-" + key, saved);
    });
    syncSettingsUI();
  })();

  // ── Time-based greeting ──
  (function setGreeting() {
    var el = document.getElementById("timeGreeting");
    if (!el) return;
    var h = new Date().getHours();
    var msg;
    if (h < 6)       msg = "夜深了，请注意休息";
    else if (h < 9)  msg = "早上好，新的一天";
    else if (h < 12) msg = "上午好，专注当下";
    else if (h < 14) msg = "中午好，记得小憩片刻";
    else if (h < 18) msg = "下午好，喝杯茶继续前进";
    else if (h < 22) msg = "晚上好，享受属于自己的时间";
    else             msg = "夜深了，请注意休息";
    el.textContent = msg;
  })();

  // ── About modal ──
  (function createAboutModal() {
    var aboutModal = document.createElement("div");
    aboutModal.className = "modal-overlay";
    aboutModal.id = "aboutModal";
    aboutModal.innerHTML =
      '<div class="modal">' +
        '<button class="modal-close" id="aboutModalClose" type="button" aria-label="Close">&times;</button>' +
        '<p class="section-label">About</p>' +
        '<h2 class="section-title">关于我</h2>' +
        '<div class="about-text">' +
          '<p>你好，我是 Litianyi，一名对计算机技术与 AI 工程实践充满热情的开发者。</p>' +
          '<p>这里记录我的技术思考、旅途见闻与独立网页作品。欢迎交流想法或建议。</p>' +
          '<ul class="contact-list">' +
            '<li><span class="contact-label">Phone</span>18688107446</li>' +
            '<li><span class="contact-label">QQ Mail</span>2375141447@qq.com</li>' +
            '<li><span class="contact-label">Gmail</span>lty2375141447@gmail.com</li>' +
          '</ul>' +
        '</div>' +
      '</div>';
    document.body.appendChild(aboutModal);

    function closeModal() { aboutModal.classList.remove("open"); }
    document.getElementById("aboutModalClose").addEventListener("click", closeModal);
    aboutModal.addEventListener("click", function (e) { if (e.target === aboutModal) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

    document.addEventListener("click", function (e) {
      var t = e.target.closest(".about-nav-link, #aboutTrigger");
      if (t) {
        e.preventDefault();
        aboutModal.classList.add("open");
      }
    });
  })();

  // ── Like & Favorite ──
  (function postActions() {
    var btns = document.querySelectorAll(".post-action");
    if (!btns.length) return;
    btns.forEach(function (btn) {
      var slug = btn.dataset.slug;
      var action = btn.dataset.action;
      var countEl = btn.querySelector(".post-action-count");

      if (action === "like") {
        var liked;
        try { liked = localStorage.getItem("liked_" + slug); } catch (_) {}
        if (liked) btn.classList.add("liked");
        var count;
        try { count = parseInt(localStorage.getItem("likes_" + slug), 10) || 0; } catch (_) { count = 0; }
        if (countEl) countEl.textContent = count || "";
      }
      if (action === "fav") {
        var faved;
        try { faved = localStorage.getItem("faved_" + slug); } catch (_) {}
        if (faved) btn.classList.add("favorited");
      }

      btn.addEventListener("click", function () {
        if (action === "like") {
          var isLiked = btn.classList.toggle("liked");
          try { localStorage.setItem("liked_" + slug, isLiked ? "1" : ""); } catch (_) {}
          var nextCount;
          try { nextCount = (parseInt(localStorage.getItem("likes_" + slug), 10) || 0) + (isLiked ? 1 : -1); } catch (_) { nextCount = 0; }
          if (nextCount < 0) nextCount = 0;
          try { localStorage.setItem("likes_" + slug, nextCount); } catch (_) {}
          if (countEl) countEl.textContent = nextCount || "";
        }
        if (action === "fav") {
          var isFaved = btn.classList.toggle("favorited");
          try { localStorage.setItem("faved_" + slug, isFaved ? "1" : ""); } catch (_) {}
        }
      });
    });
  })();

  // ── Reveal observers ──
  var fadeObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("visible"); });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );
  document.querySelectorAll(".fade-in").forEach(function (el) { fadeObserver.observe(el); });

  var staggerObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var delay = parseInt(entry.target.dataset.delay, 10) || 0;
          setTimeout(function () { entry.target.classList.add("visible"); }, delay);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
  );

  function observeStaggerItems() {
    document.querySelectorAll(".stagger-item:not(.stagger-observed)").forEach(function (el) {
      el.classList.add("stagger-observed");
      staggerObserver.observe(el);
    });
  }
  observeStaggerItems();

  // ── Scroll reading progress bar ──
  (function initScrollProgress() {
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    document.body.appendChild(bar);
    var ticking = false;
    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct + "%";
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  })();

  // ── Card cursor spotlight ──
  function bindSpotlights() {
    var selector = ".hero-index-card, .blog-card, .blog-featured-card, .travel-card, .project-showcase, .about-card, .about-meta-card";
    document.querySelectorAll(selector).forEach(function (card) {
      if (card.dataset.spotBound) return;
      card.dataset.spotBound = "1";
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }
  bindSpotlights();

  // ── Isolated Flowing Light Ribbons & Luminous Particles Canvas ──
  (function initFlowParticles() {
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var canvas = document.createElement("canvas");
      canvas.id = "ambientCanvas";
      canvas.className = "ambient-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.insertBefore(canvas, document.body.firstChild);

      var ctx = canvas.getContext("2d");
      if (!ctx) return;

      var w = 0, h = 0, dpr = 1;
      var particles = [];
      var mouse = { x: -9999, y: -9999, active: false };
      var rafId = null;
      var t = 0;

      function isLight() {
        return document.documentElement.getAttribute("data-theme") === "light";
      }

      function getPalette() {
        if (isLight()) {
          return {
            colors: [
              [184, 93, 25],
              [47, 125, 93],
              [65, 105, 195]
            ],
            particleAlpha: 0.42,
            lineAlpha: 0.12,
            ribbonAlpha: 0.08
          };
        }
        return {
          colors: [
            [232, 162, 101],
            [104, 194, 158],
            [136, 178, 255]
          ],
          particleAlpha: 0.72,
          lineAlpha: 0.16,
          ribbonAlpha: 0.11
        };
      }

      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        var targetCount = Math.max(36, Math.min(72, Math.floor((w * h) / 22000)));
        while (particles.length < targetCount) {
          particles.push(createParticle(true));
        }
        if (particles.length > targetCount) {
          particles.length = targetCount;
        }
      }

      function createParticle(randomPos) {
        return {
          x: randomPos ? Math.random() * w : -20,
          y: Math.random() * h,
          vx: 0.18 + Math.random() * 0.42,
          vy: (Math.random() - 0.5) * 0.28,
          r: 1.1 + Math.random() * 2.1,
          phase: Math.random() * Math.PI * 2,
          pulseSpeed: 0.012 + Math.random() * 0.02,
          colorIdx: Math.floor(Math.random() * 3)
        };
      }

      function drawRibbons(pal) {
        for (var r = 0; r < 3; r++) {
          var c = pal.colors[r];
          var baseY = h * (0.24 + r * 0.27);
          var amp = 34 + r * 14;
          var freq = 0.0022 + r * 0.0005;
          var speed = t * (0.007 + r * 0.0025);

          ctx.beginPath();
          for (var x = -20; x <= w + 20; x += 28) {
            var y = baseY +
              Math.sin(x * freq + speed) * amp +
              Math.cos(x * freq * 1.7 - speed * 0.8) * (amp * 0.45);
            if (x === -20) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          var grad = ctx.createLinearGradient(0, baseY - amp, w, baseY + amp);
          grad.addColorStop(0, "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0)");
          grad.addColorStop(0.28, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + pal.ribbonAlpha + ")");
          grad.addColorStop(0.72, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (pal.ribbonAlpha * 1.25) + ")");
          grad.addColorStop(1, "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0)");

          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.2 - r * 0.35;
          ctx.stroke();
        }
      }

      function frame() {
        t += 1;
        ctx.clearRect(0, 0, w, h);
        var pal = getPalette();

        drawRibbons(pal);

        var linkDist = 128;
        var mouseDist = 170;

        for (var i = 0; i < particles.length; i++) {
          var p = particles[i];
          p.phase += p.pulseSpeed;
          p.x += p.vx;
          p.y += p.vy + Math.sin(t * 0.008 + p.phase) * 0.14;

          if (mouse.active) {
            var dxm = mouse.x - p.x;
            var dym = mouse.y - p.y;
            var dm = Math.sqrt(dxm * dxm + dym * dym);
            if (dm < mouseDist && dm > 1) {
              var pull = (1 - dm / mouseDist) * 0.018;
              p.x += dxm * pull;
              p.y += dym * pull;
            }
          }

          if (p.x > w + 30) { p.x = -20; p.y = Math.random() * h; }
          if (p.y < -30) p.y = h + 20;
          if (p.y > h + 30) p.y = -20;

          var c = pal.colors[p.colorIdx];
          var glow = 0.55 + 0.45 * Math.sin(p.phase);
          var alpha = pal.particleAlpha * glow;

          // Soft halo
          var halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5.2);
          halo.addColorStop(0, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (alpha * 0.55) + ")");
          halo.addColorStop(1, "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 5.2, 0, Math.PI * 2);
          ctx.fill();

          // Bright core
          ctx.fillStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + alpha + ")";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          // Subtle luminous links to nearby particles
          for (var j = i + 1; j < particles.length; j++) {
            var q = particles[j];
            var dx = p.x - q.x;
            var dy = p.y - q.y;
            var d2 = dx * dx + dy * dy;
            if (d2 < linkDist * linkDist) {
              var ratio = 1 - Math.sqrt(d2) / linkDist;
              ctx.strokeStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (ratio * pal.lineAlpha) + ")";
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }

        rafId = requestAnimationFrame(frame);
      }

      window.addEventListener("resize", resize, { passive: true });
      window.addEventListener("mousemove", function (e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
      }, { passive: true });
      window.addEventListener("mouseleave", function () {
        mouse.active = false;
      }, { passive: true });

      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        } else if (!rafId) {
          rafId = requestAnimationFrame(frame);
        }
      });

      resize();
      rafId = requestAnimationFrame(frame);
    } catch (_) {}
  })();

  // ── Travel card template builder (shared by Homepage & /travel/) ──
  function formatMiniLeg(leg) {
    if (!leg) return "待补充";
    var mode = leg.mode || "其他";
    if (mode === "航班") {
      var fromPart = (leg.fromCode ? '<strong class="mini-iata">' + leg.fromCode + '</strong> ' : '') + (leg.from || "");
      var toPart = (leg.toCode ? '<strong class="mini-iata">' + leg.toCode + '</strong> ' : '') + (leg.to || "");
      return '<span class="mini-mode">' + mode + '</span> ' + fromPart + ' → ' + toPart;
    }
    return '<span class="mini-mode">' + mode + '</span> ' + (leg.from || "待补充") + ' → ' + (leg.to || "待补充");
  }

  function renderTravelCard(t, index) {
    var outHtml = formatMiniLeg(t.outbound);
    var inHtml = formatMiniLeg(t.inbound);
    var stopsHtml = (t.stops || []).map(function (s) {
      return '<span class="travel-stop-chip">' + s + '</span>';
    }).join("");

    return (
      '<a class="travel-card stagger-item" data-delay="' + (index * 80) + '" href="' + t.url + '">' +
        '<div class="travel-card-top">' +
          '<span class="travel-loc-badge">' + (t.flag ? t.flag + ' ' : '') + t.location + '</span>' +
          '<span class="travel-card-date">' + t.date + '</span>' +
        '</div>' +
        '<h3>' + t.title + '</h3>' +
        '<div class="travel-route-mini">' +
          '<div class="travel-route-row"><span class="travel-route-pill out">去程</span><span>' + outHtml + '</span></div>' +
          '<div class="travel-route-row"><span class="travel-route-pill in">回程</span><span>' + inHtml + '</span></div>' +
        '</div>' +
        '<p class="travel-card-summary">' + t.summary + '</p>' +
        (stopsHtml ? '<div class="travel-card-stops">' + stopsHtml + '</div>' : '') +
      '</a>'
    );
  }

  // ── Blog preview on homepage + stats ──
  var previewEl = document.getElementById("blogPreview");
  var statPostsEl = document.getElementById("statPosts");
  if (previewEl || statPostsEl) {
    fetch("/Persoal/blog/posts.json?v=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (posts) {
        if (statPostsEl) statPostsEl.textContent = posts.length;
        if (previewEl) {
          var recent = posts.slice(0, 3);
          previewEl.innerHTML = recent.map(function (p, i) {
            return (
              '<a class="blog-card stagger-item" href="' + p.url + '" data-delay="' + (i * 90) + '">' +
                '<div class="blog-card-date">' + p.date + (p.time ? " · " + p.time : "") + '</div>' +
                '<h3>' + p.title + '</h3>' +
                '<p>' + p.summary + '</p>' +
                '<span class="blog-card-more">阅读全文 →</span>' +
              '</a>'
            );
          }).join("");
          observeStaggerItems();
          bindSpotlights();
        }
      })
      .catch(function () {
        if (previewEl) previewEl.innerHTML = '<p class="empty-state">还没有文章，敬请期待。</p>';
      });
  }

  // ── Travel preview on homepage + stats ──
  var travelPreviewEl = document.getElementById("travelPreview");
  var statTravelsEl = document.getElementById("statTravels");
  if (travelPreviewEl || statTravelsEl) {
    fetch("/Persoal/travel/travels.json?v=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (travels) {
        if (statTravelsEl) statTravelsEl.textContent = travels.length;
        if (travelPreviewEl) {
          travelPreviewEl.innerHTML = travels.slice(0, 3).map(renderTravelCard).join("");
          observeStaggerItems();
          bindSpotlights();
        }
      })
      .catch(function () {
        if (travelPreviewEl) travelPreviewEl.innerHTML = '<p class="empty-state">还没有旅行记录，敬请期待。</p>';
      });
  }

  // ── Blog list page ──
  var blogListEl = document.getElementById("blogList");
  if (blogListEl) {
    fetch("/Persoal/blog/posts.json?v=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (posts) {
        if (!posts.length) {
          blogListEl.innerHTML = '<p class="empty-state">还没有文章，敬请期待。</p>';
          return;
        }
        var lead = posts[0];
        var rest = posts.slice(1);
        var h = '';
        if (lead) {
          h += '<div class="blog-featured stagger-item" data-delay="0">' +
            '<a class="blog-featured-card" href="' + lead.url + '">' +
              '<div class="blog-featured-date">' + lead.date + (lead.time ? " · " + lead.time : "") + ' · LATEST</div>' +
              '<h2>' + lead.title + '</h2>' +
              '<p>' + lead.summary + '</p>' +
              '<span class="blog-featured-cta">阅读全文 →</span>' +
            '</a></div>';
        }
        if (rest.length > 0) {
          h += '<div class="blog-grid">';
          rest.forEach(function (p, i) {
            h += '<a class="blog-card stagger-item" data-delay="' + (i * 80) + '" href="' + p.url + '">' +
              '<div class="blog-card-date">' + p.date + (p.time ? " · " + p.time : "") + '</div>' +
              '<h3>' + p.title + '</h3>' +
              '<p>' + p.summary + '</p>' +
              '<span class="blog-card-more">阅读全文 →</span>' +
            '</a>';
          });
          h += '</div>';
        }
        blogListEl.innerHTML = h;
        observeStaggerItems();
        bindSpotlights();
      })
      .catch(function () {
        blogListEl.innerHTML = '<p class="empty-state">加载失败，请稍后重试。</p>';
      });
  }

  // ── Travel list page ──
  var travelListEl = document.getElementById("travelList");
  if (travelListEl) {
    fetch("/Persoal/travel/travels.json?v=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (travels) {
        if (!travels.length) {
          travelListEl.innerHTML = '<p class="empty-state">还没有旅行记录，敬请期待。</p>';
          return;
        }
        travelListEl.innerHTML = travels.map(renderTravelCard).join("");
        observeStaggerItems();
        bindSpotlights();
      })
      .catch(function () {
        travelListEl.innerHTML = '<p class="empty-state">加载失败，请稍后重试。</p>';
      });
  }
})();
