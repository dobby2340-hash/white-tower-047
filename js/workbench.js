// Interactive Forensic Workbench for Item Inspection, Disassembly & 3-Step Visual Assembly

import { sound } from './audio.js';
import { ITEMS, RECIPES } from './items.js';

// High-detail workbench technical SVG diagrams with physical-logic callouts
function getWorkbenchArtwork(itemId, extraState = {}) {
  switch (itemId) {
    case 'metal_hanger': {
      const stage = extraState.bendStage || 0; // 0=intact, 1=untwisting, 2=straightening, 3=hooked wire
      if (stage === 0) {
        return `
        <svg viewBox="0 0 360 190" class="wb-svg">
          ${wbGrid()}
          <!-- Metal Coat Hanger -->
          <g stroke="#d5ccb8" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path d="M180 42 C180 26, 200 24, 200 38 C200 47, 182 52, 180 62"/>
            <!-- Twisted neck coils -->
            <path d="M176 62 L185 66 L176 70 L185 74" stroke="#c9a25e" stroke-width="2.6"/>
            <!-- Triangular wire frame -->
            <path d="M180 74 L74 136 Q66 142 78 144 L282 144 Q294 142 286 136 L180 74"/>
          </g>
          ${wbCallout(184, 68, 224, 42, '① 颈部扭结（可拧开）', '#c9a25e')}
          ${wbCallout(180, 144, 180, 174, '② 底部钢丝长梁（展开约 42cm）', '#9fb0a8', 'middle')}
        </svg>`;
      }
      if (stage === 1) {
        return `
        <svg viewBox="0 0 360 190" class="wb-svg">
          ${wbGrid()}
          <g stroke="#e0d6c2" stroke-width="3.2" fill="none" stroke-linecap="round">
            <path d="M180 44 C180 28, 200 26, 200 40 C200 49, 182 54, 180 66"/>
            <path d="M178 68 L92 126 L278 136 L192 78" stroke-dasharray="none"/>
          </g>
          <circle cx="182" cy="70" r="18" fill="none" stroke="#c9a25e" stroke-width="1.5" stroke-dasharray="4 3"/>
          <text x="180" y="172" fill="#c9a25e" font-size="12" text-anchor="middle" font-family="serif">正在拧开颈部双股扭结……</text>
        </svg>`;
      }
      if (stage === 2) {
        return `
        <svg viewBox="0 0 360 190" class="wb-svg">
          ${wbGrid()}
          <path d="M56 106 Q155 86 278 96 C292 97, 304 86, 294 76" fill="none" stroke="#e5dcc8" stroke-width="3.4" stroke-linecap="round"/>
          <line x1="56" y1="136" x2="298" y2="136" stroke="#c9a25e" stroke-width="1" stroke-dasharray="4 3"/>
          <text x="180" y="168" fill="#c9a25e" font-size="12" text-anchor="middle" font-family="serif">用力拉直衣架钢丝，保留顶端挂钩……</text>
        </svg>`;
      }
      return getWorkbenchArtwork('bent_wire');
    }

    case 'bent_wire':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <path d="M52 104 L276 104 C296 104, 306 86, 294 75 C284 66, 270 74, 274 84" fill="none" stroke="#e8e0cf" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Blueprint dimension line -->
        <g stroke="#c9a25e" stroke-width="1">
          <line x1="52" y1="138" x2="296" y2="138"/>
          <line x1="52" y1="132" x2="52" y2="144"/>
          <line x1="296" y1="132" x2="296" y2="144"/>
        </g>
        <text x="174" y="156" fill="#c9a25e" font-size="11" text-anchor="middle" font-family="Consolas">总长 ≈ 42 cm · 钢丝直径 1.8 mm</text>
        ${wbCallout(290, 78, 212, 38, '前端 J 形弯钩（已成型）', '#c9a25e')}
      </svg>`;

    case 'iv_tube':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <!-- Translucent hollow IV tube coil + cross-section inset -->
        <path d="M54 116 C92 66, 152 140, 212 96 C248 70, 274 106, 304 96" fill="none" stroke="#85a8a3" stroke-width="8" stroke-linecap="round" opacity="0.45"/>
        <path d="M54 116 C92 66, 152 140, 212 96 C248 70, 274 106, 304 96" fill="none" stroke="#cfe0dc" stroke-width="2" stroke-linecap="round"/>
        <!-- Connectors -->
        <rect x="40" y="109" width="18" height="12" rx="2" fill="#d5ccb8" transform="rotate(-38 49 115)"/>
        <rect x="298" y="90" width="18" height="11" rx="2" fill="#d5ccb8" transform="rotate(-14 307 95)"/>
        <!-- Cross section callout circle -->
        <circle cx="82" cy="48" r="18" fill="#091012" stroke="#c9a25e" stroke-width="1.2"/>
        <circle cx="82" cy="48" r="10" fill="none" stroke="#85a8a3" stroke-width="3.5"/>
        <text x="108" y="45" fill="#c9a25e" font-size="10.5" font-family="Consolas">中空内径 4.0 mm</text>
        <text x="108" y="60" fill="#9e9788" font-size="10" font-family="serif">硬质透明医用导管</text>
        <text x="180" y="168" fill="#9e9788" font-size="11" text-anchor="middle" font-family="Consolas">医用硬质输液管 · 全长 ≈ 95 cm</text>
      </svg>`;

    case 'hook_pole':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <!-- Finished Hook Pole -->
        <line x1="36" y1="104" x2="254" y2="104" stroke="#7b9e99" stroke-width="8" stroke-linecap="round"/>
        <line x1="36" y1="104" x2="254" y2="104" stroke="#b9d4cf" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
        <!-- Inner wire visible inside translucent tube -->
        <line x1="168" y1="104" x2="294" y2="104" stroke="#e8e0cf" stroke-width="2.6" stroke-dasharray="none"/>
        <!-- Wire wrapped tightly at collar -->
        <path d="M244 98 L250 110 L256 98 L262 110" fill="none" stroke="#c9a25e" stroke-width="2.4"/>
        <!-- Front Hook -->
        <path d="M294 104 C312 104, 322 88, 310 77 C300 68, 286 76, 290 86" fill="none" stroke="#f0e7d5" stroke-width="3.4" stroke-linecap="round"/>
        <g stroke="#c9a25e" stroke-width="1">
          <line x1="36" y1="142" x2="314" y2="142"/>
          <line x1="36" y1="136" x2="36" y2="148"/>
          <line x1="314" y1="136" x2="314" y2="148"/>
        </g>
        <text x="175" y="162" fill="#c9a25e" font-size="11" text-anchor="middle" font-family="Consolas">组装完成 · 总长 ≈ 125 cm（可穿透 307 气窗）</text>
        ${wbCallout(252, 98, 210, 44, '缠绕锁紧接口', '#c9a25e')}
      </svg>`;

    case 'metal_washer':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <!-- Top view & Side profile thickness -->
        <circle cx="136" cy="96" r="46" fill="#4f5f66" stroke="#c9d3d6" stroke-width="2"/>
        <circle cx="136" cy="96" r="16" fill="#0b1012" stroke="#9aa8ad" stroke-width="1.5"/>
        <path d="M104 68 A44 44 0 0 1 168 68" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="3"/>
        <!-- Side edge profile -->
        <rect x="234" y="54" width="12" height="84" rx="2" fill="#829299" stroke="#d5ccb8" stroke-width="1.2"/>
        ${wbCallout(246, 96, 286, 62, '厚度 1.8mm 扁平钢缘', '#c9a25e')}
        <text x="275" y="128" fill="#a8a192" font-size="10.5" text-anchor="middle" font-family="serif">质地坚硬的扁平铁环</text>
      </svg>`;

    case 'key_307':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <g stroke="#d6ad5a" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="96" cy="96" r="28" stroke-width="7"/>
          <circle cx="96" cy="96" r="16" stroke-width="2" opacity="0.5"/>
          <line x1="124" y1="96" x2="282" y2="96" stroke-width="8"/>
          <path d="M236 96 L236 126 L252 126 L252 112 L264 112 L264 126 L278 126 L278 96" stroke-width="6"/>
        </g>
        <text x="180" y="164" fill="#c9a25e" font-size="11" text-anchor="middle" font-family="Consolas">WARD 307 · 应急机械锁专用黄铜钥匙</text>
      </svg>`;

    case 'medical_tape':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <circle cx="152" cy="96" r="48" fill="#dcd4c0" stroke="#968d78" stroke-width="2"/>
        <circle cx="152" cy="96" r="22" fill="#0b1012" stroke="#857d6a" stroke-width="2"/>
        <path d="M152 144 L290 144 L284 118 L186 118" fill="#cfc7b2" stroke="#968d78" stroke-width="1.6"/>
        ${wbCallout(244, 130, 240, 56, '高粘性布基医用胶带', '#c9a25e')}
      </svg>`;

    case 'stethoscope':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <path d="M110 38 L110 82 C110 118, 146 126, 174 126 C202 126, 238 118, 238 82 L238 38" fill="none" stroke="#9baeb5" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M174 126 L174 148 C174 166, 248 166, 258 140 L264 112" fill="none" stroke="#53666e" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="266" cy="100" r="20" fill="#c7bfb0" stroke="#c9a25e" stroke-width="2.5"/>
        <circle cx="266" cy="100" r="11" fill="#1b262b"/>
        ${wbCallout(266, 80, 266, 38, '金属双面听诊头', '#c9a25e', 'middle')}
      </svg>`;

    case 'walkie_talkie':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <line x1="146" y1="16" x2="146" y2="54" stroke="#a6b3b8" stroke-width="4.5" stroke-linecap="round"/>
        <rect x="128" y="52" width="104" height="118" rx="6" fill="#1d282e" stroke="#6d7c82" stroke-width="2"/>
        <rect x="142" y="66" width="76" height="32" rx="2" fill="#081a14" stroke="#4f9982" stroke-width="1.2"/>
        <text x="180" y="86" fill="#7be0be" font-size="13" font-family="Consolas" text-anchor="middle">CH-03 LOCKED</text>
        <!-- Speaker grille -->
        <g stroke="#0c1215" stroke-width="2.5">
          <line x1="146" y1="114" x2="214" y2="114"/>
          <line x1="146" y1="124" x2="214" y2="124"/>
          <line x1="146" y1="134" x2="214" y2="134"/>
          <line x1="146" y1="144" x2="214" y2="144"/>
        </g>
        <!-- RF Waves -->
        <path d="M160 28 Q174 20 174 34 M170 22 Q188 12 188 38" fill="none" stroke="#c9a25e" stroke-width="1.6" opacity="0.8"/>
        <text x="278" y="92" fill="#c9a25e" font-size="11" font-family="Consolas" text-anchor="middle">462.5 MHz</text>
        <text x="278" y="108" fill="#9a9384" font-size="10" font-family="serif" text-anchor="middle">019号 专用频段</text>
      </svg>`;

    case 'low_keycard':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <rect x="78" y="42" width="204" height="114" rx="4" fill="#192429" stroke="#c9a25e" stroke-width="1.8"/>
        <rect x="78" y="62" width="204" height="18" fill="#080c0e"/>
        <rect x="96" y="96" width="38" height="28" rx="2" fill="#c9a25e" opacity="0.85"/>
        <text x="150" y="108" fill="#e8e0cf" font-size="12" font-family="Consolas">STAFF · LV.1</text>
        <text x="150" y="126" fill="#9e9788" font-size="10.5" font-family="serif">权限：2F 配电设备间</text>
      </svg>`;

    case 'xray_a': {
      const backlit = Boolean(extraState.backlit);
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <polygon points="104,22 214,22 200,66 222,114 196,168 104,168" fill="${backlit ? '#1c4452' : '#0d1920'}" stroke="#789fa8" stroke-width="1.8"/>
        <g stroke="${backlit ? '#c9f2fc' : '#4a707a'}" stroke-width="4" stroke-linecap="round" fill="none" opacity="${backlit ? '0.92' : '0.45'}">
          <path d="M122 52 Q164 46 190 58"/>
          <path d="M120 76 Q164 70 194 82"/>
          <path d="M120 100 Q164 94 198 106"/>
          <path d="M124 124 Q162 118 190 130"/>
        </g>
        ${backlit ? `
          <text x="164" y="102" fill="#f5d07a" font-size="22" font-family="Consolas" font-weight="bold" opacity="0.9">7 1</text>
          <text x="275" y="92" fill="#c9a25e" font-size="11" text-anchor="middle" font-family="serif">透光可见微缩刻痕</text>
          <text x="275" y="108" fill="#9a9384" font-size="10" text-anchor="middle" font-family="serif">撕裂边缘参差不齐</text>
        ` : `
          <text x="275" y="96" fill="#8f897a" font-size="11" text-anchor="middle" font-family="serif">胶片过暗，点击下方</text>
          <text x="275" y="112" fill="#c9a25e" font-size="11" text-anchor="middle" font-family="serif">「举起透光查看」</text>
        `}
      </svg>`;
    }

    case 'xray_b':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <polygon points="154,22 256,22 256,168 148,168 166,114 146,66" fill="#0d1920" stroke="#789fa8" stroke-width="1.8"/>
        <g stroke="#64919c" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.65">
          <path d="M238 52 Q196 46 170 58"/>
          <path d="M240 76 Q196 70 166 82"/>
          <path d="M240 100 Q196 94 162 106"/>
          <path d="M236 124 Q198 118 170 130"/>
        </g>
        <text x="88" y="94" fill="#c9a25e" font-size="11" text-anchor="middle" font-family="serif">右侧胸片残片</text>
        <text x="88" y="110" fill="#9a9384" font-size="10" text-anchor="middle" font-family="serif">锯齿撕裂边缘</text>
      </svg>`;

    case 'alcohol_bottle':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <rect x="158" y="26" width="44" height="18" rx="3" fill="#cfc7b4"/>
        <path d="M154 44 L206 44 L222 72 L222 156 L138 156 L138 72 Z" fill="#54331b" stroke="#c9a25e" stroke-width="2"/>
        <rect x="150" y="84" width="60" height="46" fill="#dfd7c0"/>
        <text x="180" y="106" fill="#2b2418" font-size="13" font-weight="bold" font-family="Consolas" text-anchor="middle">75%</text>
        <text x="180" y="122" fill="#5c4c34" font-size="10" font-family="serif" text-anchor="middle">医用乙醇</text>
        ${wbCallout(222, 92, 246, 62, '有机溶剂 · 易挥发', '#c9a25e')}
      </svg>`;

    case 'cotton_swabs':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <g stroke="#c2b7a1" stroke-width="3" stroke-linecap="round">
          <line x1="88" y1="138" x2="246" y2="54"/>
          <line x1="112" y1="146" x2="270" y2="62"/>
        </g>
        <ellipse cx="250" cy="52" rx="14" ry="8" transform="rotate(-28 250 52)" fill="#ece6d8"/>
        <ellipse cx="274" cy="60" rx="14" ry="8" transform="rotate(-28 274 60)" fill="#ece6d8"/>
        <text x="180" y="168" fill="#9a9384" font-size="11" text-anchor="middle" font-family="serif">干燥脱脂医用棉签</text>
      </svg>`;

    case 'alcohol_swab':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <line x1="76" y1="138" x2="262" y2="62" stroke="#c7bca6" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="268" cy="59" rx="18" ry="11" transform="rotate(-22 268 59)" fill="#d6ece7" stroke="#6ab59d" stroke-width="2"/>
        <circle cx="242" cy="84" r="3" fill="#85c9b8"/>
        <circle cx="254" cy="94" r="2" fill="#85c9b8"/>
        <text x="180" y="166" fill="#c9a25e" font-size="11" text-anchor="middle" font-family="serif">已浸润 75% 医用酒精（可擦拭溶解油性墨迹）</text>
      </svg>`;

    case 'mortar_pestle':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <line x1="192" y1="30" x2="238" y2="96" stroke="#e2dac8" stroke-width="14" stroke-linecap="round"/>
        <path d="M114 88 L246 88 C246 134, 220 152, 180 152 C140 152, 114 134, 114 88 Z" fill="#cfc6b2" stroke="#8c836e" stroke-width="2"/>
        <rect x="144" y="152" width="72" height="9" rx="2" fill="#968d79"/>
        ${wbCallout(226, 74, 250, 44, '厚壁白瓷研钵与研杵', '#c9a25e')}
      </svg>`;

    case 'sleeping_pills':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <rect x="142" y="28" width="76" height="22" rx="4" fill="#e5decb"/>
        <rect x="132" y="50" width="96" height="106" rx="8" fill="#693b1a" stroke="#c9a25e" stroke-width="2"/>
        <rect x="144" y="76" width="72" height="54" fill="#e6dec8"/>
        <text x="180" y="98" fill="#7d2525" font-size="12" font-weight="bold" font-family="serif" text-anchor="middle">氯硝西泮</text>
        <text x="180" y="116" fill="#4f4535" font-size="10" font-family="Consolas" text-anchor="middle">2mg · 强效镇静</text>
      </svg>`;

    case 'sleep_powder':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <polygon points="88,104 180,46 272,104 180,156" fill="#dfd7c0" stroke="#998e76" stroke-width="2"/>
        <polyline points="118,104 180,70 242,104" fill="none" stroke="#a69b82" stroke-width="1.5"/>
        <ellipse cx="180" cy="106" rx="34" ry="14" fill="#f7f4ec" opacity="0.95"/>
        <text x="180" y="174" fill="#c9a25e" font-size="11" text-anchor="middle" font-family="serif">细腻无味催眠药粉（已封装药纸包）</text>
      </svg>`;

    case 'uv_spray':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <rect x="164" y="22" width="32" height="22" rx="3" fill="#cfc7b4"/>
        <rect x="144" y="44" width="72" height="114" rx="8" fill="#1b262c" stroke="#7da39c" stroke-width="2"/>
        <rect x="154" y="76" width="52" height="48" fill="#132e29" stroke="#6ab59d" stroke-width="1"/>
        <text x="180" y="98" fill="#82e6c5" font-size="12" font-weight="bold" font-family="Consolas" text-anchor="middle">UV-365</text>
        <text x="180" y="114" fill="#a8c9be" font-size="9.5" font-family="serif" text-anchor="middle">荧光显影喷雾</text>
      </svg>`;

    case 'biohazard_barcode':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <rect x="66" y="42" width="228" height="106" rx="3" fill="#d9b44a" stroke="#7d6420" stroke-width="2"/>
        <rect x="66" y="42" width="228" height="24" fill="#1a1814"/>
        <text x="180" y="58" fill="#e6c45c" font-size="11" font-weight="bold" font-family="Consolas" text-anchor="middle">BIOHAZARD · LEVEL 4</text>
        <g stroke="#141414" stroke-width="3.5">
          <line x1="94" y1="78" x2="94" y2="120"/><line x1="104" y1="78" x2="104" y2="120"/>
          <line x1="118" y1="78" x2="118" y2="120"/><line x1="132" y1="78" x2="132" y2="120"/>
          <line x1="150" y1="78" x2="150" y2="120"/><line x1="164" y1="78" x2="164" y2="120"/>
          <line x1="184" y1="78" x2="184" y2="120"/><line x1="202" y1="78" x2="202" y2="120"/>
          <line x1="220" y1="78" x2="220" y2="120"/><line x1="240" y1="78" x2="240" y2="120"/>
          <line x1="256" y1="78" x2="256" y2="120"/><line x1="266" y1="78" x2="266" y2="120"/>
        </g>
        <text x="180" y="138" fill="#1a1814" font-size="11" font-weight="bold" font-family="Consolas" text-anchor="middle">DISCARD-99 · 烈性污染报废</text>
      </svg>`;

    case 'high_keycard':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <rect x="78" y="42" width="204" height="114" rx="4" fill="#292116" stroke="#d4ab5f" stroke-width="2"/>
        <rect x="78" y="62" width="204" height="18" fill="#100c08"/>
        <rect x="96" y="96" width="38" height="28" rx="2" fill="#e5c173"/>
        <text x="150" y="108" fill="#f0e5d0" font-size="12" font-family="Consolas">EXEC · LV.2</text>
        <text x="150" y="126" fill="#c9a25e" font-size="10.5" font-family="serif">权限：2F 行政区 / 院长室</text>
      </svg>`;

    case 'admin_keycard':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <rect x="78" y="42" width="204" height="114" rx="4" fill="#361418" stroke="#e0b566" stroke-width="2.2"/>
        <rect x="78" y="62" width="204" height="18" fill="#140608"/>
        <rect x="96" y="96" width="38" height="28" rx="2" fill="#f0ca78"/>
        <text x="150" y="108" fill="#ffdf9e" font-size="12" font-family="Consolas">LAB ADMIN KEY</text>
        <text x="150" y="126" fill="#e38d93" font-size="10.5" font-family="serif">手环写入终端最高覆写密钥</text>
      </svg>`;

    case 'red_filter':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <circle cx="180" cy="94" r="56" fill="#7d171f" stroke="#d4ab5f" stroke-width="6"/>
        <circle cx="180" cy="94" r="46" fill="#c42f3a" opacity="0.45"/>
        <path d="M148 68 Q170 48 202 54" fill="none" stroke="rgba(255,215,220,0.65)" stroke-width="3.5" stroke-linecap="round"/>
        <text x="180" y="172" fill="#c9a25e" font-size="11" text-anchor="middle" font-family="serif">650nm 红光滤色镜片（滤除红色颜料干扰）</text>
      </svg>`;

    case 'liquid_nitrogen':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <rect x="162" y="20" width="36" height="16" rx="3" fill="#c9a25e"/>
        <rect x="174" y="36" width="12" height="10" fill="#8fa3ad"/>
        <rect x="142" y="46" width="76" height="114" rx="16" fill="#6f8d9c" stroke="#c8e7f2" stroke-width="2.2"/>
        <rect x="154" y="76" width="52" height="44" fill="#132630" stroke="#7ec7db" stroke-width="1.2"/>
        <text x="180" y="99" fill="#c4f4ff" font-size="18" font-weight="bold" font-family="Consolas" text-anchor="middle">N₂</text>
        <text x="180" y="114" fill="#89c9db" font-size="9.5" font-family="Consolas" text-anchor="middle">-196 ℃</text>
        ${wbCallout(218, 72, 244, 48, '极低温速冻喷阀', '#89d8eb')}
      </svg>`;

    case 'bolt_cutters':
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <line x1="94" y1="154" x2="172" y2="82" stroke="#8f2c2c" stroke-width="12" stroke-linecap="round"/>
        <line x1="266" y1="154" x2="188" y2="82" stroke="#8f2c2c" stroke-width="12" stroke-linecap="round"/>
        <path d="M168 84 L154 36 L180 54 L206 36 L192 84 Z" fill="#9eaab0" stroke="#475459" stroke-width="2.2"/>
        <circle cx="180" cy="76" r="6" fill="#c9a25e"/>
        ${wbCallout(196, 48, 224, 34, '淬火合金钢钳口', '#c9a25e')}
      </svg>`;

    default:
      return `
      <svg viewBox="0 0 360 190" class="wb-svg">
        ${wbGrid()}
        <text x="180" y="98" fill="#c9a25e" font-size="13" text-anchor="middle" font-family="serif">法医检视工作台</text>
      </svg>`;
  }
}

