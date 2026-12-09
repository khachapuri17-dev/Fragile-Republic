# Fragile Republic

A self-contained, dark-mode political, counter-insurgency, and geopolitical strategy simulator with a live topographic war-room presentation. Govern the fictional post-authoritarian Republic of Valengrad for **180 monthly ticks, January 1995 through December 2009**.

The setting draws on the institutional and regional challenges of 1990s transitions in Eastern Europe, Latin America, and Sub-Saharan Africa. Valengrad, its communities, and its geography are fictional; demographic identities do not determine insurgent recruitment.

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
8. Open **Foreign Affairs** to choose an alignment, review signed bloc standings, and negotiate aid, loans, security contracts or counter-intelligence mandates. The top-of-page diplomatic banner links directly to it.
9. If the treasury crosses −$60M, resolve the mandatory IMF decision; closing its briefing does not bypass it.
10. Use **Peace & Reconciliation** to open secret talks, select terms, and fund actual implementation. Check the **Cabinet Crisis Desk** when a triggered dilemma pauses the clock.
11. Open **History & Legacy** in the footer for a provisional record, or from the final assessment for the historical verdict.
12. Use the **Field manual** in the header for the full rules. Export before taking a break between annual autosaves.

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

- Belovar
- Zavodsk
- Jezrava
- Terek
- Dornava
- Krasnograd
- Velimira
- Kharak
- Radomir
- Port Karavel
- Serebryansk
- Dravik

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

A private consultation costs $3M, improves personal cooperation, and can occur once per minister per twelve months. Disloyal Finance leadership obstructs tax receipts. A minister with low loyalty can leak a cabinet memorandum, undermining institutions and exposing factional disputes. Coups now use the hidden conspiracy and three-stage Coup Night systems below: there is no automatic junta transition from the old loyalty counter.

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

Strikes affect the **Krasnograd, Zavodsk, and Port Karavel**: lost production reduces revenue, while recurring local support/control losses and grievance increases persist through the strike. Striking regions are marked on the SVG map. Foreign condemnation reduces revenue, cabinet obstruction can add losses, and all political losses are shown in Domestic Affairs and the revenue forecast. Civic and other faction splits reduce coalition confidence beyond the direct electoral penalty.

Emergency rule sets the next election date to **none**, so months 96/144 do not silently trigger votes. It erodes all four pillars monthly and sustains foreign pressure even after the first strike ends. After six months, **Restore election timetable** calls an immediate election. A completed election starts a new 48-month term; resuming civilian command alone does not automatically schedule a vote. Emergency, faction, and cabinet consequences persist in saves.

## Coup conspiracies and Coup Night

This is a fictional, strategic political abstraction, not a reconstruction of a real coup or a tactical guide.

### Hidden conspiracy phase

Military High Command **or** Interior/Secret Police loyalty below **30%**, with faction influence **at least 20%**, can initiate a conspiracy. Progress depends on the depth of disloyalty, influence, and cabinet complicity. It recedes when the faction loses influence or regains sufficient loyalty. A brief dip below the threshold does not guarantee a coup.

There is **no public conspiracy percentage or countdown**. Instead the Security Council receives dated intelligence reports: unusual troop/security movements, leaked officer memoranda or Interior directives, and unresolved ministerial resignations. Reports are evidence, not a guarantee that a plot has ended. Their underlying state persists in saves.

One intelligence response can be approved every **two months**, directed at either network:

| Response | Cost | Main trade-off |
| --- | --- | --- |
| Preemptive command purge | $6M | Disrupts the plot but reduces target loyalty, readiness, and judicial/media safeguards; increases factional fragmentation |
| Retention/defense budget | $14M | Improves loyalty and private cooperation, but empowers the faction, raises corruption, and adds permanent $0.2M/month upkeep |
| Rally constitutional loyalists | Free | More effective with public support ≥55%; weak backing below 35% exposes civilians to harm |
| Independent civilian inquiry | $4M | A more limited disruption that strengthens courts/media instead of suspending safeguards |

### Three stages of Coup Night

A mature conspiracy triggers **Coup Night** and freezes monthly ticks, new investments, cabinet settlements, elections, and deployment orders. Closing the modal permits inspection, not bypass. The active crisis reopens after reload/import; each choice is checkpointed.

1. **Legitimacy:** seek constitutional solidarity, rely on the Interior command, or open mediation. Relying on Interior during an Interior-led putsch is an explicitly adverse choice.
2. **Allegiances:** offer a cross-party pact, fund the loyalist public payroll, or concede temporary security supervision.
3. **Dawn:** assert civilian government, accept a security settlement, or preserve a provincial government after the loss of the capital.

