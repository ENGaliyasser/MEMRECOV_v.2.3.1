/* ─── viewer.js ─────────────────────────────────────────────────────────
   Handles the file viewer overlay.
   openFile(id) dispatches to the correct renderer based on file type.
──────────────────────────────────────────────────────────────────────── */

window.openedFiles = new Set();
let viewerOpener = null;
const ASSET_CACHE_VERSION = '20261210-2';

function _cacheBustedAsset(path) {
  const separator = path.indexOf('?') === -1 ? '?' : '&';
  return path + separator + 'v=' + ASSET_CACHE_VERSION;
}

window.openFile = function (fileId) {
  const file = window.FILES.find(f => f.id === fileId) ||
    (fileId === window.EXTRA_FILE.id && window.isMemoryUnlocked() ? window.EXTRA_FILE : null);
  if (!file) return;

  const viewer  = document.getElementById('viewer');
  const content = document.getElementById('viewer-content');

  viewerOpener = document.activeElement;
  viewer.setAttribute('aria-label', 'Opening ' + file.label);
  viewer.classList.remove('hidden');
  content.innerHTML = '';
  content.classList.remove('glitch-active');
  viewer.focus();

  window.openedFiles.add(file.id);
  window.updateRecoveryProgress();

  switch (file.type) {
    case 'clean':     _renderClean(file, content);     break;
    case 'partial':   _renderPartial(file, content);   break;
    case 'corrupted': _renderCorrupted(file, content);  break;
    case 'empty':     _renderEmpty(file, content);     break;
    case 'denied':    _renderDenied(file, content);    break;
    case 'whatsapp':  _renderWhatsApp(file, content);  break;
    case 'records':   _renderRecords(file, content);   break;
  }
};

window.closeViewer = function () {
  const viewer = document.getElementById('viewer');
  viewer.classList.add('hidden');
  viewer.classList.remove('scanlines', 'wa-mode');
  document.getElementById('viewer-content').innerHTML = '';
  window.updateRecoveryProgress();
  if (!window.endingTriggered && viewerOpener && viewerOpener.isConnected) viewerOpener.focus();
  viewerOpener = null;
};

// ─── Shared utilities ──────────────────────────────────────────────────

function _vLine(container, text, cls) {
  const el = document.createElement('div');
  el.className = 'viewer-line' + (cls ? ' ' + cls : '');
  el.textContent = text !== '' ? text : '\u00a0';
  container.appendChild(el);
  return el;
}

function _appendMessage(area, element) {
  const follow = area.scrollHeight - area.scrollTop - area.clientHeight <= 48;
  area.appendChild(element);
  if (follow) area.scrollTop = area.scrollHeight;
}

function _vHeader(container, file, recoveryCls) {
  _vLine(container, 'MEMRECOV > opening ' + file.label, '');
  _vLine(container, '─'.repeat(44), 'dim');
  _vLine(container, '\u00a0', '');

  let recoveryText = 'recovery: ';
  if (file.recovery === null) {
    recoveryText = 'ACCESS RESTRICTED';
  } else if (file.recovery === 100) {
    recoveryText += '100%  —  file integrity: INTACT';
  } else if (file.recovery === 0) {
    recoveryText += '0%';
  } else {
    recoveryText += file.recovery + '%  —  some data lost';
  }

  _vLine(container, recoveryText, recoveryCls || '');
  _vLine(container, '\u00a0', '');
  _vLine(container, 'CONTENT:', 'dim');
  _vLine(container, '\u00a0', '');
}

function _addCloseBtn(container) {
  _vLine(container, '─'.repeat(44), 'dim');
  const btn = document.createElement('button');
  btn.className = 'close-btn';
  btn.textContent = '[  close  ]';
  btn.onclick = () => window.closeViewer();
  container.appendChild(btn);
  btn.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
}

function _revealLines(container, lines, startDelay, interval, done) {
  let d = startDelay || 0;
  lines.forEach(({ text, type }) => {
    setTimeout(() => {
      const el = document.createElement('div');
      const cls = type === 'white'   ? 'white'
                : type === 'corrupt' ? 'corrupt'
                : type === 'amber'   ? 'amber'
                : type === 'dim'     ? 'dim'
                : '';
      el.className = 'viewer-line' + (cls ? ' ' + cls : '');
      el.textContent = text !== '' ? text : '\u00a0';
      container.appendChild(el);
      el.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
    }, d);
    d += interval || 80;
  });
  if (done) setTimeout(done, d + 200);
}

// ─── Render: CLEAN (100%) ──────────────────────────────────────────────

