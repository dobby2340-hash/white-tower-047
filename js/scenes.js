// Native 9:16 Portrait (540x960) full-bleed atmospheric SVG scenes for Chapter 1
// Safe interactive zone: y = 160..735 (clear of floating top HUD and bottom dock)

export function renderScene(sceneId, state) {
  switch (sceneId) {
    case 'r01':
      return renderR01(state);
    case 'r01_transom':
      return renderR01Transom(state);
    case 'r02':
      return renderR02(state);
    case 'r02_locker':
      return renderR02Locker(state);
    case 'r03':
      return renderR03(state);
    case 'r04':
      return renderR04(state);
    default:
      return '';
  }
}

function renderR01(state) {
  const f = state.flags;
  return `
  <svg viewBox="0 0 540 960" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="wall307" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0b151b"/>
        <stop offset="45%" stop-color="#172831"/>
        <stop offset="100%" stop-color="#0f1c23"/>
      </linearGradient>
      <linearGradient id="floor307" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0d171d"/>
        <stop offset="100%" stop-color="#05090c"/>
      </linearGradient>
      <radialGradient id="lampGlow307" cx="50%" cy="14%" r="58%">
        <stop offset="0%" stop-color="#7ef9c9" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="moonRay" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#89c9e8" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#89c9e8" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="nightSky307" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#040a11"/>
        <stop offset="100%" stop-color="#12273a"/>
      </linearGradient>
    </defs>

    <!-- Ceiling & Back Wall -->
    <rect x="0" y="0" width="540" height="635" fill="url(#wall307)"/>
    <!-- Wainscoting Tile Band -->
    <rect x="0" y="455" width="540" height="180" fill="#101e26" stroke="#223a46" stroke-width="2"/>
    <g stroke="#182a34" stroke-width="1" opacity="0.65">
      <line x1="0" y1="515" x2="540" y2="515"/>
      <line x1="0" y1="575" x2="540" y2="575"/>
      <line x1="90" y1="455" x2="90" y2="635"/>
      <line x1="180" y1="455" x2="180" y2="635"/>
      <line x1="270" y1="455" x2="270" y2="635"/>
      <line x1="360" y1="455" x2="360" y2="635"/>
      <line x1="450" y1="455" x2="450" y2="635"/>
    </g>

    <!-- Perspective Hospital Floor extending under bottom dock -->
    <rect x="0" y="635" width="540" height="325" fill="url(#floor307)"/>
    <g stroke="#182832" stroke-width="1.2" opacity="0.65">
      <line x1="0" y1="690" x2="540" y2="690"/>
      <line x1="0" y1="755" x2="540" y2="755"/>
      <line x1="0" y1="835" x2="540" y2="835"/>
      <line x1="130" y1="635" x2="10" y2="960"/>
      <line x1="270" y1="635" x2="270" y2="960"/>
      <line x1="410" y1="635" x2="530" y2="960"/>
    </g>

    <!-- Ceiling Fluorescent Light Fixture -->
    <g class="svg-flicker" pointer-events="none">
      <rect x="145" y="138" width="250" height="14" rx="4" fill="#2a424d"/>
      <rect x="157" y="143" width="226" height="5" rx="2.5" fill="#d2fff2"/>
      <rect x="0" y="0" width="540" height="960" fill="url(#lampGlow307)"/>
    </g>

    <!-- Barred Window (Upper Left - within 19.5:9 safe x=56..484) -->
    <g class="hotspot" data-spot="r01_window">
      <title>焊死的防弹窗户</title>
      <rect x="60" y="185" width="144" height="172" fill="url(#nightSky307)" stroke="#35505e" stroke-width="6"/>
      <circle cx="164" cy="224" r="14" fill="#d8eef8" opacity="0.45"/>
      <polygon points="66,353 90,284 114,353" fill="#061016"/>
      <polygon points="102,353 132,266 162,353" fill="#08141c"/>
      <polygon points="146,353 172,290 198,353" fill="#050d12"/>
      <g stroke="#293f4b" stroke-width="4.5">
        <line x1="96" y1="185" x2="96" y2="357"/>
        <line x1="132" y1="185" x2="132" y2="357"/>
        <line x1="168" y1="185" x2="168" y2="357"/>
        <line x1="60" y1="270" x2="204" y2="270"/>
      </g>
    </g>
    <!-- Soft Moonlight Shaft -->
    <polygon points="34,360 200,360 330,680 90,680" fill="url(#moonRay)" pointer-events="none"/>

    <!-- Wall Sign WARD 307 -->
    <rect x="220" y="196" width="96" height="44" rx="4" fill="#0c171e" stroke="#2f4d5c" stroke-width="1.5"/>
    <text x="268" y="216" fill="#57e5c5" font-family="Consolas, monospace" font-size="13" text-anchor="middle" font-weight="bold">WARD 307</text>
    <text x="268" y="232" fill="#7c9eab" font-family="Consolas, monospace" font-size="9.5" text-anchor="middle">NO.047 · VIP</text>

    <!-- Heavy Steel Door + Upper Transom (Right Wall - within x=56..484) -->
    <g>
      <rect x="336" y="192" width="146" height="445" fill="#0a1318" stroke="#3c5a69" stroke-width="4"/>

      <!-- Upper Transom Vent Grille -->
      <g class="hotspot" data-spot="r01_transom">
        <title>门上方透气格栅（凑近观察门外）</title>
        <rect x="348" y="206" width="122" height="58" fill="#16303a" stroke="#6290a3" stroke-width="2"/>
        <line x1="352" y1="221" x2="466" y2="221" stroke="#2c4957" stroke-width="4"/>
        <line x1="352" y1="235" x2="466" y2="235" stroke="#2c4957" stroke-width="4"/>
        <line x1="352" y1="249" x2="466" y2="249" stroke="#2c4957" stroke-width="4"/>
        <text x="409" y="184" fill="#82d4e3" font-size="12" font-weight="bold" text-anchor="middle">▲ 透气气窗</text>
      </g>

      <!-- Steel Ward Door -->
      <g class="hotspot" data-spot="r01_door">
        <title>${f.door307Unlocked ? '已解锁的 307 钢门（前往走廊）' : '反锁的 307 钢门'}</title>
        <rect x="346" y="276" width="126" height="358" fill="${f.door307Unlocked ? '#081116' : '#223640'}" stroke="#486978" stroke-width="2"/>
        ${f.door307Unlocked ? `
          <polygon points="346,276 438,296 438,616 346,634" fill="#1c343f" stroke="#57e5c5" stroke-width="2"/>
          <text x="454" y="458" fill="#57e5c5" font-size="18" font-weight="bold" text-anchor="middle">→</text>
        ` : `
          <rect x="360" y="308" width="98" height="106" fill="#1a2a33" stroke="#35505d" stroke-width="1.5"/>
          <rect x="355" y="454" width="22" height="44" rx="3" fill="#527282"/>
          <circle cx="366" cy="470" r="3.5" fill="#081014"/>
          <rect x="364" y="473" width="4" height="11" fill="#081014"/>
          <circle cx="366" cy="440" r="5" fill="#ff4757"/>
        `}
      </g>
    </g>

    <!-- ECG Monitor (Mid Center-Left) -->
    <g class="hotspot" data-spot="r01_ecg">
      <title>心电监护仪</title>
      <rect x="206" y="366" width="96" height="72" rx="6" fill="#1c2f38" stroke="#3e5d6b" stroke-width="2"/>
      <rect x="214" y="374" width="80" height="46" rx="3" fill="#061413"/>
      <polyline points="218,404 236,404 242,392 249,414 256,397 262,404 290,404" fill="none" stroke="#57e5c5" stroke-width="2"/>
      <text x="220" y="385" fill="#57e5c5" font-family="Consolas" font-size="9">HR 86</text>
      <rect x="242" y="438" width="24" height="150" fill="#16242c"/>
      <rect x="224" y="586" width="60" height="10" rx="2" fill="#253b46"/>
    </g>

    <!-- IV Stand with Blue Bottle & Tube (Center) -->
    <g class="hotspot" data-spot="r01_iv">
      <title>输液架与不明蓝色药瓶</title>
      <rect x="282" y="294" width="66" height="352" fill="transparent"/>
      <line x1="316" y1="304" x2="316" y2="642" stroke="#8ca8b4" stroke-width="4.5"/>
      <line x1="292" y1="642" x2="340" y2="642" stroke="#6f8b96" stroke-width="4.5"/>
      <line x1="296" y1="310" x2="334" y2="310" stroke="#8ca8b4" stroke-width="3"/>
      <!-- Glowing Blue IV Bottle -->
      <rect x="292" y="322" width="26" height="54" rx="7" fill="#133a4e" stroke="#62d2f0" stroke-width="2"/>
      <rect x="295" y="342" width="20" height="31" rx="5" fill="#29a7d9" opacity="0.88"/>
      ${!f.tookIvTube ? `
        <path d="M305 376 C305 435, 274 470, 290 528 C298 556, 260 562, 260 532" fill="none" stroke="#69e0cb" stroke-width="3.5" stroke-linecap="round"/>
      ` : ''}
    </g>

    <!-- Hospital Bed (Foreground Left - within x=56..484) -->
    <g>
      <!-- Bed Shadow -->
      <ellipse cx="168" cy="705" rx="125" ry="20" fill="#030608" opacity="0.72"/>
      <!-- Headboard & Footboard -->
      <rect x="56" y="516" width="14" height="184" rx="4" fill="#3a5562"/>
      <rect x="268" y="556" width="14" height="144" rx="4" fill="#3a5562"/>
      <!-- Frame -->
      <rect x="64" y="608" width="212" height="26" fill="#2b414d" stroke="#4c6d7d" stroke-width="1.5"/>
      <!-- Mattress & Blanket -->
      <rect x="70" y="566" width="200" height="44" rx="7" fill="#cfdde2"/>
      <path d="M134 566 Q178 552 222 566 L270 566 L270 612 L134 612 Z" fill="#5e8491"/>
      <path d="M148 584 Q192 576 240 592" stroke="#476975" stroke-width="2.5" fill="none"/>

      <!-- Pillow Hotspot -->
      <g class="hotspot" data-spot="r01_pillow">
        <title>${f.tookHanger ? '掀开的枕头' : '凌乱的枕头（底下硌着东西）'}</title>
        <rect x="62" y="528" width="90" height="52" fill="transparent"/>
        <ellipse cx="106" cy="${f.tookHanger ? '548' : '564'}" rx="36" ry="16" fill="#e5eff2" stroke="#8aa6b2" stroke-width="1.8" transform="${f.tookHanger ? 'rotate(-16 106 548)' : ''}"/>
        ${!f.tookHanger ? `<path d="M128 570 L146 574" stroke="#a6ceda" stroke-width="3"/>` : ''}
      </g>

      <!-- Loose Bed Leg Bolt Hotspot (Generous touch target!) -->
      <g class="hotspot" data-spot="r01_bedleg">
        <title>${f.tookWasher ? '已拆下垫片的床脚' : '松动的金属床脚螺栓'}</title>
        <rect x="244" y="644" width="60" height="62" fill="transparent"/>
        <circle cx="275" cy="674" r="9" fill="${f.tookWasher ? '#182830' : '#a8c6d4'}" stroke="#e0f3fa" stroke-width="2"/>
        ${!f.tookWasher ? `<circle cx="275" cy="674" r="3" fill="#132129"/>` : ''}
      </g>
    </g>

    <!-- Metal Trash Bin (Foreground Right-Center) -->
    <g class="hotspot" data-spot="r01_trash">
      <title>${f.tookNote ? '空垃圾桶' : '金属垃圾桶（内有纸团）'}</title>
      <rect x="336" y="608" width="90" height="114" fill="transparent"/>
      <polygon points="348,626 414,626 404,714 358,714" fill="#243842" stroke="#4d6d7d" stroke-width="2"/>
      <ellipse cx="381" cy="626" rx="33" ry="8" fill="#132026" stroke="#4d6d7d" stroke-width="1.8"/>
      ${!f.tookNote ? `<polygon points="368,624 386,613 396,625 380,631" fill="#e4d9b8" stroke="#9e8f6b" stroke-width="1.2"/>` : ''}
    </g>
  </svg>`;
}

