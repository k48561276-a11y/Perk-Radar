# Perk Radar · AI 福利雷达

查找 AI 会员试用、开发者额度、任务奖励和订阅优惠。先看领取条件，再前往官方入口。支持中英文、收藏和到期筛选，程序不会自动注册、代领或付款。

**English** · A local, bilingual tracker for AI subscriptions, free models and developer credits. Browse offers, check eligibility and follow official links. No account or API key is needed to run the tracker. You may still need one to redeem an offer.

## Quick start

安装 Node.js 22.13+，建议使用 Node.js 24。在终端执行以下命令。

```sh
git clone https://github.com/k48561276-a11y/AI-.git
cd AI-
npm ci
npm start
```

打开 [本地看板](http://127.0.0.1:4173/)。启动时立即检查，以后每小时一次。浏览器可以关闭，终端进程要保持运行。停止进程按 Ctrl+C。电脑睡眠、断网或进程退出会暂停监控。

Run the commands above, then open the local dashboard. The server binds to loopback only. Leave the process running for hourly checks. The first successful check of each feed records a baseline without alerting on its entire history.

| Command | Purpose |
| --- | --- |
| `npm run scan` | 单次检查，打印来源状态和新增提醒 · Scan once |
| `npm run build` | 生成可离线打开的 `dist/index.html`，内容截至上次扫描 · Export offline snapshot |
| `npm test` | 本地测试，无需真实账号 · Run offline tests |

## 如何判断信息是否有用

- **福利看板**展示 [逐项核对的活动](catalog.mjs) 和从 OpenRouter 获取的免费模型。点击一行查看来源和核对日期。所有截止日期按北京时间显示，未标明精确时间的日期按当日结束处理。免费试用可能自动续费，API 超额可能计费。
- **即将到期**列出未来七天内到期的活动，进入最后 48 小时会产生一次提醒。**已收藏**保存在当前浏览器，切换设备不会同步。
- **监控来源**显示抓取结果与新增待核实公告。订阅源有 OpenAI、Google Gemini、GitHub Changelog、Vercel、Anthropic、Qoder 和千问办公。按公告标题筛选，可能漏报或误报。只保留最近 14 天最多 60 条新线索。历史公告不当作新福利。
- OpenRouter 只展示模型 ID 以 `:free` 结尾、文本输入输出和已列出的请求价格为零的条目。限速、可用性和附加费用以平台为准。目录检查失败时隐藏相关条目。
- 程序不会自动核实个人资格、库存或所有活动页面。部分套餐只对特定地区、学生或新账号开放。不能保证覆盖所有厂商。发现过期请[提交问题](https://github.com/k48561276-a11y/AI-/issues/new)并附官方链接。

## Notifications

默认仅在终端记录。需要额外推送时，将 `.env.example` 复制为同目录的 `.env`，配置一项或两项并重启。请勿把实际凭证发到 GitHub。

| 渠道 | 设置 |
| --- | --- |
| 邮箱 | 设置 `SMTP_HOST`、`SMTP_PORT`、`SMTP_USER`、`SMTP_PASSWORD` 和 `MAIL_TO`。465 使用 TLS，其他端口要求 STARTTLS。建议使用专用授权码。 |
| 企业微信群机器人 | 将机器人的完整 HTTPS 地址填入 `WECOM_WEBHOOK`，只发到该群。不支持个人微信。 |

Configured channels receive new matching announcements, new free models, catalog revisions and deadline reminders. Sends are opt-in. Failed deliveries are kept for retry. The local `.state/` directory stores source history and pending messages. Do not upload this directory. Running multiple instances against one directory is not supported.

## Contributing

欢迎修正活动、改进翻译和增加来源。请阅读 [贡献指南](CONTRIBUTING.md)，保留官方原始链接和测试结果。请勿上传优惠邀请码、个人凭证或非公开数据。

本项目沿用仓库的 [GNU GPL v2](LICENSE)。初版使用 Codex 辅助开发。

> AI- · 我开发各种产品，APP和HTML
