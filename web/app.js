import {create} from './scene.js';
const $=(q,r=document)=>r.querySelector(q),KEY='taskboard.v1';
const TYPES={dpr:'Update DPR',cash:'Petty cash request',move:'Material transportation request',other:'Other task'};
const SHORT={dpr:'DPR',cash:'Petty cash',move:'Transport',other:'Task'};
const PROJECTS=window.MY_PROJECTS||[];
const guess=s=>/\bdpr\b|report|dashboard|sheet/i.test(s)?'dpr':/cash|payment|invoice|bill/i.test(s)?'cash':/transport|material|vehicle|deliver|truck/i.test(s)?'move':'other';
const STAGES=['Preparing','Submitted','Under review','Correction needed','Finance','Vehicle being arranged'];
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const pad=n=>String(n).padStart(2,'0'),iso=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const dt=s=>new Date(s+'T12:00'),nice=s=>dt(s).toLocaleDateString('en-GB',{day:'numeric',month:'short',...(s.slice(0,4)!==iso().slice(0,4)&&{year:'numeric'})});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const valid=s=>s&&Array.isArray(s.tasks)&&Array.isArray(s.routines);
let S,icons={},scene=null,view='board',sel=iso(),month=iso().slice(0,7),today=iso(),pip=null,undo=null,saveOK=true,show='all',openId=null;
function newTask(o){return{id:uid(),title:'',type:'other',givenBy:'',project:'',note:'',date:iso(),due:'',status:'todo',stage:'',person:'',reason:'',log:[],started:'',sent:'',done:'',routine:'',...o}}
const fix=s=>{s.notes=Array.isArray(s.notes)?s.notes:[];return s};
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(valid(s))return fix(s)}catch{}
  const r={id:uid(),type:'dpr',title:TYPES.dpr,project:'',days:[0,1,2,3,4,5,6],last:''};
  return{tasks:['cash','move'].map(t=>newTask({type:t,title:TYPES[t]})),routines:[r],notes:[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));saveOK=true}catch{saveOK=false;toast('Your board is not being saved. Use “Back up” in History to keep a copy.')}}