function wbGrid() {
  return `
    <defs>
      <radialGradient id="wbSpot" cx="50%" cy="46%" r="60%">
        <stop offset="0%" stop-color="#222a2e" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="#070a0c" stop-opacity="1"/>
      </radialGradient>
      <pattern id="mmGrid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(201,162,94,0.08)" stroke-width="0.8"/>
      </pattern>
    </defs>
    <rect x="0" y="0" width="360" height="190" fill="url(#wbSpot)"/>
    <rect x="0" y="0" width="360" height="190" fill="url(#mmGrid)"/>
    <rect x="6" y="6" width="348" height="178" fill="none" stroke="rgba(201,162,94,0.2)" stroke-width="1"/>
  `;
}

function wbCallout(tx, ty, lx, ly, text, color = '#c9a25e', anchor = 'start') {
  return `
    <circle cx="${tx}" cy="${ty}" r="3.5" fill="${color}"/>
    <line x1="${tx}" y1="${ty}" x2="${lx}" y2="${ly}" stroke="${color}" stroke-width="1" stroke-dasharray="3 2"/>
    <text x="${anchor === 'middle' ? lx : lx + 4}" y="${ly + 3}" fill="${color}" font-size="10.5" text-anchor="${anchor}" font-family="serif">${text}</text>
  `;
}

