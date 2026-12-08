# Fragile Republic

A self-contained, dark-mode political and counter-insurgency strategy simulator. Govern the fictional post-authoritarian Republic of Valdoria for **180 monthly ticks, January 1995 through December 2009**.

The setting draws on the institutional and regional challenges of 1990s transitions in Eastern Europe, Latin America, and Sub-Saharan Africa. Valdoria, its communities, and its geography are fictional; demographic identities do not determine insurgent recruitment.

## Play

Open **`index.html`** in a modern browser. Everything—HTML, CSS, SVG, and JavaScript—is in that file. No API key, network connection, dependencies, or build step is required.

For a local or Arena preview:

```sh
python -m http.server 3000 --bind 0.0.0.0
```

Open the port-3000 preview, or `http://localhost:3000` when running on your own machine.

### First steps

1. The campaign begins **paused**. Inspect the treasury and national economy.
2. Click any of the **12 regions** on the SVG map. Its terrain, demographics, population, and five local indicators appear in Regional Intelligence. Keyboard users can focus regions, use arrow keys, and press Enter/Space. A quick region selector is also available on small screens.
3. Your selected region becomes the starting point for **new** initiatives. It does not redirect existing work.
4. Choose a category in the **Initiatives Tree**, inspect effects and prerequisites, and fund an initiative.
5. Press **1×**, **2×**, or **→|** to process the next month. Benefits arrive over time, not at approval.
6. Use the **Field manual** in the header for the full rules. Export before taking a break between annual autosaves.

### Time controls

- **Pause:** freezes the simulation.
- **1×:** one monthly tick every four seconds.
- **2×:** one monthly tick every two seconds.
- **→|:** pauses and processes exactly one month.
- Opening a dialog, loading/importing a save, or hiding the tab pauses the simulation. There is no offline time catch-up.
- The initial display is January 1995, month 001. The first tick settles January and advances the display to February. The 180th tick settles December 2009 and concludes the mandate; the ending remains labelled December 2009.

## The country

The 12 regions contain **28.5 million** people across dense metropolitan areas, factory towns, agricultural districts, forests, mountains, river transport corridors, oil-producing wetlands, and a trafficking frontier:

- Northvale Uplands
- Industrial Rustbelt
- Lake District
- Ethnic Borderlands
- Agrarian Heartland
- Capital Metropolis
- Central Riverlands
- Ashen Highlands
- Cedar Savannah
- Port Azure
- Oil-Rich Coast
- Smuggling Frontier

Each tracks Population Support, Government Control, Economic Development, Regional Grievance, and Insurgent Strength on 0–100 scales. National assessments are **population-weighted**, not simple regional averages. All five indicators can be selected as map overlays. Values are clamped to their valid range.

Grievance, weak control, low public support, and insurgent spillover across shared borders sustain recruitment. Insurgent activity undermines control and development; inflation, corruption, and insecure daily life erode trust. Civilian services, representation, justice, and accountable security provide complementary responses.

## Economic engine

- **Treasury ($M):** upfront initiative costs are deducted immediately. Every monthly tick settles tax revenue, operating expenditure, policy upkeep, and corruption losses.
- **Monthly revenue:** increases with regional economic development and government control. Controlled oil production contributes additional revenue.
- **Monthly expenditure:** base operating costs plus permanent initiative upkeep and corruption leakage. The header displays projected next-month totals and balance, not historical cash flow.
- **Inflation:** funding an initiative increases prices. Each additional purchase within a rolling three-month window adds a larger inflation spike; prices also raise later purchase costs. Inflation cools gradually unless fiscal stress persists.
- **Corruption:** diverts a share of revenue, fuels grievance, and reduces the efficiency of local policy benefits. Independent audit bodies, courts, media protections, and professional oversight lower it gradually. A fully rolled-out audit office continues to deter corruption each month.
- **Negative treasury:** policy benefits fall to 65% and inflation pressure rises. Scheduled construction still progresses, existing upkeep remains due, and unaffordable new purchases are blocked.
- **Institutions:** political reforms and civilian security oversight build a separate 0–100 measure of accountability and capacity.

## Initiatives Tree

There are **18 one-time mandates**, six in each tab:

| Civilian & Infrastructure | Political & Institutional | Security & Counter-Insurgency |
| --- | --- | --- |
| Clean water networks | Independent audit office | Community policing |
| Primary healthcare | Independent regional courts | Security force logistics |
| Provincial road network | Elected regional councils | Professional armed forces |
| Schools & teacher corps | Free press guarantees | Negotiated disarmament |
| Reliable power grid | Land & revenue settlement | Accountable border service |
| Local enterprise grants | Constitutional elections | Veteran reintegration |

Each has an upfront price, permanent monthly upkeep, local/global effects, and a **6–18 month national rollout**. Each local installation takes six months; longer national programmes stagger regional start dates outward from the priority region using map adjacency. A six-month national mandate installs in all regions concurrently. Monthly effects correspond to incremental local progress, with corruption and fiscal stress reducing delivery efficiency.

Progress, regional coverage, full nominal benefits, costs, and prerequisites are visible in the cards. Descendant initiatives unlock only when their prerequisites finish nationwide. Completed services keep their staffing/maintenance budget. Duplicate purchases and overspending are blocked.

## Mandate and endings

A successful long-term renewal requires national control ≥ 70%, support ≥ 65%, development ≥ 55, insurgency < 15%, and institutional strength ≥ 60 when the 180th month completes. Other full-length endings distinguish survival from an unfinished transition.

The campaign can end early if:

- National control remains **below 20% for six consecutive months**: state fragmentation.
- Treasury remains **below −$100M for three consecutive months**: fiscal collapse.

The final report pauses all time controls and leaves the map and campaign record available for inspection/export.

## Saving and privacy

- **Annual autosave:** the initial January 1995 state, then the start of each subsequent January, plus any campaign ending. A banner/footer indicates save status.
- **Export JSON:** downloads the exact current campaign, including region stats, projects, budget, recent purchase pressure, deterministic random seed, and history. It works between annual autosaves.
- **Import JSON:** choose a file or paste JSON. Saves are limited to 500 KB, version-checked, and validated for regions, finite numeric ranges, project identifiers, prerequisites, dates, and outcomes **before** replacing your game. A successful import is paused and becomes the new local checkpoint.
- Unknown imported fields are discarded; journal text is escaped before rendering. Bad JSON and invalid saves do not change the active campaign.
- Local storage can be disabled or full. The game remains playable and explains when export is needed. Old game versions have a different save format and storage key.
- No external assets, tracking, remote scripts, API calls, or credentials. Everything stays in your browser unless you export/share a save.

## Tests

Node.js 18+; no test dependencies:

```sh
node --test tests/game.test.cjs
```

The tests cover script syntax, map connectivity and demographics, weighted metrics, all initiative durations, gradual delivery, fixed priority regions, prerequisites and purchase guards, inflation pacing, revenue/upkeep/corruption, annual checkpoints, full 180-month campaigns, all collapse rules, insurgent spillover, deterministic restoration, strict import validation, and inert imported text.

Desktop/mobile Chromium checks also exercise all SVG regions, keyboard activation, overlays, funding, 1×/2×/pause/step with a virtual clock, native JSON download/file import, invalid-import isolation, January autosave/reload, corrupt storage, dialogs, and viewport widths from 320 to 1440 pixels.
