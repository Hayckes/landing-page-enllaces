(function () {
  "use strict";

  var config = window.ENLLACES_CONFIG;
  var form = document.getElementById("quote-form");
  var statusMessage = document.getElementById("form-status");
  if (!form) return;

  var fields = form.elements;

  function trimmed(field) {
    return field.value.trim();
  }

  function formatDate(isoDate) {
    if (!isoDate) return "";
    var parts = isoDate.split("-");
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function buildWhatsappMessage() {
    return [
      config.whatsappGreeting,
      "Casal: " + trimmed(fields.coupleName),
      trimmed(fields.formation) && "Formação: " + trimmed(fields.formation),
      trimmed(fields.venue) && "Local: " + trimmed(fields.venue),
      fields.ceremonyDate.value && "Data: " + formatDate(fields.ceremonyDate.value),
      fields.ceremonyTime.value && "Hora: " + fields.ceremonyTime.value,
      trimmed(fields.notes) && "Observações: " + trimmed(fields.notes),
    ].filter(Boolean).join("\n");
  }

  function buildAppsScriptPayload() {
    return {
      acao: "solicitacaoSite",
      nome: trimmed(fields.coupleName),
      formacao: trimmed(fields.formation),
      local: trimmed(fields.venue),
      data: fields.ceremonyDate.value,
      hora: fields.ceremonyTime.value,
      observacoes: trimmed(fields.notes),
      website: fields.website.value,
      origem: "site",
      pagina: location.href,
    };
  }

  function sendToAppsScript() {
    if (!config.appsScriptUrl) return;

    try {
      fetch(config.appsScriptUrl, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(buildAppsScriptPayload()),
      }).catch(function () {});
    } catch (error) {
      return;
    }
  }

  function openWhatsapp() {
    var url = "https://wa.me/" + config.whatsappNumber + "?text=" + encodeURIComponent(buildWhatsappMessage());
    window.open(url, "_blank", "noopener");
  }

  function disableSubmitTemporarily() {
    var submitButton = form.querySelector("button[type=submit]");
    submitButton.disabled = true;
    setTimeout(function () {
      submitButton.disabled = false;
    }, 4000);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!trimmed(fields.coupleName)) {
      statusMessage.textContent = "Por favor, diga o nome do casal.";
      fields.coupleName.focus();
      return;
    }

    sendToAppsScript();
    disableSubmitTemporarily();

    if (config.whatsappNumber) {
      openWhatsapp();
      statusMessage.textContent = "Pedido enviado! Abrindo o WhatsApp para você confirmar a mensagem...";
    } else {
      statusMessage.textContent = "Pedido enviado! Obrigado.";
    }
  });
})();
