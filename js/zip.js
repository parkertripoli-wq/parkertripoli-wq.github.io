// Sloth Web Extensions — ZIP download module
// Bundles all extensions into a single .zip download.

(function (window) {
  'use strict';

  var zipBtn = document.getElementById('zipAll');

  function init() {
    if (!zipBtn) return;
    zipBtn.onclick = function () {
      var JSZip = window.jszip;
      if (!JSZip) {
        console.error('JSZip library not loaded');
        return;
      }
      var zip = new JSZip();
      var items = window.SlothApi.items;
      var pending = items.map(function (i) {
        return fetch(i.file.download_url)
          .then(function (r) { return r.blob(); })
          .then(function (blob) {
            zip.file(i.file.name, blob);
          });
      });
      Promise.all(pending).then(function () {
        zip.generateAsync({ type: 'blob' }).then(function (blob) {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'sloth_extensions.zip';
          a.click();
          URL.revokeObjectURL(a.href);
        });
      });
    };
  }

  window.SlothZip = {
    init: init
  };
})(window);
