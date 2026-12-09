function event(step,meta,title,detail,output){
  return {step,meta,title,detail,output};
}

export function executionEvents(d){
  if(d.id==='ionosphere')return {
    ready:event(0,'Q6_Deduplication','接收去重测评方案','读取指标定义、数据准备方案和执行条件。','输入为登记的 MAT 观测文件'),
    retrieve:event(0,'工具选择','检索可复用工具','案例中未命中 Q6 的工具使用记录，转入工具生成。','本轮需要生成去重工具'),
    invoke:event(1,'第 1 轮','运行去重计算','工具读取观测数组，调用 np.unique() 比较记录。','等待计算结果'),
    error:event(2,'第 1 轮 · part1_error','数组比较失败','排序时产生多元素布尔数组，无法判定单一真值。首轮未形成可聚合结果。','保留失败记录，进入复核'),
    correct:event(2,'第 2 轮','复核并重新执行','按修正后的执行方案重新计算 Q6，保留首轮异常供追溯。','新一轮输出进入结果验证'),
    verify:event(3,'第 2 轮 · 结果校验','核对去重得分','校验后的 Q6 得分为 16.7/100。此分数反映去重指标表现。','Q6_Deduplication · 16.7 / 100'),
    complete:event(3,'21 / 21 个元素完成','聚合已验证结果','去重结果纳入数据质量维度。该维度汇总为 66.7，案例综合得分为 85.3。','数据质量 66.7 / 100'),
  };
  const source=d.sample?'示例调用':'本地检查';
  return {
    ready:event(0,source,'接收检查方案',d.rule,d.metric),
    retrieve:event(0,source,d.sample?'匹配检查工具':'选择本地读取方式',d.load,d.format),
    invoke:event(1,source,'按策略读取和计算',d.evaluate,d.variable),
    error:event(2,'首轮调用 · 示意','输入字段未匹配','工具调用中的字段与预期输入不一致，暂缓采纳本轮结果。',d.variable),
    correct:event(2,'重新调用 · 示意','修正字段映射','将调用参数重新映射到目标字段，再执行同一指标。',d.variable),
    verify:event(3,source,'核对输出与检查范围',d.evidence,d.metric),
    complete:event(3,source,'写入维度诊断',d.evidence,d.statuses[d.focus]),
  };
}