The crisis tracks public assessments of civilian authority, loyalist capacity, putsch initiative, negotiation channels, and civilian danger. Public support, institutions, coalition confidence, and the readiness/command loyalty of formations already in the capital shape the starting balance. Final requirements and costs are visible before selection. There is always a zero-cost path even when the treasury is negative.

Four outcomes are possible:

- **Civilian continuity:** authority and loyalist capacity overcome the putsch. The administration survives, but dissident remnants can organise in alienated provinces.
- **Security tutelage:** sufficient negotiation (or a close authority balance) saves the administration under a military council or Interior directorate. Elections are suspended; institutional concessions persist.
- **Provincial civil war:** with national control ≥35%, preserve a constitutional government outside the capital. Coup Loyalist Remnants seize the capital, the treasury suffers, and competing regional wars continue.
- **Overthrow:** only after all three decisions, an unsuccessful attempt to retain power ends the administration at dawn.

Civilian danger produces lasting harm/grievance. A resolved coup has a twelve-month cooldown before a new plot can mature. Remnants spawn only where political exclusion and weak control make organisation plausible; defeating a coup does not automatically create rebels in a settled, fully controlled province. If an election and a coup begin together, **Coup Night takes priority**, and a surviving civilian government must still resolve the pending vote.

## Multi-sided civil war and regional deployments

### Competing movements, not a generic rebel pool

| Movement | Political character | Sources of persistence / accommodation |
| --- | --- | --- |
| Mountain Separatist Front (MSF) | Regional separatism | Exclusion and weak upland administration; meaningful regional autonomy reduces strength |
| Agrarian Liberation Guerrillas (ALG) | Marxist agrarian insurgency | Land/income grievances and weak services; lower grievance and development reduce strength |
| Coup Loyalist Remnants (CLR) | Authoritarian restoration | Dissident military/security networks following a fractured coup; stronger command loyalty undermines recruitment |

Every region stores separate strength for all three movements. Its existing **Insurgent Strength** indicator is their sum, clamped to 100—not an additional hidden pool. Small starting numbers represent latent networks; organised fronts expand where high grievance and low control create an opening. Region/terrain and institutional grievances matter; ethnic identity is not an insurgency rule.

The monthly simulation supports:

- Seeded **ambushes** on supply/civilian transport routes, reducing readiness or commerce and local trust.
- **Parallel taxation**, which diverts public revenue and raises grievance.
- **Capital capture** when a dominant movement is sufficiently strong and government control collapses. Captured administrations reduce tax receipts and local authority.
- **Adjacent-province spread**, conditioned on local grievance and control, not teleportation across the map.
- **Clashes between movements** competing in the same region, with losses on both sides and civilian costs.
- Return of civil administration after effective protection or a sufficiently strong political settlement.

Select **Civil-war fronts** in the map overlay. Colours identify governments/movements/militias; dashed borders mark regional capitals outside civilian government control. The inspector shows local group strengths, capital ownership, civilian harm, and militia autonomy. The movement roster and expandable field ledger record attacks, levies, territorial changes, abuses, and militia patronage.

### Eight deployable formations

There are **three National Army divisions, two Interior formations, and three Local Militia networks**, initially in reserve. Choose an operational region (or click it on the map), then Deploy. The Security Council has its own **Advance one month** shortcut.

| Force | Mobilisation | Monthly committed upkeep | Trade-offs |
| --- | --- | --- | --- |
| National Army | $4M | $0.6M | Strongest formation; difficult terrain slows arrival and reduces effectiveness; command loyalty matters; combat risks collateral harm |
| Interior Paramilitaries | $3M | $0.4M | Rapid deployment; coercive operations risk human-rights abuses, distrust, erosion of judicial safeguards, and foreign condemnation |
| Local Militias | $1.5M | $0.16M | Cheap local protection, but persistent armed patronage can impose parallel taxes and become autonomous warlord rule |

Orders take **1–2 monthly ticks**. Moving formations cannot protect their old location. Readiness affects suppression and recovers in reserve; heavily depleted formations withdraw for reconstitution. There are no instantaneous redeployments, duplicate free armies, or unlimited units. Mobilisation requires funds; recalling a formation is free even in a deficit.

Civilian harm and militia autonomy are persistent 0–100 indices, not casualty counts. Recalls do **not** erase them. Independent courts reduce operational harm; functioning services, regional settlements, disarmament, and reintegration address recruitment and militia autonomy. Force commitments and retention guarantees appear in monthly expenditure; parallel taxes and lost-capital receipts appear in the Security Council's financial assessment.