function routines(){const t=iso(),d=new Date().getDay();let c=false;for(const r of S.routines)if(r.last<t&&r.days.includes(d)){r.last=t;c=true;S.tasks.unshift(newTask({type:r.type,title:r.title,project:r.project,givenBy:r.givenBy||'',routine:r.id}))}if(c)save()}
const img=t=>icons[t]?`<img src="${icons[t]}" alt="" draggable="false">`:`<span class="ph"></span>`;
const by=s=>S.tasks.filter(t=>t.status===s);
function ago(ts){const d=Math.round((dt(iso())-dt(iso(new Date(ts))))/864e5);return d<=0?'since today':d===1?'since yesterday':`for ${d} days`}
const dates=t=>`${nice(t.date)}${t.due?` <span class="${t.due<iso()&&t.status!=='done'?'late':''}">${t.due<iso()&&t.status!=='done'?'Late, was due':'Due'} ${nice(t.due)}</span>`:''}`;
const head=(t,x='')=>`<div class="top">${img(t.type)}<div><h3>${esc(t.title)}</h3><div class="meta">${dates(t)}${t.project?', '+esc(t.project):''}${t.givenBy?`<br>Given by ${esc(t.givenBy)}`:''}</div></div>${x}</div>`;
const edit=t=>`<button class="icon" data-a="edit" aria-label="Edit ${esc(t.title)}">Edit</button>`;
function trail(t){const l=t.log.filter(x=>x.stage||x.person);return l.length?`<ol class="trail">${l.slice(-5).map(x=>`<li title="${esc(new Date(x.t).toLocaleString('en-GB'))}"><b></b>${esc([x.stage,x.person].filter(Boolean).join(', '))}</li>`).join('')}</ol>`:''}
const since=t=>`Here ${ago(t.log.at(-1)?.t||t.started||Date.now())}`;
const wrap=(t,h)=>`<article class="card" draggable="true" data-id="${t.id}">${h}</article>`;
const cTodo=t=>wrap(t,`${head(t,`<div class="side" style="flex:none"><button class="btn sm blue" data-a="start">Start</button>${edit(t)}</div>`)}${t.note?`<div class="meta" style="margin-top:6px">${esc(t.note)}</div>`:''}`);
const line=t=>[t.stage,t.person&&`with ${t.person}`,t.reason].filter(Boolean).join(', ')||'Open it to write where it is pending';
const pick=(id,on)=>`role="button" tabindex="0" data-open="${id}" aria-expanded="${on}"`;
const cProg=t=>{const on=openId===t.id;return`<article class="card ${on?'on':''}" draggable="true" data-id="${t.id}"><div class="pick" ${pick(t.id,on)}>${head(t,on?edit(t):'<span class="kind">Task</span>')}${on?'':`<div class="sumline"><b></b>${esc(line(t))}</div>`}</div>${on?`<div class="slots">
<label class="s">Pending at<input data-f="stage" list="stages" maxlength="60" value="${esc(t.stage)}" placeholder="Which stage?"></label>
<label class="s">With whom<input data-f="person" list="people" maxlength="60" value="${esc(t.person)}" placeholder="Name of the person"></label>
<label class="s w">Why is it pending?<input data-f="reason" maxlength="200" value="${esc(t.reason)}" placeholder="Write the reason"></label></div>${t.note?`<div class="meta" style="margin-top:8px">${esc(t.note)}</div>`:''}<div class="tr">${trail(t)}</div>
<div class="row"><span class="meta si">${since(t)}</span><button class="btn sm" data-a="back">Back to to-do</button><button class="btn sm green" data-a="send">Send for approval</button></div>`:''}</article>`};
const nHead=(n,x,full)=>`<div class="top">${img('note')}<div><h3 class="${full?'full':'clip'}">${esc(n.text)}</h3><div class="meta">${nice(n.date)}, from ${esc(n.by)}${n.area?`, ${esc(n.area)}`:''}</div></div>${x}</div>`;
const cNote=n=>{const on=openId===n.id;return`<article class="card note ${on?'on':''}" data-note="${n.id}"><div class="pick" ${pick(n.id,on)}>${nHead(n,on?'<button class="icon" data-n="edit">Edit</button>':'<span class="kind">Note</span>',on)}</div>${on?`<div class="facts"><div><span>Instruction from</span>${esc(n.by)}</div><div><span>Project or domain</span>${esc(n.area||'Not written')}</div></div><div class="row"><span class="meta"></span><button class="btn sm green" data-n="done">Mark note done</button></div>`:''}</article>`};
const cFin=t=>t.status==='done'?wrap(t,`${head(t,edit(t))}<div class="row"><span class="stamp">Final approved</span><span class="meta">${nice(t.done)}</span></div>`):
wrap(t,`${head(t,edit(t))}<div class="row"><span class="wait">Approval pending</span><span class="meta">${t.person?`With ${esc(t.person)}, `:''}sent ${nice(t.sent||iso())}</span></div><div class="row"><button class="btn sm green" data-a="done">Mark final approved</button><button class="btn sm" data-a="return">Return</button></div>`);
const empty=s=>`<p class="empty">${s}</p>`;
function render(instant){
  const p=by('todo').sort((a,b)=>(a.due||a.date).localeCompare(b.due||b.date)),q=by('prog'),w=by('sent'),d=S.tasks.filter(t=>t.status==='done'&&t.done===iso());
  const open=p.length+q.length+w.length,all=open+d.length,h=new Date().getHours();
  $('#hi').textContent=(h<12?'Good morning':h<17?'Good afternoon':'Good evening')+', Bilal';
  $('#dateline').textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  $('#sum').textContent=!all?'No tasks yet. Add your first one.':!open?`All ${all} finished today. Well done!`:`${open} open, ${d.length} approved today`;
  $('#v').textContent=view==='board'?'History':'Back to board';
  $('main').hidden=view!=='board';$('#hist').hidden=view==='board';
  if(view==='board'){
    const put=(k,l,e)=>{const c=$('.'+k),b=$('.list',c),y=b.scrollTop;const n=$('.n',c);if(n)n.textContent=l.length;b.innerHTML=l.join('')||empty(e);b.scrollTop=y};
    put('todo',p.map(cTodo),'Nothing is waiting. Press Add a task to put one here.');
    const N=S.notes.filter(n=>!n.done).sort((a,b)=>b.date.localeCompare(a.date));if(show==='notes'&&openId&&!N.some(n=>n.id===openId))openId=null;
    $('#seg').innerHTML=[['all','All',q.length+N.length],['tasks','Tasks',q.length],['notes','Notes',N.length]].map(([k,l,c])=>`<button data-show="${k}" aria-pressed="${show===k}">${l} ${c}</button>`).join('');
    put('prog',[...(show==='notes'?[]:q.map(cProg)),...(show==='tasks'?[]:N.map(cNote))],show==='notes'?'No open notes. Press Add a note to write an instruction.':'Started tasks and your notes appear here. Click one to open it.');
    put('fin',[...w,...d].map(cFin),'Tasks waiting for final approval, and those approved today, appear here.');
  }else hist();
  const names=[...new Set(S.tasks.flatMap(t=>[t.person,...t.log.map(l=>l.person)]).filter(Boolean))],st=[...new Set([...STAGES,...S.tasks.flatMap(t=>t.log.map(l=>l.stage))].filter(Boolean))];
  for(const x of S.tasks)if(x.givenBy&&!names.includes(x.givenBy))names.push(x.givenBy);for(const x of S.notes)if(!names.includes(x.by))names.push(x.by);
  $('#areas').innerHTML=[...new Set([...PROJECTS,...S.tasks.map(t=>t.project),...S.notes.map(n=>n.area)].filter(Boolean))].map(n=>`<option value="${esc(n)}">`).join('');$('#people').innerHTML=names.map(n=>`<option value="${esc(n)}">`).join('');$('#stages').innerHTML=st.map(n=>`<option value="${esc(n)}">`).join('');
  scene?.update(all?(q.length*.5+w.length*.8+d.length)/all:0,[...p,...q,...w].map(t=>t.type),instant);
  mini(p,q,w)}
