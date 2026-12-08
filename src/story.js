export const DURATION = 70;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = v => { const x = clamp(v); return x * x * (3 - 2 * x); };
export const progress = (time, start, end) => clamp((time - start) / (end - start));
export const chapters = [
  { start: 0, end: 8, short: '异构数据', en: 'HETEROGENEOUS DATA', title: '每一份数据，\n都有不同的起点。', description: '从表格、影像到分子结构，科学数据的形态不同，面向 AI 的评价也需要因数据而异。', takeaway: '让评价适配数据，而非让数据适配同一张清单。' },
  { start: 8, end: 18, short: '数据画像', en: 'DATASET PROFILING', title: '先理解数据，\n再开始评价。', description: '轻量探查文件结构、模态与变量线索，构建数据画像，为指标选择提供依据。', takeaway: '从结构与元数据入手，无需预先全量加载。' },
  { start: 18, end: 30, short: '指标适配', en: 'APPLICABILITY-AWARE METRICS', title: '选择有意义的\n每一项指标。', description: '以 Sci-TQA² 四维原则为基础，根据数据模态与任务特征，激活适用的原子评价指标。', takeaway: '不适用不等于零分，证据不足也不等于低质量。' },
  { start: 30, end: 42, short: '知识规划', en: 'KNOWLEDGE-GROUNDED PLANNING', title: '让领域知识，\n成为执行依据。', description: '检索领域约束与数据集—论文关系，将评价目标转化为证据加载策略和确定性计算策略。', takeaway: '明确检查什么、加载什么，以及如何计算。' },
  { start: 42, end: 58, short: '执行与校验', en: 'EXECUTION & VERIFICATION', title: '每一次执行，\n都经过验证。', description: '复用工具与执行记忆，通过运行时、语义两层校验识别异常，并反馈修正调用或评价策略。', takeaway: '执行成功只是起点，满足评价策略才形成有效结果。' },
  { start: 58, end: 70, short: '评价报告', en: 'EVIDENCE-BACKED REPORT', title: '从评价结果，\n走向科学使用。', description: '汇聚四维评价状态，保留证据、问题与改进建议，为数据选择和 AI 任务适配提供依据。', takeaway: '结果可解释，证据可追溯，改进有方向。' },
];
export const cases = {
  table: { label: '表格数据', file: 'observations.csv', format: 'CSV · 表格', task: '连续变量回归', fields: '时间 / 温度 / 目标值', load: '按时间分层抽样，读取变量与单位', rule: '核对温度单位与时间连续性', evaluate: '检查缺失率、单位一致性与工况覆盖', metric: '单位一致性', evidence: '温度列混用 K 与 °C；需结合字段说明归一', advice: '统一温度单位，保留原始值与转换记录', statuses: ['有据可查', '待改进', '需适配', '证据不足'], metrics: [true, true, false, false], variable: 'temperature', issue: '温度单位尚未统一', knowledge: '领域单位约定与变量定义' },
  image: { label: '图像数据', file: 'microscopy/', format: 'TIFF + CSV · 图像', task: '有监督图像分类', fields: '影像 / 类别 / 采集条件', load: '按类别分层抽样，读取影像与标签', rule: '核对类别分布与影像—标签对应', evaluate: '检查完整性、类别平衡与工况覆盖', metric: '类别平衡', evidence: '示意样本类别分布偏斜；少数类代表性不足', advice: '补充少数类样本，并记录采集条件', statuses: ['有据可查', '待核查', '待改进', '证据不足'], metrics: [true, true, true, false], variable: 'class_label', issue: '少数类别代表性不足', knowledge: '成像元数据与标注约定' },
  molecule: { label: '分子结构', file: 'structures.sdf', format: 'SDF · 分子图', task: '三维分子性质预测', fields: '原子 / 键 / 构象 / 性质', load: '抽取分子结构，读取坐标与目标性质', rule: '核对三维构象与模型输入需求', evaluate: '检查结构完整性、构象与任务适配', metric: '模型表征适配', evidence: '示意结构仅包含二维连接，缺少三维构象', advice: '补充并验证三维构象，再用于目标模型', statuses: ['有据可查', '待核查', '需适配', '待核查'], metrics: [true, true, false, true], variable: 'conformer_3d', issue: '目标模型所需三维构象缺失', knowledge: '分子表征与三维模型要求' },
};
export function stateAt(value, caseId = 'table') {
  const time = clamp(Number.isFinite(value) ? value : 0, 0, DURATION);
  const chapter = chapters.findLastIndex(c => time >= c.start);
  let execution = 'ready';
  if (time >= 44) execution = 'retrieve';
  if (time >= 46) execution = 'invoke';
  if (time >= 48) execution = 'error';
  if (time >= 51) execution = 'correct';
  if (time >= 54) execution = 'verify';
  if (time >= 56) execution = 'complete';
  return { time, chapter, execution, data: cases[caseId] || cases.table, overview: smooth(progress(time, 65, 68)), finished: time === DURATION };
}
export function cameraAt(time) {
  let position = 0;
  for (let i = 1; i < chapters.length; i++) {
    const at = chapters[i].start;
    position += smooth(progress(time, at - 2.2, at));
  }
  return position;
}
export function chapterStep(time, direction) {
  if (direction > 0) return chapters.find(c => c.start > time + 0.1)?.start ?? DURATION;
  return [...chapters].reverse().find(c => c.start < time - 0.5)?.start ?? 0;
}
export const formatTime = value => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(Math.floor(value % 60)).padStart(2, '0')}`;