function renderR01Transom(state) {
  const f = state.flags;
  return `
  <svg viewBox="0 0 540 960" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="540" height="960" fill="#060c10"/>
    <!-- Hallway exterior visible through transom -->
    <rect x="32" y="185" width="476" height="535" fill="#13232c"/>
    <rect x="32" y="545" width="476" height="175" fill="#0d181e"/>
    <ellipse cx="270" cy="250" rx="190" ry="70" fill="#6ae8c6" opacity="0.16"/>

    <!-- Medical Cart Outside Door -->
    <g>
      <rect x="86" y="452" width="290" height="22" rx="4" fill="#708f9c"/>
      <rect x="104" y="474" width="12" height="185" fill="#55707a"/>
      <rect x="344" y="474" width="12" height="185" fill="#55707a"/>
      <rect x="104" y="556" width="252" height="14" fill="#5b7782"/>
      <!-- Bottles -->
      <rect x="142" y="400" width="30" height="52" rx="4" fill="#2b6070" stroke="#76b8cc" stroke-width="1.5"/>
      <rect x="192" y="414" width="44" height="38" rx="3" fill="#cfdce0"/>
      <!-- Side Push Handle -->
      <path d="M376 458 L428 438 L428 480 L376 474" fill="none" stroke="#9cb8c4" stroke-width="7" stroke-linejoin="round"/>

      <!-- Brass 307 Emergency Key -->
      ${!f.tookKey307 ? `
      <g class="hotspot" data-spot="transom_key">
        <title>推车把手上的【307应急钥匙】</title>
        <rect x="378" y="446" width="96" height="122" fill="transparent"/>
        <circle cx="424" cy="496" r="36" fill="#f5c95d" opacity="0.18"/>
        <circle cx="424" cy="478" r="13" fill="none" stroke="#f5c95d" stroke-width="4.5"/>
        <line x1="424" y1="491" x2="424" y2="540" stroke="#f5c95d" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="424" y1="522" x2="440" y2="522" stroke="#f5c95d" stroke-width="4"/>
        <line x1="424" y1="534" x2="436" y2="534" stroke="#f5c95d" stroke-width="4"/>
      </g>
      ` : `
      <text x="415" y="510" fill="#70909c" font-size="14" text-anchor="middle">（已勾走）</text>
      `}
    </g>

    <!-- Foreground Dark Metal Louver Frame -->
    <g fill="#080f14" stroke="#223845" stroke-width="2" pointer-events="none">
      <rect x="0" y="0" width="540" height="200"/>
      <rect x="0" y="705" width="540" height="255"/>
      <rect x="0" y="0" width="38" height="960"/>
      <rect x="502" y="0" width="38" height="960"/>
      <rect x="38" y="328" width="464" height="24" opacity="0.9"/>
      <rect x="38" y="592" width="464" height="24" opacity="0.9"/>
    </g>
    <text x="270" y="182" fill="#89b5c4" font-size="14" text-anchor="middle" letter-spacing="2">307 门上气窗 · 俯瞰走廊推车</text>
  </svg>`;
}

