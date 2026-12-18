# Perk Radar v1.0.1 · 修正福利更新提醒

只更新 18 条记录的核对日期，现在产生 0 条内容提醒。在同一天修改一条福利，产生 1 条提醒，重复检查不会再次发送。48 小时内的截止提醒单独计算。

- **升级**　保留原来的 `.state` 和本机配置。首次升级会为旧版已知项目建立内容基线，旧数据没有存储条款，无法还原升级前的差异。首次遇到的新项目仍会提醒。
- **数据**　2026 年 12 月 18 日的快照包含 55 项人工核对的免费方案、额度、折扣和申请项目，以及 11 个 OpenRouter 免费模型。实际资格、库存及费用以官方为准。
- **试用**　[在线体验](https://perk-radar.k48561276.chatgpt.site) 或下载附件 `Perk-Radar.zip`，核对 `SHA256SUMS.txt` 后解压打开 `Perk-Radar.html`。本机每小时监控需要下载源码，用 Node.js 24 运行 `npm ci` 和 `npm start`。
- **隐私**　公开演示只汇总每天的访问会话和试用互动。离线包和自托管看板不发送这些事件。欢迎[提交试用反馈](https://github.com/k48561276-a11y/Perk-Radar/issues/1)。

## English

Offer notifications now follow changes to terms, links, benefits and deadlines. Updating a review date alone stays silent. Version 1.0.0 users keep their local state. Known offers get a fresh baseline on upgrade, and new entries still alert. The offline archive includes the bilingual catalog, a free-model snapshot and the GPL license. For live monitoring, follow the [setup guide](https://github.com/k48561276-a11y/Perk-Radar/blob/main/docs/english.md).