// ===== 1. Interactive Item Inspection Workbench =====
export function openWorkbenchInspect(itemId, { openModal, closeModal, onTransformItem, onCallRadio }) {
  const item = ITEMS[itemId];
  if (!item) return;

  // Special interactive dossier reveal for A-09 Lin Mo confidential file
  if (itemId === 'linmo_dossier') {
    let page = 0;
    const renderDossier = () => {
      const content = page === 0
        ? `
        <div class="paper-note">
          <div style="border-bottom:1px solid #8a7e63;padding-bottom:6px;margin-bottom:10px;display:flex;justify-content:space-between;font-size:12px;">
            <strong>绝密内部清理记录 · CASE A-09</strong>
            <span style="color:#8a2c2c;">已封存</span>
          </div>
          <strong>姓名：</strong> 林默（原特聘麻醉师 / 卧底调查员）<br/>
          <strong>异常记录：</strong> 2026-06-14 深夜擅闯 2F 机房拷贝黑市配型总表，被安保当场制服。<br/>
          <strong>处置决议（沈院长批示）：</strong><br/>
          不予直接处决。注射双倍剂量「逆行性记忆阻断剂」清除近半年记忆；鉴于其罕见 <strong>Rh 阴性血型</strong>，立即注销工号 <strong>A-09</strong>，重编为特级供体 <strong>NO.047</strong>，列入 12 月 11 日 03:00 B1-VIP01 手术清仓。
        </div>`
        : `
        <div class="paper-note">
          <div style="border-bottom:1px solid #8a7e63;padding-bottom:6px;margin-bottom:10px;display:flex;justify-content:space-between;font-size:12px;">
            <strong>附页 · 内部叛徒隔离通报</strong>
            <span style="color:#8a2c2c;">B1 禁闭舱</span>
          </div>
          <strong>对象：</strong> 周明远（原黑市主刀外科主任）<br/>
          <strong>事由：</strong> 私吞境外买家尾款并企图另立渠道，已于上月收缴权限并反锁于 <strong>B1 手术室旁单向玻璃隔离舱</strong>。<br/>
          <strong>警示：</strong> 此人极度狡猾且熟知全院结构，严禁任何人通过通讯频道轻信其言辞或为其解锁隔离舱门！
        </div>`;

      openModal(
        `绝密档案 · ${page === 0 ? '林默（A-09）身世真相' : '周明远隔离警示'}`,
        `
        <div class="wb-container">
          ${content}
          <div class="wb-footer-actions">
            <button id="btn-dossier-flip" class="btn-dossier-primary" style="font-size:14px;padding:10px 22px;">
              ${page === 0 ? '翻看附页（B1 隔离通报）' : '翻回首页（A-09 清除记录）'}
            </button>
          </div>
        </div>`
      );
      document.getElementById('btn-dossier-flip').addEventListener('click', () => {
        sound.playPaper();
        page = page === 0 ? 1 : 0;
        renderDossier();
      });
    };
    sound.playPaper();
    renderDossier();
    return;
  }

  // Special interactive paper flip for prescription_note
  if (itemId === 'prescription_note') {
    let showBack = false;
    const renderNote = () => {
      const content = !showBack
        ? `
        <div class="paper-note paper-front">
          <div style="border-bottom:1px solid #8a7e63;padding-bottom:6px;margin-bottom:10px;display:flex;justify-content:space-between;font-size:12px;">
            <strong>白塔私立康复中心 · 处方单</strong>
            <span>WARD 307</span>
          </div>
          药剂名称：神经抑制蓝液（静脉滴注）<br/>
          执行时间：夜间 22:00 / 00:00<br/>
          主治签名：<span style="opacity:0.5;">[ 已被墨迹涂抹 ]</span><br/><br/>
          <em style="color:#695d46;font-size:12.5px;">（纸团背面似乎透出暗红色的手写字迹……）</em>
        </div>`
        : item.noteHtml;

      openModal(
        `物证检视 · ${item.name}`,
        `
        <div class="wb-container">
          ${content}
          <div class="wb-footer-actions">
            <button id="btn-flip-note" class="btn-dossier-primary" style="min-width:180px;font-size:14px;padding:10px 22px;">
              ${showBack ? '翻回正面处方' : '展平并翻看背面字迹'}
            </button>
          </div>
        </div>`
      );
      document.getElementById('btn-flip-note').addEventListener('click', () => {
        sound.playPaper();
        showBack = !showBack;
        renderNote();
      });
    };
    sound.playPaper();
    renderNote();
    return;
  }

  // Interactive X-Ray Backlight viewer
  if (itemId === 'xray_a') {
    let backlit = false;
    const renderXray = () => {
      openModal(
        `物证检视 · ${item.name}`,
        `
        <div class="wb-container">
          <div class="wb-stage">${getWorkbenchArtwork('xray_a', { backlit })}</div>
          <p class="wb-desc">${item.desc}</p>
          <div class="wb-footer-actions">
            <button id="btn-xray-light" class="btn-dossier-primary" style="min-width:180px;font-size:14px;padding:10px 22px;">
              ${backlit ? '关闭透光' : '举起透光查看'}
            </button>
          </div>
        </div>`
      );
      document.getElementById('btn-xray-light').addEventListener('click', () => {
        sound.playClick();
        backlit = !backlit;
        renderXray();
      });
    };
    sound.playPaper();
    renderXray();
    return;
  }

  // Interactive 3-Stage Animated Disassembly for Metal Hanger -> Bent Wire
  if (itemId === 'metal_hanger') {
    const renderHanger = (stage) => {
      const done = stage === 3;
      openModal(
        done ? '拆解完成 · 细铁丝' : '物证检视与拆解 · 金属衣架',
        `
        <div class="wb-container">
          <div class="wb-stage">${getWorkbenchArtwork('metal_hanger', { bendStage: stage })}</div>
          <div class="wb-steps-row">
            <span class="wb-step ${stage >= 1 ? 'done' : ''}">① 拧开颈结</span>
            <span class="wb-step ${stage >= 2 ? 'done' : ''}">② 拉直长梁</span>
            <span class="wb-step ${stage >= 3 ? 'done' : ''}">③ 保留弯钩</span>
          </div>
          <p class="wb-desc">
            ${done
              ? '成功拆解出约 42 cm 的前端带钩【细铁丝】。'
              : item.desc}
          </p>
          <div class="wb-footer-actions">
            ${stage === 0 ? `<button id="btn-bend-hanger" class="btn-dossier-primary" style="font-size:14px;padding:10px 24px;">沿扭结处拧开并掰直</button>` : ''}
            ${done ? `<button id="btn-bend-done" class="btn-dossier-primary" style="font-size:14px;padding:10px 24px;">收入随身物品</button>` : ''}
          </div>
        </div>`
      );

      const btnBend = document.getElementById('btn-bend-hanger');
      if (btnBend) {
        btnBend.addEventListener('click', () => {
          sound.playScrewUnscrew();
          renderHanger(1);
          setTimeout(() => {
            sound.playMetal();
            renderHanger(2);
          }, 520);
          setTimeout(() => {
            sound.playCombine();
            onTransformItem('metal_hanger', 'bent_wire', item.splitAction.message);
            renderHanger(3);
          }, 1100);
        });
      }
      const btnDone = document.getElementById('btn-bend-done');
      if (btnDone) {
        btnDone.addEventListener('click', () => {
          sound.playClick();
          closeModal();
        });
      }
    };
    sound.playMetal();
    renderHanger(0);
    return;
  }

  // Standard High-Detail Forensic Inspection for all other items
  sound.playClick();
  openModal(
    `物证检视 · ${item.name}`,
    `
    <div class="wb-container">
      <div class="wb-stage">${getWorkbenchArtwork(itemId)}</div>
      <p class="wb-desc">${item.desc}</p>
      ${item.radioAction ? `
        <div class="wb-footer-actions">
          <button id="btn-wb-radio" class="btn-dossier-primary" style="font-size:14px;padding:10px 24px;">按住呼叫 019 号病友</button>
        </div>` : ''}
    </div>`
  );

  const btnRadio = document.getElementById('btn-wb-radio');
  if (btnRadio) {
    btnRadio.addEventListener('click', () => {
      closeModal();
      onCallRadio();
    });
  }
}

