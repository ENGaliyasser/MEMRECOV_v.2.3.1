/* ─── recovery.js ───────────────────────────────────────────────────────
   File registry, fake scan animation, and file table rendering.
   startRecovery() is called at the end of the boot sequence.
──────────────────────────────────────────────────────────────────────── */

window.FILES = [
  { id: 'enjy_first_meeting', label: 'enjy_first_meeting.mem', size: '2.3mb', date: 'Mar 2022', recovery: 31,   type: 'corrupted' },
  { id: 'enjy_name',          label: 'enjy_name.mem',          size: '0.1kb', date: '—',        recovery: 100,  type: 'clean'     },
  { id: 'enjy_voice',         label: 'enjy_voice.mem',         size: '268kb',  date: 'Jan–Nov',  recovery: 23,   type: 'records'   },
  { id: 'enjy_face',          label: 'enjy_face.mem',          size: '6.3gb', date: '—',        recovery: 0,    type: 'empty'     },
  { id: 'reason_she_left',    label: 'reason_she_left.mem',    size: '???',   date: '—',        recovery: null, type: 'denied'    },
  { id: 'enjy_unsent',        label: 'enjy_unsent_msgs.mem',   size: '14.2kb',date: '—',        recovery: 13,   type: 'whatsapp'  },
];

window.EXTRA_FILE = {
  id: 'still_here', label: 'still_here.mem', size: '0.1kb', date: '—', recovery: 100, type: 'clean'
};

window.extraMemoryUnlocked = false;

window.isMemoryUnlocked = function () {
  return window.extraMemoryUnlocked;
};

function _memoryCursor() {
  const cursor = document.createElement('button');
  cursor.type = 'button';
  cursor.className = 'terminal-line cursor memory-cursor';
  cursor.setAttribute('aria-label', 'Inspect the cursor');
  cursor.onclick = () => {
    if (!document.getElementById('viewer').classList.contains('hidden')) return;
    window.extraMemoryUnlocked = true;
    window.openFile(window.EXTRA_FILE.id);
  };
  return cursor;
}

window.updateRecoveryProgress = function () {
  const table = document.getElementById('recovery-files');
  const progress = document.getElementById('recovery-progress');
  if (!table || !progress) return;

  if (window.isMemoryUnlocked() && !table.querySelector('.extra-memory-row')) {
    _renderRowInstant(window.EXTRA_FILE, table);
  }

  table.querySelectorAll('.file-row-item').forEach(row => {
    const opened = window.openedFiles.has(row.dataset.fileId);
    const button = row.querySelector('.file-name-btn');
    const label = button.querySelector('.file-label').textContent;
    button.querySelector('.file-opened').hidden = !opened;
    button.setAttribute('aria-label', label + (opened ? ', opened' : ', not opened'));
  });

  const count = window.FILES.filter(file => window.openedFiles.has(file.id)).length;
  progress.textContent = '> files explored: ' + count + ' of ' + window.FILES.length + '  (✓ = opened)';
  const continueButton = document.getElementById('continue-ending');
  continueButton.hidden = count !== window.FILES.length;
  continueButton.disabled = !document.getElementById('viewer').classList.contains('hidden');
};

function _fileButton(file) {
  const btn = document.createElement('button');
  btn.className = 'file-name-btn';
  btn.title = 'Open ' + file.label;
  btn.onclick = () => window.openFile(file.id);

  const label = document.createElement('span');
  label.className = 'file-label';
  label.textContent = file.label;
  btn.appendChild(label);

  const opened = document.createElement('span');
  opened.className = 'file-opened';
  opened.textContent = '✓';
  opened.setAttribute('aria-hidden', 'true');
  opened.hidden = !window.openedFiles.has(file.id);
  btn.appendChild(opened);
  btn.setAttribute('aria-label', file.label + (opened.hidden ? ', not opened' : ', opened'));
  return btn;
}

