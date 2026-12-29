# Zodiac Almanac

This is a static website. Open `docs/index.html` in a modern browser to use it immediately. You can also serve that file at a domain. It contains the styles, JavaScript, astronomy calculations and an embedded night landscape.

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

## Dashboard

The active interface lives in `src/index.html`, `src/styles/executive.css` and `src/app/executive.js`. Full almanac loads the original views from `src/views/full.html` and the original app modules. The two views share the selected sign and keep separate chart inputs in memory. Edit source and rebuild so the script hashes remain valid.

- Today starts with Aries. Choose a sign and any of eight local dates to see the outlook and life areas.
- Birth chart uses a recorded date, time and time zone. The chart sets the sign selector to the natal Sun. The selector controls Today and Compatibility independently of the saved chart. Birth details stay in memory until cleared or reloaded. No browser storage, analytics or network API is used.
- Opportunities opens the activity-by-day planner with Business outreach selected initially. Use Full almanac → Compatibility for matches and timed outlooks, or Pair signs to compare a specific pair.
- Plans cover rolling calendar periods. The year view covers the next twelve months. Compatibility compares Sun signs and optionally includes Mercury and Venus over the selected period.

`src/model/outlook.js` uses Astronomy Engine positions at local noon. Its symbolic scores emphasize conjunctions for focus, sextiles and trines for ease, and squares and oppositions for tension. The daily sign reference is the middle of the sign. Birth plans use natal planet positions. These are reflection prompts with no predictive or medical validity.

### Compatibility method

For sign-only suggestions, the app uses the two sextiles and two trines recognized as Ease by the catalog. Each candidate gets one link for each sign whose traditional domicile ruler is a primary day or night triplicity ruler of the other sign’s element. Both directions count. The highest count wins with all ties retained. This is a local interpretive convention, not a historical prediction formula or a measured probability. The element rulers come from [Table 1, OPA, September 2023](https://www.opaastrology.org/magazine/OPA-TEA-September-Equinox-2023.pdf#page=49). The opposite is six signs away, outside that candidate set.

No birth data or transits determine the featured signs. Optional date suggestions retain the original local-noon Mercury and Venus sampling, sign-distance weights and timed trine adjustment. The fixed suggestion cards and the other pairings together cover all twelve signs exactly once.

### Life areas and placement readings

The dashboard uses the same local-noon calculations for all eight cards. Business (Jupiter), happiness (Venus), money (Mercury) and health (Saturn) retain their previous weights. Life uses the Sun. Relationships average Mercury and Saturn for communication and commitments, love averages Venus and Mars for affection and initiative, and friendship averages Mercury and Jupiter for conversation and community. These choices are symbolic conventions used by this app.

| View | What the calculation uses |
| --- | --- |
| Today and the next seven days | Earth-centered planetary positions at device-local noon compared with 15° of the selected sign. This is a sign reference, never a guessed birth degree. The sky map’s city, time controls and reference stars do not affect these readings. |
| Birth chart, Today | The same sky compared with each corresponding planet’s measured birth longitude. The Moon is compared with that same natal target. |
| Birth chart, This month and This year | Every calendar day in the selected period, including elapsed days. Count the leading daily theme, show ties and the first longest consecutive run of each leading theme. The separate rolling plan retains its own timing. |
| Full almanac, Dashboard and Forecast | Ten bodies at the selected Los Angeles clock time, with topics based on whole-sign distance. Forecast uses a selected body or the sign’s traditional ruler. Its solar house topics count from the selected sign. |
| Full almanac, Birth chart | Recorded inputs support natal positions and transit comparisons by measured angles. Rising and houses also need usable coordinates. With unknown time it shows possible signs only. The planner uses its own three-planet votes and optional chart contacts. |

For each daily contribution, the angle scores favor 60°/120° for ease, 90°/180° for tension and 0° for focus. The planet supplies 65% and the Moon 35%. These broad weights are not exact aspect detections. See `src/model/life.js`, `src/model/outlook.js` and `src/app/life.js`.

The simple birth form requires an explicit date, time and zone. Repeated clock times require an offset choice. A sign-based outlook is available without those inputs. The planet-and-sign reflections in `src/app/placement-cards.js` use the calculated tropical sign, while traditional rulership comes from the catalog. They do not calculate compatibility or identify a partner.
