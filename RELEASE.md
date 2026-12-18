## v1.1.1 · 已打开的福利详情随有效期和监控结果更新

- 旧版中，即使福利已从列表中消失，打开的详情框仍会保留旧的领取入口。新版在已知期限到达时移除入口，并显示不可用提示。
- 本机监控刷新后，详情框按同一条目的 ID 取回最新条件和链接。模型从最新结果中消失时，旧入口会隐藏。此时也可能是来源暂时不可用。
- 新增 4 项回归测试。网页版和离线版只能依据快照中的已知期限判断到期，无法自动发现平台临时调价或下架。

[打开网页版](https://k48561276-a11y.github.io/Perk-Radar/) 或下载下方的 `Perk-Radar.zip`，解压打开 `Perk-Radar.html`。两者都是快照。模型价格和资格可能变化，使用前请在平台确认完整型号与费用。部分免费服务会记录请求，请勿上传敏感内容。

[本地每小时监控](https://github.com/k48561276-a11y/Perk-Radar#quick-start)升级时保留原有 `.state` 和 `.env`。请勿将这两个文件或目录上传。

## English

An open dialog used to keep its old claim link after an offer expired or disappeared from the list. This fix removes that link at the recorded deadline. In local monitoring mode, the dialog also follows the latest terms and URL for the selected offer and hides its link if a scan no longer returns it.

The web demo and offline file are snapshots. They can enforce known deadlines, but cannot detect an unannounced price change or withdrawal. Check the provider's terms before claiming.
