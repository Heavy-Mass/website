// The house dial: Wake on the left, then clockwise through the day. Click or drag the knob, or use the arrow keys.
(function () {
  var order = ['dawn', 'dusk', 'sleep', 'wake'];
  var root = document.documentElement;
  var knob = document.querySelector('.knob');
  var theme = document.querySelector('meta[name=theme-color]');
  var turn = 0;
  var drag = null;

  function at() { return ((Math.round(turn / 90) % 4) + 4) % 4; }
  function show(save) {
    var mode = order[at()];
    root.dataset.mode = mode;
    knob.style.setProperty('--turn', turn + 'deg');
    document.querySelector('input[value="' + mode + '"]').checked = true;
    theme.content = getComputedStyle(root).getPropertyValue('--slab').trim();
    if (!save) return;
    try { sessionStorage.setItem('setting', mode); } catch (e) {}
    if (navigator.vibrate) navigator.vibrate(12);
  }
  function go(index) {            // the short way round
    drag = null;                  // choosing a setting ends any drag
    knob.classList.remove('dragging');
    var step = (index - at() + 4) % 4;
    turn = Math.round(turn / 90) * 90 + (step === 3 ? -90 : step * 90);
    show(true);
  }

  turn = Math.max(0, order.indexOf(root.dataset.mode)) * 90;
  show(false);

  document.querySelectorAll('input[name=mode]').forEach(function (input) {
    input.addEventListener('change', function () { go(order.indexOf(input.value)); });
  });

  function angle(e) {
    var r = knob.getBoundingClientRect();
    return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI;
  }
  function fromCentre(e) {
    var r = knob.getBoundingClientRect();
    return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
  }
  knob.addEventListener('pointerdown', function (e) {
    if (drag) return;             // one finger at a time
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, last: angle(e), turning: false, from: turn };
    knob.setPointerCapture(e.pointerId);
  });
  knob.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var now = angle(e), d = now - drag.last;
    if (!drag.turning) {          // under 8 pixels is still a tap
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      drag.turning = true;
      knob.classList.add('dragging');
    }
    drag.last = now;
    if (fromCentre(e) < 16) return;   // too near the middle to read an angle
    if (d > 180) d -= 360; else if (d < -180) d += 360;
    turn += d;
    knob.style.setProperty('--turn', turn + 'deg');
  });
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var turned = drag.turning;
    drag = null;
    knob.classList.remove('dragging');
    if (!turned) go((at() + 1) % 4);
    else { turn = Math.round(turn / 90) * 90; show(true); }
  }
  knob.addEventListener('pointerup', drop);
  knob.addEventListener('pointercancel', function (e) {   // the browser took the touch: put the knob back
    if (!drag || e.pointerId !== drag.id) return;
    turn = drag.from;
    drag = null;
    knob.classList.remove('dragging');
    knob.style.setProperty('--turn', turn + 'deg');
  });
})();
