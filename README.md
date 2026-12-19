# Perk Radar · AI 福利雷达

**查 AI 福利，先看领取条件。** 这里可以查 ChatGPT、Gemini、Claude 和 GitHub Copilot 的免费方案、学生优惠、API 额度及订阅折扣。点开条目即可查看资格、续费规则和官方链接。

Perk Radar — An open-source AI benefits tracker for free AI models, API credits, student offers, subscription discounts and expiration alerts.

**[打开在线演示](https://k48561276-a11y.github.io/Perk-Radar/)** · [直接看福利清单](docs/offers.md) · [下载离线体验包](https://github.com/k48561276-a11y/Perk-Radar/raw/refs/heads/main/docs/Perk-Radar.zip) · [版本发布](https://github.com/k48561276-a11y/Perk-Radar/releases) · [English guide](docs/english.md) · [开启每小时监控](#quick-start)

**[Browse AI offers in English](docs/offers-en.md)** · Check eligibility, costs and deadlines on your phone. [Try the dashboard](docs/english.md) to filter and save offers locally without an API key.

[![打开 AI 福利雷达在线演示，查找福利、领取条件、日期与官方入口](docs/dashboard.webp)](https://k48561276-a11y.github.io/Perk-Radar/)

**快速体验**　打开[在线演示](https://k48561276-a11y.github.io/Perk-Radar/)，或解压离线包并用浏览器打开 `Perk-Radar.html`。试试搜索 `OpenAI`、切换到「学生认证」或收藏一条福利。演示和离线包都展示快照，收藏保存在当前浏览器。需要每小时检查时，请在自己的电脑上运行下方命令。

| 你想做什么 | 从哪里开始 |
| --- | --- |
| 直接查找免费大模型 | [OpenRouter 免费模型目录](https://openrouter.ai/collections/free-models) · [Kilo 免费版选择说明](https://kilo.ai/docs/getting-started/using-kilo-for-free) |
| 领取每日推理额度 | [Cloudflare Workers AI](https://dash.cloudflare.com/?to=/:account/ai/workers-ai) · [免费额度及计费规则](https://developers.cloudflare.com/workers-ai/platform/pricing/) |
| 查开源维护者福利 | [Codex for Open Source](https://openai.com/form/codex-for-oss/) · 需要审核 |
| 看 AI 编程工具优惠 | [Qoder 国际版首月优惠](https://docs.qoder.com/zh/events/december-first-purchase) · 限首次付费，结算前核对续费价格 |

**邀请你试用一分钟**　搜一次 Cloudflare，收藏一条福利，在「已收藏」里找回它。欢迎[在试用帖里说说哪一步最难用](https://github.com/k48561276-a11y/Perk-Radar/issues/1)或[报告福利变更](https://github.com/k48561276-a11y/Perk-Radar/issues/new?template=offer.yml)。如果它帮到了你，可以点右上角 **Star** 收藏项目，或把[扫码分享卡](docs/share.png)发给需要的朋友。

**第一次参与开源？**　可以从[新手任务](https://github.com/k48561276-a11y/Perk-Radar/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22)中选一个问题，或先[反馈网页版的使用体验](https://github.com/k48561276-a11y/Perk-Radar/issues/new?template=feedback.yml)。[从 Fork 到第一次 PR](CONTRIBUTING.md#first-pr) 提供了完整步骤。

**v1.2.0**　想评估智能体的执行记录？搜索 `Decisions API`，可查看分类与评分模型的免费入口。新福利首次出现时若已进入最后 48 小时，更新和截止提示会合为一条。[查看版本和离线体验包](https://github.com/k48561276-a11y/Perk-Radar/releases)

## 提醒与隐私

提醒会比较福利内容、领取条件、官方链接和截止时间。只修改核对日期时保持安静。升级时保留 `.state`。同一次检查中，若某项福利既有更新又首次触发 48 小时提醒，只发一条并标明两个原因。不同福利即使共用入口也会分别提醒。

GitHub Pages 版、离线版和本地服务不发送试用统计。[备用演示](https://perk-radar.k48561276.chatgpt.site)只记录[每日汇总](https://perk-radar.k48561276.chatgpt.site/stats.json)。浏览器按标签页会话记录一次访问，首次试用互动通过本地时间戳在 14 天内去重。清理浏览器数据或更换设备会影响结果，这些计数不能证明实际人数。计数器不保存 IP、搜索词、收藏或用户标识，尊重浏览器 DNT 与 GPC 设置。

## Quick start

安装 Node.js 22.13+，建议使用 Node.js 24。在终端执行以下命令。

```sh
git clone https://github.com/k48561276-a11y/Perk-Radar.git
cd Perk-Radar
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

- **福利看板**展示[逐项核对的活动](catalog.mjs)和从 OpenRouter、Kilo Gateway、Vercel AI Gateway 获取的免费模型入口。点击一行查看来源和核对日期。截止时间按北京时间显示。只公布日期的活动按当日结束处理。公布了具体时间的活动会在对应时刻下架，例如 10:00 GMT 截止的活动在北京时间 18:00 下架。免费试用可能自动续费，API 超额可能计费。
- **即将到期**列出未来七天内到期的活动，进入最后 48 小时会产生一次提醒。**已收藏**和语言设置会在同一浏览器、同一站点的标签页间同步。禁用本地存储时仅在当前页面有效，换设备不会同步。
- **监控来源**显示抓取结果与新增待核实公告。订阅源有 OpenAI、Google Gemini、GitHub Changelog、Vercel、Anthropic、Qoder 和千问办公。按公告标题筛选，可能漏报或误报。只保留最近 14 天最多 60 条新线索。历史公告不当作新福利。
- **分类与评分**使用 [OpenRouter Decisions 独立目录](https://openrouter.ai/api/v1/models?output_modalities=decisions)。搜索 `Decisions API` 可找到这些返回判断结果的模型。[接口说明](https://openrouter.ai/blog/decisions-api-v1/)列出了适用场景。Vercel 的评估模型也会标明用途。
- OpenRouter 只展示 `:free` 版本。Kilo 还识别 `-free` 和 `kilo-auto/free`。两者均核对输入、输出和已列出的单次请求价格为零。[Vercel 模型目录](https://ai-gateway.vercel.sh/v1/models)只收录输入、输出及其他已列价格全部为零的语言与评估模型。不同平台的同一模型可以有不同条款，分开列为入口。请先核对用途、模型全名和限额，部分平台会保留输入输出，勿提交敏感信息。
- 模型从免费目录消失后再次出现时，会有一次重新上架提醒。抓取失败期间隐藏相关条目，恢复后与上次成功读取的目录比较。新增来源首次成功读取只建立基线。
- 程序不会自动核实个人资格、库存或所有活动页面。部分套餐只对特定地区、学生或新账号开放。不能保证覆盖所有厂商。发现过期请[提交问题](https://github.com/k48561276-a11y/Perk-Radar/issues/new)并附官方链接。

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
