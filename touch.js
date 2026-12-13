{
  const capture = (el, e) => {
    try {
      el.setPointerCapture(e.pointerId);
    } catch {}
  };

  for (const btn of document.querySelectorAll('[data-key]')) {
    const key = btn.dataset.key;
    const up = () => {
      btn.classList.remove('down');
      releaseKey(key);
    };
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      capture(btn, e);
      btn.classList.add('down');
      pressKey(key);
    });
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('lostpointercapture', up);
  }

  const pad = document.getElementById('pad');
  const knob = document.getElementById('knob');
  const STICK_KEYS = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'shift'];
  const DEAD_ZONE = 0.35;
  const chaseAt = radius => Math.min(1.75, 1 + 35 / radius);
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
    const chasing = reach > chaseAt(radius);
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

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  document.addEventListener('pointerdown', e => {
    const flipped = document.documentElement.classList.contains('flip');
    if ((e.clientX > innerWidth / 2) !== flipped) return;
    if (e.target.closest('button, dialog')) return;
    if (!document.documentElement.classList.contains('touch')) return;
    if (matchMedia('(orientation: portrait)').matches && e.clientY < document.querySelector('canvas').getBoundingClientRect().bottom) return;
    e.preventDefault();
    letGo();
    const radius = pad.getBoundingClientRect().width / 2;
    const room = radius * chaseAt(radius) + 4;
    const cx = clamp(e.clientX, room, innerWidth - room);
    const cy = clamp(e.clientY, room, innerHeight - room);
    pad.style.cssText = `position: fixed; margin: 0; left: ${cx - radius}px; top: ${cy - radius}px;`;
    padPointer = e.pointerId;
    capture(pad, e);
    steer(e);
  });

  const mine = e => e.pointerId === padPointer;
  addEventListener('pointermove', e => mine(e) && steer(e));
  for (const type of ['pointerup', 'pointercancel']) {
    addEventListener(type, e => mine(e) && letGo());
  }
  // iOS sometimes drops the pointerup, so let go whenever no fingers are left on the screen.
  for (const type of ['touchend', 'touchcancel']) {
    addEventListener(type, e => e.touches.length === 0 && letGo());
  }
  document.getElementById('flip').addEventListener('pointerdown', e => {
    e.preventDefault();
    letGo();
    const flipped = document.documentElement.classList.toggle('flip');
    try {
      localStorage.setItem('sadie.flip', flipped ? '1' : '0');
    } catch {}
  });
  addEventListener('blur', letGo);
  document.addEventListener('visibilitychange', letGo);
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
