// Language picking for the Calokra pages. Every page holds both the English and the Vietnamese
// copy (so it reads fine without JavaScript); this only chooses which one shows.
// Choice order: ?lang=xx → #en-…/#vi-… anchor → saved choice → browser languages → English.
(function () {
  "use strict";

  var KEY = "calokra.lang";

  function normalize(tag) {
    if (!tag) return null;
    var base = String(tag).toLowerCase().split("-")[0];
    return base === "vi" || base === "en" ? base : null;
  }

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function pick() {
    var fromURL = normalize(new URLSearchParams(location.search).get("lang"));
    if (fromURL) return fromURL;
    var fromHash = location.hash.match(/^#(en|vi)-/);
    if (fromHash) return fromHash[1];
    var saved = normalize(stored());
    if (saved) return saved;
    var prefs = navigator.languages || [navigator.language];
    for (var i = 0; i < prefs.length; i++) {
      var code = normalize(prefs[i]);
      if (code) return code;
    }
    return "en";
  }

  function apply(lang) {
    var root = document.documentElement;
    root.lang = lang;
    root.dataset.lang = lang;
    var title = document.body.dataset["title" + (lang === "vi" ? "Vi" : "En")];
    if (title) document.title = title;
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.set === lang));
    });
  }

  function init() {
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.addEventListener("click", function () {
        try { localStorage.setItem(KEY, b.dataset.set); } catch (e) { /* private mode */ }
        var url = new URL(location.href);
        url.searchParams.delete("lang");
        history.replaceState(null, "", url);
        apply(b.dataset.set);
      });
    });
    apply(pick());
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
