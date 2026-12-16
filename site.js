/* AI Fundamentals site script: nav menu, flashcards, TOC highlight, widget stage,
   fillable workbooks (autosave, print, copy, clear). No dependencies. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(n,cls='ic')=>`<svg class="${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const SEM={red:{cls:'red',ic:'stop',word:'Red: never'},yel:{cls:'yel',ic:'caution',word:'Yellow: think first'},grn:{cls:'grn',ic:'check',word:'Green: generally fine'},
 verified:{cls:'grn',ic:'check',word:'Verified'},false:{cls:'red',ic:'x',word:'False'},cant:{cls:'unk',ic:'q',word:"Can't tell"},
 use:{cls:'grn',ic:'check',word:'Use'},revise:{cls:'yel',ic:'pencil',word:'Revise'},reject:{cls:'red',ic:'x',word:'Reject'}};
function copy(text){
  if(navigator.clipboard&&window.isSecureContext){return navigator.clipboard.writeText(text).then(()=>true,()=>fallback())}
  return Promise.resolve(fallback());
  function fallback(){const t=document.createElement('textarea');t.value=text;t.setAttribute('readonly','');t.style.position='fixed';t.style.left='-999px';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();return ok}
}
const W=window.W={reg:{},register(id,def){this.reg[id]=def},esc,icon,SEM,copy,$,$$};

/* ---------- top nav menu (small screens) ---------- */
const nm=$('.nav-menu'),nl=$('.nav-links');
if(nm&&nl){
  nm.addEventListener('click',()=>{const o=nl.classList.toggle('open');nm.setAttribute('aria-expanded',o);if(o){const a=nl.querySelector('a');a&&a.focus()}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nl.classList.contains('open')){nl.classList.remove('open');nm.setAttribute('aria-expanded','false');nm.focus()}});
  nl.addEventListener('click',e=>{if(e.target.closest('a')){nl.classList.remove('open');nm.setAttribute('aria-expanded','false')}});
}

/* ---------- flashcards ---------- */
$$('.flip-card').forEach(c=>c.addEventListener('click',()=>c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')==='true'?'false':'true')));

/* ---------- TOC / rail highlight ---------- */
function spy(linkSel){
  const links=$$(linkSel).filter(a=>a.hash&&document.getElementById(decodeURIComponent(a.hash.slice(1))));
  if(!links.length||!('IntersectionObserver' in window))return;
  const map=new Map(links.map(a=>[document.getElementById(decodeURIComponent(a.hash.slice(1))),a]));
  const vis=new Set();
  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)vis.add(e.target);else vis.delete(e.target)});
    let best=null;map.forEach((a,el)=>{if(vis.has(el)&&(!best||el.getBoundingClientRect().top<best.getBoundingClientRect().top))best=el});
    if(best){links.forEach(a=>a.removeAttribute('aria-current'));map.get(best).setAttribute('aria-current','true')}},{rootMargin:'-80px 0px -55% 0px'});
  map.forEach((a,el)=>io.observe(el));
}
spy('.toc a');spy('.px-steps a');

/* ---------- widget data + launch cards ---------- */
function data(set){const el=document.getElementById('data-'+set);return el?JSON.parse(el.textContent):null}
function fillText(){
  $$('.wcard').forEach(c=>{
    const def=W.reg[c.dataset.w];const box=c.querySelector('.txt');
    if(def&&def.text&&box&&!box.dataset.done){try{box.innerHTML=def.text(data(c.dataset.set),c.dataset.set);box.dataset.done=1}catch(e){box.textContent='Text version unavailable.';console.error(e)}}
    const b=c.querySelector('.go');if(b&&!b.dataset.bound){b.dataset.bound=1;b.addEventListener('click',()=>open(c.dataset.w,c.dataset.set,b))}
  });
}

