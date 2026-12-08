import { DURATION, chapters, cases, stateAt, chapterStep, formatTime, progress, smooth, clamp } from './story.js';
import { filmCamera, sceneX, ringPoint, stageColors, metricCamera, activeMetric, arcPath, ease } from './motion.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const line = (d, start = 0, end = start + 2, extra = '') => `<path class="active-line ${extra}" d="${d}" pathLength="100" data-line="${start},${end}"/>`;
const svg = content => `<svg class="art" viewBox="0 0 900 650" aria-hidden="true">${content}</svg>`;
const colors = ['#7fd18b', '#72a8ff', '#b497ff', '#ff9c57'];
const dimensionNames = ['治理可信性', '数据质量', 'AI 兼容性', '科学适应性'];
const dimensionEn = ['GOVERNANCE TRUSTWORTHINESS', 'DATA QUALITY', 'AI COMPATIBILITY', 'SCIENTIFIC ADAPTABILITY'];
const letters = ['T', 'Q', 'Aᶜ', 'Aˢ'];
let time = 0;
let targetTime = 0;
let caseId = 'table';
let playing = false;
let presenting = false;
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let selectedDimension = 1;
let extensionOpen = false;
let lastFrame = performance.now();
let lastChapter = -1;
let lastOverview = false;
let lastExecution = '';
let toastTimer;
let fit = 1;
let viewWidth = 900;
let viewHeight = 650;

function inputArt() {
  const rows = [134, 244, 354, 464];
  const wires = rows.map(y => `M268 ${y} H318 Q335 ${y} 335 ${y + (y < 300 ? 17 : -17)} V${y < 300 ? 279 : 321} Q335 300 356 300 H444`);
  return svg(`${wires.map((d, i) => `<path class="connector" d="${d}"/>${line(d, i * .65, i * .65 + 2)}`).join('')}
    <g class="data-folder">
      <path class="folder-back" d="M454 199h100l24 24h242v183H454z"/>
      <path class="folder-sheet" d="M468 180h95l25 25h218v182H468z"/>
      <path class="folder-front" d="M444 214h107l18 18h231v197H444z"/>
      <path class="folder-rule" d="M465 382h313"/>
      <path class="folder-tab" d="M465 251h32m7 0h13"/>
    </g>`);
}