function renderR02(state) {
  const f = state.flags;
  const orderlyAtNurse = state.orderlyAt === 'nurse';
  const stairUnlocked = f.stairDoorUnlocked;

  return `
  <svg viewBox="0 0 540 960" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="corrFloor2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0b151b"/>
        <stop offset="100%" stop-color="#162730"/>
      </linearGradient>
      <radialGradient id="nurseGlow2" cx="76%" cy="54%" r="36%">
        <stop offset="0%" stop-color="${orderlyAtNurse ? '#f5b951' : '#57e5c5'}" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- Dramatic Tall One-Point Perspective Corridor -->
    <rect x="0" y="0" width="540" height="960" fill="#081015"/>
    <!-- Left Wall -->
    <polygon points="0,0 182,250 182,585 0,960" fill="#13222b" stroke="#223845" stroke-width="2"/>
    <!-- Right Wall -->
    <polygon points="540,0 358,250 358,585 540,960" fill="#111e26" stroke="#223845" stroke-width="2"/>
    <!-- High Ceiling -->
    <polygon points="0,0 540,0 358,250 182,250" fill="#0b141a"/>
    <!-- Floor -->
    <polygon points="0,960 182,585 358,585 540,960" fill="url(#corrFloor2)"/>
    <!-- Far End Wall -->
    <rect x="182" y="250" width="176" height="335" fill="#0e1b22" stroke="#28404e" stroke-width="2"/>

    <!-- Overhead Receding Fluorescent Lights -->
    <g class="svg-flicker" pointer-events="none">
      <polygon points="180,108 360,108 342,130 198,130" fill="#c2faeb" opacity="0.72"/>
      <polygon points="212,188 328,188 318,202 222,202" fill="#c2faeb" opacity="0.52"/>
      <rect x="0" y="0" width="540" height="960" fill="url(#nurseGlow2)"/>
    </g>

    <!-- Near Left: Door 307 (within 19.5:9 safe zone x=54..96) -->
    <g class="hotspot" data-spot="r02_to_307">
      <title>返回 307 隔离病房</title>
      <polygon points="52,248 92,282 92,720 52,772" fill="#1c303a" stroke="#4a6b7a" stroke-width="2"/>
      <text x="72" y="445" fill="#92c2d1" font-family="Consolas" font-size="15" font-weight="bold" text-anchor="middle">307</text>
    </g>

    <!-- Mid Left: Tall Steel Utility Locker (HIDING SPOT!) -->
    <g class="hotspot ${state.stealthActive ? 'danger-spot' : ''}" data-spot="r02_locker">
      <title>金属杂物柜（躲避巡逻护工）</title>
      <polygon points="98,288 144,316 144,658 98,708" fill="#233640" stroke="${state.stealthActive ? '#ff4757' : '#638b9e'}" stroke-width="${state.stealthActive ? '4' : '2.2'}"/>
      <line x1="106" y1="364" x2="136" y2="378" stroke="#0a1318" stroke-width="4"/>
      <line x1="106" y1="382" x2="136" y2="396" stroke="#0a1318" stroke-width="4"/>
      <line x1="106" y1="400" x2="136" y2="414" stroke="#0a1318" stroke-width="4"/>
      <rect x="130" y="502" width="6" height="26" rx="2" fill="#8bb0be"/>
      <text x="121" y="336" fill="${state.stealthActive ? '#ff6b7a' : '#85e8d6'}" font-size="12" font-weight="bold" text-anchor="middle">${state.stealthActive ? '快躲！' : '杂物柜'}</text>
    </g>

    <!-- Deeper Left: Door 308 -->
    <g class="hotspot" data-spot="r02_to_308">
      <title>进入 308 空病房</title>
      <polygon points="150,318 182,334 182,598 150,640" fill="#182b34" stroke="${f.bellTaped ? '#ff4757' : '#4a6b7a'}" stroke-width="2"/>
      <text x="166" y="440" fill="#b4d9e3" font-family="Consolas" font-size="13" font-weight="bold" text-anchor="middle">308</text>
      ${f.bellTaped ? `
        <circle cx="166" cy="390" r="7" fill="#ff4757"/>
        <circle cx="166" cy="390" r="16" fill="none" stroke="#ff4757" stroke-width="2" opacity="0.75"/>
      ` : ''}
      ${state.orderlyAt === 'r03' ? `
        <text x="166" y="508" fill="#f5b951" font-size="10.5" font-weight="bold" text-anchor="middle">护工在内</text>
      ` : ''}
    </g>

    <!-- Far Center: 2F Stairwell Security Door -->
    <g class="hotspot" data-spot="r02_stair_door">
      <title>${stairUnlocked ? '已解锁！2F 安全楼梯门' : '2F 安全楼梯门（已锁死）'}</title>
      <rect x="216" y="352" width="108" height="233" fill="#162730" stroke="${stairUnlocked ? '#57e5c5' : '#4d6572'}" stroke-width="2.5"/>
      <line x1="270" y1="352" x2="270" y2="585" stroke="#0b1419" stroke-width="2"/>
      <rect x="224" y="314" width="92" height="26" rx="3" fill="#081814" stroke="${stairUnlocked ? '#57e5c5' : '#b83945'}" stroke-width="1.5"/>
      <text x="270" y="331" fill="${stairUnlocked ? '#57e5c5' : '#ff6b7a'}" font-family="Consolas" font-size="12" font-weight="bold" text-anchor="middle">${stairUnlocked ? '2F OPEN' : '2F LOCKED'}</text>
      <circle cx="312" cy="466" r="6" fill="${stairUnlocked ? '#57e5c5' : '#ff4757'}"/>
    </g>

    <!-- Right Wall: 3F Nurses' Station Counter (framed inside x=364..486) -->
    <g class="hotspot ${orderlyAtNurse ? 'danger-spot' : ''}" data-spot="r02_to_nurse">
      <title>${orderlyAtNurse ? '3F 护士站（巡逻护工值守中）' : '3F 护士站（无人看守 · 点击潜入）'}</title>
      <polygon points="366,320 486,244 486,612 366,574" fill="#162b34" stroke="#4d7687" stroke-width="2"/>
      <polygon points="366,472 486,498 486,690 366,596" fill="#223b47" stroke="#578294" stroke-width="2"/>
      <!-- Glowing Monitor -->
      <polygon points="384,412 424,404 424,452 384,454" fill="#0a2924" stroke="#57e5c5" stroke-width="1.6"/>
      <text x="428" y="314" fill="${orderlyAtNurse ? '#f5b951' : '#57e5c5'}" font-size="14" font-weight="bold" text-anchor="middle">3F 护士站</text>

      ${orderlyAtNurse ? `
        <g>
          <circle cx="446" cy="396" r="20" fill="#091014" stroke="#f5b951" stroke-width="1.5"/>
          <path d="M408 488 C410 436, 482 436, 484 494 Z" fill="#091014"/>
          <text x="426" y="556" fill="#ff7380" font-size="12.5" font-weight="bold" text-anchor="middle">⚠ 护工值守</text>
        </g>
      ` : `
        <text x="426" y="556" fill="#57e5c5" font-size="12.5" font-weight="bold" text-anchor="middle">✓ 无人 · 潜入</text>
      `}
    </g>
  </svg>`;
}

