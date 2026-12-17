/*
 * Language switch (EN / TR) for furkanercan.github.io
 * - English pages live at the site root, Turkish pages live in /tr/.
 * - A visitor's explicit choice (the EN/TR toggle, or ?lang=en / ?lang=tr) is saved in localStorage.
 * - Without a saved choice, a visitor whose browser language is Turkish (or whose time zone is
 *   Europe/Istanbul) is sent from the English site to the Turkish one. Everyone else stays on English.
 * - Only browser signals are used. No third-party service is contacted.
 */
(function () {
  var KEY = 'site-lang';
  var path = window.location.pathname;
  var inTr = /\/tr\//.test(path);
  var file = path.split('/').pop() || 'index.html';
  var params = new URLSearchParams(window.location.search);
  var forced = params.get('lang');
  var saved = null;

  try { saved = window.localStorage.getItem(KEY); } catch (e) { saved = null; }

  if (forced === 'en' || forced === 'tr') {
    saved = forced;
    try { window.localStorage.setItem(KEY, forced); } catch (e) { /* storage unavailable */ }
  }

  function browserWantsTurkish() {
    var langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < langs.length; i++) {
      if (/^tr(-|_|$)/i.test(langs[i])) { return true; }
    }
    try {
      if (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Istanbul') { return true; }
    } catch (e) { /* not supported */ }
    return false;
  }

  var target = null;
  if (saved === 'tr' && !inTr) {
    target = 'tr/' + file;
  } else if (saved === 'en' && inTr) {
    target = '../' + file;
  } else if (!saved && !inTr && browserWantsTurkish()) {
    target = 'tr/' + file;
  }

  if (target) {
    var query = window.location.search.replace(/[?&]lang=[^&]*/g, '').replace(/^&/, '?');
    window.location.replace(target + query + window.location.hash);
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('[data-lang-choice]') : null;
    if (link) {
      try { window.localStorage.setItem(KEY, link.getAttribute('data-lang-choice')); } catch (e) { /* ignore */ }
    }
  });
})();
