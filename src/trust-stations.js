import { publicReport as report } from './trust-data.js';

export const chapters=[
  {start:0,end:8,name:'主体与收录',en:'DATABASE INTAKE',title:'从一座科学数据库开始'},
  {start:8,end:22,name:'六项服务能力',en:'TRUSTED SERVICE',title:'六项能力，共同支撑可信服务'},
  {start:22,end:32,name:'申请与材料',en:'APPLICATION & EVIDENCE',title:'让每一项能力都有证据'},
  {start:32,end:44,name:'FAIR 技术证据',en:'TECHNICAL EVIDENCE',title:'从公开报告追溯技术证据'},
  {start:44,end:54,name:'审核与决定',en:'REVIEW & DECISION',title:'把材料、评估与验证汇集起来'},
  {start:54,end:65,name:'认证结果',en:'CERTIFICATION RECORD',title:'形成有范围、有依据的认证记录'},
];
export const capabilities=[
  ['F','可发现','标识与检索','通过持久标识、元数据与检索服务，帮助用户定位科学数据。','持久标识 · 元数据目录','#e4ba7d'],
  ['A','可访问','访问与获取','提供清晰的获取路径和访问条件，支持持续访问数据与元数据。','访问协议 · 获取说明','#9ebdb3'],
  ['I','可互操作','标准与接口','采用可交换的描述方式、通用标准和接口连接科学数据服务。','元数据规范 · 服务接口','#91b4ca'],
  ['R','可重用','许可与溯源','明确使用许可、引用方式与来源信息，支持有依据的数据复用。','使用许可 · 引用与来源','#c6b0cd'],
  ['S','安全','安全管理','以制度、权限管理和运维材料说明数据库的安全保障能力。','管理制度 · 权限与备份','#c4c48d'],
  ['P','可持续','治理与维护','通过责任主体、维护团队与长期运行安排，支撑服务持续提供。','组织职责 · 长期维护','#d4a895'],
];
const safe=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const card=(title,body,at)=>`<article class="trust-card" data-arrival="${at}"><h3>${title}</h3><p>${body}</p><small class="step-state"><span>待处理</span><span>进行中</span><span>已归集</span></small></article>`;
function intake(){return `<div class="trust-split" data-flow-end="5.5"><div class="database-object" data-flow-from><div class="database-mark" aria-hidden="true">▤</div><span class="doc-label">SCIENTIFIC DATABASE</span><h3>材料科学示例库</h3><p>材料表征、实验数据与研究记录</p><dl><div><dt>对象</dt><dd>科学数据库</dd></div><div><dt>范围</dt><dd>数据管理与共享服务</dd></div></dl></div><div class="trust-stack" data-flow-stack>${card('登记主体','归集服务地址、责任主体与资源范围。',1.1)}${card('完成收录','收录信息作为本次示例申请的起点。',3.3)}<button class="primary" id="start-job">开始认证演示</button></div></div>`;}
// Subdimensions F/A/I/R follow the public report. S/P describe service evidence.
const orbitLabels={
  'F1.1':'全球唯一标识符','F1.2':'标识符解析与资源定位',
  'F2':'创建者、标题与核心元数据','F3':'实体数据地址、名称、数据量与格式',
  'F4':'机器可读元数据与检索',
  'A1':'元数据在线访问','A2':'开放共享方式','A3':'实体数据访问',
  'I1':'通用互操作协议',
  'R1':'数据使用许可','R2':'数据权属与引用',
  'R3.1':'通用元数据标准','R3.2':'通用数据格式',
};
export const capabilityDetails=capabilities.map((cap,i)=>{
  if(i<4)return report.groups[i].items.flatMap(item=>item.children.map(child=>({
    code:child.code,title:child.title,score:child.score,max:child.max,
  })));
  return (i===4?[
    ['S1','安全与伦理审查'],['S2','权限与访问管理'],['S3','备份与运行保障'],
  ]:[
    ['P1','组织责任与服务范围'],['P2','长期维护安排'],['P3','来源与溯源记录'],
  ]).map(([code,title])=>({code,title}));
});
function orbit(){
  return `<div class="trust-orbit"><svg id="cap-lines" aria-hidden="true"></svg>
    <div class="orbit-core trust-upright"><strong>6</strong><span>可信服务能力</span><small>FAIR · 安全 · 可持续</small></div>
    ${capabilities.map(([code,name,,,,color],i)=>`<button class="cap-node trust-upright" data-cap="${i}" style="--tint:${color}" aria-label="聚焦${name}"><strong>${code}</strong><span>${name}</span></button>
      ${capabilityDetails[i].map((item,j)=>`<div class="cap-satellite trust-upright" data-cap-owner="${i}" data-sub-index="${j}" style="--tint:${color}"><small>${safe(item.code)} · ${i<4?'报告子项':'服务能力材料'}</small><b title="${safe(item.title)}">${safe(orbitLabels[item.code]??item.title)}</b>${i<4?`<span>${item.score} / ${item.max}</span>`:''}</div>`).join('')}`).join('')}
    </div>`;
}
function application(){return `<div class="trust-split" data-flow-end="29.7"><aside class="trust-reference" data-flow-from><span class="doc-label">申请档案 · 流程示意</span><h3>材料科学示例库</h3><p>认证对象与收录主体对应，材料覆盖本次申请的服务范围。</p><div class="evidence-file">主体与服务说明</div><div class="evidence-file">FAIR 管理与共享</div><div class="evidence-file">安全与运行保障</div></aside><div class="trust-stack" data-flow-stack>${card('申请信息','说明数据库服务内容、责任主体与申请范围。',23)}${card('能力材料','关联元数据、接口、许可、安全制度与维护安排。',25.7)}${card('技术证据','引入数据集 FAIR 报告，追溯具体指标和诊断。',28.3)}</div></div>`;}
function fair(){return `<div class="fair-source"><span class="doc-label">公开历史报告 · v2 · 读取于 2026-12-09</span><h3>${safe(report.title)}</h3><p>${safe(report.repo)} · DOI:10.12282/plantdata.0368</p></div><div class="fair-layout"><div class="fair-bars" role="group" aria-label="选择 FAIR 报告分组">${report.total_score.map((s,i)=>`<button data-fair="${i}" aria-pressed="false"><span><b>${s.category}</b> ${report.groups[i].name}</span><span class="fair-bar"><i style="--value:${s.norm_score*100}%"></i></span><strong>${(s.norm_score*100).toFixed(2)}<small>%</small></strong></button>`).join('')}</div><div class="fair-diagnosis" id="fair-diagnosis"></div></div><div class="trust-source-note">G 为平台扩展的可管理分组。此报告作为数据集层面的技术证据。<a href="${report.url}" target="_blank" rel="noopener">原始报告 ↗</a></div>`;}
function review(){return `<div class="trust-split" data-flow-end="52.5"><aside class="trust-reference" data-flow-from><span class="doc-label">证据汇集</span><h3>从材料到认证决定</h3><p>核对服务范围，将申请材料与技术发现逐项关联。</p><div class="review-finding"><small>示例材料缺口</small><b>长期维护职责说明</b><span id="gap-state">待补充</span></div><p class="ref-note">FAIR 案例的缺项保留在技术报告中。</p></aside><div class="trust-stack" data-flow-stack>${card('审核与评估','核对材料完整性、主体信息和六项服务能力的对应关系。',44.8)}${card('补充并复核','示例申请补充维护责任与运行安排，记录复核依据。',47.5)}${card('形成认证决定','汇集审核意见和技术证据，由认证主体按适用规则作出决定。',50.4)}</div></div>`;}
function result(){return `<article class="trust-certificate"><header><div><span class="imprint">SciHorizon / TRUSTED DATA SERVICE</span><h3>科学数据库可信服务认证</h3><p>材料科学示例库</p></div><div class="cert-seal">流程<br>示意</div></header><div class="cert-decision"><span>示例认证决定</span><strong id="cert-decision">待形成</strong></div><dl class="cert-details"><div><dt>认证对象</dt><dd>科学数据库服务能力</dd></div><div><dt>服务范围</dt><dd>数据管理、共享与运行保障</dd></div><div><dt>依据材料</dt><dd>申请档案、能力材料、技术验证记录</dd></div><div><dt>技术证据</dt><dd>公开 FAIR 历史报告 · 逐项诊断</dd></div></dl><div class="cert-dimensions">${capabilities.map(c=>`<span>${c[1]}</span>`).join('')}</div><div class="cert-bottom"><span>示例主体与认证决定用于流程展示</span><a href="https://datatrusted.cn/certification" target="_blank" rel="noopener">官方认证服务 ↗</a></div></article>`;}
export function stations(){return [intake,orbit,application,fair,review,result].map((view,i)=>`<section class="station trust-scene trust-scene-${i}" aria-label="${chapters[i].name}"><div class="station-body">${i===5||i===1?'':`<header class="scene-head"><span>${chapters[i].en}</span><h2>${chapters[i].title}</h2></header>`}${view()}</div><span class="trust-map-label">${chapters[i].name}</span></section>`).join('');}
export function diagnosis(index){
  const group=report.groups[index],score=report.total_score[index];
  const childRow=child=>`<div class="diagnosis-child"><div><code>${safe(child.code)}</code><b>${safe(child.title)}</b><small>${child.score}/${child.max}</small></div>
    <p>${safe(child.comment||(child.score===child.max?'历史任务检查通过。':'参照检查要求补充证据。'))}</p>
    ${child.requirement?`<details><summary>检查要求与建议</summary><p>${safe(child.requirement)}</p><p>${safe(child.recommendation)}</p></details>`:''}</div>`;
  return `<div class="diagnosis-head"><span>${group.code} / ${group.name}</span><b>${score.score} <small>/ ${score.max_score}</small></b></div>
    <div class="diagnosis-items">${group.items.map(item=>`<section class="diagnosis-item"><div><code>${safe(item.code)}</code><b>${safe(item.title)}</b><small>${item.score}/${item.max}</small></div>${item.children.map(childRow).join('')}</section>`).join('')}</div>
    <p class="diagnosis-advice">展开子项可查看原报告的检查要求与改进建议。</p>`;
}