function _recoveryAreas(t) {
  const table = document.createElement('div');
  table.id = 'recovery-files';
  t.appendChild(table);

  const summary = document.createElement('div');
  t.appendChild(summary);

  const progress = document.createElement('div');
  progress.id = 'recovery-progress';
  progress.className = 'terminal-line';
  progress.setAttribute('aria-live', 'polite');
  t.appendChild(progress);

  const continueButton = document.createElement('button');
  continueButton.id = 'continue-ending';
  continueButton.className = 'pw-submit continue-ending';
  continueButton.textContent = '[ continue to ending ]';
  continueButton.hidden = true;
  continueButton.onclick = () => window.startEnding();
  t.appendChild(continueButton);

  const hint = document.createElement('div');
  hint.className = 'terminal-line command-hint';
  hint.textContent = '> hint: some things can only be found when you remember.';
  t.appendChild(hint);

  const form = document.createElement('form');
  form.className = 'command-form';
  const label = document.createElement('label');
  label.htmlFor = 'memory-command';
  label.textContent = 'command: ';
  const input = document.createElement('input');
  input.id = 'memory-command';
  input.className = 'command-input';
  input.autocomplete = 'off';
  const submit = document.createElement('button');
  submit.className = 'pw-submit';
  submit.type = 'submit';
  submit.textContent = '[ run ]';
  form.appendChild(label);
  form.appendChild(input);
  form.appendChild(submit);
  t.appendChild(form);

  const result = document.createElement('div');
  result.className = 'terminal-line white';
  result.setAttribute('aria-live', 'polite');
  t.appendChild(result);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const command = input.value.trim().toLowerCase();
    result.textContent = command === 'remember'
      ? '> for a moment, you were home to someone.'
      : '> command not recognized.';
    input.value = '';
  });

  window.updateRecoveryProgress();
  return { table, summary };
}

window.startRecovery = function (isCancelled, onScanComplete) {
  const t = document.getElementById('terminal');

  function line(text, cls, speed) {
    return new Promise(resolve => {
      if (isCancelled()) { resolve(); return; }
      const el = document.createElement('div');
      el.className = 'terminal-line' + (cls ? ' ' + cls : '');
      t.appendChild(el);

      if (!text) {
        el.innerHTML = '&nbsp;';
        resolve();
        return;
      }

      let i = 0;
      const s = speed || 16;
      const iv = setInterval(() => {
        if (isCancelled()) { clearInterval(iv); resolve(); return; }
        el.textContent += text[i] || '';
        i++;
        el.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
        if (i >= text.length) { clearInterval(iv); setTimeout(resolve, 80); }
      }, s);
    });
  }

  function pause(ms) { return new Promise(r => setTimeout(r, ms)); }

  (async () => {
    await pause(400);
    if (isCancelled()) return;
    await line('');
    await line('scanning sector 0x4A3F...', '', 16);
    await pause(300);
    if (isCancelled()) return;

    // Fake scan progress bar
    await new Promise(resolve => {
      const barEl = document.createElement('div');
      barEl.className = 'terminal-line';
      barEl.textContent = '[░░░░░░░░░░░░░░░░░░░░] 0%';
      t.appendChild(barEl);

      let p = 0;
      const iv = setInterval(() => {
        if (isCancelled()) { clearInterval(iv); resolve(); return; }
        p++;
        barEl.textContent = '[' + '█'.repeat(p) + '░'.repeat(20 - p) + '] ' + (p * 5) + '%';
        barEl.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
        if (p >= 20) { clearInterval(iv); setTimeout(resolve, 200); }
      }, 55);
    });

    if (isCancelled()) return;
    await line('found 6 memory fragments. attempting recovery.', 'amber', 14);
    await line('');
    await pause(500);

    if (isCancelled()) return;
    onScanComplete();
    _renderTable(t);
  })();
};

function _renderTable(t) {
  const { table, summary } = _recoveryAreas(t);
  // Header row
  const hdr = document.createElement('div');
  hdr.className = 'terminal-line file-table-header';
  hdr.innerHTML =
    '<span class="col-file" style="font-weight:700">FILE</span>' +
    '<span class="col-size" style="font-weight:700">SIZE</span>' +
    '<span class="col-date" style="font-weight:700">DATE</span>' +
    '<span class="col-status" style="font-weight:700">STATUS</span>';
  table.appendChild(hdr);

  const div = document.createElement('div');
  div.className = 'terminal-line dim';
  div.textContent = '─'.repeat(66);
  table.appendChild(div);

  // Render each file row with 600ms stagger
  window.FILES.forEach((file, i) => {
    setTimeout(() => _renderRow(file, table), i * 600 + 200);
  });

  // Summary lines after all rows
  const summaryDelay = window.FILES.length * 600 + 800;
  setTimeout(() => _renderSummary(summary), summaryDelay);
}