function renderR02Locker(state) {
  const passing = state.lockerEvent === 'passing';
  return `
  <svg viewBox="0 0 540 960" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="540" height="960" fill="#122129"/>
    <rect x="0" y="580" width="540" height="380" fill="#0a1318"/>

    ${passing ? `
    <g class="locker-patrol-anim">
      <polygon points="240,470 500,340 500,620 240,505" fill="#ffe699" opacity="0.26"/>
      <circle cx="205" cy="365" r="46" fill="#05090c"/>
      <path d="M128 720 L148 424 L262 424 L282 720 Z" fill="#05090c"/>
      <rect x="234" y="468" width="32" height="12" rx="3" fill="#bed0d8"/>
    </g>
    ` : ''}

    <!-- Locker Metal Vent Slats Foreground -->
    <g fill="#04080b">
      <rect x="0" y="0" width="540" height="230"/>
      <rect x="0" y="300" width="540" height="58"/>
      <rect x="0" y="428" width="540" height="58"/>
      <rect x="0" y="556" width="540" height="58"/>
      <rect x="0" y="684" width="540" height="276"/>
      <rect x="0" y="0" width="46" height="960"/>
      <rect x="494" y="0" width="46" height="960"/>
    </g>
    <g stroke="#1b2d37" stroke-width="2" fill="none">
      <rect x="46" y="230" width="448" height="70"/>
      <rect x="46" y="358" width="448" height="70"/>
      <rect x="46" y="486" width="448" height="70"/>
      <rect x="46" y="614" width="448" height="70"/>
    </g>
    <text x="270" y="198" fill="#92b9c9" font-size="14" text-anchor="middle" letter-spacing="1.5">
      ${passing ? '屏住呼吸……护工正拿着手电走过……' : '杂物柜内 · 透过缝隙观察走廊'}
    </text>
  </svg>`;
}

