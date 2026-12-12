// Sloth Web Extensions — UI module
// Handles search filtering and sort UI interactions.

(function (window) {
  'use strict';

  var search = document.getElementById('search');
  var sort = document.getElementById('sort');

  function filter() {
    var q = search.value.toLowerCase();
    window.SlothApi.items.forEach(function (i) {
      i.el.style.display = i.el.dataset.name.includes(q) ? 'block' : 'none';
    });
  }

  function init() {
    if (search) {
      search.oninput = filter;
    }
    if (sort) {
      sort.onchange = filter;
    }
  }

  window.SlothUi = {
    filter: filter,
    init: init
  };
})(window);
