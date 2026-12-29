# APEXJOURNAL

A private, browser-based trading journal and performance dashboard.

## Features

- Record long and short trades
- Track profit/loss, win rate and average risk-to-reward
- Review trade history and filter by instrument or outcome
- View a cumulative P/L chart and outcome breakdown
- Review best/worst trade and profit factor
- Export-ready structure for future CSV functionality
- Responsive layout for desktop and mobile
- Stores journal entries locally in the browser using `localStorage`

## Run locally

No build tools are required.

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

## Publish with GitHub Pages

1. Push `index.html`, `style.css`, and `script.js` to the root of the `main` branch.
2. Open repository **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/(root)`.
5. Save and wait for the deployment to complete.

Your project page should then be available at:

`https://nmokone22-hub.github.io/APEXJOURNAL/`

## Privacy and data

Trade entries are stored in the browser's local storage on the device and browser where they were entered. They are not automatically synced to GitHub or another device. Clearing browser data may remove the journal, so export/backup functionality should be added before using it for important records.

## Important

APEXJOURNAL is a record-keeping and educational tool. It does not provide investment advice, trading signals, or execute trades.

## License

MIT. See [LICENSE](LICENSE).
