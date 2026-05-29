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

window.startRecovery = function () {
  const t = document.getElementById('terminal');

  function line(text, cls, speed) {
    return new Promise(resolve => {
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
        el.textContent += text[i] || '';
        i++;
        el.scrollIntoView({ behavior: 'smooth' });
        if (i >= text.length) { clearInterval(iv); setTimeout(resolve, 80); }
      }, s);
    });
  }

  function pause(ms) { return new Promise(r => setTimeout(r, ms)); }

  (async () => {
    await pause(400);
    await line('');
    await line('scanning sector 0x4A3F...', '', 16);
    await pause(300);

    // Fake scan progress bar
    await new Promise(resolve => {
      const barEl = document.createElement('div');
      barEl.className = 'terminal-line';
      barEl.textContent = '[░░░░░░░░░░░░░░░░░░░░] 0%';
      t.appendChild(barEl);

      let p = 0;
      const iv = setInterval(() => {
        p++;
        barEl.textContent = '[' + '█'.repeat(p) + '░'.repeat(20 - p) + '] ' + (p * 5) + '%';
        barEl.scrollIntoView({ behavior: 'smooth' });
        if (p >= 20) { clearInterval(iv); setTimeout(resolve, 200); }
      }, 55);
    });

    await line('found 6 memory fragments. attempting recovery.', 'amber', 14);
    await line('');
    await pause(500);

    _renderTable(t);
  })();
};

function _renderTable(t) {
  // Header row
  const hdr = document.createElement('div');
  hdr.className = 'terminal-line file-table-header';
  hdr.innerHTML =
    '<span class="col-file" style="font-weight:700">FILE</span>' +
    '<span class="col-size" style="font-weight:700">SIZE</span>' +
    '<span class="col-date" style="font-weight:700">DATE</span>' +
    '<span class="col-status" style="font-weight:700">STATUS</span>';
  t.appendChild(hdr);

  const div = document.createElement('div');
  div.className = 'terminal-line dim';
  div.textContent = '─'.repeat(66);
  t.appendChild(div);

  // Render each file row with 600ms stagger
  window.FILES.forEach((file, i) => {
    setTimeout(() => _renderRow(file, t), i * 600 + 200);
  });

  // Summary lines after all rows
  const summaryDelay = window.FILES.length * 600 + 800;
  setTimeout(() => _renderSummary(t), summaryDelay);
}

function _renderRow(file, t) {
  const row = document.createElement('div');
  row.className = 'terminal-line file-row-item';

  // File name — clickable button
  const fileCell = document.createElement('div');
  fileCell.className = 'col-file';

  const btn = document.createElement('button');
  btn.className = 'file-name-btn';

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

  btn.textContent = file.label;
  btn.title = 'Open ' + file.label;
  btn.onclick = () => window.openFile(file.id);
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
  t.appendChild(row);
  row.scrollIntoView({ behavior: 'smooth' });
}

// ── Instant render (used by skip button) ───────────────────────────────
window.startRecoveryInstant = function () {
  const t = document.getElementById('terminal');
  t.innerHTML = '';

  // Header
  const hdr = document.createElement('div');
  hdr.className = 'terminal-line file-table-header';
  hdr.innerHTML =
    '<span class="col-file" style="font-weight:700">FILE</span>' +
    '<span class="col-size" style="font-weight:700">SIZE</span>' +
    '<span class="col-date" style="font-weight:700">DATE</span>' +
    '<span class="col-status" style="font-weight:700">STATUS</span>';
  t.appendChild(hdr);

  const div = document.createElement('div');
  div.className = 'terminal-line dim';
  div.textContent = '─'.repeat(66);
  t.appendChild(div);

  // All rows — no stagger, bars shown full immediately
  window.FILES.forEach(file => _renderRowInstant(file, t));

  // Summary — no delays
  _renderSummaryInstant(t);
};

function _renderRowInstant(file, t) {
  const row = document.createElement('div');
  row.className = 'terminal-line file-row-item';

  const fileCell = document.createElement('div');
  fileCell.className = 'col-file';
  const btn = document.createElement('button');
  btn.className = 'file-name-btn';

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

  btn.textContent = file.label;
  btn.title = 'Open ' + file.label;
  btn.onclick = () => window.openFile(file.id);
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
    { text: '> recovery complete. 4 of 6 files partially recovered.',  cls: '' },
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

  const c = document.createElement('div');
  c.className = 'terminal-line cursor';
  t.appendChild(c);
  c.scrollIntoView({ behavior: 'smooth' });
}

function _renderSummary(t) {
  const lines = [
    { text: '',                                                                cls: '' },
    { text: '> recovery complete. 4 of 6 files partially recovered.',         cls: '' },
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
      el.scrollIntoView({ behavior: 'smooth' });
    }, d);
    d += 400;
  });

  setTimeout(() => {
    const c = document.createElement('div');
    c.className = 'terminal-line cursor';
    t.appendChild(c);
    c.scrollIntoView({ behavior: 'smooth' });
  }, d + 200);
}
