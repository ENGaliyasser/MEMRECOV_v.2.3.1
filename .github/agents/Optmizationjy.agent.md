---
name: Optmizationjy
description: Describe what this custom agent does and when to use it.
argument-hint: The inputs this agent expects, e.g., "a task to implement" or "a question to answer".
# tools: ['vscode', 'execute', 'read', 'agent', 'edit', 'search', 'web', 'todo'] # specify the tools this agent can use. If not set, all enabled tools are allowed.
---
# RECOVERED_CHATS.mem — Copilot Agent Spec

> A file recovery experience that becomes a love letter. Cold terminal. Warm devastation.

---

## Project Overview

**Name:** `RECOVERED_CHATS.mem`  
**Type:** Single-page web experience (no framework needed)  
**Stack:** Vanilla HTML + CSS + JavaScript  
**Target:** Desktop & Mobile responsive  
**Emotional arc:** Clinical → Corrupted → Human → Unanswerable  

---

## Experience Flow

```
BOOT SEQUENCE
     ↓
DEEP SCAN (fake hardware scan)
     ↓
FILE RECOVERY TABLE (6 files appear one by one)
     ↓
USER CLICKS FILES (3 behaviors: readable / corrupted / empty)
     ↓
FINAL PROMPT: delete all recovered files? [y/n]
     ↓
SYSTEM CANNOT DELETE — they are not stored on disk
```

---

## File Structure

```
recovered-chats/
│
├── index.html              ← entry point, full experience lives here
│
├── css/
│   ├── terminal.css        ← base terminal UI, fonts, colors, layout
│   ├── glitch.css          ← glitch animation for corrupted files
│   └── responsive.css      ← mobile/tablet breakpoints
│
├── js/
│   ├── boot.js             ← startup sequence, typewriter engine
│   ├── recovery.js         ← file table, scan animation, file registry
│   ├── viewer.js           ← file open/close, render modes (clean/corrupt/empty)
│   ├── ending.js           ← y/n keyboard listener, final sequence
│   └── files/
│       ├── enjy_first_meeting.js     ← 87% recovered
│       ├── enjy_laugh_kitchen.js     ← 31% recovered
│       ├── enjy_name.js              ← 100% recovered
│       ├── enjy_voice.js             ← 43% recovered
│       ├── enjy_face.js              ← 0% unrecoverable
│       ├── reason_she_left.js        ← ACCESS DENIED
│       └── enjy_unsent.js            ← WhatsApp unsent drafts (100% recovered)
│
└── assets/
    └── (optional: subtle audio — static noise, keypress sounds)
```

---

## Phase 1 — Boot Sequence

**File:** `js/boot.js`

The page loads black. Then text begins typing — one character at a time.

```
MEMRECOV v2.3.1
(c) memory recovery systems — all rights reserved

initializing...
loading kernel modules.............. OK
mounting storage volumes............. OK
scanning for data loss............... DETECTED

WARNING: catastrophic data loss detected
source: human memory — sector 0x4A3F "enjy"
estimated loss: unknown
initiating deep recovery scan...
```

**Implementation:**
- `typewriter(text, speed, callback)` — core utility, chains all sequences
- Each line fires after the previous finishes via callback chain
- `WARNING` line renders in amber `#FFB347` — everything else in green `#00FF41`
- Cursor blink: CSS `@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }`
- Boot completes → auto-calls `startRecovery()`

**Timing:**
```
Line 1-3:   instant (0ms delay between chars)
Line 4-6:   15ms per char
WARNING:    30ms per char — slow it down, let it land
Final line: 20ms per char → then 800ms pause → recovery begins
```

---

## Phase 2 — Recovery Scan

**File:** `js/recovery.js`

A fake progress bar runs. Then the file table appears, files populating one by one with animated progress bars.

```
scanning sector 0x4A3F...
[████████████████████] 100%
found 6 memory fragments. attempting recovery.
```

**File Registry** (defined in `recovery.js`):

