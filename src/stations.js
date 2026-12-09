import { chapters, executionCues } from './story.js';
import { dimensions, metricStatus, reportEntries, localTasks, sampleChoices } from './datasets.js';

export const html = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const head = (code,title) => `<header class="scene-head"><span>${code}</span><h2>${title}</h2></header>`;
const item = (label,value,at) => `<div class="field" data-arrival="${at}"><small>${label}</small><strong>${html(value)}</strong></div>`;

function preview(d,highlight=false){
  const headers=d.columns.slice(0,3);
  const cell=v=>`<span title="${html(v??'')}">${html(v??'—')}</span>`;
  const active=Math.max(0,headers.indexOf(d.variable));
  return `<div class="preview-scroll"><table class="preview"><thead><tr>${headers.map((h,i)=>`<th>${cell(h)}</th>`).join('')}</tr></thead><tbody>${d.rows.map(r=>`<tr>${headers.map((_,i)=>`<td class="${highlight&&i===active?'highlight':''}">${cell(r[i])}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${headers.length}">没有完整样本行</td></tr>`}</tbody></table></div>`;
}
function input(d){
  return head('DATA INTAKE','提交数据集')+`<div class="intake-grid" data-flow-end="4.7">
    <div class="source-list" data-flow-from><h3>选择示例</h3>${sampleChoices.map(c=>`<button class="source-option" data-case="${c.id}" aria-pressed="${d.id===c.id}">${icon(c.icon)}<span>${c.label}<small>${c.file}</small></span><i></i></button>`).join('')}
    <button id="pick-file" class="upload-zone">${icon('upload')}<span>选择或拖入本地文件</span></button></div>
    <div class="input-preview" data-arrival="1.2"><div class="doc-label"><span>${icon(d.icon)} ${html(d.format)}</span><small>${d.scores?'案例回放':d.sample?'内置示例':'本地文件'}</small></div>
    <h3 class="filename">${html(d.file)}</h3>${preview(d)}
    <div class="launch-row"><div><small>目标任务</small>${d.sample?`<b>${html(d.task)}</b>`:`<select id="task" aria-label="目标任务">${localTasks.map(t=>`<option ${d.task===t?'selected':''}>${t}</option>`).join('')}</select>`}</div>
    <button class="primary" id="submit">开始评价</button></div></div></div><p role="alert" id="input-error"></p>`;
}
function profile(d){
  return head('DATA PROFILE','数据画像')+`<div class="split profile-grid" data-flow-end="15.1"><div class="sheet" data-flow-from><div class="doc-label"><span>${icon(d.icon)} 输入样本</span></div><h3 class="filename">${html(d.file)}</h3>${preview(d,true)}<p class="footnote">${d.scores?'主文件 · GridRoti2024132withgglob.mat':d.sample?'示例文件头与样本预览':html(d.load)}</p></div><div class="field-list" data-flow-stack>${item('格式与模态',d.format,8.8)}${item('变量与属性',d.fields,11.1)}<div class="field" data-arrival="13.4"><small>下游任务</small><strong>${html(d.task)}</strong></div></div></div>`;
}
function metrics(d) {
  return `<div class="dimension-space"><svg id="ring-art" aria-hidden="true"></svg><div class="ring-center upright">Sci-TQA²<small>指标配置</small></div>${dimensions.map((dim,i)=>`<button class="ring-node upright" data-metric="${i}" style="--tint:${dim.color}" aria-label="聚焦${dim.name}"><strong>${dim.key}</strong><span>${dim.name}</span></button>${(d.checks?.[i]??dim.checks).map((check,j)=>`<div class="satellite upright" data-satellite="${i}" data-side="${j}" style="--tint:${dim.color}"><b>${check}</b><small>${metricStatus(d,i,j)}</small></div>`).join('')}`).join('')}</div>`;
}
function planning(d){
  const recorded=d.id==='ionosphere';
  const references=recorded?['元素评审手册','L2 · geoscience']:[d.knowledge,d.task];
  const steps=[
    ['测评定义',d.rule],
    ['数据准备',d.load],
    ['执行方案',d.evaluate],
  ];
  return head('ASSESSMENT PLAN','知识规划')+`<div class="plan-brief" data-flow-end="39.1">
    <aside class="plan-reference" data-flow-from><small>${recorded?'知识检索命中':'规划依据'}</small><h3>${html(d.metric)}</h3>
    <p class="code-id">${html(d.variable)}</p><ul>${references.map(v=>`<li>${html(v)}</li>`).join('')}</ul>
    ${recorded?'<p class="ref-note">21 项适用指标中，追踪 Q6 的执行方案。</p>':''}</aside>
    <ol class="plan-records" data-flow-stack>${steps.map(([title,body],i)=>`<li data-arrival="${[31.05,33.6,36.35][i]}"><div class="plan-row-head"><h3>${title}</h3><small class="step-state"><span>待处理</span><span>进行中</span><span>已确认</span></small></div><p>${html(body)}</p></li>`).join('')}</ol></div>`;
}
function execution(d,events){
  const labels=d.sample?['工具检索','执行计算','异常复核','结果校验']:['读取方式','样本检查','结果核对'];
  const cues=executionCues.filter(cue=>d.sample||!['error','correct'].includes(cue.phase));
  const stepFor=phase=>Math.min(events[phase].step,labels.length-1);
  const starts=labels.map((_,i)=>cues.find(cue=>stepFor(cue.phase)===i).at-.6);
  return head('EXECUTION RECORD','执行与校验')+`<div class="exec-context"><strong>${html(d.metric)}</strong><code>${html(d.variable)}</code></div>
    <div class="exec-flow" data-flow-end="56.8"><ol class="exec-rail">${labels.map((label,i)=>`<li data-arrival="${starts[i]}">${label}</li>`).join('')}</ol>
    <div class="run-record" id="event-panel">${cues.map(({at,phase})=>{
      const event=events[phase];
      return `<article class="event-page" data-event-at="${at}" data-step-index="${stepFor(phase)}" data-phase="${phase}" aria-hidden="true"><span class="run-meta">${html(event.meta)}</span><h3>${html(event.title)}</h3><p>${html(event.detail)}</p><div class="run-output"><span>本步输出</span><b>${html(event.output)}</b></div></article>`;
    }).join('')}</div></div>`;
}
function reportSource(d){return d.scores?'登记案例回放':d.sample?'预设示例':'浏览器本地检查';}
function summary(d){
  if(d.scores)return '21 项适用指标已完成。AI 兼容性表现较好，数据质量的主要改进项是去重检测。';
  return d.sample?d.issue+'。'+d.advice:d.evidence;
}
function reportTitle(d,full=false){
  return `<header class="paper-head"><div><span class="imprint">SciHorizon <i>/</i> DataEVA</span><h2 ${full?'id="reader-heading"':''}>科学数据 AI 就绪性评估报告</h2><p class="paper-name">${html(d.file)}</p></div><div class="paper-seal">${d.scores?`<small>综合得分</small><strong>${d.overall}</strong><span>/ 100</span>`:`<small>报告范围</small><b>${d.sample?'示例评价':'本地检查'}</b>`}</div></header>`;
}
function report(d){
  const details=reportEntries(d);
  return `<article class="paper">${reportTitle(d)}<p class="paper-abstract">${html(summary(d))}</p>
    <div class="score-strip" aria-label="选择评价维度">${dimensions.map((dim,i)=>`<button data-dimension="${i}" aria-pressed="false"><small>${dim.key} · ${dim.name}</small><b>${html(d.statuses[i])}</b></button>`).join('')}</div>
    <div class="paper-excerpt">${details.map(([title,evidence],i)=>`<div data-detail="${i}" aria-hidden="true"><h3>${html(title)}</h3><p>${html(evidence)}</p></div>`).join('')}</div>
    <div class="paper-bottom"><span>${reportSource(d)}</span><button id="read-report">阅读全文 ${icon('arrow')}</button></div></article>`;
}
export function reportDocument(d){
  const details=reportEntries(d), recorded=!!d.scores;
  const scope=recorded?'覆盖 21 个适用测评元素，全部完成。以下数量按本次运行实际纳入的元素统计。':
    d.sample?'本报告展示预设案例的四维诊断。例中未提供完整元素评分及覆盖率。':
    d.metric==='样本列数一致性'?'检查范围为前 64 KiB 内的完整表格记录。文件全量质量、许可及科学工况仍需独立验证。':'检查范围为文件名、扩展名和字节数。文件内容与科学属性待核验。';
  return `<article class="full-paper">${reportTitle(d,true)}<dl class="paper-meta">
    <div><dt>报告来源</dt><dd>${reportSource(d)}</dd></div><div><dt>数据形态</dt><dd>${html(d.format)}</dd></div>
    <div><dt>评价任务</dt><dd>${html(d.task)}</dd></div>${d.doi?`<div><dt>DOI</dt><dd>${html(d.doi)}</dd></div>`:''}</dl>
    <section><h3>AI 就绪性评估</h3><p>${html(summary(d))}</p></section>
    <section><h3>四维结果与评估范围</h3><p>${scope}</p><table class="paper-table"><thead><tr><th>评价维度</th><th>${recorded?'得分 / 100':'检查状态'}</th><th>${recorded?'适用元素':'证据主题'}</th></tr></thead>
    <tbody>${dimensions.map((dim,i)=>`<tr><th>${dim.name}</th><td>${html(d.statuses[i])}</td><td>${recorded?d.counts[i]+' 项':html(details[i][0])}</td></tr>`).join('')}</tbody></table></section>
    <section><h3>维度分析与改进建议</h3>${details.map(([title,evidence,advice],i)=>`<div class="analysis-note"><h4><i>${dimensions[i].key}</i> ${html(title)}</h4><p>${html(evidence)}</p><p class="advice"><b>建议</b> ${html(advice)}</p></div>`).join('')}</section>
    <section><h3>科学任务与使用条件</h3><p>${recorded?'如用于电离层时空分析，建议先核对 MAT 变量、观测时空索引、采样间隔与重复记录，再按独立时间段验证模型。':d.sample?'面向「'+html(d.task)+'」，应先完成以下准备，再评估模型适配。':'目标任务为「'+html(d.task)+'」。应补充字段含义、任务标签和独立验证数据后再选择模型。'}</p>
    ${d.sample?`<p class="advice"><b>优先处理</b> ${html(d.advice)}</p>`:''}</section>
    ${recorded?'<p class="paper-citation">依据 Ionospheric_Observations 登记案例的执行、验证与聚合记录。</p>':''}</article>`;
}
export function stations(d,events){
  return [input,profile,metrics,planning,execution,report].map((view,i)=>`<section class="station station-${i}" id="scene-${i}" aria-label="${chapters[i].short}"><div class="station-body">${view(d,events)}</div><span class="map-label">${chapters[i].short}</span></section>`).join('');
}
