# Perk Radar · AI credits, student discounts and subscriptions

[![Perk Radar](docs/cover.png)](https://k48561276-a11y.github.io/Perk-Radar/en/)

[![Checks](https://github.com/k48561276-a11y/Perk-Radar/actions/workflows/checks.yml/badge.svg)](https://github.com/k48561276-a11y/Perk-Radar/actions)
[中文](README.md) · [Open the dashboard](https://k48561276-a11y.github.io/Perk-Radar/en/) · [Offline ZIP](https://k48561276-a11y.github.io/Perk-Radar/Perk-Radar.zip) · [RSS](https://k48561276-a11y.github.io/Perk-Radar/feed.xml) · [Discuss](https://github.com/k48561276-a11y/Perk-Radar/discussions)

Compare a student plan, a developer credit and a paid trial without signing in. Each reviewed listing links to its provider. Search for Cloudflare, save the result, then open **Saved** to check the source and generate a QR card on your own device.

Try [Gemini Agent](https://k48561276-a11y.github.io/Perk-Radar/en/offers/gemini-agent/) to see the rollout countries and age requirement. The region filter shows only listings that explicitly cover the selected market. Clear it to include offers with unspecified coverage.

[Qiniu Conatus Free](https://k48561276-a11y.github.io/Perk-Radar/en/offers/qiniu-conatus/) requires identity verification. The API list covers callable services. For in-app credits such as Leonardo.Ai’s daily allowance, browse all offers. Markets are sorted in your selected language. The [Chromebook Plus trial](https://k48561276-a11y.github.io/Perk-Radar/en/offers/chromebook-ai-pro/) lists 38 markets. Check device eligibility and monthly renewal before claiming.

Compare [international WorkBuddy check-ins](https://k48561276-a11y.github.io/Perk-Radar/en/offers/workbuddy-checkin/) on desktop with the [monthly China allowance](https://k48561276-a11y.github.io/Perk-Radar/en/offers/workbuddy-free/). For the [US Adobe reward](https://k48561276-a11y.github.io/Perk-Radar/en/offers/chatgpt-adobe/), eligible ChatGPT subscribers must accept the offer before installing or connecting the plugin.

Compare coding trials before you enter payment details. [Zed Pro](https://k48561276-a11y.github.io/Perk-Radar/en/offers/zed-pro-trial/) requires no card and ends after US$5 of usage or 14 days. [Kiro Pro](https://k48561276-a11y.github.io/Perk-Radar/en/offers/kiro-pro-trial/) requires a card and starts billing on the first of next month. Students can check [school eligibility](https://k48561276-a11y.github.io/Perk-Radar/en/offers/kiro-student/) before upgrading.

Open [a shared offer](https://k48561276-a11y.github.io/Perk-Radar/en/?offer=leonardo-daily). Close the details and reload to return to the list, or open another offer and copy the updated address. For links that work on other devices, use the public dashboard.

![Search, save and share a listing](docs/walkthrough.gif)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fk48561276-a11y%2FPerk-Radar) · [Docker and Pages](DEPLOY.md) · [Public data & adapters](API.md) · [Roadmap](ROADMAP.md) · [Changes](CHANGELOG.md)

## What the rankings mean

Reviewed offers are ordered by first inclusion, then by English name. API, student and developer views narrow this list. **Ending first** orders the next seven days by deadline. The daily digest covers new entries today in Beijing plus deadlines within 24 hours. The personal chart counts deliberate opens on this browser over the last seven Beijing dates. You can export or clear it. Nothing needs to be starred, purchased or shared to browse.

## FAQ

**Is this a live global feed?** The web and offline builds are snapshots. Run the Node service for hourly checks. Eligibility, availability and final charges depend on the provider. An unverified field is unknown. A market tag is not a guarantee.

**What is localised?** Choose from eight interface languages. Source terms stay in Chinese or English. Select your time zone and an optional display currency. Conversions of explicit USD and CNY amounts use a dated [ECB reference](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html) for up to seven days.

## Alerts and privacy

The tracker compares each offer with its previous terms. Date-only reviews stay silent. If an update and the first reminder for the final 48 hours fall in the same scan, one notification covers both. Different offers sharing a URL still alert separately. Keep your local state on upgrade.

Deadlines default to Beijing time (UTC+8). Change the time zone in the market menu. A date without a time runs through the day. A timed promotion disappears at its cutoff. For example, 10:00 GMT appears as 18:00 in the guide and the dashboard.

GitHub Pages, the offline archive and the local server send no trial counts. The [alternate demo](https://perk-radar.k48561276.chatgpt.site) uses [daily aggregates](https://perk-radar.k48561276.chatgpt.site/stats.json) for visible tab sessions and trial interactions. A local timestamp limits interaction counting to once in 14 days per browser. Clearing storage or switching devices changes these estimates. The counter keeps no IP addresses, user IDs, bookmarks or search text. It honors Do Not Track and Global Privacy Control.

## Run the hourly tracker

Use Node.js 24, or 22.13+.

```sh
git clone https://github.com/k48561276-a11y/Perk-Radar.git
cd Perk-Radar
npm ci
npm start
```

Open [the dashboard](http://127.0.0.1:4173/) and select **English**. Keep the process running on an online machine. You can close the browser. For a one-time check use `npm run scan`. To export your own snapshot run `npm run build` after scanning and open `dist/index.html`.

## What gets tracked?

- Reviewed offers link to the provider. Check regional availability, verification, overage and renewal terms before claiming. This tool does not register accounts or redeem benefits.
- OpenRouter and Kilo Gateway require zero input, output and listed request fees. Kilo also lists Auto Free, a router. [Vercel AI Gateway](https://ai-gateway.vercel.sh/v1/models) lists language and evaluation models here only if all reported prices are zero. Each provider route is listed separately. Check the exact model ID, limits and add-on fees. Some providers retain inputs and outputs. Avoid sensitive data.
- Search for `Decisions API` to find classification and scoring models from the [OpenRouter Decisions catalog](https://openrouter.ai/api/v1/models?output_modalities=decisions). These models use the [Decisions API](https://openrouter.ai/blog/decisions-api-v1/) and return structured judgments. For chat, check the supported outputs on the model page.
- The first successful scan of a new source sets a baseline. A failed provider is hidden until the next successful scan. A listing that disappears and later returns will trigger a new alert.
- News feeds include OpenAI, Google Gemini, Anthropic, GitHub Changelog, Vercel, Qoder and Qwen Work. Headline matches appear as leads under **Sources** after the first successful scan. They may be false positives.
- The dashboard hides expired offers. Time zones can be changed in the market menu. **Next 7 days** sorts by expiry. Bookmarks and language sync across tabs on the same site in one browser. With storage blocked, changes last only on the current page. Nothing syncs across devices.

## Notifications and privacy

By default, notifications go to your terminal. Copy `.env.example` to `.env` locally and set a WeCom bot, an HTTPS JSON webhook or SMTP credentials and recipient. Restart the service. New matches and reminders within 48 hours of expiry are sent to configured channels. Failed deliveries are queued locally. Do not publish credentials or your `.state` directory.

[Choose a starter issue](https://github.com/k48561276-a11y/Perk-Radar/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22), [open your first PR](CONTRIBUTING.md#first-pr) or [send feedback about the web demo](https://github.com/k48561276-a11y/Perk-Radar/issues/new?template=feedback.yml). If the tracker helped, consider starring the repository so you can find it again.

## Contribute

Thanks to [ADAMAMZAR](https://github.com/ADAMAMZAR) for [testing the Los Angeles spring clock change](https://github.com/k48561276-a11y/Perk-Radar/pull/12). Read the [community guide and contributor credits](COMMUNITY.md), [conduct policy](CODE_OF_CONDUCT.md) and [security policy](SECURITY.md). The project uses [GPL v2](LICENSE). See the [architecture](README.md#架构) and [contributors](https://github.com/k48561276-a11y/Perk-Radar/graphs/contributors).
