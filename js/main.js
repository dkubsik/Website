// Everable Construction: shared site behavior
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

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Contact form
  var form = document.getElementById("contact-form");
  if (!form) return;

  // Pre-check a service when arriving from e.g. contact.html?service=aging
  var wanted = new URLSearchParams(location.search).get("service");
  if (wanted) {
    var box = form.querySelector('input[data-key="' + wanted + '"]');
    if (box) box.checked = true;
  }

  var status = document.getElementById("form-status");
  function show(kind, msg) {
    status.className = "form-status " + kind;
    status.textContent = msg;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.action.indexOf("YOUR_FORM_ID") !== -1) {
      show("err", "This form isn't connected yet. Please call us in the meantime. (Site owner: see README to set up the form.)");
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
        show("err", "Sorry, something went wrong sending your message. Please call us instead.");
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = "Send my request";
      });
  });
})();
