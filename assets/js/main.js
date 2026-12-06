/* ==========================================================================
   Sudarshan Singh — portfolio interactions
   Vanilla JS, no dependencies. Progressive enhancement only.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(selector, context) {
    return (context || doc).querySelector(selector);
  }
  function $all(selector, context) {
    return Array.prototype.slice.call((context || doc).querySelectorAll(selector));
  }

  /* ----------------------------------------------------------------------
     Header: condensed state on scroll
     ---------------------------------------------------------------------- */
  var header = $("#site-header");
  var progressBar = $("#progress-bar");
  var ticking = false;

  function onScrollFrame() {
    var y = window.scrollY || window.pageYOffset || 0;

    if (header) header.classList.toggle("is-scrolled", y > 24);

    if (progressBar) {
      var max = root.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = "scaleX(" + ratio + ")";
    }

    updateActiveNav(y);
    ticking = false;
  }

  function requestScrollFrame() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onScrollFrame);
  }

  /* ----------------------------------------------------------------------
     Active navigation link
     Archive and Process fold into their nearest nav item.
     ---------------------------------------------------------------------- */
  var navLinks = $all(".primary-nav [data-nav]");
  var sectionForNav = [
    ["work", "work"],
    ["about", "about"],
    ["archive", "work"],
    ["services", "services"],
    ["presentations", "presentations"],
    ["process", "services"],
    ["contact", "contact"]
  ];
  var currentNav = null;

  function setActiveNav(name) {
    if (name === currentNav) return;
    currentNav = name;
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-nav") === name);
    });
  }

  function updateActiveNav(y) {
    if (!navLinks.length) return;
    var probe = y + Math.round(window.innerHeight * 0.28) + 60;
    var active = "work";

    for (var i = 0; i < sectionForNav.length; i++) {
      var el = doc.getElementById(sectionForNav[i][0]);
      if (!el) continue;
      var rect = el.getBoundingClientRect();
      var top = rect.top + y;
      var bottom = rect.bottom + y;
      if (top <= probe && bottom > probe) active = sectionForNav[i][1];
    }
    setActiveNav(active);
  }

  /* ----------------------------------------------------------------------
     Mobile menu
     ---------------------------------------------------------------------- */
  var menuToggle = $("#menu-toggle");
  var mobileMenu = $("#mobile-menu");
  var menuLabel = menuToggle ? $(".menu-label", menuToggle) : null;
  var lastFocused = null;

  function menuIsOpen() {
    return !!mobileMenu && mobileMenu.classList.contains("is-open");
  }

  function openMenu() {
    if (!mobileMenu || !menuToggle || menuIsOpen()) return;
    lastFocused = doc.activeElement;
    mobileMenu.classList.add("is-open");
    mobileMenu.removeAttribute("inert");
    mobileMenu.setAttribute("aria-hidden", "false");
    mobileMenu.inert = false;
    menuToggle.setAttribute("aria-expanded", "true");
    if (menuLabel) menuLabel.textContent = "Close menu";
    doc.body.classList.add("menu-open");

    var firstLink = $("a, button", mobileMenu);
    if (firstLink) {
      window.setTimeout(function () { firstLink.focus(); }, 120);
    }
  }

  function closeMenu(restoreFocus) {
    if (!mobileMenu || !menuToggle || !menuIsOpen()) return;
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    mobileMenu.inert = true;
    mobileMenu.setAttribute("inert", "");
    menuToggle.setAttribute("aria-expanded", "false");
    if (menuLabel) menuLabel.textContent = "Open menu";
    doc.body.classList.remove("menu-open");

    if (restoreFocus !== false) {
      var target = lastFocused && doc.contains(lastFocused) ? lastFocused : menuToggle;
      target.focus({ preventScroll: true });
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      if (menuIsOpen()) closeMenu();
      else openMenu();
    });

    $all("a", mobileMenu).forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(false);
      });
    });

    doc.addEventListener("keydown", function (event) {
      if (!menuIsOpen()) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== "Tab") return;

      var focusables = $all(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        mobileMenu
      ).filter(function (el) {
        return el.offsetParent !== null;
      });
      if (!focusables.length) return;

      var first = focusables[0];
      var last = focusables[focusables.length - 1];

      if (event.shiftKey && doc.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    var desktopQuery = window.matchMedia("(min-width: 961px)");
    var onDesktop = function (event) {
      if (event.matches) closeMenu(false);
    };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener("change", onDesktop);
    else if (desktopQuery.addListener) desktopQuery.addListener(onDesktop);
  }

  /* ----------------------------------------------------------------------
     Scroll reveal
     ---------------------------------------------------------------------- */
  var revealEls = $all(".reveal");

  // Stagger siblings inside the main grids for a softer entrance.
  [".work-grid", ".capabilities", ".process-grid", ".presentation-grid"].forEach(function (sel) {
    var group = $(sel);
    if (!group) return;
    $all(":scope > .reveal", group).forEach(function (el, i) {
      el.style.setProperty("--reveal-delay", Math.min(i, 4) * 70 + "ms");
    });
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    revealEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
        el.classList.add("is-in");
      }
    });

    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

    revealEls.forEach(function (el) {
      if (!el.classList.contains("is-in")) revealObserver.observe(el);
    });

    // Fail-safe for unusual embedding contexts.
    window.setTimeout(function () {
      revealEls.forEach(function (el) { el.classList.add("is-in"); });
    }, 4000);
  }

  /* ----------------------------------------------------------------------
     Services accordion
     ---------------------------------------------------------------------- */
  var serviceItems = $all(".service-item");
  var serviceTriggers = $all(".service-trigger");

  function setServiceState(item, open) {
    var trigger = $(".service-trigger", item);
    var panel = $(".service-panel", item);
    if (!trigger || !panel) return;

    item.classList.toggle("is-open", open);
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    panel.inert = !open;
    if (open) panel.removeAttribute("inert");
    else panel.setAttribute("inert", "");
  }

  serviceItems.forEach(function (item) {
    var trigger = $(".service-trigger", item);
    var panel = $(".service-panel", item);
    if (!trigger || !panel) return;

    // Sync initial state (first item ships open).
    setServiceState(item, item.classList.contains("is-open"));

    trigger.addEventListener("click", function () {
      var willOpen = !item.classList.contains("is-open");
      serviceItems.forEach(function (other) {
        if (other !== item) setServiceState(other, false);
      });
      setServiceState(item, willOpen);
    });

    trigger.addEventListener("keydown", function (event) {
      var index = serviceTriggers.indexOf(trigger);
      var next = null;

      if (event.key === "ArrowDown") next = serviceTriggers[(index + 1) % serviceTriggers.length];
      else if (event.key === "ArrowUp") next = serviceTriggers[(index - 1 + serviceTriggers.length) % serviceTriggers.length];
      else if (event.key === "Home") next = serviceTriggers[0];
      else if (event.key === "End") next = serviceTriggers[serviceTriggers.length - 1];

      if (next) {
        event.preventDefault();
        next.focus();
      }
    });
  });

  /* ----------------------------------------------------------------------
     Archive filters
     ---------------------------------------------------------------------- */
  var filterButtons = $all(".filter-btn");
  var archiveRows = $all("#archive-list .archive-row");
  var archiveCount = $("#archive-count");

  function applyFilter(filter) {
    var visible = 0;

    archiveRows.forEach(function (row) {
      var show = filter === "all" || row.getAttribute("data-category") === filter;
      row.hidden = !show;
      if (show) visible++;
    });

    if (archiveCount) {
      archiveCount.textContent = visible + (visible === 1 ? " project" : " projects");
    }

    filterButtons.forEach(function (button) {
      var on = button.getAttribute("data-filter") === filter;
      button.classList.toggle("is-active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyFilter(button.getAttribute("data-filter") || "all");
    });
  });

  /* ----------------------------------------------------------------------
     Copy email
     ---------------------------------------------------------------------- */
  var copyButton = $("#copy-email");
  var copyStatus = $("#copy-status");
  var copyResetTimer = null;

  function legacyCopy(text) {
    var field = doc.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "-1000px";
    field.style.opacity = "0";
    doc.body.appendChild(field);
    field.select();
    var ok = false;
    try { ok = doc.execCommand("copy"); } catch (error) { ok = false; }
    doc.body.removeChild(field);
    return ok;
  }

  function reportCopy(message) {
    if (!copyStatus) return;
    copyStatus.textContent = message;
    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(function () {
      copyStatus.textContent = "";
    }, 3200);
  }

  if (copyButton) {
    copyButton.addEventListener("click", function () {
      var email = copyButton.getAttribute("data-copy") || "";
      var label = $(".copy-label", copyButton);

      function done() {
        if (label) label.textContent = "Copied";
        reportCopy("Email address copied to your clipboard.");
        window.setTimeout(function () {
          if (label) label.textContent = "Copy email";
        }, 2400);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done, function () {
          if (legacyCopy(email)) done();
          else reportCopy("Couldn't copy automatically — the email is " + email);
        });
      } else if (legacyCopy(email)) {
        done();
      } else {
        reportCopy("Couldn't copy automatically — the email is " + email);
      }
    });
  }

  /* ----------------------------------------------------------------------
     Hero tool marks: subtle pointer parallax
     ---------------------------------------------------------------------- */
  var heroFloatLayer = $(".hero-floats");
  var heroEl = $(".hero");
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  if (heroFloatLayer && heroEl && !reduceMotion && finePointer) {
    var floatFrame = 0;

    heroEl.addEventListener("pointermove", function (event) {
      if (floatFrame) return;
      var pointerX = event.clientX;
      var pointerY = event.clientY;

      floatFrame = window.requestAnimationFrame(function () {
        var rect = heroEl.getBoundingClientRect();
        var dx = ((pointerX - rect.left) / rect.width - 0.5) * -16;
        var dy = ((pointerY - rect.top) / rect.height - 0.5) * -12;
        heroFloatLayer.style.setProperty("--mx", dx.toFixed(2) + "px");
        heroFloatLayer.style.setProperty("--my", dy.toFixed(2) + "px");
        floatFrame = 0;
      });
    }, { passive: true });

    heroEl.addEventListener("pointerleave", function () {
      heroFloatLayer.style.setProperty("--mx", "0px");
      heroFloatLayer.style.setProperty("--my", "0px");
    });
  }

  /* ----------------------------------------------------------------------
     Footer year
     ---------------------------------------------------------------------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ----------------------------------------------------------------------
     Scroll listeners
     ---------------------------------------------------------------------- */
  window.addEventListener("scroll", requestScrollFrame, { passive: true });
  window.addEventListener("resize", requestScrollFrame);
  window.addEventListener("load", requestScrollFrame);
  onScrollFrame();
})();
