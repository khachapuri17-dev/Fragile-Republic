// Dependency-free logic/integration tests: node --test tests/game.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
function harness(options={}){
 const nodes=new Map(),storage=new Map(options.saved?[['fragile-republic-regime-v2',JSON.stringify(options.saved)]]:[]);
 function element(){return {innerHTML:'',textContent:'',value:'',checked:false,hidden:false,dataset:{},type:'password',classList:{toggle(){}},setAttribute(){},focus(){},querySelectorAll(){return []},addEventListener(){},showModal(){this.open=true},close(){this.open=false}};}
 const ctx={console,URL,AbortController,Date,JSON,Promise,fetch:options.fetch||(()=>{throw Error('Unexpected network request')}),setTimeout:options.setTimeout||setTimeout,clearTimeout:options.clearTimeout||clearTimeout,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{storage.set(k,v)}},document:{getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)},querySelectorAll(){return []}}};
 vm.createContext(ctx);vm.runInContext(source,ctx);
 return {run:js=>vm.runInContext(js,ctx),nodes,storage};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));

test('initial state generates a valid offline crisis without any network',()=>{
 const h=harness();assert.equal(h.run('state.current.source'),'offline');assert.equal(h.run('state.turn'),1);assert.equal(h.run('validateCrisis(state.current.crisis).choices.length'),3);assert.match(h.nodes.get('brief').innerHTML,/OFFLINE|Built-in simulation/);
});
test('all offline crises meet the same contract as AI output',()=>{
 const h=harness();assert.equal(h.run('Object.values(OFFLINE).every(make=>!!validateCrisis(make()))'),true);
});
test('coup, multi-faction civil war priority, and democratic transition boundaries',()=>{
 const h=harness();assert.equal(h.run('collapse({...state.stats,military:15})'),'coup');assert.equal(h.run('collapse({...state.stats,military:16})'),null);
 for(const trigger of ['military:40','security:35','proxy:70'])assert.equal(h.run(`collapse({...state.stats,unrest:85,${trigger}})`),'civilwar');
 assert.equal(h.run('collapse({...state.stats,unrest:85,military:41,security:36,proxy:69})'),null);
 assert.equal(h.run('collapse({...state.stats,unrest:85,military:15})'),'civilwar');
 assert.equal(h.run('democratic({military:40,security:35,democracy:75,unrest:59,proxy:69,oligarchs:0})'),true);
 for(const breaking of ['military:39','security:34','democracy:74','unrest:60','proxy:70'])assert.equal(h.run(`democratic({military:40,security:35,democracy:75,unrest:59,proxy:69,oligarchs:0,${breaking}})`),false);
});
test('choices apply exact capped deltas, journal once, and persist',()=>{
 const h=harness();h.run('state.stats.democracy=99;state.stats.unrest=2;choosePolicy(0)');
 assert.equal(h.run('state.stats.democracy'),100);assert.equal(h.run('state.last.democracy'),1);assert.equal(h.run('state.stats.unrest'),0);assert.equal(h.run('state.history.length'),1);assert.equal(h.run('state.turn'),2);
 const saved=JSON.parse(h.storage.get('fragile-republic-regime-v2'));assert.equal(saved.history[0].effects.democracy,1);assert.ok(saved.current);assert.equal(saved.current.turn,2);
});
test('a coup ends play and reset clears game progress',()=>{
 const h=harness();h.run('state.stats.military=16;choosePolicy(0)');assert.equal(h.run('state.outcome'),'coup');assert.match(h.nodes.get('brief').innerHTML,/broadcast is no longer yours/);
 h.run('choosePolicy(1)');assert.equal(h.run('state.history.length'),1);h.run('resetGame()');assert.equal(h.run('state.turn'),1);assert.equal(h.run('state.outcome'),null);assert.equal(h.run('state.history.length'),0);
});
test('civil war renders multiple rival factions, including foreign clients',()=>{
 const h=harness();h.run('state.stats={military:35,oligarchs:50,security:30,unrest:84,democracy:20,proxy:80};choosePolicy(1)');assert.equal(h.run('state.outcome'),'civilwar');
 assert.match(h.nodes.get('brief').innerHTML,/Capital loyalists/);assert.match(h.nodes.get('brief').innerHTML,/Military restoration council/);assert.match(h.nodes.get('brief').innerHTML,/Provincial popular front/);assert.match(h.nodes.get('brief').innerHTML,/Patron-backed militias/);assert.match(h.nodes.get('brief').innerHTML,/proxy war/);
});
test('both democratic and authoritarian turn-20 endings are reachable',()=>{
 for(const democracy of [90,20]){
  const h=harness();h.run(`state.turn=20;state.stats={military:80,oligarchs:65,security:75,unrest:20,democracy:${democracy},proxy:15};state.current={turn:20,source:'offline',crisis:OFFLINE.election()};choosePolicy(2)`);
  assert.equal(h.run('state.outcome'),democracy>75?'democratic':'survived');assert.equal(h.run('state.turn'),20);
 }
});
test('strict JSON validation rejects missing effects, strings, unknown keys, oversized deltas, and non-choices',()=>{
 const h=harness();
 for(const mutation of ['delete x.choices[0].effects.proxy','x.choices[0].effects.military="10"','x.choices[0].effects.proxy=26','x.choices.pop()','x.cabinet=[]','x.extra="hack"','x.choices[0].effects=Object.fromEntries(KEYS.map(k=>[k,0]))'])assert.throws(()=>h.run(`{let x=OFFLINE.strike();${mutation};validateCrisis(x)}`));
 assert.throws(()=>h.run('parseResponse({choices:[{message:{content:"```json {} ```"}}]},"groq")'));
});
test('request adapters include six regime values and use the right auth/endpoint contract',()=>{
 const h=harness();h.run('config={provider:"groq",endpoint:PROVIDERS.groq.endpoint,model:PROVIDERS.groq.model,key:"TEST_SECRET"}');
 for(const p of ['groq','openai','compatible','gemini','anthropic']){
  const req=JSON.parse(h.run(`JSON.stringify(buildRequest({...config,provider:'${p}',endpoint:PROVIDERS['${p}'].endpoint,model:PROVIDERS['${p}'].model||'local-model'},new AbortController().signal))`));
  const body=JSON.parse(req.options.body);assert.ok(!req.url.includes('TEST_SECRET'));assert.ok(!req.options.body.includes('TEST_SECRET'));assert.equal(req.options.redirect,'error');assert.equal(req.options.credentials,'omit');
  if(p==='gemini'){assert.match(req.url,/:generateContent$/);assert.equal(req.options.headers['x-goog-api-key'],'TEST_SECRET');assert.equal(body.generationConfig.responseMimeType,'application/json');assert.equal(JSON.parse(body.contents[0].parts[0].text).indicators.length,6);}
  else if(p==='anthropic'){assert.match(req.url,/\/messages$/);assert.equal(req.options.headers['anthropic-dangerous-direct-browser-access'],'true');assert.equal(JSON.parse(body.messages[0].content).indicators.length,6);}
  else {assert.match(req.url,/\/chat\/completions$/);assert.equal(req.options.headers.Authorization,'Bearer TEST_SECRET');assert.equal(body.response_format.type,'json_object');assert.equal(JSON.parse(body.messages[1].content).indicators.length,6);}
 }
 for(const endpoint of ['https://user:secret@example.com/v1','https://example.com/v1?key=secret','http://example.com/v1','javascript:alert(1)'])assert.throws(()=>h.run(`endpointURL({...config,endpoint:${JSON.stringify(endpoint)}})`));
 assert.equal(h.run('endpointURL({...config,endpoint:"https://example.com/v1/chat/completions"})'),'https://example.com/v1/chat/completions');
});
test('response adapters accept native/compatible JSON and reject malformed responses',()=>{
 const h=harness();h.run('globalThis.payload=JSON.stringify(OFFLINE.proxy())');
 for(const [provider,expression] of [['groq','{choices:[{message:{content:payload}}]}'],['anthropic','{content:[{type:"text",text:payload}]}'],['gemini','{candidates:[{content:{parts:[{thought:true,text:"private reasoning"},{text:payload}]}}]}']])assert.equal(h.run(`parseResponse(${expression},'${provider}').choices.length`),3);
 assert.throws(()=>h.run('parseResponse({},"gemini")'));
});
test('valid AI request creates a briefing, next turn receives prior decision, key never persists',async()=>{
 const requests=[];let response;
 const h=harness({fetch:async(url,options)=>{requests.push({url,options});return {ok:true,json:async()=>({choices:[{message:{content:response}}]})}}});
 response=h.run('JSON.stringify(OFFLINE.constitution())');
 await h.run('config={provider:"groq",key:"TEST_SECRET",endpoint:PROVIDERS.groq.endpoint,model:PROVIDERS.groq.model};generateBrief()');
 assert.equal(h.run('state.current.source'),'ai');h.run('choosePolicy(2)');await tick();
 assert.equal(requests.length,2);const prompt=JSON.parse(JSON.parse(requests[1].options.body).messages[1].content);assert.equal(prompt.turn,2);assert.equal(prompt.recentDecisions.length,1);assert.ok(prompt.recentDecisions[0].appliedEffects);
 for(const saved of h.storage.values())assert.ok(!saved.includes('TEST_SECRET'));
});
test('HTTP failures, invalid model JSON, and CORS/network errors transparently fall back',async()=>{
 for(const mode of ['http','invalid','network']){
  const h=harness({fetch:async()=>{if(mode==='network')throw new TypeError('Failed to fetch');return mode==='http'?{ok:false,status:401}:{ok:true,json:async()=>({choices:[{message:{content:'not json'}}]})}}});
  await h.run('config={provider:"groq",key:"TEST_SECRET",endpoint:PROVIDERS.groq.endpoint,model:PROVIDERS.groq.model};generateBrief()');
  assert.equal(h.run('state.current.source'),'offline');assert.equal(h.run('state.history.length'),0);assert.match(h.run('state.notice'),/offline crisis is ready/);assert.equal(h.run('busy'),false);
 }
});
test('cancelling a pending AI generation ignores late responses',async()=>{
 let resolveFetch;const h=harness({fetch:()=>new Promise(resolve=>{resolveFetch=resolve})});
 const task=h.run('config={provider:"groq",key:"TEST_SECRET",endpoint:PROVIDERS.groq.endpoint,model:PROVIDERS.groq.model};generateBrief()');
 assert.equal(h.run('busy'),true);h.run('cancelToOffline()');assert.equal(h.run('state.current.source'),'offline');
 const before=h.run('state.current.crisis.title');resolveFetch({ok:true,json:async()=>({choices:[{message:{content:h.run('JSON.stringify(OFFLINE.proxy())')}}]})});await task;
 assert.equal(h.run('state.current.crisis.title'),before);assert.equal(h.run('state.current.source'),'offline');assert.equal(h.run('busy'),false);
});
test('new game aborts old requests, and no stale response enters the new regime',async()=>{
 let resolveFetch;const h=harness({fetch:()=>new Promise(resolve=>{resolveFetch=resolve})});
 const pending=h.run('config={provider:"groq",key:"TEST_SECRET",endpoint:PROVIDERS.groq.endpoint,model:PROVIDERS.groq.model};generateBrief()');
 h.run('config={provider:"offline",key:"",endpoint:"",model:""};resetGame()');
 const before=h.run('state.current.crisis.title');resolveFetch({ok:true,json:async()=>({choices:[{message:{content:h.run('JSON.stringify(OFFLINE.proxy())')}}]})});await pending;
 assert.equal(h.run('state.current.crisis.title'),before);assert.equal(h.run('state.turn'),1);
});
test('HTML from model text is escaped, not executed',()=>{
 const h=harness();h.run('state.current.crisis.title="<img src=x onerror=alert(1)>";render()');assert.match(h.nodes.get('brief').innerHTML,/&lt;img/);assert.ok(!h.nodes.get('brief').innerHTML.includes('<img src=x'));
});
test('save restores pending briefing without API calls; corrupt save resets safely',()=>{
 const first=harness();first.run('choosePolicy(2)');const saved=JSON.parse(first.storage.get('fragile-republic-regime-v2'));const restored=harness({saved});assert.equal(restored.run('state.turn'),2);assert.equal(restored.run('state.history.length'),1);
 saved.stats.military='corrupt';const invalid=harness({saved});assert.equal(invalid.run('state.turn'),1);assert.equal(invalid.run('state.stats.military'),62);
});
test('a full offline campaign runs twenty turns and saved final reports restore',()=>{
 const h=harness();h.run('for(let i=0;i<20&&!state.outcome;i++)choosePolicy(2)');
 assert.equal(h.run('state.turn'),20);assert.equal(h.run('state.history.length'),20);assert.ok(['democratic','survived'].includes(h.run('state.outcome')));
 const saved=JSON.parse(h.storage.get('fragile-republic-regime-v2'));const restored=harness({saved});assert.equal(restored.run('state.outcome'),h.run('state.outcome'));assert.equal(restored.run('state.history.length'),20);
});