function _renderClean(file, container) {
  container.dataset.fileId = file.id;
  _vHeader(container, file, '');   // inherits green
  const lines = window.FILE_CONTENTS[file.id] || [];
  _revealLines(container, lines, 200, 85, () => {
    _addCloseBtn(container);
  });
}

// ─── Render: PARTIAL (87%) ─────────────────────────────────────────────

function _renderPartial(file, container) {
  container.dataset.fileId = file.id;
  _vHeader(container, file, 'amber');
  const lines = window.FILE_CONTENTS[file.id] || [];
  _revealLines(container, lines, 200, 90, () => {
    _addCloseBtn(container);
  });
}

// ─── Render: CORRUPTED (31% / 43%) ────────────────────────────────────

function _renderCorrupted(file, container) {
  container.dataset.fileId = file.id;

  // Scanlines + glitch
  document.getElementById('viewer').classList.add('scanlines');
  container.classList.add('glitch-active');
  setTimeout(() => {
    container.classList.remove('glitch-active');
  }, 1600);

  _vHeader(container, file, 'orange');

  const lines = window.FILE_CONTENTS[file.id] || [];
  _revealLines(container, lines, 300, 55, () => {
    document.getElementById('viewer').classList.remove('scanlines');
    _addCloseBtn(container);
  });
}

// ─── Render: EMPTY (0%) ────────────────────────────────────────────────

// ─── Unavailable image placeholder (camera-with-X SVG) ───────────────
function _makePlaceholder() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'white');
  svg.setAttribute('stroke-width', '1.5');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  // Camera body
  const body = document.createElementNS(ns, 'path');
  body.setAttribute('d', 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z');
  // Lens circle
  const lens = document.createElementNS(ns, 'circle');
  lens.setAttribute('cx', '12'); lens.setAttribute('cy', '13'); lens.setAttribute('r', '4');
  // Diagonal slash
  const slash = document.createElementNS(ns, 'line');
  slash.setAttribute('x1', '1'); slash.setAttribute('y1', '1');
  slash.setAttribute('x2', '23'); slash.setAttribute('y2', '23');
  svg.appendChild(body); svg.appendChild(lens); svg.appendChild(slash);
  return svg;
}

