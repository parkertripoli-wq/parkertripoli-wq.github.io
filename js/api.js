// Sloth Web Extensions — API & rendering module
// Fetches extensions from GitHub API, parses metadata, renders cards.

(function (window) {
  'use strict';

  var REPO = 'parkertripoli-wq/parkertripoli-wq.github.io';
  var PATH = 'extensions';
  var API = 'https://api.github.com/repos/' + REPO + '/contents/' + PATH;

  var container = document.getElementById('extensions');
  var items = [];

  function parseMeta(text) {
    var meta = {};
    (text.match(/@(\w+)\s+(.+)/g) || []).forEach(function (l) {
      var parts = l.match(/@(\w+)\s+(.+)/);
      if (parts) {
        meta[parts[1]] = parts[2];
      }
    });
    return meta;
  }

  function loadExtensions() {
    fetch(API)
      .then(function (r) { return r.json(); })
      .then(function (files) {
        container.innerHTML = '';
        files
          .filter(function (x) { return x.name.endsWith('.js'); })
          .forEach(function (f) {
            var raw = f.download_url;
            fetch(raw)
              .then(function (r) { return r.text(); })
              .then(function (text) {
                var meta = parseMeta(text);

                var card = document.createElement('div');
                card.className = 'extension';
                card.dataset.name = (meta.name || f.name).toLowerCase();
                card.dataset.size = f.size;
                card.dataset.date = f.sha;

                card.innerHTML =
                  '<span class="badge">' + (meta.version || 'v1') + '</span>' +
                  '<h3>' + (meta.name || f.name.replace('.js', '')) + '</h3>' +
                  '<p>' + (meta.description || 'Official Sloth Web extension.') + '</p>' +
                  '<div class="meta">' +
                  '🧾 ' + (f.size / 1024).toFixed(1) + ' KB · 🕒 ' +
                  new Date(f.git_url ? Date.now() : Date.now()).toLocaleDateString() +
                  '</div>' +
                  '<div class="actions">' +
                  '<button class="dl">Download</button>' +
                  '<button class="copy">Copy Link</button>' +
                  '</div>';

                var dlBtn = card.querySelector('.dl');
                var copyBtn = card.querySelector('.copy');

                dlBtn.onclick = (function (rawUrl, fileName) {
                  return function () {
                    fetch(rawUrl)
                      .then(function (r) { return r.blob(); })
                      .then(function (blob) {
                        var a = document.createElement('a');
                        a.href = URL.createObjectURL(blob);
                        a.download = fileName;
                        a.click();
                        URL.revokeObjectURL(a.href);
                      });
                  };
                })(raw, f.name);

                copyBtn.onclick = (function (rawUrl) {
                  return function () {
                    navigator.clipboard.writeText(rawUrl);
                    alert('Link copied!');
                  };
                })(raw);

                container.appendChild(card);
                items.push({ el: card, file: f });
              });
          });
      });
  }

  window.SlothApi = {
    loadExtensions: loadExtensions,
    items: items,
    parseMeta: parseMeta
  };
})(window);
