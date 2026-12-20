# Deployment and maintenance · 部署与维护

| Mode | Build or launch | Output and limits |
| --- | --- | --- |
| Node 24 | `npm ci --ignore-scripts && npm start` | Hourly checks on http://127.0.0.1:4173/ while the computer stays online. |
| Static host | `npm run site && npm run check:site` | Publish only **dist/public**. No background checks or credentials. |
| Vercel | [Deploy a fork](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fk48561276-a11y%2FPerk-Radar) | Uses vercel.json. Review the plan, deployment URL and permissions before confirming. |
| Docker Compose | `docker compose up --build -d` | Compose 2.24+ with a persistent state volume. Stop with `docker compose down`. |
| Docker | `docker build -t perk-radar:local .` | Run the command below. Bind the host only to loopback. |

```sh
docker run --rm --name perk-radar -p 127.0.0.1:4173:4173 -v perk-state:/app/.state perk-radar:local
```

For notifications, add `--env-file .env` before the image. On a private Linux server, use Compose with restart enabled. Connect with an SSH tunnel such as `ssh -L 4173:127.0.0.1:4173 you@your-server` and browse localhost. Keep state, admin access and the live RSS feed private. The service rejects unexpected Host headers. Use the public static build for internet visitors.

## GitHub Pages

1. In a fork, set the build environment variable `SITE_URL=https://YOUR-USERNAME.github.io/Perk-Radar/` with the actual path. Configure it in your shell, including the trailing slash. In PowerShell use `$env:SITE_URL='https://YOUR-USERNAME.github.io/Perk-Radar/'`. On Vercel, the production hostname is used when no explicit override is set.
2. Run `npm ci --ignore-scripts`, then optionally `npm run scan` on a trusted machine for dynamic models. A build without state uses only the reviewed catalog. The offline ZIP in a fresh clone is the upstream snapshot until rebuilt.
3. Run the checks below and inspect the generated diff. Keep your own ownership verification files and remove the upstream ownership text file from your fork before publishing. Set **Settings → Pages → Deploy from a branch → main /docs**. For other hosts deploy dist/public. Project-level robots.txt is only effective when served at the origin root. A project under a shared subpath cannot control the host's crawler policy.
4. Verify a detail page, both languages, feed.xml, canonical URLs, sitemap and archive checksum after deployment. A successful build alone does not confirm indexing.

```sh
npm test
node scripts/guide.mjs
node scripts/guide.mjs --check
npm run build
npm run build -- --demo
npm run build -- --pages
python scripts/offline.py
node scripts/site.mjs
npm run check:site
node scripts/stage.mjs
node scripts/validate-site.mjs --docs
git diff --check
```

Python 3 is used only for the ZIP. Always build the current snapshot before packaging. The staging step is an explicit write to docs. Removed generated offer pages become non-indexed notices. Check for old fingerprinted JS and CSS bundles when preparing a release. Never copy .state, .env, unreviewed news or server logs. The alternate worker is a separate deployment with its own storage binding. Publishing Pages does not change it.

## Configuration · 环境变量

Copy .env.example to .env only on the local tracker. All receivers are opt-in. Keep the file outside web roots and access-restricted.

| Variable | Meaning |
| --- | --- |
| RADAR_PORT | 4173 by default. Use another local port if busy. |
| RADAR_CONTAINER | 1 binds all interfaces inside a container. Do not expose the host port publicly. |
| RADAR_SNAPSHOT_ONLY | 1 disables the polling schedule for local QA. |
| SITE_URL | Public HTTPS directory for static links and QR cards. Build commands read shell environment variables. |
| VERCEL_PROJECT_PRODUCTION_URL | Automatic hostname supplied by the hosting platform when available. |
| RADAR_WEBHOOK | HTTPS receiver for a JSON object with a text string. 2xx acknowledges delivery. Redirects are refused. |
| WECOM_WEBHOOK | Official WeCom group bot URL. |
| SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_TO | Optional SMTP receiver. Port 465 defaults to implicit TLS. Other ports require STARTTLS. |

## Release and rollback · 发布与回滚

Use a release branch. Update package and lockfile versions together, write RELEASE.md and update the **pinned version** in .github/workflows/checks.yml after checking the release diff. The workflow checks the repository ID, main ref, version and archive digest. Trigger the manual release only after a successful check of that exact commit. A normal push is not a version release. Existing tags and assets stay immutable. Test archive extraction, source links and SHA256SUMS.txt from the release. Never replace a published binary under the same version.

If a regression appears, record the first failing commit. Revert the merge on a new branch with `git revert -m 1 MERGE_SHA` for a merge commit, or `git revert COMMIT_SHA` for a single commit. Verify the regenerated site and open a PR. Check the Pages deployment. Publish a new patch for a release regression. Keep the previous release available. For self-hosting, stop the process before backing up .state and .env privately, and restore the matching build and state together. Never run two trackers against one state directory.

## Troubleshooting · 排查

- No new mail on a first scan is expected. Check connection status and the local clock. Look for a queued retry without sharing the queue. A failed provider disappears until recovery. Do not erase state to force alerts.
- A static site with no model rows needs a successful fresh scan before the build. Static pages do not poll. After a move, rebuild with the actual public URL.
- Host rejected, port busy or permission denied? Use localhost or 127.0.0.1 with the configured port, check volume ownership and run one instance. A stale scan lock expires after 30 minutes.
- 无法收到提醒时，先确认电脑持续联网、时钟正确、来源状态正常，再核对本地环境变量。首轮通常建立基线。临近截止提醒可能立即出现。网页演示不会发邮件。
