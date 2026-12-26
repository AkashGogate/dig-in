const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');
const window={};runInNewContext(readFileSync(join(__dirname,'../voice-audio.js'),'utf8'),{window,Int16Array});
const audio=window.DigInVoiceAudio;
const ctx=()=>({session:'s',actorId:'a',role:'server',view:'server',order:{id:'order-1',revision:2,menu_revision:'menu-1',status:'draft'},menuRevision:'active'});
test('capture pin rejects switching drafts, revisions, menus, sessions and views',()=>{
 const original=ctx(), pin=audio.pin('order',original);assert.ok(audio.matches(pin,original));
 for(const mutate of [c=>c.order.id='order-2',c=>c.order.revision++,c=>c.order.menu_revision='other',c=>c.session='different',c=>c.actorId='different',c=>c.view='kitchen']){const current=ctx();mutate(current);assert.equal(audio.matches(pin,current),false);}
});
test('kitchen capture requires its pinned menu and cook/lead session',()=>{
 const c={...ctx(),role:'cook',view:'kitchen'}, pin=audio.pin('kitchen',c);assert.ok(audio.matches(pin,c));c.menuRevision='new';assert.equal(audio.matches(pin,c),false);c.menuRevision='active';c.role='server';assert.equal(audio.matches(pin,c),false);
});
test('resampler emits declared mono PCM16 duration with clipped samples',()=>{
 const source=new Float32Array(48000).fill(2);const bytes=audio.pcm16(source,48000);assert.equal(bytes.byteLength,32000);assert.equal(new Int16Array(bytes)[0],32767);
 source.fill(-2);assert.equal(new Int16Array(audio.pcm16(source,48000))[0],-32768);assert.throws(()=>audio.pcm16(source,8000));
});
test('hosted empty API origin is preserved and late startup cannot clear a newer hold',async()=>{
 const source=readFileSync(join(__dirname,'../app.js'),'utf8');assert.ok(source.includes('window.DIG_IN_API ??'));
 const begin=source.slice(source.indexOf('function beginHold('),source.indexOf('function endHold('));
 const attempts=[],button={classList:{add(){},remove(){}},setAttribute(){}};
 const sandbox={busy:false,uncertain:null,session:'s',holding:false,captureEpoch:0,voice:{live:true},state:{orders:{o:{}}},draftId:'o',kitchenRole:()=>true,feedback(){},serviceCoordination:{stopSpeech(){}},captureUi:()=>({button,status:{textContent:''}}),startLive:()=>new Promise(resolve=>attempts.push(resolve))};
 runInNewContext(begin+';this.begin=beginHold;',sandbox);sandbox.begin();sandbox.holding=false;sandbox.begin();attempts[0](false);await Promise.resolve();assert.equal(sandbox.holding,true);attempts[1](true);await Promise.resolve();
});
test('live-mic release surfaces the real clarification next to the mic instead of silently clearing',async()=>{
 const source=readFileSync(join(__dirname,'../app.js'),'utf8');
 const finish=source.slice(source.indexOf('async function finishLive('),source.indexOf('function beginHold('));
 const status={textContent:''},button={classList:{add(){},remove(){}},setAttribute(){}},field={value:'should be cleared'};
 const cap={finishing:false,cancelled:false,stopped:false,ws:null,timer:0,done:Promise.resolve(),text:'salmon and greens',error:null,confidence:0.9,target:'order',pin:{orderId:'o',revision:2},ui:{button,status,field}};
 const sandbox={clearTimeout(){},setTimeout,stopInput(){},currentCapture:()=>true,stopMedia(){},capture:cap,isNextTaskQuery:()=>false,
  dispatch:async()=>({result:{flags:[{message:'Say the table number first, or use manual entry.'},{message:'No confirmed menu items found; choose items manually.'}]}})};
 runInNewContext(finish+';this.run=finishLive;',sandbox);
 await sandbox.run(cap);
 assert.equal(field.value,'');
 assert.ok(status.textContent.includes('Heard: "salmon and greens"'),status.textContent);
 assert.ok(status.textContent.includes('Say the table number first'),status.textContent);
 assert.ok(status.textContent.includes('No confirmed menu items found'),status.textContent);
});
test('live-mic release with a clean parse keeps the original review prompt',async()=>{
 const source=readFileSync(join(__dirname,'../app.js'),'utf8');
 const finish=source.slice(source.indexOf('async function finishLive('),source.indexOf('function beginHold('));
 const status={textContent:''},button={classList:{add(){},remove(){}},setAttribute(){}},field={value:'x'};
 const cap={finishing:false,cancelled:false,stopped:false,ws:null,timer:0,done:Promise.resolve(),text:'table 3 one salmon and greens',error:null,confidence:0.9,target:'order',pin:{orderId:'o',revision:2},ui:{button,status,field}};
 const sandbox={clearTimeout(){},setTimeout,stopInput(){},currentCapture:()=>true,stopMedia(){},capture:cap,isNextTaskQuery:()=>false,
  dispatch:async()=>({result:{flags:[]}})};
 runInNewContext(finish+';this.run=finishLive;',sandbox);
 await sandbox.run(cap);
 assert.equal(status.textContent,'Review the draft and tap Confirm and send when correct.');
});
test('typed mock-voice capture also surfaces clarification next to the box, not just the top banner',async()=>{
 const source=readFileSync(join(__dirname,'../app.js'),'utf8');
 const fn=source.slice(source.indexOf('async function captureText('),source.indexOf('let voice = {'));
 const status={textContent:''},field={value:'table 3 salmon'};
 const sandbox={$:id=>({transcript:field,'capture-status':status})[id],state:{orders:{o:{id:'o',revision:2}}},draftId:'o',feedback(){},isNextTaskQuery:()=>false,
  dispatch:async()=>({result:{flags:[{message:'No confirmed menu items found; choose items manually.'}]}})};
 runInNewContext(fn+';this.run=captureText;',sandbox);
 await sandbox.run();
 assert.equal(field.value,'');
 assert.ok(status.textContent.includes('Heard: "table 3 salmon"'),status.textContent);
 assert.ok(status.textContent.includes('No confirmed menu items found'),status.textContent);
});
test('protected backend 401 marks the shared backend offline',async()=>{
 const source=readFileSync(join(__dirname,'../app.js'),'utf8');
 const request=source.slice(source.indexOf('async function request('),source.indexOf('function setBusy('));
 let online=true;
 const sandbox={API:'',connected:ok=>online=ok,AbortController,setTimeout,clearTimeout,
  fetch:async()=>({status:401,ok:false,json:async()=>{throw new Error('plain text challenge');}})};
 runInNewContext(request+';this.call=request;',sandbox);
 await assert.rejects(sandbox.call('/api/v2/state'),error=>error.status===401);
 assert.equal(online,false);
});
