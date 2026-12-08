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
 const s=E.initial();for(let i=0;i<180;i++){const step=E.tick(s);assert.equal(step.advanced,true);safe(s);}assert.equal(s.month,180);assert.equal(E.date(180).toISOString().slice(0,10),'2009-12-01');assert.ok(s.result);const before=JSON.stringify(s);assert.equal(E.tick(s).advanced,false);assert.equal(JSON.stringify(s),before);assert.doesNotThrow(()=>E.validate(envelope(s)));
});
test('a paced, balanced full campaign can build a lasting republic',()=>{
 const s=E.initial();for(let i=0;i<180&&!s.result;i++){if(i%5===0){const next=E.POLICIES.find(p=>!s.projects.some(q=>q.id===p.id)&&E.unlocked(s,p)&&E.cost(s,p)<=s.treasury);if(next)E.buy(s,next.id);}E.tick(s);safe(s);assert.doesNotThrow(()=>E.validate(envelope(s)));}
 assert.equal(s.month,180);assert.equal(s.result,'renewal');assert.equal(s.projects.length,18);assert.ok(s.corruption<20);assert.ok(s.institutions>=60);
});
test('insurgent recruitment responds to local grievances and neighbouring spillover',()=>{
 const isolated=E.initial(),spillover=E.initial();for(const s of [isolated,spillover])s.regions[0]={...s.regions[0],support:40,control:40,grievance:65,insurgents:20};spillover.regions[1].insurgents=100;spillover.regions[4].insurgents=100;E.tick(isolated);E.tick(spillover);assert.ok(spillover.regions[0].insurgents>isolated.regions[0].insurgents);
});
test('six months of low control or three months of insolvency end the mandate',()=>{
 const lost=E.initial();lost.regions.forEach(r=>{r.control=0;r.support=0;r.insurgents=90;r.grievance=90});for(let i=0;i<5;i++)E.tick(lost);assert.equal(lost.result,null);E.tick(lost);assert.equal(lost.result,'fragmentation');assert.doesNotThrow(()=>E.validate(envelope(lost)));
 const bankrupt=E.initial();bankrupt.treasury=-200;E.tick(bankrupt);E.tick(bankrupt);assert.equal(bankrupt.result,null);E.tick(bankrupt);assert.equal(bankrupt.result,'bankruptcy');assert.doesNotThrow(()=>E.validate(envelope(bankrupt)));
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
