import { dimensions } from './datasets.js';
import { capabilities } from './trust-stations.js';
import { publicReport } from './trust-data.js';

export const stages=[
  {at:0,end:10,title:'对象与输入',description:'登记数据集及其任务画像，同时确认数据库主体、服务范围与收录信息。',box:{x:20,y:10,w:1440,h:420}},
  {at:10,end:27,title:'评价与认证维度',description:'数据集按 Sci-TQA² 配置四维指标，数据库按 FAIR、安全与可持续核对六项服务能力。',box:{x:20,y:440,w:1440,h:630}},
  {at:27,end:39,title:'规划与材料',description:'左侧将领域知识转化为指标、加载和计算策略；右侧将申请材料对应到认证要求。',box:{x:20,y:1090,w:1440,h:230}},
  {at:39,end:55,title:'执行与核验',description:'工具执行经过异常修正与结果校验，认证审核通过技术证据与专家复核形成意见。',box:{x:20,y:1350,w:1440,h:310}},
  {at:55,end:65,title:'独立成果',description:'数据评价报告记录任务适配、问题和建议，服务认证档案记录范围、依据与复核状态。',box:{x:20,y:1660,w:1440,h:260}},
  {at:65,end:75,title:'协同与反馈',description:'两侧完成评价与认证流程后，同步汇集评价报告和认证档案，共同支撑科学数据建设。',box:{x:20,y:1660,w:1440,h:470}},
];
export const worldSize={width:1480,height:2140};
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=entries=>'<dl class="fact-list">'+entries.map(([name,value])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')+'</dl>';
function block({id,stage,side,top,height,title,en,body,kind=''}){
  return `<section id="${id}" class="process-block ${side} ${kind}" data-stage="${stage}" style="--top:${top}px;--height:${height}px" aria-labelledby="${id}-title">
    <header><span>${en}</span><h3 id="${id}-title">${title}</h3><button data-focus="${id}" class="focus-block" aria-label="聚焦${title}" title="聚焦此环节">＋</button></header>${body}</section>`;
}
function orbit(side){
  const isData=side==='data',items=isData?dimensions.map(d=>[d.key,d.name,(d.key==='Aᶜ'?['类别平衡','模型输入适配']:d.checks).join(' · '),d.color]):
    capabilities.map(c=>[c[0],c[1],c[4],c[5]]);
  const center=isData?365:1115,cy=760,r=isData?100:108;
  const nodes=items.map(([code,name,detail,color],i)=>{
    const a=-Math.PI/2+i*2*Math.PI/items.length;
    const x=center+r*Math.cos(a),y=cy+r*Math.sin(a);
    const distance=232;
    const lx=center+distance*Math.cos(a),ly=cy+distance*Math.sin(a);
    return `<div class="dimension-node" data-dimension="${side}" data-order="${i}" style="left:${x}px;top:${y}px;--tint:${color}"><strong>${code}</strong><span>${name}</span></div>
      <div class="dimension-detail" style="left:${lx}px;top:${ly}px;--tint:${color}"><b>${name}</b><p>${detail}</p></div>`;
  }).join('');
  const graphics=items.map((item,i)=>{
    const a=-Math.PI/2+i*2*Math.PI/items.length,b=a+2*Math.PI/items.length;
    return `<path class="dimension-spoke" d="M${center} ${cy}L${center+r*Math.cos(a)} ${cy+r*Math.sin(a)}"/>
      <path class="dimension-arc" data-orbit="${side}" data-order="${i}" stroke="${item[3]}" pathLength="1" d="M${center+r*Math.cos(a+.24)} ${cy+r*Math.sin(a+.24)}A${r} ${r} 0 0 1 ${center+r*Math.cos(b-.24)} ${cy+r*Math.sin(b-.24)}"/>`;
  }).join('');
  return `<section class="orbit-area ${side}" data-stage="1" id="${side}-dimensions" aria-label="${isData?'数据评价四维指标':'可信认证六项能力'}"><h3>${isData?'四维评价指标':'六项服务能力'}</h3><span class="orbit-label">${isData?'DATASET METRICS':'SERVICE CAPABILITIES'}</span>
    <svg viewBox="0 0 1480 2140" aria-hidden="true"><circle class="dimension-rim" cx="${center}" cy="${cy}" r="${r}"/>${graphics}</svg>
    <div class="dimension-center" style="left:${center}px;top:${cy}px"><strong>${isData?'Sci-TQA²':'可信服务'}</strong><span>${isData?'适用性配置':'能力核验'}</span></div>${nodes}
    <button class="focus-orbit" data-focus="${side}-dimensions" aria-label="聚焦${isData?'四维评价指标':'六项服务能力'}">聚焦维度 ＋</button></section>`;
}
const progressItem=(heading,text)=>`<div class="progress-item"><b>${heading}</b><p>${text}</p></div>`;
export function diagram(){
  const source=`<section class="resource-origin" id="resource-origin"><span>SCIENTIFIC DATA RESOURCES</span><h2>科学数据库与数据集</h2><p>数据集内容与任务上下文 · 数据库主体与服务范围</p></section>
    <header class="lane-title data"><span>DATA EVALUATION</span><h2>数据集 AI 就绪评价</h2></header>
    <header class="lane-title trust"><span>TRUSTED SERVICE CERTIFICATION</span><h2>科学数据库可信认证</h2></header>`;
  const dataInput=block({id:'data-input',stage:0,side:'data',top:225,height:190,en:'INPUT & PROFILE',title:'异构数据与任务画像',body:`<div class="intake-shapes"><span>表格</span><span class="selected">图像</span><span>分子结构</span><span>多模态</span></div>${list([['输入','影像文件 · 类别标签 · 采集条件'],['任务','有监督图像分类'],['画像','模态、文件结构、变量与标注关系']])}`});
  const trustInput=block({id:'trust-input',stage:0,side:'trust',top:225,height:190,en:'DATABASE REGISTRATION',title:'主体登记与收录',body:`<div class="intake-shapes"><span>科学数据中心</span><span>存储库</span><span>知识库</span></div>${list([['对象','科学数据库及其数据服务'],['登记','机构、服务地址、资源范围与责任主体'],['起点','收录信息核对与主体档案归集']])}`});
  const plan=block({id:'data-plan',stage:2,side:'data',top:1110,height:190,en:'KNOWLEDGE-GROUNDED PLAN',title:'知识规划与指标配置',body:`<div class="progress-stack">
    ${progressItem('测评定义','以类别平衡为示例指标，结合分类任务明确检查范围。')}
    ${progressItem('数据准备','按类别抽样，读取影像—标签关系与采集元信息。')}
    ${progressItem('执行策略','统计类别分布，复核少数类代表性与检查结果。')}</div>`});
  const materials=block({id:'trust-materials',stage:2,side:'trust',top:1110,height:190,en:'APPLICATION & EVIDENCE',title:'申请材料与认证要求',body:`<div class="progress-stack">
    ${progressItem('申请档案','确认认证主体、服务内容与本次申请范围。')}
    ${progressItem('能力材料','关联元数据、访问接口、许可、安全与运维文件。')}
    ${progressItem('审核依据','逐项对应能力要求，标注证据来源与适用范围。')}</div>`});
  const run=block({id:'data-execution',stage:3,side:'data',top:1370,height:270,en:'EXECUTION & VERIFICATION',title:'受控执行与结果校验',body:`<div class="execution-rail"><span>工具检索</span><span>执行计算</span><span>异常复核</span><span>结果校验</span></div>
    <div class="trace-records"><div><small>首次调用</small><b>输入标签字段未匹配</b><p>保留调用参数与异常记录。</p></div><div><small>修正执行</small><b>重新映射 class_label</b><p>按同一指标重新读取并统计。</p></div><div><small>结果校验</small><b>少数类代表性待改进</b><p>核对样本范围与结论依据。</p></div></div>
    <p class="block-footnote">预设图像分类案例 · 执行记录与诊断为流程示意</p>`});
  const fairRows=publicReport.total_score.map((item,i)=>`<div><span>${item.category} · ${publicReport.groups[i].name}</span><b>${(item.norm_score*100).toFixed(2)}<small>%</small></b></div>`).join('');
  const verify=block({id:'trust-verification',stage:3,side:'trust',top:1370,height:270,en:'REVIEW & TECHNICAL VALIDATION',title:'材料审核与技术验证',body:`<div class="verification-layout"><div class="progress-stack">
    ${progressItem('审核评估','核对材料完整性与能力要求。')}
    ${progressItem('技术验证','保留指标得分、原始诊断与来源。')}
    ${progressItem('专家复核','材料缺失或冲突项进入补证与复核。')}</div>
    <div class="fair-reference"><small>FAIR 公开参考案例 · v2</small><h4 title="${escape(publicReport.title)}">植物图片数据集</h4><div class="fair-results">${fairRows}</div><a href="${publicReport.url}" target="_blank" rel="noopener">原始历史报告 ↗</a></div></div>
    <p class="block-footnote">参考报告针对数据集；服务认证还需主体材料及认证决定。</p>`});
  const dataReport=block({id:'data-report',stage:4,side:'data',top:1680,height:220,en:'EVALUATION REPORT',title:'科学数据 AI 就绪评价报告',kind:'paper',body:`<div class="paper-content">${list([['四维画像','治理可信性 · 数据质量 · AI 兼容性 · 科学适应性'],['关键发现','少数类别的代表性不足'],['改进建议','补充少数类样本，并保留采集条件与版本记录']])}<p>对象范围：示例数据集及其图像分类任务</p></div>`});
  const trustReport=block({id:'trust-report',stage:4,side:'trust',top:1680,height:220,en:'CERTIFICATION DOSSIER',title:'科学数据库服务认证档案',kind:'paper',body:`<div class="paper-content">${list([['能力范围','FAIR 化管理 · 安全管理 · 可持续治理'],['示例状态','补充运维材料后提交复核'],['决定依据','申请材料、评估意见、技术验证与专家复核记录']])}<p>正式决定与认证范围由认证主体依据适用规则确定</p></div>`});
  const joint=`<section class="joint-output" data-stage="5" id="joint-output"><header><span>COORDINATED OUTCOMES</span><h2>数据评价与服务认证协同支撑科学数据建设</h2></header>
    <div class="joint-columns"><div><b>数据修订</b><p>改进样本、标注与任务适配条件。</p></div><div><b>证据关联</b><p>通过标识、版本和来源关联两类档案。</p></div><div><b>服务整改</b><p>完善共享、安全与长期维护材料。</p></div></div></section>`;
  return `<svg id="process-lines" viewBox="0 0 1480 2140" aria-hidden="true"></svg>${source}${dataInput}${trustInput}${orbit('data')}${orbit('trust')}${plan}${materials}${run}${verify}${dataReport}${trustReport}${joint}`;
}
