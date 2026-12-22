# Thread storefront prototype

React + Vite fashion storefront demo.

## Run locally

1. Install Node.js 20 or newer.
2. In this folder, run `npm install`.
3. (Optional) Copy `.env.example` to `.env` and set `OPENAI_API_KEY` to enable Ada’s AI answers. Keep the key private and out of GitHub.
4. Run `npm run dev:full` and open the local address printed by Vite.

`npm run dev:full` starts the React/Vite site and a built-in Node API. Saved looks, fit profiles, order history, and fit feedback are stored in `.data/store.json` for each browser profile. The UI also keeps a local browser copy so the storefront remains usable when the API is offline. `npm run build` creates the production site; run `npm run start` to serve the built site and API together.

## Deploy to Vercel

Import this repository in Vercel and use the project root as the root directory. Set the Production Branch to `codex/thread-storefront`.
 The included `vercel.json` builds the Vite site and keeps React Router routes working; `api/ada.mjs` serves Ada as a server-side Vercel Function. In the Vercel project settings, add `OPENAI_API_KEY` under Environment Variables for Preview and Production, then redeploy. Optionally set `OPENAI_MODEL`; the default is `gpt-6.3-astra`. Do not put the key in frontend code or commit it. The Vercel API function currently uses in-memory request throttling, and demo store persistence remains browser-local.

Ada uses the OpenAI Responses API from the server when `OPENAI_API_KEY` is set. It receives the user’s chat and the sample product catalog; profile measurements and saved orders are not sent. Web search is enabled only when the user asks for current or web-based information. Without a key, Ada uses the built-in local Thread helper.

Fit recommendations use the measurements entered in the active profile and the product’s size chart. Comparable fit notes are calculated from submitted feedback in this local prototype; the app does not claim to have a real cross-shopper cohort.

This is a hackathon prototype: the product catalog, ratings, images, and delivery estimates are sample data. Checkout is simulated and does not collect payment. The local API demonstrates persistence and insights; it is not production hosting or real customer authentication. There is no retailer catalog, payment, delivery, or returns service connected because credentials and a data source were not supplied.

