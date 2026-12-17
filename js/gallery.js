// Everbylt Construction: project gallery
// Photos are listed in gallery/gallery.json, which is rebuilt automatically
// from the folders inside gallery/ (see README).
(function () {
  var CATEGORIES = {
    "bathrooms": "Bathrooms",
    "kitchens": "Kitchens",
    "windows-doors": "Windows & Doors",
    "interiors": "Interiors",
    "aging-in-place": "Everable · Aging in Place"
  };
  // The Everable (aging-in-place) division has its own filter and is left out of "All projects".
  var DIVISION = "aging-in-place";
  function inAll(p) { return p.category !== DIVISION; }

  var grid = document.getElementById("gallery-grid");
  var filters = document.getElementById("gallery-filters");
  var empty = document.getElementById("gallery-empty");
  var lb = document.getElementById("lightbox");
  var lbImg = lb.querySelector("img");
  var lbCap = lb.querySelector("figcaption");

  var photos = [];
  var visible = [];
  var current = 0;
  var lastFocus = null;

  function label(cat) {
    return CATEGORIES[cat] || cat.replace(/[-_]+/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function render(cat) {
    visible = cat === "all" ? photos.filter(inAll) : photos.filter(function (p) { return p.category === cat; });
    grid.innerHTML = "";
    visible.forEach(function (p, i) {
      var b = document.createElement("button");
      b.className = "gallery-item";
      b.type = "button";
      b.setAttribute("aria-label", "View larger: " + p.caption);
      var img = document.createElement("img");
      img.src = p.src;
      img.alt = p.caption;
      img.loading = "lazy";
      img.decoding = "async";
      var tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = label(p.category);
      b.appendChild(img);
      b.appendChild(tag);
      b.addEventListener("click", function () { open(i); });
      grid.appendChild(b);
    });
    filters.querySelectorAll("button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.dataset.cat === cat ? "true" : "false");
    });
  }

  function buildFilters() {
    var counts = {};
    photos.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
    var cats = Object.keys(CATEGORIES).filter(function (c) { return counts[c]; })
      .concat(Object.keys(counts).filter(function (c) { return !CATEGORIES[c]; }));
    if (cats.length < 2) return;
    [["all", "All projects", photos.filter(inAll).length]].concat(cats.map(function (c) { return [c, label(c), counts[c]]; }))
      .forEach(function (f) {
        var b = document.createElement("button");
        b.type = "button";
        b.dataset.cat = f[0];
        b.innerHTML = "";
        b.appendChild(document.createTextNode(f[1]));
        var n = document.createElement("span");
        n.className = "count";
        n.textContent = "(" + f[2] + ")";
        b.appendChild(n);
        b.addEventListener("click", function () { render(f[0]); });
        filters.appendChild(b);
      });
  }

  function show(i) {
    current = (i + visible.length) % visible.length;
    var p = visible[current];
    lbImg.src = p.src;
    lbImg.alt = p.caption;
    lbCap.textContent = p.caption + " · " + label(p.category);
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
    lb.querySelector(".lb-close").focus();
  }
  function close() {
    lb.classList.remove("open");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });

  // Swipe on phones
  var startX = null;
  lb.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });

  function buildBeforeAfter(pairs) {
    var wrap = document.getElementById("ba-grid");
    pairs.forEach(function (p) {
      var card = document.createElement("figure");
      card.className = "ba-card";
      card.style.margin = "0";
      card.innerHTML =
        '<div class="ba">' +
        '<img class="ba-after" alt="" loading="lazy">' +
        '<img class="ba-before" alt="" loading="lazy">' +
        '<span class="ba-line"></span>' +
        '<span class="ba-label b">Before</span><span class="ba-label a">After</span>' +
        '<input type="range" min="0" max="100" value="50">' +
        "</div><figcaption><h3></h3></figcaption>";
      var imgs = card.querySelectorAll("img");
      imgs[0].src = p.after;
      imgs[0].alt = p.title + ", after";
      imgs[1].src = p.before;
      imgs[1].alt = p.title + ", before";
      card.querySelector("input").setAttribute("aria-label", "Compare before and after: " + p.title);
      card.querySelector("h3").textContent = p.title;
      wrap.appendChild(card);
    });
    document.getElementById("ba-section").hidden = false;
    if (window.initBeforeAfter) window.initBeforeAfter(wrap);
  }

  fetch("gallery/gallery.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .catch(function () { return {}; })
    .then(function (data) {
      if (Array.isArray(data)) data = { photos: data };
      var pairs = data.beforeAfter || [];
      photos = data.photos || [];
      if (pairs.length) buildBeforeAfter(pairs);
      if (!photos.length && !pairs.length) { empty.hidden = false; return; }
      buildFilters();
      var want = new URLSearchParams(location.search).get("cat");
      render(want && photos.some(function (p) { return p.category === want; }) ? want : "all");
      if (want) document.getElementById("gallery-filters").scrollIntoView();
    });
})();