function _renderRow(file, t) {
  const row = document.createElement('div');
  row.className = 'terminal-line file-row-item';
  row.dataset.fileId = file.id;

  // File name — clickable button
  const fileCell = document.createElement('div');
  fileCell.className = 'col-file';

  const btn = _fileButton(file);

  if (file.type === 'denied') {
    btn.style.color = 'var(--text-red)';
    btn.style.animation = 'blink-text 1.8s step-end infinite';
  } else if (file.recovery === 0) {
    btn.style.color = 'var(--text-red)';
  } else if (file.recovery >= 80) {
    btn.style.color = 'var(--text-primary)';
  } else if (file.recovery >= 40) {
    btn.style.color = 'var(--text-amber)';
  } else {
    btn.style.color = 'var(--text-orange)';
  }

  fileCell.appendChild(btn);
  row.appendChild(fileCell);

  // Size
  const sizeCell = document.createElement('div');
  sizeCell.className = 'col-size';
  sizeCell.style.color = '#3a5a3a';
  sizeCell.textContent = file.size;
  row.appendChild(sizeCell);

  // Date
  const dateCell = document.createElement('div');
  dateCell.className = 'col-date';
  dateCell.style.color = '#3a5a3a';
  dateCell.textContent = file.date;
  row.appendChild(dateCell);

  // Status
  const statusCell = document.createElement('div');
  statusCell.className = 'col-status';

  if (file.type === 'denied') {
    statusCell.style.color = 'var(--text-red)';
    statusCell.textContent = 'ACCESS DENIED';
  } else if (file.recovery === 0) {
    statusCell.style.color = 'var(--text-red)';
    statusCell.textContent = '[░░░░░░░░░░] 0%  UNRECOVERABLE';
  } else {
    if (file.recovery >= 80)      statusCell.style.color = 'var(--text-primary)';
    else if (file.recovery >= 40) statusCell.style.color = 'var(--text-amber)';
    else                          statusCell.style.color = 'var(--text-orange)';

    statusCell.textContent = '[░░░░░░░░░░] 0%';

    // Animate bar filling
    const target = Math.round((file.recovery / 100) * 10);
    let cur = 0;
    const iv = setInterval(() => {
      cur++;
      const pct = Math.round((cur / 10) * 100);
      statusCell.textContent = '[' + '█'.repeat(cur) + '░'.repeat(10 - cur) + '] ' + pct + '%';
      if (cur >= target) {
        clearInterval(iv);
        statusCell.textContent = '[' + '█'.repeat(target) + '░'.repeat(10 - target) + '] ' + file.recovery + '%';
      }
    }, 90);
  }

  row.appendChild(statusCell);
  t.insertBefore(row, t.querySelector('.extra-memory-row'));
  row.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
}

// ── Instant render (used by skip button) ───────────────────────────────
window.startRecoveryInstant = function () {
  const t = document.getElementById('terminal');
  t.innerHTML = '';
  const { table, summary } = _recoveryAreas(t);

  // Header
  const hdr = document.createElement('div');
  hdr.className = 'terminal-line file-table-header';
  hdr.innerHTML =
    '<span class="col-file" style="font-weight:700">FILE</span>' +
    '<span class="col-size" style="font-weight:700">SIZE</span>' +
    '<span class="col-date" style="font-weight:700">DATE</span>' +
    '<span class="col-status" style="font-weight:700">STATUS</span>';
  table.appendChild(hdr);

  const div = document.createElement('div');
  div.className = 'terminal-line dim';
  div.textContent = '─'.repeat(66);
  table.appendChild(div);

  // All rows — no stagger, bars shown full immediately
  window.FILES.forEach(file => _renderRowInstant(file, table));

  // Summary — no delays
  _renderSummaryInstant(summary);
  window.updateRecoveryProgress();
};