function hist(){
  const f=dt(month+'-01'),n=new Date(f.getFullYear(),f.getMonth()+1,0).getDate(),cnt={};S.tasks.forEach(t=>{if(t.done)cnt[t.done]=(cnt[t.done]||0)+1});const nc={};S.notes.forEach(n=>nc[n.date]=(nc[n.date]||0)+1);
  let c=DAYS.map(d=>`<span>${d}</span>`).join('')+'<span></span>'.repeat(f.getDay());
  for(let i=1;i<=n;i++){const k=`${month}-${pad(i)}`;c+=`<button class="day ${cnt[k]?'has':''} ${k===iso()?'tod':''} ${k===sel?'sel':''}" data-day="${k}" aria-label="${nice(k)}, ${cnt[k]||0} done, ${nc[k]||0} notes">${i}${cnt[k]?`<i>${cnt[k]} done</i>`:''}${nc[k]?`<i class="nt">${nc[k]} note${nc[k]>1?'s':''}</i>`:''}</button>`}
  $('#cal').innerHTML=`<div class="mh"><button class="btn sm" data-m="-1">Previous</button><h2>${f.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h2><button class="btn sm" data-m="1">Next</button></div><div class="cal">${c}</div>`;
  const l=S.tasks.filter(t=>t.done===sel);
  $('#dayl').innerHTML=`<h2>Done on ${nice(sel)}</h2>${l.map(t=>`<article class="card" data-id="${t.id}">${head(t,edit(t))}${trail(t)}<div class="row"><span class="stamp">Final approved</span><span class="meta">${t.started?`Started ${nice(iso(new Date(t.started)))}`:''}</span><button class="btn sm" data-a="reopen">Reopen</button></div></article>`).join('')||'<p>No task was approved on this date.</p>'}<h2 style="margin-top:20px">Notes from ${nice(sel)}</h2>${S.notes.filter(n=>n.date===sel).map(n=>`<article class="card note" data-note="${n.id}">${nHead(n,'<button class="icon" data-n="edit">Edit</button>',true)}<div class="row"><span class="meta">${n.done?`Done on ${nice(n.done)}`:'Still open'}</span>${n.done?'<button class="btn sm" data-n="reopen">Reopen</button>':'<button class="btn sm green" data-n="done">Mark note done</button>'}</div></article>`).join('')||'<p>No notes on this date.</p>'}`}