// ===== 2. Dedicated 3-Step Visual Assembly Workbench =====
export function openWorkbenchAssembly(idA, idB, { openModal, closeModal, onCraftSuccess }) {
  const recipe = RECIPES.find(
    (r) => (r.a === idA && r.b === idB) || (r.a === idB && r.b === idA)
  );

  if (!recipe) {
    sound.playError();
    const a = ITEMS[idA];
    const b = ITEMS[idB];
    openModal(
      '组装推演 · 结构不匹配',
      `
      <div class="wb-container">
        <div class="wb-mismatch-row">
          <div class="wb-mini-card"><div class="inv-icon">${a.icon}</div><span>${a.name}</span></div>
          <div class="wb-x-mark">✕</div>
          <div class="wb-mini-card"><div class="inv-icon">${b.icon}</div><span>${b.name}</span></div>
        </div>
        <p class="wb-desc" style="color:#d98b90;">
          两件物品在物理接口或力学结构上无法有效固定，无法组合成新工具。
        </p>
        <div class="wb-footer-actions">
          <button id="btn-asm-close" class="btn-dossier-secondary">返回</button>
        </div>
      </div>`
    );
    document.getElementById('btn-asm-close').addEventListener('click', () => {
      sound.playClick();
      closeModal();
    });
    return;
  }

  // Recipe-specific 3-Step Visual Assembly Blueprints!
  const recipeConfig = {
    hook_pole: {
      doneTitle: '组装完成 · 带钩长杆',
      doneBtn: '收起【带钩长杆】',
      stepLabels: ['01 穿管延伸', '02 绕圈锁死', '03 弯钩成型'],
      logics: [
        '细铁丝 (1.8mm) 穿入输液管 (4mm内腔)，获得刚性支撑与长度延伸。',
        '管口缠绕拧紧固定，确保穿过高处气窗承重勾物时不脱落。',
        '成品【带钩长杆】总长约 125cm，前端保留 J 形挂钩。'
      ],
      sfx: [() => sound.playIvTube(true), () => sound.playScrewUnscrew(), () => sound.playCombine()],
      svgFor: (stage) => {
        if (stage === 0) {
          return `<svg viewBox="0 0 360 190" class="wb-svg">${wbGrid()}
            <line x1="28" y1="96" x2="152" y2="96" stroke="#7b9e99" stroke-width="8" stroke-linecap="round"/>
            <line x1="158" y1="96" x2="212" y2="96" stroke="#c9a25e" stroke-width="1.5" stroke-dasharray="4 3"/>
            <polygon points="164,92 156,96 164,100" fill="#c9a25e"/>
            <path d="M214 96 L304 96 C320 96, 328 82, 318 72 C310 64, 298 70, 302 80" fill="none" stroke="#e8e0cf" stroke-width="3.2" stroke-linecap="round"/>
            <text x="90" y="72" fill="#9fbdb8" font-size="10.5" text-anchor="middle" font-family="serif">输液软管（内径4mm）</text>
            <text x="266" y="128" fill="#e8e0cf" font-size="10.5" text-anchor="middle" font-family="serif">细铁丝（直径1.8mm）</text>
          </svg>`;
        }
        if (stage === 1) {
          return `<svg viewBox="0 0 360 190" class="wb-svg">${wbGrid()}
            <line x1="36" y1="96" x2="218" y2="96" stroke="#7b9e99" stroke-width="8" stroke-linecap="round"/>
            <line x1="154" y1="96" x2="294" y2="96" stroke="#e8e0cf" stroke-width="2.8"/>
            <path d="M294 96 C310 96, 318 82, 308 72 C300 64, 288 70, 292 80" fill="none" stroke="#e8e0cf" stroke-width="3.2" stroke-linecap="round"/>
            <text x="180" y="152" fill="#c9a25e" font-size="12" text-anchor="middle" font-family="serif">步骤 1：将细铁丝尾端穿入中空输液管……</text>
          </svg>`;
        }
        if (stage === 2) {
          return `<svg viewBox="0 0 360 190" class="wb-svg">${wbGrid()}
            <line x1="36" y1="96" x2="246" y2="96" stroke="#7b9e99" stroke-width="8" stroke-linecap="round"/>
            <line x1="162" y1="96" x2="294" y2="96" stroke="#e8e0cf" stroke-width="2.8"/>
            <path d="M236 90 L242 102 L248 90 L254 102" fill="none" stroke="#f0c76e" stroke-width="2.6"/>
            <circle cx="245" cy="96" r="18" fill="none" stroke="#c9a25e" stroke-width="1.5" stroke-dasharray="4 3"/>
            <path d="M294 96 C310 96, 318 82, 308 72 C300 64, 288 70, 292 80" fill="none" stroke="#e8e0cf" stroke-width="3.2" stroke-linecap="round"/>
            <text x="180" y="152" fill="#c9a25e" font-size="12" text-anchor="middle" font-family="serif">步骤 2：接口处缠绕锁紧，防止勾物滑脱……</text>
          </svg>`;
        }
        return getWorkbenchArtwork('hook_pole');
      }
    },

    alcohol_swab: {
      doneTitle: '配制完成 · 酒精棉签',
      doneBtn: '收起【酒精棉签】',
      stepLabels: ['01 拧开乙醇瓶', '02 浸润棉签头', '03 饱和成型'],
      logics: [
        '拧开棕色瓶盖，避免 75% 医用乙醇大量挥发。',
        '将干燥脱脂棉签头探入瓶口充分吸收乙醇溶液。',
        '得到湿润的【酒精棉签】，有机溶剂可溶解油性记号笔墨迹。'
      ],
      sfx: [() => sound.playBottleClink(), () => sound.playAlcoholWipe(), () => sound.playCombine()],
      svgFor: (stage) => {
        if (stage === 0) {
          return `<svg viewBox="0 0 360 190" class="wb-svg">${wbGrid()}
            <path d="M90 64 L132 64 L144 86 L144 148 L78 148 L78 86 Z" fill="#54331b" stroke="#c9a25e" stroke-width="2"/>
            <line x1="158" y1="96" x2="210" y2="96" stroke="#c9a25e" stroke-width="1.5" stroke-dasharray="4 3"/>
            <line x1="216" y1="128" x2="294" y2="66" stroke="#c2b7a1" stroke-width="3.2"/>
            <ellipse cx="298" cy="63" rx="12" ry="7" transform="rotate(-38 298 63)" fill="#ece6d8"/>
            <text x="111" y="168" fill="#c9a25e" font-size="10.5" text-anchor="middle" font-family="serif">75% 乙醇</text>
            <text x="260" y="156" fill="#d5ccb8" font-size="10.5" text-anchor="middle" font-family="serif">脱脂棉签</text>
          </svg>`;
        }
        if (stage === 1) {
          return `<svg viewBox="0 0 360 190" class="wb-svg">${wbGrid()}
            <path d="M156 70 L204 70 L216 92 L216 154 L144 154 L144 92 Z" fill="#54331b" stroke="#c9a25e" stroke-width="2"/>
            <line x1="180" y1="24" x2="180" y2="96" stroke="#c2b7a1" stroke-width="3.5"/>
            <ellipse cx="180" cy="96" rx="9" ry="12" fill="#d6ece7"/>
            <text x="180" y="176" fill="#c9a25e" font-size="12" text-anchor="middle" font-family="serif">步骤 1：拧开瓶盖，将棉签伸入乙醇瓶中……</text>
          </svg>`;
        }
        if (stage === 2) {
          return `<svg viewBox="0 0 360 190" class="wb-svg">${wbGrid()}
            <line x1="88" y1="128" x2="256" y2="68" stroke="#c2b7a1" stroke-width="3.8"/>
            <ellipse cx="262" cy="65" rx="17" ry="10" transform="rotate(-20 262 65)" fill="#cce8e2" stroke="#6ab59d" stroke-width="2"/>
            <circle cx="262" cy="65" r="24" fill="none" stroke="#6ab59d" stroke-width="1.2" stroke-dasharray="4 3"/>
            <text x="180" y="162" fill="#c9a25e" font-size="12" text-anchor="middle" font-family="serif">步骤 2：棉头已充分吸饱 75% 酒精溶液……</text>
          </svg>`;
        }
        return getWorkbenchArtwork('alcohol_swab');
      }
    },

    sleep_powder: {
      doneTitle: '研磨完成 · 无味催眠药粉',
      doneBtn: '收起【无味催眠药粉】',
      stepLabels: ['01 药片入钵', '02 研杵碾细', '03 装纸封存'],
      logics: [
        '倒出高剂量强效氯硝西泮药片放入厚壁瓷研钵。',
        '用瓷杵顺时针反复碾压研磨，消除颗粒感。',
        '过筛装纸得到【无味催眠药粉】，遇温热饮品即可迅速溶解。'
      ],
      sfx: [() => sound.playBottleClink(), () => sound.playMortarGrind(), () => sound.playCombine()],
      svgFor: (stage) => {
        if (stage === 0) {
          return `<svg viewBox="0 0 360 190" class="wb-svg">${wbGrid()}
            <rect x="76" y="54" width="60" height="82" rx="5" fill="#693b1a" stroke="#c9a25e" stroke-width="2"/>
            <line x1="146" y1="96" x2="196" y2="96" stroke="#c9a25e" stroke-width="1.5" stroke-dasharray="4 3"/>
            <path d="M204 86 L300 86 C300 122, 282 138, 252 138 C222 138, 204 122, 204 86 Z" fill="#cfc6b2" stroke="#8c836e" stroke-width="2"/>
            <text x="106" y="156" fill="#c9a25e" font-size="10.5" text-anchor="middle" font-family="serif">氯硝西泮片</text>
            <text x="252" y="158" fill="#d5ccb8" font-size="10.5" text-anchor="middle" font-family="serif">白瓷研钵</text>
          </svg>`;
        }
        if (stage === 1) {
          return `<svg viewBox="0 0 360 190" class="wb-svg">${wbGrid()}
            <path d="M120 96 L240 96 C240 134, 218 150, 180 150 C142 150, 120 134, 120 96 Z" fill="#cfc6b2" stroke="#8c836e" stroke-width="2"/>
            <circle cx="164" cy="74" r="7" fill="#f5f2ea"/><circle cx="184" cy="60" r="7" fill="#f5f2ea"/><circle cx="196" cy="80" r="7" fill="#f5f2ea"/>
            <text x="180" y="174" fill="#c9a25e" font-size="12" text-anchor="middle" font-family="serif">步骤 1：倒出强效安眠片落入研钵……</text>
          </svg>`;
        }
        if (stage === 2) {
          return `<svg viewBox="0 0 360 190" class="wb-svg">${wbGrid()}
            <line x1="194" y1="30" x2="174" y2="108" stroke="#e8e0cf" stroke-width="14" stroke-linecap="round"/>
            <path d="M120 96 L240 96 C240 134, 218 150, 180 150 C142 150, 120 134, 120 96 Z" fill="#cfc6b2" stroke="#8c836e" stroke-width="2"/>
            <circle cx="180" cy="94" r="24" fill="none" stroke="#c9a25e" stroke-width="1.4" stroke-dasharray="4 3"/>
            <text x="180" y="174" fill="#c9a25e" font-size="12" text-anchor="middle" font-family="serif">步骤 2：用瓷杵反复碾压研成细腻白粉……</text>
          </svg>`;
        }
        return getWorkbenchArtwork('sleep_powder');
      }
    }
  };

  const cfg = recipeConfig[recipe.result];

  const renderAssemblyStage = (stage) => {
    const stageSvg = cfg.svgFor(stage);
    const done = stage === 3;
    openModal(
      done ? cfg.doneTitle : '道具组装工作台 · 逻辑推演',
      `
      <div class="wb-container">
        <div class="wb-stage">${stageSvg}</div>
        <div class="wb-steps-row">
          <span class="wb-step ${stage >= 1 ? 'done' : ''}">${cfg.stepLabels[0]}</span>
          <span class="wb-step ${stage >= 2 ? 'done' : ''}">${cfg.stepLabels[1]}</span>
          <span class="wb-step ${stage >= 3 ? 'done' : ''}">${cfg.stepLabels[2]}</span>
        </div>
        <div class="wb-logic-list">
          <div class="${stage === 1 ? 'active-step' : ''}"><strong>01</strong> ${cfg.logics[0]}</div>
          <div class="${stage === 2 ? 'active-step' : ''}"><strong>02</strong> ${cfg.logics[1]}</div>
          <div class="${stage === 3 ? 'active-step' : ''}"><strong>03</strong> ${cfg.logics[2]}</div>
        </div>
        <div class="wb-footer-actions">
          ${stage === 0 ? `<button id="btn-run-asm" class="btn-dossier-primary" style="font-size:14px;padding:10px 28px;">执行操作</button>` : ''}
          ${done ? `<button id="btn-asm-finish" class="btn-dossier-primary" style="font-size:14px;padding:10px 28px;">${cfg.doneBtn}</button>` : ''}
        </div>
      </div>`
    );

    const btnRun = document.getElementById('btn-run-asm');
    if (btnRun) {
      btnRun.addEventListener('click', () => {
        cfg.sfx[0]();
        renderAssemblyStage(1);
        setTimeout(() => {
          cfg.sfx[1]();
          renderAssemblyStage(2);
        }, 720);
        setTimeout(() => {
          cfg.sfx[2]();
          onCraftSuccess(recipe);
          renderAssemblyStage(3);
        }, 1480);
      });
    }

    const btnFinish = document.getElementById('btn-asm-finish');
    if (btnFinish) {
      btnFinish.addEventListener('click', () => {
        sound.playClick();
        closeModal();
      });
    }
  };

  sound.playClick();
  renderAssemblyStage(0);
}
