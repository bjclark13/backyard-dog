{
  for (const btn of document.querySelectorAll('[data-key]')) {
    const key = btn.dataset.key;
    const up = () => {
      btn.classList.remove('down');
      releaseKey(key);
    };
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      btn.classList.add('down');
      pressKey(key);
    });
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
  }

  const pad = document.getElementById('pad');
  const knob = document.getElementById('knob');
  const STICK_KEYS = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'shift'];
  const DEAD_ZONE = 0.35;
  const CHASE_AT = 1.25;
  let padPointer = null;

  const hold = (key, on) => (on ? held.add(key) : held.delete(key));

  function steer(e) {
    const box = pad.getBoundingClientRect();
    const radius = box.width / 2;
    let dx = (e.clientX - box.left - radius) / radius;
    let dy = (e.clientY - box.top - radius) / radius;
    const reach = Math.hypot(dx, dy);
    if (reach > 1) {
      dx /= reach;
      dy /= reach;
    }
    knob.style.transform = `translate(${dx * radius * 0.55}px, ${dy * radius * 0.55}px)`;
    hold('arrowleft', dx < -DEAD_ZONE);
    hold('arrowright', dx > DEAD_ZONE);
    hold('arrowup', dy < -DEAD_ZONE);
    hold('arrowdown', dy > DEAD_ZONE);
    const chasing = reach > CHASE_AT;
    hold('shift', chasing);
    pad.classList.toggle('chase', chasing);
  }

  function letGo() {
    padPointer = null;
    pad.style.cssText = '';
    knob.style.transform = '';
    pad.classList.remove('chase');
    STICK_KEYS.forEach(k => held.delete(k));
  }

  function grab(e) {
    e.preventDefault();
    padPointer = e.pointerId;
    pad.setPointerCapture(e.pointerId);
  }

  pad.addEventListener('pointerdown', e => {
    grab(e);
    steer(e);
  });

  document.addEventListener('pointerdown', e => {
    if (padPointer !== null || e.clientX > innerWidth / 2) return;
    if (e.target.closest('button, .pad')) return;
    if (!document.documentElement.classList.contains('touch')) return;
    const size = pad.getBoundingClientRect().width;
    pad.style.cssText = `position: fixed; margin: 0; left: ${e.clientX - size / 2}px; top: ${e.clientY - size / 2}px;`;
    grab(e);
  });
  pad.addEventListener('pointermove', e => {
    if (e.pointerId === padPointer) steer(e);
  });
  pad.addEventListener('pointerup', letGo);
  pad.addEventListener('pointercancel', letGo);
}

{
  const stop = e => e.preventDefault();
  document.addEventListener('dblclick', stop, { passive: false });
  document.addEventListener('gesturestart', stop, { passive: false });
  let lastTap = 0;
  document.addEventListener('touchend', e => {
    const now = e.timeStamp;
    if (now - lastTap < 350) e.preventDefault();
    lastTap = now;
  }, { passive: false });
}
