/* ─── ending.js ─────────────────────────────────────────────────────────
   Handles the final y/n prompt and both outcome sequences.
   Called after the visitor chooses to continue from the file list.
──────────────────────────────────────────────────────────────────────── */

window.endingTriggered = false;

window.startEnding = function () {
  if (window.endingTriggered) return;
  window.endingTriggered = true;

  const terminal = document.getElementById('terminal');

  setTimeout(() => {
    terminal.innerHTML = '';

    const lines = [
      { text: '> all six files opened.',              cls: '' },
      { text: '>',                                   cls: '' },
      { text: '> enjy_face.mem: permanently lost.',  cls: 'amber' },
      { text: '> reason_she_left.mem: access denied.', cls: 'red' },
      { text: '>',                                   cls: '' },
      { text: '> delete all recovered files? [y/n]', cls: '' },
    ];

    let delay = 0;

    lines.forEach(({ text, cls }) => {
      const speed = 20;
      setTimeout(() => {
        const line = document.createElement('div');
        line.className = 'terminal-line' + (cls ? ' ' + cls : '');
        terminal.appendChild(line);
        _qt(line, text, speed);
        line.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
      }, delay);
      delay += text.length * speed + 280;
    });

    // Prompt cursor + y/n controls
    setTimeout(() => {
      const cursorLine = document.createElement('div');
      cursorLine.className = 'terminal-line cursor';
      cursorLine.id = 'ending-cursor';
      terminal.appendChild(cursorLine);

      const hint = document.createElement('div');
      hint.id = 'keyboard-hint';
      hint.className = 'terminal-line dim';
      hint.style.marginTop = '6px';
      hint.textContent = '  (press y or n)';
      terminal.appendChild(hint);

      // Mobile tap buttons
      const btnWrap = document.createElement('div');
      btnWrap.className = 'yn-buttons';

      const yBtn = document.createElement('button');
      yBtn.className = 'yn-btn danger';
      yBtn.textContent = '[YES]  delete all';

      const nBtn = document.createElement('button');
      nBtn.className = 'yn-btn';
      nBtn.textContent = '[NO]  keep them';

      btnWrap.appendChild(yBtn);
      btnWrap.appendChild(nBtn);
      terminal.appendChild(btnWrap);

      // Keyboard listener
      function onKey(e) {
        if (e.key === 'y' || e.key === 'Y') choose('y');
        if (e.key === 'n' || e.key === 'N') choose('n');
      }
      function choose(choice) {
        document.removeEventListener('keydown', onKey);
        _handleChoice(choice);
      }
      yBtn.onclick = () => choose('y');
      nBtn.onclick = () => choose('n');
      document.addEventListener('keydown', onKey);

    }, delay + 400);

  }, 1200);
};

