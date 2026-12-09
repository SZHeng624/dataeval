import { cases } from './story.js';

export const dimensions = [
  { key:'T', name:'治理可信性', color:'#8bd39d', checks:['来源、许可与 FAIR 线索','伦理与使用边界'] },
  { key:'Q', name:'数据质量', color:'#80b3fa', checks:['完整性与一致性','重复与异常线索'] },
  { key:'Aᶜ', name:'AI 兼容性', color:'#b5a0ee', checks:['类别平衡','三维模型表征'] },
  { key:'Aˢ', name:'科学适应性', color:'#f0a16e', checks:['关键变量覆盖','工况与任务泛化'] },
];
const previews = {
  table: { icon:'table', columns:['time','temperature','target'], rows:[['08:00','293.15 K','0.84'],['09:00','21.4 °C','0.86'],['10:00','295.52 K','0.89']], focus:1, mark:'K / °C' },
  image: { icon:'image', columns:['image','class_label','acquisition'], rows:[['img_001.tif','A','batch_01'],['img_002.tif','A','batch_01'],['img_003.tif','B','batch_02']], focus:2, mark:'class_label' },
  molecule: { icon:'molecule', columns:['molecule','structure','property'], rows:[['mol_001','2D bonds','0.73'],['mol_002','2D bonds','0.58'],['mol_003','2D bonds','0.91']], focus:2, mark:'2D → 3D' },
};
// Recorded measurements come from the Ionospheric_Observations run in docs/dataeval_case.html.
const ionosphere = {
  id:'ionosphere', sample:true, icon:'grid', label:'电离层观测', file:'Ionospheric_Observations',
  format:'MAT · 地球科学', task:'电离层观测数据评价', fields:'变量与样本数量待确认',
  columns:['登记项','勘察记录'], rows:[['文件数','12'],['总规模','103.47 MB'],['主数据文件','GridRoti2024132withgglob.mat']],
  doi:'10.57760/sciencedb.space.02830', focus:1, variable:'Q6_Deduplication', metric:'去重检测',
  knowledge:'评审手册、L2 地球科学领域知识', rule:'按去重检测的测评定义核对重复记录。',
  load:'从 MAT 文件中定位去重检测所需的记录，准备可比较的数组输入。',
  evaluate:'执行去重工具，复核计算异常，并将已验证的元素得分送入维度聚合。',
  scores:[93.3,66.7,96.4,84.8], overall:85.3, counts:[3,5,4,9],
  statuses:['93.3','66.7','96.4','84.8'],
  checks:[['FAIR 原则符合度','溯源与许可'],['去重检测','测量合理性'],['几何架构适配性','任务策略适配性'],['过程与时序解析度','参数空间跨度']],
  issue:'去重检测得分偏低', evidence:'Q6 去重检测首轮出现数组比较异常，第二轮通过校验，元素得分为 16.7/100。',
  advice:'抽查疑似重复记录，结合观测时间、位置与采集条件确认重复判据，再运行去重检查。',
};
export const sampleChoices = [ionosphere, ...Object.keys(previews).map(sampleDataset)];
export function sampleDataset(id) {
  if(id==='ionosphere')return {...ionosphere};
  return { ...cases[id], ...previews[id], id, sample:true };
}
export const localTasks = ['未指定目标任务','连续变量回归','有监督分类','三维分子性质预测'];
const extensions = { csv:'表格',tsv:'表格',png:'图像',jpg:'图像',jpeg:'图像',tif:'图像',tiff:'图像',sdf:'分子结构',mol:'分子结构' };
const limit = 65536;

