// Shared base utilities for Sloth Web extensions.
// Provides DRY initialization patterns used across all extensions.

(function (root) {
  'use strict';

  var base = {};

  /**
   * Logs extension load status to the console.
   * @param {string} name - The extension display name.
   * @param {string} version - The extension version string.
   */
  base.logLoaded = function (name, version) {
    console.log(name + ' v' + version + ' loaded');
  };

  /**
   * Runs a callback once the DOM is fully loaded.
   * @param {Function} callback - The initialization logic to run.
   */
  base.onReady = function (callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  };

  /**
   * Hides all elements matching the given CSS selectors.
   * @param {string[]} selectors - Array of CSS selector strings.
   */
  base.hideElements = function (selectors) {
    selectors.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (el) {
        el.style.display = 'none';
      });
    });
  };

  root.SlothExtBase = base;
})(window);