function _renderEmpty(file, container) {
  container.dataset.fileId = file.id;
  const viewer = document.getElementById('viewer');

  const PHOTOS = [
    'photos/Screenshot 2026-05-29 224858.png',
    'photos/Screenshot 2026-05-29 224943.png',
    'photos/Screenshot 2026-05-29 224954.png',
    'photos/Screenshot 2026-05-29 225012.png',
  ];

  // 100 slots — real photos at positions 8, 25, 58, 82
  const REAL_SLOTS = { 8: 0, 25: 1, 58: 2, 82: 3 };
  const sequence = [];
  for (let i = 0; i < 100; i++) {
    sequence.push(REAL_SLOTS[i] !== undefined
      ? { real: true,  src: PHOTOS[REAL_SLOTS[i]] }
      : { real: false });
  }

  _vLine(container, 'MEMRECOV > opening ' + file.label, '');
  _vLine(container, '─'.repeat(44), 'dim');
  _vLine(container, '\u00a0', '');
  _vLine(container, 'recovery: 0%   —   attempting reconstruction...', 'red');
  _vLine(container, '\u00a0', '');

  setTimeout(() => _vLine(container, 'scanning 847 memory fragments...', ''), 500);
  setTimeout(() => _vLine(container, 'found 4 partially readable fragments.', 'amber'), 1400);
  setTimeout(() => { _vLine(container, 'loading...', 'dim'); _vLine(container, '\u00a0', ''); }, 2000);

  // Build grid with items appearing 15ms apart
  let faceGrid;
  setTimeout(() => {
    faceGrid = document.createElement('div');
    faceGrid.className = 'face-grid';
    container.appendChild(faceGrid);
    faceGrid.scrollIntoView({ behavior: window.recoveryScrollBehavior() });

    sequence.forEach((entry, i) => {
      setTimeout(() => {
        const item = document.createElement('div');
        item.className = 'face-grid-item';
        if (entry.real) {
          const img = document.createElement('img');
          img.src = _cacheBustedAsset(entry.src);
          img.className = 'face-grid-img';
          item.appendChild(img);
        } else {
          item.classList.add('face-placeholder');
          item.appendChild(_makePlaceholder());
        }
        faceGrid.appendChild(item);
        viewer.scrollTop = viewer.scrollHeight;
      }, i * 15);
    });
  }, 2400);

  // Last item at 2400 + 99×15 = 3885ms  →  ~1.1s viewing  →  error at 5000ms

  setTimeout(() => {
    _vLine(container, '\u00a0', '');
    const e = _vLine(container, 'ERROR: fragment integrity compromised. collapsing.', 'red');
    e.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
  }, 4900);

  setTimeout(() => {
    if (!faceGrid) return;
    faceGrid.querySelectorAll('.face-grid-item').forEach(item => {
      setTimeout(() => item.classList.add('face-failing'), Math.floor(Math.random() * 100));
    });
    setTimeout(() => { if (faceGrid) faceGrid.remove(); }, 450);
  }, 5200);

  // Unavailable list
  let listT = 5700;

  setTimeout(() => {
    _vLine(container, '\u00a0', '');
    _vLine(container, 'remaining fragments:', 'dim');
    _vLine(container, '\u00a0', '');
  }, listT); listT += 500;

  for (let i = 5; i <= 250; i++) {
    const n = String(i).padStart(3, '0');
    const dots = '\u00b7'.repeat(Math.floor(Math.random() * 5) + 3);
    setTimeout((num, d) => {
      _vLine(container, 'fragment ' + num + '/847  ' + d + '  UNAVAILABLE', 'red');
      viewer.scrollTop = viewer.scrollHeight;
    }, listT, n, dots);
    listT += 9;
  }

  // ellipsis
  setTimeout(() => {
    _vLine(container, ' ', '');
    _vLine(container, '[ ... 593 more fragments ... ]', 'dim');
    _vLine(container, '\u00a0', '');
    viewer.scrollTop = viewer.scrollHeight;
  }, listT); listT += 700;

  // Summary
  setTimeout(() => {
    _vLine(container, 'fragments detected  :  847', '');
    _vLine(container, 'fragments rendered  :  4', 'amber');
    _vLine(container, 'fragments lost      :  843', 'red');
    _vLine(container, '\u00a0', '');
    viewer.scrollTop = viewer.scrollHeight;
  }, listT); listT += 600;

  // Separator
  setTimeout(() => {
    _vLine(container, '─'.repeat(44), 'dim');
    _vLine(container, '\u00a0', '');
  }, listT); listT += 900;

  // Final fade-in messages
  setTimeout(() => {
    const m1 = document.createElement('div');
    m1.className = 'viewer-line white';
    m1.style.opacity = '0';
    m1.style.transition = 'opacity 1.8s ease';
    m1.textContent = 'this file cannot be recovered.';
    container.appendChild(m1);
    viewer.scrollTop = viewer.scrollHeight;
    requestAnimationFrame(() => requestAnimationFrame(() => { m1.style.opacity = '1'; }));
  }, listT); listT += 2800;

  setTimeout(() => {
    const m2 = document.createElement('div');
    m2.className = 'viewer-line white';
    m2.style.opacity = '0';
    m2.style.transition = 'opacity 1.8s ease';
    m2.textContent = 'it was the largest file.';
    container.appendChild(m2);
    viewer.scrollTop = viewer.scrollHeight;
    requestAnimationFrame(() => requestAnimationFrame(() => { m2.style.opacity = '1'; }));
  }, listT); listT += 2800;

  setTimeout(() => {
    _addCloseBtn(container);
  }, listT);
}

// ─── Render: DENIED ────────────────────────────────────────────────────

