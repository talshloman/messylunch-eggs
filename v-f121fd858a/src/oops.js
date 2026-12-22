// Anonymous error reports, so we learn when the game breaks on a phone we do not have.
// A classic script in old syntax, loaded before the game: it still works where the
// game's modules fail to load or run (old Mi Browser and the like).
// What goes out, to the same Umami as the play statistics and only when they are on:
// a fixed kind, the error type, a short technical text from the browser (web
// addresses and anything unusual removed), and the game file and line.
// Never: player input, the page address, the score or anything about the player.
// At most 3 reports a load, each one once. Off on http (this computer) and when
// "Anonymous data" is off; on http the reports are only kept in __eggOops.log for tests.
(function () {
  var HOST = 'https://cloud.umami.is';
  var SITE = '3a2d3c02-2d85-4d75-89ab-e1fde1dded01';
  var PATH = '/egg-balcony';
  var MAX = 3;
  var seen = {};
  var log = [];
  var booted = false;

  function clean(text, size) {
    return String(text || '')
      .replace(/[a-z][a-z0-9+.-]*:\/\/\S*/gi, '') // web addresses, also of our own files
      .replace(/[^A-Za-z0-9 .,:;'()_\-[\]]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, size);
  }
  function file(name) {
    var m = /([A-Za-z0-9_-]+\.js)$/.exec(String(name || '').split(/[?#]/)[0]);
    return m ? m[1] : '';
  }
  function allowed() {
    try {
      var d = JSON.parse(localStorage.getItem('egg-balcony:v1') || '{}');
      return !d || d.stats !== false;
    } catch (e) {
      return true; // no storage: statistics are on by default
    }
  }

  function report(kind, type, text, where) {
    var data = { kind: clean(kind, 20), type: clean(type, 30), text: clean(text, 90), where: clean(where, 40), booted: booted };
    var key = data.kind + '|' + data.type + '|' + data.text + '|' + data.where;
    if (seen[key] || log.length >= MAX) return false;
    seen[key] = true;
    log.push(data);
    if (location.protocol !== 'https:' || !allowed() || !window.fetch) return false;
    try {
      var p = fetch(HOST + '/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'event', payload: {
          website: SITE, hostname: location.hostname, language: document.documentElement.lang,
          screen: screen.width + 'x' + screen.height, url: PATH, title: 'Egg Balcony', name: 'egg_error', data: data,
        } }),
        keepalive: true,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      if (p && p.catch) p.catch(function () {});
    } catch (e) {
      /* a report must never break anything */
    }
    return true;
  }

  addEventListener('error', function (e) {
    if (e.target && e.target !== window) {
      if (e.target.tagName === 'SCRIPT') report('load', 'script', '', file(e.target.src)); // a game file did not arrive
      return; // a picture or other file: not ours to report
    }
    var err = e.error || {};
    report('error', err.name || 'Error', e.message || err.message, file(e.filename) + ':' + (e.lineno || 0));
  }, true);
  addEventListener('unhandledrejection', function (e) {
    var r = (e && e.reason) || {};
    report('promise', r.name || typeof r, r.message || '', '');
  });
  // The game says when it is up; if it never does, its modules did not run here.
  addEventListener('load', function () {
    setTimeout(function () {
      if (!booted && location.protocol !== 'file:') report('noboot', '', 'noModule' in HTMLScriptElement.prototype ? 'modules' : 'nomodules', '');
    }, 8000);
  });

  window.__eggOops = {
    log: log,
    report: report,
    clean: clean,
    file: file,
    ready: function () { booted = true; },
    site: { host: HOST, id: SITE, path: PATH },
  };
})();