function _handleChoice(choice) {
  const terminal = document.getElementById('terminal');
  ['ending-cursor', 'keyboard-hint'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  const btns = terminal.querySelector('.yn-buttons');
  if (btns) btns.remove();

  choice === 'n' ? _endingNo(terminal) : _endingYes(terminal);
}

function _endingNo(terminal) {
  const lines = [
    { text: 'n',                              cls: '' },
    { text: '> understood.',                  cls: '' },
    { text: '>',                              cls: '' },
    { text: '> files will remain.',           cls: '' },
    { text: '>',                              cls: '' },
    { text: '> they always were going to.',   cls: 'amber' },
    { text: '>',                              cls: '' },
    { text: '> session ended.',               cls: '' },
  ];
  _printLines(terminal, lines, 22, () => _finalCursor(terminal));
}

function _endingYes(terminal) {
  let delay = 0;
  const speed = 22;

  function sched(text, cls, spd) {
    const s = spd || speed;
    setTimeout(() => {
      const l = document.createElement('div');
      l.className = 'terminal-line' + (cls ? ' ' + cls : '');
      terminal.appendChild(l);
      _qt(l, text, s);
      l.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
      // Haptic punch on ERROR line
      if (text.startsWith('> ERROR') && navigator.vibrate) {
        navigator.vibrate([80, 40, 80, 40, 200]);
      }
    }, delay);
    delay += text.length * s + 260;
  }

  sched('y', '');
  sched('> deleting...', '');

  // Animated progress bar — false hope
  const barDelay = delay;
  delay += 2800;

  setTimeout(() => {
    const barLine = document.createElement('div');
    barLine.className = 'terminal-line amber';
    barLine.textContent = '> [                    ] 0%';
    terminal.appendChild(barLine);
    barLine.scrollIntoView({ behavior: window.recoveryScrollBehavior() });

    let p = 0;
    const iv = setInterval(() => {
      p++;
      barLine.textContent = '> [' + '█'.repeat(p) + ' '.repeat(20 - p) + '] ' + (p * 5) + '%';
      if (p >= 20) clearInterval(iv);
    }, 110);
  }, barDelay);

  sched('> analyzing file locations...', 'amber', 18);
  sched('> scanning disk sectors...', 'amber', 18);

  // Pause before the error
  delay += 500;

  sched('> ERROR: no disk location found for any recovered file.', 'red', 13);
  sched('>', '');
  sched('> these files are not stored on disk.',               'white', 20);
  sched('> this software cannot delete them.',                 'white', 20);
  sched('> they are stored in a directory it cannot access.', 'amber', 20);
  sched('>', '');
  sched('> session ended.', '');

  setTimeout(() => _finalCursor(terminal), delay + 600);
}

function _finalCursor(terminal) {
  const c = document.createElement('div');
  c.className = 'terminal-line cursor';
  c.style.cursor = 'pointer';
  c.title = 'click';
  terminal.appendChild(c);
  c.scrollIntoView({ behavior: window.recoveryScrollBehavior() });

  let interacted = false;
  let active = true;

  // ── Auto-fire ping after 8s OR on any click — same sequence either way ──
  const idleTimer = setTimeout(() => onActivate(), 8000);

  function removeActivationListeners() {
    terminal.removeEventListener('click', onActivate);
    terminal.removeEventListener('touchend', onTouchEnd);
  }

  function onTouchEnd(e) {
    e.preventDefault();
    onActivate();
  }

  function restart() {
    active = false;
    clearTimeout(idleTimer);
    removeActivationListeners();
    document.removeEventListener('keydown', onRebootKey);
    _reboot();
  }

  function onRebootKey(e) {
    if (e.key === 'r' || e.key === 'R') restart();
  }

  // ── Click / tap: "are you still there?" → ping → no route to host ──
  function onActivate() {
    if (!active || interacted) return;
    interacted = true;
    clearTimeout(idleTimer);
    c.classList.remove('cursor');
    c.style.cursor = 'default';
    removeActivationListeners();

    if (navigator.vibrate) navigator.vibrate([30, 20, 30]);

    // Step 1 — the question
    const youLine = document.createElement('div');
    youLine.className = 'terminal-line white';
    terminal.appendChild(youLine);
    youLine.scrollIntoView({ behavior: window.recoveryScrollBehavior() });

    _qt(youLine, 'are you still there?', 62, () => {
      if (!active) return;
      // Step 2 — system tries to reach her
      setTimeout(() => {
        if (!active) return;
        const pingLine = document.createElement('div');
        pingLine.className = 'terminal-line';
        terminal.appendChild(pingLine);
        pingLine.scrollIntoView({ behavior: window.recoveryScrollBehavior() });

        _qt(pingLine, '> pinging enjy...', 22, () => {
          if (!active) return;
          // Step 3 — animated dots: . → .. → ...
          const dotsLine = document.createElement('div');
          dotsLine.className = 'terminal-line';
          terminal.appendChild(dotsLine);
          dotsLine.scrollIntoView({ behavior: window.recoveryScrollBehavior() });

          let d = 0;
          const dotsIv = setInterval(() => {
            if (!active) { clearInterval(dotsIv); return; }
            d++;
            dotsLine.textContent = '.'.repeat(d);
            if (d >= 3) {
              clearInterval(dotsIv);

              // Step 4 — no route to host (red, haptic)
              setTimeout(() => {
                if (!active) return;
                const errLine = document.createElement('div');
                errLine.className = 'terminal-line red';
                terminal.appendChild(errLine);
                errLine.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
                if (navigator.vibrate) navigator.vibrate([60, 30, 120]);

                _qt(errLine, '> no route to host.', 26, () => {
                  if (!active) return;
                  // Step 5 — the punch (amber, slow, 1.5s after error)
                  setTimeout(() => {
                    if (!active) return;
                    const wasLine = document.createElement('div');
                    wasLine.className = 'terminal-line amber';
                    terminal.appendChild(wasLine);
                    wasLine.scrollIntoView({ behavior: window.recoveryScrollBehavior() });

                    _qt(wasLine, '> she was here.', 68, () => {
                      if (!active) return;
                      // Final cursor
                      setTimeout(() => {
                        if (!active) return;
                        const c2 = document.createElement('div');
                        c2.className = 'terminal-line cursor';
                        terminal.appendChild(c2);
                        c2.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
                        const restartBtn = document.createElement('button');
                        restartBtn.className = 'pw-submit restart-btn';
                        restartBtn.textContent = '[ restart ]';
                        restartBtn.onclick = restart;
                        terminal.appendChild(restartBtn);
                        restartBtn.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
                      }, 800);
                    });
                  }, 1500);
                });
              }, 400);
            }
          }, 650);
        });
      }, 1800);
    });
  }

  // Listen on the whole terminal so any click/tap triggers it, not just the tiny cursor glyph
  terminal.addEventListener('click', onActivate);
  terminal.addEventListener('touchend', onTouchEnd);

  // ── Reboot: press r ─────────────────────────────────────────────────
  document.addEventListener('keydown', onRebootKey);
}

function _printLines(terminal, lines, speed, done) {
  let delay = 0;
  lines.forEach(({ text, cls }) => {
    setTimeout(() => {
      const l = document.createElement('div');
      l.className = 'terminal-line' + (cls ? ' ' + cls : '');
      terminal.appendChild(l);
      _qt(l, text, speed);
      l.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
    }, delay);
    delay += text.length * speed + 260;
  });
  if (done) setTimeout(done, delay + 300);
}

// Quick typewriter utility
function _qt(el, text, speed, callback) {
  if (!text) return;
  let i = 0;
  const iv = setInterval(() => {
    el.textContent += text[i] || '';
    i++;
    if (i >= text.length) {
      clearInterval(iv);
      if (callback) setTimeout(callback, 150);
    }
  }, speed);
}

function _reboot() {
  const terminal = document.getElementById('terminal');
  terminal.style.transition = 'opacity 0.6s ease';
  terminal.style.opacity = '0';

  setTimeout(() => {
    // Reset all state
    window.endingTriggered = false;
    window.openedFiles = new Set();
    window.extraMemoryUnlocked = false;

    // Close viewer if open
    const viewer = document.getElementById('viewer');
    if (viewer) {
      viewer.classList.add('hidden');
      viewer.classList.remove('wa-mode', 'scanlines');
      const vc = document.getElementById('viewer-content');
      if (vc) vc.innerHTML = '';
    }

    // Stop any playing audio
    document.querySelectorAll('audio.wa-active-audio').forEach(a => a.pause());

    terminal.innerHTML = '';
    terminal.style.opacity = '1';

    // Restart boot
    if (window.startBoot) window.startBoot();
  }, 650);
}
