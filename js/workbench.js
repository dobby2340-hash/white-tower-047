// Interactive Forensic Workbench for Item Inspection, Disassembly & 3-Step Visual Assembly
// Upgraded with Nano Banana 3 forensic dark-studio WebP photography + zero-flicker stage preloading.

import { sound } from './audio.js';
import { ITEMS, RECIPES } from './items.js';

const ITEM_PHOTO_META = {
  metal_hanger: { src: 'assets/items/item_metal_hanger.webp', badge: '未拆解 · 颈部双股扭结' },
  bent_wire: { src: 'assets/items/item_bent_wire.webp', badge: '总长 ≈ 42cm · 前端 J 形弯钩' },
  iv_tube: { src: 'assets/items/item_iv_tube.webp', badge: '医用中空导管 · 内径 4.0mm' },
  hook_pole: { src: 'assets/items/item_hook_pole.webp', badge: '组装完成 · 总长 ≈ 125cm' },
  metal_washer: { src: 'assets/items/item_metal_washer.webp', badge: '厚度 1.8mm · 扁平硬钢垫片' },
  key_307: { src: 'assets/items/item_key_307.webp', badge: 'WARD 307 · 应急机械黄铜钥匙' },
  medical_tape: { src: 'assets/items/item_medical_tape.webp', badge: '高粘性布基医用宽胶带' },
  stethoscope: { src: 'assets/items/item_stethoscope.webp', badge: '金属双面听诊头 · 高敏声学传导' },
  walkie_talkie: { src: 'assets/items/item_walkie_talkie.webp', badge: 'CH-03 · 462.5MHz 加密频道' },
  low_keycard: { src: 'assets/items/item_low_keycard.webp', badge: 'STAFF LV.1 · 2F 配电设备间' },
  xray_a: { src: 'assets/items/item_xray_a.webp', badge: '自然光 · 胶片发暗' },
  xray_b: { src: 'assets/items/item_xray_b.webp', badge: '右侧胸片残片 · 锯齿撕裂边' },
  alcohol_bottle: { src: 'assets/items/item_alcohol_bottle.webp', badge: '75% 医用乙醇 · 有机溶剂' },
  cotton_swabs: { src: 'assets/items/item_cotton_swabs.webp', badge: '无菌干燥脱脂棉签' },
  alcohol_swab: { src: 'assets/items/item_alcohol_swab.webp', badge: '饱和浸润 75% 乙醇 · 可溶油墨' },
  mortar_pestle: { src: 'assets/items/item_mortar_pestle.webp', badge: '厚壁白瓷研钵与研杵' },
  sleeping_pills: { src: 'assets/items/item_sleeping_pills.webp', badge: '氯硝西泮 2mg · 强效镇静' },
  sleep_powder: { src: 'assets/items/item_sleep_powder.webp', badge: '细腻无味药粉 · 遇热即溶' },
  uv_spray: { src: 'assets/items/item_uv_spray.webp', badge: 'UV-365 · 荧光显影喷雾' },
  biohazard_barcode: { src: 'assets/items/item_biohazard_barcode.webp', badge: 'DISCARD-99 · 烈性污染报废' },
  high_keycard: { src: 'assets/items/item_high_keycard.webp', badge: 'EXEC LV.2 · 2F 行政与院长室' },
  admin_keycard: { src: 'assets/items/item_admin_keycard.webp', badge: 'LAB ADMIN · 终端覆写密钥' },
  red_filter: { src: 'assets/items/item_red_filter.webp', badge: '650nm · 红色光学滤镜片' },
  liquid_nitrogen: { src: 'assets/items/item_liquid_nitrogen.webp', badge: '液氮 N₂ · -196℃ 极速冷冻' },
  bolt_cutters: { src: 'assets/items/item_bolt_cutters.webp', badge: '淬火合金钢重型断线钳' }
};

function preloadUrls(urls) {
  urls.forEach((u) => {
    const img = new Image();
    img.src = u;
  });
}

function renderPhotoStage(src, alt, badgeText, extraClass = '') {
  return `
    <div class="wb-photo-wrap ${extraClass}">
      <img class="wb-photo" src="${src}" alt="${alt}" loading="eager" decoding="async" />
      ${badgeText ? `<span class="wb-photo-badge">${badgeText}</span>` : ''}
    </div>
  `;
}

