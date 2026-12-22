# 对话 36｜隐藏成就卡：一个模板，自助生成，多场景交付

- 在线页面：https://wulinjun007.github.io/chat-36-achievement-card-delivery/
- 完整报告：[report.md](report.md)（十节：需求、分层思维、GitHub 仓库、第一性原理、建站、100×、HMI 风险、心智模型、去 AI 味、验证）
- 交互工具：隐藏成就卡生成器（五场景预设、昵称/成就/日期/风格、三种尺寸 Canvas 预览与 PNG 导出、校验、每单人工时间估算）
- 视觉风格：掌机·点阵绿屏

## 本地运行

直接用浏览器打开 index.html 即可，无需安装依赖。

## 测试

```bash
node tests/core.test.js          # 核心逻辑单元测试
# 交互测试需 Playwright：tests/ui.interact.mjs 导出一个接收 page 的函数
```

## 说明

- 页面里 2 张照片为 AI 生成，已在图注标明；为了用 GitHub API 推送，图片以内嵌方式写进 index.html，assets/ 目录未入库。
- Grok 附的 hidden-achievement-card-generator.html 与 15 个来源未随对话导出，生成器按对话描述重写。
- 对话来的内容标「来源：用户 Grok 对话，未独立核验」；阈值是建议值，推断已标注。试跑脚本和输出在 trials/。
- 代码以 MIT 许可发布；第三方仓库信息仅为引用。
