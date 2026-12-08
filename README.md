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
6. Open **Domestic Affairs** below the map to review factions, cabinet conduct, and your institutional pillars. Council settlements are available every six months.
7. When a national election interrupts time, choose a campaign strategy. Closing the briefing lets you inspect the state, but does not bypass the election.
8. Use the **Field manual** in the header for the full rules. Export before taking a break between annual autosaves.

### Time controls

- **Pause:** freezes the simulation.
- **1×:** one monthly tick every four seconds.
- **2×:** one monthly tick every two seconds.
- **→|:** pauses and processes exactly one month.
- Opening a dialog, loading/importing a save, or hiding the tab pauses the simulation. There is no offline time catch-up.
- National elections interrupt the clock at months 48, 96, and 144 unless the timetable has been suspended or reset by a restored election.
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

## Domestic Affairs

### Five power blocs

Each faction has a public **Loyalty %**, **Influence %**, and a persistent fragmentation score:

1. Military High Command
2. Interior Ministry & Secret Police
3. State Oligarchs & Industrialists
4. Urban Reformists & Civil Society
5. Rural Traditionalists / Nationalist Populists

Influence is a shared pool that sums to 100%. Loyalty and influence respond to the economy, constitutional changes, emergency government, electoral tactics, and negotiated settlements. A faction with fragmentation ≥25 is visibly split: a dissident caucus withholds usable support while the parent faction retains influence.

**Coalition confidence** is influence-weighted loyalty discounted by factional splits. Below 35%, political gridlock reduces initiative delivery to 85%; this stacks with the existing fiscal-stress penalty. The map and economic simulation continue to operate.

### Regime Architecture

Four independent 0–100 pillars describe the effective political order:

- Election Integrity
- Press & Media Freedom
- Judicial Independence
- Regional Autonomy

Relevant existing initiatives strengthen these pillars **gradually during their regional rollout**. Council settlements also let you negotiate coalition compacts, patronage appointments, media rights, judicial tenure, decree powers, devolution, civilian oversight, military arbitration, and civilian restoration. One settlement can be approved every six months; each has an explicit treasury cost and visible public faction/pillar effects.

Classification is live and follows this priority:

| Government | Conditions |
| --- | --- |
| Military Junta | Military executive authority, or military influence ≥45% with Election Integrity <40 |
| Personalist Autocracy | Average pillar score <30, or elections <25 with press and judiciary both <35 |
| Federal Republic | Autonomy ≥70, elections ≥65, press ≥60, judiciary ≥60, and elections not suspended |
| Fragile Democracy | Elections ≥60, press ≥55, judiciary ≥55, and elections not suspended |
| Illiberal Hybrid Regime | Other institutional configurations |

### The four ministers

| Portfolio | Minister | Personal ideology |
| --- | --- | --- |
| Defense | Viktor Radan | Institutional conservative |
| Interior | Irena Vesk | Security-state paternalist |
| Finance | Mateo Serrat | Pragmatic market reformer |
| Foreign Affairs | Amara Ndlovu | Multilateral constitutionalist |

Each has **private, persistent personal loyalty** distinct from their faction's public loyalty. Campaign tactics and political settlements affect ministers differently. The UI shows ideology, statements, and qualitative conduct—not exact loyalty or numerical private deltas.

A private consultation costs $3M, improves personal cooperation, and can occur once per minister per twelve months. Disloyal Finance leadership obstructs tax receipts. A minister with low loyalty can leak a cabinet memorandum, undermining institutions and exposing factional disputes. A military faction with loyalty <20 and influence ≥30, supported by a Defense minister with loyalty <35 for three consecutive months, can carry out a **palace coup**. This creates a junta and suspends elections; it does not erase the campaign.

Military arbitration is also an explicit player choice. Restoring civilian command requires a junta, Military Loyalty ≥40, Judicial Independence ≥50, and the council settlement cost/cooldown. Restoring the election timetable is a separate decision. A fair election victory dissolves military executive authority as well.

### Four-year national elections

Normal election dates are **January 1999, January 2003, and January 2007** (months 48/96/144). A pending vote automatically pauses the simulation and blocks monthly ticks, new initiatives, consultations, and council settlements. Closing the modal does not bypass it; use **Choose campaign strategy** to reopen it.

Five strategies are available:

| Strategy | Official-vote adjustment | Direct campaign cost | Immediate political consequences |
| --- | --- | --- | --- |
| Free & fair elections | None | $0M | Stronger independent institutions and civic backing; possible lawful defeat |
| State-media bias | +6 points | $4M | Weaker media/elections, 2-month urban strike, +8 foreign condemnation |
| Opposition disqualifications | +14 points | $7M | Captured electoral courts, major faction splits, 6-month strike, +18 condemnation |
| Ballot stuffing | +26 points | $11M | Severe institutional damage and cabinet dissent, 12-month strike, +34 condemnation |
| State of Emergency | No vote | $3M | Indefinite suspension, continuing pillar erosion, 18-month strike, +42 condemnation |