function renderR03(state) {
  const f = state.flags;
  return `
  <svg viewBox="0 0 540 960" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="wall308" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0c151c"/>
        <stop offset="100%" stop-color="#172731"/>
      </linearGradient>
    </defs>

    <!-- Back Wall & Floor -->
    <rect x="0" y="0" width="540" height="630" fill="url(#wall308)"/>
    <rect x="0" y="465" width="540" height="165" fill="#101d24" stroke="#223743" stroke-width="2"/>
    <rect x="0" y="630" width="540" height="330" fill="#080f14"/>

    <!-- Room Sign -->
    <rect x="34" y="180" width="124" height="42" rx="4" fill="#0b151b" stroke="#2d4957"/>
    <text x="96" y="206" fill="#8cb9c9" font-family="Consolas" font-size="14" text-anchor="middle">WARD 308 · 空</text>

    <!-- Emergency Call Bell Panel (Prominent Upper Center-Left) -->
    <g class="hotspot" data-spot="r03_call_bell">
      <title>${f.bellTaped ? '被胶带粘死的紧急呼叫铃（长鸣中！）' : '紧急呼叫按钮（直连护士站）'}</title>
      <rect x="206" y="256" width="112" height="126" rx="6" fill="#1b2d37" stroke="${f.bellTaped ? '#ff4757' : '#527687'}" stroke-width="2.5"/>
      <text x="262" y="284" fill="#d9edf2" font-size="12" font-weight="bold" text-anchor="middle">紧急呼叫</text>
      <circle cx="262" cy="332" r="24" fill="${f.bellTaped ? '#ff2e43' : '#b8323f'}" stroke="#ff949e" stroke-width="2.5"/>
      ${f.bellTaped ? `
        <rect x="224" y="322" width="76" height="18" fill="#e8eff0" opacity="0.93" transform="rotate(-12 262 331)"/>
        <rect x="226" y="325" width="72" height="16" fill="#d5e0e3" opacity="0.93" transform="rotate(14 262 333)"/>
        <circle cx="262" cy="332" r="38" fill="none" stroke="#ff4757" stroke-width="2.5" opacity="0.85"/>
      ` : ''}
    </g>

    <!-- Abandoned Iron Bed (Left) -->
    <g>
      <rect x="28" y="484" width="14" height="196" fill="#324956"/>
      <rect x="268" y="524" width="14" height="156" fill="#324956"/>
      <rect x="36" y="556" width="240" height="40" rx="5" fill="#99acb2"/>
      <rect x="36" y="594" width="240" height="22" fill="#253842"/>
    </g>

    <!-- Loose Baseboard Tile Behind Bed (HIDDEN EVIDENCE #1) -->
    <g class="hotspot" data-spot="r03_loose_tile">
      <title>${f.tookEv1 ? '撬开的空砖缝' : '床下松动带刮痕的墙砖'}</title>
      <rect x="104" y="618" width="108" height="66" fill="transparent"/>
      <rect x="118" y="630" width="80" height="42" fill="${f.tookEv1 ? '#04080b' : '#1b313c'}" stroke="${f.tookEv1 ? '#36505e' : '#85b6c9'}" stroke-width="2" stroke-dasharray="${f.tookEv1 ? '' : '5 3'}"/>
      ${!f.tookEv1 ? `<path d="M128 640 L146 660 M170 638 L188 654" stroke="#5c8699" stroke-width="1.8"/>` : ''}
    </g>

    <!-- Bedside Cabinet (Right-Center) -->
    <g class="hotspot" data-spot="r03_cabinet">
      <title>${f.searchedCabinet308 ? '已翻找的床头柜' : '老旧床头柜（抽屉留缝）'}</title>
      <rect x="328" y="458" width="166" height="190" rx="4" fill="#223642" stroke="#4d6e7e" stroke-width="2.2"/>
      <rect x="342" y="${f.searchedCabinet308 ? '484' : '472'}" width="138" height="48" fill="${f.searchedCabinet308 ? '#0e1920' : '#2e4857'}" stroke="#5c8296" stroke-width="1.8"/>
      <rect x="394" y="${f.searchedCabinet308 ? '504' : '492'}" width="34" height="8" rx="3" fill="#9bbcc9"/>
      <rect x="342" y="538" width="138" height="94" fill="#1a2b34" stroke="#426170" stroke-width="1.6"/>
    </g>

    <!-- Air Vent Grille (Upper Right Wall - Walkie Talkie inside!) -->
    <g class="hotspot" data-spot="r03_vent">
      <title>${f.ventOpened ? (f.tookRadio ? '打开的空通风管道' : '打开的通风口（里面有对讲机！）') : '螺丝拧死的金属通风口'}</title>
      <rect x="358" y="274" width="144" height="106" rx="4" fill="#060c10" stroke="#567b8c" stroke-width="2.5"/>
      ${!f.ventOpened ? `
        <rect x="364" y="280" width="132" height="94" fill="#223742"/>
        <g stroke="#0b151b" stroke-width="5.5">
          <line x1="376" y1="296" x2="484" y2="296"/>
          <line x1="376" y1="316" x2="484" y2="316"/>
          <line x1="376" y1="336" x2="484" y2="336"/>
          <line x1="376" y1="356" x2="484" y2="356"/>
        </g>
        <circle cx="372" cy="288" r="4" fill="#a2c1ce"/>
        <circle cx="488" cy="288" r="4" fill="#a2c1ce"/>
        <circle cx="372" cy="366" r="4" fill="#a2c1ce"/>
        <circle cx="488" cy="366" r="4" fill="#a2c1ce"/>
      ` : `
        <rect x="364" y="280" width="132" height="94" fill="#04080b"/>
        ${!f.tookRadio ? `
          <rect x="408" y="308" width="44" height="58" rx="5" fill="#2f4a57" stroke="#57e5c5" stroke-width="2.2"/>
          <line x1="420" y1="288" x2="420" y2="308" stroke="#b9d6e0" stroke-width="3.5"/>
          <circle cx="440" cy="322" r="3.5" fill="#57e5c5"/>
        ` : `<text x="430" y="332" fill="#466270" font-size="13" text-anchor="middle">（空管道）</text>`}
      `}
    </g>
  </svg>`;
}