// Keep complete records only when the byte window cuts a large file.
function readRecords(text, separator, truncated) {
  const records=[];
  let row=[], field='', quoted=false;
  function finish(){
    row.push(field);
    if(row.length>1 || row[0].trim()) records.push(row);
    row=[]; field='';
  }
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"' && (quoted || field==='')){
      if(quoted && text[i+1]==='"'){field+='"';i++;}
      else quoted=!quoted;
    }else if(!quoted && c===separator){row.push(field);field='';}
    else if(!quoted && (c==='\n'||c==='\r')){
      if(c==='\r'&&text[i+1]==='\n')i++;
      finish();
    }else field+=c;
  }
  if(!truncated){
    if(quoted)throw new Error('引号未闭合，请检查表格格式。');
    finish();
  }
  return records;
}
export async function localDataset(file) {
  const ext=file.name.split('.').pop().toLowerCase(), kind=extensions[ext];
  if(!kind)throw new Error('请选择 CSV、TSV、PNG、JPEG、TIFF、SDF 或 MOL 文件。');
  if(!file.size)throw new Error('文件为空，请选择包含数据的文件。');
  const format=ext.toUpperCase()+' · '+kind, size=file.size.toLocaleString('zh-CN')+' 字节';
  let data={
    id:'local', sample:false, file:file.name, format, label:kind, size, task:localTasks[0],
    icon:kind==='表格'?'table':kind==='图像'?'image':'molecule', fields:'文件名 / 格式 / 大小', focus:1,
    columns:['属性','读取值'], rows:[['文件名',file.name],['扩展名',ext],['文件大小',size]],
    metric:'文件元信息', mark:size, variable:'file.size', issue:'已读取文件元信息',
    knowledge:'文件格式与元信息约定', rule:'核对文件名、扩展名与大小', load:'读取浏览器提供的文件元信息',
    evaluate:'记录格式线索、文件大小与检查范围', evidence:'浏览器报告的文件大小为 '+size+'。格式依据文件扩展名，内容完整性待核查。',
    advice:'补充内容样本、任务说明与验证材料。', statuses:['待补材料','已记录元信息','待核查','证据不足'],
  };
  if(kind==='表格'){
    const records=readRecords((await file.slice(0,limit).text()).replace(/^\uFEFF/,''),ext==='csv'?',':'\t',file.size>limit);
    const [header,...rows]=records;
    if(!header || !header.some(name=>name.trim()))throw new Error('未读到完整表头，请检查文件编码和分隔符。');
    const inconsistent=rows.filter(r=>r.length!==header.length).length;
    data={...data, columns:header,rows:rows.slice(0,3),fields:header.slice(0,5).join(' / '),variable:header[0]||'第 1 列',
      metric:'样本列数一致性',mark:header.length+' 列',knowledge:'分隔表结构与字段定义',rule:'核对样本记录与表头的列数',
      load:'读取前 64 KiB 内的完整记录',evaluate:'逐行比较样本列数与表头列数',
      evidence:`表头有 ${header.length} 列。读取范围内有 ${rows.length} 条完整数据记录，其中 ${inconsistent} 条列数与表头不一致。`,
      issue:inconsistent?'样本列数存在差异':rows.length?'样本列数一致':'仅识别到表头',
      advice:inconsistent?'核对分隔符、缺失字段和引号，再检查完整文件。':'补充全量检查与字段单位说明。',
      statuses:['待补材料',inconsistent?'待改进':rows.length?'样本已核对':'证据不足','待核查','证据不足']};
  }
  return data;
}
export function metricStatus(data,dimension,check) {
  if(data.scores)return '已纳入评价';
  if(!data.sample && dimension!==2) return '待核查';
  if(dimension!==2)return '适用';
  if(!data.sample && data.task===localTasks[0])return '待定';
  const active=data.sample ? data.metrics[check+2] : data.task===localTasks[check+2];
  return active?'适用':'不适用';
}
export function reportEntries(d) {
  if(d.id==='ionosphere')return [
    ['许可与溯源','溯源与许可、科学伦理指标均为 100.0，FAIR 原则符合度为 80.0。','复核 FAIR 条目中仍可改进的元数据。'],
    [d.metric,d.evidence,d.advice],
    ['输入结构与任务适配','任务策略适配性为 100.0，几何架构适配性为 85.5。','建模前明确网格轴、维度顺序与模型输入约定。'],
    ['时序能力与参数覆盖','过程与时序解析度第二轮验证为 100.0，参数空间跨度为 41.7。','按时间段与空间范围核查训练样本的工况覆盖。'],
  ];
  return [
    d.sample ? ['治理信息与使用条件','示例提供来源与许可线索，使用前仍需核对授权范围。','完善标识、许可与来源说明。'] : ['治理信息与使用条件','本次文件输入未核验许可及溯源材料。','补充许可、来源与使用条件。'],
    d.focus===1 ? [d.metric,d.evidence,d.advice] : ['完整性与一致性','示例已完成结构探查，数据内容仍需验证。','补充内容抽检与质量检查记录。'],
    d.focus===2 ? [d.metric,d.evidence,d.advice] : ['任务与输入适配',d.sample?'模型输入仍需核对特征定义、单位与训练约定。':'本次本地检查未执行模型适配验证。','对照目标模型补充输入规范。'],
    ['科学变量与工况覆盖','已有材料不足以确认关键变量与工况的覆盖程度。','补充实验条件、变量定义与覆盖范围。'],
  ];
}