function mini(p,q,w){if(!pip)return;const m=(t,x,b)=>`<article class="card" data-id="${t.id}"><div class="top">${img(t.type)}<div><h3>${esc(t.title)}</h3><div class="meta">${x}</div></div>${b}</div></article>`;
  pip.document.body.innerHTML=(q.length?`<h2>In progress</h2>`+q.map(t=>m(t,esc([t.stage,t.person,t.reason].filter(Boolean).join(', ')||'No stage written yet'),'<button class="btn sm green" data-a="send">Send</button>')).join(''):'')+(w.length?`<h2>Approval pending</h2>`+w.map(t=>m(t,`Sent ${nice(t.sent||iso())}`,'<button class="btn sm green" data-a="done">Approved</button>')).join(''):'')+(S.notes.some(n=>!n.done)?`<h2>Notes</h2>`+S.notes.filter(n=>!n.done).map(n=>`<article class="card note" data-note="${n.id}">${nHead(n,'<button class="btn sm green" data-n="done">Done</button>',true)}</article>`).join(''):'')+(p.length?`<h2>To do</h2>`+p.map(t=>m(t,dates(t),'<button class="btn sm blue" data-a="start">Start</button>')).join(''):'')||empty('Everything is finished.')}
function toast(m,u){$('#toast span').textContent=m;undo=u||null;$('#toast button').hidden=!u;$('#toast').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>$('#toast').hidden=true,7000)}
function move(t,s,ask=true){if(t.status===s)return;const snap=JSON.stringify(S);
  t.status=s;if(s==='prog'){openId=t.id;if(show==='notes')show='all';t.started||=Date.now();if(!t.log.length){t.stage||='Preparing';note(t)}}
  if(s==='sent')t.sent=iso();t.done=s==='done'?iso():'';
  save();render();if(s==='done')scene?.party();
  toast({todo:'Moved to to-do',prog:'Moved to in progress',sent:'Sent for final approval',done:'Final approved'}[s],()=>{S=JSON.parse(snap);save();render()});
  if(s==='prog'&&ask&&view==='board'){const i=$(`[data-id="${t.id}"] [data-f=stage]`);i?.closest('.card').scrollIntoView({block:'nearest'});i?.focus();i?.select()}}
function note(t){const l=t.log.at(-1),e={t:Date.now(),stage:t.stage,person:t.person,reason:t.reason};if(l&&(e.t-l.t<12e4||(l.stage===e.stage&&l.person===e.person)))Object.assign(l,{...e,t:l.stage===e.stage&&l.person===e.person?l.t:e.t});else t.log.push(e)}
let cur=null,curN=null;
const syncSt=()=>{$('#pend').hidden=$('#f').st.value!=='prog'||$('#stw').hidden};
function form(t){cur=t;const f=$('#f');f.reset();const r=t&&S.routines.find(r=>r.id===t.routine);t||=newTask({});
  $('#dlg h2').textContent=cur?'Edit task':'Add a task';
  for(const k of['title','givenBy','project','note','date','due','done','stage','person','reason'])f[k].value=t[k]||'';$('#dn').hidden=t.status!=='done';f.done.required=t.status==='done';
  $('#stw').hidden=t.status==='sent'||t.status==='done';f.st.value=t.status==='prog'?'prog':'todo';syncSt();
  $('#days').innerHTML='<legend>Add it again automatically on</legend>'+DAYS.map((d,i)=>`<label><input type="checkbox" name="d" value="${i}" ${r?.days.includes(i)?'checked':''}>${d}</label>`).join('');
  $('#more').open=!!(t.due||r||t.note);$('#del').hidden=!cur;$('#ok').textContent=cur?'Save changes':'Add task';$('#dlg').showModal();f.title.focus()}
