# Perk Radar · AI 福利雷达

[AI 教师 API 实测与接入注意事项 · AI tutor API field notes (中文)](TEACHER-API.md)

[![Perk Radar · 查找 AI 免费额度和学生优惠](docs/cover.png)](https://k48561276-a11y.github.io/Perk-Radar/)

[![Checks](https://github.com/k48561276-a11y/Perk-Radar/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/k48561276-a11y/Perk-Radar/actions/workflows/checks.yml)
[![Release](https://img.shields.io/github/v/release/k48561276-a11y/Perk-Radar)](https://github.com/k48561276-a11y/Perk-Radar/releases/latest)
[![Licence](https://img.shields.io/github/license/k48561276-a11y/Perk-Radar)](LICENSE)

**[在线体验](https://k48561276-a11y.github.io/Perk-Radar/) · [English](README.en.md) · [离线包](https://k48561276-a11y.github.io/Perk-Radar/Perk-Radar.zip) · [中文清单](docs/offers.md) · [RSS 订阅](https://k48561276-a11y.github.io/Perk-Radar/feed.xml) · [社区交流](https://github.com/k48561276-a11y/Perk-Radar/discussions)**

查 AI 福利时，先看能否申请、何时截止、是否自动续费。Perk Radar 汇总免费 API 额度、学生优惠、订阅折扣和开发者福利，附申请入口与官方依据。打开即可使用，无需 Star、登录或提供密钥。

例如，搜索 [Gemini Agent](https://k48561276-a11y.github.io/Perk-Radar/offers/gemini-agent/) 可以查看首批开放地区和年龄要求。地区筛选只显示条款明确覆盖该地区的项目，清空筛选即可查看全部。

[七牛云 Conatus Free](https://k48561276-a11y.github.io/Perk-Radar/offers/qiniu-conatus/) 需要实名认证。API 列表只列可调用的接口额度，Leonardo.Ai 的每日创作额度可在全部福利中找到。地区名称按界面语言排序，[Chromebook Plus 试用](https://k48561276-a11y.github.io/Perk-Radar/offers/chromebook-ai-pro/) 按条款列出 38 个地区，领取前请核对设备资格和自动续费规则。

Try [free AI tools and developer offers](https://k48561276-a11y.github.io/Perk-Radar/en/), compare eligibility and open the original terms. [English guide](README.en.md) · [Live catalog](docs/offers-en.md)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fk48561276-a11y%2FPerk-Radar)　[Docker、Pages 和自托管](DEPLOY.md) · [JSON 接口](API.md) · [变更记录](CHANGELOG.md)

[WorkBuddy 国际站签到](https://k48561276-a11y.github.io/Perk-Radar/offers/workbuddy-checkin/)要在桌面端手动领取，和[国内版每月积分](https://k48561276-a11y.github.io/Perk-Radar/offers/workbuddy-free/)分开列出。[ChatGPT 的 Adobe 任务](https://k48561276-a11y.github.io/Perk-Radar/offers/chatgpt-adobe/)仅限符合条件的美国个人订阅者，安装或连接前先确认活动入口。

试用编程助手前先看扣费条件。[Zed Pro](https://k48561276-a11y.github.io/Perk-Radar/offers/zed-pro-trial/) 无需绑卡，5 美元额度用完或 14 天到期即结束。[Kiro Pro](https://k48561276-a11y.github.io/Perk-Radar/offers/kiro-pro-trial/) 首次升级只免当月剩余时间，需绑卡，次月 1 日开始收费。学生可另查[学校验证条件](https://k48561276-a11y.github.io/Perk-Radar/offers/kiro-student/)。

**一分钟看懂**　搜索 Cloudflare，收藏福利，查看条款并生成二维码分享卡。

打开[分享链接示例](https://k48561276-a11y.github.io/Perk-Radar/?offer=leonardo-daily)可直接查看福利详情。关闭详情后刷新会回到列表。换一项福利再复制地址，朋友打开的就是新条目。本地看板也支持带参数的链接，分享给别人时请使用在线版。

[![录制自实际界面的搜索、收藏、详情与分享流程](docs/walkthrough.gif)](https://k48561276-a11y.github.io/Perk-Radar/)

<details><summary>展开桌面截图</summary>

![福利雷达的真实界面](docs/dashboard.webp)

</details>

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

- **福利看板**展示[逐项核对的活动](catalog.mjs)和从 OpenRouter、Kilo Gateway、Vercel AI Gateway 获取的免费模型入口。点击一行查看来源和核对日期。默认北京时间，可切换时区。只公布日期的活动按当日结束处理。公布了具体时间的活动会在对应时刻下架，例如 10:00 GMT 截止的活动在北京时间 18:00 下架。免费试用可能自动续费，API 超额可能计费。
- **即将到期**列出未来七天内到期的活动，进入最后 48 小时会产生一次提醒。**已收藏**和语言设置会在同一浏览器、同一站点的标签页间同步。禁用本地存储时仅在当前页面有效，换设备不会同步。
- **监控来源**显示抓取结果与新增待核实公告。订阅源有 OpenAI、Google Gemini、GitHub Changelog、Vercel、Anthropic、Qoder 和千问办公。按公告标题筛选，可能漏报或误报。只保留最近 14 天最多 60 条新线索。历史公告不当作新福利。
- **分类与评分**使用 [OpenRouter Decisions 独立目录](https://openrouter.ai/api/v1/models?output_modalities=decisions)。搜索 `Decisions API` 可找到这些返回判断结果的模型。[接口说明](https://openrouter.ai/blog/decisions-api-v1/)列出了适用场景。Vercel 的评估模型也会标明用途。
- OpenRouter 只展示 `:free` 版本。Kilo 还识别 `-free` 和 `kilo-auto/free`。两者均核对输入、输出和已列出的单次请求价格为零。[Vercel 模型目录](https://ai-gateway.vercel.sh/v1/models)只收录输入、输出及其他已列价格全部为零的语言与评估模型。不同平台的同一模型可以有不同条款，分开列为入口。请先核对用途、模型全名和限额，部分平台会保留输入输出，勿提交敏感信息。
- 模型从免费目录消失后再次出现时，会有一次重新上架提醒。抓取失败期间隐藏相关条目，恢复后与上次成功读取的目录比较。新增来源首次成功读取只建立基线。
- 程序不会自动核实个人资格、库存或所有活动页面。部分套餐只对特定地区、学生或新账号开放。不能保证覆盖所有厂商。发现过期请[提交问题](https://github.com/k48561276-a11y/Perk-Radar/issues/new)并附官方链接。

## Notifications

默认仅在终端记录。需要额外推送时，将 `.env.example` 复制为同目录的 `.env`，按需配置并重启。请勿把实际凭证发到 GitHub。

| 渠道 | 设置 |
| --- | --- |
| 邮箱 | 设置 `SMTP_HOST`、`SMTP_PORT`、`SMTP_USER`、`SMTP_PASSWORD` 和 `MAIL_TO`。465 使用 TLS，其他端口要求 STARTTLS。建议使用专用授权码。 |
| 通用 Webhook | 设置 RADAR_WEBHOOK 为自有 HTTPS 接收地址，接收 text 字段。 |
| 企业微信群机器人 | 将机器人的完整 HTTPS 地址填入 `WECOM_WEBHOOK`，只发到该群。不支持个人微信。 |

Configured channels receive new matching announcements, new free models, catalog revisions and deadline reminders. Sends are opt-in. Failed deliveries are kept for retry. The local `.state/` directory stores source history and pending messages. Do not upload this directory. Running multiple instances against one directory is not supported.

## 浏览、排行与分享

- 选择「最新收录」「开发者」「免费 API」或「学生认证」。同组先展示最新收录的项目，再按英文名称排序。动态入口另计。地区筛选只列有明确依据的市场，不等同于个人资格。
- 「今日汇总」使用北京时间计算当日新增和 24 小时内到期的项目。「本机周榜」仅按本浏览器最近七个自然日主动打开详情的次数排行，最多保留 2,000 次，可清空或导出。没有全站热度数据。
- 点开详情，可分享链接、在设备上生成带二维码的 PNG、查看原条款或反馈更正。浏览器界面有简体中文、繁体中文、英语、日语、韩语、法语、西班牙语和德语。领取细则保留中英双语。
- 货币选择器仅换算明确带美元或人民币标记的金额。[欧洲央行参考汇率](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html)过期七天后隐藏估值。实际结算价以供应商为准。

## 架构

```mermaid
flowchart LR
  A[公开价格和公告] --> B[来源适配器]
  B --> C[扫描和差异比较]
  D[人工核对的双语条款] --> C
  C --> E[(本地状态和重试队列)]
  E --> F[RSS / SMTP / Webhook]
  C --> G[本地看板]
  D --> H[静态构建]
  E -->|仅公开模型和来源白名单| H
  H --> I[Pages / Vercel / 离线包]
```

## 常见问题

**为什么有的字段写待核实？** 官方没有公布，或尚未找到足以确认该字段的证据。请以官方页面和个人账户提示为准。

**公开页面每小时刷新吗？** 公开版展示构建时的快照。保持本地服务运行才会每小时扫描。网页会隐藏已知过期活动，旧的静态内容须待重新构建才会更新。

**为什么没有全站热门榜？** 主站不上传浏览行为。可以查看个人周榜。下载次数、浏览器会话、网页请求和真实用户人数相互独立。

## Contributing

欢迎修正活动、改进翻译和增加来源。请阅读 [贡献指南](CONTRIBUTING.md)，保留官方原始链接和测试结果。请勿上传优惠邀请码、个人凭证或非公开数据。

本项目沿用仓库的 [GNU GPL v2](LICENSE)。初版使用 Codex 辅助开发。

## 贡献者与社区

感谢 [shiwng](https://github.com/shiwng) 提交 [7 天边界测试](https://github.com/k48561276-a11y/Perk-Radar/pull/4)和[清空筛选按钮](https://github.com/k48561276-a11y/Perk-Radar/pull/5)。感谢 [ADAMAMZAR](https://github.com/ADAMAMZAR) 补充[洛杉矶夏令时切换测试](https://github.com/k48561276-a11y/Perk-Radar/pull/12)。

[完整贡献记录](https://github.com/k48561276-a11y/Perk-Radar/graphs/contributors) · [社区任务](COMMUNITY.md) · [路线图](ROADMAP.md) · [安全政策](SECURITY.md) · [行为准则](CODE_OF_CONDUCT.md)