function sceneInput() {
  return `${inputArt()}<div class="core-label"><div class="core-title">Scientific Data</div><div class="core-sub">异构 · 多模态 · 多领域</div><span class="core-pill">AI-READINESS</span></div>${[
    ['table', '表格数据', 'TABULAR / CSV'], ['image', '科学影像', 'IMAGE / TIFF'], ['file', '序列数据', 'SEQUENCE / FASTA'], ['molecule', '分子结构', 'MOLECULAR / SDF'],
  ].map(([i, title, sub], n) => `<div class="diagram-card data-tile tile-${n} reveal" data-reveal="${n * .65},${n * .65 + 1.7}">${icon(i)}<div><b>${title}</b><small class="mono">${sub}</small></div></div>`).join('')}<span class="input-legend input-top mono">ONE ADAPTIVE FRAMEWORK</span><span class="input-legend input-bottom mono">FROM DATA TO SCIENTIFIC UTILITY</span>`;
}
function sceneProfile() {
  return `${svg(`<path class="connector" d="M340 320H535"/>${line('M340 320H535',9,12)}<path class="fine" d="M450 212v-45h60M450 420v70h60"/><path class="scan-brackets" d="M370 270v-23h24m82 0h24v23m0 90v23h-24m-82 0h-24v-23"/>`)}<div class="diagram-card file-tree reveal" data-reveal="8,9.5"><div class="eyebrow">DATASET / INPUT</div><h3>从文件结构开始</h3><div class="file-name" data-bind="file"></div><div class="tree-row">├─ <em>metadata.json</em></div><div class="tree-row">├─ README.md</div><div class="tree-row">├─ data /</div><div class="tree-row">└─ provenance /</div><p>优先读取文件头与元数据</p></div><div class="inspector">${icon('file')}<b>数据探查</b><span>LIGHTWEIGHT</span></div><div class="diagram-card profile-card reveal" data-reveal="10,13"><div class="eyebrow">DATA PROFILE</div><h3>数据画像</h3><div class="profile-row"><span>格式与模态</span><b data-bind="format"></b></div><div class="profile-row"><span>任务线索</span><b data-bind="task"></b></div><div class="profile-row"><span>变量与属性</span><b data-bind="fields"></b></div><div class="profile-row"><span>探查范围</span><b>结构、元数据与样本线索</b></div></div><div class="bottom-note"><span class="note-dot"></span>轻量画像，为后续指标选择提供依据</div>`;
}
function metricRow(label, active = true, id = '') {
  return `<div class="metric-row ${active ? '' : 'na'}" ${id ? `id="${id}"` : ''}>${icon(active ? 'check' : 'close')}<span class="metric-name">${label}</span><span class="metric-status">${active ? '适用' : '不适用'}</span></div>`;
}
function sceneMetrics() {
  // The reference film's node / outward satellite / counter-rotation composition.
  const labels = [['FAIR、溯源与许可', '伦理与使用边界'], ['完整性与一致性', '重复与异常线索'], ['类别平衡', '三维模型表征'], ['关键变量覆盖', '工况与任务泛化']];
  return `<div class="metric-stage"><div id="metric-world"><svg class="metric-art" viewBox="-900 -900 1800 1800" aria-hidden="true"><circle class="metric-base" r="330"/>${colors.map((c,i)=>{
    const p=ringPoint(i,330,4);
    return `<path class="metric-spoke" d="M0 0L${p.x} ${p.y}" stroke="${c}"/><path class="metric-arc" data-metric-arc="${i}" d="${arcPath(330,i,4,.23)}" stroke="${c}" pathLength="100"/>`;
  }).join('')}</svg><div class="ring-center metric-upright"><b>Sci-TQA²</b><span>ACTIVE METRICS</span></div>${labels.map((pair,i)=>{
    const p=ringPoint(i,330,4),angle=(-90+i*90)*Math.PI/180;
    return `<div class="metric-node metric-upright" data-metric-node="${i}" style="left:${p.x}px;top:${p.y}px;--h:${colors[i]}"><span>${letters[i]}</span><b>${dimensionNames[i]}</b></div>${pair.map((label,k)=>{
      const across=k===0?-153:153;
      const x=p.x+Math.cos(angle)*185-Math.sin(angle)*across;
      const y=p.y+Math.sin(angle)*185+Math.cos(angle)*across;
      return `<div class="metric-satellite metric-upright" data-metric-satellite="${i}" style="left:${x}px;top:${y}px;--h:${colors[i]}"><span class="satellite-k">${dimensionEn[i]}</span>${metricRow(label,true,i===2?(k===0?'metric-balance':'metric-conformer'):'')}</div>`;
    }).join('')}`;
  }).join('')}</div></div><div class="metrics-note" id="metric-note"></div><div class="metric-nav" role="group" aria-label="聚焦评价维度">${letters.map((l,i)=>`<button data-focus-metric="${i}" style="--h:${colors[i]}" aria-label="聚焦${dimensionNames[i]}">${l}</button>`).join('')}</div>`;
}
function scenePlanning() {
  return `${svg(`<path class="connector" d="M228 175V210H450V240M672 175V210H450M450 348V382H228V420M450 382H672V420"/>${line('M228 175V210H450V240',30,33)}${line('M672 175V210H450',31,34)}${line('M450 348V382H228V420',34,37)}${line('M450 382H672V420',35,38)}`)}<div class="diagram-card knowledge k1 reveal" data-reveal="30,31.8"><div class="eyebrow">TYPE I / DOMAIN KNOWLEDGE</div><h3>领域规则与约束</h3><p data-bind="knowledge"></p></div><div class="diagram-card knowledge k2 reveal" data-reveal="31,32.8"><div class="eyebrow">TYPE II / DATASET–PAPER GRAPH</div><h3>数据集—论文关系</h3><p>相似数据、模型与下游任务线索</p></div><div class="diagram-card planner"><div class="eyebrow">SPECIFICATION PLANNER</div><h3>评价策略规划</h3><span class="tag" data-bind="metric"></span></div><div class="diagram-card strategy s1 reveal" data-reveal="34,36"><span class="strategy-number">π₁</span><div class="mono">EVIDENCE-AWARE LOADING</div><h3>加载哪些证据</h3><p data-bind="load"></p></div><div class="diagram-card strategy s2 reveal" data-reveal="35,37"><span class="strategy-number">π₂</span><div class="mono">DETERMINISTIC EVALUATION</div><h3>如何计算指标</h3><p data-bind="evaluate"></p></div>`;
}
function sceneExecution() {
  return `${svg(`<path class="connector" d="M450 145V190H144V234M450 190V234M756 190H450M270 320H324M576 320H630"/>${line('M450 145V190H144V234',42,44)}${line('M270 320H324',44,46)}${line('M576 320H630',53,55)}<path id="correction-track" class="connector" d="M756 405V455H450V405"/>${line('M756 405V455H450V405',49,53,'correction-line')}`)}<div class="diagram-card library"><div><h3>工具库 <span class="muted">＋</span> 执行记忆</h3><p>复用已验证工具与成功调用，参考失败轨迹</p></div><div class="tool-chips"><span>数据加载</span><span>指标工具</span><span>调用记录</span></div></div><div class="diagram-card execution-card x1"><div class="eyebrow">RETRIEVE</div><h3>检索与匹配</h3><p>根据指标、输入与领域筛选工具</p><span class="status-badge" id="retrieve-status"></span></div><div class="diagram-card execution-card x2" id="invoke-card"><div class="eyebrow">INVOKE</div><h3>工具执行</h3><p id="invoke-description"></p><span class="status-badge" id="invoke-status"></span></div><div class="diagram-card execution-card x3" id="verify-card"><div class="eyebrow">VERIFY</div><h3>两层结果校验</h3><p>运行时检查<br>语义与策略满足性检查</p><span class="status-badge" id="verify-status"></span></div><div class="execution-message" id="execution-message"></div><button class="extension-button" id="extension" aria-expanded="false">工具缺失时，如何扩展？${icon('expand')}</button><div class="extension-panel" id="extension-panel"><div class="extension-top"><span>冷启动工具扩展 · 经验证后方可入库</span><button class="icon-button" id="close-extension" aria-label="关闭工具扩展">${icon('close')}</button></div><div class="extension-steps"><span>未匹配工具</span><span>生成新工具</span><span>验证</span><span>注册入库</span></div></div>`;
}
function sceneReport() {
  return `${svg(`<path class="connector" d="M510 290H550"/>${line('M510 290H550',59,61)}`)}<div class="diagram-card report-sheet"><div class="report-top"><div class="eyebrow">AI-READY REPORT</div><span class="tag">示意结果</span></div><h3>四维画像，保留每一处依据。</h3><div class="report-dataset mono" data-bind="file"></div>${dimensionNames.map((name, i) => `<button class="report-row" data-dimension="${i}" aria-pressed="${i === 1}" style="--dimension-color:${colors[i]}"><span class="report-letter">${letters[i]}</span><span class="report-row-title">${name}<small>${dimensionEn[i]}</small></span><span class="report-state" data-report-state="${i}"></span></button>`).join('')}</div><div class="diagram-card evidence"><div class="eyebrow">TRACEABLE EVIDENCE</div><h3 id="evidence-title"></h3><h4>证据与诊断 · 示意</h4><p id="evidence-detail"></p><h4>改进建议</h4><p id="evidence-advice"></p><span class="evidence-link">指标 → 证据 → 建议</span></div><div class="report-footer"><span>点击维度，查看证据与建议</span><button class="text-button" id="show-overview">查看完整路线</button></div>`;
}

