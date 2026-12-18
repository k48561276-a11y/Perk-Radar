# Perk Radar v1.1.0 · 新增 Kilo 免费模型监控，修复收藏异常导致的白屏

- **多平台免费模型**　在免费模型筛选中可同时查看 OpenRouter 与 Kilo Gateway。核对文本输入、输出和已列出的请求价格，只有明确标记为免费的型号或免费路由才会展示。个别来源故障时继续显示其他来源。Kilo 首次成功读取只建立基线。
- **收藏恢复**　浏览器中旧的收藏或语言设置格式异常时，看板可以正常打开。有效的收藏会保留，包括暂时下架的模型。无法解析的内容会恢复默认值。
- **首次贡献**　[从 Fork 开始](https://github.com/k48561276-a11y/Perk-Radar/blob/main/CONTRIBUTING.md#first-pr)，也可以[反馈网页版体验](https://github.com/k48561276-a11y/Perk-Radar/issues/new?template=feedback.yml)。

[打开网页版](https://k48561276-a11y.github.io/Perk-Radar/) 或下载下方的 `Perk-Radar.zip`，解压打开 `Perk-Radar.html`。两者都是快照。模型价格和资格可能变化，使用前请在平台确认完整型号与费用。部分免费服务会记录请求，请勿上传敏感内容。

[本地每小时监控](https://github.com/k48561276-a11y/Perk-Radar#quick-start)升级时保留原有 `.state` 和 `.env`。请勿将这两个文件或目录上传。

## English

Track free options from Kilo Gateway alongside OpenRouter. One provider can be unavailable without hiding the other. Invalid browser data no longer prevents startup. Valid bookmark IDs survive a temporary delisting.

Open the [web demo](https://k48561276-a11y.github.io/Perk-Radar/) or unzip `Perk-Radar.zip` and open `Perk-Radar.html`. Both are snapshots. For live hourly checks, [run the tracker locally](https://github.com/k48561276-a11y/Perk-Radar/blob/main/docs/english.md). Check the exact variant and provider terms before use.