function _renderRowInstant(file, t) {
  const row = document.createElement('div');
  row.className = 'terminal-line file-row-item';
  row.dataset.fileId = file.id;
  if (file.id === window.EXTRA_FILE.id) row.classList.add('extra-memory-row');

  const fileCell = document.createElement('div');
  fileCell.className = 'col-file';
  const btn = _fileButton(file);

  if (file.type === 'denied') {
    btn.style.color = 'var(--text-red)';
    btn.style.animation = 'blink-text 1.8s step-end infinite';
  } else if (file.recovery === 0) {
    btn.style.color = 'var(--text-red)';
  } else if (file.recovery >= 80) {
    btn.style.color = 'var(--text-primary)';
  } else if (file.recovery >= 40) {
    btn.style.color = 'var(--text-amber)';
  } else {
    btn.style.color = 'var(--text-orange)';
  }

  fileCell.appendChild(btn);
  row.appendChild(fileCell);

  const sizeCell = document.createElement('div');
  sizeCell.className = 'col-size';
  sizeCell.style.color = '#3a5a3a';
  sizeCell.textContent = file.size;
  row.appendChild(sizeCell);

  const dateCell = document.createElement('div');
  dateCell.className = 'col-date';
  dateCell.style.color = '#3a5a3a';
  dateCell.textContent = file.date;
  row.appendChild(dateCell);

  const statusCell = document.createElement('div');
  statusCell.className = 'col-status';

  if (file.type === 'denied') {
    statusCell.style.color = 'var(--text-red)';
    statusCell.textContent = 'ACCESS DENIED';
  } else if (file.recovery === 0) {
    statusCell.style.color = 'var(--text-red)';
    statusCell.textContent = '[░░░░░░░░░░] 0%  UNRECOVERABLE';
  } else {
    if (file.recovery >= 80)      statusCell.style.color = 'var(--text-primary)';
    else if (file.recovery >= 40) statusCell.style.color = 'var(--text-amber)';
    else                          statusCell.style.color = 'var(--text-orange)';

    const target = Math.round((file.recovery / 100) * 10);
    statusCell.textContent = '[' + '█'.repeat(target) + '░'.repeat(10 - target) + '] ' + file.recovery + '%';
  }

  row.appendChild(statusCell);
  t.appendChild(row);
}

function _renderSummaryInstant(t) {
  const lines = [
    { text: '',                                                         cls: '' },
    { text: '> recovery complete. 3 files partially recovered; 1 intact.', cls: '' },
    { text: '> 1 file permanently lost: enjy_face.mem',                cls: 'red' },
    { text: '> 1 file access restricted: reason_she_left.mem',         cls: 'amber' },
    { text: '',                                                         cls: '' },
    { text: '> click any file to open.',                               cls: '' },
  ];

  lines.forEach(({ text, cls }) => {
    const el = document.createElement('div');
    el.className = 'terminal-line' + (cls ? ' ' + cls : '');
    el.textContent = text || '\u00a0';
    t.appendChild(el);
  });

  const c = _memoryCursor();
  t.appendChild(c);
  c.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
}

function _renderSummary(t) {
  const lines = [
    { text: '',                                                                cls: '' },
    { text: '> recovery complete. 3 files partially recovered; 1 intact.',    cls: '' },
    { text: '> 1 file permanently lost: enjy_face.mem',                       cls: 'red' },
    { text: '> 1 file access restricted: reason_she_left.mem',                cls: 'amber' },
    { text: '',                                                                cls: '' },
    { text: '> click any file to open.',                                      cls: '' },
  ];

  let d = 0;
  lines.forEach(({ text, cls }) => {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'terminal-line' + (cls ? ' ' + cls : '');
      el.textContent = text || '\u00a0';
      t.appendChild(el);
      el.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
    }, d);
    d += 400;
  });

  setTimeout(() => {
    const c = _memoryCursor();
    t.appendChild(c);
    c.scrollIntoView({ behavior: window.recoveryScrollBehavior() });
  }, d + 200);
}