function _renderDenied(file, container) {
  container.dataset.fileId = file.id;

  _vLine(container, 'MEMRECOV > opening ' + file.label, '');
  _vLine(container, '─'.repeat(44), 'dim');
  _vLine(container, '\u00a0', '');
  _vLine(container, 'ACCESS RESTRICTED', 'red');
  if (navigator.vibrate) navigator.vibrate([100, 50, 150]);
  _vLine(container, '\u00a0', '');
  _vLine(container, 'this file requires authorization.', '');
  _vLine(container, '\u00a0', '');
  _addCloseBtn(container);

  let attempts = 0;

  function prompt() {
    if (attempts >= 3) {
      _vLine(container, '\u00a0', '');
      _vLine(container, 'this file cannot be opened.', 'amber');
      _vLine(container, 'some things are not recoverable through software.', 'amber');
      _vLine(container, '\u00a0', '');
      return;
    }

    const row = document.createElement('form');
    row.className = 'viewer-line pw-row';
    container.appendChild(row);
    row.scrollIntoView({ behavior: window.recoveryScrollBehavior() });

    const label = document.createElement('label');
    label.textContent = 'enter password: ';
    label.htmlFor = 'denied-password';
    row.appendChild(label);

    const input = document.createElement('input');
    input.type = 'password';
    input.id = 'denied-password';
    input.autocomplete = 'off';
    input.className = 'pw-input';
    row.appendChild(input);

    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'pw-submit';
    submit.textContent = '[ enter ]';
    row.appendChild(submit);

    setTimeout(() => { if (row.isConnected) input.focus(); }, 60);

    row.addEventListener('submit', function onSubmit(e) {
      e.preventDefault();
      row.removeEventListener('submit', onSubmit);

      const pw = (input.value || '').trim().toLowerCase().replace(/\s+/g, ' ');
      input.remove();
      submit.remove();

      // Replace with block display
      const pwDisplay = document.createElement('span');
      pwDisplay.style.letterSpacing = '3px';
      pwDisplay.textContent = '█'.repeat(Math.max(input.value.length, 3));
      row.appendChild(pwDisplay);

      if (pw === 'i love u') {
        sessionStorage.setItem('memrecov_return_files', Array.from(window.openedFiles).join(','));
        sessionStorage.setItem('memrecov_return_extra', window.extraMemoryUnlocked ? '1' : '0');
        window.closeViewer();
        sessionStorage.setItem('memrecov_reason_unlocked', '1');
        window.location.assign('reason.html');
        return;
      }

      attempts++;

      setTimeout(() => {
        if (!row.isConnected) return;
        if (navigator.vibrate) navigator.vibrate(180);
        _vLine(container, '> incorrect.', 'red');
        _vLine(container, '\u00a0', '');
        container.lastChild.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
        setTimeout(() => { if (row.isConnected) prompt(); }, 600);
      }, 350);
    });
  }

  prompt();
}

// ─── Render: WHATSAPP ──────────────────────────────────────────────────