/* ---------- widget stage ---------- */
let stage,cur=null,opener=null;
function build(){
  stage=document.createElement('div');stage.className='stage';stage.setAttribute('role','dialog');stage.setAttribute('aria-modal','true');stage.setAttribute('aria-labelledby','st-title');
  stage.innerHTML=`<div class="st-head"><span class="wid" id="st-wid"></span><h2 id="st-title" tabindex="-1"></h2><span class="prog" id="st-prog" aria-live="polite"></span>
  <button class="btn3" id="st-ins" type="button" aria-label="Instructions">${icon('info')}<span>Instructions</span></button>
  <button class="btn3" id="st-x" type="button" aria-label="Close activity">${icon('close')}<span>Close</span></button></div>
  <div class="st-body" id="st-body"></div><div class="st-foot" id="st-foot"></div>
  <div class="st-instr" id="st-instr"><div class="card" role="document"><h3 id="st-ih">Instructions</h3><div id="st-itext"></div><p style="margin:16px 0 0"><button class="btn" type="button" id="st-igo">Got it</button></p></div></div>
  <div class="vh" aria-live="polite" id="st-live"></div>`;
  const s1=document.createElement('span'),s2=document.createElement('span');[s1,s2].forEach(x=>{x.tabIndex=0;x.className='vh';x.setAttribute('aria-hidden','true')});
  stage.prepend(s1);stage.append(s2);
  const radioSkip=x=>x.type==='radio'&&!x.checked&&[...stage.querySelectorAll('input[type=radio]')].some(r=>r.name===x.name&&r.checked);
  const tabbables=()=>[...stage.querySelectorAll('button,[href],input,select,textarea,summary,[tabindex]:not([tabindex="-1"])')].filter(x=>x!==s1&&x!==s2&&!x.disabled&&x.offsetParent!==null&&!x.closest('[hidden],[inert]')&&getComputedStyle(x).visibility!=='hidden'&&!(document.getElementById('st-instr').classList.contains('on')&&!x.closest('#st-instr'))&&!radioSkip(x));
  s1.addEventListener('focus',()=>{const f=tabbables();(f[f.length-1]||document.getElementById('st-title')).focus()});
  s2.addEventListener('focus',()=>{const f=tabbables();(f[0]||document.getElementById('st-title')).focus()});
  document.body.appendChild(stage);
  $('#st-x').addEventListener('click',close);
  $('#st-ins').addEventListener('click',()=>instr(true));
  $('#st-igo').addEventListener('click',()=>instr(false));
  stage.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();if($('#st-instr').classList.contains('on'))instr(false);else close();return}
  });
}
let insHTML='';
function instr(on){const o=$('#st-instr');o.classList.toggle('on',on);if(on){$('#st-itext').innerHTML=insHTML;$('#st-igo').focus()}else{($('#st-body').querySelector('[data-first]')||$('#st-title')).focus()}}
function open(id,set,btn){
  const def=W.reg[id];if(!def)return;if(!stage)build();
  opener=btn||document.activeElement;
  const d=data(set)||{};
  const body=$('#st-body'),foot=$('#st-foot');body.innerHTML='';foot.innerHTML='';body.className='st-body';
  $('#st-title').textContent=d.title||def.title;$('#st-wid').textContent=(d.wid||id.toUpperCase());$('#st-prog').textContent='';
  insHTML=d.instructions||def.instructions||'';$('#st-ins').hidden=!insHTML;
  const ctx={body,foot,data:d,set,query:new URLSearchParams(location.search),
    setProgress(text,frac){$('#st-prog').textContent=text||'';const b=foot.querySelector('.bar>i');if(b&&frac!=null)b.style.width=Math.round(frac*100)+'%'},
    announce(m){const l=$('#st-live');l.textContent='';setTimeout(()=>l.textContent=m,30)},
    showInstructions(){instr(true)},close};
  stage.classList.add('on');document.documentElement.classList.add('staged');setInert(true);
  cur={id,inst:def.mount(ctx)||{}};
  if(insHTML&&!ctx.query.get('state'))instr(true);else $('#st-title').focus();
}
function setInert(on){[...document.body.children].forEach(el=>{if(el!==stage&&el.tagName!=='SCRIPT'){if(on)el.setAttribute('inert','');else el.removeAttribute('inert')}})}
document.addEventListener('focusin',e=>{if(cur&&stage&&!stage.contains(e.target)){const f=stage.querySelector('[data-first]')||document.getElementById('st-title');f&&f.focus()}});
function close(){if(!cur)return;try{cur.inst.destroy&&cur.inst.destroy()}catch(e){}cur=null;setInert(false);stage.classList.remove('on');document.documentElement.classList.remove('staged');instr(false);if(opener&&opener.focus)opener.focus()}
W.open=open;W.close=close;

