(function () {
  // ── Load shared header & footer ──
  const headerEl = document.getElementById("header");
  const footerEl = document.getElementById("footer");

  if (headerEl) {
    fetch("/Persoal/components/header.html?v=55")
      .then(function (r) { return r.text(); })
      .then(function (h) { headerEl.innerHTML = h; });
  }

  if (footerEl) {
    fetch("/Persoal/components/footer.html?v=55")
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
