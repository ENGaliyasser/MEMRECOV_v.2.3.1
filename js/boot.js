/* ─── boot.js ───────────────────────────────────────────────────────────
   Startup sequence + typewriter engine.
   Loaded last so all other globals are defined when DOMContentLoaded fires.
──────────────────────────────────────────────────────────────────────── */

// ─── Typewriter engine (public) ────────────────────────────────────────

window.recoveryScrollBehavior = function () {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
};

window.typewriter = function (element, text, speed, callback) {
  let i = 0;
  const iv = setInterval(() => {
    element.textContent += text[i] || '';
    i++;
    element.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
    if (i >= text.length) {
      clearInterval(iv);
      if (callback) setTimeout(callback, 300);
    }
  }, speed);
};

window.typeLine = function (text, speed, delay, callback, colorClass) {
  setTimeout(() => {
    const line = document.createElement('div');
    line.className = 'terminal-line' + (colorClass ? ' ' + colorClass : '');
    document.getElementById('terminal').appendChild(line);
    window.typewriter(line, text, speed, callback);
    line.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
  }, delay || 0);
};

// ─── Boot sequence ─────────────────────────────────────────────────────

window.startBoot = function () {
  const t = document.getElementById('terminal');
  t.innerHTML = ''; // clear on reboot
  document.body.classList.add('booting');

  // ── Skip button ──────────────────────────────────────────────────────
  const bootTimers = [];
  let bootSkipped = false;

  function skipBoot() {
    bootSkipped = true;
    bootTimers.forEach(id => clearTimeout(id));
    const btn = document.getElementById('skip-btn');
    if (btn) btn.remove();
    document.body.classList.remove('booting');
    t.innerHTML = '';
    window.startRecoveryInstant();
    const firstFile = t.querySelector('.file-name-btn');
    if (firstFile) firstFile.focus();
  }

  // Remove any leftover skip button from previous boot
  const old = document.getElementById('skip-btn');
  if (old) old.remove();

  const btn = document.createElement('button');
  btn.id = 'skip-btn';
  btn.textContent = '[ skip boot and scan ]';
  btn.addEventListener('click', skipBoot);
  document.body.appendChild(btn);

  const BOOT = [
    { text: 'MEMRECOV v2.3.1',                                      speed: 8,  cls: '' },
    { text: '(c) memory recovery systems — all rights reserved',    speed: 8,  cls: '' },
    { text: '',                                                      speed: 0,  cls: '' },
    { text: 'initializing...',                                       speed: 14, cls: '' },
    { text: 'loading kernel modules..............  OK',              speed: 14, cls: '' },
    { text: 'mounting storage volumes.............  OK',             speed: 14, cls: '' },
    { text: 'scanning for data loss...............  DETECTED',       speed: 14, cls: 'amber' },
    { text: '',                                                      speed: 0,  cls: '' },
    { text: 'WARNING: catastrophic data loss detected',              speed: 30, cls: 'amber' },
    { text: 'source: human memory — sector 0x4A3F "enjy"',          speed: 26, cls: 'amber' },
    { text: 'estimated loss: unknown',                               speed: 26, cls: 'amber' },
    { text: '',                                                      speed: 0,  cls: '' },
    { text: 'initiating deep recovery scan...',                      speed: 20, cls: '' },
  ];

  let cumulativeDelay = 300;

  BOOT.forEach(({ text, speed, cls }) => {
    const lineDelay = cumulativeDelay;

    const tid = setTimeout(() => {
      if (bootSkipped) return;
      const el = document.createElement('div');
      el.className = 'terminal-line' + (cls ? ' ' + cls : '');
      t.appendChild(el);

      if (!text) {
        el.innerHTML = '&nbsp;';
        return;
      }

      let i = 0;
      const iv = setInterval(() => {
        if (bootSkipped) { clearInterval(iv); return; }
        el.textContent += text[i] || '';
        i++;
        el.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
        if (i >= text.length) clearInterval(iv);
      }, speed);
    }, lineDelay);
    bootTimers.push(tid);

    cumulativeDelay += text.length * speed + 320;
  });

  // Hand off to recovery module
  const finalTid = setTimeout(() => {
    if (bootSkipped) return;
    window.startRecovery(() => bootSkipped, () => {
      btn.remove();
      document.body.classList.remove('booting');
    });
  }, cumulativeDelay + 600);
  bootTimers.push(finalTid);
};

document.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('memrecov_return_to_archive') === '1') {
    sessionStorage.removeItem('memrecov_return_to_archive');
    const savedFiles = sessionStorage.getItem('memrecov_return_files');
    const savedExtra = sessionStorage.getItem('memrecov_return_extra');
    sessionStorage.removeItem('memrecov_return_files');
    sessionStorage.removeItem('memrecov_return_extra');

    if (savedFiles !== null) {
      const fileIds = savedFiles.split(',');
      window.openedFiles = new Set(window.FILES.filter(file => fileIds.indexOf(file.id) !== -1).map(file => file.id));
    }
    window.extraMemoryUnlocked = savedExtra === '1';
    window.startRecoveryInstant();
    const reasonFile = document.querySelector('[data-file-id="reason_she_left"] .file-name-btn');
    if (reasonFile) reasonFile.focus();
    return;
  }

  window.startBoot();
});