The underlying support estimate depends on regional support, coalition confidence, development, corruption, inflation, and external condemnation. The modal previews the deterministic official share after manipulation. **Less than 50% ends your administration**, even if you tried to rig the count. A fair loss is recorded as a transfer of power, not state collapse. Electoral expenses can create a deficit; there is always a free option, so an empty treasury cannot deadlock an election.

Strikes affect the **Capital Metropolis, Industrial Rustbelt, and Port Azure**: lost production reduces revenue, while recurring local support/control losses and grievance increases persist through the strike. Striking regions are marked on the SVG map. Foreign condemnation reduces revenue, cabinet obstruction can add losses, and all political losses are shown in Domestic Affairs and the revenue forecast. Civic and other faction splits reduce coalition confidence beyond the direct electoral penalty.

Emergency rule sets the next election date to **none**, so months 96/144 do not silently trigger votes. It erodes all four pillars monthly and sustains foreign pressure even after the first strike ends. After six months, **Restore election timetable** calls an immediate election. A completed election starts a new 48-month term; resuming civilian command alone does not automatically schedule a vote. Emergency, faction, and cabinet consequences persist in saves.

## Mandate and endings

A successful long-term renewal requires national control ≥ 70%, support ≥ 65%, development ≥ 55, insurgency < 15%, institutional strength ≥60, and a Fragile Democracy or Federal Republic when the 180th month completes. Other full-length endings distinguish survival from an unfinished transition.

The campaign can end early if:

- National control remains **below 20% for six consecutive months**: state fragmentation.
- Treasury remains **below −$100M for three consecutive months**: fiscal collapse.
- The government receives **less than 50% of the official vote**: electoral defeat and transfer of power.

The final report pauses all time controls and leaves the map and campaign record available for inspection/export.

## Saving and privacy

- **Annual autosave:** the initial January 1995 state, then the start of each subsequent January, plus any campaign ending. Elections, timetable restoration, council settlements, and minister consultations also create checkpoints. A banner/footer indicates save status.
- **Export JSON:** downloads the exact current campaign, including region stats, projects, budget, recent purchase pressure, deterministic random seed, faction dynamics, cabinet loyalties, architecture, election state, and history. It works between annual autosaves.
- **Import JSON:** choose a file or paste JSON. Saves are limited to 500 KB, version-checked, and validated for regions, finite numeric ranges, project identifiers, prerequisites, dates, and outcomes **before** replacing your game. A successful import is paused and becomes the new local checkpoint.
- Unknown imported fields are discarded; journal text is escaped before rendering. Bad JSON and invalid saves do not change the active campaign.
- Local storage can be disabled or full. The game remains playable and explains when export is needed. Version-1 regional saves migrate automatically: economic and regional progress is retained, pillars are reconstructed from initiative coverage, and factions/ministers start at their baseline. No historical elections are fabricated. Earlier single-crisis games use an incompatible format. The current save schema is version 2.
- Cabinet loyalty is hidden **in the UI**, not encrypted. This is a client-side game; exported saves and browser developer tools contain its underlying state.
- No external assets, tracking, remote scripts, API calls, or credentials. Everything stays in your browser unless you export/share a save.

## Tests

Node.js 18+; no test dependencies:

```sh
node --test tests/game.test.cjs
```

The 41 dependency-free tests cover script syntax, map connectivity and demographics, weighted metrics, all initiative durations, gradual delivery, fixed priority regions, prerequisites and purchase guards, inflation pacing, revenue/upkeep/corruption, annual checkpoints, full 180-month campaigns, all collapse rules, insurgent spillover, deterministic restoration, strict import validation, inert imported text, regime classification, faction/influence bounds, coalition gridlock, private minister persistence, consultations/leaks, palace coups, all election strategies, exactly-once vote resolution, indefinite emergencies/restoration, electoral defeat, and version-1 save migration.

Desktop/mobile Chromium checks also exercise all SVG regions, keyboard activation, overlays, funding, 1×/2×/pause/step with a virtual clock, native JSON download/file import, invalid-import isolation, January autosave/reload, corrupt storage, dialogs, and viewport widths from 320 to 1440 pixels.

Domestic-affairs browser checks additionally exercise the complete council/cabinet UI, automatic election interruption, pending-election reloads, all five campaign choices, strike/split consequences, emergency rule across a missed cycle, timetable restoration, fair defeat, junta classification, and responsive political panels/election dialogs.
