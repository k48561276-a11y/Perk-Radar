# Contributing · 贡献指南

Start with a reproducible example. Search for an existing issue or PR before opening one. Changes can be written in English or Chinese.

<a id="first-pr"></a>
## 第一次提交 · Your first pull request

1. 在[新手任务列表](https://github.com/k48561276-a11y/Perk-Radar/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22)选一个仍开放、无人处理的问题。阅读讨论和关联 PR，留言说明打算怎么做。
   Pick an open starter issue. Check the discussion for an existing contributor or PR and share your approach.
2. 在仓库右上角点 **Fork**，克隆自己的副本。下面的示例需要 Git 和 Node.js 22.13 或更新版本，请把 `YOUR-USERNAME` 换成自己的 GitHub 用户名。
   Fork the project, replace `YOUR-USERNAME` and work on a new branch.

```sh
git clone https://github.com/YOUR-USERNAME/Perk-Radar.git
cd Perk-Radar
git switch -c fix/offer-filters
npm ci --ignore-scripts
npm test
```

3. 修改后再次运行 `npm test` 和 `npm run build -- --pages`。打开 `dist/pages.html` 验证中英文页面。提交前用 `git status --short` 确认范围，只暂存需要的文件。
   Run the tests and Pages build again. Check the generated page in both languages. Stage only the intended source files.
   例如仅修改了 `ui.jsx` 时，可以这样检查并提交。If only `ui.jsx` changed, for example, run these commands.

   ```sh
   git add -- ui.jsx
   git diff --cached
   git commit -m "Add a button to clear offer filters"
   git push -u origin HEAD
   ```

4. 在 Fork 中选择 **Contribute → Open pull request**，目标为 `k48561276-a11y/Perk-Radar:main`。请写明关联问题、改动前后的差异和已运行的检查。
   Commit and push your branch. Open a pull request against the upstream main branch. Include the issue number, before and after behavior and your test results.

## Add an offer

1. Check the provider's official rules and redemption link. Note the region, eligibility, verification, renewal, usage limits, expiry and source timezone. No invite codes.
2. Add the offer to `catalog.mjs` with a stable ID and both languages. Use a Beijing calendar date for the deadline or `null` if no end date is published. The last field of each row is the date you checked that offer's terms (`YYYY-MM-DD`). Leave other rows' dates unchanged.
3. Run `node scripts/guide.mjs` to refresh both `docs/offers.md` and `docs/offers-en.md`. Verify with `node scripts/guide.mjs --check`, then run `npm test` and `npm start`. Check the claim dialog, source URL and expiration filter. Never publish a screenshot containing a signed-in account.

To refresh the public build, follow [the deployment checklist](DEPLOY.md). The complete site includes detail pages, assets and feeds. Do not replace just docs/index.html. Use a trusted build with no private material and verify generated links.

See [adapters](API.md) for provider fixtures. In site/added.mjs, keep the original inclusion timestamp when editing existing terms. Record a new row's first inclusion with an explicit offset. New rules for age, market and renewal in discovery.mjs require primary evidence. For translations keep every locale.mjs row in the same language order. Verify a phone width and one desktop width, and attach a redacted image if helpful. Avoid commitments to perks or approvals.

## 提交前

- 说明用户遇到的问题、改动范围及实际运行的检查。每次 PR 只解决一个问题。
- 不提交密钥、真实通知地址、带追踪参数的链接或本机状态。无需为验证而购买会员。
- 针对桌面和窄屏验证影响到的界面。新增数据源要验证异常时不会把整段历史当作新活动。
- 欢迎标明使用的 AI 辅助工具。提交者需确认实际内容和许可。

[社区与任务 · Community](COMMUNITY.md) · [行为准则 · Conduct](CODE_OF_CONDUCT.md) · [安全报告 · Security](SECURITY.md)
