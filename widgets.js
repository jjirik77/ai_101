/* W1: AI or Not? Classification with feedback. */
(function(){
'use strict';
const {esc,icon}=W;
const CSS=`
.w1{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:22px;height:100%}
.w1 .left{display:flex;flex-direction:column;gap:14px;min-height:0}
.w1 .sys{background:var(--skyt);border-radius:10px;padding:16px 20px}
.w1 .sys .n{font-size:14px;color:var(--ink2);margin:0 0 4px}
.w1 .sys p.t{font-size:22px;line-height:1.3;margin:0;font-weight:700}
.w1 fieldset{border:0;margin:0;padding:0}
.w1 legend{font-weight:700;margin-bottom:6px;padding:0}
.w1 .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.w1 .choice small{display:block;font-size:14px;color:var(--ink2)}
.w1 .q2[data-hide]{visibility:hidden}
.w1 .right{display:flex;flex-direction:column;gap:10px;min-height:0}
.w1 .defs{border:1px solid #c3ccd8;border-radius:8px;padding:10px 14px;font-size:15px;line-height:1.45;background:var(--mist)}
.w1 .defs p{margin:0 0 6px}.w1 .defs p:last-child{margin:0}
.w1 .defbtn{display:none}
.w1 .fb{margin-top:0}
.w1 .ans{font-size:15px;margin:6px 0 0}
.w1.end{display:flex;flex-direction:column;gap:12px}
.w1 .score{font-size:20px;font-weight:700;margin:0}
.w1 .missed{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.w1 .missed button{min-height:36px;border-radius:999px;border:1px solid #e7b4ae;background:var(--redt);color:var(--red);font-weight:700;padding:4px 12px;cursor:pointer;display:inline-flex;gap:6px;align-items:center;font-size:15px}
.w1 .endtext{margin:0;max-width:80ch}
.w1 textarea{resize:none}
@media (max-width:700px){
 .w1{grid-template-columns:minmax(0,1fr);gap:10px;align-content:start}
 .w1 .sys{padding:10px 14px}.w1 .sys p.t{font-size:18px}
 .w1 .left{gap:10px}
 .w1 .row{gap:8px}
 .w1 .choice{font-size:15px;padding:6px 10px}
 .w1 .defs{display:none}.w1 .defs.open{display:block;position:absolute;left:12px;right:12px;top:48px;z-index:3;box-shadow:var(--shadow);background:#fff}
 .w1 .defbtn{display:inline-flex;align-self:flex-start;min-height:36px;padding:4px 8px}
 .w1 .sys .n{display:flex;justify-content:space-between;align-items:center;margin:0}
 .w1 .fb{font-size:15px;padding:8px 12px}
 .w1 .score{font-size:18px}
 .w1 .endtext{font-size:15px}
 .w1 .missed .mt{display:none}
 .w1 .missed button{min-height:44px;min-width:56px;justify-content:center}
 .w1.end{gap:8px}
 .w1 textarea{height:72px}
}`;
function css(){if(!document.getElementById('w1css')){const s=document.createElement('style');s.id='w1css';s.textContent=CSS;document.head.appendChild(s)}}

function mount(ctx){
  css();
  const d=ctx.data,L=d.labels,N=d.items.length;
  const st={i:0,ans:d.items.map(()=>({a:null,k:null})),checked:d.items.map(()=>false),first:d.items.map(()=>null),end:false,refl:''};
  const q=ctx.query.get('state');
  if(q==='checked'){const ix=Math.max(0,Math.min(N-1,(+ctx.query.get('item')||1)-1));st.i=ix;st.ans[ix]=d.items[ix].answer==='not'?{a:'ai',k:'gen'}:{a:'not',k:null};check(true)}
  if(q==='end'){d.items.forEach((it,i)=>{const a=(i===2||i===6||i===9)?(it.answer==='not'?'pred':'not'):it.answer;st.ans[i]=a==='not'?{a:'not',k:null}:{a:'ai',k:a};st.checked[i]=true;st.first[i]=a===it.answer});st.end=true}
  function val(i){const x=st.ans[i];return x.a==='not'?'not':(x.a==='ai'&&x.k?x.k:null)}
  function check(silent){const i=st.i,v=val(i);if(!v)return;st.checked[i]=true;if(st.first[i]===null)st.first[i]=(v===d.items[i].answer);if(!silent){render();ctx.announce((v===d.items[i].answer?'Correct. ':'Not quite. ')+(v===d.items[i].answer?d.items[i].right:d.items[i].wrong))}}
  function choiceBtn(key,label,hint,pressed){return `<button type="button" class="choice" data-k="${key}" aria-pressed="${pressed}"><span class="dot"></span><span>${esc(label)}${hint?`<small>${esc(hint)}</small>`:''}</span></button>`}
  function render(){
    if(st.end)return renderEnd();
    const i=st.i,it=d.items[i],a=st.ans[i],v=val(i),ch=st.checked[i];
    const ok=v===it.answer;
    ctx.body.innerHTML=`<div class="w1">
      <div class="left">
        <div class="sys"><p class="n"><span>System ${i+1} of ${N}</span><button type="button" class="btn3 defbtn" aria-expanded="false">${icon('info')}Definitions</button></p><p class="t" tabindex="-1" data-first>${esc(it.text)}</p></div>
        <fieldset><legend>${esc(L.q1)}</legend><div class="row">${choiceBtn('ai',L.ai,'',a.a==='ai')}${choiceBtn('not',L.not,'',a.a==='not')}</div></fieldset>
        <fieldset class="q2" ${a.a==='ai'?'':'data-hide aria-hidden="true"'}><legend>${esc(L.q2)}</legend><div class="row">${choiceBtn('pred',L.pred,L.predHint,a.k==='pred')}${choiceBtn('gen',L.gen,L.genHint,a.k==='gen')}</div></fieldset>
      </div>
      <div class="right">
        <div class="defs">${d.definitions.map(x=>`<p><strong>${esc(x.term)}:</strong> ${esc(x.text)}</p>`).join('')}</div>
        ${ch&&v?`<div class="fb ${ok?'ok':'no'}"><div class="fh">${icon(ok?'check':'x')}${ok?'Correct':'Not quite'}</div><p>${esc(ok?it.right:it.wrong)}</p><p class="ans"><strong>Answer:</strong> ${esc(it.answerLabel)}</p></div>`:''}
      </div></div>`;
    if(a.a!=='ai')ctx.body.querySelectorAll('.q2 button').forEach(b=>b.tabIndex=-1);
    ctx.body.querySelectorAll('.choice').forEach(b=>b.addEventListener('click',()=>{
      const k=b.dataset.k;
      if(k==='ai'||k==='not'){st.ans[i]={a:k,k:k==='ai'?st.ans[i].k:null}}else{st.ans[i].k=k}
      st.checked[i]=false;render();
      const nb=ctx.body.querySelector(`.choice[data-k="${k}"]`);nb&&nb.focus();
      if(k==='ai'&&!st.ans[i].k)ctx.announce('Now choose what kind of AI.');
    }));
    const db=ctx.body.querySelector('.defbtn'),df=ctx.body.querySelector('.defs');
    db.addEventListener('click',()=>{const o=df.classList.toggle('open');db.setAttribute('aria-expanded',o)});
    foot();
  }
  function foot(){
    const i=st.i,v=val(i),ch=st.checked[i];
    const last=i===N-1;
    ctx.foot.innerHTML=`<button type="button" class="btn2" id="w1b" ${i===0?'disabled':''}>${icon('back')}Back</button>
      <div class="bar"><i></i></div>
      ${ch?`<button type="button" class="btn" id="w1n">${last?'See results':'Next'}${icon('next')}</button>`:`<button type="button" class="btn" id="w1c" ${v?'':'aria-disabled="true"'}>Check</button>`}`;
    ctx.setProgress(`Item ${i+1} of ${N}`,st.checked.filter(Boolean).length/N);
    const b=ctx.foot.querySelector('#w1b');b.addEventListener('click',()=>{if(st.i>0){st.i--;render();focusFirst()}});
    const c=ctx.foot.querySelector('#w1c');if(c)c.addEventListener('click',()=>{if(!val(st.i)){ctx.announce('Choose an answer first.');return}check();ctx.foot.querySelector('#w1n').focus()});
    const n=ctx.foot.querySelector('#w1n');if(n)n.addEventListener('click',()=>{if(st.i<N-1){st.i++;render();focusFirst()}else{st.end=true;render();focusFirst()}});
  }
  function focusFirst(){const f=ctx.body.querySelector('[data-first]');f&&f.focus()}
  function renderEnd(){
    const score=st.first.filter(x=>x===true).length;
    const missed=d.items.map((it,i)=>i).filter(i=>st.first[i]!==true);
    ctx.body.innerHTML=`<div class="w1 end">
      <p class="score" tabindex="-1" data-first>First try: ${score} of ${N} correct</p>
      ${missed.length?`<div><p style="margin:0 0 6px;font-weight:700">Missed on the first try</p><ul class="missed">${missed.map(i=>`<li><button type="button" data-i="${i}" aria-label="Item ${i+1}: ${esc(d.items[i].text)}">${icon('x')}${i+1}<span class="mt">. ${esc(d.items[i].text.length>48?d.items[i].text.slice(0,46)+'...':d.items[i].text)}</span></button></li>`).join('')}</ul></div>`:''}
      <p class="endtext">${esc(d.endText)}</p>
      <div><label for="w1r">${esc(d.reflection)}</label><textarea id="w1r" rows="4">${esc(st.refl)}</textarea></div>
      <p style="margin:0"><button type="button" class="btn2" id="w1cp">${icon('copy')}Copy my answer</button> <span class="small" id="w1cs" aria-live="polite"></span></p>
    </div>`;
    ctx.body.querySelectorAll('.missed button').forEach(b=>b.addEventListener('click',()=>{st.end=false;st.i=+b.dataset.i;render();focusFirst()}));
    const ta=ctx.body.querySelector('#w1r');ta.addEventListener('input',()=>st.refl=ta.value);
    ctx.body.querySelector('#w1cp').addEventListener('click',()=>W.copy(d.reflection+'\n'+ta.value).then(ok=>{ctx.body.querySelector('#w1cs').textContent=ok?'Copied.':'Select the text and copy it.'}));
    ctx.foot.innerHTML=`<button type="button" class="btn2" id="w1b">${icon('back')}Back</button><div class="bar"><i></i></div><button type="button" class="btn2" id="w1s">${icon('restart')}Start over</button>`;
    ctx.setProgress('Results',1);
    ctx.foot.querySelector('#w1b').addEventListener('click',()=>{st.end=false;st.i=N-1;render();focusFirst()});
    ctx.foot.querySelector('#w1s').addEventListener('click',()=>{st.i=0;st.end=false;st.ans=d.items.map(()=>({a:null,k:null}));st.checked=d.items.map(()=>false);st.first=d.items.map(()=>null);render();focusFirst()});
  }
  render();
  return {};
}
function text(d){
  return `<p>${d.instructions.replace(/<\/?p>/g,'')}</p>
  <p>${d.definitions.map(x=>`<strong>${esc(x.term)}:</strong> ${esc(x.text)}`).join('<br>')}</p>
  <ol>${d.items.map(it=>`<li><strong>${esc(it.text)}</strong><br>Answer: ${esc(it.answerLabel)}<br>If correct: ${esc(it.right)}<br>If wrong: ${esc(it.wrong)}</li>`).join('')}</ol>
  <p>${esc(d.endText)}</p><p><strong>Reflection:</strong> ${esc(d.reflection)}</p>`;
}
W.register('w1',{title:'AI or Not?',mount,text});
})();