$('#f').addEventListener('change',e=>{if(e.target.name==='st')syncSt()});
$('#f').addEventListener('submit',e=>{e.preventDefault();const f=e.target,title=f.title.value.trim();if(!title){f.title.value='';f.reportValidity();return}
  const v=k=>f[k].value.trim(),o={title,type:guess(title),givenBy:v('givenBy'),project:v('project'),note:v('note'),date:f.date.value,due:f.due.value},days=[...f.querySelectorAll('[name=d]:checked')].map(x=>+x.value);
  const t=cur||newTask({});Object.assign(t,o);if(t.status==='done')t.done=f.done.value;
  if(!$('#stw').hidden){t.status=f.st.value;if(t.status==='prog'){t.started||=Date.now();const ch=['stage','person','reason'].some(k=>t[k]!==v(k));t.stage=v('stage');t.person=v('person');t.reason=v('reason');if(ch||!t.log.length)note(t);openId=t.id;if(show==='notes')show='all'}}
  let r=S.routines.find(r=>r.id===t.routine);if(days.length){if(!r){r={id:uid(),last:iso()};S.routines.push(r);t.routine=r.id}Object.assign(r,{type:t.type,title,project:t.project,givenBy:t.givenBy,days})}else if(r)S.routines=S.routines.filter(x=>x!==r);
  if(!cur)S.tasks.unshift(t);save();$('#dlg').close();render();toast(cur?'Changes saved':'Task added')});
const undoTo=snap=>()=>{S=JSON.parse(snap);save();render()};
$('#del').onclick=()=>{const snap=JSON.stringify(S),rep=S.routines.some(r=>r.id===cur.routine);S.tasks=S.tasks.filter(t=>t!==cur);save();$('#dlg').close();render();toast(rep?'Task deleted. It will still repeat on its days.':'Task deleted',undoTo(snap))};
function noteForm(n){curN=n;const f=$('#nf');f.reset();$('#nd h2').textContent=n?'Edit note':'Add a note';f.by.value=n?.by||'';f.text.value=n?.text||'';f.area.value=n?.area||'';f.date.value=n?.date||iso();
  $('#nmsg').textContent='';$('#nok').textContent=n?'Save changes':'Add note';$('#nmore').hidden=!!n;$('#ndel').hidden=!n;$('#nd').showModal();f.by.focus()}
$('#nf').addEventListener('submit',e=>{e.preventDefault();const f=e.target;for(const k of['by','text'])if(!f[k].value.trim()){f[k].value='';f.reportValidity();return}
  const n=curN||{id:uid(),done:''};Object.assign(n,{by:f.by.value.trim(),text:f.text.value.trim(),area:f.area.value.trim(),date:f.date.value});const more=e.submitter?.id==='nmore';
  if(!curN){S.notes.unshift(n);openId=more?openId:n.id;if(show==='tasks')show='all'}save();render();
  if(more){f.text.value='';$('#nmsg').textContent=`Added. ${S.notes.filter(x=>x.date===n.date).length} on ${nice(n.date)}.`;f.text.focus()}else{$('#nd').close();toast(curN?'Changes saved':'Note added')}});
$('#ndel').onclick=()=>{const snap=JSON.stringify(S);S.notes=S.notes.filter(n=>n!==curN);save();$('#nd').close();render();toast('Note deleted',undoTo(snap))};
$('#ncancel').onclick=()=>$('#nd').close();$('#addt').onclick=()=>form(null);$('#addn').onclick=()=>noteForm(null);
$('#cancel').onclick=()=>$('#dlg').close();
function openCard(o){const id=o.dataset.open;openId=openId===id?null:id;render();$(`[data-open="${id}"]`)?.focus({preventScroll:true});$(`[data-open="${id}"]`)?.closest('.card').scrollIntoView({block:'nearest'})}
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.open){e.preventDefault();openCard(e.target)}});
function click(e){const b=e.target.closest('button');if(!b){const o=e.target.closest('[data-open]');if(o)openCard(o);return}
  if(b.dataset.show){show=b.dataset.show;render();$(`[data-show=${show}]`).focus();return}
  if(b.dataset.n){const n=S.notes.find(n=>n.id===b.closest('[data-note]').dataset.note),a=b.dataset.n;if(!n)return;if(a==='edit')return noteForm(n);const snap=JSON.stringify(S);n.done=a==='done'?iso():'';save();render();toast(a==='done'?'Note marked done. It stays in History.':'Note reopened',undoTo(snap));return}
  if(b.dataset.day){sel=b.dataset.day;return render()}
  if(b.dataset.m){const d=dt(month+'-01');d.setMonth(d.getMonth()+ +b.dataset.m);month=iso(d).slice(0,7);return render()}
  const t=S.tasks.find(t=>t.id===b.closest('[data-id]')?.dataset.id),a=b.dataset.a;if(!t||!a)return;
  if(a==='edit')form(t);else move(t,{start:'prog',back:'todo',send:'sent',done:'done',return:'prog',reopen:'prog'}[a],e.view===window)}
