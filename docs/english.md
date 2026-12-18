# Perk Radar · Find AI credits and free models

An open offer loses its claim link when its listed deadline passes. With local monitoring enabled, the dialog also refreshes its terms and URL when a scan changes them. If the offer disappears from a scan, its link stays hidden until it returns.

[中文说明](../README.md) · [Download the offline demo](https://github.com/k48561276-a11y/Perk-Radar/raw/refs/heads/main/docs/Perk-Radar.zip) · [Report an offer](https://github.com/k48561276-a11y/Perk-Radar/issues/new?template=offer.yml)

**[Open the demo](https://k48561276-a11y.github.io/Perk-Radar/)** and choose **EN** at the top right. Try searching for a provider, filtering by requirement and bookmarking a result. Open a row to see eligibility and the official link. For offline use, unzip the download and open **Perk-Radar.html**. Both versions show a snapshot and keep bookmarks in your browser. Run the tracker locally for hourly updates.

Can you find Cloudflare, bookmark it and find it again in **Saved**? [Tell us how it went](https://github.com/k48561276-a11y/Perk-Radar/issues/1). On mobile, browse the offers in [English](offers-en.md) or [Chinese](offers.md) without a download. [Release downloads](https://github.com/k48561276-a11y/Perk-Radar/releases) include checksums for the demo.

## Alerts and privacy

Version 1.0.1 compares the latest offer terms with the previous scan. Date-only reviews stay silent. Keep your local state on upgrade. Previously seen entries receive a new baseline because the earlier format stored only review dates.

GitHub Pages, the offline archive and the local server send no trial counts. The [alternate demo](https://perk-radar.k48561276.chatgpt.site) uses [daily aggregates](https://perk-radar.k48561276.chatgpt.site/stats.json) for visible tab sessions and trial interactions. A local timestamp limits interaction counting to once in 14 days per browser. Clearing storage or switching devices changes these estimates. The counter keeps no IP addresses, user IDs, bookmarks or search text. It honors Do Not Track and Global Privacy Control.

## Run the hourly tracker

Use Node.js 24, or 22.13+.

```sh
git clone https://github.com/k48561276-a11y/Perk-Radar.git
cd Perk-Radar
npm ci
npm start
```

Open [the dashboard](http://127.0.0.1:4173/) and select **EN**. Keep the process running on an online machine. You can close the browser. For a one-time check use `npm run scan`. To export your own snapshot run `npm run build` after scanning and open `dist/index.html`.

## What gets tracked?

- Reviewed offers link to the provider. Check regional availability, verification, overage and renewal terms before claiming. This tool does not register accounts or redeem benefits.
- Free model entries come from OpenRouter and Kilo Gateway. Both require zero text input, output and listed request fees. Use the exact free model ID shown in the details. Kilo also lists Auto Free, a router. Avoid sensitive prompts. A failed provider is hidden until its next successful scan. Rate limits, provider availability and optional add-ons may change.
- News feeds include OpenAI, Google Gemini, Anthropic, GitHub Changelog, Vercel, Qoder and Qwen Work. Headline matches appear as leads under **Sources** after the first successful scan. They may be false positives.
- The dashboard hides expired offers. Times use UTC+8 for deadlines. **Next 7 days** sorts by expiry. Bookmarks stay in your browser.

## Notifications and privacy

By default, notifications go to your terminal. Copy `.env.example` to `.env` locally and set either a WeCom bot webhook or SMTP credentials and recipient. Restart the service. New matches and reminders within 48 hours of expiry are sent to configured channels. Failed deliveries are queued locally. Do not publish credentials or your `.state` directory.

[Choose a starter issue](https://github.com/k48561276-a11y/Perk-Radar/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22), [open your first PR](../CONTRIBUTING.md#first-pr) or [send feedback about the web demo](https://github.com/k48561276-a11y/Perk-Radar/issues/new?template=feedback.yml). If the tracker helped, consider starring the repository so you can find it again.
