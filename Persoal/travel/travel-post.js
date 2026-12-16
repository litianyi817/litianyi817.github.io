(function () {
  var article = document.querySelector(".travel-post[data-travel-slug]");
  if (!article) return;

  var slug = article.getAttribute("data-travel-slug");
  var headerSlot = document.getElementById("travelHeader");
  var sheetSlot = document.getElementById("travelSheet");

  var ALLOWED_MODES = ["航班", "轨道交通", "汽车", "轮渡", "其他"];

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeMode(mode) {
    return ALLOWED_MODES.indexOf(mode) !== -1 ? mode : "其他";
  }

  function renderFlightEndpoints(d) {
    var fromCode = d.fromCode || "---";
    var toCode = d.toCode || "---";
    var fromName = d.from || "出发机场";
    var toName = d.to || "到达机场";
    return (
      '<div class="travel-flight-route">' +
        '<div class="travel-airport">' +
          '<span class="travel-airport-code">' + esc(fromCode) + '</span>' +
          '<span class="travel-airport-name">' + esc(fromName) + '</span>' +
        '</div>' +
        '<div class="travel-flight-connector" aria-hidden="true">' +
          '<span class="travel-flight-line"></span>' +
          '<span class="travel-flight-plane">&#9992;</span>' +
          '<span class="travel-flight-line"></span>' +
        '</div>' +
        '<div class="travel-airport travel-airport-end">' +
          '<span class="travel-airport-code">' + esc(toCode) + '</span>' +
          '<span class="travel-airport-name">' + esc(toName) + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderLeg(type, label, data) {
    var d = data || {};
    var mode = normalizeMode(d.mode);
    var routeHtml = (mode === "航班")
      ? renderFlightEndpoints(d)
      : '<div class="travel-leg-route">' + esc((d.from || "待补充") + " → " + (d.to || "待补充")) + '</div>';

    return (
      '<div class="travel-leg-card">' +
        '<div class="travel-leg-head">' +
          '<span class="travel-leg-label ' + type + '">' + label + '</span>' +
          '<span class="travel-mode-badge">出行方式 · ' + esc(mode) + '</span>' +
        '</div>' +
        routeHtml +
        (d.carrier ? '<div class="travel-leg-carrier">' + esc(d.carrier) + '</div>' : '') +
        (d.note ? '<div class="travel-leg-note">' + esc(d.note) + '</div>' : '') +
      '</div>'
    );
  }

  function renderSegments(segments) {
    if (!segments || !segments.length) return "";
    var rows = segments.map(function (seg) {
      return (
        '<div class="travel-seg-row">' +
          '<span class="travel-seg-date">' + esc(seg.date) + '</span>' +
          '<span class="travel-seg-route">' +
            '<strong class="travel-seg-code">' + esc(seg.fromCode) + '</strong> ' +
            '<span class="travel-seg-name">' + esc(seg.from) + '</span>' +
            '<span class="travel-seg-time">(' + esc(seg.depTime) + ')</span>' +
            ' <span class="travel-seg-arrow">→</span> ' +
            '<strong class="travel-seg-code">' + esc(seg.toCode) + '</strong> ' +
            '<span class="travel-seg-name">' + esc(seg.to) + '</span>' +
            '<span class="travel-seg-time">(' + esc(seg.arrTime) + ')</span>' +
          '</span>' +
          '<span class="travel-seg-carrier">' + esc(seg.carrier) + '</span>' +
        '</div>'
      );
    }).join("");
    return (
      '<div class="travel-segments">' +
        '<div class="travel-segments-head">' +
          '<span class="travel-stops-title">全程航段 · Flight Log</span>' +
          '<span class="travel-seg-count">' + segments.length + ' 段</span>' +
        '</div>' +
        '<div class="travel-segments-list">' + rows + '</div>' +
      '</div>'
    );
  }

  fetch("/Persoal/travel/travels.json?v=" + Date.now())
    .then(function (r) { return r.json(); })
    .then(function (list) {
      var item = null;
      for (var i = 0; i < list.length; i++) {
        if (list[i].slug === slug) {
          item = list[i];
          break;
        }
      }
      if (!item) return;

      if (headerSlot) {
        var tagsHtml = (item.tags || []).map(function (t) {
          return '<span class="post-tag travel-tag">' + esc(t) + '</span>';
        }).join("");
        headerSlot.innerHTML =
          '<time>' + esc(item.date) + (item.duration ? ' &nbsp;&middot;&nbsp; ' + esc(item.duration) : '') + '</time>' +
          '<h1>' + esc(item.title) + '</h1>' +
          '<div class="post-tags">' + tagsHtml + '</div>';
      }

      if (sheetSlot) {
        var stopsHtml = (item.stops || []).map(function (s) {
          return '<span class="travel-stop-node">' + esc(s) + '</span>';
        }).join("");

        sheetSlot.innerHTML =
          '<section class="travel-sheet" aria-label="出行方式与行程概览">' +
            '<div class="travel-dest-bar">' +
              '<div class="travel-dest-left">' +
                (item.flag ? '<span class="travel-dest-flag">' + esc(item.flag) + '</span>' : '') +
                '<div>' +
                  '<span class="travel-dest-name">' + esc(item.location) + '</span>' +
                  (item.subtitle ? '<span class="travel-dest-sub">' + esc(item.subtitle) + '</span>' : '') +
                '</div>' +
              '</div>' +
              (item.duration ? '<span class="travel-duration-pill">' + esc(item.duration) + '</span>' : '') +
            '</div>' +
            '<div class="travel-legs-grid">' +
              renderLeg("outbound", "去程 · Outbound", item.outbound) +
              renderLeg("inbound", "回程 · Inbound", item.inbound) +
            '</div>' +
            renderSegments(item.segments) +
            (stopsHtml ? '<div class="travel-stops-bar"><span class="travel-stops-title">足迹</span>' + stopsHtml + '</div>' : '') +
          '</section>' +
          '<div class="travel-body-label">正文 · Journal</div>';
      }
    });
})();