function renderR04(state) {
  const f = state.flags;
  return `
  <svg viewBox="0 0 540 960" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="pcGlow4" cx="50%" cy="44%" r="44%">
        <stop offset="0%" stop-color="#57e5c5" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- Back Wall -->
    <rect x="0" y="0" width="540" height="545" fill="#101d25"/>
    <rect x="0" y="0" width="540" height="960" fill="url(#pcGlow4)"/>

    <!-- Wall Door Security Indicator Board -->
    <rect x="130" y="178" width="280" height="84" rx="6" fill="#091218" stroke="#395969" stroke-width="2"/>
    <text x="270" y="206" fill="#8cb6c7" font-size="13" text-anchor="middle">3F 区域安防门禁状态</text>
    <circle cx="182" cy="238" r="8" fill="${f.stairDoorUnlocked ? '#57e5c5' : '#ff4757'}"/>
    <text x="202" y="243" fill="${f.stairDoorUnlocked ? '#57e5c5' : '#ff8a95'}" font-family="Consolas" font-size="15" font-weight="bold">
      2F楼梯门: ${f.stairDoorUnlocked ? '已解除锁定' : '电磁锁闭中'}
    </text>

    <!-- Desk Surface -->
    <rect x="0" y="520" width="540" height="440" fill="#182831" stroke="#3c5b6b" stroke-width="2"/>
    <rect x="0" y="520" width="540" height="24" fill="#233945"/>

    <!-- Center Computer Terminal -->
    <g class="hotspot" data-spot="r04_computer">
      <title>护士站主控电脑（点击操作）</title>
      <rect x="108" y="304" width="324" height="206" rx="10" fill="#213540" stroke="#50768a" stroke-width="2.5"/>
      <rect x="124" y="320" width="292" height="162" rx="4" fill="#061412" stroke="#1f5c4e" stroke-width="1.8"/>
      <text x="270" y="378" fill="#57e5c5" font-family="Consolas" font-size="20" font-weight="bold" text-anchor="middle">
        ${f.pcUnlocked ? 'WHITE TOWER OS' : 'SYSTEM LOCKED'}
      </text>
      <text x="270" y="416" fill="${f.pcUnlocked ? '#b0ffe2' : '#ff707e'}" font-family="Consolas" font-size="14" text-anchor="middle">
        ${f.pcUnlocked ? '[ 权限已开启 · 点击管理 ]' : '[ 点击输入 4 位密码 ]'}
      </text>
      <!-- Yellow Sticky Note -->
      <rect x="358" y="434" width="60" height="48" fill="#f3e48c" stroke="#c7b654" transform="rotate(4 388 458)"/>
      <line x1="366" y1="450" x2="410" y2="452" stroke="#5e5222" stroke-width="2"/>
      <line x1="366" y1="464" x2="404" y2="466" stroke="#5e5222" stroke-width="2"/>
      <!-- Stand -->
      <rect x="242" y="510" width="56" height="26" fill="#182730"/>
    </g>

    <!-- Left Desk: Surgery Schedule Clipboard -->
    <g class="hotspot" data-spot="r04_clipboard">
      <title>今夜 VIP 手术排班表</title>
      <rect x="34" y="566" width="206" height="156" rx="5" fill="#544130" stroke="#8a6e52" stroke-width="2" transform="rotate(-4 137 644)"/>
      <rect x="48" y="580" width="178" height="128" fill="#e6dfc9" transform="rotate(-4 137 644)"/>
      <text x="136" y="616" fill="#8a2c2c" font-size="14" font-weight="bold" text-anchor="middle" transform="rotate(-4 137 644)">VIP 手术排班</text>
      <text x="136" y="646" fill="#222" font-family="Consolas" font-size="14" font-weight="bold" text-anchor="middle" transform="rotate(-4 137 644)">NO.047 · 03:00</text>
      <line x1="68" y1="670" x2="206" y2="660" stroke="#666" stroke-width="2.5"/>
      <line x1="70" y1="688" x2="184" y2="680" stroke="#666" stroke-width="2.5"/>
    </g>

    <!-- Right Desk: Drawer -->
    <g class="hotspot" data-spot="r04_drawer">
      <title>${f.searchedNurseDrawer ? '已搜刮的抽屉' : '护士台右侧抽屉'}</title>
      <rect x="276" y="568" width="234" height="152" rx="5" fill="#13212a" stroke="#486a7b" stroke-width="2.2"/>
      <rect x="290" y="${f.searchedNurseDrawer ? '598' : '586'}" width="206" height="62" fill="${f.searchedNurseDrawer ? '#081015' : '#243c48'}" stroke="#5c8499" stroke-width="1.8"/>
      <rect x="366" y="${f.searchedNurseDrawer ? '624' : '612'}" width="54" height="10" rx="4" fill="#9abcc9"/>
      <text x="393" y="694" fill="#81a3b3" font-size="13" text-anchor="middle">${f.searchedNurseDrawer ? '（已清空）' : '点击拉出抽屉'}</text>
    </g>
  </svg>`;
}