/* W2: Next-Word Predictor. Simulation of likely-next-word generation. */
(function(){
'use strict';
const {esc,icon,SEM}=W;
const CSS=`
.w2{display:grid;grid-template-columns:minmax(0,1fr) 260px;grid-template-rows:auto minmax(0,1fr);gap:14px 20px;height:100%}
.w2 .sent{grid-column:1/-1;margin:0;padding:30px 14px 10px;min-height:96px}
.w2 .sent::before{content:"Your sentence"}
.w2 .sent p{margin:0;font-size:18px;line-height:1.55}
.w2 .sent .pr{color:var(--ink2)}
.w2 .sent .tk{background:#fff;border:1px solid #c3ccd8;border-radius:5px;padding:0 5px;margin:0 1px;font-weight:700;color:var(--ink)}
.w2 .sent .cur{display:inline-block;width:2px;height:1.1em;background:var(--lake);vertical-align:-.15em;margin-left:3px}
.w2 .mid{display:flex;flex-direction:column;gap:8px;min-height:0}
.w2 .mid h3{margin:0;font-size:16px}
.w2 .opts{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}
.w2 .opt{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);align-items:center;gap:12px;width:100%;min-height:44px;text-align:left;background:#fff;border:1px solid var(--line);border-radius:6px;padding:6px 12px;cursor:pointer;font-size:16px}
.w2 .opt:hover{background:var(--skyt)}
.w2 .opt .wd{font-weight:700}
.w2 .opt .lk{display:flex;align-items:center;gap:8px}
.w2 .opt .lk .bar{flex:1;height:12px}
.w2 .opt .lk .bar i{background:var(--sky);border-right:2px solid var(--lake)}
.w2 .opt .lk b{font-variant-numeric:tabular-nums;min-width:3ch;text-align:right;font-size:15px}
.w2 .lbl{font-size:13px;color:var(--ink2);margin:0}
.w2 .verdict{display:flex;flex-direction:column;gap:8px}
.w2 .verdict .fb{margin:0}
.w2 .fact{border:2px solid var(--grn);border-radius:8px;padding:8px 12px;background:#fff;font-size:15px}
.w2 .fact p{margin:0}
.w2 .acts{display:flex;gap:8px;flex-wrap:wrap}
.w2 .rail{display:flex;flex-direction:column;gap:10px;min-height:0}
.w2 .rail .box{border:1px solid #c3ccd8;border-radius:8px;padding:8px 12px;background:var(--mist)}
.w2 .rail .rl{font-size:14px;font-weight:700;margin:0 0 2px}
.w2 .rail .btn,.w2 .rail .btn2{width:100%}
.w2 .log{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.w2 .log li{font-size:13px;line-height:1.35;background:#fff;border:1px solid #c3ccd8;border-radius:6px;padding:5px 8px}
.w2 .log .vh2{display:block;font-weight:700;font-size:13px}
.w2 .log .vh2 .ic{margin-right:3px}
.w2 .logbtn{display:none}
.w2 .debrief{position:absolute;inset:0;background:#fff;z-index:4;padding:14px 18px;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:22px}
.w2 .debrief h3{margin:0 0 8px;font-size:20px}
.w2 .debrief p{margin:0 0 8px;font-size:15px;line-height:1.45}
.w2 .debrief textarea{resize:none;height:110px}
.w2 .debrief .ph{display:none}
.w2 .redc{color:var(--red)}.w2 .yelc{color:var(--yel)}.w2 .grnc{color:var(--grn)}
@media (max-width:700px){
 .w2{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);gap:8px}
 .w2 .sent{min-height:0;padding:28px 10px 8px}.w2 .sent p{font-size:16px;line-height:1.45}
 .w2 .rail{order:-1;flex-direction:row;flex-wrap:wrap;gap:6px;align-items:center}
 .w2 .rail .box{padding:0 6px;background:none;border:0;display:flex;align-items:center;gap:4px}
 .w2 .rail .rl{display:none}
 .w2 .rail .btn,.w2 .rail .btn2{width:auto;padding:6px 10px;font-size:15px}
 .w2 .rail .logwrap{display:none}
 .w2 .rail .logwrap.open{display:block;position:absolute;left:12px;right:12px;top:10px;z-index:5;background:#fff;box-shadow:var(--shadow);border:1px solid #c3ccd8;border-radius:8px;padding:10px}
 .w2 .logbtn{display:inline-flex}
 .w2tl{display:none}
 .w2 .opt{grid-template-columns:minmax(0,1fr) 110px;gap:8px;padding:4px 10px;font-size:15px}
 .w2 .mid h3{font-size:15px}
 .w2 .verdict .fb{font-size:14px;padding:6px 10px}.w2 .verdict .fb p{margin:0}
 .w2 .fact{font-size:14px;padding:6px 10px}
 .w2 .debrief{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;align-content:start;padding:8px 12px;gap:6px}
 .w2 .debrief h3{font-size:17px;margin:0 0 4px}
 .w2 .debrief .ph{display:block;margin:6px 0 0}
 .w2 .debrief[data-view=text] .drf,.w2 .debrief[data-view=refl] .dtx{display:none}
 .w2 .debrief textarea{height:120px}
 .w2 .debrief p{font-size:14px;margin:0 0 6px}
}`;
function css(){if(!document.getElementById('w2css')){const s=document.createElement('style');s.id='w2css';s.textContent=CSS;document.head.appendChild(s)}}
const SEMC={false:'redc',yel:'yelc',verified:'grnc'};
const SEMI={false:'x',yel:'caution',verified:'check'};
function join(toks){let s='';toks.forEach(t=>{s+=(/^[,.]/.test(t)?'':' ')+t});return s}

function mount(ctx){
  css();
  const d=ctx.data,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st={made:0,toks:[],node:'root',end:null,high:false,log:[],highDone:0,fact:false,debrief:false,refl:'',timer:null,logOpen:false};
  const q=ctx.query.get('state');
  if(q==='done'){
    st.log=[{s:join(['March','15',', and','students must submit a form to the Registrar.']),v:'A',high:false},{s:join(['usually','around','two weeks before finals.']),v:'B',high:true},{s:join(['listed','in the academic calendar.',"Check the Registrar's page for this term."]),v:'C',high:true}];
    st.toks=['the','end of week twelve.'];st.node=null;st.end='D';st.high=true;st.highDone=3;st.fact=true;
    st.log.push({s:join(st.toks),v:'D',high:true});st.log=st.log.slice(-3);
  }
  if(q==='debrief'||q==='debrief2'){if(q==='debrief2')st.dview='refl';st.highDone=3;st.debrief=true;st.log=[{s:join(['March','15','.']),v:'A',high:false}]}
  function choices(){return st.node?d.nodes[st.node]:[]}
  function pick(c,silent){
    st.toks.push(c.t);
    if(c.end){st.made++;st.end=c.end;st.node=null;st.log.push({s:join(st.toks),v:c.end,high:st.high});if(st.log.length>3)st.log.shift();if(st.high)st.highDone++;
      if(!silent)ctx.announce('Sentence complete: '+d.prompt+join(st.toks)+' '+d.verdicts[c.end].head)}
    else{st.node=c.next;if(!silent)ctx.announce('Added '+c.t)}
  }
  function auto(){
    if(st.timer){stop();return}
    if(st.end)reset(false);
    const step=()=>{const cs=choices();if(!cs.length){stop();return}
      let c=cs[0];if(st.high){let r=Math.random()*100,acc=0;for(const x of cs){acc+=x.p;if(r<acc){c=x;break}}}
      pick(c,true);render();if(st.end){stop();ctx.announce('Sentence complete: '+d.prompt+join(st.toks)+' '+d.verdicts[st.end].head)}};
    if(reduce){while(!st.end)pick(pickAuto(),true);render();ctx.announce('Sentence complete: '+d.prompt+join(st.toks)+' '+d.verdicts[st.end].head);return}
    st.timer=setInterval(step,400);step();render();
  }
  function pickAuto(){const cs=choices();let c=cs[0];if(st.high){let r=Math.random()*100,acc=0;for(const x of cs){acc+=x.p;if(r<acc){c=x;break}}}return c}
  function stop(){if(st.timer){clearInterval(st.timer);st.timer=null}render()}
  function reset(r=true){st.toks=[];st.node='root';st.end=null;st.fact=false;if(r)render()}
  function undo(){if(st.timer)return;if(!st.toks.length)return;
    const t=st.toks.slice(0,-1);reset(false);t.forEach(x=>{const c=choices().find(y=>y.t===x);if(c)pick(c,true)});render();ctx.announce('Removed last word')}
  function render(){
    const cs=choices();
    const sent=`<div class="aiout sent"><p><span class="pr">${esc(d.prompt)}</span>${st.toks.map(t=>(/^[,.]/.test(t)?'':' ')+`<span class="tk">${esc(t.replace(/^, /,', ').trim())}</span>`).join('')}${st.end?'':'<span class="cur" aria-hidden="true"></span>'}</p></div>`;
    let mid;
    if(!st.end){
      mid=`<div class="mid"><h3 id="w2h">Choose the next word</h3>
      <ul class="opts" aria-labelledby="w2h">${cs.map((c,i)=>`<li><button type="button" class="opt" data-i="${i}" ${i===0?'data-first':''} aria-label="${esc(c.t)}, ${c.p} percent" ${st.timer?'aria-disabled="true"':''}><span class="wd">${esc(c.t)}</span><span class="lk" aria-hidden="true"><span class="bar"><i style="width:${c.p}%"></i></span><b>${c.p}%</b></span></button></li>`).join('')}</ul>
      <p class="lbl">${esc(d.likelihoodLabel)}</p></div>`;
    }else{
      const v=d.verdicts[st.end];
      mid=`<div class="mid verdict"><div class="fb ${v.sem==='verified'?'ok':v.sem==='yel'?'mid':'no'}" tabindex="-1" data-first><div class="fh">${icon(SEMI[v.sem])}${esc(v.head)}</div><p>${esc(v.text)}</p></div>
      ${st.fact?`<div class="fact">${d.fact}</div>`:''}
      <div class="acts">${st.fact?'':`<button type="button" class="btn2" id="w2f">${icon('book')}${esc(d.factButton)}</button>`}<button type="button" class="btn" id="w2new">${icon('restart')}New sentence</button></div></div>`;
    }
    const logHTML=st.log.length?`<ul class="log">${st.log.slice().reverse().map(l=>{const v=d.verdicts[l.v];return `<li><span class="vh2 ${SEMC[v.sem]}">${icon(SEMI[v.sem])}${esc(v.head)} <span style="color:var(--ink2);font-weight:400">· ${l.high?'High':'Low'}</span></span>${esc(d.prompt.split(' ').slice(-1)[0]==='is'?'...is':'')}${esc(l.s)}</li>`}).join('')}</ul>`:'<p class="small" style="margin:0">Sentences you finish appear here.</p>';
    const rail=`<div class="rail">
      <div class="box"><p class="rl">Randomness</p><button type="button" class="switch" role="switch" aria-checked="${st.high}" id="w2sw"><span class="vh">Randomness</span><span class="tr" aria-hidden="true"></span><span class="st">${st.high?'High':'Low'}</span></button></div>
      <button type="button" class="btn" id="w2auto">${st.timer?icon('close')+'Stop':icon('next')+'Auto-complete'}</button>
      <button type="button" class="btn2 logbtn" id="w2lb" aria-expanded="${st.logOpen}">Your sentences (${st.log.length})</button>
      <div class="logwrap ${st.logOpen?'open':''}"><p class="rl">Sentences you made</p>${logHTML}</div>
    </div>`;
    const deb=st.debrief?`<div class="debrief" role="region" aria-label="What just happened?" data-view="${st.dview||'text'}"><div class="dtx">${d.debrief}<p class="ph"><button type="button" class="btn" id="w2wr">${icon('pencil')}Write your answer</button></p></div><div class="drf"><p class="ph"><button type="button" class="btn3" id="w2rr">${icon('back')}Reread</button></p><label for="w2r">${esc(d.reflection)}</label><textarea id="w2r">${esc(st.refl)}</textarea><p style="margin:8px 0 0;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn2" id="w2cp">${icon('copy')}Copy my answer</button><button type="button" class="btn" id="w2bk">${icon('back')}Back to the predictor</button></p><p class="small" id="w2cs" aria-live="polite"></p></div></div>`:'';
    ctx.body.innerHTML=`<div class="w2">${sent}${mid}${rail}${deb}</div>`;
    const B=ctx.body;
    B.querySelectorAll('.opt').forEach(b=>b.addEventListener('click',()=>{if(st.timer)return;pick(cs[+b.dataset.i]);render();const f=B.querySelector('[data-first]');f&&f.focus()}));
    const sw=B.querySelector('#w2sw');sw.addEventListener('click',()=>{st.high=!st.high;render();B.querySelector('#w2sw').focus();ctx.announce('Randomness '+(st.high?'high':'low'))});
    B.querySelector('#w2auto').addEventListener('click',()=>{auto();const a=B.querySelector('#w2auto');a&&a.focus()});
    const lb=B.querySelector('#w2lb');lb.addEventListener('click',()=>{st.logOpen=!st.logOpen;render();B.querySelector('#w2lb').focus()});
    const f=B.querySelector('#w2f');if(f)f.addEventListener('click',()=>{st.fact=true;render();const n=B.querySelector('#w2new');n&&n.focus()});
    const nw=B.querySelector('#w2new');if(nw)nw.addEventListener('click',()=>{reset();const x=B.querySelector('[data-first]');x&&x.focus()});
    if(st.debrief){const ta=B.querySelector('#w2r');ta.addEventListener('input',()=>st.refl=ta.value);
      B.querySelector('#w2cp').addEventListener('click',()=>W.copy(d.reflection+'\n'+ta.value).then(ok=>{B.querySelector('#w2cs').textContent=ok?'Copied.':'Select the text and copy it.'}));
      B.querySelector('#w2bk').addEventListener('click',()=>{st.debrief=false;st.dview='text';render();foot()});
      B.querySelector('#w2wr').addEventListener('click',()=>{st.dview='refl';render();B.querySelector('#w2r').focus()});
      B.querySelector('#w2rr').addEventListener('click',()=>{st.dview='text';render();B.querySelector('#w2wr').focus()})}
    foot();
  }
  function foot(){
    const ready=st.highDone>=3;
    ctx.foot.innerHTML=`<button type="button" class="btn2" id="w2u" ${st.toks.length&&!st.timer?'':'disabled'}>${icon('back')}Undo</button>
    <button type="button" class="btn3" id="w2s" aria-label="Start over">${icon('restart')}<span class="w2tl">Start over</span></button>
    <div class="bar"><i></i></div>
    <button type="button" class="btn" id="w2d" ${ready?'':'aria-disabled="true"'}>What just happened?</button>`;
    ctx.setProgress(`Sentences made: ${Math.max(st.made,st.log.length)}`+(st.high?` · High randomness: ${Math.min(st.highDone,3)} of 3`:''),Math.min(st.highDone,3)/3);
    ctx.foot.querySelector('#w2u').addEventListener('click',undo);
    ctx.foot.querySelector('#w2s').addEventListener('click',()=>{stop();reset()});
    ctx.foot.querySelector('#w2d').addEventListener('click',()=>{if(!ready){ctx.announce('Finish Round 2 first: set randomness to High and auto-complete three sentences.');return}st.debrief=true;render();const h=ctx.body.querySelector('.debrief h3');if(h){h.tabIndex=-1;h.focus()}});
  }
  render();
  return {destroy(){if(st.timer)clearInterval(st.timer)}};
}
function text(d){
  const lines=[];
  function walk(node,toks){d.nodes[node].forEach(c=>{const t=toks.concat([[c.t,c.p]]);if(c.end)lines.push({t,v:c.end});else walk(c.next,t)})}
  walk('root',[]);
  return `${d.instructions}<p><strong>Starting text:</strong> "${esc(d.prompt)}"</p><p><em>${esc(d.likelihoodLabel)}</em></p>
  <h5>Step 1 choices</h5><ul>${d.nodes.root.map(c=>`<li>${esc(c.t)} (${c.p}%)</li>`).join('')}</ul>
  <h5>Every possible sentence, with its verdict</h5><ol>${lines.map(l=>{const v=d.verdicts[l.v];return `<li>${esc(d.prompt)}${esc(join(l.t.map(x=>x[0])))} <br><small>Word likelihoods: ${l.t.map(x=>esc(x[0])+' '+x[1]+'%').join(', ')}</small><br><strong>${esc(v.head)}</strong> ${esc(v.text)}</li>`}).join('')}</ol>
  <h5>${esc(d.factButton)}</h5>${d.fact}${d.debrief.replace(/<h3>/g,'<h5>').replace(/<\/h3>/g,'</h5>')}<p><strong>Reflection:</strong> ${esc(d.reflection)}</p>`;
}
W.register('w2',{title:'Next-Word Predictor',mount,text});
})();

