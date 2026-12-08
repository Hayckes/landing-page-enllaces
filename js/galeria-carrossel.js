(function () {
  "use strict";

  var carousel = document.querySelector(".gallery-carousel");
  if (!carousel) return;
  var track = carousel.querySelector(".carousel-track");
  var previous = carousel.querySelector(".carousel-arrow-prev");
  var next = carousel.querySelector(".carousel-arrow-next");
  var dotsBox = document.querySelector(".carousel-dots");
  var pages = [];
  var dots = [];
  var current = 0;
  var startX = null;

  var PHOTOS_PER_GROUP = 4;
  var PHOTO_WIDTH = 900;
  var PHOTO_HEIGHT = 1200;
  var REQUEST_TIMEOUT_MS = 8000;
  var PHOTO_URL = /^https:\/\/lh3\.googleusercontent\.com\/d\/[A-Za-z0-9_-]+=w\d+$/;

  function toArray(list) {
    return Array.prototype.slice.call(list);
  }

  function show(index) {
    var focused = document.activeElement;
    current = Math.max(0, Math.min(index, pages.length - 1));
    track.style.transform = "translateX(" + current * -100 + "%)";
    previous.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    if (focused === previous && previous.disabled) next.focus();
    if (focused === next && next.disabled) previous.focus();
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

  function start() {
    pages = toArray(track.querySelectorAll(".carousel-page"));
    dots = dotsBox ? toArray(dotsBox.querySelectorAll(".carousel-dot")) : [];
    var single = pages.length < 2;
    previous.hidden = single;
    next.hidden = single;
    if (dotsBox) dotsBox.hidden = single;
    show(0);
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
      image.src = photo.url;
      image.alt = typeof photo.alt === "string" ? photo.alt : "";
      image.width = PHOTO_WIDTH;
      image.height = PHOTO_HEIGHT;
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";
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

  function renderGroups(groups) {
    var pagesFragment = document.createDocumentFragment();
    var dotsFragment = document.createDocumentFragment();
    groups.forEach(function (group, position) {
      pagesFragment.appendChild(createPage(group, position, groups.length));
      dotsFragment.appendChild(createDot(position));
    });
    track.textContent = "";
    track.appendChild(pagesFragment);
    if (dotsBox) {
      dotsBox.textContent = "";
      dotsBox.appendChild(dotsFragment);
    }
    start();
  }

  function isValidGroup(group) {
    return (
      group &&
      Array.isArray(group.fotos) &&
      group.fotos.length === PHOTOS_PER_GROUP &&
      group.fotos.every(function (photo) {
        return photo && typeof photo.url === "string" && PHOTO_URL.test(photo.url);
      })
    );
  }

  function hideGallery() {
    var section = carousel.closest ? carousel.closest(".gallery") : null;
    if (section) section.hidden = true;
  }

  function loadGroups() {
    var config = window.ENLLACES_CONFIG || {};
    if (!config.appsScriptUrl || !window.fetch) return;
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
        if (data.grupos.length === 0) {
          hideGallery();
          return;
        }
        var valid = data.grupos.filter(isValidGroup);
        if (valid.length > 0) renderGroups(valid);
      })
      .catch(function () {})
      .then(function () {
        if (timeoutId) clearTimeout(timeoutId);
      });
  }

  previous.addEventListener("click", function () { show(current - 1); });
  next.addEventListener("click", function () { show(current + 1); });
  if (dotsBox) {
    dotsBox.addEventListener("click", function (event) {
      var position = dots.indexOf(event.target);
      if (position >= 0) show(position);
    });
  }

  carousel.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  carousel.addEventListener("touchstart", function (event) {
    startX = event.touches[0].clientX;
  }, { passive: true });

  carousel.addEventListener("touchend", function (event) {
    if (startX === null) return;
    var distance = event.changedTouches[0].clientX - startX;
    if (Math.abs(distance) > 50) show(current + (distance < 0 ? 1 : -1));
    startX = null;
  }, { passive: true });

  start();
  loadGroups();
})();