## Geopolitics and foreign proxy interference

The **Western Democratic Bloc** and **Eastern Authoritarian Syndicate** are fictional competing great powers. Each has separate **Diplomatic Standing from −100 to +100**. The International Monetary Fund (IMF) is a separate lender. All lender terms, sanctions, monetary outcomes, and covert incidents are simplified game mechanics, not claims about real-world policy.

### Alignment, standing and economic leverage

Choose Western alignment, Eastern alignment, or non-alignment, with **six months between changes**. Aligning gives the selected patron +15 standing and the rival −18; returning to non-alignment gives both +5. Monthly standing gravitates toward targets determined by your effective regime, alignment and international condemnation. A democratic label must be earned through the existing institutional pillars; alignment alone does not manufacture democracy.

- **Democratization:** Fragile Democracies and Federal Republics develop Western relations. At Western standing ≥20, sanctions below 10%, and without Eastern alignment, accept a **$24M development grant once per twelve months**, with no repayment. At standing ≥30, sign a **$4M investment compact** lasting twelve months: $1.4M monthly receipts and gradual development. Backsliding, Eastern alignment, severe sanctions, or standing below 20 suspends investment benefits; the contract continues to run down.
- **Authoritarianism:** juntas, personalist autocracies, and indefinite electoral emergencies draw Western banking/trade restrictions. Sanctions ramp up over several months and can remove roughly **25–55% of gross receipts**. Democratic reforms gradually lift them. Sanctions are additional to existing political disruption, urban strikes, corruption and shadow taxation, not a renamed duplicate of those costs.
- **Eastern patronage:** with nonnegative Eastern standing, accept **$65M unconditional loans once per twelve months**. There are no electoral or constitutional conditions, but the debt is real. Invite **security advisors** for $5M plus $0.5M/month for twelve months: army suppression improves 20% and military loyalty rises 5, while judiciary falls 3 and Western standing falls 12. **Mercenaries** cost $8M plus $1.2M/month for six months in the selected map region; they suppress movements but accumulate civilian harm, grievance and corruption.
- **Debt service:** Eastern principal pays **0.4% interest + 0.6% principal monthly**; IMF principal pays **0.2% interest + 0.5% principal monthly**. Principal amortizes; interest is a separate expense. Security contracts expire; debts are not erased by changing alignment. All are visible in the financial dashboard and included in monthly expenditure.

### Proxy interference and counter-intelligence

Every four months, a hostile sponsor can attempt a shipment through a vulnerable border corridor (regions with at most three provincial neighbours, grievance ≥45 and control <65). Eastern networks may arm authoritarian remnants as democracy develops, or when Eastern standing falls below −30. A hostile Western Bloc can supply separatist/agrarian movements under authoritarian rule. An unreconciled province, not ethnicity, provides the recruitment opening. A fully controlled, low-grievance country cannot acquire an imported front from nowhere.

A successful convoy adds strength to the **existing named movement** in that province. Insurgent totals, adjacent spread, government deployments, taxation and capital capture use that same strength—there is no separate cosmetic proxy meter. Dated diplomatic cables identify sponsor, recipient and region.

Counter-intelligence has a shared **three-month decision cooldown** and targets one selected bloc:

| Operation | Cost | Result / risk |
| --- | --- | --- |
| Intercept weapons | $5M | Six-month interdiction screen; blocks that patron’s scheduled shipments and gathers evidence when a convoy is intercepted |
| Expose embassy networks | $3M | Requires and consumes intercepted-weapons evidence; twelve-month deterrent, target standing −18, rival +8 |
| Backchannel non-interference pact | $8M | Requires target standing ≥−40; twelve months without that patron’s shipments, target +10 and rival −6 |

A pact does **not** lift sanctions, forgive debt, remove already delivered weapons, or settle domestic grievances. Interdiction does not magically weaken unrelated local movements. Screens, pacts and evidence persist through save/reload and have explicit expiry/status displays.

### Mandatory IMF bailout crisis

At the end of a monthly tick, **treasury ≤−$60M** triggers an IMF ultimatum before the old automatic insolvency ending. The game pauses, checkpoints, and blocks time, initiatives, deployment, political commitments, diplomacy, and elections. You can close the modal to inspect/export, but must decide to continue. Both choices work with an empty or deeply negative treasury:

1. **IMF rescue and austerity:** receive at least **$160M**, or enough to leave $30M cash if the hole is larger, as repayable IMF principal. For **eighteen months**, $2.8M/month of public spending is cut, development suffers and grievances rise. Immediate urban riots cost control; nationwide support falls 6 and grievance rises 8. A **twelve-month strike** reduces urban receipts. This is liquidity, not free money: debt service continues.
2. **Sovereign default:** write down **75% of both foreign lenders’ principal**. Emergency monetary financing clears domestic arrears and leaves $30M cash, rather than pretending that default creates foreign aid. Inflation immediately jumps **45 percentage points** and gains another **2.5 points monthly for eighteen months**, capped at 100%. Western/Eastern standing fall 25/20; support falls 9 and grievance rises 10. Remaining principal still requires repayment. The game’s inflation index abstracts monetary collapse rather than modelling an exchange market.

A new IMF crisis cannot trigger for **eighteen months**. Persistently unpayable deficits during that interval can still cause the existing three-month bankruptcy ending. Taking a loan, avoiding unnecessary commitments, or changing policy *before* crossing the threshold can avert the crisis.

If crises coincide, priority is **Coup Night → IMF ultimatum → national election**. A surviving civilian administration must resolve every remaining decision; neither a bailout nor closing a dialog silently skips an election. A terminal overthrow/fragmentation ends the debt briefing as well. The final campaign month never starts a new bailout.

## War-room presentation and tactical map

The visual upgrade is **presentation-only**: version-5 simulation mechanics, economic balance, region adjacency, save format, political rules, peace processes and event choices remain unchanged; only geographic display metadata and place-name text have changed. The map is a stylised fictional national chart, not a geospatial or tactical model of a real country.

### Topographic situation map

- Twelve **hand-authored, unequal provinces** share exact curved edges following watersheds and the eastern ridge, rather than a perturbed rectangular grid.
- A western estuary, deep bays, a hooked southwestern headland, southern peninsulas, and the Orava inland sea give the country an asymmetric silhouette.
- The **Republic of Oakhaven** lies north of the land frontier; the **Federation of Valesia** borders the east. Shoreline and land-frontier styling are distinct.
- Tiny city dots, a capital star at **Krasnograd**, and crisp proper names replace glowing hubs and numeric control badges. Terrain, communities and economic specialties appear only in the selected province's inspector.
- No highways or order arrows cross the chart. Invisible adjacency-based paths remain solely for small civilian rollout indicators; these never create new movement links.
- The **2× map zoom** focuses on the selected province; the crosshair resets to the whole country. It is especially useful on mobile. Region keyboard selection and the mobile region picker remain available.

### Live activity without hidden simulation changes

- **52 named clickable districts**, four or five per province, have dashed internal boundaries and individually shaded government, contested and red-hatched insurgent assessments. The exact existing province paths, coastline and both seas remain unchanged. District selection works with pointer, keyboard and large inspector buttons.
- **Assessment, not invented precision:** district ownership is allocated deterministically from existing provincial armed strengths and capital ownership. It is not independently simulated local intelligence; the map and inspector explicitly disclose this limitation. Combat and orders remain provincial.
- **Stable named cantonments** place A1–A3, S4–S5 and M6–M8 inside specific district polygons, never in water or across boundaries. Fixed formation/province assignments restore from existing version-5 saves. In-transit tokens mark the ordered destination with a dotted frame, not an already-arrived formation.
- **3D Relief / Topo** reversibly adds perspective tilt, coastal elevation layers, eastern mountain-ridge shadows, contours and glowing city/unit pins. Flat mode remains available; reduced-motion disables transitions. Compact controls wrap above the map at mobile widths; 2× detail focuses the selected province.
- **Supply/construction dots** travel on invisible routes only while funded civilian initiatives are rolling out. They add no logistics resources or instant benefits.
- **Small incident pings** show only recorded ambushes, captures, clashes, warlord takeovers or recaptures from the current/previous month; protest marks require an actual active urban strike. High-risk statistics alone do not manufacture incidents.
- **Clickable formation tokens** distinguish Army, Interior and militia units. Dotted frames mark transit. The force dock also exposes reserve formations, with full accessible names.
- Click a token or dock chip to open an **orders briefing**: inspect readiness/status, choose a region or reserve, and confirm. Every command calls the existing deployment function: the same cash cost, upkeep, readiness, monthly travel time, recall rules and national-crisis locks apply. Tokens never teleport units.

