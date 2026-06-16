/* ═══════════════════════════════════════════════════
   WHAT WE ALREADY FOLLOW — script.js
   ═══════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── DOM REFS ── */
  const printingVideo      = document.getElementById('printing-video');
  const sectionPrinting    = document.getElementById('section-printing');
  const sectionCollection  = document.getElementById('section-collection');
  const sectionInstruction = document.getElementById('section-instruction');
  const fixedHeader        = document.getElementById('fixed-header');
  const searchInput        = document.getElementById('search-input');
  const searchCount        = document.getElementById('search-count');
  const archiveGrid        = document.getElementById('archive-grid');
  const archiveContent     = document.getElementById('archive-content');
  const scanBeam           = document.getElementById('scan-beam');
  const scannerHBeam       = document.getElementById('scanner-h-beam');
  const scannerFlash       = document.getElementById('scanner-flash');
  const soundToggle        = document.getElementById('sound-toggle');
  const scanBeamLine       = document.getElementById('scan-beam-line');
  const scanBeamGlow       = document.getElementById('scan-beam-glow');
  const statusText         = document.getElementById('status-text');
  const pdfLink            = document.getElementById('pdf-link');
  const btnComplyOn        = document.getElementById('btn-comply-on');
  const btnComplyOff       = document.getElementById('btn-comply-off');
  const headerInsert       = document.getElementById('header-insert');
  const enterArchiveBtn    = document.getElementById('enter-archive-btn');
  const zoneYesEl          = document.getElementById('zone-yes');
  const zoneNoEl           = document.getElementById('zone-no');
  const limeOverlay        = document.getElementById('landing-lime-overlay');

  /* ── HELPERS ── */
  const show  = el => el && el.classList.remove('hidden');
  const hide  = el => el && el.classList.add('hidden');
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rnd   = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ── SECTION SHOW/HIDE ── */
  function showSection(el, useFlexDisplay) {
    if (!el) return;
    el.style.position = 'fixed';
    el.style.inset    = '0';
    el.style.display  = useFlexDisplay ? 'flex' : 'block';
  }
  function hideSection(el) {
    if (!el) return;
    el.style.display = 'none';
  }

  /* ── SCROLL TO BOTTOM ── */
  function scrollToBottom() {
    const t = document.body.scrollHeight;
    window.scrollTo({ top: t, behavior: 'instant' });
    document.documentElement.scrollTop = t;
    document.body.scrollTop = t;
  }
  scrollToBottom();
  document.addEventListener('DOMContentLoaded', scrollToBottom);
  window.addEventListener('load', () => {
    scrollToBottom();
    setTimeout(scrollToBottom, 100);
    setTimeout(scrollToBottom, 300);
    setTimeout(startDrift, 600);
    setTimeout(updateHeaderCenter, 400);
  });

  /* ── LANDING SCROLL LOCK ── */
  let landingScrollLocked = true;
  function unlockLandingScroll() { landingScrollLocked = false; }

  window.addEventListener('wheel', e => {
    if (landingScrollLocked) { e.preventDefault(); e.stopPropagation(); }
  }, { passive: false });
  window.addEventListener('keydown', e => {
    if (landingScrollLocked && ['ArrowUp','ArrowDown','PageUp','PageDown','Space',' '].includes(e.key))
      e.preventDefault();
  });
  window.addEventListener('touchmove', e => {
    if (landingScrollLocked) e.preventDefault();
  }, { passive: false });

  /* ── FLOATING YES/NO DRIFT ── */
  /* Cache viewport dimensions — NEVER read inside driftTick (causes layout) */
  let driftW = window.innerWidth, driftH = window.innerHeight;
  let BTN_SIZE = Math.round(driftW * 0.06);
  const MIN_GAP = 8;
  const drift = {
    yes: { x: driftW * 0.72, y: driftH * 0.25, vx: 0.70, vy: 0.48 },  /* ~27% faster */
    no:  { x: driftW * 0.76, y: driftH * 0.42, vx:-0.54, vy: 0.64 },
  };
  let driftActive = false, driftRaf = null;

  /* Update cached values only on resize — not every frame */
  window.addEventListener('resize', () => {
    driftW = window.innerWidth; driftH = window.innerHeight;
    BTN_SIZE = Math.round(driftW * 0.06);
  }, { passive: true });

  function driftTick() {
    if (!driftActive) return;
    /* All reads from cached variables — zero layout reads inside tick */
    const maxX = driftW - BTN_SIZE, maxY = driftH - BTN_SIZE;
    drift.yes.x += drift.yes.vx; drift.yes.y += drift.yes.vy;
    drift.no.x  += drift.no.vx;  drift.no.y  += drift.no.vy;
    ['yes','no'].forEach(k => {
      const d = drift[k];
      if (d.x <= 0)    { d.x = 0;    d.vx =  Math.abs(d.vx); }
      if (d.x >= maxX) { d.x = maxX; d.vx = -Math.abs(d.vx); }
      if (d.y <= 0)    { d.y = 0;    d.vy =  Math.abs(d.vy); }
      if (d.y >= maxY) { d.y = maxY; d.vy = -Math.abs(d.vy); }
    });
    const dx = drift.yes.x - drift.no.x, dy = drift.yes.y - drift.no.y;
    const dist = Math.sqrt(dx*dx + dy*dy), minDist = BTN_SIZE + MIN_GAP;
    if (dist < minDist && dist > 0) {
      const nx = dx/dist, ny = dy/dist, push = (minDist - dist) * 0.5;
      drift.yes.x = clamp(drift.yes.x + nx*push, 0, maxX);
      drift.yes.y = clamp(drift.yes.y + ny*push, 0, maxY);
      drift.no.x  = clamp(drift.no.x  - nx*push, 0, maxX);
      drift.no.y  = clamp(drift.no.y  - ny*push, 0, maxY);
      drift.yes.vx = nx * Math.abs(drift.yes.vx); drift.yes.vy = ny * Math.abs(drift.yes.vy);
      drift.no.vx  = -nx * Math.abs(drift.no.vx);  drift.no.vy  = -ny * Math.abs(drift.no.vy);
    }
    /* Write positions — elements are on GPU layers (will-change: left, top) */
    if (zoneYesEl) { zoneYesEl.style.left = drift.yes.x+'px'; zoneYesEl.style.top = drift.yes.y+'px'; }
    if (zoneNoEl)  { zoneNoEl.style.left  = drift.no.x +'px'; zoneNoEl.style.top  = drift.no.y +'px'; }
    driftRaf = requestAnimationFrame(driftTick);
  }

  function startDrift() {
    if (driftActive) return;
    driftActive = true;
    if (zoneYesEl) zoneYesEl.classList.add('landing-visible');
    if (zoneNoEl)  zoneNoEl.classList.add('landing-visible');
    driftTick();
  }
  function stopDrift() {
    driftActive = false;
    if (driftRaf) cancelAnimationFrame(driftRaf);
  }
  function hideLandingButtons() {
    stopDrift();
    if (zoneYesEl)   zoneYesEl.style.display   = 'none';
    if (zoneNoEl)    zoneNoEl.style.display    = 'none';
    if (limeOverlay) limeOverlay.style.display  = 'none';
  }

  [zoneYesEl, zoneNoEl].forEach(el => {
    if (!el) return;
    el.addEventListener('mouseenter', () => limeOverlay && limeOverlay.classList.add('hover-active'));
    el.addEventListener('mouseleave', () => limeOverlay && limeOverlay.classList.remove('hover-active'));
  });

  /* ── SCANNER FLASH ── */
  function triggerScannerFlash() {
    if (scannerFlash) {
      scannerFlash.classList.add('active');
      /* Rebuild grid AT the peak of the flash (white screen covers transition) */
      setTimeout(() => { buildGrid(); }, 100);
      setTimeout(() => scannerFlash.classList.remove('active'), 700);
    }
  }

  /* ── PDF DOWNLOAD — GitHub Pages safe ── */
  function downloadPDF() {
    const pdfPath = './haha_you_just_complied.pdf';
    /* Primary: programmatic anchor click (works on most hosts) */
    const link = document.createElement('a');
    link.href     = pdfPath;
    link.download = 'haha_you_just_complied.pdf';
    link.rel      = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    /* Fallback: open in new tab if download attr silently fails (GitHub Pages) */
    setTimeout(() => { window.open(pdfPath, '_blank'); }, 500);
  }
  const helpBtn   = document.getElementById('help-btn');
  const helpPanel = document.getElementById('help-panel');
  if (helpBtn && helpPanel) {
    helpBtn.addEventListener('click', e => {
      e.stopPropagation();
      const isHidden = helpPanel.hasAttribute('hidden');
      if (isHidden) { helpPanel.removeAttribute('hidden'); helpBtn.classList.add('active'); }
      else          { helpPanel.setAttribute('hidden','');  helpBtn.classList.remove('active'); }
    });
    /* Close panel when clicking elsewhere */
    document.addEventListener('click', () => {
      helpPanel.setAttribute('hidden', '');
      helpBtn.classList.remove('active');
    });
  }

  /* PRINT/DON'T PRINT removed — setComply no longer needed */

  /* ── COLLECTION IMAGES ── */
  const SRC_COUNT = 61, REPEATS = 4;
  function buildSrcList() {
    const list = [];
    for (let i = 0; i < SRC_COUNT; i++) for (let r = 0; r < REPEATS; r++) list.push(i);
    return list;
  }
  function srcFile(idx) {
    return `square%20collection/square%20grid${idx + 1}.jpg`;
  }

  /* ── PINNED / DAMAGE / SEARCHED ── */
  const pinnedSet   = new Set();
  const damageMap   = new Map();
  const searchedSrcs = new Set();
  function getDmg(n) { return damageMap.get(n) || 0; }
  function addDmg(n) { damageMap.set(n, Math.min(4, getDmg(n) + 1)); }

  /* ── BOOK ADVANCE (stub — no book panel, kept for scanner cycle) ── */
  function advanceSpread() { /* book panel removed */ }

  /* ── GRID BUILDER ── */
  const SIZE_POOL = [1,1,1,1,1,1,1,1,1,1, 2,2,2,2,2,2,2,2,2,2,2,2,2,2,2, 4,4,4];
  let searchMatchEls = [], persistentSearchSrc = null;

  function buildGrid() {
    const W = archiveContent ? archiveContent.offsetWidth : 0;
    if (W <= 0) { requestAnimationFrame(buildGrid); return; }
    const roughUnit = W < 400 ? 64 : W < 800 ? 80 : 96;
    const COLS = Math.max(3, Math.floor(W / roughUnit));
    const UNIT = Math.floor(W / COLS);

    const grid = {}, colH = new Array(COLS).fill(0);
    const srcList = shuffle(buildSrcList());
    const sizes   = shuffle([...SIZE_POOL, ...SIZE_POOL, ...SIZE_POOL]);
    const placements = [];
    let tileIndex = 0, sIdx = 0;

    function isAdj(col, row, n, srcIdx) {
      /* Check 3 cells outside the tile — prevents same image clustering */
      const R = 3;
      for (let dc = -R; dc <= n + R - 1; dc++) {
        for (let dr = -R; dr <= n + R - 1; dr++) {
          if (dc >= 0 && dc < n && dr >= 0 && dr < n) continue;
          if (grid[`${row+dr},${col+dc}`] === srcIdx) return true;
        }
      }
      return false;
    }
    function bestPos(n) {
      let bC = 0, bH = Infinity;
      for (let c = 0; c <= COLS - n; c++) {
        let h = 0;
        for (let dc = 0; dc < n; dc++) h = Math.max(h, colH[c+dc]);
        if (h < bH) { bH = h; bC = c; }
      }
      return { col: bC, baseRow: bH };
    }
    function fillGaps(col, n, baseRow) {
      for (let dc = 0; dc < n; dc++) {
        let r = colH[col+dc];
        while (r < baseRow) {
          placements.push({ spacer: true, row: r, col: col+dc, n: 1 });
          r++; colH[col+dc] = r;
        }
      }
    }
    function occupy(col, n, baseRow, srcIdx) {
      for (let dc = 0; dc < n; dc++) {
        for (let dr = 0; dr < n; dr++) grid[`${baseRow+dr},${col+dc}`] = srcIdx;
        colH[col+dc] = baseRow + n;
      }
    }

    const totalTiles = SRC_COUNT * REPEATS;
    while (tileIndex < totalTiles && sIdx < srcList.length) {
      let n = sizes[tileIndex % sizes.length] || 2;
      if (n > COLS) n = Math.min(COLS, 4);
      const { col, baseRow } = bestPos(n);
      let pickedSrc = srcList[sIdx], tries = 0;
      while (isAdj(col, baseRow, n, pickedSrc) && tries < 20) {
        sIdx = (sIdx + 1) % srcList.length; pickedSrc = srcList[sIdx]; tries++;
      }
      fillGaps(col, n, baseRow);
      placements.push({ spacer: false, tileId: tileIndex, srcIdx: pickedSrc, row: baseRow, col, n });
      occupy(col, n, baseRow, pickedSrc);
      sIdx++; tileIndex++;
    }

    const maxH = Math.max(...colH);
    let fillSrcIdx = 0;
    for (let c = 0; c < COLS; c++) {
      let r = colH[c];
      while (r < maxH) {
        placements.push({ spacer: false, tileId: tileIndex++, srcIdx: fillSrcIdx % SRC_COUNT, row: r, col: c, n: 1 });
        fillSrcIdx++; r++; colH[c] = r;
      }
    }

    const pos = u => u * UNIT, px = n => n * UNIT;
    archiveGrid.innerHTML = '';
    archiveGrid.style.height = pos(maxH) + 'px';

    placements.forEach(p => {
      const el = document.createElement('div');
      const sz = px(p.n);
      el.style.cssText = `position:absolute;left:${pos(p.col)}px;top:${pos(p.row)}px;width:${sz}px;height:${sz}px;`;
      if (p.spacer) {
        /* Fill gap with an image instead of leaving blank */
        el.className = 'grid-item';
        el.dataset.tid = 'gap-' + p.col + '-' + p.row;
        el.dataset.src = (p.col * 7 + p.row * 3) % SRC_COUNT;
        el.style.transform = 'none';
        const gapImg = document.createElement('div');
        gapImg.className = 'grid-img';
        gapImg.style.backgroundImage = `url('${srcFile(el.dataset.src)}')`;
        el.appendChild(gapImg);
        archiveGrid.appendChild(el);
        return;
      }

      el.className = 'grid-item';
      el.dataset.tid = p.tileId; el.dataset.src = p.srcIdx;
      el.style.transform = 'none';
      const dmg = getDmg(p.tileId);
      if (dmg > 0) el.dataset.damage = dmg;
      if (pinnedSet.has(p.tileId)) el.dataset.viewed = '1';
      if (searchedSrcs.has(p.srcIdx)) el.dataset.searched = '1';

      const img = document.createElement('div');
      img.className = 'grid-img';
      img.style.backgroundImage = `url('${srcFile(p.srcIdx)}')`;

      const num = document.createElement('div');
      num.className = 'grid-num';
      num.textContent = String(p.srcIdx + 1).padStart(2, '0');

      el.appendChild(img); el.appendChild(num);
      el.addEventListener('click', () => {
        if (!pinnedSet.has(p.tileId)) {
          pinnedSet.add(p.tileId);
          el.dataset.viewed = '1';
          addDmg(p.tileId);
          el.classList.add('just-scanned');
          el.addEventListener('animationend', () => el.classList.remove('just-scanned'), { once: true });
        }
      });
      archiveGrid.appendChild(el);
    });

    updateScanBounds();
    updateHeaderCenter();

    /* Restore active search highlight */
    if (persistentSearchSrc !== null) {
      searchMatchEls = [];
      Array.from(archiveGrid.querySelectorAll('.grid-item')).forEach(el => {
        if (parseInt(el.dataset.src, 10) === persistentSearchSrc) {
          el.classList.add('search-match'); searchMatchEls.push(el);
        }
      });
    }
  }

  /* ── SCAN BOUNDS ── */
  let scanRect = { left: 0, top: 0, width: 0, height: 0 };
  function updateScanBounds() {
    if (!archiveContent || !scanBeam) return;
    const r = archiveContent.getBoundingClientRect();
    scanRect = { left: r.left, top: r.top, width: r.width, height: r.height };
    scanBeam.style.left = r.left+'px'; scanBeam.style.width  = r.width+'px';
    scanBeam.style.top  = r.top+'px';  scanBeam.style.height = r.height+'px';
    if (scannerHBeam) { scannerHBeam.style.left = r.left+'px'; scannerHBeam.style.width = r.width+'px'; }
  }

  function updateHeaderCenter() {
    /* Align RIGHT edge of #header-center exactly to RIGHT edge of archive-content.
       archive-content right edge = viewport - var(--margin) because main-archive
       has padding-right: var(--margin). We measure it directly from the DOM. */
    const hC = document.getElementById('header-center');
    if (!hC || !archiveContent) return;
    const gridRect = archiveContent.getBoundingClientRect();
    /* targetRight: the exact pixel x of grid's right edge */
    const targetRight = gridRect.right;
    /* hC must be positioned so its right edge = targetRight.
       hC is a flex child of fixed-header. Its left position = hLRight + marginLeft.
       So: hLRight + marginLeft + hCWidth = targetRight
       marginLeft = targetRight - hCWidth - hLRight */
    const hL = document.getElementById('header-left');
    const hLRight = hL ? hL.getBoundingClientRect().right : 0;
    const hCWidth  = hC.offsetWidth;
    const ml = targetRight - hCWidth - hLRight - 8;  /* -8px: pull slightly left */
    hC.style.marginLeft = Math.max(0, ml) + 'px';
  }

  /* ── SCANNER ── */
  const SCAN_SPEED_UP = 23, SCAN_SPEED_DOWN = 180, GLITCH_ZONE = 0.12;  /* up: 23px/s, down: 180px/s */
  let scanActive = false, scanGoingUp = true, glitchFired = false, flashFired = false;

  const scanner = {
    offsetY: 0, lastT: null, raf: null,
    start() {
      scanActive = true; scanGoingUp = true; glitchFired = false; flashFired = false;
      this.offsetY = 0; this.lastT = null;
      updateScanBounds();
      if (scanBeam)     scanBeam.style.visibility     = 'visible';
      if (scannerHBeam) scannerHBeam.style.visibility = 'visible';
      this.raf = requestAnimationFrame(t => this.tick(t));
    },
    stop() {
      scanActive = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      if (scanBeam)     scanBeam.style.visibility     = 'hidden';
      if (scannerHBeam) scannerHBeam.style.visibility = 'hidden';
      if (scanBeam) scanBeam.classList.remove('glitching','flashing');
    },
    _pos(lineTop) {
      if (scanBeamLine) scanBeamLine.style.top = lineTop+'px';
      if (scanBeamGlow) scanBeamGlow.style.top = lineTop+'px';
      if (scannerHBeam) scannerHBeam.style.top = (scanRect.top + lineTop - 140)+'px';
    },
    tick(ts) {
      if (!scanActive) return;
      if (this.lastT === null) this.lastT = ts;
      const dt = Math.min((ts - this.lastT)/1000, 0.05);
      this.lastT = ts;
      const speed = scanGoingUp ? SCAN_SPEED_UP : SCAN_SPEED_DOWN;

      if (scanGoingUp) {
        this.offsetY += speed * dt;
        this._pos(scanRect.height - this.offsetY);
        const prog = this.offsetY / scanRect.height;
        if (prog >= (1 - GLITCH_ZONE) && !glitchFired) {
          glitchFired = true;
          if (scanBeam) { scanBeam.classList.add('glitching'); setTimeout(() => scanBeam && scanBeam.classList.remove('glitching'), 200); }
        }
        if (this.offsetY >= scanRect.height && !flashFired) {
          flashFired = true;
          if (scanBeam) { scanBeam.classList.add('flashing'); setTimeout(() => scanBeam && scanBeam.classList.remove('flashing'), 130); }
          triggerScannerFlash();
          setTimeout(() => { scanGoingUp = false; }, 280);
        }
      } else {
        this.offsetY -= speed * dt;
        this._pos(scanRect.height - this.offsetY);
        if (this.offsetY <= 0) {
          this.offsetY = 0; scanActive = false;
          if (this.raf) cancelAnimationFrame(this.raf);
          setTimeout(() => {
            /* Grid was already rebuilt inside triggerScannerFlash at flash peak */
            setTimeout(() => { glitchFired = false; flashFired = false; scanGoingUp = true; this.offsetY = 0; this.lastT = null; scanActive = true; this.raf = requestAnimationFrame(t => this.tick(t)); }, 180);
          }, 250);
          return;
        }
      }
      this.raf = requestAnimationFrame(t => this.tick(t));
    },
  };

  window.addEventListener('resize', () => { updateScanBounds(); buildGrid(); setTimeout(updateHeaderCenter, 50); });

  /* ── SCROLL ISOLATION ── */
  function wheelDelta(e) {
    if (e.deltaMode === 1) return e.deltaY * 16;
    if (e.deltaMode === 2) return e.deltaY * 400;
    return e.deltaY;
  }
  if (archiveContent) {
    archiveContent.addEventListener('wheel', e => {
      e.stopPropagation(); e.preventDefault();
      archiveContent.scrollTop += wheelDelta(e);
    }, { passive: false });
  }

  /* ── LANDING / COMPLIANCE SEQUENCE ── */
  let locked = false;

  /* ── LANDING SELECTION FLOW ── */
  /* YES → double flash → scroll up → printing video → PDF → instruction → collection
     NO  → double flash → scroll up → collection directly (no video, no PDF)        */
  function runCompliance(c) {
    if (locked) return;
    locked = true;

    /* Button scan capture animation */
    const clickedEl = c === 'yes' ? zoneYesEl : zoneNoEl;
    if (clickedEl) {
      clickedEl.classList.add('scanning');
      clickedEl.addEventListener('animationend', () => clickedEl.classList.remove('scanning'), { once: true });
    }

    /* Lime overlay surge */
    if (limeOverlay) {
      limeOverlay.classList.remove('hover-active');
      limeOverlay.style.background = 'rgba(187,255,0,0.28)';
    }

    /* Scanner flash 1 — white capture burst */
    if (scannerFlash) {
      scannerFlash.classList.add('active');
      setTimeout(() => scannerFlash.classList.remove('active'), 550);
    }

    /* Scanner flash 2 — 320ms later, confirms capture */
    setTimeout(() => {
      if (scannerFlash) {
        scannerFlash.classList.add('active');
        setTimeout(() => scannerFlash.classList.remove('active'), 550);
      }
      /* During second flash peak: hide landing, branch directly — no scroll animation */
      setTimeout(() => {
        hideLandingButtons();
        unlockLandingScroll();
        if (limeOverlay) limeOverlay.style.background = '';

        if (c === 'yes') {
          showSection(sectionPrinting, true);
          startVideo();
        } else {
          openCollection(false);
        }
      }, 180);
    }, 320);
  }

  function startVideo() {
    if (!printingVideo) { showInstructionScreen(); return; }
    let done = false;
    const TRIM = 25;

    function finish() {
      if (done) return; done = true;
      /* Attempt automatic PDF download (may be blocked if not from direct user gesture) */
      downloadPDF();
      /* Show fallback button immediately — user can click if auto-download was blocked */
      const fallback = document.getElementById('pdf-fallback-btn');
      if (fallback) fallback.style.display = 'block';
      hideSection(sectionPrinting);
      showInstructionScreen();
    }

    printingVideo.addEventListener('loadedmetadata', () => {
      const dur = printingVideo.duration;
      if (!isFinite(dur) || dur <= 0) return;
      const playFor = Math.max(2000, (dur - TRIM) * 1000);
      setTimeout(finish, playFor);
    }, { once: true });

    const fb = setTimeout(finish, 30000);
    printingVideo.addEventListener('ended', () => { clearTimeout(fb); finish(); }, { once: true });
    printingVideo.addEventListener('error', () => { clearTimeout(fb); finish(); }, { once: true });

    /* Try unmuted; fall back to muted if browser blocks */
    printingVideo.muted = false;
    const p = printingVideo.play();
    if (p) {
      p.catch(() => {
        printingVideo.muted = true;
        printingVideo.play().catch(() => {});
      });
    }

    if (soundToggle) {
      setTimeout(() => {
        soundToggle.textContent = printingVideo.muted ? 'SOUND ON' : 'SOUND OFF';
        soundToggle.classList.toggle('active', !printingVideo.muted);
      }, 300);
      soundToggle.addEventListener('click', () => {
        printingVideo.muted = !printingVideo.muted;
        soundToggle.textContent = printingVideo.muted ? 'SOUND ON' : 'SOUND OFF';
        soundToggle.classList.toggle('active', !printingVideo.muted);
      });
    }
  }

  function showInstructionScreen() {
    showSection(sectionInstruction, true);
    window._instrSeqDone = false;   /* reset for each visit */

    /* Entry flash — soft, delayed */
    if (scannerFlash) {
      setTimeout(() => {
        scannerFlash.classList.add('active-soft');
        setTimeout(() => scannerFlash.classList.remove('active-soft'), 1400);
      }, 200);
    }

    /* ── SEQUENTIAL LINE ACTIVATION ── */
    const instrLines = Array.from(sectionInstruction.querySelectorAll('.instr-line'));
    const enterBtn   = document.getElementById('enter-archive-btn');
    const STEP_DELAY = 900;   /* 900ms between each line activating */

    instrLines.forEach((line, i) => {
      setTimeout(() => {
        /* Line activates: brief lime flash on the line itself, no full-screen flash */
        line.classList.add('lit-flash');   /* bright lime burst */
        setTimeout(() => {
          line.classList.remove('lit-flash');
          line.classList.add('lit');        /* settle to stable lime */
        }, 280);
      }, 600 + i * STEP_DELAY);
    });

    /* After ALL lines lit: reveal cursor-follow text */
    const seqDone = 600 + instrLines.length * STEP_DELAY + 400;
    setTimeout(() => {
      if (enterBtn) {
        enterBtn.style.pointerEvents = 'none';   /* still passes clicks to section */
        enterBtn.style.opacity = '0';            /* RAF will reveal it on first mousemove */
      }
      /* Cursor-follow is activated in the RAF block below — just unlock it */
      window._instrSeqDone = true;
    }, seqDone);

    /* ── INSTRUCTION SCANNER — RAF driven, no layout thrash ── */
    const instrScanBar = document.getElementById('instr-scan-bar');
    let instrScanActive = true;
    let instrGoingUp    = true;
    let instrOffset     = 0;
    let instrLastT      = null;
    let instrFlashFired = false;
    let instrRaf        = null;
    /* Cache section height ONCE — never read it inside the tick */
    let instrH = sectionInstruction.offsetHeight || window.innerHeight;

    const INSTR_UP   = 23;
    const INSTR_DOWN = 180;

    function instrTick(ts) {
      if (!instrScanActive) return;
      if (instrLastT === null) instrLastT = ts;
      const dt = Math.min((ts - instrLastT) / 1000, 0.05);
      instrLastT = ts;

      if (instrGoingUp) {
        instrOffset += INSTR_UP * dt;
        /* Clamp and write position once — no offsetHeight read */
        instrScanBar.style.top = Math.max(0, instrH - instrOffset) + 'px';

        if (instrOffset >= instrH && !instrFlashFired) {
          instrFlashFired = true;
          if (scannerFlash) {
            scannerFlash.classList.add('active-soft');
            setTimeout(() => scannerFlash.classList.remove('active-soft'), 1400);
          }
          setTimeout(() => { instrGoingUp = false; instrLastT = null; }, 200);
        }
      } else {
        instrOffset -= INSTR_DOWN * dt;
        instrScanBar.style.top = Math.max(0, instrH - instrOffset) + 'px';
        if (instrOffset <= 0) {
          instrOffset = 0;
          instrGoingUp = true;
          instrFlashFired = false;
          instrLastT = null;
        }
      }
      instrRaf = requestAnimationFrame(instrTick);
    }

    if (instrScanBar) instrRaf = requestAnimationFrame(instrTick);

    /* CLICK ANYWHERE: final scan capture → then enter collection */
    sectionInstruction.addEventListener('click', () => {
      /* Stop instruction scanner */
      instrScanActive = false;
      if (instrRaf) cancelAnimationFrame(instrRaf);

      /* Final rapid upward sweep + strong flash */
      if (instrScanBar) {
        /* Jump beam to bottom, sweep up fast */
        let finalOffset = 0;
        instrScanBar.style.top = instrH + 'px';
        const FINAL_SPEED = 380;  /* fast final sweep */
        let finalLastT = null;
        let finalRaf = null;
        let flashDone = false;

        function finalTick(ts) {
          if (finalLastT === null) finalLastT = ts;
          const dt = Math.min((ts - finalLastT) / 1000, 0.05);
          finalLastT = ts;
          finalOffset += FINAL_SPEED * dt;
          instrScanBar.style.top = Math.max(0, instrH - finalOffset) + 'px';

          if (finalOffset >= instrH && !flashDone) {
            flashDone = true;
            /* Strong capture flash */
            if (scannerFlash) {
              scannerFlash.classList.add('active');
              setTimeout(() => scannerFlash.classList.remove('active'), 700);
            }
            /* Enter collection after flash peak */
            setTimeout(() => {
              hideSection(sectionInstruction);
              openCollection(true);
            }, 280);
            return;
          }
          if (!flashDone) finalRaf = requestAnimationFrame(finalTick);
        }
        finalRaf = requestAnimationFrame(finalTick);
      } else {
        hideSection(sectionInstruction);
        openCollection(true);
      }
    }, { once: true });

    /* ── CURSOR-FOLLOW TEXT acts as custom cursor ── */
    /* enterBtn already declared above — reuse it here */
    if (enterBtn) {
      enterBtn.style.opacity = '0';   /* hidden until seq done */

      /* Track raw mouse position — no DOM writes in handler */
      let cursorX = window.innerWidth / 2;
      let cursorY = window.innerHeight * 0.65;
      let btnX = cursorX, btnY = cursorY;
      let cursorRaf = null, cursorActive = true;

      sectionInstruction.addEventListener('mousemove', e => {
        cursorX = e.clientX + 10;   /* tight offset — feels attached */
        cursorY = e.clientY + 14;
        /* Show text cursor as soon as sequence is done */
        if (window._instrSeqDone && enterBtn.style.opacity === '0') {
          enterBtn.style.opacity = '1';
        }
      });

      /* RAF: fast lerp (0.28) for tight cursor-feel */
      function cursorTick() {
        if (!cursorActive) return;
        btnX += (cursorX - btnX) * 0.28;
        btnY += (cursorY - btnY) * 0.28;
        enterBtn.style.left = Math.round(btnX) + 'px';
        enterBtn.style.top  = Math.round(btnY) + 'px';
        enterBtn.style.transform = 'none';
        cursorRaf = requestAnimationFrame(cursorTick);
      }
      cursorRaf = requestAnimationFrame(cursorTick);

      /* On click: hide text cursor immediately, then transition */
      sectionInstruction.addEventListener('click', () => {
        cursorActive = false;
        if (cursorRaf) cancelAnimationFrame(cursorRaf);
        enterBtn.style.opacity = '0';   /* text cursor disappears */
      }, { once: true });
    }
  }

  function openCollection(withPrint) {
    /* Hide PDF fallback button when entering collection */
    const fallback = document.getElementById('pdf-fallback-btn');
    if (fallback) fallback.style.display = 'none';
    showSection(sectionCollection, false);
    show(fixedHeader);
    document.body.classList.add('collection-active');

    if (!withPrint) {
      document.body.classList.add('no-comply');
      if (btnComplyOff) btnComplyOff.classList.add('active');
      if (btnComplyOn)  btnComplyOn.classList.remove('active');
    } else {
      if (btnComplyOn) btnComplyOn.classList.add('active');
    }

    buildGrid();
    if (archiveContent) archiveContent.scrollTop = 0;
    setTimeout(updateHeaderCenter, 50);
    /* Show ? help widget */
    const hw = document.getElementById('help-widget');
    if (hw) hw.classList.add('visible');
    setTimeout(() => scanner.start(), 400);
  }

  if (zoneYesEl) {
    zoneYesEl.addEventListener('click',   () => runCompliance('yes'));
    zoneYesEl.addEventListener('keydown', e => { if (e.key==='Enter'||e.key===' ') runCompliance('yes'); });
  }
  if (zoneNoEl) {
    zoneNoEl.addEventListener('click',   () => runCompliance('no'));
    zoneNoEl.addEventListener('keydown', e => { if (e.key==='Enter'||e.key===' ') runCompliance('no'); });
  }

  /* ── REVEAL CODE MAP ── */
  const REVEAL_CODE_MAP = {
    "ALIGN01 PAGE03":  1, "ALIGN02 PAGE07":  2, "ALIGN03 PAGE03":  3,
    "ALIGN04 PAGE15":  4, "ALIGN05 PAGE19":  5, "ALIGN06 PAGE23":  6,
    "ALIGN07 PAGE27":  7, "ALIGN08 PAGE31":  8,
    "FIX01 PAGE03":    9, "FIX02 PAGE07":   10, "FIX03 PAGE11":   11,
    "FIX04 PAGE15":   11, "FIX05 PAGE19":   12, "FIX06 PAGE23":   12,
    "FIX07 PAGE27":   13, "FIX08 PAGE31":   14, "FIX09 PAGE35":   15,
    "FIX10 PAGE39":   16, "FIX11 PAGE43":   17, "FIX12 PAGE47":   18,
    "FIX13 PAGE51":   19, "FIX14 PAGE55":   20, "FIX15 PAGE59":   21,
    "FIX16 PAGE63":   22,
    "TEST01 PAGE03":  23, "TEST02 PAGE07":  24, "TEST03 PAGE11":  25,
    "TEST04 PAGE15":  26, "TEST05 PAGE19":  27, "TEST06 PAGE23":  28,
    "TEST07 PAGE27":  29, "TEST08 PAGE31":  30, "TEST09 PAGE35":  31,
    "TEST10 PAGE39":  32, "TEST11 PAGE43":  33,
    "READ01 PAGE03":  34, "READ02 PAGE07":  35, "READ03 PAGE11":  36,
    "READ04 PAGE15":  37, "READ05 PAGE19":  38,
    "COMMAND01":      39, "COMMAND02":      40, "COMMAND03":      41,
    "COMMAND04":      42, "COMMAND05":      43, "COMMAND06":      44,
    "COMMAND07":      45, "COMMAND08":      46, "COMMAND09":      47,
    "COMMAND10":      48, "COMMAND11":      49, "COMMAND12":      50,
    "COMMAND13":      51, "COMMAND14":      52, "COMMAND15":      53,
    "COMMAND16":      54, "COMMAND17":      55, "COMMAND18":      56,
    "COMMAND19":      57,
  };

  function normalizeCode(raw) {
    /* Uppercase, collapse internal spaces, trim */
    return raw.toUpperCase().replace(/\s+/g, ' ').trim();
  }

  function resolveCode(raw) {
    const norm = normalizeCode(raw);
    /* 1. Try exact code match first */
    if (REVEAL_CODE_MAP[norm] !== undefined) return REVEAL_CODE_MAP[norm];
    /* 2. Fallback: plain number 1-61 */
    const n = parseInt(norm, 10);
    if (!isNaN(n) && n >= 1 && n <= 61) return n;
    /* 3. Fallback: extract last number from string */
    const nums = norm.match(/\d+/g);
    if (nums) {
      const last = parseInt(nums[nums.length - 1], 10);
      if (last >= 1 && last <= 61) return last;
    }
    return null;
  }

  /* ── SEARCH ── */
  function clearSearchMatch() {
    searchMatchEls.forEach(el => el.classList.remove('search-match'));
    searchMatchEls = []; persistentSearchSrc = null;
    if (searchCount) searchCount.textContent = '';
  }

  function applyMatch(srcTarget) {
    searchedSrcs.add(srcTarget - 1);
    persistentSearchSrc = srcTarget;
    const matches = Array.from(archiveGrid.querySelectorAll('.grid-item'))
      .filter(el => parseInt(el.dataset.src, 10) === srcTarget - 1);
    if (!matches.length) { return; }
    /* Find the largest tile (by offsetWidth) for primary reveal */
    let primaryTile = matches[0];
    for (const el of matches) {
      if (el.offsetWidth > primaryTile.offsetWidth) primaryTile = el;
    }
    matches.forEach(el => {
      el.classList.add('search-match');
      searchMatchEls.push(el);
      el.dataset.searched = '1';
    });
    /* Scroll to the LARGEST matching tile */
    if (archiveContent && primaryTile) {
      const matchRect = primaryTile.getBoundingClientRect();
      const cRect = archiveContent.getBoundingClientRect();
      const target = archiveContent.scrollTop + (matchRect.top - cRect.top) - (cRect.height/2) + (primaryTile.offsetHeight/2);
      archiveContent.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
    }
  }

  /* Auto-uppercase input as user types */
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      /* Auto-uppercase */
      const pos = searchInput.selectionStart;
      searchInput.value = searchInput.value.toUpperCase();
      try { searchInput.setSelectionRange(pos, pos); } catch(e) {}

      clearSearchMatch();
      const raw = searchInput.value;
      if (!raw.trim()) return;
      const imageNum = resolveCode(raw);
      if (imageNum === null) return;  /* no match, silent */
      applyMatch(imageNum);
    });
  }

})();