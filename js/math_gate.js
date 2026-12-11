// Grade 3-4 Elementary School Math Challenge Gate for the Hint System
// Every problem produces a verified positive integer answer.

import { sound } from './audio.js';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateGrade34Problem() {
  const type = randInt(0, 6);

  if (type === 0) {
    // 两位数乘一位数 + 减法混合运算
    const a = randInt(13, 29);
    const b = randInt(4, 8);
    const c = randInt(15, 58);
    const ans = a * b + c;
    return {
      tag: '四则混合运算',
      question: `计算：${a} × ${b} + ${c} = ？`,
      answer: ans
    };
  }

  if (type === 1) {
    // 带括号的加减乘除混合（整除）
    const d = randInt(4, 9);
    const q = randInt(6, 15);
    const total = d * q;
    const part1 = randInt(14, total - 12);
    const part2 = total - part1;
    return {
      tag: '带括号运算',
      question: `计算：(${part1} + ${part2}) ÷ ${d} = ？`,
      answer: q
    };
  }

  if (type === 2) {
    // 长方形周长或面积应用题
    const w = randInt(6, 14);
    const l = w + randInt(3, 9);
    if (Math.random() < 0.5) {
      return {
        tag: '图形周长',
        question: `一个长方形的长是 ${l} 厘米，宽是 ${w} 厘米，它的周长是多少厘米？`,
        answer: (l + w) * 2
      };
    }
    return {
      tag: '图形面积',
      question: `一个长方形的长是 ${l} 厘米，宽是 ${w} 厘米，它的面积是多少平方厘米？`,
      answer: l * w
    };
  }

  if (type === 3) {
    // 锯木头 / 植树间隔问题（经典三四年级必考）
    const pieces = randInt(4, 7);
    const minsEach = randInt(3, 6);
    const cuts = pieces - 1;
    return {
      tag: '间隔应用题',
      question: `把一根木头锯成 ${pieces} 段，每锯一次需要 ${minsEach} 分钟，一共需要多少分钟？`,
      answer: cuts * minsEach
    };
  }

  if (type === 4) {
    // 找规律填数（翻倍或等差累加）
    if (Math.random() < 0.5) {
      const start = randInt(2, 5);
      const seq = [start, start * 2, start * 4, start * 8];
      return {
        tag: '数字规律',
        question: `找规律填数：${seq.join('，')}，( ？ )`,
        answer: start * 16
      };
    } else {
      const start = randInt(3, 9);
      const step = randInt(5, 9);
      const seq = [start, start + step, start + step * 2, start + step * 3];
      return {
        tag: '数字规律',
        question: `找规律填数：${seq.join('，')}，( ？ )`,
        answer: start + step * 4
      };
    }
  }

  if (type === 5) {
    // 购物找零 / 价格应用题
    const price = randInt(12, 24);
    const count = randInt(3, 5);
    const total = price * count;
    const paid = total <= 100 ? 100 : 200;
    return {
      tag: '购物应用题',
      question: `每本笔记本 ${price} 元，买 ${count} 本付给收银员 ${paid} 元，应找回多少元？`,
      answer: paid - total
    };
  }

  // Type 6: 单位换算（千米与米）
  const km = randInt(2, 5);
  const sub = randInt(3, 18) * 100;
  return {
    tag: '单位换算',
    question: `填一填：${km} 千米 - ${sub} 米 = ( ？ ) 米`,
    answer: km * 1000 - sub
  };
}

export function openMathHintModal({ stageKey, unlockedHintCache, getHintText, openModal, closeModal, onHintUnlocked }) {
  // If the user already solved the math challenge for this exact puzzle stage, show the hint directly!
  if (unlockedHintCache[stageKey]) {
    sound.playPaper();
    showUnlockedHint(unlockedHintCache[stageKey], openModal, closeModal);
    return;
  }

  let problem = generateGrade34Problem();
  let answerBuf = '';
  let errorMsg = '';

  const renderGate = () => {
    openModal(
      '线索提示 · 脑力验证',
      `
      <div class="wb-container">
        <div class="math-card">
          <div class="math-tag">小学 3~4 年级 · ${problem.tag}</div>
          <div class="math-question">${problem.question}</div>
          <div class="math-input-row">
            <span class="math-eq">答案 =</span>
            <div id="math-ans-display" class="math-ans-display">${answerBuf || '___'}</div>
          </div>
          <div id="math-err" class="math-err">${errorMsg}</div>
        </div>

        <div class="keypad-grid math-keypad">
          ${['1','2','3','4','5','6','7','8','9','清空','0','提交']
            .map((k) => `<button class="key-btn math-key" data-mkey="${k}">${k}</button>`)
            .join('')}
        </div>

        <div class="wb-footer-actions" style="margin-top:4px;">
          <button id="btn-math-reroll" class="btn-dossier-secondary" style="font-size:12px;padding:7px 18px;min-width:120px;">换一题</button>
        </div>
      </div>
      `
    );

    document.querySelectorAll('.math-key').forEach((btn) => {
      btn.addEventListener('click', () => handleMathKey(btn.getAttribute('data-mkey')));
    });

    const btnReroll = document.getElementById('btn-math-reroll');
    if (btnReroll) {
      btnReroll.addEventListener('click', () => {
        sound.playClick();
        problem = generateGrade34Problem();
        answerBuf = '';
        errorMsg = '';
        renderGate();
      });
    }
  };

  const handleMathKey = (k) => {
    if (k === '清空') {
      sound.playClick();
      answerBuf = '';
      errorMsg = '';
    } else if (k === '提交') {
      if (!answerBuf) {
        sound.playError();
        errorMsg = '请先输入数字答案';
      } else if (Number(answerBuf) === problem.answer) {
        sound.playUnlock();
        const hintText = getHintText();
        unlockedHintCache[stageKey] = hintText;
        onHintUnlocked(hintText);
        showUnlockedHint(hintText, openModal, closeModal);
        return;
      } else {
        sound.playError();
        errorMsg = '答案不太对，再仔细算一算吧！';
        answerBuf = '';
      }
    } else if (answerBuf.length < 5) {
      sound.playKeypad();
      answerBuf += k;
      errorMsg = '';
    }
    const disp = document.getElementById('math-ans-display');
    const err = document.getElementById('math-err');
    if (disp) disp.textContent = answerBuf || '___';
    if (err) err.textContent = errorMsg;
  };

  // Expose temporary keyboard handler for desktop typing
  window.__activeMathKeyHandler = (e) => {
    if (/^[0-9]$/.test(e.key)) handleMathKey(e.key);
    else if (e.key === 'Backspace') handleMathKey('清空');
    else if (e.key === 'Enter') handleMathKey('提交');
  };

  sound.playClick();
  renderGate();
}

function showUnlockedHint(hintText, openModal, closeModal) {
  window.__activeMathKeyHandler = null;
  openModal(
    '验证通过 · 当前线索提示',
    `
    <div class="wb-container">
      <div class="paper-note">
        <strong>[ 解谜线索提示 ]</strong><br/><br/>
        ${hintText}
      </div>
      <div class="wb-footer-actions">
        <button id="btn-hint-ok" class="btn-dossier-primary" style="font-size:14px;padding:10px 26px;">明白了</button>
      </div>
    </div>
    `
  );
  document.getElementById('btn-hint-ok').addEventListener('click', () => {
    sound.playClick();
    closeModal();
  });
}