/* W3 Prompt Builder (Module 2). Content: build/src/data/w3.json (from 03_manuscript_M2.md Part 3). */
(function(){
'use strict';
const {esc,icon}=W;
const CSS=`
.w3{height:100%;display:grid;grid-template-columns:320px minmax(0,1fr) minmax(0,1.3fr);gap:16px}
.w3.wide{grid-template-columns:320px minmax(0,1fr)}
.w3.wide .w3-prompt{display:none}
.w3 h3{font-size:16px;margin:0 0 6px;display:flex;align-items:center;gap:8px}
.w3 .col{display:flex;flex-direction:column;min-height:0}
.w3 .scen{font-size:14px;color:var(--ink2);margin:0 0 8px;line-height:1.35}
.w3 .parts{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.w3 .part{position:relative;display:flex;align-items:center;gap:10px;border:1px solid #c3ccd8;border-radius:8px;padding:5px 8px 5px 10px;background:#fff;margin:0}
.w3 .part.off{background:var(--mist)}
.w3 .part.off .pn b{color:var(--ink2);text-decoration:line-through}
.w3 .num{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;color:#fff;background:var(--lake)}
.w3 .part.off .num{background:#8a99ad}
.w3 .pn{flex:1;font-size:15px;line-height:1.3}
.w3 .pn b{display:block}
.w3 .pn span{font-size:13px;color:var(--ink2)}
.w3 .lock{display:inline-flex;align-items:center;gap:6px;font-size:14px;color:var(--ink2);min-height:44px;padding:0 4px}
.w3 .tip{position:absolute;left:calc(100% + 10px);top:-4px;width:300px;z-index:6;background:#fff;border:1px solid var(--line);border-radius:8px;box-shadow:var(--shadow);padding:10px 12px;font-size:14px;line-height:1.4;display:none}
.w3 .tip.on{display:block}
.w3 .tip b{display:block;font-size:13px;color:var(--ink2)}
.w3 .ptext{flex:1;min-height:0;border:2px solid var(--lake);border-radius:8px;padding:10px 12px;font-size:15px;line-height:1.55;background:#fff;overflow:hidden}
.w3 .ptext .seg{border-bottom:3px solid var(--c);padding-bottom:1px}
.w3 .ptext sup{font-size:11px;font-weight:700;color:var(--ink);background:var(--skyt);border-radius:3px;padding:0 3px;margin-right:2px}
.w3 .ans{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px}
.w3 .why{flex:none;margin:0;padding:8px 12px;font-size:15px}
.w3 .why .fh{font-size:14px}
.w3 .out{flex:1;min-height:0;position:relative;border:1px dashed var(--line);background:var(--mist);border-radius:8px;padding:8px 14px 6px;display:flex;flex-direction:column}
.w3 .out.flash{animation:w3f .9s ease-out}
@keyframes w3f{0%{box-shadow:0 0 0 4px var(--sky)}100%{box-shadow:0 0 0 0 transparent}}
.w3 .tag{font-size:12px;color:var(--ink2);margin:0 0 4px;line-height:1.35}
.w3 .tag b{font-size:13px;background:var(--tag);color:var(--ink);padding:1px 7px;border-radius:4px;margin-right:6px}
.w3 .obody{flex:1;min-height:0;position:relative;overflow:hidden;font-size:15px;line-height:1.45}
.w3 .obody ol{margin:0;padding-left:1.6em}
.w3 .obody li{margin:0 0 6px}
.w3 .obody p{margin:0}
.w3 .opager{flex:none;display:flex;align-items:center;gap:6px;justify-content:flex-end;font-size:14px;color:var(--ink2);min-height:0}
.w3 .opager:empty{display:none}
.w3 .opager .btn3{min-height:36px;padding:4px 8px;font-size:14px}
.w3 .opager .btn3:disabled{color:var(--ink2);opacity:.55;cursor:default}
.w3 .hd{display:flex;align-items:center;gap:8px;justify-content:space-between}
.w3 .hd .btn3{min-height:36px;padding:4px 8px;font-size:14px}
.w3 .chip{font-size:13px;font-weight:700;background:var(--skyt);color:var(--lake);border-radius:999px;padding:2px 10px}
.w3 .refl{flex:1;display:flex;flex-direction:column;gap:10px}
.w3 .refl textarea{flex:1;min-height:120px;max-height:240px;resize:none}
.w3-foot{display:flex;align-items:center;gap:6px;width:100%}
.w3-foot .lbl{font-size:14px;color:var(--ink2);font-weight:700}
.w3-foot .btn2,.w3-foot .btn3{min-height:40px;padding:6px 12px;font-size:15px}
.w3-foot .sp{flex:1}
.w3-tabs{display:none}
@media (max-width:1100px){.w3{grid-template-columns:290px minmax(0,1fr) minmax(0,1.2fr)}.w3 .tip{width:240px}}
@media (max-height:620px){.w3 .pn span{display:none}.w3 .scen{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.w3 .part{padding:0 8px 0 10px}.w3 .why{padding:6px 10px;font-size:14px}}
@media (max-width:860px){.w3,.w3.wide{grid-template-columns:minmax(0,1fr)}.w3 .col{display:none}.w3 .col.tab-on{display:flex}.w3.wide .w3-prompt.tab-on{display:flex}
 .w3 .tip{left:8px;right:8px;top:100%;width:auto}
 .w3-foot .pre{display:none}.w3-tabs{display:flex;width:100%;gap:4px}.w3-tabs button{flex:1;min-height:44px;border:0;background:none;border-bottom:3px solid transparent;font-weight:700;color:var(--ink2);font-size:15px;position:relative}
 .w3-tabs button[aria-selected=true]{color:var(--lake);border-bottom-color:var(--lake)}
 .w3-tabs .badge{position:absolute;top:6px;right:8px;width:9px;height:9px;border-radius:50%;background:var(--vio)}
 .w3 .hd .wideb{display:none}}
`;
const SHADES=['#1b5e9e','#4fb3e8','#164d82','#7cc4ec','#2f7fc2','#a9d7f2'];
function state(on){
  const c=on.context,f=on.format,others=['role','format','context','limits','examples'].some(k=>on[k]);
  if(!others)return 'D';
  if(!c&&!f)return 'D';
  if(!c)return 'B';
  if(!f)return 'C';
  return 'A';
}
function inline(t){return esc(t).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')}
function renderOut(body){
  const lines=body.split('\n');const items=[];let para=[];
  lines.forEach(l=>{const m=l.match(/^(\d+)\.\s+(.*)$/);if(m)items.push({n:+m[1],parts:[m[2]]});else if(l.trim()){if(items.length)items[items.length-1].parts.push(l.trim());else para.push(l.trim())}});
  let h=para.length?`<p>${para.join(' ').split(/(?<=[.!?;])\s+/).map(x=>`<span class="s">${inline(x)} </span>`).join('')}</p>`:'';
  if(items.length)h+='<ol>'+items.map(it=>`<li value="${it.n}">${it.parts.map(inline).join('<br>')}</li>`).join('')+'</ol>';
  return h;
}
function paginate(box,pager,page,onChange){
  const kids=[...box.querySelectorAll(':scope > ol > li, :scope > p > .s')];
  kids.forEach(k=>k.hidden=false);
  const avail=box.clientHeight;const pages=[];let start=null,cur=[];
  kids.forEach(k=>{const top=k.offsetTop,bot=top+k.offsetHeight;if(start===null)start=top;if(bot-start>avail&&cur.length){pages.push(cur);cur=[];start=top}cur.push(k)});
  if(cur.length)pages.push(cur);
  const n=pages.length;page=Math.min(page,n-1);
  pages.forEach((p,i)=>p.forEach(k=>k.hidden=i!==page));
  if(n>1){pager.innerHTML=`<span>Part ${page+1} of ${n}</span><button type="button" class="btn3" data-pg="-1" ${page===0?'disabled':''}>${icon('back')}Previous</button><button type="button" class="btn3" data-pg="1" ${page===n-1?'disabled':''}>More${icon('next')}</button>`;
    pager.querySelectorAll('button').forEach(b=>b.onclick=()=>onChange(page+ +b.dataset.pg))}
  else pager.innerHTML='';
  return {n,page};
}
W.register('w3',{title:'Prompt Builder',
mount(ctx){
  const d=ctx.data;const on={};d.fields.forEach(f=>on[f.id]=true);
  let wide=false,pg=0,view='answer',tab='parts',lastState=null,badge=false,refl='';
  if(!document.getElementById('w3-css')){const s=document.createElement('style');s.id='w3-css';s.textContent=CSS;document.head.appendChild(s)}
  const q=ctx.query.get('state');
  if(q==='B'){on.context=false}else if(q==='C'){on.format=false}else if(q==='D'){d.fields.forEach(f=>on[f.id]=f.locked)}
  if(ctx.query.get('tab'))tab=ctx.query.get('tab');
  const root=document.createElement('div');root.className='w3';ctx.body.appendChild(root);
  root.innerHTML=`
  <div class="col w3-parts"><h3>Prompt parts</h3><p class="scen"><strong>Scenario:</strong> ${esc(d.scenario)}</p><ul class="parts">${d.fields.map((f,i)=>`
    <li class="part" data-id="${f.id}"><span class="num" aria-hidden="true">${i+1}</span><span class="pn"><b>${esc(f.name)}</b><span>${esc(f.help)}</span></span>
    ${f.locked?`<span class="lock" tabindex="0" aria-describedby="w3t-${f.id}">${icon('lock')}Always on</span>`:`<button type="button" class="switch" role="switch" aria-checked="true" aria-describedby="w3t-${f.id}" aria-label="${esc(f.name)}" ${i===0?'data-first':''}><span class="tr"></span><span class="st">On</span></button>`}
    <span class="tip" role="tooltip" id="w3t-${f.id}"><b>${esc(f.name)} text</b>${esc(f.text)}</span></li>`).join('')}</ul></div>
  <div class="col w3-prompt"><h3>Assembled prompt</h3><div class="ptext" aria-live="off"></div></div>
  <div class="col w3-answer"><div class="ans"></div></div>`;
  const foot=ctx.foot;
  foot.innerHTML=`<div class="w3-foot"><span class="pre lbl">Try:</span>
   <button type="button" class="btn2 pre" data-p="all">All parts on</button><button type="button" class="btn2 pre" data-p="context">Context off</button><button type="button" class="btn2 pre" data-p="format">Format off</button><button type="button" class="btn2 pre" data-p="task">Task only</button>
   <span class="sp pre"></span><button type="button" class="btn3 pre" data-r>${icon('pencil')}Reflect</button>
   <div class="w3-tabs" role="tablist" aria-label="Prompt Builder views">${['parts','prompt','answer','reflect'].map(t=>`<button type="button" role="tab" data-t="${t}" aria-selected="false">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div></div>`;
  const ptext=root.querySelector('.ptext'),ans=root.querySelector('.ans');
  function preset(p){d.fields.forEach(f=>on[f.id]=f.locked||p==='all'||(p!=='task'&&f.id!==p));if(view==='reflect')view='answer';update()}
  foot.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>preset(b.dataset.p));
  foot.querySelector('[data-r]').onclick=()=>{view=view==='reflect'?'answer':'reflect';update(true)};
  foot.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;if(tab==='reflect')view='reflect';else if(tab==='answer'){view='answer';badge=false}update(true)});
  root.querySelectorAll('.switch').forEach(sw=>sw.onclick=()=>{const id=sw.closest('.part').dataset.id;on[id]=!on[id];update()});
  // tooltips on hover and focus, Esc to dismiss
  root.querySelectorAll('.part').forEach(p=>{const t=p.querySelector('.tip');const show=()=>{root.querySelectorAll('.tip.on').forEach(x=>x.classList.remove('on'));t.classList.add('on')},hide=()=>t.classList.remove('on');
    p.addEventListener('mouseenter',show);p.addEventListener('mouseleave',hide);p.addEventListener('focusin',show);p.addEventListener('focusout',hide)});
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.querySelector('.tip.on')){e.stopPropagation();root.querySelectorAll('.tip.on').forEach(x=>x.classList.remove('on'))}});
  function update(noAnnounce){
    root.querySelectorAll('.part').forEach(p=>{const id=p.dataset.id,sw=p.querySelector('.switch');p.classList.toggle('off',!on[id]);if(sw){sw.setAttribute('aria-checked',on[id]);sw.querySelector('.st').textContent=on[id]?'On':'Off'}});
    ptext.innerHTML=d.fields.map((f,i)=>on[f.id]?`<span class="seg" style="--c:${SHADES[i]}"><sup>${i+1}</sup>${esc(f.text)}</span>`:'').filter(Boolean).join(' ');
    const s=state(on);const changed=lastState&&s!==lastState;if(lastState!==s)pg=0;
    if(changed&&!noAnnounce){ctx.announce('Output updated: State '+s);if(tab!=='answer')badge=true}
    lastState=s;const st=d.states[s];
    ctx.setProgress('Showing State '+s);
    root.classList.toggle('wide',wide);
    if(view==='reflect'){
      ans.innerHTML=`<div class="hd"><h3>${icon('pencil')}Reflect</h3><button type="button" class="btn3" data-back>${icon('back')}Back to the answer</button></div>
      <div class="refl"><label for="w3-refl">${esc(d.reflection)}</label><textarea id="w3-refl" rows="5"></textarea><p style="margin:0"><button type="button" class="btn2" data-copy>${icon('copy')}Copy my answer</button> <span class="small" aria-live="polite" data-msg></span></p></div>`;
      const ta=ans.querySelector('textarea');ta.value=refl;ta.oninput=()=>refl=ta.value;
      ans.querySelector('[data-back]').onclick=()=>{view='answer';if(tab==='reflect')tab='answer';update(true)};
      ans.querySelector('[data-copy]').onclick=()=>W.copy(d.reflection+'\n\n'+refl).then(ok=>ans.querySelector('[data-msg]').textContent=ok?'Copied.':'Select the text and copy it.');
    }else{
      ans.innerHTML=`<div class="hd"><h3>Answer <span class="chip">State ${s}</span></h3><button type="button" class="btn3 wideb" aria-pressed="${wide}">${icon(wide?'back':'expand')}${wide?'Show the prompt again':'Show the whole answer'}</button></div>
      <div class="fb info why"><div class="fh">${icon('info')}What changed</div>${esc(st.explain)}</div>
      <div class="out${changed?' flash':''}"><p class="tag"><b>SAMPLE AI OUTPUT</b>${esc(st.note)}</p><div class="obody">${renderOut(st.body)}</div><div class="opager"></div></div>`;
      ans.querySelector('.wideb').onclick=()=>{wide=!wide;pg=0;update(true);ans.querySelector('.wideb').focus()};
      layout();
    }
    root.querySelectorAll('.col').forEach(c=>c.classList.remove('tab-on'));
    const tabCol={parts:'.w3-parts',prompt:'.w3-prompt',answer:'.w3-answer',reflect:'.w3-answer'}[tab];root.querySelector(tabCol).classList.add('tab-on');
    foot.querySelectorAll('[data-t]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.t===tab);b.innerHTML=b.dataset.t[0].toUpperCase()+b.dataset.t.slice(1)+(b.dataset.t==='answer'&&badge?'<span class="badge" aria-hidden="true"></span><span class="vh"> (updated)</span>':'')});
    if(view!=='reflect')layout();
  }
  function fitPrompt(){let f=15;ptext.style.fontSize=f+'px';while(ptext.scrollHeight>ptext.clientHeight+1&&f>13){f-=.5;ptext.style.fontSize=f+'px'}}
  function layout(){fitPrompt();const ob=ans.querySelector('.obody'),pgr=ans.querySelector('.opager');if(!ob)return;const r=paginate(ob,pgr,pg,n=>{pg=n;layout()});pg=r.page}
  const ro=new ResizeObserver(()=>layout());ro.observe(ctx.body);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>layout());
  update(true);
  return {destroy(){ro.disconnect()}};
},
text(d){
  const st=d.states;
  return `<p>${esc(d.intro)}</p><p><strong>Scenario:</strong> ${esc(d.scenario)}</p>
  <table><thead><tr><th>Part</th><th>Prefilled text</th><th>Question it answers</th></tr></thead><tbody>${d.fields.map(f=>`<tr><td>${esc(f.name)}${f.locked?' (always on)':''}</td><td>${esc(f.text)}</td><td>${esc(f.help)}</td></tr>`).join('')}</tbody></table>
  <p>${esc(d.mapping)}</p>
  ${['A','B','C','D'].map(k=>`<h5>State ${k}</h5><div class="aiout"><p class="note">${esc(st[k].note)}</p>${renderOut(st[k].body)}</div><p><strong>What changed:</strong> ${esc(st[k].explain)}</p>`).join('')}
  <p><strong>Reflection:</strong> ${esc(d.reflection)}</p>`;
}});
})();

/* W4 Catch the Error (Module 3). Content: build/src/data/w4.json (from 03_manuscript_M3.md Part 3). */
(function(){
'use strict';
const {esc,icon,SEM}=W;
const CSS=`
.w4{height:100%;display:grid;grid-template-columns:minmax(0,1.75fr) minmax(0,1fr);gap:18px;position:relative}
.w4 .left,.w4 .right{display:flex;flex-direction:column;min-height:0}
.w4 [role=tablist]{display:flex;gap:4px;border-bottom:1px solid #c3ccd8;flex:none;margin-bottom:8px}
.w4 [role=tab]{min-height:40px;padding:4px 14px;border:0;background:none;border-bottom:3px solid transparent;font-weight:700;color:var(--ink2);cursor:pointer;font-size:15px}
.w4 [role=tab][aria-selected=true]{color:var(--lake);border-bottom-color:var(--lake)}
.w4 .panel{flex:1;min-height:0;display:flex;flex-direction:column}
.w4 .panel[hidden]{display:none}
.w4 .box{flex:1;min-height:0;overflow:hidden;position:relative}
.w4 .brief p.u:last-child{margin-bottom:0!important}
.w4 .brief{border:1px dashed var(--line);background:var(--mist);border-radius:8px;padding:8px 14px}
.w4 .tag{font-size:12px;color:var(--ink2);margin:0 0 4px;line-height:1.35}
.w4 .tag b{font-size:13px;background:var(--tag);color:var(--ink);padding:1px 7px;border-radius:4px;margin-right:6px}
.w4 .bt{font-weight:700;font-size:15px;margin:0 0 4px;line-height:1.35}
.w4 .bt i{font-weight:400;font-size:14px;color:var(--ink2);margin-left:8px;white-space:nowrap}
.w4 .brief p.u{font-size:15px;line-height:1.5;margin:0 0 6px}
.w4 .ct{cursor:pointer;border-radius:3px}
.w4 .ct:hover{background:#fff}
.w4 .ct.sel{background:var(--skyt);box-shadow:0 0 0 2px var(--skyt)}
.w4 .chip{display:inline-flex;align-items:center;gap:3px;border:1px solid var(--line);background:#fff;border-radius:999px;font-size:13px;font-weight:700;padding:0 7px;min-height:24px;line-height:1.2;cursor:pointer;vertical-align:1px;color:var(--ink);position:relative}
.w4 .chip::after{content:"";position:absolute;inset:-10px -2px}
.w4 .chip .ic{width:14px;height:14px}
.w4 .chip.verified{color:var(--grn);border-color:var(--grn);background:var(--grnt)}
.w4 .chip.false{color:var(--red);border-color:var(--red);background:var(--redt)}
.w4 .chip.cant{color:var(--unk);border-color:var(--unk);background:var(--unkt)}
.w4 .chip[aria-pressed=true]{outline:2px solid var(--lake);outline-offset:1px}
.w4 .chip .k{font-weight:400}
.w4 .fhd{margin:0 0 6px;font-size:14px;line-height:1.35}
.w4 .fhd b{font-size:15px}
.w4 .fhd i{display:block;color:var(--ink2);font-size:13px}
.w4 table{font-size:14px;line-height:1.35}
.w4 th,.w4 td{padding:4px 8px}
.w4 td:first-child{font-weight:700;width:30%}
.w4 tr.hl td{background:var(--skyt)}
.w4 tr.hl td:first-child{box-shadow:inset 4px 0 0 var(--lake)}
.w4 tr.hl td:first-child::after{content:" \\2190 claim " attr(data-for);font-weight:400;color:var(--lake);font-size:12px;white-space:nowrap}
.w4 .w4pg{flex:none;display:flex;align-items:center;justify-content:flex-end;gap:6px;font-size:14px;color:var(--ink2)}
.w4 .w4pg:empty{display:none}
.w4 .w4pg .btn3{min-height:36px;padding:2px 8px;font-size:14px}
.w4 .w4pg .btn3:disabled{color:var(--ink2);opacity:.55;cursor:default}
.w4 .right{gap:8px}
.w4 .right h3{margin:0;font-size:17px;display:flex;align-items:center;gap:8px}
.w4 .claim{margin:0;padding:8px 12px;font-size:15px;line-height:1.45;background:var(--mist);border-left:4px solid var(--lake);border-radius:0 6px 6px 0}
.w4 .tag{}
.w4 .sb{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.w4 .sb .semb{min-height:44px;padding:4px 6px;font-size:15px}
.w4 .sb .semb[aria-pressed=true]{padding:3px 5px}
.w4 .defs{margin:0;padding:0;list-style:none;font-size:13px;line-height:1.35;color:var(--ink2)}
.w4 .defs li{margin:0 0 2px}
.w4 .defs b{color:var(--ink)}
.w4 .note label{font-size:14px}
.w4 .note input{min-height:40px;padding:6px 10px}
.w4 .res{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:15px}
.w4 .fb{margin-top:0;font-size:15px;padding:8px 12px}
.w4 .how{font-size:14px;margin:0;line-height:1.4}
.w4 .row2{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.w4 .row2 .btn2,.w4 .row2 .btn{min-height:40px;padding:6px 12px;font-size:15px}
.w4 .sum textarea{height:96px;resize:none}
.w4 .sum p{margin:0 0 6px;font-size:15px;line-height:1.45}
.w4 .muted{color:var(--ink2);font-size:14px;margin:0}
.w4 .sheetbar{display:none}
.w4-foot{display:flex;align-items:center;gap:8px;width:100%}
.w4-foot .btn,.w4-foot .btn2{min-height:40px;padding:6px 14px;font-size:15px}
.w4-foot .bar{flex:1;max-width:360px;margin:0 auto}
@media (max-height:700px){.w4 .brief p.u{font-size:14.5px;line-height:1.42;margin-bottom:5px}.w4 [role=tab]{min-height:36px}.w4 [role=tablist]{margin-bottom:6px}}
@media (max-height:620px){.w4 .defs{display:none}.w4 .claim{padding:6px 10px}}
@media (max-width:860px){
 .w4{grid-template-columns:minmax(0,1fr)}
 .w4 .right{position:absolute;inset:0;background:#fff;z-index:4;display:none;padding:0}
 .w4.sheet .right{display:flex}
 .w4 .sheetbar{display:flex;justify-content:space-between;align-items:center}
 .w4 .sheetbar .btn3{min-height:40px;padding:4px 6px;font-size:15px}
 .w4-foot .bar{display:none}.w4-foot .sp{flex:1}
 .w4-foot .btn,.w4-foot .btn2{padding:6px 10px}
 .w4 .sb .semb{font-size:14px}
}
`;
const KEYS={v:'verified',f:'false',c:'cant'};
function rectPaginate(box,units,pager,page,onChange,label){
  units.forEach(u=>u.hidden=false);
  if(!units.length){pager.innerHTML='';return 0}
  const cs=getComputedStyle(box),bt=box.getBoundingClientRect().top+parseFloat(cs.borderTopWidth),avail=box.clientHeight-parseFloat(cs.paddingBottom);
  const base=units[0].getBoundingClientRect().top-bt;const pages=[];let cur=[],start=0;
  units.forEach(u=>{const r=u.getBoundingClientRect();const top=r.top-bt,bot=r.bottom-bt;if(bot-start>avail+0.5&&cur.length){pages.push(cur);cur=[];start=top-base}cur.push(u)});
  if(cur.length)pages.push(cur);
  const n=pages.length;page=Math.max(0,Math.min(page,n-1));
  pages.forEach((p,i)=>p.forEach(u=>u.hidden=i!==page));
  if(n>1){pager.innerHTML=`<span>${label} ${page+1} of ${n}</span><button type="button" class="btn3" data-pg="-1" ${page===0?'disabled':''}>${icon('back')}Previous</button><button type="button" class="btn3" data-pg="1" ${page===n-1?'disabled':''}>Next${icon('next')}</button>`;
    pager.querySelectorAll('button').forEach(b=>b.onclick=()=>onChange(page+ +b.dataset.pg))}else pager.innerHTML='';
  return page;
}
function semTag(k){const s=SEM[k];return `<span class="sem sem-${s.cls==='unk'?'unk':s.cls}">${icon(s.ic)}${esc(s.word)}</span>`}
function splitPara(p){
  // returns html; claims wrapped as chip + span
  const parts=p.split(/\[C(\d+)\]\s*/);let h=esc(parts[0]);
  for(let i=1;i<parts.length;i+=2){const n=+parts[i];h+=`<button type="button" class="chip" data-c="${n}"></button> <span class="ct" data-c="${n}">${esc(parts[i+1].trim())}</span> `}
  return h;
}
W.register('w4',{title:'Catch the Error',
mount(ctx){
  const d=ctx.data,C=d.claims,N=C.length;
  if(!document.getElementById('w4-css')){const s=document.createElement('style');s.id='w4-css';s.textContent=CSS;document.head.appendChild(s)}
  const marks={},rev={},notes={};let sel=null,checked=false,tab='brief',bpage=0,fpage=0,refl='',sheet=false,hlFor=null;
  const q=ctx.query.get('state')||'';
  const root=document.createElement('div');root.className='w4';ctx.body.appendChild(root);
  root.innerHTML=`<div class="left">
   <div role="tablist" aria-label="Sources"><button type="button" role="tab" id="w4-tb" aria-controls="w4-pb" data-t="brief" data-first>Career brief</button><button type="button" role="tab" id="w4-tf" aria-controls="w4-pf" data-t="fact">Fact sheet</button></div>
   <div class="panel" id="w4-pb" role="tabpanel" aria-labelledby="w4-tb"><div class="box brief"><p class="tag"><b>SAMPLE AI OUTPUT</b>${esc(d.label.replace(/^SAMPLE AI OUTPUT\.\s*/,''))}</p><p class="bt">${esc(d.briefTitle)}<i>${esc(d.briefFor)}</i></p>${d.paras.map(p=>`<p class="u">${splitPara(p)}</p>`).join('')}</div><div class="w4pg" data-pg="b"></div></div>
   <div class="panel" id="w4-pf" role="tabpanel" aria-labelledby="w4-tf" hidden><div class="box"><p class="fhd"><b>${esc(d.factHead[0])}: ${esc(d.factHead[1])}</b><i>${esc(d.factHead[2])}</i></p>
     <table><thead><tr><th scope="col">${esc('Item')}</th><th scope="col">${esc('Details')}</th></tr></thead><tbody>${d.fact.map(r=>`<tr data-row="${esc(r[0])}"><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div><div class="w4pg" data-pg="f"></div></div>
  </div><div class="right" aria-live="polite"></div>`;
  ctx.foot.innerHTML=`<div class="w4-foot"><button type="button" class="btn2" data-nav="-1">${icon('back')}Back</button><div class="bar"><i></i></div><span class="sp"></span><button type="button" class="btn2" data-nav="1">Next claim${icon('next')}</button><button type="button" class="btn" data-check>Check</button></div>`;
  const right=root.querySelector('.right');
  // tabs
  const tabs=[...root.querySelectorAll('[role=tab]')];
  tabs.forEach(t=>{t.onclick=()=>{tab=t.dataset.t;render()};t.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const o=tabs.find(x=>x!==t);o.focus();tab=o.dataset.t;render()}}});
  // chips and claim text
  root.querySelectorAll('.chip').forEach(ch=>{ch.onclick=()=>select(+ch.dataset.c);ch.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=+ch.dataset.c+(e.key==='ArrowRight'?1:-1);if(n>=1&&n<=N){select(n,true)}}}});
  root.querySelectorAll('.ct').forEach(s=>s.onclick=()=>select(+s.dataset.c));
  root.addEventListener('keydown',e=>{
    if(e.target.matches('input,textarea'))return;const k=KEYS[e.key.toLowerCase()];
    if(k&&sel&&!rev[sel]&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();mark(sel,k)}
  });
  ctx.foot.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{const n=(sel||0)+ +b.dataset.nav;if(n>=1&&n<=N)select(n,true)});
  ctx.foot.querySelector('[data-check]').onclick=()=>{if(Object.keys(marks).length<N){ctx.announce('Mark all 12 claims first. Marked '+Object.keys(marks).length+' of 12.');return}doCheck()};
  function select(n,focusChip){sel=n;sheet=true;hlFor=null;const c=C[n-1];
    // move brief page to the claim
    render();
    const chip=root.querySelector(`.chip[data-c="${n}"]`);
    if(chip&&chip.closest('p').hidden){/* find page */for(let p=0;p<10;p++){bpage=p;layoutBrief();if(!chip.closest('p').hidden)break}}
    if(focusChip&&chip&&!root.classList.contains('sheet'))chip.focus();
    else if(root.classList.contains('sheet')){const f=right.querySelector('.semb,.btn3');f&&f.focus()}
    ctx.announce('Claim '+n+' selected. '+(marks[n]?'Marked '+SEM[marks[n]].word+'.':'Not marked yet.'));
  }
  function mark(n,k){marks[n]=k;render();const b=right.querySelector(`.semb[data-k="${k}"]`);b&&b.focus();ctx.announce('Claim '+n+' marked '+SEM[k].word+'.')}
  function reveal(n){rev[n]=true;render();ctx.announce('Claim '+n+'. Key: '+SEM[C[n-1].key].word+'.')}
  function doCheck(){C.forEach(c=>rev[c.n]=true);checked=true;sel=null;sheet=true;render();const sc=score();ctx.announce('Checked. Score '+sc+' of 12.');const h=right.querySelector('h3');h&&(h.tabIndex=-1,h.focus())}
  function score(){return C.filter(c=>marks[c.n]===c.key).length}
  function chipHTML(c){const m=marks[c.n];let h=`C${c.n}`;if(m){h+=` ${icon(SEM[m].ic)}${esc(SEM[m].word)}`}if(rev[c.n]&&m!==c.key){h+=` <span class="k">· Key: ${esc(SEM[c.key].word)}</span>`}return h}
  function claimView(c){
    const m=marks[c.n];const back=`<div class="sheetbar"><button type="button" class="btn3" data-sheet>${icon('back')}Back to the brief</button>${checked?'<button type="button" class="btn3" data-sum>Score</button>':''}</div>`;
    let h=back+`<h3>Claim ${c.n} of ${N}</h3><p class="claim">${esc(c.text)}</p>`;
    if(!rev[c.n]){
      h+=`<div class="sb" role="group" aria-label="Mark claim ${c.n}">${['verified','false','cant'].map(k=>`<button type="button" class="semb ${SEM[k].cls}" data-k="${k}" aria-pressed="${m===k}" aria-describedby="w4-d-${k}" title="${esc(d.defs[k])}">${icon(SEM[k].ic)}${esc(SEM[k].word)}</button>`).join('')}</div>
      <ul class="defs">${['verified','false','cant'].map(k=>`<li id="w4-d-${k}"><b>${esc(SEM[k].word)}:</b> ${esc(d.defs[k])}</li>`).join('')}</ul>
      <div class="note"><label for="w4-note">Why? (optional, for your Verification Log)</label><input type="text" id="w4-note" value="${esc(notes[c.n]||'')}"></div>
      <div class="row2"><button type="button" class="btn" data-rev ${m?'':'aria-disabled="true"'}>Reveal</button><span class="muted">${m?'':'Mark the claim first.'}</span></div>`;
    }else{
      const ok=m===c.key;
      h+=`<div class="res"><span>You:</span>${m?semTag(m):'<span class="muted">not marked</span>'}<span>Key:</span>${semTag(c.key)}</div>
      <div class="fb ${ok?'ok':'no'}"><div class="fh">${icon(ok?'check':'x')}${ok?'Correct':'Not quite'}</div>${esc(m?c.fb[m]:c.fb[c.key])}</div>
      <p class="how"><strong>How to check:</strong> ${esc(c.how)}</p>
      ${notes[c.n]?`<p class="how"><strong>Your note:</strong> ${esc(notes[c.n])}</p>`:''}
      ${c.rows.length?`<div class="row2"><button type="button" class="btn2" data-show>${icon('book')}Show in fact sheet</button></div>`:''}`;
    }
    return h;
  }
  function sumView(){
    const sc=score();const msg=(d.score.find(s=>sc>=s.min&&sc<=s.max)||{}).text||'';
    return `<div class="sheetbar"><button type="button" class="btn3" data-sheet>${icon('back')}Back to the brief</button></div><div class="sum"><h3>${icon('check')}Score: ${sc} of ${N}</h3>
    <p>${esc(msg)}</p><p><strong>${esc(d.final)}</strong></p>
    <label for="w4-refl" style="font-size:15px">${esc(d.reflection)}</label><textarea id="w4-refl">${esc(refl)}</textarea>
    <div class="row2" style="margin-top:8px"><button type="button" class="btn2" data-copy>${icon('copy')}Copy to Verification Log</button><span class="muted" data-msg aria-live="polite"></span></div>
    <p class="muted" style="margin-top:8px">Select any claim to review its feedback.</p></div>`;
  }
  function render(){
    tabs.forEach(t=>t.setAttribute('aria-selected',t.dataset.t===tab));tabs.forEach(t=>t.tabIndex=t.dataset.t===tab?0:-1);
    root.querySelector('#w4-pb').hidden=tab!=='brief';root.querySelector('#w4-pf').hidden=tab!=='fact';
    root.querySelectorAll('.chip').forEach(ch=>{const n=+ch.dataset.c,c=C[n-1];ch.innerHTML=chipHTML(c);ch.className='chip'+(marks[n]?' '+marks[n]:'');ch.setAttribute('aria-pressed',sel===n);
      ch.setAttribute('aria-label',`Claim ${n}: `+(marks[n]?SEM[marks[n]].word:'not marked')+(rev[n]?`, key ${SEM[c.key].word}`:''))});
    root.querySelectorAll('.ct').forEach(s=>s.classList.toggle('sel',+s.dataset.c===sel));
    root.querySelectorAll('tr[data-row]').forEach(tr=>{const c=hlFor&&C[hlFor-1];const on=!!(c&&c.rows.includes(tr.dataset.row));tr.classList.toggle('hl',on);tr.firstElementChild.dataset.for=on?hlFor:''});
    root.classList.toggle('sheet',sheet&&(sel||checked));
    if(sel)right.innerHTML=claimView(C[sel-1]);
    else if(checked)right.innerHTML=sumView();
    else right.innerHTML=`<h3>${icon('flag')}Check each claim</h3><p class="muted">Select a numbered claim in the brief.</p><ul class="defs" style="display:block">${['verified','false','cant'].map(k=>`<li><b>${esc(SEM[k].word)}:</b> ${esc(d.defs[k])}</li>`).join('')}</ul>`;
    // bind
    right.querySelectorAll('.semb').forEach(b=>b.onclick=()=>mark(sel,b.dataset.k));
    const ni=right.querySelector('#w4-note');if(ni)ni.oninput=()=>notes[sel]=ni.value;
    const rb=right.querySelector('[data-rev]');if(rb)rb.onclick=()=>{if(marks[sel])reveal(sel);else ctx.announce('Mark the claim first.')};
    const sh=right.querySelector('[data-show]');if(sh)sh.onclick=()=>{hlFor=sel;tab='fact';const c=C[sel-1];render();const tr=root.querySelector(`tr[data-row="${CSS_esc(c.rows[0])}"]`);if(tr&&tr.hidden){for(let p=0;p<10;p++){fpage=p;layoutFact();if(!tr.hidden)break}}ctx.announce('Fact sheet: '+c.rows.join(', ')+' highlighted.')};
    right.querySelectorAll('[data-sheet]').forEach(b=>b.onclick=()=>{sheet=false;render();const ch=root.querySelector(`.chip[data-c="${sel||1}"]`);ch&&ch.focus()});
    const sb=right.querySelector('[data-sum]');if(sb)sb.onclick=()=>{sel=null;render()};
    const ta=right.querySelector('#w4-refl');if(ta)ta.oninput=()=>refl=ta.value;
    const cp=right.querySelector('[data-copy]');if(cp)cp.onclick=()=>{
      const lines=['Verification Log: Catch the Error','Claim\tYour mark\tKey\tYour note'];C.forEach(c=>lines.push(`C${c.n}. ${c.text}\t${marks[c.n]?SEM[marks[c.n]].word:''}\t${SEM[c.key].word}\t${notes[c.n]||''}`));
      lines.push('',`Score: ${score()} of ${N}`,'',d.reflection,refl);W.copy(lines.join('\n')).then(ok=>right.querySelector('[data-msg]').textContent=ok?'Copied.':'Copy did not work. Select and copy the text instead.')};
    const n=Object.keys(marks).length;ctx.setProgress(`Marked ${n} of ${N}`,n/N);
    const ck=ctx.foot.querySelector('[data-check]');ck.setAttribute('aria-disabled',n<N||checked?'true':'false');if(checked)ck.textContent='Checked';
    ctx.foot.querySelector('[data-nav="-1"]').disabled=!sel||sel<=1;ctx.foot.querySelector('[data-nav="1"]').disabled=sel>=N;
    layoutBrief();layoutFact();
  }
  function CSS_esc(s){return s.replace(/"/g,'\\"')}
  function fitBrief(p){const box=p.querySelector('.box'),us=[...p.querySelectorAll('p.u')];us.forEach(u=>u.hidden=false);p.querySelector('.w4pg').innerHTML='';
    for(const [f,lh,mg] of [[15,1.5,6],[14.5,1.45,5],[14,1.4,4]]){us.forEach(u=>{u.style.fontSize=f+'px';u.style.lineHeight=lh;u.style.marginBottom=mg+'px'});if(box.scrollHeight<=box.clientHeight+1)return true}
    us.forEach(u=>{u.style.fontSize='14px';u.style.lineHeight=1.4;u.style.marginBottom='4px'});return false}
  function layoutBrief(){const p=root.querySelector('#w4-pb');if(p.hidden)return;if(fitBrief(p)){bpage=0;return}bpage=rectPaginate(p.querySelector('.box'),[...p.querySelectorAll('p.u')],p.querySelector('.w4pg'),bpage,x=>{bpage=x;layoutBrief()},'Page')}
  function fitFact(p){const box=p.querySelector('.box'),t=p.querySelector('table'),rs=[...p.querySelectorAll('tbody tr')];rs.forEach(r=>r.hidden=false);p.querySelector('.w4pg').innerHTML='';
    for(const [f,pd] of [[14,4],[13.5,3],[13,2]]){t.style.fontSize=f+'px';t.querySelectorAll('td,th').forEach(c=>c.style.padding=pd+'px 8px');if(box.scrollHeight<=box.clientHeight+1)return true}
    t.style.fontSize='14px';t.querySelectorAll('td,th').forEach(c=>c.style.padding='4px 8px');return false}
  function layoutFact(){const p=root.querySelector('#w4-pf');if(p.hidden)return;if(fitFact(p)){fpage=0;return}fpage=rectPaginate(p.querySelector('.box'),[...p.querySelectorAll('tbody tr')],p.querySelector('.w4pg'),fpage,x=>{fpage=x;layoutFact()},'Page')}
  // test states
  if(q==='revealed'){C.forEach((c,i)=>marks[c.n]=([1,4,9].includes(c.n)?(c.key==='false'?'verified':'false'):c.key));C.forEach(c=>notes[c.n]='');checked=true;C.forEach(c=>rev[c.n]=true);sheet=true}
  if(q==='fact'){marks[5]='verified';rev[5]=true;sel=5;hlFor=5;tab='fact';sheet=false}
  const mc=q.match(/^claim(\d+)(r?)$/);if(mc){const n=+mc[1];sel=n;sheet=true;marks[n]=ctx.query.get('mark')||'verified';if(mc[2])rev[n]=true}
  const ro=new ResizeObserver(()=>{layoutBrief();layoutFact()});ro.observe(ctx.body);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{layoutBrief();layoutFact()});
  render();
  return {destroy(){ro.disconnect()}};
},
text(d){
  const S={verified:'Verified',false:'False',cant:"Can't tell"};
  return `<p>${esc(d.label)}</p><p><strong>${esc(d.briefTitle)}</strong><br><em>${esc(d.briefFor)}</em></p>${d.paras.map(p=>`<p>${esc(p)}</p>`).join('')}
  <p><strong>${esc(d.factHead[0])}</strong><br><strong>${esc(d.factHead[1])}</strong><br><em>${esc(d.factHead[2])}</em></p>
  <table><thead><tr><th>Item</th><th>Details</th></tr></thead><tbody>${d.fact.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>
  <h5>Status definitions</h5><ul>${Object.keys(S).map(k=>`<li><strong>${S[k]}:</strong> ${esc(d.defs[k])}</li>`).join('')}</ul>
  <p>Record your status, source, and reason for each claim in your Verification Log. Your instructor has the answer key.</p><p><strong>Reflection:</strong> ${esc(d.reflection)}</p>`;
}});
})();

/* W5 Messy Data Auditor (Module 3). Content: build/src/data/w5.json (from 03_manuscript_M3.md Part 3). */
(function(){
'use strict';
const {esc,icon}=W;
const CSS=`
.w5{height:100%;display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;position:relative}
.w5 .left,.w5 .rail{display:flex;flex-direction:column;min-height:0;gap:8px}
.w5 .top{flex:none;display:flex;align-items:center;gap:12px}
.w5 .seg{display:inline-flex;border:2px solid var(--lake);border-radius:8px;overflow:hidden;flex:none}
.w5 .seg button{min-height:40px;padding:4px 14px;border:0;background:#fff;color:var(--lake);font-weight:700;font-size:15px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.w5 .seg button+button{border-left:2px solid var(--lake)}
.w5 .seg button[aria-pressed=true]{background:var(--lake);color:#fff}
.w5 .lbl{font-size:12px;line-height:1.35;color:var(--ink2);margin:0}
.w5 .lbl b{font-size:12px;background:var(--tag);color:var(--ink);padding:1px 6px;border-radius:4px;margin-right:4px}
.w5 .tbox{flex:none;position:relative}
.w5 .cap{font-size:14px;font-weight:700;margin:0 0 4px;display:flex;gap:8px;align-items:baseline}
.w5 .cap span{font-weight:400;color:var(--ink2);font-size:13px}
.w5 table{table-layout:fixed;width:100%;font-size:13.5px;line-height:1.3}
.w5 th,.w5 td{padding:3px 6px;border-bottom:1px solid #c3ccd8;position:relative;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.w5 th{white-space:normal;font-size:13px;vertical-align:bottom;line-height:1.2}
.w5 td.n{text-align:right;font-variant-numeric:tabular-nums}
.w5 [data-r]{cursor:pointer}
.w5 [data-r]:hover{background:var(--skyt)}
.w5 [data-r]:focus-visible{outline:3px solid var(--ink);outline-offset:-3px}
.w5 .gap{color:var(--ink2);font-style:italic;background:repeating-linear-gradient(135deg,#fff 0 6px,#eef2f6 6px 12px)}
.w5 tr.avg td{font-weight:700}
.w5 .sel{box-shadow:inset 0 0 0 2px var(--lake)}
.w5 .haspin{padding-right:34px}
.w5 .pin{position:absolute;top:3px;right:2px;display:inline-flex;align-items:center;gap:1px;font-size:11px;font-weight:700;font-style:normal;line-height:1;padding:2px 4px;border-radius:4px;background:var(--lake);color:#fff}
.w5 .pin .ic{width:11px;height:11px}
.w5 .pin.found{background:var(--grn)}.w5 .pin.none{background:var(--unk)}
.w5 .pin.ghost{background:#fff;color:var(--red);border:1.5px dashed var(--red)}
.w5 .anote{font-size:13px;color:var(--ink2);margin:3px 0 0}
.w5 .ctx{flex:1;min-height:0;display:flex;flex-direction:column;border:1px solid #c3ccd8;border-radius:8px;overflow:hidden}
.w5 .ctabs{display:flex;gap:2px;background:var(--mist);border-bottom:1px solid #c3ccd8;flex:none}
.w5 .ctabs button{min-height:34px;padding:2px 12px;border:0;background:none;font-size:14px;font-weight:700;color:var(--ink2);border-bottom:3px solid transparent;cursor:pointer}
.w5 .ctabs button[aria-selected=true]{color:var(--lake);border-bottom-color:var(--lake);background:#fff}
.w5 .cbody{flex:1;min-height:0;overflow:hidden;padding:6px 12px;font-size:14px;line-height:1.4}
.w5 .cpg{margin-left:auto;display:flex;align-items:center;gap:2px;font-size:13px;color:var(--ink2);padding-right:4px}
.w5 .cpg button{min-height:32px;min-width:32px;border:0;background:none;color:var(--lake);cursor:pointer;display:grid;place-items:center}
.w5 .cpg button:disabled{color:var(--ink2);opacity:.5;cursor:default}
.w5 .cbody p{margin:0 0 6px}
.w5 .aio{border:1px dashed var(--line);background:var(--mist);border-radius:6px;padding:6px 10px}
.w5 .aio .t{font-size:12px;font-weight:700;background:var(--tag);padding:1px 6px;border-radius:4px;margin-right:6px}
.w5 .pr{border:2px solid var(--lake);border-radius:6px;padding:6px 10px;background:#fff}
.w5 .refl{display:flex;gap:10px;align-items:flex-start}
.w5 .refl textarea{flex:1;height:60px;resize:none;font-size:15px;padding:4px 8px}
.w5 .rail h3{margin:0;font-size:16px;display:flex;align-items:center;gap:8px;justify-content:space-between}
.w5 .cnt{font-size:14px;color:var(--ink2);margin:0}
.w5 .flags{list-style:none;margin:0;padding:0;flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:4px}
.w5 .flags li{margin:0}
.w5 .fl{width:100%;display:flex;gap:8px;align-items:flex-start;text-align:left;background:#fff;border:1px solid #c3ccd8;border-radius:6px;padding:5px 8px;cursor:pointer;font-size:14px;line-height:1.3;min-height:40px}
.w5 .fl:hover{background:var(--skyt)}
.w5 .fl[aria-pressed=true]{border:2px solid var(--lake);padding:4px 7px}
.w5 .fl .pn{flex:none;min-width:22px;height:20px;border-radius:4px;background:var(--lake);color:#fff;font-size:12px;font-weight:700;display:grid;place-items:center;padding:0 3px}
.w5 .fl .pn.found{background:var(--grn)}.w5 .fl .pn.none{background:var(--unk)}.w5 .fl .pn.ghost{background:#fff;color:var(--red);border:1.5px dashed var(--red)}
.w5 .fl small{display:block;font-size:13px}
.w5 .fl.one{align-items:center;min-height:36px;padding:3px 8px}
.w5 .fl.one[aria-pressed=true]{padding:2px 7px}
.w5 .fl .lb{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.w5 .fl .stt{flex:none;display:inline-flex;align-items:center;gap:3px;font-size:13px;font-weight:700}
.w5 .fl .stt .ic{width:14px;height:14px}
.w5 .fl .stt.f{color:var(--grn)}.w5 .fl .stt.m{color:var(--red)}
.w5 .ed{display:flex;flex-direction:column;gap:8px}
.w5 .ed label{font-size:14px}
.w5 .ed select{min-height:40px;padding:4px 8px;font-size:15px}
.w5 .ed .tg{font-size:14px;background:var(--mist);border-radius:6px;padding:6px 10px;margin:0}
.w5 .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.w5 .row .btn,.w5 .row .btn2,.w5 .row .btn3{min-height:40px;padding:6px 12px;font-size:15px}
.w5 .rv{font-size:14px;line-height:1.45;margin:0}
.w5 .leg{margin:0;padding:0;list-style:none;font-size:13px;line-height:1.35}
.w5 .leg li{margin:0 0 4px}
.w5 .ans{font-size:13px;margin:2px 0 0;display:flex;flex-wrap:wrap;gap:4px 10px}
.w5 .ans .ic{width:13px;height:13px}
.w5 .sbs{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.w5 .sbs table{font-size:13px}
.w5 .sbs th,.w5 .sbs td{white-space:normal;overflow:visible;text-overflow:clip;padding:3px 4px}
.w5 .sbs td.n{white-space:nowrap}
.w5 .sbs .haspin{padding-right:30px}
.w5 .mob{display:none}
.w5 .sheet{display:none}
.w5-foot{display:flex;align-items:center;gap:8px;width:100%}
.w5-foot .btn,.w5-foot .btn2,.w5-foot .btn3{min-height:40px;padding:6px 14px;font-size:15px}
.w5-foot .sp{flex:1}
.w5-foot button{white-space:nowrap}
.w5-foot .msg{font-size:14px;color:var(--ink2)}
@media (max-height:620px){.w5 th,.w5 td{padding:1px 6px}.w5 .ctabs button{min-height:30px}.w5 .cap{margin:0}.w5 .left{gap:5px}.w5 .seg button{min-height:36px}.w5 .refl textarea{height:52px}.w5 .aio{padding:4px 8px}}
@media (max-width:860px){
 .w5{grid-template-columns:minmax(0,1fr)}
 .w5 .rail,.w5 .tbox,.w5 .ctx,.w5 .lbl{display:none}
 .w5 .mob{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0}
 .w5 .top{flex-wrap:wrap;gap:6px}
 .w5 .seg button{padding:4px 10px}
 .w5 .pick{display:flex;gap:6px;align-items:center}
 .w5 .pick select{flex:1;min-height:44px}
 .w5 .pick .btn3{min-height:44px;padding:4px 8px}
 .w5 .card{border:1px solid #c3ccd8;border-radius:8px;overflow:hidden}
 .w5 .card button{display:flex;justify-content:space-between;gap:10px;width:100%;min-height:40px;padding:6px 10px;border:0;border-bottom:1px solid #e1e7ef;background:#fff;text-align:left;font-size:15px;cursor:pointer;position:relative}
 .w5 .card button:hover{background:var(--skyt)}
 .w5 .card button .k{color:var(--ink2);font-size:14px}
 .w5 .card button .v{font-weight:700;text-align:right;padding-right:34px}
 .w5 .card button.gap .v{font-weight:400;font-style:italic;color:var(--ink2)}
 .w5 .mrow{display:flex;gap:6px;flex-wrap:wrap}
 .w5 .mrow .btn2{min-height:44px;padding:4px 10px;font-size:15px;flex:1}
 .w5 .sheet{position:absolute;inset:0;background:#fff;z-index:5;flex-direction:column;gap:8px}
 .w5 .sheet.on{display:flex}
 .w5 .sheet .rail{display:flex;flex:1}
 .w5-foot .msg{display:none}
}
`;
const COLS=7;
const WIDTHS=[30,10,8,10.5,12,15.5,14];
const WIDE=[22,9.5,9,12.5,13,18,16];
function itemFor(r,c){
  if(r===9)return 1;
  if(r===6&&(c===0||c===2||c===3))return 2;
  if(r===4&&(c===0||c===5))return 3;
  if(r===10)return 4;
  if(r===8&&(c===0||c===1||c===3))return 5;
  if(c===6)return 6;
  if(r===2&&(c===0||c===5))return 7;
  if(r===5&&(c===0||c===3))return 8;
  return 0;
}
const HOME={1:[9,0],2:[6,2],3:[4,5],4:[10,3],5:[8,1],6:[-1,6],7:[2,5],8:[5,3]};
W.register('w5',{title:'Messy Data Auditor',
mount(ctx){
  const d=ctx.data;
  if(!document.getElementById('w5-css')){const s=document.createElement('style');s.id='w5-css';s.textContent=CSS;document.head.appendChild(s)}
  // model: cell(v,r,c) -> {t,gap,num}
  function cell(v,r,c){
    if(v==='o'){ if(r===-1)return {t:d.orig[0][c]}; if(r===10)return {t:c===0?'(no row in this version)':'',gap:1}; const t=d.orig[r+1][c];return {t,num:c>0&&c!==4&&c!==0}}
    if(c===6)return {t:r===-1?'(no column in this version)':'',gap:1};
    if(r===-1)return {t:d.ai[0][c]};
    if(r===9)return {t:c===0?'(no row in this version)':'',gap:1};
    if(r===10)return {t:d.ai[10][c],num:c>0};
    return {t:d.ai[r+1][c],num:c>0&&c!==4};
  }
  const progName=r=>r===-1?'Column headings':r===10?(view==='o'?'Row 11 (empty)':'Average total cost row'):r===9&&view==='a'?'Phlebotomy row (missing here)':d.orig[r+1][0];
  const colName=c=>d.orig[0][c].replace('Median starting wage','Median starting wage');
  let view='a',layout='flip',flags=[],editing=null,act={r:0,c:0},revealed=false,ctab='summary',selFlag=null,selItem=null,legend=false,refl='',mobR=0,sheet=null,nextId=1;
  const q=ctx.query.get('state')||'';
  const root=document.createElement('div');root.className='w5';ctx.body.appendChild(root);
  ctx.foot.innerHTML=`<div class="w5-foot"><button type="button" class="btn3" data-reset>${icon('restart')}Start over</button><span class="sp"></span><span class="msg" aria-live="polite"></span><button type="button" class="btn2" data-copy hidden>${icon('copy')}Copy to Data Audit Sheet</button><button type="button" class="btn" data-reveal>Reveal</button></div>`;
  const foot=ctx.foot;
  foot.querySelector('[data-reset]').onclick=()=>{flags=[];editing=null;revealed=false;selFlag=selItem=null;ctab='summary';refl='';sheet=null;render();ctx.announce('Started over.')};
  foot.querySelector('[data-reveal]').onclick=()=>{if(revealed)return;revealed=true;editing=null;ctab='what';selItem=null;sheet=null;render();ctx.announce('Revealed. '+foundCount()+' of 8 items found.')};
  foot.querySelector('[data-copy]').onclick=()=>{const L=['Data Audit Sheet: Messy Data','Flag\tWhere\tQuestion it fails\tWhat the AI did\tResult'];
    flags.forEach(f=>{const m=match(f);L.push(`${f.id}\t${where(f)}\t${f.q||''}\t${f.a||''}\t${m?'Item '+m:'Not one of the 8 items'}`)});
    L.push('','Answer key');d.items.forEach(it=>L.push(`Item ${it.n}. ${it.label} Question: ${it.question}. AI action: ${it.action}. ${found(it.n)?'Found':'Missed'}.`));
    L.push('',d.reflection,refl);W.copy(L.join('\n')).then(ok=>foot.querySelector('.msg').textContent=ok?'Copied.':'Copy did not work. Select and copy the text instead.')};
  const where=f=>`${progName2(f.r,f.v)}${f.c>0&&f.r!==-1?' · '+colName(f.c):f.r===-1?' · '+colName(f.c):''} (${f.v==='o'?'original':'AI version'})`;
  function progName2(r,v){if(r===-1)return 'Column heading';if(r===10)return v==='o'?'Row 11 (empty)':'Average total cost row';if(r===9&&v==='a')return 'Phlebotomy row (missing)';return d.orig[r+1][0]}
  const match=f=>itemFor(f.r,f.c);
  const found=n=>flags.some(f=>match(f)===n);
  const foundCount=()=>d.items.filter(it=>found(it.n)).length;
  const okQ=(f,it)=>f.q&&f.q.startsWith(it.question);
  const okA=(f,it)=>f.a===it.action;
  function tableHTML(v,wide){
    const rows=[];
    const head=`<tr>${Array.from({length:COLS},(_,c)=>{const x=cell(v,-1,c);return `<th scope="col" data-r="-1" data-c="${c}" data-v="${v}" tabindex="-1" class="${x.gap?'gap':''}${hasPin(v,-1,c)?' haspin':''}">${esc(x.t)}${pinsHTML(v,-1,c)}</th>`}).join('')}</tr>`;
    for(let r=0;r<=10;r++){rows.push(`<tr class="${r===10&&v==='a'?'avg':''}">${Array.from({length:COLS},(_,c)=>{const x=cell(v,r,c);return `<td data-r="${r}" data-c="${c}" data-v="${v}" tabindex="-1" class="${x.gap?'gap':''}${x.num?' n':''}${hasPin(v,r,c)?' haspin':''}" title="${esc(x.t)}">${esc(x.t)}${pinsHTML(v,r,c)}</td>`}).join('')}</tr>`)}
    return `<table role="grid" aria-label="${v==='o'?'Original table':"AI's cleaned table"}"><colgroup>${(wide?WIDE:WIDTHS).map(w=>`<col style="width:${w}%">`).join('')}</colgroup><thead>${head}</thead><tbody>${rows.join('')}</tbody></table>`;
  }
  function hasPin(v,r,c){return flags.some(f=>f.r===r&&f.c===c&&f.v===v)||(revealed&&Object.keys(HOME).some(n=>HOME[n][0]===r&&HOME[n][1]===c&&!found(+n)))}
  function pinsHTML(v,r,c){
    let h='';flags.filter(f=>f.r===r&&f.c===c&&f.v===v).forEach(f=>{const m=revealed?match(f):null;h+=`<i class="pin${revealed?(m?' found':' none'):''}" aria-hidden="true">${icon(revealed?(m?'check':'q'):'flag')}${f.id}</i>`});
    if(revealed){for(const n in HOME){const [hr,hc]=HOME[n];if(hr===r&&hc===c&&!found(+n))h+=`<i class="pin ghost" aria-hidden="true">${icon('x')}${n}</i>`}}
    return h;
  }
  function cellLabel(v,r,c){const x=cell(v,r,c);const fl=flags.filter(f=>f.r===r&&f.c===c);return `${progName2(r,v)}, ${colName(c)}: ${x.t||'empty'}${fl.length?', flagged':''}`}
  function edHTML(){
    const f=editing;const ex=flags.find(x=>x.r===f.r&&x.c===f.c&&x.v===f.v);const cur=ex||{};const x=cell(f.v,f.r,f.c);
    return `<div class="ed"><h3><span>${icon('flag')} ${ex?'Edit flag '+ex.id:'New flag'}</span></h3><p class="tg"><strong>${esc(progName2(f.r,f.v))}</strong>${f.r!==-1?' · '+esc(colName(f.c)):''}<br>${f.v==='o'?'Original':'AI version'}: ${esc(x.t||'(empty)')}</p>
    <label for="w5-q">Which question does it fail?</label><select id="w5-q"><option value="">Choose one</option>${d.questions.map(o=>`<option ${cur.q===o?'selected':''}>${esc(o)}</option>`).join('')}</select>
    <label for="w5-a">What did the AI do?</label><select id="w5-a"><option value="">Choose one</option>${d.actions.map(o=>`<option ${cur.a===o?'selected':''}>${esc(o)}</option>`).join('')}</select>
    <div class="row"><button type="button" class="btn" data-save>Save flag</button><button type="button" class="btn2" data-cancel>Cancel</button>${ex?`<button type="button" class="btn3" data-del>${icon('close')}Remove</button>`:''}</div></div>`;
  }
  function railHTML(){
    if(editing&&!revealed)return edHTML();
    if(revealed){
      const it=selItem&&d.items[selItem-1];
      let h=`<h3><span>${icon('check')} ${foundCount()} of 8 found</span></h3><ul class="flags">${d.items.map(it=>{const fd=flags.filter(f=>match(f)===it.n);const f=fd[0];
        return `<li><button type="button" class="fl one" data-item="${it.n}" aria-pressed="${selItem===it.n}" aria-label="Item ${it.n}, ${f?'found':'missed'}: ${esc(it.label)}"><span class="pn ${f?'found':'ghost'}">${it.n}</span><span class="lb">${esc(it.label)}</span><span class="stt ${f?'f':'m'}">${icon(f?'check':'x')}${f?'Found':'Missed'}</span></button></li>`}).join('')}</ul>`;
      if(it){const f=flags.find(x=>match(x)===it.n);
        h=`<h3><span>Item ${it.n}</span><button type="button" class="btn3" data-back style="min-height:36px;font-size:14px">${icon('back')}All items</button></h3><p class="rv"><strong>${esc(it.label)}</strong></p>
        <p class="ans"><span>Key: <strong>${esc(it.question)}</strong> · <strong>${esc(it.action)}</strong></span></p>
        ${f?`<p class="ans"><span>You: ${f.q?esc(f.q):'(no answer)'} ${icon(okQ(f,it)?'check':'x')}<span class="vh">${okQ(f,it)?'matches':'does not match'}</span></span><span>${f.a?esc(f.a):'(no answer)'} ${icon(okA(f,it)?'check':'x')}<span class="vh">${okA(f,it)?'matches':'does not match'}</span></span></p>`:`<p class="ans"><span>${icon('x')} Not flagged</span></p>`}
        <p class="rv">${esc(it.reveal)}</p>`}
      const extra=flags.filter(f=>!match(f));
      if(!it&&extra.length)h+=`<p class="cnt">${icon('q')} Not one of the 8 items: flag ${extra.map(f=>f.id).join(', ')}</p>`;
      return h;
    }
    if(legend)return `<h3><span>Six data quality questions</span><button type="button" class="btn3" data-leg style="min-height:36px;font-size:14px">${icon('back')}Your flags</button></h3><ul class="leg">${LEG.map(l=>`<li><strong>${esc(l[0])}</strong> ${esc(l[1])}</li>`).join('')}</ul>`;
    return `<h3><span>${icon('flag')} Your flags</span><button type="button" class="btn3" data-leg style="min-height:36px;font-size:14px">${icon('info')}Six questions</button></h3><p class="cnt">Flags placed: ${flags.length} · 8 items to find</p>
    <ul class="flags">${flags.length?flags.map(f=>`<li><button type="button" class="fl" data-flag="${f.id}"><span class="pn">${f.id}</span><span>${esc(where(f))}<small>${f.q&&f.a?esc(f.q)+' · '+esc(f.a):'Choose both answers'}</small></span></button></li>`).join(''):'<li class="cnt">Select a cell, a row name, or a column heading to flag it.</li>'}</ul>`;
  }
  const LEG=[['Is it accurate?','The values are correct.'],['Is it complete?','Nothing important is missing.'],['Is it consistent?','Everything uses the same format and units.'],['Is it current?','It is up to date.'],['Is it valid?','The values make sense.'],['Is it representative?','It covers the people or cases it claims to cover.']];
  const sent=t=>t.split(/(?<=[.!?])\s+/).map(x=>`<span class="u">${esc(x)} </span>`).join('');
  let cpage=0;
  function ctxHTML(){
    const tabs=[['prompt','Prompt used'],['summary',"AI's summary"]];if(revealed)tabs.unshift(['what','What happened'],['reflect','Reflect']);
    if(!tabs.some(t=>t[0]===ctab))ctab='summary';
    let b='';
    if(ctab==='prompt')b=`<div class="pr"><strong>Prompt:</strong> ${esc(d.prompt)}</div>`;
    if(ctab==='summary')b=`<div class="aio"><span class="t">SAMPLE AI OUTPUT</span>${sent(d.summary)}</div>`;
    if(ctab==='what')b=`<p>${sent(d.revealSummary)}</p><p class="u"><strong>Corrected average:</strong> ${esc(d.correctedAverage)}</p>`;
    if(ctab==='reflect')b=`<div class="refl"><label for="w5-refl" style="flex:0 0 42%;font-size:14px">${esc(d.reflection)}</label><textarea id="w5-refl">${esc(refl)}</textarea></div>`;
    return `<div class="ctabs"><div role="tablist" aria-label="More about this table" style="display:flex;gap:2px">${tabs.map(t=>`<button type="button" role="tab" data-ct="${t[0]}" aria-selected="${ctab===t[0]}" tabindex="${ctab===t[0]?0:-1}">${t[1]}</button>`).join('')}</div><div class="cpg"></div></div><div class="cbody" role="tabpanel">${b}</div>`;
  }
  function mobHTML(){
    const r=mobR;const v=view;const name=r===10?(v==='o'?'Row 11 (empty)':'Average total cost row'):(r===9&&v==='a'?'Phlebotomy row (missing here)':d.orig[r+1][0]);
    const opts=Array.from({length:11},(_,i)=>`<option value="${i}" ${i===r?'selected':''}>${esc(i===10?'Average total cost row':d.orig[i+1][0])}</option>`).join('');
    const fields=Array.from({length:COLS},(_,c)=>{const x=cell(v,r,c),hx=cell(v,-1,c);const lab=c===0?'Program':(c===6&&v==='a'?d.orig[0][6]:hx.t);
      return `<button type="button" data-r="${r}" data-c="${c}" data-v="${v}" class="${x.gap?'gap':''}"><span class="k">${esc(lab)}</span><span class="v">${esc(x.t|| (x.gap?(c===6?'(no column in this version)':''):'(empty)'))}</span>${pinsHTML(v,r,c)}</button>`}).join('');
    return `<div class="pick"><button type="button" class="btn3" data-mr="-1" aria-label="Previous program" ${r===0?'disabled':''}>${icon('back')}</button><label class="vh" for="w5-pick">Program</label><select id="w5-pick">${opts}</select><button type="button" class="btn3" data-mr="1" aria-label="Next program" ${r===10?'disabled':''}>${icon('next')}</button></div>
    <div class="card" aria-label="${esc(name)}">${fields}</div>
    ${v==='o'&&r!==10?`<p class="anote">${esc(d.note)}</p>`:''}
    <div class="mrow"><button type="button" class="btn2" data-sh="flags">${icon('flag')}Your flags (${flags.length})</button><button type="button" class="btn2" data-sh="ctx">${icon('chat')}Prompt and summary</button></div>`;
  }
  function render(){
    const wide=layout==='sbs'&&innerWidth>=1440;
    const ttl=view==='o'?`${esc(d.origTitle)}`:"AI's cleaned table";
    root.innerHTML=`<div class="left">
      <div class="top"><div class="seg" role="group" aria-label="Which version to show"><button type="button" data-view="o" aria-pressed="${view==='o'}" ${wide?'hidden':''}>Original</button><button type="button" data-view="a" aria-pressed="${view==='a'}" ${wide?'hidden':''}>AI version</button>${innerWidth>=1440?`<button type="button" data-lay aria-pressed="${wide}">${icon('swap')}Side by side</button>`:''}</div>
      <p class="lbl">${esc(d.label).replace('SAMPLE AI OUTPUT','<b>SAMPLE AI OUTPUT</b>')}</p></div>
      <div class="tbox">${wide?`<div class="sbs"><div><p class="cap">${esc(d.origTitle)}</p>${tableHTML('o',1)}<p class="anote">${esc(d.note)}</p></div><div><p class="cap">AI's cleaned table</p>${tableHTML('a',1)}</div></div>`:
      `<p class="cap">${ttl} <span>Showing: ${view==='o'?'Original':'AI version'}</span></p>${tableHTML(view)}${view==='o'?`<p class="anote">${esc(d.note)}</p>`:''}`}</div>
      <div class="ctx">${ctxHTML()}</div>
      <div class="mob">${mobHTML()}</div>
    </div>
    <div class="rail" aria-live="polite">${railHTML()}</div>
    <div class="sheet${sheet?' on':''}" role="region" aria-label="Details"><div class="row"><button type="button" class="btn3" data-shx>${icon('back')}Back to the table</button></div>${sheet==='ctx'?`<div class="ctx" style="display:flex">${ctxHTML()}</div>`:sheet?`<div class="rail">${railHTML()}</div>`:''}</div>`;
    bind();
    foot.querySelector('[data-reveal]').hidden=revealed;foot.querySelector('[data-copy]').hidden=!revealed;
    ctx.setProgress(revealed?`Found ${foundCount()} of 8`:`Flags placed: ${flags.length}`);
    fit();
  }
  function bind(){
    root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;render();root.querySelector(`[data-view="${view}"]`).focus();ctx.announce('Showing: '+(view==='o'?'Original':'AI version'))});
    const lb=root.querySelector('[data-lay]');if(lb)lb.onclick=()=>{layout=layout==='sbs'?'flip':'sbs';render()};
    // grid cells
    root.querySelectorAll('table [data-r]').forEach(el=>{const r=+el.dataset.r,c=+el.dataset.c,v=el.dataset.v;
      el.setAttribute('aria-label',cellLabel(v,r,c));
      if(r===act.r&&c===act.c&&(v===view||layout==='sbs'))el.tabIndex=0;
      if(editing&&editing.r===r&&editing.c===c&&editing.v===v)el.classList.add('sel');
      el.onclick=()=>{act={r,c};openEd(r,c,v)};
      el.onkeydown=e=>{let nr=r,nc=c;const k=e.key;
        if(k==='ArrowUp')nr=Math.max(-1,r-1);else if(k==='ArrowDown')nr=Math.min(10,r+1);else if(k==='ArrowLeft')nc=Math.max(0,c-1);else if(k==='ArrowRight')nc=Math.min(6,c+1);
        else if(k==='Home')nc=0;else if(k==='End')nc=6;else if(k==='Enter'||k===' '){e.preventDefault();act={r,c};openEd(r,c,v);return}else return;
        e.preventDefault();act={r:nr,c:nc};const t=el.closest('table').querySelector(`[data-r="${nr}"][data-c="${nc}"]`);if(t){el.tabIndex=-1;t.tabIndex=0;t.focus()}}});
    // mobile card
    root.querySelectorAll('.card [data-r]').forEach(el=>el.onclick=()=>{openEd(+el.dataset.r,+el.dataset.c,el.dataset.v);sheet='ed';render();const s=root.querySelector('.sheet select');s&&s.focus()});
    const pk=root.querySelector('#w5-pick');if(pk)pk.onchange=()=>{mobR=+pk.value;render();root.querySelector('#w5-pick').focus()};
    root.querySelectorAll('[data-mr]').forEach(b=>b.onclick=()=>{mobR=Math.max(0,Math.min(10,mobR+ +b.dataset.mr));render();const nb=root.querySelector(`[data-mr="${b.dataset.mr}"]`);(nb&&!nb.disabled?nb:root.querySelector('#w5-pick')).focus()});
    root.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{sheet=b.dataset.sh;render();root.querySelector('.sheet [data-shx]').focus()});
    root.querySelectorAll('[data-shx]').forEach(b=>b.onclick=()=>{sheet=null;editing=null;render();const p=root.querySelector('#w5-pick');p&&p.focus()});
    // context tabs
    root.querySelectorAll('[data-ct]').forEach(b=>{b.onclick=()=>{ctab=b.dataset.ct;cpage=0;render();root.querySelector(`[data-ct="${ctab}"]`).focus()};
      b.onkeydown=e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();const all=[...b.parentNode.children];const i=all.indexOf(b)+(e.key==='ArrowRight'?1:-1);const n=all[(i+all.length)%all.length];ctab=n.dataset.ct;render();root.querySelector(`[data-ct="${ctab}"]`).focus()}});
    root.querySelectorAll('#w5-refl').forEach(t=>t.oninput=()=>refl=t.value);
    // rail
    root.querySelectorAll('[data-leg]').forEach(b=>b.onclick=()=>{legend=!legend;render();const n=root.querySelector('.rail [data-leg]');n&&n.focus()});
    root.querySelectorAll('[data-flag]').forEach(b=>b.onclick=()=>{const f=flags.find(x=>x.id===+b.dataset.flag);view=f.v;act={r:f.r,c:f.c};if(innerWidth<860){mobR=Math.max(0,f.r);sheet='ed'}openEd(f.r,f.c,f.v)});
    root.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{selItem=+b.dataset.item;const [hr]=HOME[selItem];if(hr===9)view='o';else if(hr===10)view='a';render();const h=root.querySelector(sheet?'.sheet [data-back]':'.rail [data-back]');h&&h.focus()});
    root.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{const n=selItem;selItem=null;render();const t=root.querySelector(`${sheet?'.sheet ':'.rail '}[data-item="${n}"]`);t&&t.focus()});
    const sv=root.querySelectorAll('[data-save]'),cn=root.querySelectorAll('[data-cancel]'),dl=root.querySelectorAll('[data-del]');
    sv.forEach(b=>b.onclick=()=>{const box=b.closest('.ed');const qv=box.querySelector('#w5-q').value,av=box.querySelector('#w5-a').value;const f=editing;let ex=flags.find(x=>x.r===f.r&&x.c===f.c&&x.v===f.v);
      if(!ex){ex={id:nextId++,r:f.r,c:f.c,v:f.v};flags.push(ex)}ex.q=qv;ex.a=av;editing=null;if(sheet==='ed')sheet=null;render();ctx.announce('Flag '+ex.id+' saved.'+(qv&&av?'':' Choose both answers before you reveal.'));focusCell(f)});
    cn.forEach(b=>b.onclick=()=>{const f=editing;editing=null;if(sheet==='ed')sheet=null;render();focusCell(f)});
    dl.forEach(b=>b.onclick=()=>{const f=editing;flags=flags.filter(x=>!(x.r===f.r&&x.c===f.c&&x.v===f.v));editing=null;if(sheet==='ed')sheet=null;render();ctx.announce('Flag removed.');focusCell(f)});
  }
  function focusCell(f){if(!f)return;const t=root.querySelector(`table [data-r="${f.r}"][data-c="${f.c}"][data-v="${f.v}"]`)||root.querySelector(`.card [data-c="${f.c}"]`);if(t&&t.offsetParent){root.querySelectorAll('table [tabindex="0"]').forEach(x=>x.tabIndex=-1);t.tabIndex=0;t.focus()}}
  function openEd(r,c,v){
    if(revealed){const m=itemFor(r,c);if(m){selItem=m;if(innerWidth<860)sheet='ed';render();const h=root.querySelector(sheet?'.sheet [data-back]':'.rail [data-back]');h&&h.focus()}else{ctx.announce('Not one of the 8 items.')}return}
    editing={r,c,v};if(innerWidth<860)sheet='ed';render();const s=root.querySelector((sheet?'.sheet ':'.rail ')+'#w5-q');s&&s.focus();
  }
  function fit(){
    root.querySelectorAll('.cbody').forEach(cb=>{
      if(!cb.offsetParent)return;const pg=cb.parentNode.querySelector('.cpg');const us=[...cb.querySelectorAll('.u')];us.forEach(u=>u.hidden=false);pg.innerHTML='';
      cb.style.fontSize='14px';if(cb.scrollHeight<=cb.clientHeight+1){return}
      cb.style.fontSize='13.5px';if(cb.scrollHeight<=cb.clientHeight+1||!us.length)return;
      const cs=getComputedStyle(cb),top=cb.getBoundingClientRect().top+parseFloat(cs.paddingTop),avail=cb.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-2;
      const pages=[];let cur=[],start=0;
      us.forEach(u=>{const r=u.getBoundingClientRect();const t=r.top-top,b=r.bottom-top;if(b-start>avail&&cur.length){pages.push(cur);cur=[];start=t}cur.push(u)});if(cur.length)pages.push(cur);
      // include the leading AI tag on page 1 only (it sits before the first unit)
      cpage=Math.min(cpage,pages.length-1);pages.forEach((p,i)=>p.forEach(u=>u.hidden=i!==cpage));
      pg.innerHTML=`<span>${cpage+1} of ${pages.length}</span><button type="button" data-cp="-1" aria-label="Previous part" ${cpage===0?'disabled':''}>${icon('back')}</button><button type="button" data-cp="1" aria-label="Next part" ${cpage===pages.length-1?'disabled':''}>${icon('next')}</button>`;
      pg.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>{cpage+= +b.dataset.cp;fit();const nb=pg.querySelector(`[data-cp="${b.dataset.cp}"]`);(nb&&!nb.disabled?nb:pg.querySelector('button:not(:disabled)')).focus()});
    });
  }
  // test states
  if(q==='checked'||q==='checkeditem'){flags=[{id:1,r:6,c:2,v:'a',q:'Accurate',a:'Changed'},{id:2,r:4,c:5,v:'a',q:'Accurate',a:'Invented'},{id:3,r:-1,c:6,v:'a',q:'Representative',a:'Removed context'},{id:4,r:5,c:3,v:'a',q:'Accurate',a:'Fixed correctly'},{id:5,r:0,c:1,v:'o',q:'Current',a:'Changed'}];nextId=6;revealed=true;ctab='what';if(q==='checkeditem')selItem=1}
  if(q==='flag'){flags=[{id:1,r:4,c:5,v:'a',q:'Accurate',a:'Invented'}];nextId=2;editing={r:6,c:2,v:'a'};act={r:6,c:2}}
  if(q==='orig')view='o';
  if(q==='sbs')layout='sbs';
  if(q==='reflect'){revealed=true;ctab='reflect'}
  if(ctx.query.get('sheet'))sheet=ctx.query.get('sheet');
  if(ctx.query.get('mobr'))mobR=+ctx.query.get('mobr');
  const ro=new ResizeObserver(()=>fit());ro.observe(ctx.body);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>fit());
  let lastW=innerWidth;const onr=()=>{if((lastW<1440)!==(innerWidth<1440)||(lastW<860)!==(innerWidth<860)){lastW=innerWidth;render()}};addEventListener('resize',onr);
  render();
  return {destroy(){ro.disconnect();removeEventListener('resize',onr)}};
},
text(d){
  const tbl=rows=>`<table><thead><tr>${rows[0].map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  return `<p>${esc(d.label)}</p><p><strong>Prompt the staff member used:</strong> ${esc(d.prompt)}</p>
  <p><strong>${esc(d.origTitle)}</strong></p>${tbl(d.orig)}<p><em>${esc(d.note)}</em></p>
  <p><strong>AI's cleaned table</strong></p>${tbl(d.ai)}
  <p><strong>AI's summary (SAMPLE AI OUTPUT):</strong> ${esc(d.summary)}</p>
  <p><strong>Which question does it fail?</strong> ${d.questions.map(esc).join(' · ')}<br><strong>What did the AI do?</strong> ${d.actions.map(esc).join(' · ')}</p>
  <p>Record each change or problem you find on your Data Audit Sheet. Your instructor has the answer key.</p><p><strong>Reflection:</strong> ${esc(d.reflection)}</p>`;
}});
})();

/* W6: Data Traffic Light. One component, two data sets (easy, hard). */
(function(){
'use strict';
const {esc,icon}=W;
const IC={red:'stop',yel:'caution',grn:'check'};
const CSS=`
.w6{height:100%;display:flex;flex-direction:column;align-items:center}
.w6 .card{width:100%;max-width:760px;display:flex;flex-direction:column;gap:14px}
.w6 .item{background:var(--skyt);border-radius:10px;padding:16px 20px}
.w6 .item .n{font-size:14px;color:var(--ink2);margin:0 0 4px}
.w6 .item p.t{font-size:20px;line-height:1.35;margin:0;font-weight:700}
.w6 .btns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.w6 .semb{min-height:64px;font-size:17px}
.w6 .semb[aria-disabled=true]{cursor:default}
.w6 .semb[aria-disabled=true]:not([aria-pressed=true]){opacity:.55}
.w6 .fb{margin:0}
.w6 .fb .yc{display:flex;flex-wrap:wrap;gap:6px 16px;font-weight:700;margin-bottom:6px}
.w6 .fb .yc span{display:inline-flex;align-items:center;gap:6px}
.w6 .fb p{margin:0 0 6px}
.w6 .safer{border-top:1px solid rgba(16,34,58,.15);padding-top:6px}
.w6 .keys{font-size:13px;color:var(--ink2);margin:0;text-align:center}
.w6.end{align-items:stretch}
.w6 .score{font-size:19px;font-weight:700;margin:0 0 10px;max-width:90ch}
.w6 .recap{align-content:start;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;flex:1;min-height:0}
.w6 .col h4{margin:0 0 6px;font-size:16px;display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:6px}
.w6 .col.red h4{background:var(--redt);color:var(--red)}.w6 .col.yel h4{background:var(--yelt);color:var(--yel)}.w6 .col.grn h4{background:var(--grnt);color:var(--grn)}
.w6 .col ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
.w6 .col li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px;font-size:14px;line-height:1.35;align-items:start}
.w6 .col li .tx{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.w6 .col li .mk{display:inline-flex;align-items:center;gap:2px;font-weight:700;font-size:13px;white-space:nowrap}
.w6 .yc6{display:inline-flex;margin-left:3px}.w6 .yc6.red{color:var(--red)}.w6 .yc6.yel{color:var(--yel)}.w6 .yc6.grn{color:var(--grn)}
.w6 .mk.ok{color:var(--grn)}.w6 .mk.no{color:var(--red)}
@media (max-width:700px){
 .w6 .card{gap:10px}
 .w6 .item{padding:10px 14px}.w6 .item p.t{font-size:17px}
 .w6 .btns{grid-template-columns:minmax(0,1fr);gap:8px}
 .w6 .semb{min-height:48px;font-size:16px;justify-content:flex-start}
 .w6 .fb{font-size:14px;padding:8px 12px}
 .w6 .keys{display:none}
 .w6 .score{font-size:16px;margin-bottom:6px}
 .w6 .recap{grid-template-columns:minmax(0,1fr);gap:6px}
 .w6 .col h4{font-size:14px;margin-bottom:3px;padding:2px 8px}
 .w6 .col ul{gap:2px}
 .w6 .col li{font-size:13px}
 .w6 .col li .tx{-webkit-line-clamp:1}
}`;
function css(){if(!document.getElementById('w6css')){const s=document.createElement('style');s.id='w6css';s.textContent=CSS;document.head.appendChild(s)}}

function mount(ctx){
  css();
  const d=ctx.data,N=d.items.length,B=d.buttons;
  const st={i:0,ans:d.items.map(()=>null),end:false,queue:null};
  const q=ctx.query.get('state');
  if(q==='end'){d.items.forEach((it,i)=>{st.ans[i]=(i%4===1)?(it.answer==='red'?'yel':'red'):it.answer});st.end=true}
  if(q==='answered'){const ix=Math.max(0,Math.min(N-1,(+ctx.query.get('item')||1)-1));st.i=ix;st.ans[ix]=d.items[ix].answer==='grn'?'red':'grn'}
  const order=()=>st.queue||d.items.map((_,i)=>i);
  function choose(k){
    const i=st.i;if(st.ans[i]&&!st.retry)return;
    st.ans[i]=k;if(st.queue)st.retry=false;
    render();
    const it=d.items[i];ctx.announce(`Your choice: ${B[k]}. Best answer: ${B[it.answer]}. ${it.feedback}${it.safer?' Safer move: '+it.safer:''}`);
    const n=ctx.foot.querySelector('#w6n');n&&n.focus();
  }
  function render(){
    if(st.end)return renderEnd();
    const i=st.i,it=d.items[i],a=st.ans[i],ord=order(),pos=ord.indexOf(i);
    const locked=!!a&&!st.retry;
    ctx.body.innerHTML=`<div class="w6"><div class="card">
      <div class="item"><p class="n">Card ${i+1} of ${N}${st.queue?` · Retry ${pos+1} of ${ord.length}`:''}</p><p class="t" tabindex="-1" data-first>${esc(it.text)}</p></div>
      <div class="btns" role="group" aria-label="Your choice">${['red','yel','grn'].map(k=>`<button type="button" class="semb ${k}" data-k="${k}" aria-pressed="${a===k&&locked}" ${locked?'aria-disabled="true"':''}>${icon(IC[k])}<span>${esc(B[k])}</span></button>`).join('')}</div>
      ${locked?`<div class="fb ${a===it.answer?'ok':'no'}"><div class="yc"><span>Your choice: ${icon(IC[a])}${esc(B[a])}</span><span>Best answer: ${icon(IC[it.answer])}${esc(B[it.answer])}</span></div><p>${esc(it.feedback)}</p>${it.safer?`<p class="safer"><strong>Safer move:</strong> ${esc(it.safer)}</p>`:''}</div>`:`<p class="keys">Keyboard: press R, Y, or G.</p>`}
    </div></div>`;
    ctx.body.querySelectorAll('.semb').forEach(b=>b.addEventListener('click',()=>{if(b.getAttribute('aria-disabled')==='true')return;choose(b.dataset.k)}));
    foot();
  }
  function foot(){
    const i=st.i,ord=order(),pos=ord.indexOf(i),last=pos===ord.length-1,ans=!!st.ans[i]&&!st.retry;
    ctx.foot.innerHTML=`<button type="button" class="btn2" id="w6b" ${pos===0?'disabled':''}>${icon('back')}Back</button><div class="bar"><i></i></div>
      <button type="button" class="btn" id="w6n" ${ans?'':'aria-disabled="true"'}>${last?'See results':'Next'}${icon('next')}</button>`;
    ctx.setProgress(`Card ${pos+1} of ${ord.length}`,st.ans.filter(Boolean).length/N);
    ctx.foot.querySelector('#w6b').addEventListener('click',()=>{if(pos>0){st.i=ord[pos-1];st.retry=false;render();ff()}});
    ctx.foot.querySelector('#w6n').addEventListener('click',()=>{
      if(!(st.ans[st.i]&&!st.retry)){ctx.announce('Choose Red, Yellow, or Green first.');return}
      if(last){st.end=true;st.queue=null;render();ff()}else{st.i=ord[pos+1];if(st.queue){st.retry=true}render();ff()}});
  }
  function ff(){const f=ctx.body.querySelector('[data-first]');f&&f.focus()}
  function renderEnd(){
    const n=d.items.filter((it,i)=>st.ans[i]===it.answer).length;
    const missed=d.items.map((_,i)=>i).filter(i=>st.ans[i]!==d.items[i].answer);
    const col=k=>`<div class="col ${k}"><h4>${icon(IC[k])}${esc(B[k])}</h4><ul>${d.items.map((it,i)=>({it,i})).filter(x=>x.it.answer===k).map(({it,i})=>{const a=st.ans[i],ok=a===it.answer;return `<li><span class="mk ${ok?'ok':'no'}" title="Your choice: ${esc(B[a]||'none')}">${icon(ok?'check':'x')}<span class="vh">${ok?'Matched':'Your choice: '+esc(B[a]||'none')}</span>${i+1}${!ok&&a?`<span class="yc6 ${a}" aria-hidden="true">${icon(IC[a])}</span>`:''}</span><span class="tx">${esc(it.text)}</span></li>`}).join('')}</ul></div>`;
    ctx.body.innerHTML=`<div class="w6 end"><p class="score" tabindex="-1" data-first>${esc(d.endText.replace('[n]',n))}</p>
      <div class="recap">${col('red')}${col('yel')}${col('grn')}</div></div>`;
    ctx.foot.innerHTML=`<button type="button" class="btn2" id="w6s">${icon('restart')}Start over</button><div class="bar"><i></i></div>
      ${missed.length?`<button type="button" class="btn" id="w6m">${icon('restart')}Try the missed cards again</button>`:''}`;
    ctx.setProgress('Results',1);
    ctx.foot.querySelector('#w6s').addEventListener('click',()=>{st.ans=d.items.map(()=>null);st.i=0;st.end=false;st.queue=null;st.retry=false;render();ff()});
    const m=ctx.foot.querySelector('#w6m');if(m)m.addEventListener('click',()=>{st.queue=missed;st.i=missed[0];st.end=false;st.retry=true;render();ff()});
  }
  const onKey=e=>{if(st.end||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
    const k={r:'red',y:'yel',g:'grn'}[e.key.toLowerCase()];if(k&&!(st.ans[st.i]&&!st.retry)){e.preventDefault();choose(k)}};
  const kt=ctx.body.closest('.stage')||ctx.body;kt.addEventListener('keydown',onKey);
  render();
  return {destroy(){kt.removeEventListener('keydown',onKey)}};
}
function text(d){
  const B=d.buttons;
  return `${d.instructions}<ol>${d.items.map(it=>`<li><strong>${esc(it.text)}</strong><br>Best answer: ${esc(B[it.answer])}<br>${esc(it.feedback)}${it.safer?`<br>Safer move: ${esc(it.safer)}`:''}</li>`).join('')}</ol><p>${esc(d.endText.replace('[n]','__'))}</p>`;
}
W.register('w6',{title:'Data Traffic Light',mount,text});
})();

/* W7 Ethics Case Walker. Content from 03_manuscript_M4.md Part 3. No scoring. */
(function(){
'use strict';
const {esc,icon}=W;
const KIND={ok:{cls:'ok',ic:'check'},no:{cls:'no',ic:'x'},mid:{cls:'mid',ic:'caution'}};
const CSS=`<style>
.w7{display:grid;grid-template-rows:auto minmax(0,1fr);gap:10px;height:100%}
.w7 .strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}
.w7 .strip li{margin:0;display:flex;gap:8px;align-items:flex-start;border:1px solid #c3ccd8;border-radius:8px;padding:5px 10px;background:#fff;font-size:14px;line-height:1.25;min-height:50px}
.w7 .strip li .ic{width:22px;height:22px;margin-top:1px;color:var(--ink2)}
.w7 .strip li b{display:block;font-size:14px}
.w7 .strip li .s{color:var(--ink2);font-size:13px}
.w7 .strip li.cur{border:2px solid var(--m4);background:#f8eef5}
.w7 .strip li.cur .ic{color:var(--m4)}
.w7 .strip li.done .ic{color:var(--grn)}
.w7 .strip .mini{display:none}
.w7 .main{display:grid;grid-template-columns:minmax(0,45fr) minmax(0,55fr);gap:22px;min-height:0}
.w7 .case{align-self:start;background:var(--mist);border-radius:8px;padding:12px 16px;font-size:15.5px;line-height:1.5;overflow:hidden}
.w7 .case h3{margin:0 0 6px;font-size:18px}
.w7 .case p{margin:0 0 .7em}
.w7 .case .fict{margin:0;font-size:13px}
.w7 .step{display:flex;flex-direction:column;gap:6px;min-height:0}
.w7 .step h3{margin:0;font-size:19px}
.w7 .step .q{margin:0 0 2px;font-weight:700}
.w7 .opts{display:flex;flex-direction:column;gap:6px}
.w7 .choice{font-size:15.5px;padding:6px 12px}
.w7 .choice[aria-pressed=true]{padding:5px 11px}
.w7 .choice .k{font-weight:700;flex:none}
.w7 .fb{margin-top:2px;font-size:15px;padding:8px 12px}
.w7 .cons{background:#fff;border:1px solid #c3ccd8;border-radius:8px;padding:10px 14px}
.w7 .cons .fh{display:flex;gap:8px;align-items:center;font-weight:700;color:var(--m4)}
.w7 .yourpick{font-size:15px;color:var(--ink2);margin:0}
.w7 .final p{margin:0 0 8px}
.w7 .final textarea{height:96px;resize:none}
.w7 .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.w7 .recap{margin:0;padding:0;list-style:none;font-size:15px}
.w7 .recap li{margin:0 0 4px;display:flex;gap:6px}
.w7 .rr{display:none}
.w7 .ov{position:absolute;inset:0;background:#fff;z-index:4;padding:14px 16px;overflow:auto}
@media (max-width:700px){
 .w7{gap:8px}
 .w7 .strip{display:flex;flex-wrap:nowrap;align-items:center;gap:6px}
 .w7 .row{flex-wrap:nowrap;justify-content:space-between}
 .w7 .step h3{font-size:17px}
 .w7 .rr{flex:none;font-size:14px;padding:4px 8px}
 .w7 .step{gap:6px}
 .w7 .q{font-size:15.5px}
 .w7 .strip li{min-height:0;padding:4px 6px;border-radius:6px}
 .w7 .strip li .t{display:none}
 .w7 .strip .mini{display:flex;align-items:center;font-weight:700;font-size:14px;border:0!important;background:none!important;padding:0 4px;min-height:0}
 .w7 .main{grid-template-columns:minmax(0,1fr)}
 .w7 .main>.case{display:none}
 .w7 .main.scen>.case{display:block}
 .w7 .rr{display:inline-flex}
 .w7 .choice{font-size:15px;line-height:1.3;padding:5px 10px}
 .w7 .choice[aria-pressed=true]{padding:4px 9px}
 .w7 .fb{font-size:14.5px}
}
</style>`;

function fbHTML(o){
  const k=KIND[o.kind]||KIND.no;
  return `<div class="fb ${k.cls}"><div class="fh">${icon(k.ic)}<span>${esc(o.head)}</span></div><p>${esc(o.fb)}</p></div>`;
}

W.register('w7',{
title:'Ethics Case Walker',
mount(ctx){
  const d=ctx.data,S=d.steps;
  let screen=0;            // 0 scenario, 1-4 steps, 5 consequence, 6 final
  let picks=[null,null,null,null],note='';
  const st=ctx.query.get('state');
  if(st==='step3'){picks=['B','B','B',null];screen=3}
  else if(st==='consequence'){picks=['B','B','B','A'];screen=5}
  else if(st==='final'){picks=['B','B','B','B'];screen=6;note='Ask her manager first, because the notes are red-category health information.'}
  const wrap=document.createElement('div');wrap.className='w7';
  ctx.body.innerHTML=CSS;ctx.body.appendChild(wrap);
  ctx.foot.innerHTML=`<button class="btn2" type="button" id="w7b">${icon('back')}Back</button><div class="bar"><i></i></div><button class="btn" type="button" id="w7n">Next${icon('next')}</button>`;
  const bB=ctx.foot.querySelector('#w7b'),bN=ctx.foot.querySelector('#w7n');

  const caseHTML=()=>`<div class="case"><h3>${esc(d.caseTitle)}</h3>${d.scenario.map(p=>`<p>${esc(p)}</p>`).join('')}<p class="fict">Lakeside Community College is a fictional college created for this course.</p></div>`;
  function strip(){
    const stepNo=screen>=1&&screen<=4?screen:(screen>4?4:0);
    return `<ol class="strip" aria-label="Four steps">${S.map((s,i)=>{
      const n=i+1,done=picks[i]&&(screen>n||screen>=5),cur=screen===n;
      const state=cur?'Current':done?`Done. Your answer: ${picks[i]}`:'Not started';
      return `<li class="${cur?'cur':done?'done':''}">${icon(done&&!cur?'check':s.icon)}<span class="t"><b>${n}. ${esc(s.name)}</b><span class="s">${esc(state)}</span></span><span class="vh">${cur||!done?`Step ${n}, ${esc(s.name)}: ${state}`:''}</span></li>`}).join('')}
      <li class="mini" aria-hidden="true">${screen>=1&&screen<=4?`Step ${stepNo} of 4`:screen>4?'Steps done':'Case'}</li></ol>`;
  }
  function render(){
    let right='';
    if(screen===0){
      right=`<div class="step"><p><button class="btn" type="button" id="w7start" data-first>${esc(d.startLabel)}${icon('next')}</button></p></div>`;
    }else if(screen<=4){
      const s=S[screen-1],p=picks[screen-1],o=s.options.find(x=>x.key===p);
      right=`<div class="step"><div class="row"><h3 id="w7q">Step ${screen}: ${esc(s.name)}</h3><button class="btn3 rr" type="button" id="w7rr">Reread the case</button></div>
        <p class="q" id="w7qq">${esc(s.question)}</p>
        <div class="opts" role="group" aria-labelledby="w7qq">${s.options.map((x,i)=>`<button type="button" class="choice" aria-pressed="${x.key===p}" data-k="${x.key}" ${i===0?'data-first':''}><span class="dot" aria-hidden="true"></span><span class="k">${x.key}.</span><span>${esc(x.text)}</span></button>`).join('')}</div>
        <div aria-live="polite">${o&&screen<4?fbHTML(o):''}</div>
        ${screen===4&&o?`<p class="yourpick">Choose Next to see what happens.</p>`:''}</div>`;
    }else if(screen===5){
      const o=S[3].options.find(x=>x.key===picks[3]);
      right=`<div class="step"><div class="row"><h3 tabindex="-1" data-first>What happens next</h3><button class="btn3 rr" type="button" id="w7rr">Reread the case</button></div>
        <p class="yourpick">Maya's choice: <strong>${o.key}. ${esc(o.text)}</strong></p>
        <div class="cons"><div class="fh">${icon('sign')}<span>Consequence</span></div><p style="margin:4px 0 0">${esc(o.consequence)}</p></div>
        ${fbHTML(o)}
        ${o.kind!=='ok'?`<p class="yourpick">You can go Back and try another choice.</p>`:''}</div>`;
    }else{
      right=`<div class="step final"><h3 tabindex="-1" data-first>Wrap-up</h3><p>${esc(d.final)}</p>
        <label for="w7note">${esc(d.reflection)}</label>
        <textarea id="w7note" rows="3">${esc(note)}</textarea>
        <div class="row"><button class="btn2" type="button" id="w7copy">${icon('copy')}Copy my answer</button><span class="small" id="w7cs" aria-live="polite"></span></div>
        <div class="row"><button class="btn3" type="button" id="w7restart">${icon('restart')}Start over</button></div></div>`;
    }
    const scenOnly=screen===0;
    wrap.innerHTML=strip()+`<div class="main${scenOnly?' scen':''}">${caseHTML()}${right}</div>`;
    // footer
    bB.disabled=screen===0;bB.setAttribute('aria-disabled',screen===0);
    const nextOk=screen===0||(screen>=1&&screen<=4&&picks[screen-1])||screen===5;
    bN.style.visibility=screen===6?'hidden':'';bN.disabled=!nextOk;bN.setAttribute('aria-disabled',!nextOk);
    bN.innerHTML=(screen===4?'See what happens':screen===5?'Finish':'Next')+icon('next');
    const prog=screen===0?'The case':screen<=4?`Step ${screen} of 4`:screen===5?'Step 4 of 4: consequence':'Wrap-up';
    ctx.setProgress(prog,screen/6);
    bind();
  }
  function bind(){
    wrap.querySelectorAll('.choice').forEach(b=>b.addEventListener('click',()=>{
      picks[screen-1]=b.dataset.k;
      if(screen===4)picks[3]=b.dataset.k;
      const k=b.dataset.k;render();
      const nb=wrap.querySelector(`.choice[data-k="${k}"]`);nb&&nb.focus();
      const s=S[screen-1],o=s.options.find(x=>x.key===k);
      ctx.announce(screen<4?`${o.head}. ${o.fb}`:'Choice saved. Choose See what happens.');
    }));
    const sb=wrap.querySelector('#w7start');sb&&sb.addEventListener('click',()=>go(1));
    const rr=wrap.querySelector('#w7rr');rr&&rr.addEventListener('click',reread);
    const ta=wrap.querySelector('#w7note');ta&&ta.addEventListener('input',()=>note=ta.value);
    const cp=wrap.querySelector('#w7copy');cp&&cp.addEventListener('click',()=>{
      const txt=`${d.reflection}\n${note}\n\nMy choices: ${S.map((s,i)=>`Step ${i+1} ${picks[i]||'-'}`).join(', ')}`;
      W.copy(txt).then(ok=>{wrap.querySelector('#w7cs').textContent=ok?'Copied.':'Copy did not work. Select the text and copy it.'})});
    const rs=wrap.querySelector('#w7restart');rs&&rs.addEventListener('click',()=>{picks=[null,null,null,null];note='';go(0)});
  }
  function reread(){
    const ov=document.createElement('div');ov.className='ov';ov.setAttribute('role','region');ov.setAttribute('aria-label','The case');
    ov.innerHTML=caseHTML()+`<p style="margin-top:12px"><button class="btn" type="button">Back to the step</button></p>`;
    wrap.appendChild(ov);const b=ov.querySelector('button');b.focus();
    b.addEventListener('click',()=>{ov.remove();const r=wrap.querySelector('#w7rr');r&&r.focus()});
  }
  function go(n){screen=n;render();const f=wrap.querySelector('[data-first]');f&&f.focus()}
  bB.addEventListener('click',()=>{if(screen>0)go(screen===6?5:screen-1)});
  bN.addEventListener('click',()=>{if(!bN.disabled)go(screen+1)});
  render();
  return {destroy(){}};
},
text(d){
  if(!d)return '';
  let h=`<h5>${esc(d.caseTitle)}</h5>${d.scenario.map(p=>`<p>${esc(p)}</p>`).join('')}`;
  d.steps.forEach((s,i)=>{
    h+=`<h5>Step ${i+1}: ${esc(s.name)}</h5><p>${esc(s.question)}</p><ul>`;
    s.options.forEach(o=>{h+=`<li><strong>${o.key}. ${esc(o.text)}</strong>`+(o.consequence?`<br>Consequence: ${esc(o.consequence)}`:'')+`<br>${esc(o.head)}${o.head==='Feedback'?':':'.'} ${esc(o.fb)}</li>`});
    h+='</ul>';
  });
  h+=`<p>${esc(d.final)}</p><p><strong>Reflection:</strong> ${esc(d.reflection)}</p>`;
  return h;
}
});
})();

/* W8 Disclosure Builder. Content from 03_manuscript_M4.md Part 3. */
(function(){
'use strict';
const {esc,icon}=W;
const CSS=`<style>
.w8{display:grid;grid-template-columns:minmax(0,46fr) minmax(0,54fr);gap:22px;height:100%}
.w8 .qs{display:flex;flex-direction:column;min-height:0;gap:8px}
.w8 [role=tablist]{display:flex;gap:6px;border-bottom:1px solid #c3ccd8}
.w8 [role=tab]{flex:1;min-height:44px;background:none;border:0;border-bottom:3px solid transparent;font-weight:700;font-size:15px;color:var(--ink2);cursor:pointer;padding:4px 6px;text-align:left;line-height:1.2}
.w8 [role=tab][aria-selected=true]{color:var(--lake);border-bottom-color:var(--lake)}
.w8 [role=tab] .n{display:block;font-weight:400;font-size:13px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.w8 fieldset{border:0;margin:0;padding:0;min-width:0}
.w8 legend{font-weight:700;font-size:16px;margin:2px 0 8px;padding:0}
.w8 .grid{display:grid;grid-template-columns:minmax(0,1fr);gap:6px}
.w8 .grid.two{grid-template-columns:repeat(2,minmax(0,1fr))}
.w8 .choice{font-size:15px;line-height:1.25;padding:6px 10px}
.w8 .choice[aria-checked=true]{padding:5px 9px}
.w8 .choice.hl{outline:3px solid var(--m4);outline-offset:1px}
.w8 .qnav{display:flex;justify-content:space-between;margin-top:auto}
.w8 .out{display:flex;flex-direction:column;gap:8px;min-height:0}
.w8 .warn{display:flex;gap:8px;align-items:flex-start;background:var(--yelt);color:#5c3c00;border:1px solid #e9cf86;border-radius:6px;padding:6px 10px;font-size:14.5px;line-height:1.35;margin:0}
.w8 .warn .ic{color:var(--yel);margin-top:1px}
.w8 .prev{border:1px solid var(--line);border-radius:8px;padding:10px 14px;background:#fff;font-size:16px;line-height:1.5}
.w8 .prev .lab{display:block;font-size:13px;font-weight:700;color:var(--ink2);margin-bottom:2px}
.w8 .prev.ex{background:var(--mist);color:var(--ink2)}
.w8 .ph{font:inherit;color:inherit;background:none;border:0;padding:0;text-decoration:underline;text-decoration-color:var(--m4);text-decoration-thickness:2px;text-underline-offset:3px;cursor:pointer}
.w8 .ph:hover{background:#f8eef5}
.w8 .blank{color:var(--ink2);font-style:italic}
.w8 textarea{resize:none;height:104px;font-size:15.5px;line-height:1.45}
.w8 .confirm{display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:var(--mist);border-radius:6px;padding:6px 10px;font-size:15px}
.w8 .ov{position:absolute;inset:0;background:#fff;z-index:4;padding:14px 18px;overflow:auto}
.w8 .ov h3{margin:0 0 8px}
.w8 .ov li{margin-bottom:10px}
.w8 .pbar{display:none}
.w8 .lbl{font-weight:700;font-size:15px;margin:0}
.w8f{display:flex;gap:8px;width:100%;align-items:center}
.w8f .sp{flex:1}
.w8f .m{display:none}
.w8f .st{font-size:14px;color:var(--ink2)}
@media (max-width:700px){
 .w8{grid-template-columns:minmax(0,1fr);gap:8px;grid-template-rows:minmax(0,1fr) auto}
 .w8 .grid.two .choice{font-size:14px;line-height:1.2;padding:4px 8px;gap:6px}
 .w8 .grid.two .choice[aria-checked=true]{padding:3px 7px}
 .w8 .grid{gap:5px}
 .w8 .choice{font-size:14.5px;min-height:40px;padding:4px 10px}
 .w8 .choice[aria-checked=true]{padding:3px 9px}
 .w8 .out{display:none}
 .w8.open .out{display:flex;position:absolute;inset:0;background:#fff;z-index:3;padding:10px 12px}
 .w8 .pbar{display:flex}
 .w8 textarea{height:84px;font-size:15px}
 .w8 .warn{font-size:13.5px;padding:5px 8px}
 .w8 .prev{font-size:15px;padding:8px 12px}
 .w8.open .out{gap:6px}
 .w8 [role=tab]{font-size:14px}
 .w8f .t{display:none}
 .w8f .m{display:inline}
 .w8f{gap:4px}
 .w8f .btn,.w8f .btn2,.w8f .btn3{padding:8px 10px}
}
</style>`;

function lowerTool(t){return /^AI\b/.test(t)?t:t.charAt(0).toLowerCase()+t.slice(1)}
function list(items){ // items are HTML strings
  if(items.length<2)return items.join('');
  if(items.length===2)return items[0]+' and '+items[1];
  return items.slice(0,-1).join(', ')+', and '+items[items.length-1];
}

W.register('w8',{
title:'Disclosure Builder',
mount(ctx){
  const d=ctx.data;
  const NOCHK=d.q3.options.findIndex(o=>o.insert==null);
  const IW=d.q2.options.findIndex(o=>/^Writing part/.test(o.label));
  const IS=d.q2.options.findIndex(o=>/^Summarizing/.test(o.label));
  const FACT=d.q3.options.findIndex(o=>/facts/.test(o.label)),SRC=d.q3.options.findIndex(o=>/source exists/.test(o.label));
  let tool=-1,uses=new Set(),checks=new Set(),tab=0,edited=false,draft='',showConfirm=false;
  const qs=ctx.query.get('state');
  if(qs==='full'||qs==='max'){
    tool=qs==='max'?4:0;[0,1,IS,IW].forEach(i=>uses.add(i));
    if(qs==='max'){[2,3,4,5,6,7].forEach(i=>uses.add(i));checks.add(NOCHK);tab=2}else{checks.add(0);tab=1}
  }
  const wrap=document.createElement('div');wrap.className='w8';
  ctx.body.innerHTML=CSS;ctx.body.appendChild(wrap);
  ctx.foot.innerHTML=`<div class="w8f"><button class="btn3" type="button" id="w8ex">${icon('book')}<span class="t">See examples</span><span class="vh">See examples</span></button><span class="sp"></span><span class="st" id="w8st" aria-live="polite"></span>
   <button class="btn2" type="button" id="w8ce">${icon('pencil')}<span id="w8cel">Copy to edit</span></button>
   <button class="btn2" type="button" id="w8cp">${icon('copy')}<span>Copy<span class="t"> text</span></span></button>
   <button class="btn3" type="button" id="w8pr">${icon('print')}<span>Print</span></button></div>`;
  const F=s=>ctx.foot.querySelector(s);

  function parts(){ // returns {html,text} or null
    if(!uses.size)return null;
    const t=tool>=0?lowerTool(d.q1.options[tool]):null;
    const toolH=t?`<button type="button" class="ph" data-q="0" data-i="${tool}">${esc(t)}</button>`:`<span class="blank">${esc('[tool type]')}</span>`;
    const ui=[...uses].sort((a,b)=>a-b);
    const useH=list(ui.map(i=>`<button type="button" class="ph" data-q="1" data-i="${i}">${esc(d.q2.options[i].insert)}</button>`));
    const useT=list(ui.map(i=>d.q2.options[i].insert));
    let html=`I used ${toolH} to ${useH}.`,text=`I used ${t||'[tool type]'} to ${useT}.`;
    const ci=[...checks].filter(i=>i!==NOCHK).sort((a,b)=>a-b);
    if(ci.length){
      html+=' '+(ci.length===2?ci.map(i=>`<button type="button" class="ph" data-q="2" data-i="${i}">${esc(d.q3.options[i].insert)}</button>`).join(', and '):list(ci.map(i=>`<button type="button" class="ph" data-q="2" data-i="${i}">${esc(d.q3.options[i].insert)}</button>`)))+'.';
      text+=' '+(ci.length===2?ci.map(i=>d.q3.options[i].insert).join(', and '):list(ci.map(i=>d.q3.options[i].insert)))+'.';
    }
    html+=' '+esc(d.closing);text+=' '+d.closing;
    return {html,text};
  }
  function warnings(){
    const w=[];
    if(!uses.size)w.push(d.warnings.nouse);
    if(uses.has(IW))w.push(d.warnings.writing);
    if(uses.has(IS)&&!checks.has(FACT)&&!checks.has(SRC))w.push(d.warnings.summary);
    if(checks.has(NOCHK))w.push(d.warnings.nocheck);
    return w;
  }
  const Q=()=>[d.q1,d.q2,d.q3];
  const short=['Tool','Uses','Checks'];
  function summary(i){
    if(i===0)return tool>=0?d.q1.options[tool]:'Not chosen';
    const n=i===1?uses.size:checks.size;return n?`${n} chosen`:'None chosen';
  }
  function render(keepFocus){
    const q=Q()[tab];
    const multi=tab>0;
    const opts=q.options.map((o,i)=>{
      const label=typeof o==='string'?o:o.label;
      const on=tab===0?tool===i:(tab===1?uses:checks).has(i);
      return `<button type="button" class="choice${multi?' box':''}" role="${multi?'checkbox':'radio'}" aria-checked="${on}" data-i="${i}"${i===0?' data-first':''}><span class="dot" aria-hidden="true"></span><span>${esc(label)}</span></button>`}).join('');
    const p=parts(),w=warnings();
    if(!edited&&p)draft=draft; // draft only changes via Copy to edit
    wrap.innerHTML=`<div class="qs">
      <div role="tablist" aria-label="Questions">${[0,1,2].map(i=>`<button type="button" role="tab" id="w8t${i}" aria-controls="w8p" aria-selected="${tab===i}" tabindex="${tab===i?0:-1}">${i+1}. ${short[i]}<span class="n">${esc(summary(i))}</span></button>`).join('')}</div>
      <div role="tabpanel" id="w8p" aria-labelledby="w8t${tab}"><fieldset><legend>${esc(q.head)}</legend>
      <div class="grid${tab===1?' two':''}" ${tab===0?'role="radiogroup"':''}>${opts}</div></fieldset></div>
      <div class="qnav">${tab>0?`<button class="btn3" type="button" id="w8pq">${icon('back')}Previous question</button>`:'<span></span>'}${tab<2?`<button class="btn3" type="button" id="w8nq">Next question${icon('next')}</button>`:'<span></span>'}</div>
      <button class="btn pbar" type="button" id="w8open">${icon('pencil')}Your disclosure (preview)</button>
    </div>
    <div class="out" role="region" aria-label="Your disclosure">
      ${w.map(x=>`<p class="warn">${icon('caution')}<span>${esc(x)}</span></p>`).join('')}
      ${p?`<div class="prev" aria-live="polite"><span class="lab">Your disclosure</span>${p.html}</div>`
         :`<div class="prev ex"><span class="lab">Example</span>${esc(d.samples[0].text)}</div>`}
      ${showConfirm?`<div class="confirm" role="alert"><span>Replace your edits with a new draft from your choices?</span><button class="btn2" type="button" id="w8yes">Replace</button><button class="btn3" type="button" id="w8no">Cancel</button></div>`:''}
      <label class="lbl" for="w8ta">Make it yours</label>
      <textarea id="w8ta" rows="4">${esc(draft)}</textarea>
      <button class="btn3 pbar" type="button" id="w8close">${icon('back')}Back to the questions</button>
    </div>`;
    setCE();
    const ok=!!p;F('#w8ce').disabled=!ok;F('#w8ce').setAttribute('aria-disabled',!ok);
    bind();
  }
  function setCE(){F('#w8cel').innerHTML=edited?'<span class="t">Rebuild from my choices</span><span class="m">Rebuild</span>':'<span class="t">Copy to edit</span><span class="m">Edit</span>'}
  function select(i){
    if(tab===0)tool=i;
    else if(tab===1){uses.has(i)?uses.delete(i):uses.add(i)}
    else{
      if(checks.has(i))checks.delete(i);
      else{ if(i===NOCHK)checks.clear();else checks.delete(NOCHK);checks.add(i)}
    }
    render();const b=wrap.querySelector(`.choice[data-i="${i}"]`);b&&b.focus();
  }
  function setTab(t,focusTab){tab=t;render();(focusTab?wrap.querySelector(`#w8t${t}`):wrap.querySelector('[data-first]')).focus()}
  function bind(){
    wrap.querySelectorAll('.choice').forEach(b=>b.addEventListener('click',()=>select(+b.dataset.i)));
    wrap.querySelectorAll('[role=tab]').forEach((b,i)=>{
      b.addEventListener('click',()=>setTab(i,true));
      b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setTab((i+(e.key==='ArrowRight'?1:2))%3,true)}});
    });
    const pq=wrap.querySelector('#w8pq');pq&&pq.addEventListener('click',()=>setTab(tab-1));
    const nq=wrap.querySelector('#w8nq');nq&&nq.addEventListener('click',()=>setTab(tab+1));
    wrap.querySelectorAll('.ph').forEach(b=>b.addEventListener('click',()=>{
      const q=+b.dataset.q,i=+b.dataset.i;wrap.classList.remove('open');tab=q;render();
      const c=wrap.querySelector(`.choice[data-i="${i}"]`);if(c){c.classList.add('hl');c.focus();setTimeout(()=>c.classList.remove('hl'),1600)}
    }));
    const ta=wrap.querySelector('#w8ta');ta.addEventListener('input',()=>{draft=ta.value;if(!edited){edited=true;setCE()}});
    const y=wrap.querySelector('#w8yes');y&&y.addEventListener('click',()=>{showConfirm=false;draft=parts().text;edited=false;render();wrap.querySelector('#w8ta').focus();ctx.announce('Draft replaced.')});
    const n=wrap.querySelector('#w8no');n&&n.addEventListener('click',()=>{showConfirm=false;render();F('#w8ce').focus()});
    const op=wrap.querySelector('#w8open');op&&op.addEventListener('click',()=>{wrap.classList.add('open');wrap.querySelector('#w8close').focus()});
    const cl=wrap.querySelector('#w8close');cl&&cl.addEventListener('click',()=>{wrap.classList.remove('open');wrap.querySelector('#w8open').focus()});
  }
  F('#w8ce').addEventListener('click',()=>{
    const p=parts();if(!p)return;
    if(edited){showConfirm=true;render();wrap.querySelector('#w8yes').focus();return}
    draft=p.text;render();wrap.querySelector('#w8ta').focus();ctx.announce('Draft copied into the edit box.');
  });
  const current=()=>(draft.trim()||(parts()||{}).text||'');
  F('#w8cp').addEventListener('click',()=>{const t=current();if(!t){F('#w8st').textContent='Nothing to copy yet.';return}
    W.copy(t).then(ok=>F('#w8st').textContent=ok?'Copied.':'Copy did not work. Select the text and copy it.')});
  F('#w8pr').addEventListener('click',()=>{const t=current();if(!t){F('#w8st').textContent='Nothing to print yet.';return}
    const w=window.open('','_blank');if(!w){F('#w8st').textContent='Allow pop-ups to print.';return}
    w.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>AI disclosure statement</title><style>body{font:14pt/1.5 Arial,sans-serif;margin:1in;color:#10223a}</style></head><body><h1 style="font-size:16pt">AI disclosure statement</h1><p>${esc(t)}</p></body></html>`);
    w.document.close();w.focus();w.print()});
  F('#w8ex').addEventListener('click',()=>{
    const ov=document.createElement('div');ov.className='ov';ov.setAttribute('role','region');ov.setAttribute('aria-label','Sample disclosures');
    ov.innerHTML=`<h3>Sample disclosures</h3><ol>${d.samples.map(s=>`<li><strong>${esc(s.label)}:</strong> "${esc(s.text)}"</li>`).join('')}</ol><button class="btn" type="button">Back to the builder</button>`;
    wrap.appendChild(ov);const b=ov.querySelector('button');b.focus();b.addEventListener('click',()=>{ov.remove();F('#w8ex').focus()});
  });
  if(qs==='full'||qs==='max'){draft=parts().text.replace('I am responsible','For my English essay, I am responsible');edited=true}
  ctx.setProgress('Build your statement');
  render();
  if(ctx.query.get('preview'))wrap.classList.add('open');
  return {destroy(){}};
},
text(d){
  if(!d)return '';
  const tab=(rows,hd)=>`<table><thead><tr><th>Option</th><th>${hd}</th></tr></thead><tbody>${rows}</tbody></table>`;
  let h=`<h5>${esc(d.q1.head)}</h5><ul>${d.q1.options.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>`;
  h+=`<h5>${esc(d.q2.head)}</h5>`+tab(d.q2.options.map(o=>`<tr><td>${esc(o.label)}</td><td>${esc(o.insert)}</td></tr>`).join(''),'Text inserted');
  h+=`<h5>${esc(d.q3.head)}</h5>`+tab(d.q3.options.map(o=>`<tr><td>${esc(o.label)}</td><td>${o.insert?esc(o.insert):'(no text; shows a warning)'}</td></tr>`).join(''),'Text inserted');
  h+=`<p>Pattern: "I used [tool type] to [uses]. [Checks]. ${esc(d.closing)}"</p><h5>Warnings</h5><ul>${Object.values(d.warnings).map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`;
  h+=`<h5>Sample disclosures</h5><ol>${d.samples.map(s=>`<li><strong>${esc(s.label)}:</strong> "${esc(s.text)}"</li>`).join('')}</ol>`;
  return h;
}
});
})();