```javascript
const FILES = [
  {
    id: "enjy_first_meeting",
    label: "enjy_first_meeting.mem",
    size: "2.3mb",
    date: "Mar 2022",
    recovery: 87,
    type: "partial",        // partial | corrupted | empty | denied
  },
  {
    id: "enjy_laugh_kitchen",
    label: "enjy_laugh_kitchen.mem",
    size: "1.2mb",
    date: "Nov 2022",
    recovery: 31,
    type: "corrupted",
  },
  {
    id: "enjy_name",
    label: "enjy_name.mem",
    size: "0.1kb",
    date: "—",
    recovery: 100,
    type: "clean",
  },
  {
    id: "enjy_voice",
    label: "enjy_voice.mem",
    size: "4.1mb",
    date: "Jun 2022",
    recovery: 43,
    type: "corrupted",
  },
  {
    id: "enjy_face",
    label: "enjy_face.mem",
    size: "8.7mb",
    date: "—",
    recovery: 0,
    type: "empty",
  },
  {
    id: "reason_she_left",
    label: "reason_she_left.mem",
    size: "???",
    date: "—",
    recovery: null,
    type: "denied",
  },
];
```

**Table render** (each row appears 600ms after the previous):
```
FILE                          SIZE    DATE       STATUS
──────────────────────────────────────────────────────────────
enjy_first_meeting.mem        2.3mb   Mar 2022   [████████░░] 87%
enjy_laugh_kitchen.mem        1.2mb   Nov 2022   [███░░░░░░░] 31%
enjy_name.mem                 0.1kb   —          [██████████] 100%
enjy_voice.mem                4.1mb   Jun 2022   [████░░░░░░] 43%
enjy_face.mem                 8.7mb   —          [░░░░░░░░░░] 0%  UNRECOVERABLE
reason_she_left.mem           ???     —          ACCESS DENIED
```

**Color rules:**
- 80–100%: green `#00FF41`
- 40–79%: amber `#FFB347`
- 1–39%: orange `#FF6B35`
- 0%: red `#FF4444` — `UNRECOVERABLE`
- ACCESS DENIED: red, blinking slowly

**After all files appear:**
```
> recovery complete. 5 of 6 files partially recovered.
> 1 file permanently lost: enjy_face.mem
> 1 file access restricted: reason_she_left.mem
>
> click any file to open. _
```

---

## Phase 3 — File Viewer

**File:** `js/viewer.js`

Clicking a file opens a modal/overlay panel — terminal style, dark, monospace.

### Behavior by type:

---

### `type: "clean"` — enjy_name.mem (100%)

White text. No corruption. The one thing that survived perfectly.

```
MEMRECOV > opening enjy_name.mem
────────────────────────────────

recovery: 100%
file integrity: INTACT

CONTENT:

Enjy.

That's it. That's the whole file.
The only thing in memory that survived without damage.
Not her face. Not her voice. Not the reasons.

Just her name.
Intact. Perfect. Unchanged.

────────────────────────────────
[close]
```

---

### `type: "partial"` — enjy_first_meeting.mem (87%)

Mostly readable. A few words replaced with `█████`. Emotional but legible.

```
MEMRECOV > opening enjy_first_meeting.mem
────────────────────────────────

recovery: 87%  — some data lost

CONTENT:

I met you and you were already healing from something.
I could see it. You didn't say it but I could see it.

You were strong in the way that █████████ people are strong —
not loud about it. Just... continuing.

I didn't know yet that you still had something
for your ██. I just knew you were the most
composed person in a room full of people falling apart.

I remember thinking: she is going to be █████████████.
I was right.

[87% of this file recovered — 13% permanently lost]

────────────────────────────────
[close]
```

---

### `type: "corrupted"` — enjy_laugh_kitchen.mem (31%)

Heavy corruption. CSS glitch effect fires on render. Most content unreadable.

```
MEMRECOV > opening enjy_laugh_kitchen.mem
────────────────────────────────

recovery: 31%  — severe data corruption

CONTENT:

█████████████████████████████████████
Y█u la█ghed and I ████████████████████
████████████████████████ kitchen ██████
the sound of it ████████████████████████
████████████ I remember ████████████████
that I felt ██████████████████████████
████████████████████████ at home ███████
█████████████████████████████████████
for the ██████████████████████ time.

[WARNING: 69% of this file is unrecoverable]

────────────────────────────────
[close]
```

**Glitch CSS:** `clip-path` animation slices the text in jarring horizontal cuts for 1.5 seconds on open, then settles.

---

### `type: "empty"` — enjy_face.mem (0%)

Opens to a black screen. Blinking cursor. Nothing else. The emptiness IS the content. Wait 4 seconds — then one line fades in.