Animations continue as atmosphere while the council is paused; **only monthly ticks advance the simulation**. The FX button pauses map effects without changing game speed. Reduced-motion preferences remove ambient motion, leave meaningful static markers, and keep all controls playable.

### Tactical lenses

Quick-click pills switch **Control, Population Support, Insurgency Heat, Economic Development, Regional Grievance**, or **Civil-war Fronts**. Restrained provincial shading shows the selected assessment; exact values remain in the inspector, never in floating badges. The floating dropdown has been removed; the compact top-bar pills use the same saved overlay identifiers and never cover provinces.

The grievance lens visualises the existing **regional grievance** statistic—political exclusion, unmet services and harm. Ethnic identity is not a recruitment rule, and the visual label adds no ethnicity-based simulation mechanic.

### National Wire and event briefings

The top-of-page **National Wire / Intelligence Ticker** reacts to actual campaign conditions: high prices, sanctions, armed networks, corruption/unrest watches, strikes, projects, peace delivery, elections, debt ultimatums and coups. It distinguishes **indicator-based watches** from **verified field reports**. Imported journal text is escaped before appearing in a headline.

Pause the wire independently or open **Briefing Desk** to read a static, accessible intelligence summary. Hover/focus pauses scrolling, and reduced-motion mode supplies a manually scrollable static strip. The wire does not create economic or military effects.

Major coup, electoral, debt and final-assessment modals now use high-contrast classified-briefing layouts and original vector faction/institutional emblems. **Open cabinet briefing** presents the current narrative dilemma in the same style, with all costs and outcomes visible. Decisions go through the original, exactly-once event resolver; the inline crisis desk and its deadline remain available. Closing a briefing never resolves or bypasses a crisis.

Everything is inline SVG/CSS/JavaScript, including the small embedded grain tile: **no external fonts, portraits, tiles, map APIs, tracking or asset downloads**.

## Peace process and reconciliation

The peace system is a fictional synthesis of comparative negotiated transitions: secret contact, political guarantees, demobilisation, victim rights, spoilers and implementation. It is not a claim that Colombia, Northern Ireland, or any other real peace process can be reduced to one formula.

### From secret channel to signed text

Each of the three named movements has its own process. A counterpart becomes eligible when its population-weighted national strength is **1–18%**, or after **eighteen consecutive stalemate months** (strength ≥4% and monthly change under 2 points). An extinguished organisation cannot provide a negotiating delegation.

Opening secret talks costs **$3M**. Allow one monthly tick between negotiating decisions. Talks have twelve months to produce an agreed text; otherwise intermediaries close the channel. Prepare a package of specific terms:

| Term | Upfront funding | Military-loyalty backlash | Main commitment |
| --- | --- | --- | --- |
| Rebel Amnesty | $3M | −7 | Conditional amnesty for political offences, **not** blanket immunity for grave crimes; opens political participation |
| Disarmament Programs | $8M | −2 | Monitored weapons collection, reintegration, recurring delivery; required for completed demobilisation |
| Regional Autonomy | $5M | −9 | Civilian regional guarantees; especially important to the Mountain Separatist Front; autonomy pillar +8 |
| Truth & Reconciliation Commissions | $6M | −6 | Victim testimony, preserved evidence, individual accountability; stronger courts/institutions and gradual repair of civilian harm |

The live forecast shows a **deterministic delegation acceptance score** (needs **65/100**), funding and total military backlash before you submit. Weakness, trust, movement goals, and the actual terms matter. Separatists are especially reluctant to accept a text without autonomy. Harsh disarmament-only demands usually fail.

Rejected offers spend no implementation funds, reduce trust, and consume a negotiating attempt. A second rejection—or extremely low trust—collapses talks. A collapsed or abandoned process has a **twelve-month cooling-off period**. A government withdrawal can remobilise networks covered by an existing accord.

An accepted full package costs $22M upfront and **24 military-loyalty points**. Civic/regional partners welcome a settlement while centralist/security patrons lose influence over its terms. Generous packages also advance hidden military plotting; if military loyalty falls below the existing conspiracy threshold, an ordinary multi-stage Coup Night can follow. Signing peace never grants immunity from domestic politics.

### Delivery, spoilers and an end to armed competition

A signature does **not** instantly delete rebels. An active accord costs **$0.15M/month**, plus $0.45M for disarmament, $0.20M for autonomy and $0.25M for truth commissions: **$1.05M/month** for all four terms. These costs are part of national expenditure.

