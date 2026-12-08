(function () {
  "use strict";

  var config = window.ENLLACES_CONFIG || {};
  var track = document.querySelector("#feedbacks .marquee-track");
  if (!config.appsScriptUrl || !track || !window.fetch) return;

  var REQUEST_TIMEOUT_MS = 8000;
  var SECONDS_PER_CARD = 16;
  var MIN_DURATION_SECONDS = 52;
  var STARS = "★★★★★";

  function isSafePhotoUrl(value) {
    return typeof value === "string" && value.indexOf("https://") === 0;
  }

  function createCard(feedback, isClone) {
    var card = document.createElement("figure");
    card.className = "feedback-card";
    if (isClone) card.setAttribute("aria-hidden", "true");

    var author = document.createElement("div");
    author.className = "feedback-author";

    var photo = document.createElement("img");
    photo.src = feedback.foto;
    photo.alt = "Foto de " + feedback.nome;
    photo.width = 120;
    photo.height = 120;
    photo.loading = "lazy";
    photo.referrerPolicy = "no-referrer";

    var caption = document.createElement("figcaption");
    caption.textContent = feedback.nome;

    var stars = document.createElement("span");
    stars.className = "feedback-stars";
    stars.setAttribute("aria-label", "5 estrelas");
    stars.textContent = STARS;

    author.appendChild(photo);
    author.appendChild(caption);
    author.appendChild(stars);

    var quote = document.createElement("blockquote");
    quote.textContent = feedback.texto;

    card.appendChild(author);
    card.appendChild(quote);
    return card;
  }

  function renderFeedbacks(feedbacks) {
    var fragment = document.createDocumentFragment();
    feedbacks.forEach(function (feedback) {
      fragment.appendChild(createCard(feedback, false));
    });
    feedbacks.forEach(function (feedback) {
      fragment.appendChild(createCard(feedback, true));
    });

    track.textContent = "";
    track.appendChild(fragment);
    track.style.setProperty("--feedback-count", String(feedbacks.length));
    track.style.setProperty(
      "--marquee-duration",
      Math.max(MIN_DURATION_SECONDS, feedbacks.length * SECONDS_PER_CARD) + "s"
    );
  }

  function hideSection() {
    var section = document.getElementById("feedbacks");
    if (section) section.hidden = true;
    Array.prototype.forEach.call(document.querySelectorAll('a[href="#feedbacks"]'), function (link) {
      (link.parentNode && link.parentNode.tagName === "LI" ? link.parentNode : link).hidden = true;
    });
  }

  function isValidFeedback(item) {
    return (
      item &&
      typeof item.nome === "string" &&
      item.nome.trim() !== "" &&
      typeof item.texto === "string" &&
      item.texto.trim() !== "" &&
      isSafePhotoUrl(item.foto)
    );
  }

  var controller = typeof AbortController === "function" ? new AbortController() : null;
  var timeoutId = controller ? setTimeout(function () { controller.abort(); }, REQUEST_TIMEOUT_MS) : null;

  fetch(config.appsScriptUrl + "?acao=feedbacksPublicos", {
    method: "GET",
    signal: controller ? controller.signal : undefined,
  })
    .then(function (response) {
      return response.ok ? response.json() : null;
    })
    .then(function (data) {
      if (!data || data.ok !== true || !Array.isArray(data.feedbacks)) return;
      if (data.feedbacks.length === 0) {
        hideSection();
        return;
      }
      var valid = data.feedbacks.filter(isValidFeedback);
      if (valid.length > 0) renderFeedbacks(valid);
    })
    .catch(function () {})
    .then(function () {
      if (timeoutId) clearTimeout(timeoutId);
    });
})();
