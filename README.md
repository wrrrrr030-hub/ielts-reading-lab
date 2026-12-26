<h1 align="center">IELTS Reading Lab</h1>

<p align="center"><strong>Read for meaning. Find the evidence.</strong><br>雅思阅读复盘、知识积累与主动训练工作台</p>

<p align="center"><a href="https://wrrrrr030-hub.github.io/ielts-reading-lab/"><img src="https://raw.githubusercontent.com/wrrrrr030-hub/wrrrrr030-hub/a3b99755df91f0f584325f9f1570af286d255535/assets/covers/reading-lab-launch.webp" alt="IELTS Reading Lab — illustrative product feature demo" width="100%"></a></p>

<p align="center"><strong><a href="https://wrrrrr030-hub.github.io/ielts-reading-lab/">Open app ↗</a></strong> &nbsp;·&nbsp; <a href="https://github.com/wrrrrr030-hub/wrrrrr030-hub/blob/main/reading-lab-guide.md">User guide / 使用指南</a> &nbsp;·&nbsp; <a href="https://github.com/wrrrrr030-hub/">Developer profile</a></p>

<p align="center"><sub>V18 (main; article review check-ins) · Free · No account · Local-first · Cover: illustrative feature demo, not a live screenshot.</sub></p>

---

## What it does | 产品定位

Reading Lab turns scattered passages, answer explanations and vocabulary notes into a reusable study system. Every review starts from the learner's evidence, rather than an isolated answer list.

从一篇文章的复盘出发，把错因、原文证据、词汇和同义替换沉淀为可反复训练的知识。适合已经完成练习、希望系统提高阅读理解及定位能力的学习者。

## Core experiences | 核心功能

| Workspace | 解决的问题 |
| --- | --- |
| Bilingual reader · 双语阅读 | 原文逐句或逐段复习，高亮、批注、字号和阅读布局 |
| Evidence-based review · 错题诊断 | 核对题目、答案、原文证据与错误机制 |
| Cross-passage knowledge · 跨文章知识库 | 汇集词汇、同义替换、长难句和错题关联，回到文章来源 |
| Training studio · 训练中心 | V18 同义替换回忆、语境配对识别、词汇释义回忆；可按到期、薄弱点等筛选 |
| Learning analytics · 学习概览 | 文章档案、Passage 和日期筛选、有效成绩与用时分析；私人复盘备注与七天复盘打卡 |
| Notebook & materials · 笔记与资料 | 集中管理标注、笔记及复习材料 |

## Design case study | 设计案例

[IELTS Learning Ecosystem — Reading Lab](https://github.com/wrrrrr030-hub/wrrrrr030-hub/blob/main/ielts-learning-ecosystem.md#reading-lab--evidence-to-active-recall) · [Verified release snapshot](https://github.com/wrrrrr030-hub/wrrrrr030-hub/blob/main/docs/release-audit-2026-12-26.md) — actual interface screenshot, interaction flow, design decisions and evaluation limits. The article archive, evidence and training remain available in the independently deployed application.

## Quick start | 快速上手

1. 打开 [Reading Lab](https://wrrrrr030-hub.github.io/ielts-reading-lab/)，在「使用说明 / 复盘指令」获取当前网站的提示词。
2. 准备自己有权使用的阅读原文、题目、作答与答案，使用外部 AI 整理成 JSON；也可先下载原创演示。
3. 点击「导入复盘」，核对导入预检、答案、引文和日期。
4. 进入文章、证据和知识库复习，再在训练中心练习。定期点击「备份全部档案」。

**Toolkit** — [示例 JSON](https://github.com/wrrrrr030-hub/wrrrrr030-hub/blob/main/reading-lab-example.json) · [AI 提示词](https://github.com/wrrrrr030-hub/wrrrrr030-hub/blob/main/reading-lab-prompt.txt) · [完整指南](https://github.com/wrrrrr030-hub/wrrrrr030-hub/blob/main/reading-lab-guide.md)

工具包沿用 V16 的八段式导入协议；V18 的训练、文章复盘备注、复盘打卡与历史记录以当前网站为准。示例为原创模拟材料，不代表正式试题或真实成绩。

## Design & engineering | 设计与实现

- Product design: 从个人学习痛点定义信息架构、复盘路径与知识回访。
- Native HTML / CSS / JavaScript：经典脚本顺序、共享组件及按功能拆分的样式。
- Browser IndexedDB：文章历史、批注和练习记录本地保存；训练草稿使用浏览器本地存储。
- GitHub Pages 静态托管，无运行时构建或付费 API 依赖。AI 由学习者在外部使用，应用不会替你自动生成复盘。

[Architecture](docs/ARCHITECTURE.md) · [Maintenance rules](AGENTS.md) · [Previous README](https://github.com/wrrrrr030-hub/ielts-reading-lab/blob/d80383d6719f82d17d2f863c8bfaedd08dd446cf/README.md)

<details>
<summary><strong>Local development & testing · 本地开发与测试</strong></summary>

在仓库根目录运行：

```sh
python3 -m http.server 8768
node tests/feature-contract.test.cjs
node tests/training-v18.test.mjs
```

访问 http://localhost:8768 。浏览器 QA 参见 [.github/workflows/qa.yml](.github/workflows/qa.yml)，使用隔离合成数据，涵盖旧版与新版在同源下的历史数据兼容；真实设备的完整体验不等于自动测试结果。发布前备份，不要同时在旧、新标签页编辑同一文章。

</details>

## Data & privacy | 数据安全

学习数据保存在当前浏览器，不会随 GitHub 提交同步。清理网站数据、更换设备或关闭无痕窗口可能导致记录不可用；应先导出备份。外部 AI 的使用限制与隐私由相应服务决定。不要把个人档案、私人笔记或未经授权的原文提交到 GitHub。

## Feedback | 反馈

欢迎通过 [Issues](https://github.com/wrrrrr030-hub/ielts-reading-lab/issues) 提交建议和可复现的问题；如果项目对你有帮助，也欢迎 Star。

---

<p align="center"><sub>Designed &amp; built by Vera Wan (Rui Wan · 万蕊) · <a href="https://github.com/wrrrrr030-hub/">IELTS Learning Tools</a> · <a href="https://github.com/wrrrrr030-hub/ielts-reading-lab/issues">Feedback</a></sub></p>
