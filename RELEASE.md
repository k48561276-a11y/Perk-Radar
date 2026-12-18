## v1.2.0 · 免费模型监控和截止提醒

- 新增 OpenRouter Decisions 和 Vercel AI Gateway 两个模型目录。搜索 `Decisions API` 查看分类与评分模型，或搜索 `Vercel` 查看该平台入口。使用前请确认模型用途、限速和数据保留政策。请勿上传密钥、私人对话或未经脱敏的日志。
- 修复临近截止的活动在同一次扫描里发出两条提醒的问题。现在一条消息同时标明福利更新和 48 小时内截止。只更新核对日期不会触发提醒。
- [中英文清单](https://github.com/k48561276-a11y/Perk-Radar/blob/main/docs/offers.md)新增 10 项福利，分别列出认证要求、收费条件及截止日。发布时共 75 项已核对的福利。动态模型入口另计，同一模型可能由不同平台提供。
- 新增 6 项自动化测试，覆盖不同目录中重复出现的模型、非零单价、临时断网、截止时间变更和提醒合并。

[在线体验](https://k48561276-a11y.github.io/Perk-Radar/)或下载下方的 `Perk-Radar.zip`，解压后打开 `Perk-Radar.html`。网页和离线包都是快照，已知到期时间过后会隐藏对应条目，平台临时变价请以官方页面为准。

需要[每小时检查](https://github.com/k48561276-a11y/Perk-Radar#quick-start)请下载源码，在本地安装依赖并启动服务。升级时保留自己的 `.env` 和 `.state`，不要上传。新增目录在第一次成功扫描时建立基线，后续才提醒新上架的模型。

## English

This release adds the OpenRouter Decisions and Vercel AI Gateway catalogs. Search for `Decisions API` to find classifiers and scoring models. Check the exact route, pricing and data retention terms before using a model. Keep private data out of prompts.

A newly discovered or edited offer that enters its final 48 hours during the same scan now sends one combined alert. The bilingual guide adds ten offers. Its 75 reviewed listings at release exclude dynamic model routes.

The web and offline demos are snapshots. Use the source package to run hourly checks and keep your existing local configuration and state private. The first successful scan of a new source establishes a baseline.