- A funded disarmament process usually needs **at least 25 monthly ticks** and movement strength ≤3% for independent certification. Deficits halve delivery speed.
- Without a disarmament commitment, progress stops at **75%**: an armed truce is not completed demobilisation.
- Negotiated implementation reduces the signatory’s existing regional networks, not other factions. Local grievance/support improve; truth provisions repair recorded harm; reintegration reduces militia autonomy.
- A signatory’s occupied capital can return to civilian government through monitored settlement rather than combat.
- Every six months, monitors can flag coercive Interior/mercenary deployments in harmed accord regions, proxy interference, or severely eroded trust. **Three serious compliance violations** collapse an accord and can remobilise networks.
- Implemented accords remain in the record. Foreign spoilers and unrelated movements can still exist; a national peace is judged against actual remaining violence and institutions.

At month 180, **at least two implemented settlements**, national control/support ≥55%, insurgency <12%, judicial independence ≥50%, and a functioning democracy unlock the distinct **negotiated republic** ending. Survival alone, or two signatures without delivery, is insufficient.

## Branching cabinet crisis deck

The standalone file contains **65 fully authored scenarios with 195 distinct response outcomes**, including **eight causal follow-up scenarios**. Examples include oligarch offshore files, a popular general demanding a cabinet ministry, hyperinflation bread riots, border refugees, a military helicopter crash, an assassination attempt, mass graves, competing land claims, unpaid nurses, sanctions blocking insulin, child soldiers, election observers, torture evidence, bilingual education, and peace-process spoilers.

Eighteen trigger families check actual corruption, prices, wars, services, regime institutions, elections, debt, sanctions, foreign alignment, militia power, resources, disasters and active peace channels. A seed selects among eligible unseen cases; a follow-up requires a **specific earlier choice**, not merely another year passing. For example:

- Prosecuting the offshore oligarch can lead to a politically charged trial.
- Giving a general a ministry can produce an officers’ political caucus.
- Restoring a radio licence can lead to that station exposing your own ally.
- Funding land restitution can yield a ruling against your own supporters.
- An independent archive can reveal an informer within your coalition.
- Bilingual education, contractor accountability and joint employment each have their own follow-up tests.

From month six, a new case can arrive **no more often than every six months**, never repeating a resolved scenario. You will not see all 65 paths in a single 180-month campaign. The UI pauses the clock, checkpoints the case, and shows a prominent **Review cabinet dilemma** banner. The Crisis Desk displays each response’s outcome and numeric trade-offs before selection.

Narrative dilemmas use **three-month deadlines**, not another indefinite national lock. You may choose immediately or deliberately advance time. At the deadline, the cabinet applies the published **third, cash-free fallback**, funded within existing appropriations; there is no hidden random choice or surprise unaffordable bill. Higher-priority Coup Night, IMF and election decisions block narrative responses and defer automatic resolution. Cases unresolved when an administration ends remain explicitly unresolved in its ledger. Event effects can change finances, prices, institutions, faction loyalties, regional conditions, armed strength, militia autonomy, bloc standing and active peace trust.

## History & Legacy Ledger

The final assessment—whether after fifteen years, electoral defeat, fiscal collapse, fragmentation or overthrow—links to a dedicated **History & Legacy Ledger**. The footer also opens a provisional archive during play. It contains:

- A durable **regime timeline**, including immediate political transitions.
- Each war’s tracked period, peak weighted movement strength, active months, regional-capital captures and foreign proxy shipments.
- Every retained national election: fair or manipulated method, official/underlying vote and outcome.
- Resolved Coup Nights, sponsors, outcomes and civilian danger.
- Peace terms, negotiating/implementation status and delivered settlements.
- All narrative choices, automatic fallbacks, causal follow-ups and unresolved dilemmas.
- Persistent milestone records and a historical verdict weighing legitimate transfer, institutions, negotiated peace, coercion and the actual ending—not simply how long the ruler survived.

This archive is separate from the short, rolling journal and operational field ledgers. Export from the ledger preserves the complete campaign JSON. Civilian-harm values are indices, **not casualty counts**. Upgraded saves explicitly state when durable tracking began; missing regimes, wars, battles or events are never fabricated.

## Mandate and endings

A successful long-term renewal requires national control ≥ 70%, support ≥ 65%, development ≥ 55, insurgency < 15%, institutional strength ≥60, and a Fragile Democracy or Federal Republic when the 180th month completes. Other full-length endings distinguish survival from an unfinished transition; completed formal settlements can instead earn the negotiated-republic outcome described above.

The campaign can end early if:

