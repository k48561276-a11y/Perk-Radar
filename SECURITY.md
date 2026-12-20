# Security · 安全政策

Security fixes target the latest main branch. Check [releases](https://github.com/k48561276-a11y/Perk-Radar/releases) before upgrading and back up private state locally. Rotate any exposed credential at its provider immediately.

**Do not put exploits, keys, webhook URLs, unredacted logs, screenshots with accounts or personal data in an issue.** If GitHub shows **Report a vulnerability** in the [Security tab](https://github.com/k48561276-a11y/Perk-Radar/security), use that private form. Otherwise open an issue titled “Private reporting channel requested” with no technical details. Wait for a private channel before sharing a minimal reproduction, affected version or impact. Only test systems you own.

请勿公开漏洞细节、账号、Webhook 或密钥。先在安全页面寻找私密报告入口。若该入口不可用，请仅发出建立私密渠道的请求。凭据如已泄漏，应立即撤销并更换。维护者确认影响范围后，将修复及升级说明列入发布记录。

Run the local service on loopback. Never serve the repository root, .env or .state as a static site. A public preview must contain only curated content, sanitised model listings and public sources. Subscribe only to endpoints you control. The local RSS feed includes unconfirmed headlines.
