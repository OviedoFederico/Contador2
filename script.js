(function () {
  "use strict";

  function setYear() {
    var yearEl = document.getElementById("year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function initNavToggle() {
    var navToggle = document.getElementById("navToggle");
    var nav = document.getElementById("site-nav");
    if (!navToggle || !nav) return;

    function setNavOpen(open) {
      nav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      nav.setAttribute("aria-hidden", open ? "false" : "true");
      document.body.classList.toggle("nav-open", open);
    }

    nav.setAttribute("aria-hidden", "true");

    navToggle.addEventListener("click", function () {
      setNavOpen(!nav.classList.contains("is-open"));
    });

    nav.querySelectorAll('a[href^="#/"]').forEach(function (link) {
      link.addEventListener("click", function () {
        setNavOpen(false);
      });
    });
  }

  function initContactForm(root) {
    var form = (root || document).getElementById("contactForm");
    if (!form || form.__bound) return;

    form.__bound = true;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      alert(
        "Formulario de demostración: conecte el envío a su servidor o servicio de formularios (Formspree, Netlify Forms, etc.)."
      );
    });
  }

  function initFaq(root) {
    var faqList = (root || document).getElementById("faq-list");
    if (!faqList || faqList.__bound) return;

    faqList.__bound = true;
    faqList.querySelectorAll(".faq__item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wasOpen = btn.getAttribute("aria-expanded") === "true";
        faqList.querySelectorAll(".faq__item").forEach(function (other) {
          other.setAttribute("aria-expanded", "false");
        });
        if (!wasOpen) {
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  var ROUTES = {
    inicio: "pages/inicio.html",
    nosotros: "pages/nosotros.html",
    servicios: "pages/servicios.html",
    clientes: "pages/clientes.html",
    testimonios: "pages/testimonios.html",
    faq: "pages/faq.html",
    contacto: "pages/contacto.html"
  };

  function getRouteFromHash() {
    var raw = window.location.hash || "";
    if (!raw || raw === "#") return "inicio";
    if (raw.indexOf("#/") !== 0) return "inicio";
    var route = raw.slice(2);
    route = route.split("?")[0].split("#")[0];
    route = route.replace(/^\/+|\/+$/g, "");
    route = decodeURIComponent(route || "");
    return ROUTES[route] ? route : "inicio";
  }

  function setActiveNav(route) {
    var nav = document.getElementById("site-nav");
    if (!nav) return;
    nav.querySelectorAll("[data-route]").forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("data-route") === route);
    });
  }

  function initDynamic(root) {
    initContactForm(root);
    initFaq(root);
  }

  function renderError(app, route) {
    app.innerHTML =
      '<section class="section"><div class="container"><h2 class="section__title">Página no encontrada</h2><p class="section__subtitle">Ruta: <strong>' +
      String(route) +
      "</strong></p><p>Use el menú para volver al inicio.</p></div></section>";
  }

  function renderLoading(app) {
    app.innerHTML =
      '<section class="section"><div class="container"><p class="section__subtitle">Cargando…</p></div></section>';
  }

  function scrollToTop() {
    window.scrollTo(0, 0);
  }

  function router() {
    var app = document.getElementById("app");
    if (!app) return;

    var route = getRouteFromHash();
    setActiveNav(route);
    renderLoading(app);

    fetch(ROUTES[route], { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.text();
      })
      .then(function (html) {
        app.innerHTML = html;
        initDynamic(document);
        scrollToTop();
      })
      .catch(function () {
        renderError(app, route);
        scrollToTop();
      });
  }

  setYear();
  initNavToggle();
  window.addEventListener("hashchange", router);
  window.addEventListener("DOMContentLoaded", function () {
    if (!window.location.hash || window.location.hash === "#") {
      window.location.hash = "#/inicio";
      return;
    }
    router();
  });
})();
