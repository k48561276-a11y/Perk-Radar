# Perk Radar · Find AI credits and free models

An open offer loses its claim link when its listed deadline passes. With local monitoring enabled, the dialog also refreshes its terms and URL when a scan changes them. If the offer disappears from a scan, its link stays hidden until it returns.

[中文说明](../README.md) · [Download the offline demo](https://github.com/k48561276-a11y/Perk-Radar/raw/refs/heads/main/docs/Perk-Radar.zip) · [Report an offer](https://github.com/k48561276-a11y/Perk-Radar/issues/new?template=offer.yml)

**[Open the demo](https://k48561276-a11y.github.io/Perk-Radar/)** and choose **English** from the language selector. Try searching for a provider, filtering by requirement and bookmarking a result. Open a row to see eligibility and the official link. For offline use, unzip the download and open **Perk-Radar.html**. Both versions show a snapshot and keep bookmarks in your browser. Run the tracker locally for hourly updates.

Can you find Cloudflare, bookmark it and find it again in **Saved**? [Tell us how it went](https://github.com/k48561276-a11y/Perk-Radar/issues/1). On mobile, browse the offers in [English](offers-en.md) or [Chinese](offers.md) without a download. [Release downloads](https://github.com/k48561276-a11y/Perk-Radar/releases) include checksums for the demo.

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

By default, notifications go to your terminal. Copy `.env.example` to `.env` locally and set either a WeCom bot webhook or SMTP credentials and recipient. Restart the service. New matches and reminders within 48 hours of expiry are sent to configured channels. Failed deliveries are queued locally. Do not publish credentials or your `.state` directory.

[Choose a starter issue](https://github.com/k48561276-a11y/Perk-Radar/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22), [open your first PR](../CONTRIBUTING.md#first-pr) or [send feedback about the web demo](https://github.com/k48561276-a11y/Perk-Radar/issues/new?template=feedback.yml). If the tracker helped, consider starring the repository so you can find it again.