function _renderWhatsApp(file, container) {
  container.dataset.fileId = file.id;

  // Switch viewer into WA mode (removes terminal padding)
  document.getElementById('viewer').classList.add('wa-mode');

  // ── Scaffold ──
  const wrapper = document.createElement('div');
  wrapper.className = 'wa-wrapper';
  container.appendChild(wrapper);

  // Header
  const header = document.createElement('div');
  header.className = 'wa-header';

  const backBtn = document.createElement('button');
  backBtn.className = 'wa-back';
  backBtn.title = 'Close';
  backBtn.setAttribute('aria-label', 'Close');
  backBtn.textContent = '←';
  backBtn.onclick = () => window.closeViewer();

  const avatar = document.createElement('div');
  avatar.className = 'wa-avatar';
  avatar.textContent = 'E';

  const contactInfo = document.createElement('div');
  contactInfo.className = 'wa-contact-info';

  const nameEl = document.createElement('div');
  nameEl.className = 'wa-contact-name';
  nameEl.textContent = 'Enjy';

  const statusEl = document.createElement('div');
  statusEl.className = 'wa-contact-status';
  statusEl.textContent = 'last seen a long time ago';

  contactInfo.appendChild(nameEl);
  contactInfo.appendChild(statusEl);
  header.appendChild(backBtn);
  header.appendChild(avatar);
  header.appendChild(contactInfo);
  wrapper.appendChild(header);

  // Messages area
  const msgArea = document.createElement('div');
  msgArea.className = 'wa-messages';
  wrapper.appendChild(msgArea);

  // Input bar (decorative — disabled)
  const inputBar = document.createElement('div');
  inputBar.className = 'wa-input-bar';

  const inputField = document.createElement('div');
  inputField.className = 'wa-input-field';
  inputField.textContent = 'Type a message';

  const sendBtn = document.createElement('div');
  sendBtn.className = 'wa-send-btn';
  sendBtn.textContent = '➤';

  inputBar.appendChild(inputField);
  inputBar.appendChild(sendBtn);
  wrapper.appendChild(inputBar);

  // ── System note at top ──
  const sysMsg = document.createElement('div');
  sysMsg.className = 'wa-system-msg';
  sysMsg.textContent = 'recovery: 13%  —  heavy corruption\nnone of these were lost. they were never delivered.';
  msgArea.appendChild(sysMsg);

  // ── Cascade messages ──
  const messages = window.FILE_CONTENTS[file.id] || [];
  let delay = 600;
  let lastDate = null;

  messages.forEach((msg, i) => {

    // ── System note (no bubble, no typing) ──────────────────────────
    if (msg.type === 'note') {
      setTimeout(() => {
        const sysNote = document.createElement('div');
        sysNote.className = 'wa-system-msg wa-inline-note';
        sysNote.textContent = msg.text;
        _appendMessage(msgArea, sysNote);
      }, delay);
      delay += 500;
      return;
    }

    // Date separator
    if (msg.date && msg.date !== lastDate) {
      const sepDate = msg.date;
      setTimeout(() => {
        const sep = document.createElement('div');
        sep.className = 'wa-date-sep';
        sep.textContent = sepDate;
        _appendMessage(msgArea, sep);
      }, delay);
      delay += 350;
      lastDate = msg.date;
    }

    // ── Corrupted (instant pop — no typing indicator) ────────────────
    if (msg.type === 'corrupted') {
      setTimeout(() => {
        const wrap = document.createElement('div');
        wrap.className = 'wa-message-wrap';
        const bubble = document.createElement('div');
        bubble.className = 'wa-bubble wa-bubble-corrupted';
        const textEl = document.createElement('span');
        textEl.className = 'wa-corrupt-text';
        textEl.textContent = '⊘  corrupted';
        bubble.appendChild(textEl);
        const meta = document.createElement('span');
        meta.className = 'wa-meta';
        const timeEl = document.createElement('span');
        timeEl.className = 'wa-time';
        timeEl.textContent = msg.time || '';
        meta.appendChild(timeEl);
        bubble.appendChild(meta);
        wrap.appendChild(bubble);
        _appendMessage(msgArea, wrap);
      }, delay);
      delay += 50;
      return;
    }

    // ── Deleted message (no typing) ──────────────────────────────────
    if (msg.type === 'deleted') {
      setTimeout(() => {
        const wrap = document.createElement('div');
        wrap.className = 'wa-message-wrap';
        const bubble = document.createElement('div');
        bubble.className = 'wa-bubble wa-bubble-deleted';
        const delHeader = document.createElement('div');
        delHeader.className = 'wa-deleted-header';
        delHeader.textContent = '⊗  typed. deleted after 3 seconds.';
        const textEl = document.createElement('span');
        textEl.className = 'wa-text wa-deleted-text';
        textEl.style.whiteSpace = 'pre-line';
        textEl.textContent = msg.text || '';
        const meta = document.createElement('span');
        meta.className = 'wa-meta';
        const timeEl = document.createElement('span');
        timeEl.className = 'wa-time';
        timeEl.textContent = msg.time || '';
        const tickEl = document.createElement('span');
        tickEl.className = 'wa-tick';
        tickEl.textContent = '⏱';
        meta.appendChild(timeEl);
        meta.appendChild(tickEl);
        bubble.appendChild(delHeader);
        bubble.appendChild(textEl);
        bubble.appendChild(meta);
        wrap.appendChild(bubble);
        _appendMessage(msgArea, wrap);
      }, delay);
      delay += 600;
      return;
    }

    // ── Typing indicator for sent / draft / partial ──────────────────
    const safeText = msg.text || '';
    const typingMs = msg.type === 'draft' ? 1100 : safeText.length > 60 ? 1200 : 700;
    const typingId = 'wa-typing-' + i;

    setTimeout(() => {
      const typingWrap = document.createElement('div');
      typingWrap.className = 'wa-typing-wrap';
      const dots = document.createElement('div');
      dots.className = 'wa-typing';
      dots.id = typingId;
      [1,2,3].forEach(() => {
        const s = document.createElement('span');
        dots.appendChild(s);
      });
      typingWrap.appendChild(dots);
      _appendMessage(msgArea, typingWrap);
    }, delay);

    delay += typingMs;

    if (msg.type === 'draft') {
      // Draft: typing stops mid-word — "ya enjy" + blinking cursor, no tick
      setTimeout(() => {
        const el = document.getElementById(typingId);
        if (el && el.parentElement) el.parentElement.remove();
        const wrap = document.createElement('div');
        wrap.className = 'wa-message-wrap';
        const bubble = document.createElement('div');
        bubble.className = 'wa-bubble wa-draft-bubble';
        const textWrap = document.createElement('div');
        textWrap.className = 'wa-draft-wrap';
        const draftText = document.createElement('span');
        draftText.className = 'wa-draft-text';
        draftText.textContent = 'ya enjy';
        const cur = document.createElement('span');
        cur.className = 'wa-draft-cursor';
        textWrap.appendChild(draftText);
        textWrap.appendChild(cur);
        bubble.appendChild(textWrap);
        const meta = document.createElement('span');
        meta.className = 'wa-meta';
        const timeEl = document.createElement('span');
        timeEl.className = 'wa-time';
        timeEl.textContent = msg.time || '';
        meta.appendChild(timeEl);
        bubble.appendChild(meta);
        wrap.appendChild(bubble);
        _appendMessage(msgArea, wrap);
      }, delay);
      delay += 220;

    } else {
      // sent / partial: split \n → each line = its own rapid-fire bubble
      const rawLines = safeText.split('\n');
      const parts = [];
      rawLines.forEach(line => {
        const trimmed = line.trim();
        if (!trimmed) return;
        const blockCount = (trimmed.match(/█/g) || []).length;
        if (blockCount / trimmed.length > 0.5) {
          parts.push({ type: 'corrupted' });
        } else {
          const clean = trimmed.replace(/█+/g, '').trim();
          if (clean) parts.push({ type: 'text', text: clean });
        }
      });
      if (parts.length === 0) parts.push({ type: 'text', text: safeText });

      parts.forEach((part, pi) => {
        const isLast = pi === parts.length - 1;
        setTimeout(() => {
          if (pi === 0) {
            const el = document.getElementById(typingId);
            if (el && el.parentElement) el.parentElement.remove();
          }
          const wrap = document.createElement('div');
          wrap.className = 'wa-message-wrap';
          const bubble = document.createElement('div');
          if (part.type === 'corrupted') {
            bubble.className = 'wa-bubble wa-bubble-corrupted';
            const textEl = document.createElement('span');
            textEl.className = 'wa-corrupt-text';
            textEl.textContent = '⊘  corrupted';
            bubble.appendChild(textEl);
          } else {
            bubble.className = 'wa-bubble';
            const textEl = document.createElement('span');
            textEl.className = 'wa-text';
            textEl.textContent = part.text;
            bubble.appendChild(textEl);
          }
          if (isLast) {
            const meta = document.createElement('span');
            meta.className = 'wa-meta';
            const timeEl = document.createElement('span');
            timeEl.className = 'wa-time';
            timeEl.textContent = msg.time || '';
            const tickEl = document.createElement('span');
            tickEl.className = 'wa-tick';
            tickEl.textContent = '⏱';
            meta.appendChild(timeEl);
            meta.appendChild(tickEl);
            bubble.appendChild(meta);
          }
          wrap.appendChild(bubble);
          _appendMessage(msgArea, wrap);
        }, delay + pi * 160);
      });

      delay += parts.length * 160 + 220;
    }
  });

  // ── End note ──
  setTimeout(() => {
    const note = document.createElement('div');
    note.className = 'wa-end-note';
    note.textContent = '13 messages recovered. ~60 corrupted or deleted.';
    _appendMessage(msgArea, note);
    requestAnimationFrame(() => requestAnimationFrame(() => note.classList.add('visible')));
  }, delay + 800);
}