document.addEventListener('click',click);
$('#v').onclick=()=>{view=view==='board'?'hist':'board';sel=iso();month=sel.slice(0,7);render()};
$('#toast button').onclick=()=>{$('#toast').hidden=true;undo?.()};
document.addEventListener('change',e=>{const k=e.target.dataset?.f;if(!k)return;const c=e.target.closest('.card'),t=S.tasks.find(t=>t.id===c.dataset.id);t[k]=e.target.value.trim();note(t);save();$('.tr',c).innerHTML=trail(t);$('.si',c).textContent=since(t)});
let drag=null;
document.addEventListener('dragstart',e=>{const c=e.target.closest?.('main .card');if(!c||e.target.matches?.('input'))return;drag=c.dataset.id;e.dataTransfer.setData('text/plain','');e.dataTransfer.effectAllowed='move';c.classList.add('drag')});
document.addEventListener('dragend',()=>{drag=null;document.querySelectorAll('.drag,.over').forEach(x=>x.classList.remove('drag','over'))});
document.querySelectorAll('.col').forEach(c=>{c.addEventListener('dragover',e=>{if(drag){e.preventDefault();c.classList.add('over')}});c.addEventListener('dragleave',e=>{if(!c.contains(e.relatedTarget))c.classList.remove('over')});
  c.addEventListener('drop',e=>{e.preventDefault();c.classList.remove('over');const t=S.tasks.find(t=>t.id===drag),s=c.dataset.s;if(t&&!(s==='sent'&&t.status==='done'))move(t,s)})});
// text fields inside a draggable card must stay selectable
document.addEventListener('pointerdown',e=>{const c=e.target.closest?.('main .card');if(c)c.draggable=!e.target.matches('input')});
function file(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
$('#bak').onclick=()=>file(`Task board backup ${iso()}.json`,JSON.stringify(S),'application/json');
$('#csv').onclick=()=>{const q=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return`"${v.replace(/"/g,'""')}"`},st={todo:'To do',prog:'In progress',sent:'Approval pending',done:'Final approved'};
  file(`Task history ${iso()}.csv`,'\ufeff'+[['Task','Type','Project or site','Status','Task date','Due date','Started','Sent for approval','Final approved','Stage','With whom','Why pending','Note','Given by'],...S.tasks.map(t=>[t.title,SHORT[t.type],t.project,st[t.status],t.date,t.due,t.started?iso(new Date(t.started)):'',t.sent,t.done,t.stage,t.person,t.reason,t.note,t.givenBy]),...S.notes.map(n=>[n.text,'Note',n.area,n.done?'Done':'Open',n.date,'','','',n.done,'','','','',n.by])].map(r=>r.map(q).join(',')).join('\r\n'),'text/csv')};