```
MEMRECOV > opening enjy_face.mem
────────────────────────────────

recovery: 0%

_
```

*(4 second pause)*

```
this file cannot be recovered.

it was the largest file.
```

*(3 second pause)*

```
[close]
```

---

### `type: "denied"` — reason_she_left.mem

Password prompt that accepts anything and always rejects.

```
MEMRECOV > opening reason_she_left.mem
────────────────────────────────

ACCESS RESTRICTED

this file requires authorization.
enter password: ████████
> incorrect.

enter password: ████████████
> incorrect.

enter password: ███
> incorrect.

this file cannot be opened.
some things are not recoverable through software.

────────────────────────────────
[close]
```

After 3 failed attempts, the close button appears automatically.

---

### `type: "whatsapp"` — enjy_unsent_msgs.mem (100%)

Full-screen WhatsApp dark UI. One-sided chat — all outgoing bubbles, right-aligned, green. Every message has a `⏱` (not sent) indicator.

The cruel irony: **100% recovered. 0 delivered.**

**File entry:**
```javascript
{ id: 'enjy_unsent', label: 'enjy_unsent_msgs.mem', size: '14.2kb', date: '—', recovery: 100, type: 'whatsapp' }
```

**UI structure:**
- Header: avatar `E`, name "Enjy", status "last seen a long time ago", back button (← = close)
- Messages area: dark `#0b141a` background, green `#005c4b` bubbles right-aligned with tail
- Each message has a `⏱` not-sent indicator instead of WhatsApp ticks
- Messages cascade in with typing indicator (3 animated dots) between each
- Disabled input bar at bottom (visual only)
- After all messages: fade-in note — `"12 messages. 0 delivered."`

**Messages (in order):**
```
"hey"                                                  11:42 PM  ⏱
"are you up?"                                          11:43 PM  ⏱
"I've been thinking about what you said..."            12:07 AM  ⏱
"I just wanted to say I'm sorry..."                    12:09 AM  ⏱
"do you ever think about march?"                       12:31 AM  ⏱
"I've started writing this three times already..."     2:17 AM   ⏱  (long)
"I hope you're eating well"                            9:14 AM   ⏱
"want to get coffee sometime? no pressure."            3:22 PM   ⏱
"I saw something today that reminded me of you..."     6:48 PM   ⏱
"I'm not asking for anything..."                       10:55 PM  ⏱
"I miss you."                                          11:01 PM  ⏱
[empty draft — couldn't even start]                    11:02 PM  ⏱
```

**CSS file:** `css/whatsapp.css`  
**Colors:** `#0b141a` bg · `#202c33` header · `#005c4b` bubble · `#e9edef` text · `#8696a0` meta

---

## Phase 4 — The Ending

**File:** `js/ending.js`

After user closes the last file, or after 90 seconds idle, the terminal clears and the final prompt appears:

```
> all files reviewed.
>
> enjy_face.mem: permanently lost.
> reason_she_left.mem: access denied.
>
> delete all recovered files? [y/n] _
```

**Keyboard listener** — captures actual keypresses `y` and `n`.

**If `n`:**
```
> understood.
>
> files will remain.
>
> they always were going to.
>
> session ended. _
```

**If `y`:**
```
> deleting...
> [                    ]
> analyzing file locations...
> scanning disk sectors...
> ERROR: no disk location found for any recovered file.
>
> these files are not stored on disk.
> this software cannot delete them.
> they are stored in a directory it cannot access.
>
> session ended. _
```

Both endings: cursor blinks forever. No reload. No prompt. Just the blinking cursor in the dark.

---

## Responsive Design

**File:** `css/responsive.css`

### Desktop (≥768px)
- Full terminal window — centered, max-width 720px, padding 40px
- Monospace font size: 14px
- File table: full columns visible
- Viewer panel: overlays center of screen

### Mobile (<768px)
- Full viewport width, padding 16px
- Font size: 13px — still readable
- File table: hide `SIZE` and `DATE` columns — show only `FILE` and `STATUS`
- Progress bars: full width
- Viewer panel: full screen takeover
- Keyboard input for y/n: replaced with two tap buttons `[YES]` `[NO]` — tapping fires same logic
- Boot sequence text: wraps naturally, no horizontal scroll