// High-detail Nano Banana 3 studio forensic artwork for every item & interactive stage
function getWorkbenchArtwork(itemId, extraState = {}) {
  if (itemId === 'metal_hanger') {
    const stage = extraState.bendStage || 0; // 0=intact, 1=untwisting, 2=straightening, 3=hooked wire
    if (stage === 0) {
      return renderPhotoStage(
        'assets/items/item_metal_hanger.webp',
        '金属衣架',
        '① 颈部双股扭结（可拧开）'
      );
    }
    if (stage === 1) {
      return renderPhotoStage(
        'assets/items/item_metal_hanger_s1.webp',
        '正在拧开衣架颈结',
        '步骤 1/3 · 拧开颈部扭结',
        'wb-photo-active'
      );
    }
    if (stage === 2) {
      return renderPhotoStage(
        'assets/items/item_metal_hanger_s1.webp',
        '正在拉直衣架钢丝',
        '步骤 2/3 · 拉直钢丝长梁',
        'wb-photo-zoom'
      );
    }
    return renderPhotoStage(
      'assets/items/item_bent_wire.webp',
      '前端带钩细铁丝',
      '拆解完成 · 42cm 前端 J 形弯钩'
    );
  }

  if (itemId === 'xray_a') {
    const backlit = Boolean(extraState.backlit);
    return backlit
      ? renderPhotoStage(
          'assets/items/item_xray_a_lit.webp',
          '透光检视 X光残片A',
          '透光显影 · 微缩刻痕「7 1」',
          'wb-photo-lit'
        )
      : renderPhotoStage(
          'assets/items/item_xray_a.webp',
          'X光残片A',
          '胶片过暗 · 点下方「举起透光查看」'
        );
  }

  const meta = ITEM_PHOTO_META[itemId];
  if (meta) {
    const item = ITEMS[itemId];
    return renderPhotoStage(meta.src, item ? item.name : itemId, meta.badge);
  }

  return `<div class="wb-photo-wrap"><div style="padding:48px 16px;text-align:center;color:#c9a25e;">法医物证检视工作台</div></div>`;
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

  // Interactive X-Ray Backlight viewer (Nano Banana 3 lit / unlit studio photos)
  if (itemId === 'xray_a') {
    preloadUrls(['assets/items/item_xray_a.webp', 'assets/items/item_xray_a_lit.webp']);
    let backlit = false;
    const renderXray = () => {
      openModal(
        `物证检视 · ${item.name}`,
        `
        <div class="wb-container">
          <div class="wb-stage">${getWorkbenchArtwork('xray_a', { backlit })}</div>
          <p class="wb-desc">${backlit ? '强背光穿透暗蓝胶片，肋骨阴影边缘清晰显露出微缩数字刻痕「7 1」，右侧参差撕裂口显然还有另一半。' : item.desc}</p>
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
    preloadUrls([
      'assets/items/item_metal_hanger.webp',
      'assets/items/item_metal_hanger_s1.webp',
      'assets/items/item_bent_wire.webp'
    ]);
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
              : stage === 1
                ? '正在用力旋拧衣架颈部的双股金属扭结……'
                : stage === 2
                  ? '三角形底梁已松开，顺势拉直钢丝并保留前端挂钩……'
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
          }, 620);
          setTimeout(() => {
            sound.playCombine();
            onTransformItem('metal_hanger', 'bent_wire', item.splitAction.message);
            renderHanger(3);
          }, 1260);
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

  // Standard High-Detail Nano Banana 3 Studio Forensic Inspection for all other items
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
    const imgA = ITEM_PHOTO_META[idA]?.src;
    const imgB = ITEM_PHOTO_META[idB]?.src;
    openModal(
      '组装推演 · 结构不匹配',
      `
      <div class="wb-container">
        <div class="wb-mismatch-row">
          <div class="wb-mini-card">
            ${imgA ? `<img class="wb-mini-thumb" src="${imgA}" alt="${a.name}" />` : `<div class="inv-icon">${a.icon}</div>`}
            <span>${a.name}</span>
          </div>
          <div class="wb-x-mark">✕</div>
          <div class="wb-mini-card">
            ${imgB ? `<img class="wb-mini-thumb" src="${imgB}" alt="${b.name}" />` : `<div class="inv-icon">${b.icon}</div>`}
            <span>${b.name}</span>
          </div>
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

  // Recipe-specific 3-Step Visual Assembly using Nano Banana 3 studio progression photos!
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
      preload: ['assets/items/asm_hook_0.webp', 'assets/items/asm_hook_1.webp', 'assets/items/item_hook_pole.webp'],
      stageHtml: (stage) => {
        if (stage === 0) {
          return renderPhotoStage('assets/items/asm_hook_0.webp', '待组装零件', '零件就位 · 输液软管 + 细铁丝');
        }
        if (stage === 1) {
          return renderPhotoStage('assets/items/asm_hook_1.webp', '穿管固定中', '步骤 1/3 · 将细铁丝尾端穿入中空导管', 'wb-photo-active');
        }
        if (stage === 2) {
          return renderPhotoStage('assets/items/asm_hook_1.webp', '接口锁紧中', '步骤 2/3 · 管口缠绕锁紧，防滑脱加固', 'wb-photo-zoom');
        }
        return renderPhotoStage('assets/items/item_hook_pole.webp', '带钩长杆成品', '组装完成 · 125cm 刚性带钩长杆');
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
      preload: ['assets/items/asm_swab_0.webp', 'assets/items/asm_swab_1.webp', 'assets/items/item_alcohol_swab.webp'],
      stageHtml: (stage) => {
        if (stage === 0) {
          return renderPhotoStage('assets/items/asm_swab_0.webp', '待配制材料', '材料就位 · 75% 医用乙醇 + 脱脂棉签');
        }
        if (stage === 1) {
          return renderPhotoStage('assets/items/asm_swab_1.webp', '浸润乙醇中', '步骤 1/3 · 拧开瓶盖，将棉签头探入瓶口', 'wb-photo-active');
        }
        if (stage === 2) {
          return renderPhotoStage('assets/items/asm_swab_1.webp', '棉头饱和吸收', '步骤 2/3 · 脱脂棉充分吸饱 75% 乙醇溶液', 'wb-photo-zoom');
        }
        return renderPhotoStage('assets/items/item_alcohol_swab.webp', '酒精棉签成品', '配制完成 · 可擦拭溶解油性墨迹');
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
      preload: ['assets/items/asm_powder_0.webp', 'assets/items/asm_powder_1.webp', 'assets/items/item_sleep_powder.webp'],
      stageHtml: (stage) => {
        if (stage === 0) {
          return renderPhotoStage('assets/items/asm_powder_0.webp', '待研磨药物', '材料就位 · 氯硝西泮片 + 厚壁白瓷研钵');
        }
        if (stage === 1) {
          return renderPhotoStage('assets/items/asm_powder_0.webp', '药片倒入研钵', '步骤 1/3 · 倒出高剂量强效镇静药片入钵', 'wb-photo-active');
        }
        if (stage === 2) {
          return renderPhotoStage('assets/items/asm_powder_1.webp', '瓷杵碾碎研磨', '步骤 2/3 · 用白瓷研杵反复碾压成细腻白粉', 'wb-photo-zoom');
        }
        return renderPhotoStage('assets/items/item_sleep_powder.webp', '无味催眠药粉成品', '研磨完成 · 药纸封装，遇热即溶');
      }
    }
  };

  const cfg = recipeConfig[recipe.result];
  preloadUrls(cfg.preload);

  const renderAssemblyStage = (stage) => {
    const stageArtwork = cfg.stageHtml(stage);
    const done = stage === 3;
    openModal(
      done ? cfg.doneTitle : '道具组装工作台 · 逻辑推演',
      `
      <div class="wb-container">
        <div class="wb-stage">${stageArtwork}</div>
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
        }, 760);
        setTimeout(() => {
          cfg.sfx[2]();
          onCraftSuccess(recipe);
          renderAssemblyStage(3);
        }, 1560);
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