const sceneBuilders = [sceneInput, sceneProfile, sceneMetrics, scenePlanning, sceneExecution, sceneReport];
const summaries = ['表格 · 影像 · 序列 · 分子结构', '理解结构与上下文', '理解数据，选择适用指标', '加载策略 ＋ 评价策略', '运行时检查 ＋ 语义检查', '四维画像 · 证据 · 改进建议'];
const handoffs = ['文件与元数据', '数据画像', '适用指标', '评价策略', '已校验的证据'];
$('#world').innerHTML = sceneBuilders.map((build, i) => {
  const chapter = chapters[i];
  const connector = i < handoffs.length
    ? `<div class="handoff" aria-hidden="true" style="left:${sceneX(i) + 450}px;width:${sceneX(i + 1) - sceneX(i) - 900}px;--h:${stageColors[i+1]}"><span>${handoffs[i]}</span><i></i></div>`
    : '';
  return `<div class="scene" id="scene-${i}" style="left:${sceneX(i)}px" role="group" aria-label="${chapter.short}"><div class="scene-heading"><span style="color:${stageColors[i]}">${String(i+1).padStart(2,'0')}</span>${chapter.short}<i></i></div>${build()}</div>${connector}`;
}).join('');
$('#overview').innerHTML = `<h2>数据评价流程</h2><ol class="route-steps">${chapters.map((c,i) =>
  `<li style="--h:${stageColors[i]}"><button data-route-chapter="${i}" aria-label="回看${c.short}"><span class="route-index">${String(i+1).padStart(2,'0')}</span><b>${c.short}</b><small>${summaries[i]}</small></button></li>`
).join('')}</ol><div class="route-result"><div>${letters.map((l,i)=>`<span><i style="color:${colors[i]}">${l}</i> ${dimensionNames[i]}</span>`).join('')}</div><p>评价揭示条件与短板，支持选择、使用和持续改进。</p></div>`;
$('#chapters').innerHTML = chapters.map((c,i)=>`<button class="chapter-button" data-chapter="${i}"><span class="chapter-index">${String(i+1).padStart(2,'0')}</span>${c.short}</button>`).join('');

