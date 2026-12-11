// Act 2 Signature Interactive Mini-Games:
// 1. 100kW Industrial Backup Generator Breaker Switchboard (R09)
// 2. Interactive 75% Alcohol Ink-Wipe Prescription Canvas (R06)
// 3. Interactive Drag-to-Align X-Ray Lightbox Viewer (R08)
// 4. Reusable 4-Digit Archival Keypad Lock (R06 Cabinet / R07 Lab Door)

import { sound } from './audio.js';

// ===== 1. Reusable 4-Digit Keypad Modal =====
export function openPinKeypadModal({ title, subtitle, hintText, expectedPin, openModal, closeModal, onSuccess }) {
  let buf = '';
  let err = '';

  const render = () => {
    const masked = buf.padEnd(4, '_').split('').join(' ');
    openModal(
      title,
      `
      <div class="terminal-shell">
        <div class="crt-screen-inner">
          <div class="terminal-header">
            <span>${subtitle}</span>
            <span>4-DIGIT PIN</span>
          </div>
          <div class="crt-prompt-line">C:\\WT_LOCK&gt; VERIFY_PIN<span class="crt-cursor"></span></div>
          ${hintText ? `<div class="sticky-hint">${hintText}</div>` : ''}
          <div id="generic-pin-disp" class="pin-display">${masked}</div>
          <div id="generic-pin-err" style="text-align:center;min-height:18px;font-size:12px;margin-bottom:10px;color:#e66b73;">${err}</div>
          <div class="keypad-grid">
            ${['1','2','3','4','5','6','7','8','9','C','0','OK']
              .map((k) => `<button class="key-btn gen-key" data-gkey="${k}">${k}</button>`)
              .join('')}
          </div>
        </div>
      </div>
      `
    );

    document.querySelectorAll('.gen-key').forEach((btn) => {
      btn.addEventListener('click', () => handleKey(btn.getAttribute('data-gkey')));
    });
  };

  const handleKey = (k) => {
    if (k === 'C') {
      sound.playClick();
      buf = '';
      err = '';
    } else if (k === 'OK') {
      if (buf === expectedPin) {
        sound.playUnlock();
        window.__activeMathKeyHandler = null;
        closeModal();
        onSuccess();
        return;
      } else {
        sound.playError();
        buf = '';
        err = 'ACCESS DENIED — 密码错误';
      }
    } else if (buf.length < 4) {
      sound.playKeypad();
      buf += k;
      err = '';
    }
    const d = document.getElementById('generic-pin-disp');
    const e = document.getElementById('generic-pin-err');
    if (d) d.textContent = buf.padEnd(4, '_').split('').join(' ');
    if (e) e.textContent = err;
  };

  window.__activeMathKeyHandler = (e) => {
    if (/^[0-9]$/.test(e.key)) handleKey(e.key);
    else if (e.key === 'Backspace') handleKey('C');
    else if (e.key === 'Enter') handleKey('OK');
  };

  sound.playClick();
  render();
}

// ===== 2. R09 Power Room: 100kW Backup Generator Breaker Switchboard =====
const BREAKERS = [
  { key: 'a', code: 'A 路', name: '2F 走廊监控摄像头', kw: 40 },
  { key: 'b', code: 'B 路', name: '放射科灯箱与化验室', kw: 40 },
  { key: 'c', code: 'C 路', name: 'B1 污物隔离升降机', kw: 60 },
  { key: 'd', code: 'D 路', name: '2F 应急照明与门磁', kw: 40 }
];

