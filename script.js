"use strict";

var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var mobileQuery = window.matchMedia("(max-width: 860px)");

var EMAILJS_PUBLIC_KEY = "Q4G9lo8P2wBuxYCPV";
var EMAILJS_SERVICE = "service_qufv1hs";
var EMAILJS_TEMPLATE = "template_ovtrkb9";

var loader = document.getElementById("loader");
var header = document.querySelector(".site-header");
var menuBtn = document.querySelector(".menu-btn");
var nav = document.getElementById("site-nav");
var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll("a")) : [];
var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
var form = document.getElementById("contactForm");

function initLoader() {
  function done() {
    document.body.classList.add("is-ready");
    if (!loader) return;
    loader.classList.add("hide");
    window.setTimeout(function () {
      if (loader.parentNode) loader.remove();
    }, reducedMotion ? 0 : 500);
  }

  if (reducedMotion) {
    done();
    return;
  }

  window.setTimeout(done, 700);
}

function initYear() {
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
}

function initScroll() {
  if (!header || !sections.length) return;

  function update() {
    if (document.body.style.position === "fixed") return;

    header.classList.toggle("is-scrolled", window.scrollY > 8);

    var line = Math.max(header.offsetHeight + 24, window.innerHeight * 0.33);
    var current = sections[0].id;

    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= line) current = section.id;
    });

    var pageBottom = document.documentElement.scrollHeight;
    if (window.scrollY + window.innerHeight >= pageBottom - 4) {
      current = sections[sections.length - 1].id;
    }

    navLinks.forEach(function (link) {
      var active = link.getAttribute("href") === "#" + current;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      update();
      ticking = false;
    });
  }, { passive: true });

  window.addEventListener("resize", update);
  update();
}

function initMenu() {
  if (!menuBtn || !nav) return;

  var isOpen = false;
  var locked = false;
  var scrollLockY = 0;

  function setInert(on) {
    if ("inert" in nav) nav.inert = on;
  }

  function lockScroll() {
    if (locked) return;
    locked = true;
    scrollLockY = window.scrollY;
    document.body.style.position = "fixed";
    document.body.style.top = "-" + scrollLockY + "px";
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
  }

  function unlockScroll() {
    if (!locked) return;
    locked = false;
    var root = document.documentElement;
    var previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    window.scrollTo(0, scrollLockY);
    root.style.scrollBehavior = previous;
  }

  function closeMenu(options) {
    if (!isOpen) return;
    isOpen = false;
    menuBtn.classList.remove("is-active");
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
    if (mobileQuery.matches) {
      nav.setAttribute("aria-hidden", "true");
      setInert(true);
    }
    unlockScroll();
    if (options && options.restoreFocus) menuBtn.focus();
  }

  function openMenu() {
    isOpen = true;
    menuBtn.classList.add("is-active");
    nav.classList.add("is-open");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "Close menu");
    nav.removeAttribute("aria-hidden");
    setInert(false);
    lockScroll();
    if (navLinks[0]) navLinks[0].focus({ preventScroll: true });
  }

  function syncMode() {
    if (!mobileQuery.matches) {
      if (isOpen) {
        isOpen = false;
        menuBtn.classList.remove("is-active");
        nav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "Open menu");
        unlockScroll();
      }
      nav.removeAttribute("aria-hidden");
      setInert(false);
      return;
    }

    if (!isOpen) {
      nav.setAttribute("aria-hidden", "true");
      setInert(true);
    }
  }

  menuBtn.addEventListener("click", function () {
    if (isOpen) closeMenu({ restoreFocus: true });
    else openMenu();
  });

  document.addEventListener("keydown", function (event) {
    if (!isOpen) return;

    if (event.key === "Escape") {
      closeMenu({ restoreFocus: true });
      return;
    }

    if (event.key !== "Tab") return;

    var focusable = [menuBtn].concat(navLinks);
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = (link.getAttribute("href") || "").slice(1);
      var target = id ? document.getElementById(id) : null;
      if (!target) return;

      if (isOpen) {
        event.preventDefault();
        closeMenu();
        target.setAttribute("tabindex", "-1");
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        target.focus({ preventScroll: true });
        return;
      }

      if (link.closest("#site-nav")) {
        target.setAttribute("tabindex", "-1");
        window.requestAnimationFrame(function () {
          target.focus({ preventScroll: true });
        });
      }
    });
  });

  nav.addEventListener("click", function (event) {
    if (event.target === nav) closeMenu({ restoreFocus: true });
  });

  syncMode();

  if (typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener("change", syncMode);
  } else if (typeof mobileQuery.addListener === "function") {
    mobileQuery.addListener(syncMode);
  }
}

