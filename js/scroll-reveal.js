(function () {
  "use strict";

  var elements = document.querySelectorAll(".reveal-on-scroll");

  function show(element) {
    element.classList.add("is-visible");
  }

  if (!("IntersectionObserver" in window)) {
    elements.forEach(show);
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      show(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  elements.forEach(function (element) {
    observer.observe(element);
  });
})();
