// Sloth Web Extensions — Canvas background animation
// Renders a floating particle system behind the page content.

(function (window) {
  'use strict';

  var c = document.getElementById('bg');
  var x = c.getContext('2d');
  var w, h, p = [];

  function resize() {
    w = c.width = innerWidth;
    h = c.height = innerHeight;
  }

  function init() {
    if (!c) return;
    addEventListener('resize', resize);
    resize();
    for (var i = 0; i < 140; i++) {
      p.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2 + 1
      });
    }
    (function draw() {
      x.clearRect(0, 0, w, h);
      p.forEach(function (o) {
        o.x += o.vx;
        o.y += o.vy;
        if (o.x < 0 || o.x > w) o.vx *= -1;
        if (o.y < 0 || o.y > h) o.vy *= -1;
        x.fillStyle = 'rgba(0,246,255,.7)';
        x.beginPath();
        x.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        x.fill();
      });
      requestAnimationFrame(draw);
    })();
  }

  window.SlothCanvas = {
    init: init,
    resize: resize
  };
})(window);