export function openBreakerPanelModal({ powerState, openModal, onPowerChanged }) {
  let overloadMsg = '';

  const calcLoad = () =>
    BREAKERS.reduce((sum, b) => sum + (powerState[b.key] ? b.kw : 0), 0);

  const render = () => {
    const load = calcLoad();
    // Map 0..120kW to needle angle -70deg..+70deg
    const deg = -70 + (Math.min(120, load) / 120) * 140;

    openModal(
      '2F 备用发电机配电箱 · 负载限额 100 kW',
      `
      <div class="wb-container">
        <!-- Analog Kilowatt Gauge -->
        <div class="power-gauge-box">
          <svg viewBox="0 0 280 124" class="power-gauge-svg">
            <path d="M 38 106 A 102 102 0 0 1 242 106" fill="none" stroke="#223036" stroke-width="14" stroke-linecap="round"/>
            <path d="M 38 106 A 102 102 0 0 1 215 38" fill="none" stroke="#6ab59d" stroke-width="10" stroke-linecap="round" opacity="0.65"/>
            <path d="M 215 38 A 102 102 0 0 1 242 106" fill="none" stroke="#c93b44" stroke-width="10" stroke-linecap="round" opacity="0.85"/>
            <text x="44" y="120" fill="#8f897a" font-size="10" font-family="Consolas">0</text>
            <text x="140" y="22" fill="#8f897a" font-size="10" font-family="Consolas" text-anchor="middle">60 kW</text>
            <text x="218" y="34" fill="#df6c73" font-size="10" font-family="Consolas">100</text>
            <!-- Needle -->
            <g transform="translate(140,106) rotate(${deg})">
              <line x1="0" y1="0" x2="0" y2="-84" stroke="${load > 80 ? '#df6c73' : '#c9a25e'}" stroke-width="3" stroke-linecap="round"/>
              <circle cx="0" cy="0" r="7" fill="#c9a25e"/>
            </g>
            <text x="140" y="88" fill="#e8e0cf" font-size="18" font-weight="bold" font-family="Consolas" text-anchor="middle">${load} / 100 kW</text>
          </svg>
          <div class="power-warn">${overloadMsg || '备用电机最大承载 100 kW，超载将自动跳闸。'}</div>
        </div>

        <!-- 4 Industrial Toggle Breakers -->
        <div class="breaker-list">
          ${BREAKERS.map((b) => {
            const on = Boolean(powerState[b.key]);
            return `
              <button class="breaker-row ${on ? 'is-on' : 'is-off'}" data-bkey="${b.key}">
                <div class="breaker-info">
                  <span class="breaker-code">${b.code}</span>
                  <span class="breaker-name">${b.name}</span>
                </div>
                <div class="breaker-right">
                  <span class="breaker-kw">${b.kw} kW</span>
                  <span class="breaker-switch">${on ? 'ON' : 'OFF'}</span>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
      `
    );

    document.querySelectorAll('.breaker-row').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-bkey');
        const nextVal = !powerState[key];
        const b = BREAKERS.find((x) => x.key === key);
        const projected = calcLoad() + (nextVal ? b.kw : -b.kw);

        if (projected > 100) {
          sound.playPowerTrip();
          overloadMsg = `⚠ 过载跳闸！开启 ${b.code} 将达 ${projected} kW（上限 100 kW），请先断开其他支路！`;
          render();
          return;
        }

        powerState[key] = nextVal;
        sound.playBreakerSwitch(nextVal);
        overloadMsg = `${b.code}（${b.name}）已${nextVal ? '接通供电' : '断开断电'}。`;
        onPowerChanged(key, nextVal);
        render();
      });
    });
  };

  sound.playMetal();
  render();
}

// ===== 3. R06 Pharmacy: Interactive 75% Alcohol Ink-Wipe Prescription Canvas =====
export function openAlcoholWipeModal({ hasAlcoholSwab, alreadyWiped, openModal, closeModal, onRevealed }) {
  openModal(
    '涂黑的药房处方单',
    `
    <div class="wb-container">
      <div class="wipe-wrap">
        <div class="wipe-under">
          <div class="wipe-hdr">白塔西药房 · 管制药柜交接单</div>
          <div class="wipe-sub">夜间值班员备忘 · 严禁外泄</div>
          <div class="wipe-code-box">药柜密码：<strong>4 9 2 6</strong></div>
          <div class="wipe-foot">含强效氯硝西泮与特种显影剂</div>
        </div>
        <canvas id="wipe-canvas" width="320" height="196" class="wipe-canvas"></canvas>
      </div>
      <div id="wipe-status" class="wb-desc" style="text-align:center;">
        ${alreadyWiped
          ? '墨迹已擦除干净，药柜密码清晰可见：<strong>4926</strong>。'
          : hasAlcoholSwab
            ? '用手指或鼠标在黑色墨迹上来回擦拭，溶解油性笔涂改痕迹！'
            : '关键数字被粗黑油性记号笔彻底涂黑了，干蹭毫无反应。'}
      </div>
      <div class="wb-footer-actions">
        <button id="btn-wipe-close" class="btn-dossier-secondary">收起</button>
      </div>
    </div>
    `
  );

  document.getElementById('btn-wipe-close').addEventListener('click', () => {
    sound.playClick();
    closeModal();
  });

  const canvas = document.getElementById('wipe-canvas');
  const ctx = canvas.getContext('2d');

  if (alreadyWiped) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  // Paint realistic thick black oil-marker blotches over the middle code band (y=72..146)
  ctx.fillStyle = '#121214';
  ctx.fillRect(28, 76, 264, 68);
  // Rough marker strokes
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(26 + (i % 2) * 8, 84 + i * 10);
    ctx.lineTo(294 - (i % 2) * 6, 86 + i * 10);
    ctx.stroke();
  }

  let drawing = false;
  let revealed = false;
  let lastSfx = 0;

  const scrubAt = (clientX, clientY) => {
    if (revealed) return;
    if (!hasAlcoholSwab) {
      sound.playPaper();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const g = ctx.createRadialGradient(x, y, 4, x, y, 24);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.7, 'rgba(0,0,0,0.8)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const now = performance.now();
    if (now - lastSfx > 160) {
      sound.playAlcoholWipe();
      lastSfx = now;
    }

    // Check how much of the code box (x=64..256, y=84..136) has been cleared
    const imgData = ctx.getImageData(64, 84, 192, 52).data;
    let clearPx = 0;
    const total = imgData.length / 4;
    for (let i = 3; i < imgData.length; i += 4) {
      if (imgData[i] < 40) clearPx++;
    }
    if (clearPx / total >= 0.62) {
      revealed = true;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sound.playUnlock();
      const status = document.getElementById('wipe-status');
      if (status) {
        status.innerHTML = '酒精迅速溶解了油性黑墨！清晰显露出药柜密码：<strong style="color:#c9a25e;">4926</strong>！';
      }
      onRevealed();
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    scrubAt(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    scrubAt(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointerup', () => {
    drawing = false;
  });
}

// ===== 4. R08 X-Ray Room: Interactive Drag-to-Align X-Ray Lightbox Mini-Game =====
export function openXrayAlignModal({ alreadySolved, openModal, closeModal, onSolved }) {
  // Logical lightbox dimensions: 320 x 216
  // Left film A fixed at x=46, y=22 (width=114, height=172)
  // Exact snap target for Right film B: x=156, y=22
  let bx = alreadySolved ? 156 : 206;
  let by = alreadySolved ? 22 : 44;
  let solved = Boolean(alreadySolved);
  let dragging = false;
  let dragOffX = 0;
  let dragOffY = 0;

  openModal(
    '放射科观片灯箱 · 双胸片叠影拼接',
    `
    <div class="wb-container">
      <div class="xray-box-wrap">
        <canvas id="xray-canvas" width="320" height="216" class="xray-canvas"></canvas>
      </div>
      <div class="xray-nudge-row">
        <button class="xray-nudge" data-dx="-8" data-dy="0">◀ 左移</button>
        <button class="xray-nudge" data-dx="0" data-dy="-8">▲ 上移</button>
        <button class="xray-nudge" data-dx="0" data-dy="8">▼ 下移</button>
        <button class="xray-nudge" data-dx="8" data-dy="0">右移 ▶</button>
      </div>
      <div id="xray-status" class="wb-desc" style="text-align:center;">
        ${solved
          ? '两半胸片已完全对齐！透光显现化验室 4 位门禁密码：<strong style="color:#c9a25e;">7184</strong>！'
          : '拖动右侧【X光残片B】（或点击微调按钮）与左侧残片A的撕裂边缘精准对齐！'}
      </div>
      <div class="wb-footer-actions">
        <button id="btn-xray-close" class="btn-dossier-secondary">关闭灯箱</button>
      </div>
    </div>
    `
  );

  document.getElementById('btn-xray-close').addEventListener('click', () => {
    sound.playClick();
    closeModal();
  });

  const canvas = document.getElementById('xray-canvas');
  const ctx = canvas.getContext('2d');

  const drawFilmA = (ox, oy) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = 'rgba(18, 52, 64, 0.88)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(114, 0);
    ctx.lineTo(104, 42);
    ctx.lineTo(118, 86);
    ctx.lineTo(102, 130);
    ctx.lineTo(114, 172);
    ctx.lineTo(0, 172);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(160, 228, 242, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Left ribs silhouette
    ctx.strokeStyle = 'rgba(210, 245, 255, 0.72)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let r = 0; r < 5; r++) {
      ctx.beginPath();
      ctx.moveTo(22, 34 + r * 26);
      ctx.quadraticCurveTo(68, 24 + r * 26, 98, 40 + r * 26);
      ctx.stroke();
    }
    // Etched first two digits "7 1"
    ctx.fillStyle = solved ? '#f7d882' : 'rgba(220, 245, 255, 0.55)';
    ctx.font = 'bold 28px Consolas, monospace';
    ctx.fillText('7 1', 42, 102);
    ctx.restore();
  };

  const drawFilmB = (ox, oy) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = 'rgba(18, 52, 64, 0.86)';
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(116, 0);
    ctx.lineTo(116, 172);
    ctx.lineTo(4, 172);
    ctx.lineTo(-8, 130);
    ctx.lineTo(8, 86);
    ctx.lineTo(-6, 42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = solved ? '#f5d27a' : 'rgba(160, 228, 242, 0.65)';
    ctx.lineWidth = solved ? 2 : 1.4;
    ctx.stroke();

    // Right ribs silhouette
    ctx.strokeStyle = 'rgba(210, 245, 255, 0.72)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let r = 0; r < 5; r++) {
      ctx.beginPath();
      ctx.moveTo(96, 34 + r * 26);
      ctx.quadraticCurveTo(50, 24 + r * 26, 18, 40 + r * 26);
      ctx.stroke();
    }
    // Etched last two digits "8 4"
    ctx.fillStyle = solved ? '#f7d882' : 'rgba(220, 245, 255, 0.55)';
    ctx.font = 'bold 28px Consolas, monospace';
    ctx.fillText('8 4', 24, 102);
    ctx.restore();
  };

  const renderLightbox = () => {
    // Luminous clinical white-cyan backlit glass
    const bg = ctx.createRadialGradient(160, 108, 16, 160, 108, 190);
    bg.addColorStop(0, '#c2f5f2');
    bg.addColorStop(0.65, '#72c2c4');
    bg.addColorStop(1, '#316a73');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawFilmA(46, 22);
    drawFilmB(bx, by);

    if (solved) {
      ctx.strokeStyle = 'rgba(247, 216, 130, 0.85)';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 18, 234, 180);
    }
  };

  const checkAlignment = () => {
    if (solved) return;
    if (Math.hypot(bx - 156, by - 22) <= 13) {
      bx = 156;
      by = 22;
      solved = true;
      sound.playUnlock();
      const st = document.getElementById('xray-status');
      if (st) {
        st.innerHTML = '撕裂边缘严丝合缝！胸片透光显影出化验室 4 位密码：<strong style="color:#c9a25e;">7184</strong>！';
      }
      onSolved();
    }
  };

  const moveB = (nx, ny) => {
    if (solved) return;
    bx = Math.max(95, Math.min(220, nx));
    by = Math.max(4, Math.min(48, ny));
    checkAlignment();
    renderLightbox();
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (solved) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    if (x >= bx - 14 && x <= bx + 124 && y >= by - 10 && y <= by + 182) {
      dragging = true;
      dragOffX = x - bx;
      dragOffY = y - by;
      canvas.setPointerCapture(e.pointerId);
      sound.playFilmSlide();
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging || solved) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    moveB(x - dragOffX, y - dragOffY);
  });

  canvas.addEventListener('pointerup', () => {
    dragging = false;
  });

  document.querySelectorAll('.xray-nudge').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (solved) return;
      sound.playFilmSlide();
      moveB(bx + Number(btn.dataset.dx), by + Number(btn.dataset.dy));
    });
  });

  renderLightbox();
}

// ===== 5. R11 Director's Office: Stethoscope Mechanical Combination Safe =====
export function openStethoscopeSafeModal({ openModal, closeModal, onUnlocked }) {
  const combo = [35, 12, 48];
  let step = 0; // 0, 1, 2
  let dial = 0; // 0..59
  let msg = '戴上听诊器缓慢转动拨盘，当声波剧烈跳动并响起清脆弹子声时按下【锁定刻度】。';

  const distToTarget = () => {
    const t = combo[step];
    const d = Math.abs(dial - t);
    return Math.min(d, 60 - d);
  };

  const render = () => {
    const dist = distToTarget();
    const isHit = dist === 0;
    const isNear = dist <= 3;
    const deg = -(dial / 60) * 360;

    // Generate acoustic wave heights reflecting proximity to mechanical tumbler notch
    const bars = Array.from({ length: 19 }, (_, i) => {
      const centerWeight = 1 - Math.abs(i - 9) / 10;
      const amp = isHit ? 26 * centerWeight + 6 : isNear ? 12 * centerWeight + 4 : 3 + ((i * 7 + dial * 3) % 4);
      return `<rect x="${12 + i * 14}" y="${32 - amp}" width="7" height="${amp * 2}" rx="2" fill="${isHit ? '#c9a25e' : isNear ? '#8cb8a8' : '#3a4f57'}"/>`;
    }).join('');

    openModal(
      '机械转盘保险柜 · 听诊器听音破译',
      `
      <div class="wb-container">
        <div class="wb-steps-row">
          <span class="wb-step ${step >= 1 ? 'done' : ''}">弹子 ① ${step >= 1 ? '35 ✓' : '??'}</span>
          <span class="wb-step ${step >= 2 ? 'done' : ''}">弹子 ② ${step >= 2 ? '12 ✓' : '??'}</span>
          <span class="wb-step ${step >= 3 ? 'done' : ''}">弹子 ③ ${step >= 3 ? '48 ✓' : '??'}</span>
        </div>

        <!-- Live Stethoscope Acoustic Waveform -->
        <div class="safe-scope-box">
          <svg viewBox="0 0 280 64" class="safe-scope-svg">
            <line x1="8" y1="32" x2="272" y2="32" stroke="rgba(201,162,94,0.2)" stroke-width="1"/>
            ${bars}
          </svg>
          <div class="safe-scope-lbl">${isHit ? '★ 咔哒！清脆的金属弹子落位声！' : isNear ? '…内部齿轮传来轻微摩擦异响…' : '听诊器拾音中（缓慢旋动拨盘）'}</div>
        </div>

        <!-- Rotating Brass Combination Dial -->
        <div class="safe-dial-wrap">
          <svg viewBox="0 0 200 200" class="safe-dial-svg">
            <!-- Top Fixed Brass Index Triangle -->
            <polygon points="100,8 93,22 107,22" fill="#c9a25e"/>
            <g transform="translate(100,104) rotate(${deg})">
              <circle cx="0" cy="0" r="76" fill="#141c20" stroke="#c9a25e" stroke-width="3"/>
              <circle cx="0" cy="0" r="52" fill="#0b1012" stroke="rgba(201,162,94,0.4)" stroke-width="1.5"/>
              ${Array.from({ length: 60 }, (_, n) => {
                const a = (n / 60) * Math.PI * 2 - Math.PI / 2;
                const major = n % 5 === 0;
                const r1 = major ? 62 : 69;
                const r2 = 75;
                return `<line x1="${Math.cos(a) * r1}" y1="${Math.sin(a) * r1}" x2="${Math.cos(a) * r2}" y2="${Math.sin(a) * r2}" stroke="${major ? '#e8e0cf' : '#58676e'}" stroke-width="${major ? 2 : 1}"/>`;
              }).join('')}
              ${[0, 10, 20, 30, 40, 50].map((n) => {
                const a = (n / 60) * Math.PI * 2 - Math.PI / 2;
                return `<text x="${Math.cos(a) * 44}" y="${Math.sin(a) * 44 + 4}" fill="#c9a25e" font-size="11" font-family="Consolas" text-anchor="middle">${n}</text>`;
              }).join('')}
            </g>
            <circle cx="100" cy="104" r="24" fill="#1c262b" stroke="#c9a25e" stroke-width="2"/>
            <text x="100" y="110" fill="#f2e4c4" font-size="18" font-weight="bold" font-family="Consolas" text-anchor="middle">${String(dial).padStart(2, '0')}</text>
          </svg>
        </div>

        <div class="xray-nudge-row">
          <button class="xray-nudge safe-turn" data-delta="-5">⟲ -5</button>
          <button class="xray-nudge safe-turn" data-delta="-1">⟲ -1</button>
          <button class="xray-nudge safe-turn" data-delta="1">+1 ⟳</button>
          <button class="xray-nudge safe-turn" data-delta="5">+5 ⟳</button>
        </div>

        <div class="wb-desc" style="text-align:center;font-size:12px;">${msg}</div>

        <div class="wb-footer-actions">
          <button id="btn-safe-lock" class="btn-dossier-primary" style="font-size:14px;padding:10px 26px;">锁定当前刻度 (${String(dial).padStart(2, '0')})</button>
        </div>
      </div>
      `
    );

    document.querySelectorAll('.safe-turn').forEach((btn) => {
      btn.addEventListener('click', () => {
        dial = (dial + Number(btn.dataset.delta) + 60) % 60;
        const hitNow = distToTarget() === 0;
        sound.playSafeDialTick(hitNow);
        msg = hitNow ? '就是这个刻度！听诊器里传来清脆的“咔哒”声，立刻锁定！' : '继续轻转拨盘，留心听诊器波形的剧烈波动……';
        render();
      });
    });

    document.getElementById('btn-safe-lock').addEventListener('click', () => {
      if (distToTarget() === 0) {
        step++;
        if (step >= 3) {
          sound.playSafeOpen();
          closeModal();
          onUnlocked();
          return;
        }
        sound.playUnlock();
        msg = `第 ${step} 道弹子已落位！继续转动拨盘寻找第 ${step + 1} 道弹子声。`;
        render();
      } else {
        sound.playError();
        msg = '不对，刚才的刻度没有听见弹子落位声，再微调看看！';
        render();
      }
    });
  };

  sound.playMetal();
  render();
}

// ===== 6. R11 Director's Office: Red Optical Filter Oil Painting (Hidden Evidence #4) =====
export function openOpticalPaintingModal({ hasRedFilter, alreadyRevealed, openModal, closeModal, onRevealed }) {
  let filterOn = Boolean(alreadyRevealed);

  const render = () => {
    openModal(
      '《白塔全景油画》· 光学检视',
      `
      <div class="wb-container">
        <div class="painting-viewer ${filterOn ? 'red-filtered' : ''}">
          ${filterOn ? `
            <div class="painting-secret">
              <div style="font-family:Consolas;font-size:11px;color:#ffb8bd;margin-bottom:8px;">[ 650nm 红光滤镜 · 红色表层颜料已滤除 ]</div>
              <strong>白塔境外黑市买家离岸汇款名单</strong><br/>
              --------------------------------------<br/>
              • 账户 KY-8841（西欧私人诊所）：已付定金 $620,000<br/>
              • 账户 SG-3092（东南亚中介）：指定 Rh(-) 熊猫血全套<br/>
              • <strong>目标供体：NO.047（林默） · 03:00 B1-VIP01 交付</strong>
            </div>
          ` : `
            <div class="painting-normal">
              <div style="font-size:14px;color:#e0b892;margin-bottom:6px;">《夜雾中的白塔疗养院》</div>
              <div style="font-size:12px;color:#b88682;line-height:1.7;">
                画布上涂满了厚重刺目的猩红色晚霞颜料。<br/>
                凑近在台灯暖光下观察，红色油彩底层似乎隐约压着某种深灰色的微缩字迹……
              </div>
            </div>
          `}
        </div>
        <div class="wb-footer-actions">
          ${hasRedFilter && !filterOn
            ? `<button id="btn-apply-filter" class="btn-dossier-primary" style="font-size:14px;padding:10px 24px;">将【红色光学滤镜片】罩向画布</button>`
            : `<button id="btn-paint-close" class="btn-dossier-secondary">收起</button>`}
        </div>
      </div>
      `
    );

    const btnFilter = document.getElementById('btn-apply-filter');
    if (btnFilter) {
      btnFilter.addEventListener('click', () => {
        sound.playGlassKnock();
        filterOn = true;
        onRevealed();
        render();
      });
    }
    const btnClose = document.getElementById('btn-paint-close');
    if (btnClose) {
      btnClose.addEventListener('click', () => {
        sound.playClick();
        closeModal();
      });
    }
  };

  sound.playClick();
  render();
}

// ===== 7. R07 Clinical Lab: Wristband Spoofing Terminal (Act 3 Climax!) =====
export function openWristbandSpoofModal({ hasAdminKey, hasBioBarcode, alreadySpoofed, openModal, closeModal, onSpoofSuccess }) {
  let cardInserted = Boolean(alreadySpoofed);
  let barcodeScanned = Boolean(alreadySpoofed);

  const render = () => {
    const canWrite = cardInserted && barcodeScanned && !alreadySpoofed;
    openModal(
      '2F 检验化验室 · 电子手环写入终端',
      `
      <div class="terminal-shell">
        <div class="crt-screen-inner">
          <div class="terminal-header">
            <span>WRISTBAND ENCODER v2.9</span>
            <span>${alreadySpoofed ? 'REWRITTEN' : cardInserted ? 'ADMIN OVERRIDE' : 'LOCKED'}</span>
          </div>
          <div class="crt-prompt-line">C:\\WT_LAB&gt; RFID_WRITER --TARGET=NO.047<span class="crt-cursor"></span></div>
          <div class="term-panel">
            <div><strong>[ 感应区手环：NO.047 ]</strong></div>
            <div style="margin:6px 0 10px;">
              当前状态：${alreadySpoofed
                ? '<span style="color:#f5c95d;font-weight:bold;">☣ 报废：烈性病原体污染（自动转运 B1）</span>'
                : '<span class="term-danger">特级供体（Rh阴性）· 禁止通过行政闸机</span>'}<br/>
              关联溯源：<span style="color:#f3cf7a;">原内部员工工号 A-0█（已由沈院长权限注销封存）</span><br/>
              自动协议：凡绑定「烈性污染报废」条码者，B1 污物隔离升降机自动放行并驱离安保。
            </div>

            ${!alreadySpoofed ? `
            <div class="spoof-slots">
              <button id="btn-spoof-card" class="breaker-row ${cardInserted ? 'is-on' : ''}" ${!hasAdminKey || cardInserted ? 'disabled' : ''}>
                <span>① 管理员密钥卡</span>
                <span class="breaker-switch">${cardInserted ? '已认证' : hasAdminKey ? '点击插入' : '缺失'}</span>
              </button>
              <button id="btn-spoof-bar" class="breaker-row ${barcodeScanned ? 'is-on' : ''}" ${!hasBioBarcode || barcodeScanned ? 'disabled' : ''}>
                <span>② 污染血样条码</span>
                <span class="breaker-switch">${barcodeScanned ? '已扫描' : hasBioBarcode ? '点击绑定' : '缺失'}</span>
              </button>
            </div>
            ` : `<p style="color:#85d9b8;margin-top:8px;">✓ 手环数据已成功篡改！现在只需在配电间给 C 路（B1 污物隔离升降机）通电，即可从行政走廊右侧直达 B1！</p>`}
          </div>
          ${canWrite ? `
            <div class="wb-footer-actions" style="margin-top:12px;">
              <button id="btn-spoof-exec" class="btn-dossier-primary" style="width:100%;font-size:14px;">执行覆写 · 将手环改写为「高危污染报废」</button>
            </div>` : ''}
        </div>
      </div>
      `
    );

    const btnCard = document.getElementById('btn-spoof-card');
    if (btnCard && hasAdminKey && !cardInserted) {
      btnCard.addEventListener('click', () => {
        sound.playCardSwipe(true);
        cardInserted = true;
        render();
      });
    }
    const btnBar = document.getElementById('btn-spoof-bar');
    if (btnBar && hasBioBarcode && !barcodeScanned) {
      btnBar.addEventListener('click', () => {
        sound.playKeypad();
        barcodeScanned = true;
        render();
      });
    }
    const btnExec = document.getElementById('btn-spoof-exec');
    if (btnExec) {
      btnExec.addEventListener('click', () => {
        sound.playBiohazardAlarm();
        alreadySpoofed = true;
        onSpoofSuccess();
        render();
      });
    }
  };

  render();
}

// ===== 8. R13 Operating Room: Isolation Chamber Console (Zhou Mingyuan Twist & Counterattack!) =====
export function openChamberConsoleModal({
  zhouExposed,
  alarmTriggered,
  openModal,
  closeModal,
  onReleaseZhou,
  onTriggerLockdownAlarm
}) {
  openModal(
    'B1 禁闭隔离舱 · 主控面板',
    `
    <div class="terminal-shell" style="border-color:${zhouExposed ? '#6e3238' : '#394447'};">
      <div class="crt-screen-inner">
        <div class="terminal-header" style="border-color:${zhouExposed ? '#782a32' : 'rgba(72,168,136,0.4)'};">
          <span>CHAMBER-01 // ONE-WAY GLASS</span>
          <span>${alarmTriggered ? 'LOCKDOWN + ALARM' : zhouExposed ? 'ID: 周明远' : 'SEALED'}</span>
        </div>
        <div class="crt-prompt-line">C:\\WT_B1&gt; CHAMBER_CTRL --STATUS<span class="crt-cursor"></span></div>
        <div class="term-panel">
          ${alarmTriggered ? `
            <div style="color:#f5c96b;font-weight:bold;margin-bottom:6px;">⚠ 高危逃逸声光警报已触发！</div>
            <p style="font-size:12.5px;line-height:1.7;">
              隔离舱已被物理死锁，红灯在周明远扭曲的脸上狂闪。守在 B1 货运码头的两名武装守卫已端枪朝手术室方向狂奔而来——趁现在从右侧应急侧门脱身！
            </p>
          ` : zhouExposed ? `
            <div style="color:#ff8a92;font-weight:bold;margin-bottom:6px;">[ 650nm 红光穿透确认：原外科主任 · 周明远 ]</div>
            <p style="font-size:12.5px;line-height:1.7;margin-bottom:12px;">
              撕下伪装的周明远正拍打玻璃阴冷地笑着：“林医生，别傻站着了！外头码头有两个拿枪的守卫，只有我知道暗道——快按蓝色键放我出去！”<br/>
              <span style="color:#c9a25e;">（沈院长的绝密附页曾严厉警告：此人极度狡猾，绝不可为其解锁！）</span>
            </p>
            <div class="spoof-slots">
              <button id="btn-chamber-alarm" class="btn-dossier-primary" style="width:100%;font-size:13.5px;padding:11px 14px;">
                锁死隔离舱 · 拉响「高危逃逸警报」引开码头守卫
              </button>
              <button id="btn-chamber-release" class="btn-dossier-secondary" style="width:100%;font-size:12.5px;padding:9px 14px;border-color:#7a383e;color:#e69ca2;">
                按下蓝色释放键（冒险放周明远出来）
              </button>
            </div>
          ` : `
            <div style="color:#8ed4e0;font-weight:bold;margin-bottom:6px;">[ 舱内呼救：自称 019 号病友 ]</div>
            <p style="font-size:12.5px;line-height:1.7;margin-bottom:12px;">
              单向黑镜玻璃后只有一个模糊晃动的人影，对讲机里传来焦急的催促：<br/>
              <em>“林默——不对，047号！快按蓝色释放键救我出去，沈院长的人马上就下来了！”</em><br/>
              <span style="color:#e6b96e;">……等等，他刚才脱口而出叫了我的真名！在看清玻璃后到底是谁之前，真的要按释放键吗？</span>
            </p>
            <div class="spoof-slots">
              <button id="btn-chamber-wait" class="btn-dossier-primary" style="width:100%;font-size:13.5px;padding:10px 14px;">
                暂不解锁（先想办法看穿单向玻璃）
              </button>
              <button id="btn-chamber-release" class="btn-dossier-secondary" style="width:100%;font-size:12.5px;padding:9px 14px;border-color:#7a383e;color:#e69ca2;">
                直接按下蓝色释放键打开隔离舱
              </button>
            </div>
          `}
        </div>
      </div>
    </div>
    `
  );

  const btnWait = document.getElementById('btn-chamber-wait');
  if (btnWait) {
    btnWait.addEventListener('click', () => {
      sound.playClick();
      closeModal();
    });
  }
  const btnRelease = document.getElementById('btn-chamber-release');
  if (btnRelease) {
    btnRelease.addEventListener('click', () => {
      closeModal();
      onReleaseZhou();
    });
  }
  const btnAlarm = document.getElementById('btn-chamber-alarm');
  if (btnAlarm) {
    btnAlarm.addEventListener('click', () => {
      sound.playBiohazardAlarm();
      closeModal();
      onTriggerLockdownAlarm();
    });
  }
}

// ===== 9. R14 Freight Dock: Satellite Encrypted Evidence Uplink Terminal =====
export function openEvidenceUploadModal({
  evidences,
  allEvidencesMeta,
  alreadyUploaded,
  openModal,
  closeModal,
  onUploaded
}) {
  const total = evidences.length;
  const fullSet = total >= 5;
  let uploading = false;

  const render = (pct = 0) => {
    const rows = allEvidencesMeta
      .map((ev) => {
        const has = evidences.includes(ev.id);
        return `<div style="font-size:12px;margin:3px 0;color:${has ? '#85e6c4' : '#73828a'};">${has ? '✓' : '○'} ${ev.title}</div>`;
      })
      .join('');

    openModal(
      'B1 货运码头 · 紧急加密卫星通信站',
      `
      <div class="terminal-shell">
        <div class="crt-screen-inner">
          <div class="terminal-header">
            <span>SAT-UPLINK // ENCRYPTED CHANNEL</span>
            <span>${alreadyUploaded ? 'SENT 100%' : `${total} / 5 READY`}</span>
          </div>
          <div class="crt-prompt-line">C:\\WT_DOCK&gt; SAT_SEND --ENCRYPT=AES256<span class="crt-cursor"></span></div>
          <div class="term-panel">
            <div style="margin-bottom:8px;"><strong>[ 待传输核心罪证清单（${total} / 5） ]</strong></div>
            ${rows}
            ${uploading ? `
              <div style="margin-top:12px;color:#f5cd70;">正在通过加密卫星链路同步发送至警方与各大媒体…… ${pct}%</div>
              <div style="height:6px;background:#0a1f1a;border:1px solid #2b6b59;margin-top:6px;">
                <div style="height:100%;width:${pct}%;background:#6ae8c0;transition:width 0.25s;"></div>
              </div>
            ` : alreadyUploaded ? `
              <p style="color:#85e6c4;margin-top:12px;font-weight:bold;">
                ✓ 全部 5 份核心铁证已加密同步回传至专案组与新闻网！现在立刻冲出开启的货运总门迎接破晓！
              </p>
            ` : fullSet ? `
              <div class="wb-footer-actions" style="margin-top:12px;">
                <button id="btn-sat-upload" class="btn-dossier-primary" style="width:100%;font-size:14px;">
                  上传全部 5 份核心铁证 · 彻底曝光白塔
                </button>
              </div>
            ` : `
              <p style="color:#e6b273;margin-top:12px;font-size:12px;line-height:1.65;">
                ⚠ 当前证据链尚缺 <strong>${5 - total}</strong> 份核心罪证（集齐全部 5 份方可触发全网联查锁定白塔）。<br/>
                你可以先返回搜集遗漏证据，也可以直接打开货运总门独自逃生。
              </p>
            `}
          </div>
        </div>
      </div>
      `
    );

    const btnUp = document.getElementById('btn-sat-upload');
    if (btnUp) {
      btnUp.addEventListener('click', () => {
        if (uploading || alreadyUploaded) return;
        uploading = true;
        sound.playDataUpload();
        render(28);
        setTimeout(() => render(68), 380);
        setTimeout(() => {
          uploading = false;
          alreadyUploaded = true;
          onUploaded();
          render(100);
        }, 880);
      });
    }
  };

  sound.playComputerWake();
  render();
}
