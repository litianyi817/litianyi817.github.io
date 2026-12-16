(function () {
  var article = document.querySelector(".travel-post[data-travel-slug]");
  if (!article) return;

  var slug = article.getAttribute("data-travel-slug");
  var headerSlot = document.getElementById("travelHeader");
  var sheetSlot = document.getElementById("travelSheet");

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderLeg(type, label, data) {
    var d = data || {};
    var route = (d.from || "待补充") + " → " + (d.to || "待补充");
    return (
      '<div class="travel-leg-card">' +
        '<div class="travel-leg-head">' +
          '<span class="travel-leg-label ' + type + '">' + label + '</span>' +
          (d.mode ? '<span class="travel-leg-mode">' + esc(d.mode) + '</span>' : '') +
        '</div>' +
        '<div class="travel-leg-route">' + esc(route) + '</div>' +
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

        sheetSlot.innerHTML =
          '<section class="travel-sheet" aria-label="行程概览">' +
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
            (stopsHtml ? '<div class="travel-stops-bar"><span class="travel-stops-title">足迹</span>' + stopsHtml + '</div>' : '') +
          '</section>' +
          '<div class="travel-body-label">正文 · Journal</div>';
      }
    });
})();
