# BBL Runs Battle

A mobile-friendly, installable website that compares batting runs for two groups across BBL 2026/27.

## Important data limits

- Uses OpenCricket's free Starter API plan.
- Starter currently allows 1,000 requests/month and 10 requests/minute.
- Match summaries and completed scorecards are available on Starter; live scores and ball-by-ball are not.
- The provider's published BBL coverage currently lists seasons only through 2025/26. The app requests `2026/27` and clearly reports when that season is not yet available from the provider.
- Initial sync is rate-limited to batches of up to 8 scorecards, with a 65-second wait between batches.
- Scorecards are saved in this browser's local storage. Clearing browser site data or switching devices clears that local cache.

## Deploy on Vercel

1. Put this folder in a new GitHub repository.
2. Sign in to Vercel and choose **Add New → Project**.
3. Import the GitHub repository. Framework preset: **Other**. Build command and output directory can be left blank.
4. In Vercel Project Settings → Environment Variables, add:
   - Name: `OPENCRICKET_API_KEY`
   - Value: your OpenCricket API key
   - Environment: Production (and Preview if you want)
5. Deploy. Open the generated website URL.
6. Press **Sync completed matches**. If the provider has not published 2026/27 BBL scorecards yet, the site will say so rather than showing invented numbers.
7. On Android Chrome, open the site menu and choose **Add to Home screen** / **Install app**.

## Local development

- Copy `.env.example` to `.env.local` and put your key in `OPENCRICKET_API_KEY`.
- Install the Vercel CLI, then run `npm run dev`.

## How runs are calculated

The app adds the `runs` value for each selected player in each non-super-over batting innings across completed BBL scorecards. Extras are not counted. Player matching uses the unique surname from each selected name, to accommodate scorecard names that use initials.

## Privacy

The API key is only read by serverless functions and is never sent to the browser. Do not commit `.env.local` or share your API key. The browser stores downloaded scorecards locally so it can recalculate totals without repeatedly calling the API.