test('a timed-out AI call aborts and falls back without applying a policy',async()=>{
 let expire;
 const h=harness({setTimeout:fn=>{expire=fn;return 1},clearTimeout:()=>{},fetch:async(url,options)=>new Promise((resolve,reject)=>{options.signal.addEventListener('abort',()=>reject(new Error('aborted')),{once:true})})});
 const task=h.run('config={provider:"groq",key:"TEST_SECRET",endpoint:PROVIDERS.groq.endpoint,model:PROVIDERS.groq.model};generateBrief()');
 expire();await task;assert.equal(h.run('state.current.source'),'offline');assert.match(h.run('state.notice'),/timed out/);assert.equal(h.run('state.turn'),1);assert.equal(h.run('state.history.length'),0);assert.equal(h.run('busy'),false);
});
test('democratic transition is reversible when security conditions deteriorate',()=>{
 const h=harness();h.run('state.stats={military:60,security:60,oligarchs:60,unrest:20,democracy:90,proxy:20};state.transition=true;state.current={turn:1,source:"offline",crisis:OFFLINE.security()};state.current.crisis.choices[0].effects.security=-25;state.stats.security=40;choosePolicy(0)');
 assert.equal(h.run('state.transition'),false);assert.equal(h.run('state.outcome'),null);
});