// ─── Render: RECORDS (real voice messages) ─────────────────────────────

function _renderRecords(file, container) {
  container.dataset.fileId = file.id;
  document.getElementById('viewer').classList.add('wa-mode');

  // ── Scaffold (same header structure as WhatsApp) ──
  const wrapper = document.createElement('div');
  wrapper.className = 'wa-wrapper';
  container.appendChild(wrapper);

  // Header
  const header = document.createElement('div');
  header.className = 'wa-header';

  const backBtn = document.createElement('button');
  backBtn.className = 'wa-back';
  backBtn.title = 'Close';
  backBtn.setAttribute('aria-label', 'Close');
  backBtn.textContent = '←';
  backBtn.onclick = () => {
    // Stop any playing audio before closing
    document.querySelectorAll('.wa-active-audio').forEach(a => a.pause());
    window.closeViewer();
  };

  const avatar = document.createElement('div');
  avatar.className = 'wa-avatar';
  avatar.textContent = 'E';

  const contactInfo = document.createElement('div');
  contactInfo.className = 'wa-contact-info';

  const nameEl = document.createElement('div');
  nameEl.className = 'wa-contact-name';
  nameEl.textContent = 'Enjy';

  const statusEl = document.createElement('div');
  statusEl.className = 'wa-contact-status';
  statusEl.textContent = 'voice messages — 10 of 61 recovered';

  contactInfo.appendChild(nameEl);
  contactInfo.appendChild(statusEl);
  header.appendChild(backBtn);
  header.appendChild(avatar);
  header.appendChild(contactInfo);
  wrapper.appendChild(header);

  // Messages area
  const msgArea = document.createElement('div');
  msgArea.className = 'wa-messages';
  wrapper.appendChild(msgArea);

  // Input bar (decorative)
  const inputBar = document.createElement('div');
  inputBar.className = 'wa-input-bar';
  const inputField = document.createElement('div');
  inputField.className = 'wa-input-field';
  inputField.textContent = 'Type a message';
  const sendBtn = document.createElement('div');
  sendBtn.className = 'wa-send-btn';
  sendBtn.textContent = '➤';
  inputBar.appendChild(inputField);
  inputBar.appendChild(sendBtn);
  wrapper.appendChild(inputBar);

  // System note at top
  const sysMsg = document.createElement('div');
  sysMsg.className = 'wa-system-msg';
  sysMsg.textContent = 'recovery: 23%  —  severe data loss\n10 of 61 voice messages recovered';
  msgArea.appendChild(sysMsg);

  // ── Cascade voice messages with date separators ──
  const messages = window.FILE_CONTENTS[file.id] || [];
  let delay = 120;
  let lastDate = null;
  let activeAudio = null;

  messages.forEach((msg, i) => {
    // Date separator
    if (msg.date !== lastDate) {
      const sepDate = msg.date;
      setTimeout(() => {
        const sep = document.createElement('div');
        sep.className = 'wa-date-sep';
        sep.textContent = sepDate;
        _appendMessage(msgArea, sep);
      }, delay);
      delay += 260;
      lastDate = msg.date;
    }

    // Build and insert voice bubble
    setTimeout(() => {
      const wrap = msg.corrupted ? _buildCorruptedVoiceBubble(msg) : _buildVoiceBubble(msg);
      _appendMessage(msgArea, wrap);
    }, delay);

    delay += msg.corrupted ? 70 : 180;
  });

  // End note
  setTimeout(() => {
    const note = document.createElement('div');
    note.className = 'wa-end-note';
    note.textContent = '10 voice messages recovered. 51 corrupted or lost.';
    _appendMessage(msgArea, note);
    requestAnimationFrame(() => requestAnimationFrame(() => note.classList.add('visible')));
  }, delay + 600);
}

