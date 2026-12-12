// Pure utility functions for Sloth Web extensions.
// These functions have no DOM dependencies and are fully unit-testable.
// Works both as a browser IIFE (attaches to window.SlothUtils) and
// as a CommonJS module (module.exports) for Jest testing.

(function (root, factory) {
  'use strict';

  if (typeof module === 'object' && module.exports) {
    // CommonJS / Node / Jest environment
    module.exports = factory();
  } else {
    // Browser environment
    root.SlothUtils = factory();
  }
})(typeof window !== 'undefined' ? window : global, function () {
  var utils = {};

  /**
   * Parses @key value metadata comments from extension source text.
   * @param {string} text - Extension source code.
   * @returns {Object} Key-value map of metadata.
   */
  utils.parseMeta = function (text) {
    var meta = {};
    var matches = text.match(/@(\w+)\s+(.+)/g) || [];
    matches.forEach(function (l) {
      var parts = l.match(/@(\w+)\s+(.+)/);
      if (parts) {
        meta[parts[1]] = parts[2];
      }
    });
    return meta;
  };

  /**
   * Builds the extension card HTML string from metadata and file info.
   * @param {Object} meta - Parsed metadata (name, version, description).
   * @param {Object} file - GitHub API file object (name, size, sha).
   * @returns {string} HTML string for the extension card.
   */
  utils.buildCardHtml = function (meta, file) {
    var name = meta.name || file.name.replace('.js', '');
    var version = meta.version || 'v1';
    var description = meta.description || 'Official Sloth Web extension.';
    var sizeKB = (file.size / 1024).toFixed(1);
    var date = new Date(file.git_url ? Date.now() : Date.now()).toLocaleDateString();

    return (
      '<span class="badge">' + version + '</span>' +
      '<h3>' + name + '</h3>' +
      '<p>' + description + '</p>' +
      '<div class="meta">🧾 ' + sizeKB + ' KB · 🕒 ' + date + '</div>' +
      '<div class="actions">' +
      '<button class="dl">Download</button>' +
      '<button class="copy">Copy Link</button>' +
      '</div>'
    );
  };

  /**
   * Filters extensions by search query.
   * @param {Array} items - Array of {el, file} objects.
   * @param {string} query - Lowercase search string.
   */
  utils.filterItems = function (items, query) {
    items.forEach(function (i) {
      var match = i.el.dataset.name.includes(query);
      i.el.style.display = match ? 'block' : 'none';
    });
  };

  return utils;
});
