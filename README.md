# 科学数据评价与可信认证

三个可独立访问的前端演示页面，共用配色、流程动效与播放控制。

| 页面 | 入口 |
| --- | --- |
| 数据评价 | index.html |
| 可信认证 | certification.html |
| 总体协同 | overview.html |

## 本地运行

使用 Node.js 20 或更新版本。在项目目录执行以下命令，无需安装额外依赖。

```sh
npm run dev
```

浏览器打开 [数据评价](http://localhost:4173/)、[可信认证](http://localhost:4173/certification.html) 或 [总体协同](http://localhost:4173/overview.html)。

空格控制播放，左右方向键定位环节，H 进入演示模式，Esc 恢复。总体协同页支持完整流程阅读、聚焦、画布拖动与缩放。

## 文件范围

前端由三个 HTML 入口、src、assets、package.json 和 scripts/serve.mjs 组成。参考项目、研究文档、PDF、演示文稿和测试文件在 .gitignore 中排除。

## 演示内容与来源

数据评价中的电离层案例回放已登记测评记录，图像等预设案例用于流程示意。本地文件检查范围在页面报告中说明。可信认证及总体协同中的申请与认证决定为流程示意。FAIR 历史报告保留原始案例来源。

镜头插值、环形构图与流程动效参考 Proactive AI for Superintelligent Agents，相关版权声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