function initReveal() {
  var items = document.querySelectorAll("[data-reveal]");

  function show(el) {
    el.classList.add("is-visible");
  }

  Array.prototype.forEach.call(items, function (el) {
    el.addEventListener("focusin", function () {
      show(el);
    });
  });

  if (reducedMotion || !("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(items, show);
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      show(entry.target);
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -32px 0px"
  });

  Array.prototype.forEach.call(items, function (el) {
    observer.observe(el);
  });
}

function initForm() {
  if (!form) return;

  if (typeof emailjs !== "undefined") {
    try {
      emailjs.init(EMAILJS_PUBLIC_KEY);
    } catch (error) {
      console.error(error);
    }
  }

  var status = document.getElementById("form-status");
  var submitBtn = document.getElementById("submitBtn");
  var label = submitBtn.querySelector(".btn-label");
  var sending = false;

  var fields = [
    {
      input: document.getElementById("name"),
      error: document.getElementById("name-error"),
      validate: function (value) {
        if (value.length < 2) return "Please enter your name.";
        return "";
      }
    },
    {
      input: document.getElementById("email"),
      error: document.getElementById("email-error"),
      validate: function (value) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return "Please enter a valid email address.";
        }
        return "";
      }
    },
    {
      input: document.getElementById("message"),
      error: document.getElementById("message-error"),
      validate: function (value) {
        if (value.length < 10) return "Please enter a message of at least 10 characters.";
        return "";
      }
    }
  ];

  function showError(field, message) {
    field.error.hidden = !message;
    field.error.textContent = message;
    field.input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function clearStatus() {
    status.className = "form-status";
    status.textContent = "";
  }

  function setStatus(type, message) {
    status.className = "form-status is-" + type;
    status.textContent = message;
    if (type === "success" || type === "error") {
      status.focus();
    }
  }

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("is-loading", isLoading);
    submitBtn.setAttribute("aria-busy", String(isLoading));
    form.setAttribute("aria-busy", String(isLoading));
    label.textContent = isLoading ? "Sending…" : "Send message";
  }

  fields.forEach(function (field) {
    field.input.addEventListener("input", function () {
      if (field.input.getAttribute("aria-invalid") === "true") {
        showError(field, field.validate(field.input.value.trim()));
      }
      if (status.classList.contains("is-success")) clearStatus();
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sending) return;

    var firstInvalid = null;

    fields.forEach(function (field) {
      var message = field.validate(field.input.value.trim());
      showError(field, message);
      if (message && !firstInvalid) firstInvalid = field.input;
    });

    if (firstInvalid) {
      clearStatus();
      firstInvalid.focus();
      return;
    }

    sending = true;
    setLoading(true);
    setStatus("sending", "Sending your message…");

    var payload = {
      name: fields[0].input.value.trim(),
      email: fields[1].input.value.trim(),
      message: fields[2].input.value.trim()
    };

    var send = typeof emailjs === "undefined"
      ? Promise.reject(new Error("EmailJS failed to load"))
      : emailjs.send(EMAILJS_SERVICE, EMAILJS_TEMPLATE, payload);

    Promise.resolve(send).then(function () {
      form.reset();
      fields.forEach(function (field) {
        showError(field, "");
      });
      setStatus("success", "Message sent. Thank you — I'll get back to you by email.");
    }).catch(function (error) {
      console.error(error);
      setStatus("error", "Message could not be sent. Please try again.");
    }).then(function () {
      sending = false;
      setLoading(false);
    });
  });
}

initLoader();
initYear();
initScroll();
initMenu();
initReveal();
initForm();
