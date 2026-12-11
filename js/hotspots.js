// Pixel-perfect interactive hotspot bounds aligned to all 8 painted 9:16 artworks (540x960 logical space)

export function getSceneHotspots(sceneId, state) {
  const f = state.flags;

  if (sceneId === 'r01') {
    return [
      { id: 'r01_window', label: '防弹窗户', rect: [62, 250, 136, 192] },
      { id: 'r01_ecg', label: '心电监护仪', rect: [212, 442, 82, 82] },
      { id: 'r01_iv', label: f.tookIvTube ? '蓝色输液瓶' : '输液架', rect: [288, 396, 56, 252] },
      { id: 'r01_transom', label: '门上气窗', rect: [374, 260, 114, 84] },
      { id: 'r01_door', label: f.door307Unlocked ? '走出 307 病房' : '307 钢门', rect: [378, 350, 110, 302] },
      { id: 'r01_pillow', label: '病床枕头', rect: [52, 526, 98, 66] },
      { id: 'r01_bedleg', label: '床脚支架', rect: [134, 646, 68, 92] },
      { id: 'r01_trash', label: '金属垃圾桶', rect: [334, 554, 62, 102] }
    ];
  }

  if (sceneId === 'r01_transom') {
    if (f.tookKey307) return [];
    return [
      { id: 'transom_key', label: '黄铜钥匙', rect: [344, 456, 82, 118] }
    ];
  }

  if (sceneId === 'r02') {
    const orderlyAtNurse = state.orderlyAt === 'nurse';
    return [
      {
        id: 'r02_locker',
        label: state.stealthActive ? '杂物柜' : '金属杂物柜',
        rect: [60, 372, 92, 338],
        danger: state.stealthActive
      },
      {
        id: 'r02_to_308',
        label: state.orderlyAt === 'r03' ? '308 病房（护工在内）' : '308 病房',
        rect: [152, 374, 46, 240],
        danger: f.bellTaped && state.orderlyAt === 'r03'
      },
      {
        id: 'r02_stair_door',
        label: f.stairDoorUnlocked ? '2F 安全楼梯门（已解锁）' : '2F 安全楼梯门',
        rect: [200, 382, 140, 198]
      },
      {
        id: 'r02_to_nurse',
        label: orderlyAtNurse ? '3F 护士站（有人值守）' : '3F 护士站',
        rect: [370, 294, 118, 314],
        danger: orderlyAtNurse
      }
    ];
  }

  if (sceneId === 'r02_locker') {
    return [];
  }

  if (sceneId === 'r03') {
    return [
      { id: 'r03_call_bell', label: f.bellTaped ? '已粘住的呼叫铃' : '紧急呼叫按钮', rect: [224, 298, 92, 128], danger: f.bellTaped },
      { id: 'r03_vent', label: f.ventOpened ? '通风管道' : '金属通风口', rect: [356, 298, 122, 128] },
      { id: 'r03_loose_tile', label: '床下墙砖', rect: [118, 610, 80, 76] },
      { id: 'r03_cabinet', label: f.drawer308Opened ? '床头柜抽屉（查看）' : '床头柜抽屉', rect: [388, 522, 100, 178] }
    ];
  }

  if (sceneId === 'r03_drawer') {
    const spots = [];
    if (!f.tookTape) {
      spots.push({ id: 'r03_drawer_tape', label: '医用宽胶带', rect: [86, 404, 162, 174] });
    }
    if (!f.tookStethoscope) {
      spots.push({ id: 'r03_drawer_stethoscope', label: '医用听诊器', rect: [286, 356, 174, 268] });
    }
    return spots;
  }

  if (sceneId === 'r04') {
    return [
      { id: 'r04_computer', label: '主控电脑', rect: [106, 344, 260, 224] },
      { id: 'r04_clipboard', label: '手术排班板', rect: [52, 596, 212, 142] },
      { id: 'r04_drawer', label: f.nurseDrawerOpened ? '办公抽屉（查看）' : '办公抽屉', rect: [350, 636, 138, 124] }
    ];
  }

  if (sceneId === 'r04_drawer') {
    const spots = [];
    if (!f.tookKeycard) {
      spots.push({ id: 'r04_drawer_keycard', label: '低级门禁卡', rect: [80, 386, 168, 210] });
    }
    if (!f.tookXrayA) {
      spots.push({ id: 'r04_drawer_xray', label: 'X光残片A', rect: [264, 328, 184, 316] });
    }
    return spots;
  }

  // ===== ACT 2: 2F Medical & Diagnostics Wing =====
  if (sceneId === 'r05') {
    return [
      { id: 'r05_to_r06', label: '2F 西药房', rect: [48, 276, 56, 444] },
      { id: 'r05_to_r09', label: f.powerDoorUnlocked ? '2F 配电设备间' : '配电间（刷卡）', rect: [110, 356, 70, 312] },
      { id: 'r05_cctv', label: state.power.a ? '2F 监控探头（运行中）' : '2F 监控探头（已断电）', rect: [336, 224, 62, 90], danger: state.power.a },
      { id: 'r05_gate', label: '行政与安保区通道', rect: [188, 388, 164, 214], danger: state.power.a },
      { id: 'r05_to_r07', label: f.labDoorUnlocked ? '2F 检验化验室' : '检验化验室（密码锁）', rect: [364, 356, 68, 312] },
      { id: 'r05_to_r08', label: '2F 放射科（X光室）', rect: [436, 276, 56, 444] }
    ];
  }

  if (sceneId === 'r06') {
    const spots = [
      { id: 'r06_cabinet', label: f.pharmacyCabinetUnlocked ? '管制药柜（查看）' : '管制药柜（密码锁）', rect: [142, 148, 296, 296] },
      { id: 'r06_prescription', label: '涂黑的处方单', rect: [256, 594, 142, 114] },
      { id: 'r06_invoice', label: f.tookEv2 ? '显影的走私账单' : '空白出库单', rect: [370, 598, 126, 146] }
    ];
    if (!f.tookAlcohol) spots.push({ id: 'r06_alcohol', label: '棕色药瓶', rect: [62, 470, 72, 156] });
    if (!f.tookCotton) spots.push({ id: 'r06_cotton', label: '医用棉签盒', rect: [114, 584, 102, 84] });
    if (!f.tookMortar) spots.push({ id: 'r06_mortar', label: '白瓷研钵', rect: [206, 520, 116, 112] });
    return spots;
  }

  if (sceneId === 'r06_cabinet') {
    const spots = [];
    if (!f.tookPills) spots.push({ id: 'r06_cab_pills', label: '强效氯硝西泮', rect: [94, 376, 114, 226] });
    if (!f.tookUvSpray) spots.push({ id: 'r06_cab_spray', label: '荧光显影喷雾', rect: [344, 364, 106, 238] });
    return spots;
  }

  if (sceneId === 'r08') {
    return [
      { id: 'r08_lightbox', label: state.power.b ? '观片灯箱（已通电）' : '观片灯箱（断电）', rect: [68, 178, 384, 266] },
      { id: 'r08_archive', label: f.xrayArchiveOpened ? '胶片归档柜（查看）' : '胶片归档柜', rect: [284, 488, 206, 250] }
    ];
  }

  if (sceneId === 'r08_archive') {
    if (f.tookXrayB) return [];
    return [
      { id: 'r08_archive_xrayb', label: 'X光残片B', rect: [162, 278, 274, 444] }
    ];
  }

  if (sceneId === 'r09') {
    return [
      { id: 'r09_panel', label: '100kW 备用配电箱', rect: [182, 248, 246, 356] }
    ];
  }

  if (sceneId === 'r07') {
    return [
      { id: 'r07_terminal', label: f.wristbandSpoofed ? '手环写入终端（已覆写）' : '手环写入终端', rect: [56, 434, 198, 178] },
      { id: 'r07_fridge', label: f.fridgeOpened || f.tookBioBarcode ? '血样冷藏柜（查看内部）' : '血样冷藏柜', rect: [358, 304, 132, 422] }
    ];
  }

  if (sceneId === 'r07_fridge_view') {
    if (f.tookBioBarcode) return [];
    return [
      { id: 'r07_fridge_barcode', label: '污染血样条码', rect: [174, 462, 208, 120] }
    ];
  }

  // ===== ACT 3: 2F Administration, Security & Director Shen's Office =====
  if (sceneId === 'r10_hall') {
    const spots = [
      { id: 'r10_bell', label: '黄铜呼叫铃', rect: [48, 396, 48, 72] },
      { id: 'r10_to_security', label: f.guardAsleep ? '安保监控室（门已开）' : '安保监控室', rect: [96, 294, 62, 376] },
      { id: 'r10_to_director', label: f.directorDoorUnlocked ? '沈院长办公室' : '院长办公室（刷卡）', rect: [184, 336, 174, 280] },
      {
        id: 'r10_b1_lift',
        label: f.wristbandSpoofed && state.power.c ? 'B1 污物隔离升降机（查看/乘入）' : 'B1 污物隔离升降机（靠近查看）',
        rect: [392, 240, 102, 470]
      }
    ];
    if (!f.guardAsleep && state.guardCutsceneStage === 'none') {
      spots.push({
        id: 'r10_coffee',
        label: f.druggedCoffee ? '已掺药的热咖啡' : '热咖啡杯',
        rect: [48, 560, 62, 76]
      });
    }
    if (f.guardAsleep) {
      spots.push({
        id: 'r10_sleeping_guard',
        label: '昏睡的值班保安',
        rect: [112, 616, 206, 128]
      });
    }
    return spots;
  }

  if (sceneId === 'r10_lift_plate') {
    return [
      { id: 'r10_plate_sign', label: 'B1 污物升降机警示铭牌', rect: [140, 314, 260, 132] },
      {
        id: 'r10_plate_scanner',
        label: f.wristbandSpoofed && state.power.c ? '手环感应区（点击刷腕放行）' : '手环感应区',
        rect: [212, 470, 116, 132]
      }
    ];
  }

  if (sceneId === 'r10') {
    const spots = [
      { id: 'r10_monitors', label: '监控屏幕矩阵', rect: [130, 182, 358, 250] }
    ];
    if (!f.tookHighKeycard) {
      spots.push({ id: 'r10_guard_card', label: '高级安保门禁卡', rect: [256, 540, 78, 54] });
    }
    if (!f.tookEv3) {
      spots.push({ id: 'r10_server_usb', label: '加密监控U盘', rect: [376, 650, 74, 118] });
    }
    return spots;
  }

  if (sceneId === 'r11') {
    return [
      { id: 'r11_painting', label: f.tookEv4 ? '《白塔全景油画》（已破译）' : '《白塔全景油画》（靠近检视）', rect: [58, 142, 174, 282] },
      { id: 'r11_safe', label: f.safeUnlocked ? '机械保险柜（查看）' : '机械转盘保险柜', rect: [338, 224, 152, 260] },
      { id: 'r11_lamp', label: '红木办公桌（靠近查看）', rect: [48, 444, 128, 170] }
    ];
  }

  if (sceneId === 'r11_painting_view') {
    return [
      {
        id: 'r11_paint_canvas',
        label: state.paintingFilterOn
          ? '《白塔全景油画》（650nm 红光透视中）'
          : f.tookEv4
            ? '《白塔全景油画》（点击切回红光滤镜）'
            : '《白塔全景油画》（检视画布）',
        rect: [88, 174, 368, 574]
      }
    ];
  }

  if (sceneId === 'r11_desk_view') {
    return [
      { id: 'r11_desk_memo', label: '沈院长私人备忘', rect: [180, 456, 240, 210] },
      { id: 'r11_desk_whiskey', label: '水晶威士忌酒瓶', rect: [392, 246, 134, 244] }
    ];
  }

  if (sceneId === 'r11_safe') {
    const spots = [];
    if (!f.tookAdminKeycard) spots.push({ id: 'r11_safe_admincard', label: '管理员密钥卡', rect: [82, 462, 124, 106] });
    if (!f.tookLinmoDossier) spots.push({ id: 'r11_safe_dossier', label: '绝密档案·A-09', rect: [162, 400, 198, 166] });
    if (!f.tookRedFilter) spots.push({ id: 'r11_safe_filter', label: '红色光学滤镜片', rect: [326, 406, 106, 84] });
    return spots;
  }

  // ===== ACT 4: B1 Biohazard Tunnel, VIP Operating Room & Underground Freight Dock =====
  if (sceneId === 'r12') {
    const spots = [
      { id: 'r12_to_r13', label: 'B1-VIP01 预备手术室', rect: [308, 388, 148, 250] }
    ];
    if (!f.tookNitrogen) spots.push({ id: 'r12_nitrogen', label: '便携液氮罐', rect: [142, 382, 76, 158] });
    if (!f.tookCutters) spots.push({ id: 'r12_cutters', label: '重型断线钳', rect: [68, 608, 156, 86] });
    return spots;
  }

  if (sceneId === 'r13') {
    return [
      {
        id: 'r13_lamp',
        label: f.r13FilterMounted
          ? (state.r13RedLightOn ? '无影灯（切回蓝白冷光）' : '无影灯（切至650nm红光）')
          : '手术无影灯',
        rect: [172, 140, 264, 178]
      },
      {
        id: 'r13_chamber',
        label: f.zhouAlarmTriggered
          ? '禁闭隔离舱（已死锁报警）'
          : f.zhouExposed
            ? '隔离舱 · 周明远（控制台）'
            : '单向玻璃隔离舱',
        rect: [48, 274, 154, 286],
        danger: f.zhouExposed && !f.zhouAlarmTriggered
      },
      {
        id: 'r13_cryo_box',
        label: f.tookEv5 ? '低温器官转运箱（已空）' : '低温器官转运箱',
        rect: [394, 574, 102, 132]
      },
      {
        id: 'r13_side_door',
        label: f.sideDoorUnlocked
          ? '应急侧门 → 地下货运码头'
          : f.padlockFrozen
            ? '应急侧门（铁锁已冻脆）'
            : '应急侧门（粗铁链锁死）',
        rect: [408, 326, 88, 248]
      }
    ];
  }

  if (sceneId === 'r13_cryo') {
    if (f.tookEv5) return [];
    return [
      { id: 'r13_cryo_chip', label: '三年核心配型总账芯片', rect: [188, 480, 166, 134] }
    ];
  }

  if (sceneId === 'r14') {
    return [
      {
        id: 'r14_gate',
        label: f.dockGateUnlocked ? '冲出 B1 货运总门（迎接破晓）' : 'B1 货运逃生总门（已闭）',
        rect: [130, 320, 184, 290]
      },
      {
        id: 'r14_keypad',
        label: f.dockGateUnlocked ? '总门密码锁（已开启）' : '总门密码锁',
        rect: [324, 470, 50, 72]
      },
      {
        id: 'r14_comm',
        label: f.evidenceUploaded ? '卫星通信站（证据已上传）' : '紧急加密卫星通信站',
        rect: [48, 526, 156, 212]
      }
    ];
  }

  return [];
}

export function hitTestHotspot(sceneId, state, lx, ly) {
  const spots = getSceneHotspots(sceneId, state);
  for (let i = spots.length - 1; i >= 0; i--) {
    const s = spots[i];
    const [x, y, w, h] = s.rect;
    if (lx >= x && lx <= x + w && ly >= y && ly <= y + h) {
      return s;
    }
  }
  return null;
}
