# Zodiac Almanac

This is a static website. Open `docs/index.html` in a modern browser to use it immediately. You can also serve that file at a domain. It contains the styles, JavaScript, astronomy calculations and 11 planet portraits.

## Local development

Use Node.js 22.15 or newer with npm. Tested with Node.js 24. There are no package dependencies to install. Run commands from the folder containing `package.json`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Opens a local server at `http://127.0.0.1:4173`. Refresh your browser after editing the source. |
| `npm test` | Tests the model and the local preview server. |
| `npm run build` | Rebuilds the ready-to-publish file in `docs/`. |
| `npm start` | Serves the built page on the same loopback address. |
| `npm run release` | Tests and builds, then writes a standalone HTML file, a hosting ZIP and a project ZIP to `releases/<version>/`. |

Use Ctrl+C to stop the server. Set the PORT environment variable to choose a different port. The preview server runs only on your computer. The deployed website needs a static file host with HTTPS.

## Publishing later

1. Keep the editable project folder. For GitHub Pages, put the contents of this folder at the repository root, with `package.json` and `docs/` side by side. Include the generated `docs/index.html` in updates.
2. In the repository’s Pages settings, choose **Deploy from a branch**, your publishing branch and **/docs**. Test the address provided by the host. No build workflow is required.
3. After you own a domain, verify it with the host. Add the custom domain in Pages, configure the DNS records specified for that site, then enable HTTPS once the certificate is ready. Test the plain domain and the www address. The app contains no hard-coded host name.
4. For another static host, use `docs` as the publish directory or extract the site ZIP directly into the web root. Only `index.html` is required. If the host supports builds, the command is `npm run build`.

GitHub’s instructions cover [publishing from a branch](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages). No repository, domain records, account settings or publishing workflows are included.

## Maintenance

- Edit `src/index.html` and the individual sections under `src/views/`. Use `src/styles/` for appearance.
- The activity list, prompts, voting rules and daily samples live in `src/model/planner.js`. The interface lives in `src/app/planner.js`. See `src/app/insights.js` for the extra ideas by planet.
- `src/model/` includes the timezone, position, birth, aspect and window calculations. `src/app/` manages views and interactions. The build combines these in the order listed in `scripts/build.mjs`.
- Planet portraits are local WebP files under `src/assets/`. Image and educational credits are preserved in the app. Astronomy Engine 2.1.19 by Don Cross includes its MIT license in `src/vendor/astronomy.browser.min.js`.
- Edit the source and rebuild. Direct edits to script text in the generated page can invalidate its security hashes. A host that injects scripts or modifies the HTML can cause similar problems.
- Increment the three-number version in `package.json` for each new release. Rebuilding the same version replaces that version’s local archives. The project ZIP includes source, tests, scripts, this guide and the built page. It excludes previous releases.

## Data and limits

The app has no database, login, analytics or network API. Birth entries stay in the current browser page. Clear the chart before handing the device to someone else. Printed or downloaded readings can contain personal placements. A host may still log ordinary page requests. Public links in the credits open only when selected.

The chart requires browser JavaScript. The downloaded page works offline. A hosted first visit requires internet access. Time zone rules come from the browser. The planner compares daily samples at Los Angeles time, including clock changes. Birth calculations require a recorded time and time zone for precise positions, and coordinates for rising and houses. The app withholds rising and houses at latitudes of 66° or higher in either hemisphere.

Astrological suggestions are symbolic prompts. The tests check logic and arithmetic. They cannot measure the likelihood of business success or personal events.

## Quick browser checks after changes

1. Set Aries, January 4, 2027 at 10 AM Los Angeles time. Pitch shows Review first and Business shows Try it.
2. Choose seven days, then a custom end date. January 10 should remain selected. Confirm the ideas section covers the same period.
3. Use the birth chart demo and plan with it. Change signs on the dashboard. Return to the planner to confirm sign-only mode. Clear the birth details.
4. Check the wheel, Connections, aspect windows and print preview. Try the final HTML offline at phone and desktop widths.
