const mistPage = document.body.dataset.mistPage;
if (mistPage && window.location.hash === "#mist") {
  window.location.replace(new URL(mistPage, document.baseURI));
}

// Navigation and content work without JavaScript.
document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});
