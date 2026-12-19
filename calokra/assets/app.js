// Language picking for the Calokra pages.
// English lives in the HTML itself (so the pages read fine without JavaScript); every other
// language is a file in i18n/ loaded on demand. Choice order: ?lang=xx → saved choice →
// browser languages → English. The app opens these pages with ?lang= set to its own language.
(function () {
  "use strict";

  var LANGS = [
    ["en", "🇬🇧 English"], ["vi", "🇻🇳 Tiếng Việt"], ["de", "🇩🇪 Deutsch"], ["es", "🇲🇽 Español"],
    ["fr", "🇫🇷 Français"], ["ja", "🇯🇵 日本語"], ["nl", "🇳🇱 Nederlands"], ["pt-BR", "🇧🇷 Português (Brasil)"]
  ];
  var CODES = LANGS.map(function (l) { return l[0]; });
  var KEY = "calokra.lang";
  var STRINGS = window.CALOKRA_STRINGS = window.CALOKRA_STRINGS || {};
  var en = {};
  var root = document.documentElement;

  function normalize(tag) {
    if (!tag) return null;
    var base = String(tag).toLowerCase().split(/[-_]/)[0];
    if (base === "pt") return "pt-BR";
    return CODES.indexOf(base) >= 0 ? base : null;
  }

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function pick() {
    var fromURL = normalize(new URLSearchParams(location.search).get("lang"));
    if (fromURL) return fromURL;
    var saved = normalize(stored());
    if (saved) return saved;
    var prefs = navigator.languages || [navigator.language];
    for (var i = 0; i < prefs.length; i++) {
      var code = normalize(prefs[i]);
      if (code) return code;
    }
    return "en";
  }

  // Snapshot the English copy from the page before anything is replaced.
  function collectEnglish() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) { en[el.dataset.i18n] = el.textContent; });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) { en[el.dataset.i18nHtml] = el.innerHTML; });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      en[el.dataset.i18nAria] = el.getAttribute("aria-label");
    });
    en.__title = document.title;
  }

  function t(lang, key) {
    var table = STRINGS[lang];
    return (table && table[key]) || en[key];
  }

  function apply(lang) {
    root.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(lang, el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) { el.innerHTML = t(lang, el.dataset.i18nHtml); });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", t(lang, el.dataset.i18nAria));
    });
    document.querySelectorAll("time[data-date]").forEach(function (el) {
      var date = new Date(el.dataset.date + "T12:00:00");
      try {
        el.textContent = new Intl.DateTimeFormat(lang, { dateStyle: "long" }).format(date);
      } catch (e) { /* keep the English date */ }
    });
    var titleKey = document.body.dataset.title;
    document.title = titleKey && lang !== "en" ? t(lang, titleKey) + " · Calokra" : en.__title;
    var select = document.getElementById("lang");
    if (select) select.value = lang;
    root.classList.remove("i18n-pending");
    // Re-run the jump to #section now that the text (and so the layout) has changed.
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  function load(lang, done) {
    if (lang === "en" || STRINGS[lang]) { done(lang); return; }
    var script = document.createElement("script");
    script.src = "assets/i18n/" + lang + ".js";
    script.onload = function () { done(STRINGS[lang] ? lang : "en"); };
    script.onerror = function () { done("en"); };
    document.head.appendChild(script);
  }

  function init() {
    collectEnglish();
    var select = document.getElementById("lang");
    if (select) {
      LANGS.forEach(function (l) {
        var option = document.createElement("option");
        option.value = l[0];
        option.textContent = l[1];
        option.lang = l[0];
        select.appendChild(option);
      });
      select.addEventListener("change", function () {
        var lang = select.value;
        try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ }
        var url = new URL(location.href);
        url.searchParams.delete("lang");
        history.replaceState(null, "", url);
        load(lang, apply);
      });
    }
    load(pick(), apply);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