// ── Voice bubble builder ────────────────────────────────────────────────

function _buildVoiceBubble(msg) {
  const wrap = document.createElement('div');
  wrap.className = 'wa-message-wrap wa-message-received';

  // Avatar
  const avatarEl = document.createElement('div');
  avatarEl.className = 'wa-recv-avatar';
  avatarEl.textContent = 'E';

  // Bubble
  const bubble = document.createElement('div');
  bubble.className = 'wa-voice-bubble';

  // Inner row: [play] [waveform]
  const inner = document.createElement('div');
  inner.className = 'wa-voice-content';

  // Play/pause button
  const playBtn = document.createElement('button');
  playBtn.className = 'wa-voice-play';
  playBtn.setAttribute('aria-label', 'Play voice message');
  playBtn.textContent = '▶';

  // Waveform
  const waveformEl = document.createElement('div');
  waveformEl.className = 'wa-voice-waveform';

  const bars = _generateBars(msg.file, 36);
  bars.forEach((h, idx) => {
    const bar = document.createElement('div');
    bar.className = 'wa-wave-bar';
    bar.style.height = Math.round(h * 100) + '%';
    bar.dataset.i = idx;
    waveformEl.appendChild(bar);
  });

  inner.appendChild(playBtn);
  inner.appendChild(waveformEl);
  bubble.appendChild(inner);

  // Meta row: [duration] [time] [ticks]
  const meta = document.createElement('div');
  meta.className = 'wa-voice-meta';

  const durEl = document.createElement('span');
  durEl.className = 'wa-voice-duration';
  durEl.textContent = '0:00';

  const timeEl = document.createElement('span');
  timeEl.className = 'wa-time';
  timeEl.textContent = msg.time;

  const tickEl = document.createElement('span');
  tickEl.className = 'wa-tick-blue';
  tickEl.textContent = '✓✓';

  meta.appendChild(durEl);
  meta.appendChild(timeEl);
  meta.appendChild(tickEl);
  bubble.appendChild(meta);

  // Audio element
  const audio = new Audio(_cacheBustedAsset('records/' + encodeURIComponent(msg.file).replace(/%20/g, '%20')));
  audio.preload = 'metadata';
  bubble.appendChild(audio);
  const playbackError = document.createElement('div');
  playbackError.className = 'wa-playback-error';
  playbackError.setAttribute('role', 'status');
  bubble.appendChild(playbackError);

  audio.addEventListener('loadedmetadata', () => {
    const d = isFinite(audio.duration) ? audio.duration : 0;
    durEl.textContent = _fmtTime(d);
  });

  let playing = false;

  playBtn.addEventListener('click', () => {
    if (playing) {
      audio.pause();
      return;
    }
    // Stop any other active audio
    document.querySelectorAll('audio.wa-active-audio').forEach(a => {
      if (a !== audio) { a.pause(); }
    });
    audio.classList.add('wa-active-audio');
    playbackError.textContent = '';
    const p = audio.play();
    if (p) p.catch(() => {
      playing = false;
      playBtn.textContent = '▶';
      playBtn.setAttribute('aria-label', 'Play voice message');
      audio.classList.remove('wa-active-audio');
      playbackError.textContent = 'Unable to play this voice message.';
    });
  });

  audio.addEventListener('play', () => {
    playing = true;
    playBtn.textContent = '⏸';
    playBtn.setAttribute('aria-label', 'Pause voice message');
  });

  audio.addEventListener('pause', () => {
    playing = false;
    playBtn.textContent = '▶';
    playBtn.setAttribute('aria-label', 'Play voice message');
    audio.classList.remove('wa-active-audio');
  });

  audio.addEventListener('ended', () => {
    playing = false;
    playBtn.textContent = '▶';
    audio.classList.remove('wa-active-audio');
    audio.currentTime = 0;
    durEl.textContent = _fmtTime(audio.duration);
    waveformEl.querySelectorAll('.wa-wave-bar').forEach(b => b.classList.remove('played'));
  });

  audio.addEventListener('timeupdate', () => {
    if (!isFinite(audio.duration) || audio.duration === 0) return;
    const progress = audio.currentTime / audio.duration;
    const allBars = waveformEl.querySelectorAll('.wa-wave-bar');
    const playedCount = Math.floor(progress * allBars.length);
    allBars.forEach((b, idx) => {
      idx < playedCount ? b.classList.add('played') : b.classList.remove('played');
    });
    durEl.textContent = _fmtTime(audio.currentTime);
  });

  wrap.appendChild(avatarEl);
  wrap.appendChild(bubble);
  return wrap;
}

