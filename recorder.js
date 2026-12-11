const recorder = (() => {
  const KEY = 'backyard-dog-log';
  const MAX_SESSIONS = 10;
  const session = { started: new Date().toISOString(), events: [] };
  let sessions;
  try {
    sessions = JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    sessions = [];
  }
  sessions.push(session);
  while (sessions.length > MAX_SESSIONS) sessions.shift();

  let dirty = false;
  function save() {
    if (!dirty) return;
    dirty = false;
    while (sessions.length) {
      try {
        localStorage.setItem(KEY, JSON.stringify(sessions));
        return;
      } catch {
        if (sessions.length === 1) return;
        sessions.shift();
      }
    }
  }
  setInterval(save, 5000);
  addEventListener('pagehide', save);

  return {
    log(tick, ...event) {
      session.events.push([tick, ...event]);
      dirty = true;
    },
  };
})();
