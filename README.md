# Currency Converter

A responsive currency converter built with Next.js, TypeScript and Tailwind CSS. It converts between more than 150 currencies using published reference rates from the [Frankfurter API](https://frankfurter.dev).

## Features

- Converts as you type, with input validation
- Swaps currencies in one click
- Shows the exchange rate and the date it was published
- Charts rate history over 1 month, 6 months, 1 year or 5 years
- Saves your last 8 conversions in the browser
- Light and dark mode
- Loading, error and empty states

Rates are reference rates, not real-time trading quotes.

## Run locally

Requires Node.js 22.18 or later. No environment variables are needed.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the unit tests |
| `npm run lint` | Check the code with ESLint |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

## Structure

| Folder | Contents |
| --- | --- |
| `app` | Page, layout and global styles |
| `components` | Interface components |
| `hooks` | Data loading and saved history |
| `lib` | API client, validation, formatting and tests |
| `public/flags` | Flag images |

## API requests

The browser calls Frankfurter directly, and only when the currency pair or chart period changes. Changing the amount reuses the loaded rate. Repeat requests are served from the browser cache for as long as the API's cache headers allow.

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import it at https://vercel.com/new.
3. Keep the detected Next.js settings and deploy.

## Credits

Exchange rates: [Frankfurter](https://frankfurter.dev). Flags: [flag-icons](https://github.com/lipis/flag-icons), MIT licensed.