- National control remains **below 20% for six consecutive months**: state fragmentation.
- Treasury remains **below −$100M for three consecutive months**: fiscal collapse.
- The government receives **less than 50% of the official vote**: electoral defeat and transfer of power.
- All three Coup Night decisions conclude with an unsuccessful survival strategy: overthrow at dawn. A coup beginning is not an immediate game over.

The final report pauses all time controls and leaves the map and campaign record available for inspection/export.

## Saving and privacy

- **Annual autosave:** the initial January 1995 state, then the start of each subsequent January, plus any campaign ending. Elections, timetable restoration, council settlements, minister consultations, intelligence responses, deployment orders, diplomatic agreements, counter-intelligence mandates, IMF decisions, peace negotiations, narrative responses, and each Coup Night stage also create checkpoints. The start of Coup Night and an IMF crisis are saved even outside January. A banner/footer indicates save status.
- **Export JSON:** downloads the exact current campaign, including region stats, projects, budget, recent purchase pressure, deterministic random seed, faction dynamics, cabinet loyalties, architecture, election state, hidden conspiracies, an unresolved Coup Night, named movements, capital ownership, formations, readiness, civilian harm, militia autonomy, bloc standings, sanctions, debt and contracts, foreign evidence/pacts, an unresolved IMF crisis, peace agreements/implementation, pending narrative cases/decisions, durable legacy records, and history. It works between annual autosaves.
- **Import JSON:** choose a file or paste JSON. Saves are limited to 500 KB, version-checked, and validated for regions, finite numeric ranges, project identifiers, prerequisites, dates, and outcomes **before** replacing your game. A successful import is paused and becomes the new local checkpoint.
- Unknown imported fields are discarded; journal text is escaped before rendering. Bad JSON and invalid saves do not change the active campaign.
- Local storage can be disabled or full. The game remains playable and explains when export is needed. Version-1 regional saves migrate automatically: economic and regional progress is retained, pillars are reconstructed from initiative coverage, and factions/ministers start at their baseline. No historical elections are fabricated. Earlier single-crisis games use an incompatible format. Version-2 political saves retain their factions, ministers, elections, and existing ruling order. Both formats inherit named movement strengths from the old regional totals, put formations in reserve, and begin with no invented coups or battles. Version-3 survival saves retain all regional wars and coup records. Version-1/2/3 saves begin with neutral foreign records: no fabricated debts, grants, sanctions, proxy attacks, or IMF history. Version-4 foreign-policy saves retain those systems unchanged. Version-1/2/3/4 saves start with no invented peace talks or narrative decisions; their durable legacy archive is clearly marked as beginning at the imported month. The current save schema is version 5.
- Cabinet loyalty and conspiracy progress are hidden **in the UI**, not encrypted. This is a client-side game; exported saves and browser developer tools contain its underlying state.
- No external assets, tracking, remote scripts, API calls, or credentials. Everything stays in your browser unless you export/share a save.

## Tests

Node.js 18+; no test dependencies:

```sh
node --test tests/game.test.cjs
```

The 124 dependency-free tests cover script syntax, map connectivity and demographics, weighted metrics, all initiative durations, gradual delivery, fixed priority regions, prerequisites and purchase guards, inflation pacing, revenue/upkeep/corruption, annual checkpoints, full 180-month campaigns, all collapse rules, insurgent spillover, deterministic restoration, strict import validation, inert imported text, regime classification, faction/influence bounds, coalition gridlock, private minister persistence, consultations/leaks, three-stage coups, all election strategies, exactly-once vote resolution, indefinite emergencies/restoration, electoral defeat, and version-1 save migration.

Desktop/mobile Chromium checks also exercise all SVG regions, keyboard activation, overlays, funding, 1×/2×/pause/step with a virtual clock, native JSON download/file import, invalid-import isolation, January autosave/reload, corrupt storage, dialogs, and viewport widths from 320 to 1440 pixels.

Domestic-affairs browser checks additionally exercise the complete council/cabinet UI, automatic election interruption, pending-election reloads, all five campaign choices, strike/split consequences, emergency rule across a missed cycle, timetable restoration, fair defeat, junta classification, and responsive political panels/election dialogs.

Survival tests also cover both conspiracy sponsors, warning thresholds, countermeasures/cooldowns, all three Coup Night stages and four outcomes, free choices under insolvency, simultaneous coup/election priority, deployment/transit/recall, force-specific consequences, persistent militia warlordism, ambushes, taxation, capture/recapture, adjacent spread, inter-movement clashes, human-rights reports, deterministic mixed campaigns, strict version-3 validation, and version-2 migration.