/* ---------- fillable workbook ---------- */
function workbook(){
  const root=$('[data-wb]');if(!root)return;
  const P='aif:'+root.dataset.wb+':',S='aif:shared:';
  let store=null;try{localStorage.setItem('aif:t','1');localStorage.removeItem('aif:t');store=localStorage}catch(e){}
  if(!store){const n=$('#px-save');if(n){n.textContent='This browser is not saving your answers. Print, save as PDF, or copy them before you close this page.';n.classList.add('warn')}}
  const get=k=>{try{return store?store.getItem(k):null}catch(e){return null}};
  const put=(k,v)=>{try{if(!store)return;if(v)store.setItem(k,v);else store.removeItem(k)}catch(e){}};
  const fields=$$('input.fld,textarea.fld,select.fld');
  const groups=$$('fieldset.fld-radios');
  const keyOf=f=>f.dataset.shared?S+f.dataset.shared:P+f.id;
  const pv=f=>{let s=f.nextElementSibling;if(!s||!s.classList.contains('pv')){s=document.createElement('span');s.className='pv'+(f.tagName==='INPUT'&&f.closest('p,li')?' inl':'');s.setAttribute('aria-hidden','true');f.after(s)}
    s.textContent=f.tagName==='SELECT'?(f.value?f.options[f.selectedIndex].text:''):f.value};
  const grow=f=>{if(f.tagName==='TEXTAREA'){f.style.height='auto';f.style.height=(f.scrollHeight+2)+'px'}};
  fields.forEach(f=>{const v=get(keyOf(f));if(v!=null)f.value=v;pv(f)});
  groups.forEach(g=>{const v=get(P+g.id);if(v!=null)$$('input',g).forEach(r=>r.checked=r.value===v)});
  requestAnimationFrame(()=>fields.forEach(grow));
  const countable=[...fields.filter(f=>!f.dataset.shared),...groups];
  const filled=x=>x.tagName==='FIELDSET'?!!x.querySelector('input:checked'):!!x.value.trim();
  function progress(){
    const n=countable.filter(filled).length,t=countable.length;
    const p=$('#px-count');if(p)p.innerHTML=`<strong>${n} of ${t}</strong> answers filled in`;
    $$('.px-steps a').forEach(a=>{const sec=document.getElementById(a.hash.slice(1));if(!sec)return;
      const mine=countable.filter(x=>sec.contains(x));a.classList.toggle('done',mine.length>0&&mine.every(filled))});
  }
  root.addEventListener('input',e=>{const f=e.target;
    if(f.matches('input[type=radio]')){const g=f.closest('fieldset');put(P+g.id,f.value);progress();return}
    if(!f.classList.contains('fld'))return;
    put(keyOf(f),f.value);pv(f);grow(f);
    if(f.dataset.shared)fields.forEach(o=>{if(o!==f&&o.dataset.shared===f.dataset.shared){o.value=f.value;pv(o)}});
    progress();
  });
  $$('select.fld').forEach(s=>s.addEventListener('change',()=>{put(keyOf(s),s.value);pv(s);progress()}));
  $$('fieldset.fld-radios input').forEach(r=>r.addEventListener('change',()=>{put(P+r.closest('fieldset').id,r.value);progress()}));
  window.addEventListener('resize',()=>fields.forEach(grow));
  progress();

  const status=m=>{const s=$('#px-status');if(s){s.textContent='';setTimeout(()=>s.textContent=m,30)}};
  function printHead(){
    const v=k=>(get(S+k)||($(`.who [data-shared="${k}"]`)||{}).value||'').trim();
    $$('.print-head .who-line').forEach(el=>el.innerHTML=`Name: <b>${esc(v('name'))}</b> Section: <b>${esc(v('section'))}</b> Date: <b>${esc(v('date'))}</b>`);
    fields.forEach(pv);
  }
  function doPrint(target){
    printHead();
    document.body.classList.toggle('print-one',!!target);
    $$('.sheet').forEach(s=>s.classList.toggle('print-target',s===target));
    const t=$('.print-head .h');if(t)t.textContent=target?target.dataset.title:document.body.dataset.title;
    window.print();
  }
  window.addEventListener('beforeprint',printHead);
  window.addEventListener('afterprint',()=>{document.body.classList.remove('print-one');$$('.sheet').forEach(s=>s.classList.remove('print-target'))});
  $$('[data-act=print]').forEach(b=>b.addEventListener('click',()=>doPrint(null)));
  $$('[data-act=print-one]').forEach(b=>b.addEventListener('click',()=>doPrint(b.closest('.sheet'))));
  $$('[data-act=copy]').forEach(b=>b.addEventListener('click',()=>{
    const v=k=>(get(S+k)||'').trim();
    const out=[document.body.dataset.title,`Name: ${v('name')}`,`Section: ${v('section')}`,`Date: ${v('date')}`,''];
    $$('.sheet').forEach(sec=>{
      const items=[];
      $$('input.fld,textarea.fld,select.fld,fieldset.fld-radios',sec).forEach(f=>{
        if(f.dataset.shared)return;
        let val;if(f.tagName==='FIELDSET'){const c=f.querySelector('input:checked');val=c?c.value:'';}
        else val=f.tagName==='SELECT'?(f.value?f.options[f.selectedIndex].text:''):f.value.trim();
        const lab=f.tagName==='FIELDSET'?(f.querySelector('legend')||{}).textContent:f.getAttribute('aria-label');
        items.push(`${lab}: ${val||'(blank)'}`);
      });
      if(items.length){out.push('== '+sec.dataset.title+' ==');out.push(...items);out.push('')}
    });
    W.copy(out.join('\n')).then(ok=>status(ok?'Copied. Paste your answers where your instructor asks.':'Copy did not work in this browser. Use Print or Save as PDF.'));
  }));
  $$('[data-act=clear]').forEach(b=>b.addEventListener('click',()=>{
    if(!confirm('Clear every answer on this page? Your name and section stay. This cannot be undone.'))return;
    fields.forEach(f=>{if(f.dataset.shared)return;put(keyOf(f),'');f.value='';pv(f);grow(f)});
    groups.forEach(g=>{put(P+g.id,'');$$('input',g).forEach(r=>r.checked=false)});
    progress();status('Answers cleared.');
  }));
}

/* ---------- boot ---------- */
function boot(){
  fillText();workbook();
  const q=new URLSearchParams(location.search);const o=q.get('open');
  if(o){const c=$(`.wcard[data-set="${o}"]`)||$(`.wcard[data-w="${o}"]`);if(c)open(c.dataset.w,c.dataset.set,c.querySelector('.go'))}
  if(q.get('check')){setTimeout(()=>{const b=$('#st-body');const r=b&&stage&&stage.classList.contains('on')?{sh:b.scrollHeight,ch:b.clientHeight,sw:b.scrollWidth,cw:b.clientWidth}:{none:1};r.docsw=document.documentElement.scrollWidth;r.vw=innerWidth;
    const over=[];if(b)$$('*',b).forEach(el=>{const rr=el.getBoundingClientRect(),bb=b.getBoundingClientRect();if(rr.width&&(rr.bottom>bb.bottom+1||rr.right>bb.right+1))over.push((el.className&&el.className.baseVal===undefined?el.className:el.tagName)+'@'+Math.round(rr.bottom)+'/'+Math.round(rr.right))});
    r.over=over.slice(0,12);document.body.setAttribute('data-check',JSON.stringify(r))},+q.get('check')>1?+q.get('check'):900)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
