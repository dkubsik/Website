// Everbylt Construction: shared site behavior
(function () {
  // Mobile menu
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  // Everable dropdown: opens on click/tap or keyboard; closes on outside click or Escape
  document.querySelectorAll(".has-sub").forEach(function (item) {
    var btn = item.querySelector(".sub-toggle");
    var setOpen = function (open) {
      item.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    };
    var hoverOpenedAt = 0;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      // If hovering just opened it, a click right after should keep it open
      if (Date.now() - hoverOpenedAt < 600) { setOpen(true); return; }
      setOpen(!item.classList.contains("open"));
    });
    document.addEventListener("click", function (e) {
      if (!item.contains(e.target)) setOpen(false);
    });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { setOpen(false); btn.focus(); }
    });
    // Hover to open on desktop mice
    if (window.matchMedia("(hover: hover) and (min-width: 901px)").matches) {
      item.addEventListener("mouseenter", function () { hoverOpenedAt = Date.now(); setOpen(true); });
      item.addEventListener("mouseleave", function () { setOpen(false); });
    }
  });

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Before / after sliders: any element with class "ba" containing a range input
  window.initBeforeAfter = function (root) {
    (root || document).querySelectorAll(".ba").forEach(function (ba) {
      var range = ba.querySelector("input[type=range]");
      if (!range || range.dataset.ready) return;
      range.dataset.ready = "1";
      var set = function () { ba.style.setProperty("--pos", range.value + "%"); };
      range.addEventListener("input", set);
      // Drag anywhere on the photo (mouse, finger or pen)
      var dragging = false;
      var move = function (e) {
        var r = ba.getBoundingClientRect();
        var pct = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
        range.value = pct;
        set();
      };
      ba.addEventListener("pointerdown", function (e) {
        dragging = true;
        ba.setPointerCapture(e.pointerId);
        move(e);
      });
      ba.addEventListener("pointermove", function (e) { if (dragging) move(e); });
      ["pointerup", "pointercancel"].forEach(function (t) {
        ba.addEventListener(t, function () { dragging = false; });
      });
      set();
    });
  };
  window.initBeforeAfter();

  // Contact form
  var form = document.getElementById("contact-form");
  if (!form) return;

  // Pre-check a service when arriving from e.g. contact.html?service=aging
  var wanted = new URLSearchParams(location.search).get("service");
  if (wanted) {
    var box = form.querySelector('input[data-key="' + wanted + '"]');
    if (box) box.checked = true;
  }

  var CONTACT_EMAIL = "contact@everbylt.com";
  var status = document.getElementById("form-status");
  function show(kind, msg) {
    status.className = "form-status " + kind;
    status.textContent = msg;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    // No Formspree form set up yet: open the visitor's email app with the request filled in.
    if (form.action.indexOf("YOUR_FORM_ID") !== -1) {
      var d = new FormData(form);
      var lines = [
        "Name: " + (d.get("name") || ""),
        "Phone: " + (d.get("phone") || ""),
        "Email: " + (d.get("email") || ""),
        "Town / ZIP: " + (d.get("town") || ""),
        "Interested in: " + d.getAll("service").join(", "),
        "Best way to reach me: " + (d.get("contact_preference") || ""),
        "",
        d.get("message") || ""
      ];
      location.href = "mailto:" + CONTACT_EMAIL +
        "?subject=" + encodeURIComponent("Estimate request from " + (d.get("name") || "website")) +
        "&body=" + encodeURIComponent(lines.join("\n"));
      show("ok", "Your email app should open with your request filled in. Just press Send. If nothing opens, email us at " + CONTACT_EMAIL + ".");
      return;
    }
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = "Sending…";
    fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" }
    })
      .then(function (r) {
        if (!r.ok) throw new Error();
        form.reset();
        show("ok", "Thank you! We received your request and will be in touch within one business day.");
      })
      .catch(function () {
        show("err", "Sorry, something went wrong sending your message. Please email us at " + CONTACT_EMAIL + " instead.");
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = "Send my request";
      });
  });
})();