Survival browser checks exercise actual mobilisation/arrival/recall controls, front overlays and capital capture, intelligence responses, automatic crisis interruption, stage reload/export/import, all coup outcomes, remnant generation, simultaneous electoral priority, and responsive security panels/crisis dialogs at 320–1440 pixels.

Foreign-policy tests cover signed standings, alignment/grant/loan cooldowns, aid eligibility and suspended investment, sanctions and their removal, amortizing debt, advisors and mercenary expiry, both patrons’ proxy shipments, interdiction/evidence/embassy exposure, pact expiry, all IMF choices/costs, fiscal cooldown, triple-crisis priority, deterministic restoration, terminal-crisis cleanup, version-3 migration, malformed records, inert imported text, and ten seeded mixed foreign-policy campaigns with per-decision roundtrip validation.

### Optional geopolitics browser regression

The dedicated browser suite lives in `tests/geopolitics.browser.cjs`. It needs a running port-3000 server and Playwright, but the game itself still has **zero dependencies**:

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
# Start the preview server separately, then:
node tests/geopolitics.browser.cjs
```

Use `BASE_URL` for another server URL. Optional `SCREENSHOT_DIR` writes desktop and mobile screenshots outside the repository. Browser checks cover real diplomacy/contract/intelligence buttons, timed IMF interruption, all crisis locks, native export/import/reload, both sovereign choices, coup→IMF→election priority, migration, invalid-import isolation, and responsive layouts at 320–1440px. The earlier regional, domestic and survival browser regressions were also rerun successfully.

### Peace, narrative and endgame verification

Resolution tests cover secret-channel eligibility, prolonged stalemate, paced offers, affordability, rejection/collapse, all four terms and military backlash, hardline conspiracy activation, recurring upkeep, slow demobilisation, armed-truce caps, compliance failure, expiry/withdrawal, negotiated recapture, the formal peace ending, all **195** authored choice effects, causal follow-up eligibility, seeded draw/cooldown/deadline rules, crisis priority, durable legacy counters, deterministic restoration, schema-4 migration, strict invalid-save isolation and six seeded mixed peace/event/political campaigns with per-decision roundtrip checks.

The additional dedicated browser suite uses the same Playwright setup:

```sh
node tests/resolution.browser.cjs
```

It exercises real checkbox packages and negotiations, rejection/collapse, signature/implementation/reload, two completed accords and the negotiated ending, native ledger export, actual overthrow access, timed event interruption/fallback, **all 65 scenario screens**, higher-priority crises, legacy migration, inert imported ledger text, and 320–1440px responsive panels/ledger dialogs. `BASE_URL` and `SCREENSHOT_DIR` work as in the geopolitics suite. All five browser regression suites were run for this release.

### War-room visual verification

Atlas Node tests verify the version-5 mechanics fingerprint after normalising only authorised display metadata and renamed narrative text, proper-name/ID consistency, deterministic shared-edge geometry, bounded city anchors, exact invisible-route/adjacency correspondence, saved lens compatibility, and accessible/reduced-motion/inert-text hooks. Existing version-5 saves retain their IDs and archives; legacy place names are translated only for display.

```sh
node tests/warroom.browser.cjs
```

The dedicated war-room suite uses the **native browser clock/compositor**, checks that cities lie inside their curved regions and sampled provinces tile the national outline without overlaps or gaps, and exercises every lens, keyboard selection/zoom, clipped armed pockets, verified incidents, active strikes and rollouts, real unit-token mobilisation/transit/recall, ticker summaries, exactly-once modal decisions, national-crisis locks and 320–1440px panels/dialogs. It also checks that UI repainting changes no simulation state and that no external asset requests occur. `BASE_URL` and `SCREENSHOT_DIR` are supported as in the other browser suites. All six browser regressions pass for this visual release.

The optional sandbox Chromium path disables SwiftShader GPU emulation during headless tests; this avoids software-GPU screenshot stalls with layered SVG. Normal Playwright/desktop browsers use their standard renderer. This affects tests only, not gameplay or the standalone file.

### District sandtable regression checks

`node --test tests/game.test.cjs` includes district metadata, assessment, cantonment/save compatibility and an exact engine fingerprint. With the site served on port 3000 and Playwright installed, `node tests/sandtable.browser.cjs` verifies all 52 real pointer targets, sampled polygon tiling, keyboard inspection, control assessments, every formation in every province, actual redeployment, save/reload, reversible relief and 320–1600px layouts. Browser tests also accept `BASE_URL` and optional `SCREENSHOT_DIR`.
