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
          (d.depTime ? '<span class="travel-airport-time">' + esc(d.depTime) + '</span>' : '') +
        '</div>' +
        '<div class="travel-flight-connector" aria-hidden="true">' +
          '<span class="travel-flight-line"></span>' +
          '<span class="travel-flight-plane">&#9992;</span>' +
          '<span class="travel-flight-line"></span>' +
        '</div>' +
        '<div class="travel-airport travel-airport-end">' +
          '<span class="travel-airport-code">' + esc(toCode) + '</span>' +
          '<span class="travel-airport-name">' + esc(toName) + '</span>' +
          (d.arrTime ? '<span class="travel-airport-time">' + esc(d.arrTime) + '</span>' : '') +
        '</div>' +
      '</div>'
    );
  }

  function renderTransferLeg(type, label, d, mode) {
    var subLegs = d.subLegs || [];
    var hub = d.transfer || {};
    var partsHtml = "";

    subLegs.forEach(function (seg, idx) {
      partsHtml +=
        '<div class="transfer-stage">' +
          '<div class="transfer-stage-meta">' +
            '<span class="transfer-stage-index">第 ' + (idx + 1) + ' 段</span>' +
            (seg.date ? '<span class="transfer-stage-date">' + esc(seg.date) + '</span>' : '') +
            (seg.carrier ? '<span class="transfer-stage-carrier">' + esc(seg.carrier) + '</span>' : '') +
          '</div>' +
          renderFlightEndpoints(seg) +
        '</div>';

      if (idx === 0 && subLegs.length > 1) {
        partsHtml +=
          '<div class="transfer-hub-node">' +
            '<span class="transfer-hub-line" aria-hidden="true"></span>' +
            '<div class="transfer-hub-pill">' +
              '<span class="transfer-hub-icon" aria-hidden="true">&#8644;</span>' +
              '<span class="transfer-hub-label">' + esc(hub.label || "转机") + '</span>' +
              (hub.code ? '<strong class="transfer-hub-code">' + esc(hub.code) + '</strong>' : '') +
              (hub.airport ? '<span class="transfer-hub-airport">' + esc(hub.airport) + '</span>' : '') +
              (hub.duration ? '<span class="transfer-hub-dur">' + esc(hub.duration) + '</span>' : '') +
            '</div>' +
            '<span class="transfer-hub-line" aria-hidden="true"></span>' +
          '</div>';
      }
    });

    return (
      '<div class="travel-leg-card is-transfer">' +
        '<div class="travel-leg-head">' +
          '<div class="travel-leg-head-left">' +
            '<span class="travel-leg-label ' + type + '">' + label + '</span>' +
            '<span class="travel-transfer-badge">转机 · ' + (subLegs.length - 1) + ' STOP</span>' +
            (d.date ? '<span class="travel-leg-date">' + esc(d.date) + '</span>' : '') +
          '</div>' +
          '<span class="travel-mode-badge">出行方式 · ' + esc(mode) + '</span>' +
        '</div>' +
        '<div class="transfer-flow">' + partsHtml + '</div>' +
      '</div>'
    );
  }

  function renderLeg(type, label, data) {
    var d = data || {};
    var mode = normalizeMode(d.mode);

    if (d.subLegs && d.subLegs.length > 1) {
      return renderTransferLeg(type, label, d, mode);
    }

    var routeHtml = (mode === "航班")
      ? renderFlightEndpoints(d)
      : '<div class="travel-leg-route">' + esc((d.from || "待补充") + " → " + (d.to || "待补充")) + '</div>';

    var fullClass = d.fullWidth ? " is-full" : "";
    return (
      '<div class="travel-leg-card' + fullClass + '">' +
        '<div class="travel-leg-head">' +
          '<div class="travel-leg-head-left">' +
            '<span class="travel-leg-label ' + type + '">' + label + '</span>' +
            (d.date ? '<span class="travel-leg-date">' + esc(d.date) + '</span>' : '') +
          '</div>' +
          '<span class="travel-mode-badge">出行方式 · ' + esc(mode) + '</span>' +
        '</div>' +
        routeHtml +
        (d.carrier ? '<div class="travel-leg-carrier">' + esc(d.carrier) + '</div>' : '') +
        (d.note ? '<div class="travel-leg-note">' + esc(d.note) + '</div>' : '') +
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

        var hasSingleFullMidway = item.midways && item.midways.length === 1 && item.midways[0].fullWidth && !(item.outbound && item.outbound.subLegs) && !(item.inbound && item.inbound.subLegs);
        var legsHtml = "";
        if (hasSingleFullMidway) {
          legsHtml += renderLeg("outbound", "去程 · Outbound", item.outbound);
          legsHtml += renderLeg("inbound", "回程 · Inbound", item.inbound);
          legsHtml += renderLeg("midway", item.midways[0].label || "当地交通", item.midways[0]);
        } else {
          legsHtml += renderLeg("outbound", "去程 · Outbound", item.outbound);
          if (item.midways && item.midways.length) {
            item.midways.forEach(function (m, idx) {
              legsHtml += renderLeg("midway", m.label || ("途中 · 0" + (idx + 1)), m);
            });
          }
          legsHtml += renderLeg("inbound", "回程 · Inbound", item.inbound);
        }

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
            '<div class="travel-legs-grid">' + legsHtml + '</div>' +
            (stopsHtml ? '<div class="travel-stops-bar"><span class="travel-stops-title">足迹</span>' + stopsHtml + '</div>' : '') +
          '</section>' +
          '<div class="travel-body-label">正文 · Journal</div>';
      }
    });
})();
