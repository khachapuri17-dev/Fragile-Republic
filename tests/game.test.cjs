// Run with Node.js 18+: node --test tests/game.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const E=vm.runInNewContext(script.split('/* UI */')[0]+'; Engine');
const copy=x=>JSON.parse(JSON.stringify(x));
const envelope=s=>JSON.parse(E.serialise(s));
function safe(s){for(const r of s.regions)for(const key of E.FIELDS)assert.ok(Number.isFinite(r[key])&&r[key]>=0&&r[key]<=100,`${r.id}.${key}`);for(const key of ['treasury','inflation','corruption','institutions'])assert.ok(Number.isFinite(s[key]),key);}

test('the complete inline script compiles without a build step',()=>{new vm.Script(script);assert.ok(!/<script[^>]+src=/.test(html));assert.ok(!/https?:\/\//.test(html));});
test('twelve distinct, connected regions have varied geography and demographics',()=>{
 assert.equal(E.REGIONS.length,12);assert.equal(new Set(E.REGIONS.map(r=>r.id)).size,12);assert.equal(new Set(E.REGIONS.map(r=>r.path)).size,12);
 for(const [i,r]of E.REGIONS.entries()){assert.equal(E.order(r.id).length,12);assert.equal(E.order(r.id)[0],i);assert.ok(r.pop>0);assert.ok(r.terrain&&r.people);for(const n of r.neighbors)assert.ok(E.REGIONS[n].neighbors.includes(i),'adjacency is symmetric');}
});
test('initial January 1995 state has valid finances and population-weighted metrics',()=>{
 const s=E.initial(),n=E.nation(s),b=E.economy(s);assert.equal(E.date(0).toISOString().slice(0,10),'1995-01-01');assert.equal(n.population,28.5);assert.ok(n.support>40&&n.support<50);assert.ok(b.revenue>0&&b.operating>0&&b.leakage>0);assert.ok(Math.abs(b.balance-(b.revenue-b.operating-b.leakage))<.02);assert.deepEqual(copy(E.validate(envelope(s))),copy(s));
});
test('18 initiatives span three categories and all national rollouts take 6–18 months',()=>{
 assert.equal(E.POLICIES.length,18);for(const category of ['civilian','political','security'])assert.equal(E.POLICIES.filter(p=>p.category===category).length,6);
 for(const p of E.POLICIES){assert.ok(p.months>=6&&p.months<=18);assert.ok(p.cost>0&&p.upkeep>0);for(const id of p.requires)assert.ok(E.policy(id));}
});
test('funding pays upfront but changes no regional stat or institutional effect immediately',()=>{
 const s=E.initial(),before=copy(s.regions),corruption=s.corruption,institutions=s.institutions,price=E.cost(s,E.policy('audit'));
 const result=E.buy(s,'audit');assert.equal(s.treasury,138-price);assert.equal(result.cost,price);assert.deepEqual(copy(s.regions),before);assert.equal(s.corruption,corruption);assert.equal(s.institutions,institutions);assert.equal(E.coverage(s.projects[0],0),0);assert.equal(E.economy(s).upkeep,.26);
});
test('priority region leads, reach is gradual, and every project completes at its advertised month',()=>{
 for(const def of E.POLICIES){const p={id:def.id,start:7,origin:'frontier'};const first=11;assert.equal(E.progress(p,7,first),0);assert.ok(E.progress(p,8,first)>0&&E.progress(p,8,first)<1);assert.equal(E.progress(p,13,first),1);assert.equal(E.coverage(p,7),0);assert.equal(E.coverage(p,7+def.months),1);assert.ok(E.coverage(p,6+def.months)<1);}
 const roads={id:'roads',start:0,origin:'capital'};assert.ok(E.progress(roads,3,5)>E.progress(roads,3,3));
});
test('changing the map selection does not redirect an already-funded rollout',()=>{
 const s=E.initial();s.selected='frontier';E.buy(s,'roads');s.selected='capital';assert.equal(s.projects[0].origin,'frontier');assert.ok(E.progress(s.projects[0],1,11)>E.progress(s.projects[0],1,5));
});
test('duplicate, locked, unaffordable, unknown and post-ending purchases are rejected atomically',()=>{
 const s=E.initial();E.buy(s,'water');assert.throws(()=>E.buy(s,'water'));assert.throws(()=>E.buy(s,'courts'));assert.throws(()=>E.buy(s,'not-a-policy'));s.treasury=0;const before=JSON.stringify(s);assert.throws(()=>E.buy(s,'roads'));assert.equal(JSON.stringify(s),before);s.result='survival';s.treasury=500;assert.throws(()=>E.buy(s,'clinics'));
});
test('prerequisites unlock only after nationwide completion',()=>{
 const s=E.initial(),p=E.policy('courts');E.buy(s,'audit');assert.equal(E.unlocked(s,p),false);for(let i=0;i<8;i++)E.tick(s);assert.equal(E.unlocked(s,p),false);E.tick(s);assert.equal(E.unlocked(s,p),true);E.buy(s,'courts');assert.ok(s.projects.some(p=>p.id==='courts'));assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('rapid purchases spike inflation more than spaced purchases and expired purchase pressure clears',()=>{
 const fast=E.initial(),slow=E.initial();E.buy(fast,'water');const second=E.buy(fast,'audit');const third=E.buy(fast,'press');assert.ok(third.inflation>second.inflation);assert.ok(fast.inflation>10);
 E.buy(slow,'water');for(let i=0;i<3;i++)E.tick(slow);assert.equal(slow.purchases.length,0);const spaced=E.buy(slow,'audit');assert.ok(spaced.inflation<second.inflation);assert.ok(E.cost(fast,E.policy('roads'))>E.cost(slow,E.policy('roads')));
});
test('corruption drains money and audit funding reduces it over time',()=>{
 const high=E.initial(),low=E.initial();high.corruption=90;low.corruption=10;assert.ok(E.economy(high).leakage>E.economy(low).leakage);assert.ok(E.economy(high).balance<E.economy(low).balance);
 const funded=E.initial(),plain=E.initial();E.buy(funded,'audit');for(let i=0;i<24;i++){E.tick(funded);E.tick(plain);}assert.ok(funded.corruption<plain.corruption-10);assert.ok(funded.institutions>plain.institutions);
});
test('higher development and control produce more revenue; upkeep persists after completion',()=>{
 const s=E.initial(),before=E.economy(s).revenue;s.regions.forEach(r=>{r.development+=10;r.control=Math.min(100,r.control+10)});assert.ok(E.economy(s).revenue>before);
 E.buy(s,'water');for(let i=0;i<12;i++)E.tick(s);assert.equal(E.coverage(s.projects[0],s.month),1);assert.equal(E.economy(s).upkeep,.24);
});
test('the first tick settles January and January autosaves recur every twelve ticks',()=>{
 const s=E.initial();let annual=[];for(let i=0;i<36;i++){const step=E.tick(s);if(step.annual)annual.push(s.month);}assert.deepEqual(annual,[12,24,36]);assert.equal(E.date(12).getUTCFullYear(),1996);assert.equal(E.date(12).getUTCMonth(),0);
});
test('a 180-tick mandate ends in December 2009 and cannot advance past its ending',()=>{
 const s=E.initial();s.regions.forEach(r=>r.support=85);for(let i=0;i<180;i++){if(s.politics.election.pending)E.resolveElection(s,'fair');const step=E.tick(s);assert.equal(step.advanced,true);safe(s);}assert.equal(s.month,180);assert.equal(E.date(180).toISOString().slice(0,10),'2009-12-01');assert.ok(s.result);const before=JSON.stringify(s);assert.equal(E.tick(s).advanced,false);assert.equal(JSON.stringify(s),before);assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('a paced, balanced full campaign can build a lasting republic',()=>{
 const s=E.initial();for(let i=0;i<180&&!s.result;i++){if(s.politics.election.pending)E.resolveElection(s,'fair');if(i%5===0){const next=E.POLICIES.find(p=>!s.projects.some(q=>q.id===p.id)&&E.unlocked(s,p)&&E.cost(s,p)<=s.treasury);if(next)E.buy(s,next.id);}E.tick(s);safe(s);assert.doesNotThrow(()=>E.validate(envelope(s)));}
 assert.equal(s.month,180);assert.equal(s.result,'renewal');assert.equal(s.projects.length,18);assert.ok(s.corruption<20);assert.ok(s.institutions>=60);
});
test('insurgent recruitment responds to local grievances and neighbouring spillover',()=>{
 const isolated=E.initial(),spillover=E.initial();for(const s of [isolated,spillover])s.regions[0]={...s.regions[0],support:40,control:40,grievance:65,insurgents:20};spillover.regions[1].insurgents=100;spillover.regions[4].insurgents=100;E.tick(isolated);E.tick(spillover);assert.ok(spillover.regions[0].insurgents>isolated.regions[0].insurgents);
});
test('six months of low control or three months of insolvency end the mandate',()=>{
 const lost=E.initial();lost.regions.forEach(r=>{r.control=0;r.support=0;r.insurgents=90;r.grievance=90});for(let i=0;i<5;i++)E.tick(lost);assert.equal(lost.result,null);E.tick(lost);assert.equal(lost.result,'fragmentation');assert.doesNotThrow(()=>E.validate(envelope(lost)));
 const bankrupt=E.initial();bankrupt.treasury=-200;bankrupt.foreign.imf.lastCrisis=0;E.tick(bankrupt);E.tick(bankrupt);assert.equal(bankrupt.result,null);E.tick(bankrupt);assert.equal(bankrupt.result,'bankruptcy');assert.doesNotThrow(()=>E.validate(envelope(bankrupt)));
});
test('budget stress increases inflation; partial delivery retains the advertised schedule',()=>{
 const rich=E.initial(),poor=E.initial();E.buy(rich,'audit');E.buy(poor,'audit');poor.treasury=-2;E.tick(rich);E.tick(poor);assert.ok(poor.inflation>rich.inflation);assert.ok(poor.institutions<rich.institutions);assert.equal(E.coverage(rich.projects[0],1),E.coverage(poor.projects[0],1));
});
test('export/import is exact and resumed simulations are deterministic',()=>{
 const s=E.initial();E.buy(s,'water');E.buy(s,'audit');for(let i=0;i<5;i++)E.tick(s);const restored=E.validate(envelope(s));assert.deepEqual(copy(restored),copy(s));for(let i=0;i<10;i++){E.tick(s);E.tick(restored);}assert.deepEqual(copy(restored),copy(s));
});
test('invalid saves reject NaN, wrong versions, missing regions, unknown projects, broken dependencies and future dates',()=>{
 const mutations=[x=>x.version=99,x=>x.state.treasury=NaN,x=>x.state.regions.pop(),x=>x.state.regions[0].support=101,x=>x.state.selected='not-a-region',x=>x.state.projects.push({id:'evil',start:0,origin:'capital',paid:2}),x=>x.state.projects.push({id:'courts',start:0,origin:'capital',paid:2}),x=>x.state.projects.push({id:'water',start:1,origin:'capital',paid:2}),x=>x.state.month=181,x=>x.state.history[0].month=12,x=>x.state.result='renewal',x=>x.state.inflation=-1];
 for(const mutate of mutations){const input=envelope(E.initial());mutate(input);assert.throws(()=>E.validate(input));}
});
test('unknown imported fields are discarded and historic text remains inert data',()=>{
 const input=envelope(E.initial());input.state.key='NEVER_STORE';input.state.regions[0].execute='alert(1)';input.state.history[0].title='<img src=x onerror=alert(1)>';const result=E.validate(input);assert.equal(result.key,undefined);assert.equal(result.regions[0].execute,undefined);assert.equal(result.history[0].title,'<img src=x onerror=alert(1)>');assert.ok(script.includes('escapeHTML(h.title)'));
});

function electionState(){const s=E.initial();s.month=48;s.politics.election.next=48;s.politics.election.pending=true;return s;}
function politicalBounds(s){assert.ok(Math.abs(s.politics.factions.reduce((sum,f)=>sum+f.influence,0)-100)<.01);for(const f of s.politics.factions){for(const k of ['loyalty','influence','split'])assert.ok(f[k]>=0&&f[k]<=100);}for(const v of Object.values(s.politics.pillars))assert.ok(v>=0&&v<=100);for(const m of s.politics.ministers)assert.ok(m.loyalty>=0&&m.loyalty<=100);}

test('five domestic factions, four named ministers and four pillars initialise and save correctly',()=>{
 const s=E.initial();assert.equal(s.politics.factions.length,5);assert.equal(s.politics.ministers.length,4);assert.equal(new Set(E.MINISTERS.map(m=>m.name)).size,4);assert.deepEqual(Object.keys(s.politics.pillars).sort(),['autonomy','election','judiciary','press']);assert.equal(E.classify(s),'Illiberal Hybrid Regime');politicalBounds(s);assert.deepEqual(copy(E.validate(envelope(s))),copy(s));
});
test('regime classification follows institutions and military executive power, not a static label',()=>{
 const s=E.initial(),p=s.politics;
 p.pillars={election:60,press:55,judiciary:55,autonomy:40};assert.equal(E.classify(s),'Fragile Democracy');
 p.pillars={election:65,press:60,judiciary:60,autonomy:70};assert.equal(E.classify(s),'Federal Republic');
 p.pillars={election:29,press:29,judiciary:29,autonomy:29};assert.equal(E.classify(s),'Personalist Autocracy');
 p.pillars={election:50,press:40,judiciary:40,autonomy:40};assert.equal(E.classify(s),'Illiberal Hybrid Regime');p.junta=true;assert.equal(E.classify(s),'Military Junta');p.junta=false;p.factions[0].influence=45;p.pillars.election=39;assert.equal(E.classify(s),'Military Junta');
});
test('initiative rollouts strengthen relevant pillars gradually, with no immediate architectural windfall',()=>{
 const s=E.initial(),before=s.politics.pillars.press;E.buy(s,'press');assert.equal(s.politics.pillars.press,before);E.tick(s);assert.ok(s.politics.pillars.press>before&&s.politics.pillars.press<before+27);for(let i=0;i<5;i++)E.tick(s);assert.equal(s.politics.pillars.press,before+27);
});
test('all three four-year election cycles block time and purchases until a decision is taken',()=>{
 const s=E.initial();s.regions.forEach(r=>r.support=90);const dates=[];
 while(s.month<150&&!s.result){E.tick(s);if(s.politics.election.pending){dates.push(s.month);const before=JSON.stringify(s);assert.equal(E.tick(s).advanced,false);assert.equal(JSON.stringify(s),before);assert.throws(()=>E.buy(s,'water'));assert.throws(()=>E.politicalAction(s,'compact'));assert.throws(()=>E.consultMinister(s,'finance'));E.resolveElection(s,'fair');assert.doesNotThrow(()=>E.validate(envelope(s)));}}
 assert.deepEqual(dates,[48,96,144]);assert.equal(E.scheduledDate(192),'Jan 2011');
});
test('a genuine election can produce a peaceful transfer of power, with exactly-once resolution',()=>{
 const s=electionState();s.regions.forEach(r=>r.support=10);const result=E.resolveElection(s,'fair');assert.equal(result.outcome,'lost');assert.equal(s.result,'electoralDefeat');assert.equal(s.politics.election.pending,false);assert.equal(s.politics.election.history.length,1);const before=JSON.stringify(s);assert.throws(()=>E.resolveElection(s,'stuff'));assert.equal(JSON.stringify(s),before);assert.equal(E.tick(s).advanced,false);assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('a fair winning mandate improves institutional credibility and dissolves military executive rule',()=>{
 const s=electionState();s.regions.forEach(r=>r.support=85);s.politics.junta=true;const before=s.politics.pillars.election;const result=E.resolveElection(s,'fair');assert.equal(result.outcome,'won');assert.equal(s.result,null);assert.equal(s.politics.junta,false);assert.equal(s.politics.pillars.election,before+8);assert.equal(s.politics.election.next,96);assert.equal(s.politics.pressure,0);
});
test('media bias, disqualification, and ballot fraud have escalating regional, fiscal, and coalition consequences',()=>{
 const strikes=[],pressure=[],reformist=[];
 for(const id of ['media','disqualify','stuff']){const s=electionState();s.regions.forEach(r=>r.support=80);const original=copy(s.regions),income=E.economy(s).revenue;E.resolveElection(s,id);assert.equal(s.result,null);assert.ok(s.politics.pillars.election<62);assert.ok(E.economy(s).revenue<income);assert.ok(s.politics.pressure>0);assert.ok(s.politics.strikeMonths>0);assert.ok(s.regions.find(r=>r.id==='capital').grievance>original.find(r=>r.id==='capital').grievance);assert.equal(s.regions.find(r=>r.id==='heartland').grievance,original.find(r=>r.id==='heartland').grievance);assert.ok(s.history.some(h=>h.title==='International condemnation.'));strikes.push(s.politics.strikeMonths);pressure.push(s.politics.pressure);reformist.push(s.politics.factions[3].split);politicalBounds(s);assert.doesNotThrow(()=>E.validate(envelope(s)));}
 assert.ok(strikes[0]<strikes[1]&&strikes[1]<strikes[2]);assert.ok(pressure[0]<pressure[1]&&pressure[1]<pressure[2]);assert.ok(reformist[0]<reformist[1]&&reformist[1]<reformist[2]);
});
test('ballot stuffing creates actual faction splits and strikes that keep affecting subsequent months',()=>{
 const s=electionState();s.regions.forEach(r=>r.support=80);E.resolveElection(s,'stuff');assert.ok(s.politics.factions[3].split>=25);assert.ok(s.history.some(h=>/faction splits/.test(h.title)));const remaining=s.politics.strikeMonths,pressure=s.politics.pressure;E.tick(s);assert.equal(s.politics.strikeMonths,remaining-1);assert.ok(s.politics.pressure<pressure);assert.ok(E.economy(s).politicalLosses>0);assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('emergency rule suspends elections indefinitely and continues institutional erosion',()=>{
 const s=electionState();s.treasury=10000;E.resolveElection(s,'emergency');const integrity=s.politics.pillars.election,pressure=s.politics.pressure;assert.equal(s.politics.election.next,null);assert.equal(s.politics.election.suspendedAt,48);assert.throws(()=>E.restoreElection(s));for(let i=0;i<60;i++)E.tick(s);assert.equal(s.month,108);assert.equal(s.politics.election.pending,false);assert.equal(s.politics.election.history.length,1);assert.ok(s.politics.pillars.election<integrity);assert.ok(s.politics.pressure>pressure);assert.equal(E.classify(s),'Personalist Autocracy');assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('restoring the timetable calls an immediate election after the six-month emergency review',()=>{
 const s=electionState();s.regions.forEach(r=>r.support=95);E.resolveElection(s,'emergency');for(let i=0;i<6;i++)E.tick(s);E.restoreElection(s);assert.equal(s.politics.election.pending,true);assert.equal(s.politics.election.next,54);assert.equal(s.politics.election.suspendedAt,null);assert.equal(E.tick(s).advanced,false);assert.doesNotThrow(()=>E.validate(envelope(s)));E.resolveElection(s,'fair');assert.equal(s.politics.election.next,102);assert.equal(s.politics.election.suspended,false);assert.equal(s.politics.election.history.length,2);
});
test('council settlements enforce cooldowns, spending, regime shifts, and the civilian-restoration gate',()=>{
 const s=E.initial();E.politicalAction(s,'arbitration');assert.equal(E.classify(s),'Military Junta');assert.equal(s.politics.election.suspended,true);assert.equal(s.politics.election.suspendedAt,0);assert.throws(()=>E.restoreElection(s));assert.throws(()=>E.politicalAction(s,'justice'));assert.doesNotThrow(()=>E.validate(envelope(s)));for(let i=0;i<6;i++)E.tick(s);assert.throws(()=>E.politicalAction(s,'civilian'));E.politicalAction(s,'justice');for(let i=0;i<6;i++)E.tick(s);E.politicalAction(s,'justice');for(let i=0;i<6;i++)E.tick(s);E.politicalAction(s,'civilian');assert.equal(s.politics.junta,false);assert.equal(s.politics.election.suspended,true,'civilian command alone must not silently restore a timetable');E.restoreElection(s);assert.equal(s.politics.election.pending,true);politicalBounds(s);
});
test('private ministers persist hidden loyalty and consultations are limited by minister/year',()=>{
 const s=E.initial(),before=s.politics.ministers[2].loyalty;E.consultMinister(s,'finance');assert.equal(s.politics.ministers[2].loyalty,before+12);assert.equal(s.treasury,135);assert.throws(()=>E.consultMinister(s,'finance'));E.consultMinister(s,'foreign');const restored=E.validate(envelope(s));assert.equal(restored.politics.ministers[2].loyalty,before+12);for(let i=0;i<12;i++)E.tick(s);assert.doesNotThrow(()=>E.consultMinister(s,'finance'));
});
test('cabinet obstruction has financial consequences and low private loyalty can generate a leak',()=>{
 const s=E.initial(),normal=E.economy(s).revenue;s.politics.ministers[2].loyalty=10;assert.ok(E.economy(s).revenue<normal);for(let i=0;i<6;i++)E.tick(s);assert.ok(s.history.some(h=>h.title==='A cabinet memorandum reaches the press.'));assert.equal(s.politics.lastIntrigue,6);
});
test('a hostile command now builds a warned conspiracy and Coup Night, not an automatic junta',()=>{
 const s=E.initial();s.politics.factions[0].loyalty=1;s.politics.factions[0].influence=35;s.politics.factions[1].influence=13;s.politics.ministers[0].loyalty=1;for(let i=0;i<10&&!s.coup.night;i++)E.tick(s);assert.equal(s.politics.junta,false);assert.ok(s.coup.night);assert.equal(s.coup.night.stage,0);assert.ok(s.coup.intel.length>=2);assert.equal(E.tick(s).advanced,false);assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('faction fragmentation lowers coalition confidence and gridlock reduces real policy delivery',()=>{
 const a=E.initial(),b=E.initial();const before=E.coalition(a);a.politics.factions[3].split=70;assert.ok(E.coalition(a)<before);
 b.politics.factions.forEach(f=>f.loyalty=0);const base=E.initial();E.buy(base,'audit');E.buy(b,'audit');E.tick(base);E.tick(b);assert.ok(b.institutions<base.institutions);politicalBounds(b);
});
test('new political state round-trips at pending, rigged, emergency, and restored election stages',()=>{
 for(const mode of ['pending','media','emergency','restored']){const s=electionState();s.regions.forEach(r=>r.support=90);if(mode!=='pending'){E.resolveElection(s,mode==='media'?'media':'emergency');if(mode==='restored'){for(let i=0;i<6;i++)E.tick(s);E.restoreElection(s);}}const restored=E.validate(envelope(s));assert.deepEqual(copy(restored),copy(s));}
});
test('version-1 regional saves migrate without deleting economics or inventing previous election results',()=>{
 const s=E.initial();E.buy(s,'press');for(let i=0;i<8;i++)E.tick(s);const legacy=envelope(s);legacy.version=1;delete legacy.state.politics;const next=E.validate(legacy);assert.deepEqual(copy(next.regions),copy(s.regions));assert.equal(next.treasury,s.treasury);assert.equal(next.projects.length,1);assert.equal(next.politics.pillars.press,87);assert.equal(next.politics.election.next,48);assert.equal(next.politics.election.history.length,0);assert.ok(next.history.some(h=>h.title==='Political records reconstructed.'));
});
test('malformed domestic saves reject missing actors, bad ranges, fabricated calendars, and invalid private records',()=>{
 const mutations=[x=>delete x.state.politics,x=>x.state.politics.factions.pop(),x=>x.state.politics.factions[0].influence=100,x=>x.state.politics.pillars.press=101,x=>x.state.politics.ministers[0].loyalty='hidden',x=>x.state.politics.ministers[0].lastConsult=2,x=>x.state.politics.election.pending=true,x=>x.state.politics.election.next=null,x=>x.state.politics.strikeMonths=90,x=>x.state.politics.election.suspendedAt=0];for(const mutate of mutations){const input=envelope(E.initial());mutate(input);assert.throws(()=>E.validate(input));}
});

test('suspended elections cannot qualify as a democratic or federal regime despite high paper scores',()=>{
 const s=electionState();s.regions.forEach(r=>r.support=90);E.resolveElection(s,'emergency');s.politics.pillars={election:90,press:90,judiciary:90,autonomy:90};assert.equal(E.classify(s),'Illiberal Hybrid Regime');
});
test('an imported electoral loss cannot be erased to keep the defeated government playable',()=>{
 const s=electionState();s.regions.forEach(r=>r.support=5);E.resolveElection(s,'fair');const input=envelope(s);input.state.result=null;assert.throws(()=>E.validate(input));
});

function forceNight(s=E.initial(),body='military'){
 const i=body==='military'?0:1,other=i===0?1:0;s.politics.factions[i].loyalty=1;s.politics.factions[other].influence-=35-s.politics.factions[i].influence;s.politics.factions[i].influence=35;s.politics.ministers[i].loyalty=10;s.coup.plots[i].progress=99;E.tick(s);assert.ok(s.coup.night);return s;
}
function warBounds(s){for(let i=0;i<12;i++){const f=s.war.fronts[i];assert.ok(Math.abs(E.movementTotal(f)-s.regions[i].insurgents)<.01);for(const m of E.MOVEMENTS)assert.ok(f.strengths[m.id]>=0&&f.strengths[m.id]<=100);assert.ok(f.civilianHarm>=0&&f.civilianHarm<=100);assert.ok(f.militiaPower>=0&&f.militiaPower<=100);}for(const u of s.war.units)assert.ok(u.readiness>=0&&u.readiness<=100);}

test('regional insurgent strength is split among distinct movements, with eight finite formations',()=>{
 const s=E.initial();assert.equal(E.MOVEMENTS.length,3);assert.equal(s.war.fronts.length,12);assert.equal(s.war.units.length,8);for(const type of ['army','interior','militia'])assert.ok(E.FORMATIONS.some(f=>f.type===type));assert.ok(s.war.fronts.some(f=>f.strengths.mountain>0));assert.ok(s.war.fronts.some(f=>f.strengths.rural>0));assert.ok(s.war.fronts.every(f=>f.strengths.remnants===0));warBounds(s);assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('both high-influence military and Interior factions can initiate hidden plots with warnings',()=>{
 for(const body of ['military','interior']){const s=E.initial(),i=body==='military'?0:1;s.politics.factions[i].loyalty=5;s.politics.ministers[i].loyalty=10;for(let k=0;k<10&&!s.coup.night;k++)E.tick(s);assert.ok(s.coup.intel.some(n=>n.sponsor===body));assert.ok(s.coup.night);assert.equal(s.coup.night.sponsor,body);assert.equal(s.politics.junta,false);assert.doesNotThrow(()=>E.validate(envelope(s)));}
 const safe=E.initial();safe.politics.factions[0].loyalty=1;safe.politics.factions[0].influence=10;safe.politics.factions[1].influence=38;for(let i=0;i<4;i++)E.tick(safe);assert.equal(safe.coup.plots[0].progress,0);
});
test('intelligence responses change the hidden plot, have trade-offs, and enforce a two-month cooldown',()=>{
 const s=E.initial();s.politics.factions[0].loyalty=25;s.coup.plots[0].progress=60;const before=s.treasury;E.counterCoup(s,'military','budget');assert.equal(s.treasury,before-14);assert.equal(s.coup.plots[0].progress,38);assert.equal(s.politics.factions[0].loyalty,39);assert.equal(s.war.budgetPledges,1);assert.ok(E.economy(s).fieldUpkeep>=.2);assert.throws(()=>E.counterCoup(s,'military','purge'));E.tick(s);E.tick(s);const readiness=s.war.units[0].readiness,judiciary=s.politics.pillars.judiciary;E.counterCoup(s,'military','purge');assert.ok(s.war.units[0].readiness<readiness);assert.ok(s.politics.pillars.judiciary<judiciary);assert.ok(s.politics.factions[0].split>0);
});
test('a free civilian response remains possible in a deficit and a weak crowd mobilisation can hurt civilians',()=>{
 const s=E.initial();s.treasury=-1;s.regions.forEach(r=>r.support=20);E.counterCoup(s,'interior','crowds');assert.ok(s.war.fronts.find(f=>f.id==='capital').civilianHarm>0);assert.equal(s.treasury,-1);assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('Coup Night has exactly three stages, freezes all normal commands, and checkpoints each stage shape',()=>{
 const s=forceNight();assert.equal(s.coup.night.stage,0);const before=JSON.stringify(s);assert.equal(E.tick(s).advanced,false);assert.equal(JSON.stringify(s),before);assert.throws(()=>E.buy(s,'water'));assert.throws(()=>E.deploy(s,'army1','capital'));assert.throws(()=>E.consultMinister(s,'defense'));assert.throws(()=>E.politicalAction(s,'compact'));assert.throws(()=>E.counterCoup(s,'military','budget'));
 E.chooseCoup(s,'broadcast',0);assert.equal(s.coup.night.stage,1);assert.doesNotThrow(()=>E.validate(envelope(s)));assert.throws(()=>E.chooseCoup(s,'broadcast',0));E.chooseCoup(s,'constitutionalPact',1);assert.equal(s.coup.night.stage,2);assert.doesNotThrow(()=>E.validate(envelope(s)));E.chooseCoup(s,'civilianDawn',2);assert.equal(s.coup.night,null);assert.equal(s.coup.history.length,1);assert.equal(s.coup.history[0].decisions.length,3);assert.throws(()=>E.chooseCoup(s,'civilianDawn',2));assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('civilian survival, tutelary settlement, provincial civil war, and overthrow are distinct coup outcomes',()=>{
 for(const outcome of ['repelled','settlement','civilwar','overthrown']){const s=forceNight();if(outcome==='repelled'){s.coup.night.authority=65;s.coup.night.force=60;}if(outcome==='overthrown'){s.coup.night.authority=0;s.coup.night.force=0;s.coup.night.initiative=100;}
 E.chooseCoup(s,outcome==='settlement'?'mediation':'broadcast',0);E.chooseCoup(s,outcome==='settlement'?'supervision':'constitutionalPact',1);const last=E.chooseCoup(s,outcome==='settlement'?'negotiatedDawn':outcome==='civilwar'?'provincialDawn':'civilianDawn',2);assert.equal(last.outcome,outcome);
 if(outcome==='repelled'){assert.equal(s.result,null);assert.ok(s.war.fronts.some(f=>f.strengths.remnants>0));}
 if(outcome==='settlement'){assert.equal(s.result,null);assert.equal(s.politics.junta,true);assert.equal(s.politics.election.suspended,true);}
 if(outcome==='civilwar'){assert.equal(s.result,null);assert.equal(s.war.fronts.find(f=>f.id==='capital').capital,'remnants');assert.equal(s.regions.find(r=>r.id==='capital').control,20);}
 if(outcome==='overthrown')assert.equal(s.result,'coupDefeat');warBounds(s);assert.doesNotThrow(()=>E.validate(envelope(s)));}
});
test('Interior-led coups can end in security tutelage without falsely declaring a military junta',()=>{
 const s=forceNight(E.initial(),'interior');E.chooseCoup(s,'mediation',0);E.chooseCoup(s,'supervision',1);E.chooseCoup(s,'negotiatedDawn',2);assert.equal(s.politics.junta,false);assert.equal(s.politics.election.suspended,true);assert.equal(s.coup.history[0].sponsor,'interior');assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('using the Interior command during its own putsch is a real adverse choice',()=>{
 const s=forceNight(E.initial(),'interior'),before=s.coup.night.force;E.chooseCoup(s,'securityCommand',0);assert.equal(s.coup.night.force,before-10);
});
test('free Coup Night choices never deadlock an insolvent government',()=>{
 const s=forceNight();s.treasury=-20;E.chooseCoup(s,'mediation',0);E.chooseCoup(s,'supervision',1);E.chooseCoup(s,'negotiatedDawn',2);assert.equal(s.treasury,-20);assert.equal(s.coup.history[0].outcome,'settlement');
});
test('a simultaneous election and coup prioritises survival but preserves a pending civilian vote',()=>{
 const s=E.initial();s.month=47;forceNight(s);assert.equal(s.month,48);assert.equal(s.politics.election.pending,true);assert.throws(()=>E.resolveElection(s,'fair'));s.coup.night.authority=90;s.coup.night.force=90;E.chooseCoup(s,'broadcast',0);E.chooseCoup(s,'constitutionalPact',1);E.chooseCoup(s,'civilianDawn',2);assert.equal(s.politics.election.pending,true);assert.equal(E.tick(s).blocked,'election');assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('formations need time and funds to deploy, cannot teleport, and can be recalled while insolvent',()=>{
 const s=E.initial();const order=E.deploy(s,'army1','highlands');assert.equal(order.eta,2);assert.equal(s.war.units[0].region,null);assert.equal(s.treasury,134);assert.ok(E.economy(s).fieldUpkeep>=.6);assert.throws(()=>E.deploy(s,'army1','capital'));E.tick(s);assert.equal(s.war.units[0].eta,1);assert.equal(s.war.units[0].region,null);E.tick(s);assert.equal(s.war.units[0].region,'highlands');s.treasury=-1;E.deploy(s,'army1',null);E.tick(s);assert.equal(s.war.units[0].region,null);assert.equal(s.war.units[0].eta,0);assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('army and Interior deployments suppress movements but have different civilian and institutional costs',()=>{
 const army=E.initial(),interior=E.initial(),plain=E.initial();E.deploy(army,'army1','heartland');E.deploy(interior,'interior1','heartland');for(let i=0;i<8;i++){E.tick(army);E.tick(interior);E.tick(plain);}const idx=E.REGIONS.findIndex(r=>r.id==='heartland');assert.ok(army.regions[idx].insurgents<plain.regions[idx].insurgents);assert.ok(interior.regions[idx].insurgents<plain.regions[idx].insurgents);assert.ok(interior.war.fronts[idx].civilianHarm>army.war.fronts[idx].civilianHarm);assert.ok(interior.politics.pillars.judiciary<plain.politics.pillars.judiciary);warBounds(army);warBounds(interior);
});
test('militia protection creates persistent autonomous power, shadow taxation, and possible warlords',()=>{
 const s=E.initial();s.treasury=10000;E.deploy(s,'militia1','highlands');for(let i=0;i<18;i++)E.tick(s);const index=E.REGIONS.findIndex(r=>r.id==='highlands'),power=s.war.fronts[index].militiaPower;assert.ok(power>10);E.deploy(s,'militia1',null);E.tick(s);assert.ok(s.war.fronts[index].militiaPower>power-1);
 s.war.fronts[index].militiaPower=80;s.regions[index].control=30;s.regions[index].insurgents=10;E.tick(s);assert.equal(s.war.fronts[index].capital,'militia');assert.ok(s.war.events.some(e=>e.type==='warlord'));assert.ok(E.economy(s).shadowTax>0);assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('high grievance and weak control spawn named fronts and capitals can fall and later return',()=>{
 const s=E.initial(),i=E.REGIONS.findIndex(r=>r.id==='highlands');s.regions[i].insurgents=0;s.regions[i].grievance=85;s.regions[i].control=20;E.tick(s);assert.ok(s.war.fronts[i].strengths.mountain>=5);assert.ok(s.war.events.some(e=>e.type==='spawn'&&e.region==='highlands'));
 s.regions[i].insurgents=95;E.tick(s);assert.equal(s.war.fronts[i].capital,'mountain');assert.ok(s.war.events.some(e=>e.type==='capture'));assert.ok(E.economy(s).shadowTax>0);
 s.regions[i].control=75;s.regions[i].insurgents=5;s.war.fronts[i].militiaPower=0;E.tick(s);assert.equal(s.war.fronts[i].capital,'government');assert.ok(s.war.events.some(e=>e.type==='recapture'));warBounds(s);
});
test('ideological rivals clash, tax populations, and can establish adjacent provincial networks',()=>{
 const s=E.initial(),i=E.REGIONS.findIndex(r=>r.id==='highlands'),j=E.REGIONS[i].neighbors[0];s.month=3;s.regions[i].insurgents=80;s.regions[i].grievance=85;s.regions[i].control=20;s.war.fronts[i].strengths={mountain:42,rural:38,remnants:0};E.tick(s);assert.ok(s.war.events.some(e=>e.type==='clash'));
 s.month=5;s.regions[i].insurgents=90;s.war.fronts[i].strengths={mountain:80,rural:10,remnants:0};s.regions[j].grievance=80;s.regions[j].control=35;s.regions[j].insurgents=10;s.war.fronts[j].strengths={mountain:0,rural:10,remnants:0};E.tick(s);assert.ok(s.war.events.some(e=>e.type==='tax'));assert.ok(s.war.events.some(e=>e.type==='spread'));warBounds(s);
});
test('ambushes are seeded, persist in the battle ledger, and damage formation readiness',()=>{
 const s=E.initial(),i=E.REGIONS.findIndex(r=>r.id==='highlands');s.treasury=10000;s.politics.election.suspended=true;s.politics.election.suspendedAt=0;s.politics.election.next=null;E.deploy(s,'interior1','highlands');let hit=false;for(let k=0;k<45&&!s.result;k++){s.regions[i].insurgents=90;s.regions[i].grievance=85;s.regions[i].control=25;E.tick(s);if(s.war.events.some(e=>e.type==='ambush'&&e.region==='highlands')){hit=true;break;}}assert.equal(hit,true);assert.ok(s.war.units.find(u=>u.id==='interior1').readiness<90);assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('mid-stage coups and deployed fronts export/import deterministically',()=>{
 const s=E.initial();E.deploy(s,'army1','highlands');forceNight(s);E.chooseCoup(s,'mediation',0);const restored=E.validate(envelope(s));assert.deepEqual(copy(restored),copy(s));E.chooseCoup(s,'supervision',1);E.chooseCoup(restored,'supervision',1);E.chooseCoup(s,'negotiatedDawn',2);E.chooseCoup(restored,'negotiatedDawn',2);for(let i=0;i<20;i++){E.tick(s);E.tick(restored);}assert.deepEqual(copy(restored),copy(s));warBounds(s);
});
test('version-2 political saves retain loyalties and movements inherit exact aggregate strengths',()=>{
 const s=E.initial();s.politics.ministers[0].loyalty=33;s.politics.factions[3].split=35;const old=envelope(s);old.version=2;delete old.state.war;delete old.state.coup;const restored=E.validate(old);assert.equal(restored.politics.ministers[0].loyalty,33);assert.equal(restored.politics.factions[3].split,35);assert.ok(restored.war.units.every(u=>u.region===null));assert.equal(restored.coup.night,null);warBounds(restored);
});
test('malformed survival saves reject unknown movements, fake armies, inconsistent strength, stages and histories',()=>{
 const mutations=[x=>delete x.state.war,x=>delete x.state.coup,x=>x.state.war.fronts[0].strengths.evil=5,x=>x.state.war.fronts[0].strengths.rural=100,x=>x.state.war.fronts[0].capital='foreign-code',x=>x.state.war.units[0].target='unknown',x=>x.state.war.units[0].eta=10,x=>x.state.war.units[0].readiness=101,x=>x.state.coup.plots[0].progress=101,x=>x.state.coup.history.push({month:0,sponsor:'military',outcome:'overthrown',decisions:['broadcast','constitutionalPact','civilianDawn'],danger:10})];for(const mutate of mutations){const input=envelope(E.initial());mutate(input);assert.throws(()=>E.validate(input));}
 const input=envelope(forceNight());input.state.coup.night.stage=2;assert.throws(()=>E.validate(input));
});
test('prolonged paramilitary deployment generates visible human-rights field reports',()=>{
 const s=E.initial();s.treasury=10000;E.deploy(s,'interior1','highlands');E.deploy(s,'interior2','highlands');for(let i=0;i<18;i++){s.regions[7].insurgents=90;E.tick(s);}assert.ok(s.war.events.some(e=>e.type==='abuse'));assert.ok(s.war.fronts[7].civilianHarm>5);assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('mixed political, military and crisis decisions remain serialisable throughout seeded campaigns',()=>{
 let seed=991;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let campaign=0;campaign<8;campaign++){const s=E.initial();s.treasury=600;for(let i=0;i<150&&!s.result;i++){
  if(s.coup.night){const n=s.coup.night;E.chooseCoup(s,['mediation','supervision','negotiatedDawn'][n.stage],n.stage);}
  else if(s.politics.election.pending)E.resolveElection(s,random()<.4?'fair':'media');
  else{if(random()<.25){const choices=E.POLICIES.filter(p=>!s.projects.some(x=>x.id===p.id)&&E.unlocked(s,p)&&E.cost(s,p)<=s.treasury);if(choices.length)E.buy(s,choices[Math.floor(random()*choices.length)].id);}if(random()<.2){const u=s.war.units[Math.floor(random()*8)];try{E.deploy(s,u.id,random()<.2?null:E.REGIONS[Math.floor(random()*12)].id);}catch(e){}}if(random()<.06){try{E.counterCoup(s,random()<.5?'military':'interior',['budget','purge','crowds','inquiry'][Math.floor(random()*4)]);}catch(e){}}E.tick(s);}
  warBounds(s);politicalBounds(s);assert.doesNotThrow(()=>E.validate(envelope(s)));
 }}
});
test('legacy political junta saves migrate without fabricating a new coup or erasing the ruling order',()=>{
 const s=E.initial();E.politicalAction(s,'arbitration');const old=envelope(s);old.version=2;old.state.politics.coupMonths=2;delete old.state.war;delete old.state.coup;const restored=E.validate(old);assert.equal(restored.politics.junta,true);assert.equal(restored.politics.election.suspended,true);assert.equal(restored.coup.history.length,0);assert.equal(restored.coup.night,null);assert.ok(restored.war.fronts.every(f=>f.capital==='government'));
});

// Geopolitics, lender crises and proxy interference (schema 4).
function democracy(s){Object.assign(s.politics.pillars,{election:80,press:80,judiciary:80,autonomy:75});s.politics.election.suspended=false;}
function foreignRoundtrip(s){assert.deepEqual(copy(E.validate(envelope(s))),copy(s));}
function crisisFixture(month=0){const s=E.initial();s.month=month;s.treasury=-80;E.tick(s);assert.equal(s.foreign.imf.pending,true);return s;}
test('two blocs start non-aligned with signed bounded standing and no invented debts',()=>{const s=E.initial();assert.equal(E.BLOCS.length,2);assert.equal(s.foreign.alignment,'neutral');assert.equal(s.foreign.debt.imf,0);assert.equal(s.foreign.debt.east,0);assert.equal(E.VERSION,4);foreignRoundtrip(s);});
test('diplomatic alignment has real rival costs and a six-month anti-spam cooldown',()=>{const s=E.initial();E.diplomaticAction(s,'west');assert.equal(s.foreign.standing.west,20);assert.equal(s.foreign.standing.east,-13);assert.throws(()=>E.diplomaticAction(s,'east'),/six months/);assert.throws(()=>E.diplomaticAction(s,'west'),/already/);for(let i=0;i<6;i++)E.tick(s);E.diplomaticAction(s,'neutral');assert.equal(s.foreign.alignment,'neutral');foreignRoundtrip(s);});
test('Western grants require democratic institutions and cannot be farmed or accepted under Eastern alignment',()=>{const s=E.initial();assert.throws(()=>E.diplomaticAction(s,'grant'),/democracy/);democracy(s);E.diplomaticAction(s,'west');const before=s.treasury;E.diplomaticAction(s,'grant');assert.equal(s.treasury,before+24);assert.equal(s.foreign.debt.imf+s.foreign.debt.east,0);assert.throws(()=>E.diplomaticAction(s,'grant'),/twelve months/);s.foreign.alignment='east';assert.throws(()=>E.diplomaticAction(s,'investment'),/democracy/);foreignRoundtrip(s);});
test('investment pays cash and gradually develops regions; backsliding suspends benefits',()=>{const s=E.initial();democracy(s);s.foreign.standing.west=60;const base=E.economy(s);E.diplomaticAction(s,'investment');assert.equal(E.economy(s).foreign.investment,1.4);assert.ok(Math.abs(E.economy(s).revenue-base.revenue-1.4)<.015);const control=copy(s);control.foreign.investmentUntil=0;E.tick(s);E.tick(control);assert.ok(s.regions[0].development>control.regions[0].development);assert.throws(()=>E.diplomaticAction(s,'investment'),/still active/);E.politicalAction(s,'arbitration');assert.equal(E.economy(s).foreign.investment,0);foreignRoundtrip(s);});
test('authoritarian sanctions become economically crippling and democracy gradually lifts them',()=>{const s=E.initial();s.treasury=1000;E.politicalAction(s,'arbitration');for(let i=0;i<24;i++)E.tick(s);assert.ok(s.foreign.sanctions>=35);assert.ok(s.foreign.standing.west<0);assert.ok(s.foreign.standing.east>0);assert.ok(E.economy(s).sanctionLoss>5);assert.ok(s.foreign.events.some(e=>e.type==='sanctions'));s.politics.junta=false;s.politics.election.suspended=false;s.politics.election.suspendedAt=null;s.politics.election.next=48;democracy(s);for(let i=0;i<12;i++)E.tick(s);assert.equal(s.foreign.sanctions,0);foreignRoundtrip(s);});
test('Eastern loans have no regime conditions but add persistent repayable debt and annual cooldown',()=>{for(const dem of [false,true]){const s=E.initial();if(dem)democracy(s);const before=s.treasury;E.diplomaticAction(s,'loan');assert.equal(s.treasury,before+65);assert.equal(s.foreign.debt.east,65);assert.ok(E.economy(s).foreign.interest>0);assert.throws(()=>E.diplomaticAction(s,'loan'),/twelve months/);E.tick(s);assert.ok(s.foreign.debt.east<65);foreignRoundtrip(s);}});
test('Eastern advisors enhance deployed army suppression with constitutional and recurring costs',()=>{const s=E.initial();s.treasury=500;E.deploy(s,'army1','capital');const other=copy(s);E.diplomaticAction(s,'advisors');assert.equal(s.politics.pillars.judiciary,other.politics.pillars.judiciary-3);assert.equal(E.economy(s).foreign.security,.5);E.tick(s);E.tick(other);assert.ok(s.regions[5].insurgents<other.regions[5].insurgents);assert.throws(()=>E.diplomaticAction(s,'advisors'),/already/);foreignRoundtrip(s);});
test('mercenary contracts target the selected region, cost upkeep, inflict civilian harm and expire',()=>{const s=E.initial();s.selected='highlands';const before=s.treasury;E.diplomaticAction(s,'mercenaries');assert.equal(s.treasury,before-8);assert.equal(s.foreign.mercenaryRegion,'highlands');assert.equal(E.economy(s).foreign.security,1.2);const other=copy(s);other.foreign.mercenariesUntil=0;other.foreign.mercenaryRegion=null;E.tick(s);E.tick(other);assert.ok(s.war.fronts[7].civilianHarm>other.war.fronts[7].civilianHarm);assert.ok(s.regions[7].insurgents<other.regions[7].insurgents);for(let i=1;i<6;i++)E.tick(s);assert.equal(s.foreign.mercenaryRegion,null);assert.equal(E.economy(s).foreign.security,0);foreignRoundtrip(s);});
test('democratic reforms can provoke Eastern proxy weapons that enter named border movements',()=>{const s=E.initial();democracy(s);for(let i=0;i<4;i++)E.tick(s);const event=s.foreign.events.find(e=>e.type==='proxy');assert.ok(event);assert.equal(event.bloc,'east');const i=E.REGIONS.findIndex(r=>r.id===event.region);assert.ok(E.REGIONS[i].neighbors.length<=3);assert.ok(s.war.fronts[i].strengths.remnants>=5);assert.ok(Math.abs(s.regions[i].insurgents-E.movementTotal(s.war.fronts[i]))<.001);foreignRoundtrip(s);});
test('hostile Western patrons can also supply opposition under authoritarian rule',()=>{const s=E.initial();s.treasury=1000;E.politicalAction(s,'arbitration');for(let i=0;i<16;i++)E.tick(s);assert.ok(s.foreign.events.some(e=>e.type==='proxy'&&e.bloc==='west'));foreignRoundtrip(s);});
test('interdiction prevents shipments and obtains evidence; embassy exposure consumes it and deters interference',()=>{const s=E.initial();democracy(s);assert.throws(()=>E.intelligenceOperation(s,'east','expose'),/evidence|required/);E.intelligenceOperation(s,'east','intercept');assert.throws(()=>E.intelligenceOperation(s,'west','pact'),/three months/);for(let i=0;i<4;i++)E.tick(s);assert.ok(s.foreign.events.some(e=>e.type==='interception'));assert.equal(s.foreign.evidence.east,1);assert.equal(s.foreign.events.filter(e=>e.type==='proxy'&&e.bloc==='east').length,0);const prior=s.foreign.standing.east;E.intelligenceOperation(s,'east','expose');assert.equal(s.foreign.evidence.east,0);assert.equal(s.foreign.standing.east,prior-18);assert.equal(s.foreign.protection.east,s.month+12);foreignRoundtrip(s);});
test('backchannel pacts block only the selected sponsor, preserve sanctions, and expire',()=>{const s=E.initial();democracy(s);s.foreign.sanctions=25;E.intelligenceOperation(s,'east','pact');assert.equal(s.foreign.sanctions,25);for(let i=0;i<12;i++)E.tick(s);assert.equal(s.foreign.events.filter(e=>e.type==='proxy').length,0);for(let i=0;i<4;i++)E.tick(s);assert.ok(s.foreign.events.some(e=>e.type==='proxy'&&e.bloc==='east'));s.foreign.standing.west=-90;assert.throws(()=>E.intelligenceOperation(s,'west','pact'),/−40/);foreignRoundtrip(s);});
test('proxy interference cannot seed a completely reconciled fully controlled republic',()=>{const s=E.initial();democracy(s);s.regions.forEach(r=>{r.grievance=10;r.control=95;});for(let i=0;i<8;i++)E.tick(s);assert.equal(s.foreign.events.filter(e=>e.type==='proxy').length,0);foreignRoundtrip(s);});
test('deep insolvency triggers a blocking IMF crisis before old automatic bankruptcy',()=>{const s=crisisFixture();assert.equal(s.result,null);assert.equal(E.locked(s),true);assert.equal(E.tick(s).advanced,false);assert.throws(()=>E.buy(s,'audit'),/crisis/);assert.throws(()=>E.diplomaticAction(s,'loan'),/crisis/);assert.throws(()=>E.intelligenceOperation(s,'east','pact'),/crisis/);assert.throws(()=>E.deploy(s,'army1','capital'),/crisis/);assert.throws(()=>E.consultMinister(s,'finance'),/crisis/);foreignRoundtrip(s);});
test('IMF austerity restores liquidity, adds serviceable debt, and imposes real strikes, riots and development cuts',()=>{const s=crisisFixture(),before=copy(s);E.resolveIMF(s,'austerity');assert.ok(s.treasury>=30);assert.ok(s.foreign.debt.imf>=160);assert.equal(s.politics.strikeMonths,12);assert.equal(s.politics.strikeSeverity,65);assert.equal(s.regions[5].control,before.regions[5].control-5);assert.equal(s.regions[0].grievance,before.regions[0].grievance+8);assert.equal(E.economy(s).foreign.cuts,2.8);assert.ok(E.economy(s).foreign.principal>0);assert.throws(()=>E.resolveIMF(s,'austerity'),/wait/);E.tick(s);assert.equal(s.politics.strikeMonths,11);foreignRoundtrip(s);});
test('sovereign default writes down debts and finances arrears at the cost of sustained hyperinflation',()=>{const s=crisisFixture();s.foreign.debt.east=80;s.foreign.debt.imf=120;const before=s.inflation;E.resolveIMF(s,'default');assert.equal(s.treasury,30);assert.equal(s.foreign.debt.east,20);assert.equal(s.foreign.debt.imf,30);assert.equal(s.inflation,before+45);for(let i=0;i<6;i++)E.tick(s);assert.ok(s.inflation>=65);assert.ok(s.foreign.standing.west<0);foreignRoundtrip(s);});
test('bailout cooldown prevents infinite free rescue cycles while fiscal collapse remains possible',()=>{const s=crisisFixture();E.resolveIMF(s,'default');s.treasury=-200;for(let i=0;i<3;i++)E.tick(s);assert.equal(s.foreign.imf.pending,false);assert.equal(s.result,'bankruptcy');foreignRoundtrip(s);});
test('IMF choices precede elections without skipping the pending vote',()=>{const s=crisisFixture(47);assert.equal(s.politics.election.pending,true);assert.throws(()=>E.resolveElection(s,'fair'),/Coup Night/);E.resolveIMF(s,'austerity');assert.equal(s.politics.election.pending,true);E.resolveElection(s,'emergency');assert.equal(s.politics.election.suspended,true);foreignRoundtrip(s);});
test('Coup Night takes priority over simultaneous IMF and electoral crises; terminal overthrow clears pending debt crisis',()=>{const s=E.initial();s.month=47;s.treasury=-90;s.politics.factions[0].loyalty=0;s.politics.factions[0].influence=35;s.politics.factions[1].influence=13;s.coup.plots[0].progress=99;E.tick(s);assert.ok(s.coup.night);assert.equal(s.foreign.imf.pending,true);assert.equal(s.politics.election.pending,true);assert.throws(()=>E.resolveIMF(s,'default'),/Coup Night/);s.coup.night.authority=0;s.coup.night.force=0;s.coup.night.initiative=100;E.chooseCoup(s,'mediation',0);E.chooseCoup(s,'supervision',1);E.chooseCoup(s,'civilianDawn',2);assert.equal(s.result,'coupDefeat');assert.equal(s.foreign.imf.pending,false);foreignRoundtrip(s);});
test('deterministic mid-IMF restoration reproduces the next twelve monthly consequences',()=>{const s=crisisFixture();const restored=E.validate(envelope(s));E.resolveIMF(s,'austerity');E.resolveIMF(restored,'austerity');for(let i=0;i<12;i++){E.tick(s);E.tick(restored);}assert.deepEqual(copy(s),copy(restored));foreignRoundtrip(s);});
test('version-3 survival saves migrate without inventing aid, debt, proxies or past IMF decisions',()=>{const s=E.initial();s.month=20;s.treasury=180;const old=envelope(s);old.version=3;delete old.state.foreign;const migrated=E.validate(old);assert.deepEqual(copy(migrated.war),copy(s.war));assert.deepEqual(copy(migrated.foreign),copy(E.initialForeign()));foreignRoundtrip(migrated);});
test('malformed foreign saves are rejected before they can replace a campaign',()=>{const base=envelope(E.initial());for(const change of [s=>s.foreign.standing.west=101,s=>s.foreign.standing.east=-101,s=>s.foreign.sanctions=100,s=>s.foreign.debt.east=-1,s=>s.foreign.alignment='puppet',s=>s.foreign.lastOperation=4,s=>s.foreign.pacts.east=1000,s=>s.foreign.evidence.west=.5,s=>s.foreign.mercenaryRegion='capital',s=>s.foreign.imf.pending=true,s=>s.foreign.imf.history=[{month:0,choice:'default',amount:0}],s=>s.foreign.events=[{month:0,type:'proxy',bloc:'invented',region:'capital',text:'x'}]]){const e=copy(base);change(e.state);assert.throws(()=>E.validate(e));}const pending=envelope(crisisFixture());pending.state.foreign.imf.started=0;assert.throws(()=>E.validate(pending));});
test('unknown nested foreign fields are discarded and imported cable text remains inert',()=>{const save=envelope(E.initial());save.state.foreign.standing.script='bad';save.state.foreign.events.push({month:0,type:'proxy',bloc:'east',region:'capital',text:'<img src=x onerror=alert(1)>',script:'bad'});const s=E.validate(save);assert.equal(s.foreign.standing.script,undefined);assert.equal(s.foreign.events[0].script,undefined);assert.match(s.foreign.events[0].text,/<img/);assert.ok(script.includes('escapeHTML(e.text)'));});
test('mixed foreign policy, covert operations and debt decisions remain bounded and serialisable over seeded campaigns',()=>{
 let seed=31026;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let run=0;run<10;run++){const s=E.initial();if(run%3===0)democracy(s);if(run%3===1)E.politicalAction(s,'arbitration');s.treasury=run%2?350:-80;
  for(let i=0;i<180&&!s.result;i++){
   if(s.coup.night){const n=s.coup.night;E.chooseCoup(s,['mediation','supervision','negotiatedDawn'][n.stage],n.stage);}
   else if(s.foreign.imf.pending)E.resolveIMF(s,random()<.5?'austerity':'default');
   else if(s.politics.election.pending)E.resolveElection(s,random()<.5?'fair':'emergency');
   else{if(random()<.35){const choices=E.FOREIGN_ACTIONS.filter(a=>!E.foreignAvailability(s,a.id));if(choices.length)E.diplomaticAction(s,choices[Math.floor(random()*choices.length)].id);}if(random()<.18){try{E.intelligenceOperation(s,random()<.5?'west':'east',E.INTEL_ACTIONS[Math.floor(random()*3)].id);}catch(e){}}E.tick(s);}
   for(const bloc of E.BLOCS)assert.ok(s.foreign.standing[bloc.id]>=-100&&s.foreign.standing[bloc.id]<=100);assert.ok(s.foreign.sanctions>=0&&s.foreign.sanctions<=60);safe(s);warBounds(s);foreignRoundtrip(s);
  }
 }
});
test('foreign contracts, cuts and instability expire without erasing debt, evidence or social consequences',()=>{
 const s=crisisFixture();E.resolveIMF(s,'austerity');s.treasury=1000;for(let i=0;i<18;i++)E.tick(s);assert.equal(E.economy(s).foreign.cuts,0);assert.ok(s.foreign.debt.imf>0);assert.equal(s.foreign.imf.austerityUntil,s.month);foreignRoundtrip(s);
 const d=crisisFixture();E.resolveIMF(d,'default');d.treasury=1000;for(let i=0;i<18;i++)E.tick(d);const before=d.inflation;E.tick(d);assert.ok(d.inflation<=before+.5,'monetary-instability increment has expired');foreignRoundtrip(d);
});
test('severe fragmentation still takes priority over a new IMF offer, and month 180 never starts a new bailout',()=>{
 const s=E.initial();s.treasury=-80;s.controlCrisis=5;s.regions.forEach(r=>r.control=0);E.tick(s);assert.equal(s.result,'fragmentation');assert.equal(s.foreign.imf.pending,false);foreignRoundtrip(s);
 const last=E.initial();last.month=179;last.treasury=-80;last.politics.election.next=192;E.tick(last);assert.equal(last.foreign.imf.pending,false);assert.ok(last.result);foreignRoundtrip(last);
});