function applyCase() {
  const d = cases[caseId];
  $$('[data-bind]').forEach(el => { el.textContent = d[el.dataset.bind] || ''; });
  $$('[data-case]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.case === caseId)));
  [['#metric-balance',d.metrics[2]],['#metric-conformer',d.metrics[3]]].forEach(([sel,active])=>{
    const el=$(sel); el.classList.toggle('na',!active);el.querySelector('use').setAttribute('href',`#i-${active?'check':'close'}`);el.querySelector('.metric-status').textContent=active?'适用':'不适用';
  });
  $('#metric-note').textContent = caseId === 'table' ? '当前为连续变量回归：类别平衡不适用，不参与该项评价。' : caseId === 'image' ? '当前为图像分类：激活类别平衡，三维分子表征不适用。' : '当前为三维分子性质预测：激活模型表征检查，类别平衡不适用。';
  $$('[data-report-state]').forEach((el,i)=>{el.textContent=d.statuses[i];el.classList.toggle('attention',i>0);});
  renderEvidence();
}
function renderEvidence() {
  const d = cases[caseId];
  const detail = [
    { title:'治理信息与使用条件', detail:'示意数据提供来源与许可线索；实际使用前仍需核对授权范围及溯源材料。', advice:'完善可机器读取的标识、许可和来源说明。' },
    { title:caseId==='table'?d.metric:'数据完整性与一致性', detail:caseId==='table'?d.evidence:'当前示意仅完成结构探查；完整性与内容准确性仍需相应证据验证。', advice:caseId==='table'?d.advice:'补齐质量检查证据，定位异常文件与数据记录。' },
    { title:caseId==='table'?'模型输入与表征适配':d.metric, detail:caseId==='table'?'示意变量进入模型前，仍需确认特征定义、单位及训练输入约定。':d.evidence, advice:caseId==='table'?'统一表征与单位，并核对目标任务的输入条件。':d.advice },
    { title:'科学变量与工况覆盖', detail:'示意画像尚不足以确认关键混杂变量与实验工况的覆盖程度。', advice:'补充实验条件、变量定义与覆盖范围，保留证据不足状态。' },
  ][selectedDimension];
  $('#evidence-title').textContent=detail.title;$('#evidence-detail').textContent=detail.detail;$('#evidence-advice').textContent=detail.advice;
  $$('[data-dimension]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.dimension)===selectedDimension)));
}

const visualLabels = [
  ['从多模态科学数据开始','INPUT / SCIENTIFIC DATA','多种数据形态，同一套可适配的评价原则。'],
  ['数据画像 · 理解结构与上下文','PROFILE / METADATA FIRST','优先探查结构与元数据，避免不必要的全量加载。'],
  ['Sci-TQA² · 四维原则与适用指标','SELECT / CONTEXT MATTERS','灰色表示不适用，不作为零分计入。'],
  ['知识增强 · 从原则到可执行策略','PLAN / EVIDENCE & STRATEGY','领域约束定义检查依据，论文关系提供任务线索。'],
  ['工具执行 · 校验与反馈形成闭环','EXECUTE / REVIEW / REFINE','示意一次调用错误的识别、修正与重新验证。'],
  ['AI-Ready Report · 结果与证据同在','REPORT / EXPLAINABLE RESULTS','示意状态用于说明机制，不代表真实数据评测结果。'],
];
const executionCopy = {
  ready:['等待策略','等待调用','待校验','评价策略已就绪，准备检索适用工具。'],
  retrieve:['已匹配','等待调用','待校验','优先复用与指标、输入格式相匹配的工具。'],
  invoke:['已匹配','执行中','待校验','按策略加载证据，生成并执行工具调用。'],
  error:['已匹配','调用错误','异常已识别','示意异常：字段映射不匹配，运行时检查阻止无效结果。'],
  correct:['已匹配','修正后重试','重新检查','依据执行记忆修正字段映射，重新调用工具。'],
  verify:['已匹配','执行完成','语义核查中','检查输出结构、得分范围与评价策略是否满足。'],
  complete:['已匹配','执行完成','校验通过','校验通过的输出进入报告；低质量或证据不足仍保留原状态。'],
};

function setPlaying(value) {
  playing=value;
  if(!value) targetTime=time;
  if (playing && targetTime>=DURATION) time=targetTime=0;
  lastFrame=performance.now();
  $('#play').innerHTML=icon(playing?'pause':'play');$('#play').setAttribute('aria-label',playing?'暂停演示':'播放演示');
  render();
}
function seek(value, immediate = false) { setPlaying(false);targetTime=clamp(value,0,DURATION);if(immediate||reduced)time=targetTime;closeExtension();render(); }
function closeExtension(){extensionOpen=false;$('#extension-panel').classList.remove('is-open');$('#extension').setAttribute('aria-expanded','false');}
function setPresenting(value){presenting=value;$('#app').classList.toggle('is-presenting',presenting);$('#presentation').setAttribute('aria-pressed',String(presenting));requestAnimationFrame(resize);}
function notify(message){$('#toast').textContent=message;$('#toast').classList.add('is-visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('is-visible'),2500);}
function resize(){const rect=$('#viewport').getBoundingClientRect();viewWidth=rect.width;viewHeight=rect.height;fit=Math.min((viewWidth-12)/900,(viewHeight-4)/650);render();}

function render() {
  const s=stateAt(time,caseId);
  const chapter=chapters[s.chapter];
  const enter=s.chapter===0?1:ease(progress(time,chapter.start,chapter.start+.65));
  const leave=s.chapter===5?1:1-ease(progress(time,chapter.end-.6,chapter.end));
  const narration=reduced||!playing?1:Math.min(enter,leave);
  $('#narrative-text').style.opacity=String(narration);
  $('#narrative-text').style.transform=`translateY(${(1-narration)*7}px)`;
  $('#takeaway').style.opacity=String(narration);
  if(s.chapter!==lastChapter){
    const c=chapters[s.chapter];
    $('#chapter-title').innerHTML=c.title.split('\n').join('<br>');$('#description').textContent=c.description;$('#takeaway').textContent=c.takeaway;$('#chapter-en').textContent=c.en;$('#chapter-number').textContent=`${String(s.chapter+1).padStart(2,'0')} / 06`;
    $$('[data-chapter]').forEach((el,i)=>{el.classList.toggle('is-current',i===s.chapter);el.classList.toggle('is-done',i<s.chapter);if(i===s.chapter)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});
  }
  const showingRoute = s.overview >= .5;
  if(s.chapter !== lastChapter || showingRoute !== lastOverview){
    const labels = showingRoute ? ['从异构数据到评价报告','DATAEVA / WORKFLOW','选择一个章节，回看这一环节。'] : visualLabels[s.chapter];
    [$('#visual-label').textContent, $('#visual-step').textContent, $('#caption-text').textContent] = labels;
    lastChapter = s.chapter;
    lastOverview = showingRoute;
  }
  const cam=filmCamera(time,reduced);
  const zoom=fit*cam.zoom;
  const overview = $('#overview');
  const overviewAmount = reduced ? Number(s.overview >= .5) : s.overview;
  const world = $('#world');
  world.style.transform = `translate(${viewWidth / 2}px,${viewHeight / 2}px) scale(${zoom}) translateX(${-cam.x}px)`;
  world.style.opacity = String(1 - overviewAmount);
  $$('.scene').forEach((el, i) => {
    const distance = Math.abs(sceneX(i) - cam.x);
    el.classList.toggle('is-near', distance < 1000 && (distance - 450)*zoom < viewWidth/2);
    el.style.opacity = String(1 - ease(progress(distance, 450, 950)));
    el.inert = i !== s.chapter || overviewAmount >= .5;
    el.setAttribute('aria-hidden', String(el.inert));
  });
  $$('.handoff').forEach((el, i) => {
    const middle = (sceneX(i) + sceneX(i + 1)) / 2;
    el.style.opacity = String(1 - ease(progress(Math.abs(middle - cam.x), 70, 440)));
  });
  overview.style.opacity = String(overviewAmount);
  overview.classList.toggle('is-visible', overviewAmount > 0);
  overview.inert = overviewAmount < .5;
  overview.setAttribute('aria-hidden', String(overview.inert));
  if($('#scene-2').classList.contains('is-near')) renderMetricRing();
  $$('[data-reveal]').forEach(el=>{
    const [a,b]=el.dataset.reveal.split(',').map(Number);
    const base=el.classList.contains('data-tile') ? .72 : .4;
    el.style.setProperty('--reveal', reduced ? '1' : String(base+(1-base)*smooth(progress(time,a,b))));
  });
  $$('[data-line]').forEach(el=>{const [a,b]=el.dataset.line.split(',').map(Number);el.style.setProperty('--draw',String(progress(time,a,b)));});
  if(lastExecution!==s.execution){
    const c=executionCopy[s.execution];$('#retrieve-status').innerHTML=`${s.execution==='ready'?'':icon('check')}${c[0]}`;$('#invoke-status').textContent=c[1];$('#verify-status').innerHTML=`${s.execution==='complete'?icon('check'):''}${c[2]}`;
    $('#invoke-description').textContent=s.execution==='error'?'输入字段与调用参数未匹配':s.execution==='correct'?'修正字段映射，重新执行':'按已制定策略加载并计算';$('#execution-message').textContent=c[3];$('#execution-message').classList.toggle('warning',s.execution==='error');$('#invoke-card').classList.toggle('is-error',s.execution==='error');$('#verify-card').classList.toggle('is-error',s.execution==='error');
    const track=$('#correction-track');track.style.stroke=['error','correct'].includes(s.execution)?'var(--warning)':'#555761';
    lastExecution=s.execution;
  }
  const timeline=$('#timeline');timeline.value=String(targetTime);timeline.style.setProperty('--played',`${time/DURATION*100}%`);timeline.setAttribute('aria-valuetext',`${formatTime(time)}，共 01:10`);$('#timecode').innerHTML=`${formatTime(time)} <span>/ 01:10</span>`;
  $('#previous').disabled=time<.1;$('#next').disabled=time>=DURATION;
}

$('#play').addEventListener('click',()=>setPlaying(!playing));
$('#replay').addEventListener('click',()=>{seek(0,true);setPlaying(true);});
$('#previous').addEventListener('click',()=>seek(chapterStep(time,-1)));
$('#next').addEventListener('click',()=>seek(chapterStep(time,1)));
$('#timeline').addEventListener('input',event=>seek(Number(event.target.value),true));
$$('[data-chapter]').forEach(el=>el.addEventListener('click',()=>seek(chapters[Number(el.dataset.chapter)].start,true)));
$$('[data-route-chapter]').forEach(el=>el.addEventListener('click',()=>{
  const i=Number(el.dataset.routeChapter);
  seek(chapters[i].start,true);
  $$('[data-chapter]')[i].focus({preventScroll:true});
}));
$$('[data-focus-metric]').forEach(el=>el.addEventListener('click',()=>seek(20.6+Number(el.dataset.focusMetric)*2))); 
$$('[data-case]').forEach(el=>el.addEventListener('click',()=>{setPlaying(false);caseId=el.dataset.case;applyCase();render();}));
$$('[data-dimension]').forEach(el=>el.addEventListener('click',()=>{setPlaying(false);selectedDimension=Number(el.dataset.dimension);renderEvidence();}));
$('#show-overview').addEventListener('click',()=>seek(68));
$('#extension').addEventListener('click',()=>{setPlaying(false);extensionOpen=!extensionOpen;$('#extension-panel').classList.toggle('is-open',extensionOpen);$('#extension').setAttribute('aria-expanded',String(extensionOpen));});
$('#close-extension').addEventListener('click',closeExtension);
$('#presentation').addEventListener('click',()=>setPresenting(!presenting));$('#restore').addEventListener('click',()=>setPresenting(false));
$('#captions').addEventListener('click',()=>{const hidden=$('#app').classList.toggle('hide-captions');$('#captions').setAttribute('aria-pressed',String(!hidden));});
$('#fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{notify('当前环境不支持全屏，请使用浏览器全屏功能。');}});
document.addEventListener('fullscreenchange',()=>$('#fullscreen').setAttribute('aria-label',document.fullscreenElement?'退出全屏':'进入全屏'));
$('#about').addEventListener('click',()=>{setPlaying(false);$('#info-dialog').showModal();});
$('#close-info').addEventListener('click',()=>$('#info-dialog').close());
$('#info-dialog').addEventListener('click',event=>{if(event.target===$('#info-dialog')){const r=event.target.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.target.close();}});
$('#reduce-motion').checked=reduced;
$('#reduce-motion').addEventListener('change',event=>{reduced=event.target.checked;render();});
$('.brand').addEventListener('click',event=>{event.preventDefault();seek(0);});
document.addEventListener('keydown',event=>{
  if($('#info-dialog').open||event.altKey||event.ctrlKey||event.metaKey)return;
  const tag=event.target.tagName;
  if(['INPUT','TEXTAREA','SELECT'].includes(tag))return;
  if(event.code==='Space'&&tag!=='BUTTON'){event.preventDefault();setPlaying(!playing);}
  if(event.code==='ArrowRight'){event.preventDefault();seek(chapterStep(time,1));}
  if(event.code==='ArrowLeft'){event.preventDefault();seek(chapterStep(time,-1));}
  if(event.key.toLowerCase()==='h'){event.preventDefault();setPresenting(!presenting);}
  if(event.key==='Escape'){setPresenting(false);closeExtension();}
});
$('#visual').addEventListener('wheel',event=>{if(Math.abs(event.deltaY)<3)return;event.preventDefault();seek(targetTime+clamp(event.deltaY,-90,90)*.015);},{passive:false});
let touchStart;
$('#visual').addEventListener('touchstart',event=>{touchStart=event.touches[0].clientX;},{passive:true});
$('#visual').addEventListener('touchend',event=>{if(touchStart===undefined)return;const delta=touchStart-event.changedTouches[0].clientX;if(Math.abs(delta)>70)seek(chapterStep(time,Math.sign(delta)));touchStart=undefined;},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlaying(false);});
new ResizeObserver(resize).observe($('#viewport'));
function renderMetricRing(){
  const cam=metricCamera(time,reduced),k=cam.zoom;
  const active=activeMetric(time);
  const focusAmount=reduced ? Number(active>=0) : ease(progress(time,19.2,20))*(1-ease(progress(time,27,28.8)));
  const anchor=280+90*focusAmount;
  $('#metric-world').style.transform=`translate(450px,${anchor}px) rotate(${cam.rotation}deg) scale(${k}) translate(${-cam.x}px,${-cam.y}px)`;
  $('#metric-world').style.setProperty('--metric-counter',`${-cam.rotation}deg`);
  $$('[data-metric-node]').forEach((el,i)=>el.classList.toggle('is-active',i===active));
  $$('[data-metric-satellite]').forEach(el=>{
    const i=Number(el.dataset.metricSatellite),a=19.5+i*2;
    const visibility=reduced?Number(i===active):Math.min(ease(progress(time,a,a+.6)),1-ease(progress(time,a+2.1,a+2.5)));
    el.style.opacity=String(visibility);el.style.visibility=visibility>.005?'visible':'hidden';
  });
  $$('[data-metric-arc]').forEach((el,i)=>el.style.strokeDashoffset=String(100*(1-ease(progress(time,21+i*2,22+i*2)))));
  $$('[data-focus-metric]').forEach((el,i)=>{el.classList.toggle('is-active',i===active);el.setAttribute('aria-pressed',String(i===active));});
}
function frame(now){
  const delta=Math.min((now-lastFrame)/1000,.1);lastFrame=now;
  if(playing){targetTime=Math.min(DURATION,targetTime+delta);}
  const moving=Math.abs(time-targetTime)>.0001;
  if(moving||playing){
    time=reduced?targetTime:time+(targetTime-time)*(1-Math.exp(-delta*8));
    if(Math.abs(targetTime-time)<.002)time=targetTime;
    if(targetTime>=DURATION&&time>=DURATION-.01){time=DURATION;playing=false;$('#play').innerHTML=icon('play');$('#play').setAttribute('aria-label','重新播放演示');}
    render();
  }
  requestAnimationFrame(frame);
}
applyCase();resize();requestAnimationFrame(frame);