$('#res').onclick=()=>$('#resf').click();
$('#resf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const n=JSON.parse(await f.text());if(!valid(n))throw 0;fix(n);n.notes=n.notes.map(x=>({by:'',text:'',area:'',date:iso(),done:'',...x,id:String(x.id).replace(/\W/g,'')}));const snap=JSON.stringify(S);n.tasks=n.tasks.map(t=>({...newTask({}),...t,id:String(t.id).replace(/\W/g,''),type:TYPES[t.type]?t.type:'other',log:Array.isArray(t.log)?t.log:[]}));S=n;save();render();toast('Backup restored',()=>{S=JSON.parse(snap);save();render()})}catch{toast('That file is not a task board backup. Choose a file named “Task board backup”.')}};
const APP=window.taskBoardApp;$('#pin').hidden=!APP&&!('documentPictureInPicture'in window);if(APP)$('#where').textContent='Your board is saved only in this app on this laptop. Back it up now and then.';
$('#pin').onclick=async()=>{if(pip){pip.close();return}try{pip=APP?window.open('about:blank','mini'):await documentPictureInPicture.requestWindow({width:350,height:440});if(!pip)throw 0}catch{return toast('The mini window could not open.')}
  pip.document.head.append($('style').cloneNode(true));pip.document.title='My tasks';pip.document.body.className='mini';pip.document.addEventListener('click',click);pip.addEventListener('pagehide',()=>{pip=null;$('#pin').textContent='Mini window'});$('#pin').textContent='Close mini window';render()};
addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){S=load();render()}});
setInterval(()=>{if(iso()!==today&&!$('#dlg').open&&!$('#nd').open&&!document.activeElement?.dataset?.f){today=sel=iso();month=today.slice(0,7);routines();render()}},2e4);
// ---- reminders (Windows app only)
const lateN=()=>S.tasks.filter(t=>t.status!=='done'&&t.due&&t.due<iso()).length;
const where=t=>[t.stage,t.person&&`with ${t.person}`,t.reason].filter(Boolean).join(', ');
function counts(){return{q:by('prog'),w:by('sent'),p:by('todo'),n:S.notes.filter(n=>!n.done)}}
function remind(){const{q,w,p,n}=counts();if(!(q.length+w.length+p.length+n.length))return;
  const l=(k,a,f)=>a.length?`${k}: ${a.slice(0,2).map(f).join('; ')}${a.length>2?` and ${a.length-2} more`:''}`:'',late=lateN();
  APP.notify({title:`${late?`${late} late. `:''}${q.length} in progress, ${w.length} approval pending, ${p.length} to do`,
    body:[l('In progress',q,t=>t.title+(where(t)?` (${where(t)})`:'')),l('Approval pending',w,t=>t.title),l('To do',p,t=>t.title),n.length?`${n.length} open note${n.length>1?'s':''}`:''].filter(Boolean).slice(0,4).join('\n')});
  localStorage.setItem('tb.remind',Date.now())}
function morning(){const{q,w,p,n}=counts();localStorage.setItem('tb.morning',iso());const h=new Date().getHours();
  $('#mt').textContent=`${h<12?'Good morning':h<17?'Good afternoon':'Good evening'}, Bilal`;
  const sec=(c,k,a,f)=>a.length?`<section class="ms ${c}"><h3>${k} <span class="n">${a.length}</span></h3><ul>${a.slice(0,5).map(f).join('')}${a.length>5?`<li>and ${a.length-5} more</li>`:''}</ul></section>`:'';
  const li=x=>t=>`<li><b>${esc(t.title||t.text)}</b>${x(t)?`<span>${x(t)}</span>`:''}</li>`,due=t=>t.due?`${t.due<iso()?'Late, was due':'Due'} ${nice(t.due)}`:'';
  $('#mb').innerHTML=sec('prog','In progress',q,li(t=>esc(where(t))))+sec('fin','Approval pending',w,li(t=>`Sent ${nice(t.sent||iso())}`))+sec('todo','To do',p,li(due))+sec('notes','Notes',n,li(t=>`From ${esc(t.by)}`))||'<p>Nothing is open. Add a task when you are ready.</p>';
  if(!$('#dlg').open&&!$('#nd').open&&!$('#md').open)$('#md').showModal();remind()}
$('#mok').onclick=()=>$('#md').close();
const newDay=()=>localStorage.getItem('tb.morning')!==iso();
function wake(startup){routines();render();if(startup||newDay()){APP.show();morning()}}
if(APP){const set=c=>{$('#auto').checked=c.autostart;$('#every').value=String(c.every)};let cfg=APP.config;set(cfg);$('#remf').hidden=false;
  const push=()=>{cfg={autostart:$('#auto').checked,every:+$('#every').value};APP.save(cfg)};$('#auto').onchange=push;$('#every').onchange=push;$('#rtest').onclick=remind;
  APP.onWake(()=>wake(false));
  setInterval(()=>{const h=new Date().getHours();if(cfg.every&&h>=8&&h<20&&!newDay()&&Date.now()-(+localStorage.getItem('tb.remind')||0)>=cfg.every*36e5)remind()},3e4)}
S=load();routines();save();
try{scene=create($('#scene'));icons=scene.icons}catch(e){console.warn(e);$('#scene').hidden=true}
$('#addt').insertAdjacentHTML('afterbegin',img('other'));$('#addn').insertAdjacentHTML('afterbegin',img('note'));
render(true);
if(APP&&(APP.startup||newDay()))wake(APP.startup);
