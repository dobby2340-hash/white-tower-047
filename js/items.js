// Item definitions, cohesive icons, split actions, and crafting recipes (spoiler-free observational descriptions)

export const ITEMS = {
  prescription_note: {
    id: 'prescription_note',
    name: '揉皱的处方笺',
    desc: '从 307 病房垃圾桶翻出的半截病历处方纸，纸张揉得发皱，背面似乎隐约有字迹。',
    noteHtml: `
      <div class="paper-note">
        <strong>[ 背面手写字迹 · 极度潦草 ]</strong><br/><br/>
        别喝床头柜和输液瓶里的蓝色液体！那不是营养液，是抑制记忆和神经的药。<br/>
        他们根本不是在治病……<strong>我在 308 病房床下留了东西</strong>，如果能逃出去，带它给警察！<br/>
        <span style="color:#8a2c2c;">—— 012号</span>
      </div>
    `,
    icon: `<svg viewBox="0 0 48 48"><path d="M11 7h19l7 7v27H11z" fill="#ddd2b5" stroke="#8b7d5b" stroke-width="2"/><path d="M30 7v7h7" fill="#c7b996" stroke="#8b7d5b" stroke-width="2"/><line x1="16" y1="20" x2="32" y2="20" stroke="#7d3131" stroke-width="2"/><line x1="16" y1="26" x2="30" y2="26" stroke="#5c5342" stroke-width="2"/><line x1="16" y1="32" x2="26" y2="32" stroke="#5c5342" stroke-width="2"/></svg>`
  },

  metal_hanger: {
    id: 'metal_hanger',
    name: '金属衣架',
    desc: '塞在 307 病床枕头底下的细铁丝衣架，颈部用两股细铁丝缠绕固定。',
    splitAction: {
      label: '沿扭结处拧开并掰直',
      resultId: 'bent_wire',
      message: '你用力拧开金属衣架并掰直，得到了一根前端带弯钩的【细铁丝】。'
    },
    icon: `<svg viewBox="0 0 48 48"><path d="M24 10c0-3 3-4 4-2 1 2-1 4-4 5v3L7 32h34L24 16" fill="none" stroke="#c8bfb0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },

  bent_wire: {
    id: 'bent_wire',
    name: '细铁丝',
    desc: '由金属衣架拆解拉直的细铁丝，全长约 42 cm，前端保留了一个 J 形弯钩。',
    icon: `<svg viewBox="0 0 48 48"><path d="M9 38L33 14c3-3 7-1 5 3-1 2-3 2-4 1" fill="none" stroke="#d5ccb8" stroke-width="2.6" stroke-linecap="round"/></svg>`
  },

  iv_tube: {
    id: 'iv_tube',
    name: '输液软管',
    desc: '从 307 输液架上扯下的医用硬质透明输液导流管，长度约 95 cm，内部中空。',
    icon: `<svg viewBox="0 0 48 48"><path d="M12 12c14 0 24 6 24 14s-12 12-22 10" fill="none" stroke="#85a8a3" stroke-width="3.2" stroke-linecap="round"/><rect x="8" y="9" width="7" height="6" rx="1" fill="#c7bfb0"/><rect x="8" y="33" width="8" height="5" rx="1" fill="#c7bfb0"/></svg>`
  },

  hook_pole: {
    id: 'hook_pole',
    name: '带钩长杆',
    desc: '将细铁丝穿入中空输液软管并缠紧锁死制成的加长勾物杆，总长约 125 cm，前端带有硬质弯钩。',
    icon: `<svg viewBox="0 0 48 48"><line x1="8" y1="40" x2="34" y2="14" stroke="#85a8a3" stroke-width="4" stroke-linecap="round"/><path d="M33 15l5-5c3-2 6 1 3 4l-2 2" fill="none" stroke="#d9d0bd" stroke-width="2.4" stroke-linecap="round"/></svg>`
  },

  metal_washer: {
    id: 'metal_washer',
    name: '金属垫片',
    desc: '从 307 病床支架松动处拧下的厚铁垫片，边缘扁平坚硬，厚约 1.8 mm。',
    icon: `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="14" fill="#7c8a91" stroke="#d0c8b8" stroke-width="2"/><circle cx="24" cy="24" r="5" fill="#101518" stroke="#d0c8b8" stroke-width="1.5"/></svg>`
  },

  key_307: {
    id: 'key_307',
    name: '307应急钥匙',
    desc: '从门外走廊医疗推车把手上勾回来的黄铜机械钥匙，标牌上刻着“307”。',
    icon: `<svg viewBox="0 0 48 48"><circle cx="15" cy="24" r="7" fill="none" stroke="#d6ad5a" stroke-width="3"/><line x1="22" y1="24" x2="40" y2="24" stroke="#d6ad5a" stroke-width="3" stroke-linecap="round"/><line x1="33" y1="24" x2="33" y2="30" stroke="#d6ad5a" stroke-width="2.5"/><line x1="38" y1="24" x2="38" y2="29" stroke="#d6ad5a" stroke-width="2.5"/></svg>`
  },

  medical_tape: {
    id: 'medical_tape',
    name: '医用宽胶带',
    desc: '一卷粘性很强的加厚医用布基宽胶带，卷筒较新。',
    icon: `<svg viewBox="0 0 48 48"><circle cx="22" cy="24" r="12" fill="#dfd7c3" stroke="#99907c" stroke-width="2"/><circle cx="22" cy="24" r="5" fill="#101518" stroke="#99907c" stroke-width="2"/><path d="M22 36h18v-6H28" fill="#cfc7b2" stroke="#99907c" stroke-width="1.5"/></svg>`
  },

  stethoscope: {
    id: 'stethoscope',
    name: '医用听诊器',
    desc: '遗留在 308 病房床头柜里的双面医用听诊器，金属听头触感冰凉。',
    icon: `<svg viewBox="0 0 48 48"><path d="M13 10v10c0 7 5 11 11 11s11-4 11-11V10" fill="none" stroke="#a6b5bc" stroke-width="2.6"/><path d="M24 31v7c0 4 10 4 10-1v-4" fill="none" stroke="#a6b5bc" stroke-width="2.6"/><circle cx="34" cy="30" r="4.5" fill="#d9d1c0" stroke="#857c68" stroke-width="2"/></svg>`
  },

  walkie_talkie: {
    id: 'walkie_talkie',
    name: '老式对讲机',
    desc: '藏在 308 通风管道里的老式对讲机，频道旋钮已被卡死在 3 号频道。',
    radioAction: true,
    icon: `<svg viewBox="0 0 48 48"><line x1="19" y1="6" x2="19" y2="16" stroke="#a8b5ba" stroke-width="2.6"/><rect x="14" y="15" width="20" height="26" rx="3" fill="#253238" stroke="#8d999e" stroke-width="2"/><rect x="18" y="19" width="12" height="7" fill="#132922" stroke="#6ab59d" stroke-width="1"/><circle cx="24" cy="33" r="4" fill="#161f24" stroke="#6c7a80" stroke-width="1.2"/></svg>`
  },

  low_keycard: {
    id: 'low_keycard',
    name: '低级门禁卡',
    desc: '从 3F 护士站抽屉取得的普通职员门禁卡，背面印着「LV.1 · 2F 设备区」。',
    icon: `<svg viewBox="0 0 48 48"><rect x="7" y="13" width="34" height="22" rx="2" fill="#212d30" stroke="#c9a25e" stroke-width="1.8"/><rect x="7" y="18" width="34" height="4" fill="#0c1113"/><rect x="11" y="26" width="12" height="4" fill="#c9a25e"/></svg>`
  },

  xray_a: {
    id: 'xray_a',
    name: 'X光残片A',
    desc: '撕成两半的胸片左半部分，对着光似乎能隐约看到肋骨处有划痕。',
    icon: `<svg viewBox="0 0 48 48"><polygon points="10,8 28,8 25,19 29,29 24,40 10,40" fill="#162830" stroke="#7ea2ad" stroke-width="1.8"/><path d="M14 16c5 0 8 2 8 2M14 22c5 0 9 2 9 2M14 28c5 0 8 2 8 2" stroke="#c3e0e8" stroke-width="2" stroke-linecap="round"/></svg>`
  },

  // ===== Act 2 Items (2F Medical & Diagnostics Wing) =====
  alcohol_bottle: {
    id: 'alcohol_bottle',
    name: '75%医用酒精',
    desc: '棕色玻璃药瓶，贴着“75% 医用乙醇”标签，挥发气味刺鼻。',
    icon: `<svg viewBox="0 0 48 48"><rect x="19" y="7" width="10" height="6" rx="1" fill="#c7bfb0"/><path d="M18 13h12l4 8v19H14V21z" fill="#5e3a20" stroke="#c9a25e" stroke-width="1.8"/><rect x="17" y="23" width="14" height="10" fill="#dcd3be"/></svg>`
  },

  cotton_swabs: {
    id: 'cotton_swabs',
    name: '医用棉签',
    desc: '一包未拆封的医用脱脂棉签，吸水性很强。',
    icon: `<svg viewBox="0 0 48 48"><line x1="12" y1="36" x2="34" y2="14" stroke="#b8ae99" stroke-width="2.2"/><ellipse cx="35" cy="13" rx="4.5" ry="3" transform="rotate(-45 35 13)" fill="#ece6d8"/><line x1="18" y1="38" x2="38" y2="18" stroke="#b8ae99" stroke-width="2.2"/><ellipse cx="39" cy="17" rx="4.5" ry="3" transform="rotate(-45 39 17)" fill="#ece6d8"/></svg>`
  },

  alcohol_swab: {
    id: 'alcohol_swab',
    name: '酒精棉签',
    desc: '蘸满 75% 医用酒精的湿润棉签，散发着浓烈的乙醇气味。',
    icon: `<svg viewBox="0 0 48 48"><line x1="12" y1="36" x2="33" y2="15" stroke="#c2b7a1" stroke-width="2.5"/><ellipse cx="35" cy="13" rx="6" ry="4" transform="rotate(-45 35 13)" fill="#d6ebe6" stroke="#76b5a8" stroke-width="1.5"/><circle cx="29" cy="24" r="2" fill="#89cfc0"/></svg>`
  },

  mortar_pestle: {
    id: 'mortar_pestle',
    name: '瓷研钵',
    desc: '药房调配台上的厚壁白瓷研钵与研杵，内壁粗糙耐磨。',
    icon: `<svg viewBox="0 0 48 48"><line x1="25" y1="10" x2="35" y2="24" stroke="#d9d1c0" stroke-width="4.5" stroke-linecap="round"/><path d="M11 23h26c0 10-5 15-13 15S11 33 11 23z" fill="#cfc7b4" stroke="#8f8672" stroke-width="1.8"/><rect x="17" y="38" width="14" height="3" fill="#9c9380"/></svg>`
  },

  sleeping_pills: {
    id: 'sleeping_pills',
    name: '强效氯硝西泮',
    desc: '从西药房密码柜取出的棕色药瓶，里面装着高剂量白色强效镇静安眠片。',
    icon: `<svg viewBox="0 0 48 48"><rect x="16" y="8" width="16" height="6" rx="1.5" fill="#e0d8c5"/><rect x="14" y="14" width="20" height="26" rx="3" fill="#6b3e1e" stroke="#c9a25e" stroke-width="1.8"/><rect x="17" y="21" width="14" height="11" fill="#e3dac4"/><circle cx="24" cy="26.5" r="3" fill="#8a2c2c"/></svg>`
  },

  sleep_powder: {
    id: 'sleep_powder',
    name: '无味催眠药粉',
    desc: '用瓷研钵反复碾细装入药纸包的无色无味强效安眠药粉，极易溶于温热液体。',
    icon: `<svg viewBox="0 0 48 48"><polygon points="8,24 24,12 40,24 24,36" fill="#dfd6c0" stroke="#9e9278" stroke-width="1.8"/><path d="M14 24 L24 18 L34 24" fill="none" stroke="#a69a80" stroke-width="1.4"/><circle cx="24" cy="25" r="4" fill="#f7f4ec"/></svg>`
  },

  uv_spray: {
    id: 'uv_spray',
    name: '荧光显影喷雾',
    desc: '金属喷雾瓶，瓶身印着暗纹标识「UV-365 隐形墨水显影剂」。',
    icon: `<svg viewBox="0 0 48 48"><rect x="20" y="7" width="8" height="6" rx="1" fill="#c7bfb0"/><rect x="16" y="13" width="16" height="27" rx="3" fill="#1e2a30" stroke="#85a8a3" stroke-width="1.8"/><rect x="19" y="21" width="10" height="10" fill="#2c4f49"/><circle cx="24" cy="26" r="3" fill="#7be0be"/></svg>`
  },

  xray_b: {
    id: 'xray_b',
    name: 'X光残片B',
    desc: '从放射科归档抽屉找到的胸片右半部分，左侧撕裂边缘参差不齐。',
    icon: `<svg viewBox="0 0 48 48"><polygon points="22,8 38,8 38,40 20,40 24,29 20,19" fill="#162830" stroke="#7ea2ad" stroke-width="1.8"/><path d="M26 16c5 0 8 2 8 2M25 22c5 0 9 2 9 2M26 28c5 0 8 2 8 2" stroke="#c3e0e8" stroke-width="2" stroke-linecap="round"/></svg>`
  },

  biohazard_barcode: {
    id: 'biohazard_barcode',
    name: '污染血样条码',
    desc: '从 2F 化验室冷藏柜撕下的黄黑警示条码，标注「烈性病原体污染 · 立即报废转运 B1」。',
    icon: `<svg viewBox="0 0 48 48"><rect x="7" y="13" width="34" height="22" rx="2" fill="#d9b44a" stroke="#7d6420" stroke-width="1.8"/><g stroke="#141414" stroke-width="2"><line x1="12" y1="18" x2="12" y2="30"/><line x1="16" y1="18" x2="16" y2="30"/><line x1="21" y1="18" x2="21" y2="30"/><line x1="25" y1="18" x2="25" y2="30"/><line x1="31" y1="18" x2="31" y2="30"/><line x1="35" y1="18" x2="35" y2="30"/></g></svg>`
  },

  high_keycard: {
    id: 'high_keycard',
    name: '高级安保门禁卡',
    desc: '从安保监控台拿到的镶铜边深青色加密门禁卡，标注「LV.3 行政办公区通行」。',
    icon: `<svg viewBox="0 0 48 48"><rect x="6" y="12" width="36" height="24" rx="2.5" fill="#182a30" stroke="#c9a25e" stroke-width="2"/><rect x="11" y="18" width="9" height="7" rx="1" fill="#d9b466"/><line x1="24" y1="20" x2="37" y2="20" stroke="#9ec4bd" stroke-width="2"/><line x1="24" y1="25" x2="33" y2="25" stroke="#7ea39d" stroke-width="1.6"/></svg>`
  },

  admin_keycard: {
    id: 'admin_keycard',
    name: '管理员密钥卡',
    desc: '沈院长保险柜里的红金双色硬件授权卡，金属触点标注「2F 检验化验室最高写入权限」。',
    icon: `<svg viewBox="0 0 48 48"><rect x="6" y="12" width="36" height="24" rx="2.5" fill="#4f171b" stroke="#e0bc72" stroke-width="2"/><rect x="11" y="18" width="9" height="8" rx="1" fill="#f0d084"/><line x1="24" y1="20" x2="37" y2="20" stroke="#f0d084" stroke-width="2"/><line x1="24" y1="26" x2="34" y2="26" stroke="#c99c52" stroke-width="1.6"/></svg>`
  },

  linmo_dossier: {
    id: 'linmo_dossier',
    name: '绝密档案·A-09',
    desc: '缠着红绳的牛皮纸绝密卷宗，封皮盖着猩红火漆印章「机密封存 · 员工工号 A-09」。',
    icon: `<svg viewBox="0 0 48 48"><rect x="9" y="8" width="30" height="34" rx="2" fill="#b59463" stroke="#6e5633" stroke-width="1.8"/><line x1="9" y1="20" x2="39" y2="20" stroke="#8a2626" stroke-width="2.2"/><circle cx="24" cy="20" r="4" fill="#9c2626" stroke="#e0b872" stroke-width="1.2"/><line x1="15" y1="29" x2="33" y2="29" stroke="#5c4729" stroke-width="1.6"/><line x1="15" y1="34" x2="29" y2="34" stroke="#5c4729" stroke-width="1.6"/></svg>`
  },

  red_filter: {
    id: 'red_filter',
    name: '红色光学滤镜片',
    desc: '镶嵌在黄铜圆框中的 650nm 深红光学滤镜，透过它看去，所有猩红色颜料都会瞬间透明。',
    icon: `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="rgba(186,28,38,0.78)" stroke="#c9a25e" stroke-width="3"/><circle cx="24" cy="24" r="11" fill="none" stroke="rgba(255,190,195,0.45)" stroke-width="1.2"/><path d="M16 17 Q20 13 26 14" fill="none" stroke="rgba(255,220,220,0.65)" stroke-width="2" stroke-linecap="round"/></svg>`
  },

  liquid_nitrogen: {
    id: 'liquid_nitrogen',
    name: '便携液氮罐',
    desc: 'B1 通道架上的结霜高压钢瓶，标注「N₂ -196℃ 医用速冻液氮」，喷出后能瞬间将金属冻得酥脆如玻璃。',
    icon: `<svg viewBox="0 0 48 48"><rect x="19" y="6" width="10" height="5" rx="1" fill="#c9a25e"/><rect x="15" y="13" width="18" height="27" rx="5" fill="#7c98a6" stroke="#cde7f0" stroke-width="1.8"/><rect x="18" y="21" width="12" height="10" fill="#182b33"/><text x="24" y="29" fill="#b8f0ff" font-size="8.5" font-weight="bold" font-family="Consolas" text-anchor="middle">N2</text></svg>`
  },

  bolt_cutters: {
    id: 'bolt_cutters',
    name: '重型断线钳',
    desc: '红柄重型工业剪锁钳，钳口厚实锋利，对付脆化后的金属锁扣威力惊人。',
    icon: `<svg viewBox="0 0 48 48"><line x1="12" y1="38" x2="22" y2="21" stroke="#8f2c2c" stroke-width="4.5" stroke-linecap="round"/><line x1="36" y1="38" x2="26" y2="21" stroke="#8f2c2c" stroke-width="4.5" stroke-linecap="round"/><path d="M22 21 L18 11 L24 14 L30 11 L26 21 Z" fill="#9eaab0" stroke="#455054" stroke-width="1.5"/></svg>`
  }
};

export const RECIPES = [
  {
    a: 'bent_wire',
    b: 'iv_tube',
    result: 'hook_pole',
    message: '你将【细铁丝】穿入【输液软管】并绕圈拧紧，组装成了一根【带钩长杆】。'
  },
  {
    a: 'cotton_swabs',
    b: 'alcohol_bottle',
    result: 'alcohol_swab',
    message: '你用医用棉签蘸满 75% 医用乙醇，制成了湿润的【酒精棉签】。'
  },
  {
    a: 'sleeping_pills',
    b: 'mortar_pestle',
    result: 'sleep_powder',
    message: '你将强效安眠片倒入瓷研钵反复研细，制成了【无味催眠药粉】。'
  }
];

export const EVIDENCES = [
  {
    id: 'ev_012_tag',
    number: 1,
    title: '证据 #1：012号刻字病患名牌',
    location: '3F · 308 空病房',
    desc: '不锈钢病患名牌，背面密密麻麻刻着失踪者真实姓名与日期：“周晓琳，2026.08.14 体检后被扣押于307”。'
  },
  {
    id: 'ev_pharmacy',
    number: 2,
    title: '证据 #2：非法麻醉剂走私账单',
    location: '2F · 西药房',
    desc: '经荧光显影剂还原出的隐形墨水进货单：记录着白塔疗养院通过地下渠道采购违禁逆行性记忆阻断剂与大剂量麻醉剂的批次与签名。'
  },
  {
    id: 'ev_cctv_usb',
    number: 3,
    title: '证据 #3：夜间冷链装车监控U盘',
    location: '2F · 安保监控室',
    desc: '从监控主机拔出的加密备份U盘：清晰拍下凌晨三点无牌冷链车驶入白塔地下车库、押运标有器官编号低温箱的完整录像，以及半年前穿白大褂的林默潜入归档室的画面。'
  },
  {
    id: 'ev_buyers',
    number: 4,
    title: '证据 #4：境外黑市买家汇款名单',
    location: '2F · 沈院长办公室',
    desc: '通过 650nm 红色光学滤镜滤除《白塔全景油画》表层猩红颜料后显露的微缩离岸账户表：详细记录西欧与东南亚黑市买家的定金流水及 03:00 交付目标 NO.047。'
  },
  {
    id: 'ev_master_chip',
    number: 5,
    title: '证据 #5：三年核心配型总账芯片',
    location: 'B1 · VIP预备手术室',
    desc: '藏于低温器官转运箱夹层暗格中的黑金加密数据芯片（MASTER-047）：完整收录白塔疗养院近三年 68 名失踪“供体”的真实身份、配型记录、资金流向及幕后保护伞名单。'
  }
];
