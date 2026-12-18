# Contributing · 贡献指南

Start with a reproducible example. Search for an existing issue or PR before opening one. Changes can be written in English or Chinese.

## Add an offer

1. Check the provider's official rules and redemption link. Note the region, eligibility, verification, renewal, usage limits, expiry and source timezone. No invite codes.
2. Add the offer to `catalog.mjs` with a stable ID and both languages. Use an explicit offset for a known deadline. Leave it null if no end date is published. Update the review date only after checking the terms.
3. Run `node scripts/guide.mjs` to refresh both `docs/offers.md` and `docs/offers-en.md`. Verify with `node scripts/guide.mjs --check`, then run `npm test` and `npm start`. Check the claim dialog, source URL and expiration filter. Never publish a screenshot containing a signed-in account.

To refresh the [GitHub Pages demo](https://k48561276-a11y.github.io/Perk-Radar/), run `npm run scan` and `npm run build -- --pages`. Inspect `dist/pages.html` and copy only that file to `docs/index.html`. Pages serves `main` from `/docs`. Keep the canonical URL, sitemap and ownership file scoped to this project path. The page is a static snapshot and sends no trial counts.

For the separate demo with aggregate counts, use `npm run build -- --demo` and serve `dist/demo.html` with the worker in `site/worker.mjs`. Both builds embed the catalog and the last scan's free models. They exclude announcement leads and diagnostics. Keep environment files and local scan state out of both deployments.

## Add a feed

Use a public HTTPS feed with a small response and follow its access terms. Add a parser and offline fixtures for normal, malformed, empty and duplicated results. Limit outbound links to the publisher. Headlines are only candidates until the terms are reviewed.

## 提交前

- 说明用户遇到的问题、改动范围及实际运行的检查。每次 PR 只解决一个问题。
- 不提交密钥、真实通知地址、带追踪参数的链接或本机状态。无需为验证而购买会员。
- 针对桌面和窄屏验证影响到的界面。新增数据源要验证异常时不会把整段历史当作新活动。
- 欢迎标明使用的 AI 辅助工具。提交者需确认实际内容和许可。
