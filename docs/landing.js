// Set this to your GitHub repository URL before publishing.
const CONFIG = {
  repo: "https://github.com/Nocode-Nikhil-lohia/call-control"
};

(function () {
  var base = new URL("./", window.location.href).href;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Repo links
  document.querySelectorAll("[data-repo]").forEach(function (a) {
    a.href = CONFIG.repo;
    a.target = "_blank";
    a.rel = "noreferrer";
  });
  document.querySelectorAll("[data-repo-readme]").forEach(function (a) {
    a.href = CONFIG.repo + "#readme";
    a.target = "_blank";
    a.rel = "noreferrer";
  });

  // Fill {{BASE}} in commands with the page URL so the same page works on
  // GitHub Pages, a custom domain, or http://localhost:8080/site/.
  document.querySelectorAll("code").forEach(function (code) {
    if (code.textContent.indexOf("{{BASE}}") !== -1) {
      code.textContent = code.textContent.replace(/\{\{BASE\}\}/g, base);
    }
  });

  // Copy buttons
  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function setCopied(btn, ok) {
    var original = btn.getAttribute("data-label") || btn.textContent;
    btn.setAttribute("data-label", original);
    btn.textContent = ok ? "Copied" : "Press Ctrl/Cmd+C";
    btn.classList.toggle("is-copied", ok);
    window.setTimeout(function () {
      btn.textContent = original;
      btn.classList.remove("is-copied");
    }, 1800);
  }

  function copyText(text, btn) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { setCopied(btn, true); },
        function () { setCopied(btn, fallbackCopy(text)); }
      );
    } else {
      setCopied(btn, fallbackCopy(text));
    }
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var wrap = btn.closest(".terminal");
      var code = wrap && wrap.querySelector("code");
      if (code) copyText(code.textContent.trim(), btn);
    });
  });

  document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-copy-target"));
      if (target) copyText(target.textContent, btn);
    });
  });

  // OS tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-os-tab]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-os-panel]"));

  function selectOs(os, focusTab) {
    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-os-tab") === os;
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    panels.forEach(function (panel) {
      var active = panel.getAttribute("data-os-panel") === os;
      panel.classList.toggle("is-active", active);
      if (active) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      selectOs(tab.getAttribute("data-os-tab"), false);
    });
    tab.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      var next = (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      selectOs(tabs[next].getAttribute("data-os-tab"), true);
    });
  });

  // Preselect the visitor's OS, then let hero buttons jump to the install panel.
  var ua = navigator.userAgent || "";
  if (/Windows/i.test(ua)) selectOs("win", false);
  else selectOs("mac", false);

  document.querySelectorAll("[data-install-os]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var os = btn.getAttribute("data-install-os");
      selectOs(os, false);
      var install = document.getElementById("install");
      if (install) install.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });

  // Mobile navigation
  var navToggle = document.querySelector(".nav-toggle");
  var navLinks = document.getElementById("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Reveal on scroll
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { observer.observe(el); });
  }
})();