### Key mobile rules:
```css
@media (max-width: 768px) {
  body { font-size: 13px; padding: 16px; }
  .col-size, .col-date { display: none; }
  .col-file { max-width: 60vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .viewer { position: fixed; inset: 0; overflow-y: auto; padding: 20px 16px; }
  .yn-buttons { display: flex; gap: 16px; margin-top: 24px; }
  .yn-buttons button { flex: 1; padding: 12px; font-family: monospace; font-size: 16px; }
  #keyboard-hint { display: none; } /* hide "press y or n" on mobile */
}
```

---

## Visual Design

**Color palette:**
```css
:root {
  --bg:           #000000;   /* pure black */
  --text-primary: #00FF41;   /* classic green — boot, table, prompts */
  --text-amber:   #FFB347;   /* WARNING lines, mid-recovery */
  --text-orange:  #FF6B35;   /* low recovery */
  --text-red:     #FF4444;   /* 0% / ACCESS DENIED */
  --text-white:   #F0F0F0;   /* clean file content — shifts the mode */
  --text-corrupt: #888888;   /* corrupted blocks █████ */
  --cursor:       #00FF41;   /* blinking cursor */
}
```

**Font:**
```html
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
```
```css
* { font-family: 'JetBrains Mono', 'Courier New', monospace; }
```

**Cursor blink:**
```css
@keyframes blink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0; }
}
.cursor::after {
  content: '_';
  animation: blink 1s step-end infinite;
  color: var(--cursor);
}
```

**Glitch (corrupted files):**
```css
@keyframes glitch {
  0%   { clip-path: inset(20% 0 60% 0); transform: translateX(-4px); }
  25%  { clip-path: inset(70% 0 10% 0); transform: translateX(4px); }
  50%  { clip-path: inset(40% 0 40% 0); transform: translateX(-2px); }
  75%  { clip-path: inset(10% 0 80% 0); transform: translateX(3px); }
  100% { clip-path: inset(0); transform: translateX(0); }
}
.glitch-active {
  animation: glitch 0.08s steps(1) 12;
}
```

---

## Typewriter Engine

Core utility used everywhere:

```javascript
function typewriter(element, text, speed = 20, callback = null) {
  let i = 0;
  const interval = setInterval(() => {
    element.textContent += text[i];
    i++;
    if (i >= text.length) {
      clearInterval(interval);
      if (callback) setTimeout(callback, 300);
    }
  }, speed);
}

function typeLine(text, speed, delay, callback) {
  setTimeout(() => {
    const line = document.createElement('div');
    line.className = 'terminal-line';
    document.getElementById('terminal').appendChild(line);
    typewriter(line, text, speed, callback);
    line.scrollIntoView({ behavior: 'smooth' });
  }, delay);
}
```

---

## Deployment

This is a static site — zero backend needed.

**Option 1 — GitHub Pages (free, shareable link):**
```
1. Push folder to GitHub repo
2. Settings → Pages → Deploy from main branch
3. Share: https://yourusername.github.io/recovered-chats
```

**Option 2 — Netlify (drag and drop):**
```
1. Go to netlify.com
2. Drag the folder onto the deploy zone
3. Get a link like: https://recovered-chats.netlify.app
```

**Option 3 — Send as a zip:**
```
Zip the folder. She opens index.html locally in any browser.
No internet required. Fully offline.
```

---

## Emotional Pacing — Key Timings

| Moment | Delay | Why |
|---|---|---|
| Boot lines | 15–30ms/char | Slower = more weight |
| `WARNING` line | 30ms/char | Most important line — slow it down |
| Files appearing | 600ms between each | Let each one land |
| `enjy_face.mem` empty screen | 4s silence | The silence is the content |
| Final `y` path — deleting bar | 3s fake progress | False hope before the error |
| Both endings — cursor blink | Forever | No closure. Just stillness. |

---

## What Makes This Hit

- The **coldest possible UI** delivering the **most human content**
- `reason_she_left.mem` — she'll try multiple passwords. Every rejection hurts.
- `enjy_face.mem` — 0%. The largest file. The most important one. Gone.
- `enjy_name.mem` — 100%. Just her name. That's the one thing that survived perfectly.
- The ending cannot delete the files. Because they were never on the disk.

---

*built for enjy. recovered from somewhere software cannot reach.*
