(function () {
  "use strict";

  var config = window.ENLLACES_CONFIG;
  if (!config.whatsappNumber) return;

  var chatUrl = "https://wa.me/" + config.whatsappNumber + "?text=" + encodeURIComponent(config.whatsappGreeting);

  document.querySelectorAll("a.whatsapp-link").forEach(function (link) {
    link.href = chatUrl;
    link.target = "_blank";
    link.rel = "noopener";
  });
})();
