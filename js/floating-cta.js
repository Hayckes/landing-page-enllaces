(function () {
  "use strict";

  var floatingButton = document.querySelector(".floating-cta");
  var quoteSection = document.getElementById("orcamento");
  if (!floatingButton || !quoteSection || !("IntersectionObserver" in window)) return;

  new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      floatingButton.style.visibility = entry.isIntersecting ? "hidden" : "visible";
    });
  }).observe(quoteSection);
})();