// ── Corrupted voice bubble (unrecoverable) ─────────────────────────────

function _buildCorruptedVoiceBubble(msg) {
  const wrap = document.createElement('div');
  wrap.className = 'wa-message-wrap wa-message-received';

  const avatarEl = document.createElement('div');
  avatarEl.className = 'wa-recv-avatar';
  avatarEl.style.opacity = '0.28';
  avatarEl.textContent = 'E';

  const bubble = document.createElement('div');
  bubble.className = 'wa-voice-bubble wa-voice-bubble-corrupted';

  const inner = document.createElement('div');
  inner.className = 'wa-voice-content';

  const icon = document.createElement('div');
  icon.className = 'wa-voice-play-disabled';
  icon.textContent = '\u2715';

  const waveformEl = document.createElement('div');
  waveformEl.className = 'wa-voice-waveform';
  const hPat = [40,70,30,55,25,65,35,50,28,60,45,32,58,22,48,38,62,28,50,40,55,30,68,25,42,58,35,72,28,48,62,32,55,42,70,28];
  for (let i = 0; i < 36; i++) {
    const bar = document.createElement('div');
    bar.className = 'wa-wave-bar wa-wave-bar-corrupted';
    bar.style.height = hPat[i] + '%';
    waveformEl.appendChild(bar);
  }

  inner.appendChild(icon);
  inner.appendChild(waveformEl);
  bubble.appendChild(inner);

  const meta = document.createElement('div');
  meta.className = 'wa-voice-meta';
  const corruptEl = document.createElement('span');
  corruptEl.className = 'wa-voice-corrupt-label';
  corruptEl.textContent = 'DATA CORRUPTED';
  const timeEl = document.createElement('span');
  timeEl.className = 'wa-time';
  timeEl.textContent = msg.time || '';
  meta.appendChild(corruptEl);
  meta.appendChild(timeEl);
  bubble.appendChild(meta);

  wrap.appendChild(avatarEl);
  wrap.appendChild(bubble);
  return wrap;
}

// Deterministic waveform bar heights seeded by filename
function _generateBars(filename, count) {
  let s = filename.split('').reduce((a, c) => ((a * 31) + c.charCodeAt(0)) | 0, 7);
  const out = [];
  for (let i = 0; i < count; i++) {
    s = ((s * 1664525 + 1013904223) | 0) >>> 0;
    out.push(0.18 + (s / 0xffffffff) * 0.82);
  }
  return out;
}

function _fmtTime(secs) {
  const s = Math.floor(secs || 0);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
