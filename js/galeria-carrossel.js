(function () {
  "use strict";

  var carousel = document.querySelector(".gallery-carousel");
  if (!carousel) return;
  var track = carousel.querySelector(".carousel-track");
  var previous = carousel.querySelector(".carousel-arrow-prev");
  var next = carousel.querySelector(".carousel-arrow-next");
  var dotsContainer = document.querySelector(".carousel-dots");
  var pages = [];
  var dots = [];
  var current = 0;
  var startX = null;
  var autoplayId = null;
  var isOnScreen = !("IntersectionObserver" in window);
  var isHovered = false;

  var AUTOPLAY_INTERVAL_MS = 3000;
  var REQUEST_TIMEOUT_MS = 8000;
  var PRELOAD_TIMEOUT_MS = 6000;
  var PHOTOS_PER_GROUP = 4;
  var PHOTO_HOST = "https://lh3.googleusercontent.com/";
  var PHOTO_WIDTH = 900;
  var PHOTO_HEIGHT = 1200;
  var DEFAULT_ALT = "Música do Enllaces em uma cerimônia";

  function show(index) {
    var focused = document.activeElement;
    current = Math.max(0, Math.min(index, pages.length - 1));
    track.style.transform = "translateX(" + current * -100 + "%)";
    previous.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    if (focused === previous && previous.disabled && !next.disabled) next.focus();
    if (focused === next && next.disabled && !previous.disabled) previous.focus();
    pages.forEach(function (page, position) {
      if (position === current) {
        page.removeAttribute("inert");
        page.removeAttribute("aria-hidden");
      } else {
        page.setAttribute("inert", "");
        page.setAttribute("aria-hidden", "true");
      }
    });
    dots.forEach(function (dot, position) {
      dot.setAttribute("aria-current", position === current ? "true" : "false");
    });
  }

  function hasKeyboardFocus() {
    return Boolean(
      carousel.querySelector(":focus-visible") || dotsContainer.querySelector(":focus-visible")
    );
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function restartAutoplay() {
    clearInterval(autoplayId);
    autoplayId = null;
    if (pages.length < 2 || !isOnScreen || isHovered || document.hidden) return;
    if (hasKeyboardFocus() || prefersReducedMotion()) return;
    autoplayId = setInterval(function () {
      show(current === pages.length - 1 ? 0 : current + 1);
    }, AUTOPLAY_INTERVAL_MS);
  }

  function goTo(index) {
    show(index);
    restartAutoplay();
  }

  function start() {
    pages = Array.prototype.slice.call(track.querySelectorAll(".carousel-page"));
    dots = Array.prototype.slice.call(dotsContainer.querySelectorAll(".carousel-dot"));
    var hasNavigation = pages.length > 1;
    previous.hidden = !hasNavigation;
    next.hidden = !hasNavigation;
    dotsContainer.hidden = !hasNavigation;
    goTo(0);
  }

  previous.addEventListener("click", function () { goTo(current - 1); });
  next.addEventListener("click", function () { goTo(current + 1); });

  dotsContainer.addEventListener("click", function (event) {
    var position = dots.indexOf(event.target);
    if (position !== -1) goTo(position);
  });

  carousel.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") goTo(current - 1);
    if (event.key === "ArrowRight") goTo(current + 1);
  });

  carousel.addEventListener("touchstart", function (event) {
    startX = event.touches[0].clientX;
  }, { passive: true });

  carousel.addEventListener("touchend", function (event) {
    if (startX === null) return;
    var distance = event.changedTouches[0].clientX - startX;
    if (Math.abs(distance) > 50) goTo(current + (distance < 0 ? 1 : -1));
    startX = null;
  }, { passive: true });

  carousel.addEventListener("pointerenter", function (event) {
    if (event.pointerType !== "mouse") return;
    isHovered = true;
    restartAutoplay();
  });

  carousel.addEventListener("pointerleave", function () {
    isHovered = false;
    restartAutoplay();
  });

  [carousel, dotsContainer].forEach(function (element) {
    element.addEventListener("focusin", restartAutoplay);
    element.addEventListener("focusout", restartAutoplay);
  });

  document.addEventListener("visibilitychange", restartAutoplay);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      isOnScreen = entries[entries.length - 1].isIntersecting;
      restartAutoplay();
    }, { threshold: 0.5 }).observe(carousel);
  }

  start();

  var config = window.ENLLACES_CONFIG || {};
  if (!config.appsScriptUrl || !window.fetch) return;

  function isValidPhoto(photo) {
    return (
      photo &&
      typeof photo.url === "string" &&
      photo.url.indexOf(PHOTO_HOST) === 0 &&
      typeof photo.alt === "string"
    );
  }

  function isValidGroup(group) {
    return (
      group &&
      Array.isArray(group.fotos) &&
      group.fotos.length === PHOTOS_PER_GROUP &&
      group.fotos.every(isValidPhoto)
    );
  }

  function preload(photos) {
    return new Promise(function (resolve, reject) {
      var remaining = photos.length;
      var timeoutId = setTimeout(reject, PRELOAD_TIMEOUT_MS);

      photos.forEach(function (photo) {
        var image = new Image();
        image.referrerPolicy = "no-referrer";
        image.onload = function () {
          remaining -= 1;
          if (remaining > 0) return;
          clearTimeout(timeoutId);
          resolve();
        };
        image.onerror = function () {
          clearTimeout(timeoutId);
          reject();
        };
        image.src = photo.url;
      });
    });
  }

  function createPage(group, position, total) {
    var page = document.createElement("div");
    page.className = "carousel-page";
    page.setAttribute("role", "group");
    page.setAttribute("aria-roledescription", "slide");
    page.setAttribute("aria-label", "Grupo " + (position + 1) + " de " + total);

    group.fotos.forEach(function (photo) {
      var figure = document.createElement("figure");
      var image = document.createElement("img");
      image.setAttribute("loading", "lazy");
      image.setAttribute("width", String(PHOTO_WIDTH));
      image.setAttribute("height", String(PHOTO_HEIGHT));
      image.setAttribute("referrerpolicy", "no-referrer");
      image.setAttribute("alt", photo.alt.trim() || DEFAULT_ALT);
      image.setAttribute("src", photo.url);
      figure.appendChild(image);
      page.appendChild(figure);
    });

    return page;
  }

  function createDot(position) {
    var dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", "Ir para o grupo " + (position + 1));
    return dot;
  }

  function render(groups) {
    var pageFragment = document.createDocumentFragment();
    var dotFragment = document.createDocumentFragment();

    groups.forEach(function (group, position) {
      pageFragment.appendChild(createPage(group, position, groups.length));
      dotFragment.appendChild(createDot(position));
    });

    track.textContent = "";
    track.appendChild(pageFragment);
    dotsContainer.textContent = "";
    dotsContainer.appendChild(dotFragment);
    start();
  }

  var controller = typeof AbortController === "function" ? new AbortController() : null;
  var timeoutId = controller ? setTimeout(function () { controller.abort(); }, REQUEST_TIMEOUT_MS) : null;

  fetch(config.appsScriptUrl + "?acao=galeriaPublica", {
    method: "GET",
    signal: controller ? controller.signal : undefined,
  })
    .then(function (response) {
      return response.ok ? response.json() : null;
    })
    .then(function (data) {
      if (!data || data.ok !== true || !Array.isArray(data.grupos)) return;
      var valid = data.grupos.filter(isValidGroup);
      if (valid.length === 0) return;
      return preload(valid[0].fotos).then(function () {
        render(valid);
      });
    })
    .catch(function () {})
    .then(function () {
      if (timeoutId) clearTimeout(timeoutId);
    });
})();
