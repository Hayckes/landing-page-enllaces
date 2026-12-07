(function () {
  var carousel = document.querySelector(".gallery-carousel");
  if (!carousel) return;
  var track = carousel.querySelector(".carousel-track");
  var pages = carousel.querySelectorAll(".carousel-page");
  var previous = carousel.querySelector(".carousel-arrow-prev");
  var next = carousel.querySelector(".carousel-arrow-next");
  var dots = document.querySelectorAll(".carousel-dot");
  var current = 0;
  var startX = null;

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

  previous.addEventListener("click", function () { show(current - 1); });
  next.addEventListener("click", function () { show(current + 1); });
  dots.forEach(function (dot, position) {
    dot.addEventListener("click", function () { show(position); });
  });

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

  show(0);
})();
