/* ============================================================
 * 重生之魏玛共和国 — 交互与匹配逻辑
 * ============================================================ */

const $ = (id) => document.getElementById(id);

let shuffled = [];
let answers = [];
let current = 0;
let resultCache = null;

const SHORT_NAMES = {
  conservative: '保守主义', nationalliberal: '民族自由', fdp: '自由民主', spd: '社会民主',
  kommunist: '共产主义', dnvp: '民族党', nsdap: '纳粹', zentrum: '基督教民主', gruene: '绿党'
};

/* ---------- 通用 ---------- */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('is-active'));
  $(id).classList.add('is-active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let toastTimer;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- 答题 ---------- */
function startQuiz() {
  shuffled = shuffle(QUESTIONS.map((q, i) => ({ ...q, oi: i })));
  answers = new Array(shuffled.length).fill(null);
  current = 0;
  showScreen('screen-quiz');
  renderQuestion();
}

function renderQuestion() {
  const q = shuffled[current];
  const dimIndex = DIMENSIONS.findIndex(d => d.key === q.dim) + 1;

  $('q-progress').textContent = `${current + 1} / ${shuffled.length}`;
  $('q-dim').textContent = `维度 ${dimIndex} / ${DIMENSIONS.length} · ${DIMENSIONS[dimIndex - 1].short}`;
  $('progress-fill').style.width = `${(current / shuffled.length) * 100}%`;
  $('q-scene').textContent = q.scene;

  const picked = answers[current];
  $('q-options').innerHTML = q.options.map((o, i) => `
    <button class="option${picked === o.value ? ' is-selected' : ''}" data-value="${o.value}" data-i="${i}">
      <span class="option-key">${'ABCD'[i]}</span>
      <span class="option-text">${o.text}</span>
    </button>`).join('');

  $('q-options').querySelectorAll('.option').forEach(btn => {
    btn.addEventListener('click', () => choose(btn));
  });

  $('back-btn').disabled = current === 0;
  $('next-btn').disabled = picked == null;
  $('next-btn').textContent = current === shuffled.length - 1 ? '查看结果 →' : '下一题 →';
}

function choose(btn) {
  const value = Number(btn.dataset.value);
  answers[current] = value;

  $('q-options').querySelectorAll('.option').forEach(b => b.classList.remove('is-selected'));
  btn.classList.add('is-selected');
  $('next-btn').disabled = false;
}

function nextQuestion() {
  if (answers[current] == null) return;
  if (current < shuffled.length - 1) {
    current++;
    renderQuestion();
  } else {
    $('progress-fill').style.width = '100%';
    resultCache = computeResult();
    renderResult();
    showScreen('screen-result');
  }
}

function prevQuestion() {
  if (current > 0) {
    current--;
    renderQuestion();
  }
}

/* ---------- 计算匹配 ---------- */
function computeResult() {
  const buckets = {};
  DIMENSIONS.forEach(d => { buckets[d.key] = []; });
  shuffled.forEach((q, i) => buckets[q.dim].push(answers[i]));

  const scores = {};
  DIMENSIONS.forEach(d => {
    const arr = buckets[d.key];
    scores[d.key] = Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
  });

  const maxDist = Math.sqrt(DIMENSIONS.length) * 100;
  const ranked = FACTIONS.map(f => {
    const dist = Math.sqrt(DIMENSIONS.reduce(
      (sum, d) => sum + Math.pow(scores[d.key] - f.profile[d.key], 2), 0
    ));
    const similarity = Math.max(0, Math.round(100 * (1 - dist / maxDist)));
    return { ...f, distance: dist, similarity };
  }).sort((a, b) => b.similarity - a.similarity);

  return { scores, ranked };
}

/* ---------- 结果渲染 ---------- */
function renderResult() {
  const { scores, ranked } = resultCache;
  const [first, second, third] = ranked;

  $('match-cards').innerHTML = [first, second, third].map((f, i) => `
    <article class="match-card ${i === 0 ? 'primary' : ''}" style="--faction-color:${f.color}">
      <div class="match-rank">${['01', '02', '03'][i]}</div>
      <div class="match-info">
        ${i === 0 ? '<span class="match-badge">最接近</span>' : ''}
        <h3>${f.name}</h3>
        <p class="en">${f.en}</p>
        <span class="period">${f.period}</span>
        <p class="desc">${f.desc}</p>
        <div class="figures">
          <span class="figures-label">代表人物</span>
          ${f.figures.map(fig => `<span class="figure"><strong>${fig.name}</strong><em>${fig.note}</em></span>`).join('')}
        </div>
      </div>
      <div class="match-score">
        <div class="num">${f.similarity}<small>%</small></div>
        <div class="label">${['匹配度', '匹配度', '匹配度'][i]}</div>
      </div>
    </article>`).join('');

  $('radar-container').innerHTML = radarSVG(scores, first);
  $('map-container').innerHTML = mapSVG(scores, first);

  $('score-bars').innerHTML = DIMENSIONS.map(d => `
    <div class="score-row">
      <div class="name">${d.short}<div class="polarity"><span>${d.low}</span><span>${d.high}</span></div></div>
      <div class="score-track"><div class="score-fill" style="width:${scores[d.key]}%"></div><div class="score-mid"></div></div>
      <div class="score-val">${scores[d.key]}</div>
    </div>`).join('');
}

/* 雷达图：纯 SVG 绘制，无外部依赖 */
function radarSVG(scores, match) {
  const S = 320, cx = 160, cy = 158, R = 102;
  const n = DIMENSIONS.length;
  const angle = i => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const pt = (i, v) => [cx + Math.cos(angle(i)) * R * v / 100, cy + Math.sin(angle(i)) * R * v / 100];
  const poly = (vals, suffix) => vals.map((v, i) => pt(i, v).map(x => x.toFixed(1)).join(',')).join(' ');

  let out = `<svg viewBox="0 0 ${S} ${S}" role="img" aria-label="七维立场雷达图">`;

  [25, 50, 75, 100].forEach(level => {
    const pts = DIMENSIONS.map((_, i) => pt(i, level).map(x => x.toFixed(1)).join(',')).join(' ');
    out += `<polygon points="${pts}" fill="none" stroke="#e5dfd2" stroke-width="1"/>`;
  });
  DIMENSIONS.forEach((_, i) => {
    const [x, y] = pt(i, 100);
    out += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e5dfd2" stroke-width="1"/>`;
  });

  const matchVals = DIMENSIONS.map(d => match.profile[d.key]);
  const myVals = DIMENSIONS.map(d => scores[d.key]);

  out += `<polygon points="${poly(matchVals)}" fill="${match.color}" fill-opacity="0.16" stroke="${match.color}" stroke-width="2" stroke-linejoin="round"/>`;
  out += `<polygon points="${poly(myVals)}" fill="#b4232a" fill-opacity="0.15" stroke="#b4232a" stroke-width="2.5" stroke-linejoin="round"/>`;

  myVals.forEach((v, i) => {
    const [x, y] = pt(i, v);
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="#b4232a"/>`;
  });

  DIMENSIONS.forEach((d, i) => {
    const a = angle(i);
    const lx = cx + Math.cos(a) * (R + 25);
    const ly = cy + Math.sin(a) * (R + 25);
    let anchor = 'middle';
    if (Math.cos(a) > 0.3) anchor = 'start';
    else if (Math.cos(a) < -0.3) anchor = 'end';
    out += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle" font-size="12" fill="#4a463f" font-family="sans-serif">${d.short}</text>`;
  });

  out += '</svg>';
  return out;
}

/* 光谱坐标图：横轴=市场，纵轴=自由 */
function mapSVG(scores, match) {
  const W = 520, H = 400;
  const x0 = 56, x1 = 492, y0 = 28, y1 = 346;
  const X = v => x0 + (v / 100) * (x1 - x0);
  const Y = v => y1 - (v / 100) * (y1 - y0);

  let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="政治光谱坐标图">`;

  [0, 25, 50, 75, 100].forEach(v => {
    out += `<line x1="${X(v)}" y1="${y0}" x2="${X(v)}" y2="${y1}" stroke="#eee8dc" stroke-width="1"/>`;
    out += `<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" stroke="#eee8dc" stroke-width="1"/>`;
    out += `<text x="${X(v)}" y="${y1 + 17}" text-anchor="middle" font-size="10" fill="#a09a8e">${v}</text>`;
    out += `<text x="${x0 - 10}" y="${Y(v) + 3}" text-anchor="end" font-size="10" fill="#a09a8e">${v}</text>`;
  });
  out += `<line x1="${X(50)}" y1="${y0}" x2="${X(50)}" y2="${y1}" stroke="#d2c9b7" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  out += `<line x1="${x0}" y1="${Y(50)}" x2="${x1}" y2="${Y(50)}" stroke="#d2c9b7" stroke-width="1.5" stroke-dasharray="4 4"/>`;

  out += `<text x="${(x0 + x1) / 2}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#6b665d">国家干预 ←　市场自由 →</text>`;
  out += `<text x="14" y="${(y0 + y1) / 2}" text-anchor="middle" font-size="11" fill="#6b665d" transform="rotate(-90 14 ${(y0 + y1) / 2})">权威 ←　个人自由 →</text>`;

  const placed = [];
  FACTIONS.forEach(f => {
    const px = X(f.profile.market);
    const py = Y(f.profile.liberty);
    let ly = py - 9;
    let tries = 0;
    while (placed.some(p => Math.abs(p.x - px) < 62 && Math.abs(p.y - ly) < 13) && tries < 8) {
      ly += 14;
      tries++;
    }
    placed.push({ x: px, y: ly });
    const isMatch = f.id === match.id;
    const anchor = px > x1 - 60 ? 'end' : 'start';
    const tx = px > x1 - 60 ? px - 9 : px + 9;
    out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${isMatch ? 7 : 5}" fill="${f.color}" ${isMatch ? 'stroke="#d6a417" stroke-width="2"' : ''}/>`;
    out += `<text x="${tx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="10.5" fill="${isMatch ? '#1c1b19' : '#8a8478'}" font-weight="${isMatch ? 700 : 400}">${SHORT_NAMES[f.id]}</text>`;
  });

  const ux = X(scores.market), uy = Y(scores.liberty);
  out += `<circle cx="${ux.toFixed(1)}" cy="${uy.toFixed(1)}" r="13" fill="#b4232a" fill-opacity="0.14"/>`;
  out += `<circle cx="${ux.toFixed(1)}" cy="${uy.toFixed(1)}" r="6" fill="#b4232a" stroke="#fff" stroke-width="2"/>`;
  out += `<text x="${(ux + 11).toFixed(1)}" y="${(uy - 10).toFixed(1)}" font-size="12" font-weight="700" fill="#b4232a">你</text>`;
  out += '</svg>';
  return out;
}

/* ---------- 复制结果 ---------- */
function copyResult() {
  const { scores, ranked } = resultCache;
  const lines = [
    '【重生之魏玛共和国 · 测试结果】',
    `最接近：${ranked[0].name}（${ranked[0].similarity}%）`,
    `较为接近：${ranked[1].name}（${ranked[1].similarity}%）`,
    `次接近：${ranked[2].name}（${ranked[2].similarity}%）`,
    '',
    '七维得分：' + DIMENSIONS.map(d => `${d.short} ${scores[d.key]}`).join(' / '),
    '',
    '来测测你的重生身份：重生之魏玛共和国'
  ];
  const text = lines.join('\n');
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => toast('结果已复制到剪贴板')).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); toast('结果已复制到剪贴板'); }
  catch (e) { toast('复制失败，请手动选择文本'); }
  document.body.removeChild(ta);
}

/* ---------- 启动 ---------- */
function init() {
  $('start-btn').addEventListener('click', startQuiz);
  $('back-btn').addEventListener('click', prevQuestion);
  $('next-btn').addEventListener('click', nextQuestion);
  $('restart-btn').addEventListener('click', () => { resultCache = null; showScreen('screen-intro'); });
  $('copy-btn').addEventListener('click', copyResult);
}

init();
