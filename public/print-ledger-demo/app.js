/* global Ledger */
(() => {
'use strict';
const $ = selector=>document.querySelector(selector);
const { states, day, period, cycle, cents, amount, total, eligible, bill, quote, seed }=Ledger;
const key='portfolio.print-ledger.sample.v1';
const main=$('#main'), modal=$('dialog');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>n.toLocaleString('en-US');
const money=n=>'NT$ '+(n/100).toLocaleString('en-US',{maximumFractionDigits:2});
const paths={
 plus:'M12 4v16M4 12h16', close:'M6 6l12 12M6 18L18 6',next:'M9 5l7 7-7 7',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',
 file:'M6 3h8l5 5v13H5V3zM14 3v6h5M9 13h6m-6 4h5',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 6v6l4 2',
 press:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
 paid:'M21 12a9 9 0 1 1-9-9c2 0 3 .3 4 1M8 11l4 4L22 5',
 receipt:'M5 21V3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2zM9 10h6m-6 4h4',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',
 arrow:'M4 12h16m-7-7 7 7-7 7', sort:'M4 6h14M4 12h9M4 18h5M19 11v10m-3-3 3 3 3-3'
};
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const artwork=[
  '<rect width="44" height="56" fill="#244f42"/><circle cx="30" cy="18" r="8" fill="#f3d68b"/><path fill="#9cba91" d="M0 41 16 18l16 32 12-24v30H0"/><path d="M0 46 18 31l26 19v6H0" fill="#102f27"/><text x="4" y="11" font-size="8" fill="white">森 間</text>',
  '<rect width="44" height="56" fill="#ff7648"/><circle cx="22" cy="29" r="15" fill="#fff0c4"/><path d="M11 26h18v4q-9 17-18 0zM28 27q13-2 1 7" fill="#76371e" stroke="#76371e"/><text x="5" y="11" font-size="7" fill="#452616">COFFEE</text>',
  '<rect width="44" height="56" fill="#294ab8"/><circle cx="16" cy="17" r="12" fill="#f8e9b3"/><path d="M0 54Q4 21 44 19v37H0" fill="#9addde"/><path d="M7 56Q17 35 44 32v24" fill="#134eae"/><text x="4" y="49" font-size="8" fill="white">ISLAND</text>',
  '<rect width="44" height="56" fill="#f3c7da"/><path d="M7 0h14v56H7z" fill="#d83d3f"/><ellipse cx="26" cy="28" rx="14" ry="21" fill="#5c2f7f"/><circle cx="17" cy="28" r="11" fill="#ff9050"/><text x="24" y="10" font-size="6" fill="white">ART</text>',
  '<rect width="44" height="56" fill="#c7df80"/><path d="M0 38 22 5l22 33M0 54 22 21l22 33" fill="#287363"/><circle cx="35" cy="10" r="6" fill="#f9f4d6"/><path d="M8 51h28" stroke="white"/>',
  '<rect width="44" height="56" fill="#ffda74"/><circle cx="22" cy="33" r="16" fill="#f46125"/><path d="M22 19Q6 20 5 7q16-1 17 12M22 19Q22 4 36 6q-1 13-14 13" fill="#046338"/>'
];
const cover=i=>`<svg class="cover" viewBox="0 0 44 56" aria-hidden="true">${artwork[i%6]}</svg>`;
const badge=s=>`<span class="badge s${s}">${states[s]}</span>`;
const client=id=>db.clients.find(c=>c.id===id);
const job=id=>db.jobs.find(j=>j.id===id);
const ref=j=>'WO-'+j.id;
const button=(action,text,cls='',id='')=>`<button type="button" class="${cls}" data-do="${action}" data-id="${id}">${text}</button>`;
const opt=(v,t,cur)=>`<option value="${esc(v)}"${v===cur?' selected':''}>${esc(t)}</option>`;
const clients=cur=>db.clients.map(c=>opt(c.id,c.name,cur)).join('');
const empty=t=>`<div class="empty">${t}</div>`;
const heading=(title,sub,actions='')=>`<div class="heading"><div><h1>${title}</h1><p>${sub}</p></div>${actions}</div>`;
let db, view='jobs', filter=-1, query='', order='new', scope='all', account, month, picked, timer;
function transient(){
  $('#privacy').textContent='此瀏覽器無法儲存，重整即還原。請勿輸入真實資料。';
}
try { db=JSON.parse(localStorage.getItem(key)); } catch {transient();}
if (!db?.jobs?.length || !db.clients?.length || !db.rules?.length || !db.bills) db=seed();
function save(){
  try {localStorage.setItem(key,JSON.stringify(db));} catch {transient();}
}
function notify(text){
  clearTimeout(timer);
  $('#toast').textContent=text;
  timer=setTimeout(()=>{$('#toast').textContent='';},3200);
}
function updated(message){
  save(); modal.close(); render(); notify(message);
}
function resetFilters(){filter=-1; query='';scope='all';order='new';}
function setAccount(j){
  account=j?.client??db.clients[0].id;
  month=cycle(j?.date??day(),client(account).closing);
  picked=new Set(j?[j.id]:[]);
}
function go(target,j){
  view=target;
  if(view==='bills') setAccount(j??db.jobs.find(x=>x.status===2));
  modal.close();render();window.scrollTo(0,0);
}
function render(){
  document.querySelectorAll('nav button').forEach(el=>el.setAttribute('aria-current',el.dataset.view===view?'page':'false'));
  if(view==='jobs') workbench();
  if(view==='clients') clientList();
  if(view==='bills') statement();
  if(view==='prices') prices();
}
function workbench(){
  const waiting=db.jobs.filter(j=>j.status===2);
  main.innerHTML=heading('工單工作台',`待請款共 <b>${waiting.length}</b> 筆，合計 <b>${money(total(waiting))}</b>`,
      button('new',icon('plus')+'新增工單','primary'))+
    `<section class="stats" aria-label="依狀態篩選工單">${['全部工單',...states].map((s,i)=>{
      const count=i?db.jobs.filter(j=>j.status===i-1).length:db.jobs.length;
      return `<button class="s${i-1}" data-do="filter" data-id="${i-1}" aria-pressed="${filter===i-1}">
        <span>${icon(['layers','clock','press','receipt','paid'][i])}${s}</span>
        <strong>${count}</strong><small>筆</small>
        <progress max="${db.jobs.length}" value="${count}"></progress></button>`;
    }).join('')}</section>
    <div class="tools">
      <label class="search">${icon('search')}<input type="search" id="search" aria-label="搜尋工單" value="${esc(query)}" placeholder="搜尋工單編號、品名或客戶"></label>
      <select id="scope" aria-label="依客戶篩選">${opt('all','所有客戶',scope)}${clients(scope)}</select>
      <label class="sort">${icon('sort')}<select id="sort" aria-label="排序">${opt('new','最新優先',order)}${opt('old','最早優先',order)}${opt('value','金額由高到低',order)}</select></label>
    </div><section id="rows" aria-label="工單列表"></section>`;
  rows();
}
function rows(){
  const result=db.jobs.filter(j=>(filter===-1||filter===j.status)&&(scope==='all'||scope===j.client)
    &&(ref(j)+j.name+client(j.client).name).toLowerCase().includes(query.trim().toLowerCase()));
  result.sort((a,b)=>order==='value'?amount(b)-amount(a):(order==='new'?1:-1)*(b.date.localeCompare(a.date)||b.id-a.id));
  $('#rows').innerHTML=`<div class="grid labels"><span>印件名稱 / 工單編號</span><span>客戶</span><span>開單日期</span><span>數量</span><span>金額 (NT$)</span><span>工單狀態</span></div>`+
    (result.map(j=>`<button class="grid item" data-do="details" data-id="${j.id}">
      <span class="product">${cover(j.art)}<span><strong>${esc(j.name)}</strong><small>${ref(j)}</small></span></span>
      <span class="customer">${esc(client(j.client).name)}</span>
      <time>${j.date.replaceAll('-','/')}</time><span class="qty">${num(j.qty)}</span>
      <b class="price">${money(amount(j)).slice(4)}</b>${badge(j.status)}${icon('next')}</button>`).join('')
      ||empty('找不到符合條件的工單。'+button('clear','清除篩選','link')))+
    `<div class="count">共 ${result.length} 筆工單</div>`;
}
function popup(title,body,action='',submit='確認'){
  modal.innerHTML=`<form id="form" autocomplete="off">
    <div class="modalHead"><h2 id="dialogTitle">${title}</h2>${button('close',icon('close')+'<span class="sr">關閉</span>','x')}</div>
    ${body}<p role="alert" id="error"></p>
    ${action?`<div class="actions">${button('close','取消','secondary')}<button type="submit" class="primary">${submit}</button></div>`:''}</form>`;
  if (!modal.open) modal.showModal();
  $('#form').onsubmit=e=>{
    e.preventDefault();
    if(!action) return;
    try {action(Object.fromEntries(new FormData(e.currentTarget)));}
    catch(err){$('#error').textContent=err.message;}
  };
}
const field=(label,name,value,type='text',attrs='')=>`<label>${label}<input name="${name}" type="${type}" required value="${esc(value)}" ${attrs}></label>`;
const feeNames=['紙費','版費','印工'];
const feeAttrs='min="0" max="999999" step="0.01" inputmode="decimal"';
function orderForm(j){
  const isNew=!j;
  const draft=j??{client:db.clients[0].id,date:day(),name:'',paper:'雪銅紙 150g',size:'A4',qty:500,fees:[300,100,400]};
  popup(isNew?'新增工單':'編輯 '+ref(j),
    `<p class="hint">展示專用，請使用虛構的品名與規格。</p>
    <div class="fields">
      <label>客戶<select name="client">${clients(draft.client)}</select></label>
      ${field('開單日期','date',draft.date,'date','min="2000-01-01" max="2099-12-31"')}
      <div class="wide">${field('印件名稱','name',draft.name,'text','placeholder="例如，春季展覽海報" maxlength="32"')}</div>
      ${field('紙張','paper',draft.paper,'text','maxlength="24"')}
      ${field('尺寸','size',draft.size,'text','maxlength="24"')}
    </div><div class="fields fees">${feeNames.map((name,i)=>field(name+' / 件','fee'+i,draft.fees[i]/100,'number',feeAttrs)).join('')}
      ${field('數量','qty',draft.qty,'number','min="1" max="100000" step="1"')}</div>
    <div class="sum"><small>（紙費＋版費＋印工）× 數量</small><b id="estimate"></b></div>`,
    data=>{
      const values=read(data);
      if(!values.name||!values.paper||!values.size) throw Error('請填寫品名、紙張與尺寸。');
      if(isNew) db.jobs.unshift({...values,id:db.jobs[0].id+1,art:values.client%6,status:0});
      else Object.assign(j,values);
      resetFilters();updated(isNew?'已建立工單，等待排印。':'工單已更新。');
    },isNew?'建立工單':'儲存變更');
  function read(d){
    return {client:+d.client,name:d.name.trim(),paper:d.paper.trim(),size:d.size.trim(),qty:+d.qty,date:d.date,fees:feeNames.map((_,i)=>cents(d['fee'+i]))};
  }
  const calc=()=>{
    try {$('#estimate').textContent=money(amount(read(Object.fromEntries(new FormData($('#form'))))));}
    catch {$('#estimate').textContent='—';}
  };
  $('#form').oninput=calc;calc();
}
function details(j){
  const edit=j.status<2?button('edit','編輯工單','secondary',j.id):'';
  const advance=j.status<3?button('advance',['開始印製','標記完工','前往對帳'][j.status]+icon('arrow'),'primary',j.id):'';
  popup(ref(j),`<div class="hero">${cover(j.art)}<div><h3>${esc(j.name)}</h3>${esc(client(j.client).name)}</div>${badge(j.status)}</div>
    <ol class="steps">${states.map((s,i)=>`<li class="${i<=j.status?'done':''}">${s}</li>`).join('')}</ol>
    <dl>${[['開單日期',j.date],['紙張及尺寸',j.paper+' · '+j.size],['數量',num(j.qty)],...feeNames.map((n,i)=>[n+' / 件',money(j.fees[i])])].map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    <div class="sum">工單金額<b>${money(amount(j))}</b></div><div class="actions">${edit}${advance||button('close','完成','secondary')}</div>`);
}

function statement(){
  const rows=eligible(db,account,month);
  const [start,end]=period(month,client(account).closing);
  const history=db.bills.filter(b=>b.client===account&&b.month===month);
  const choices=[...new Set(db.jobs.filter(j=>j.status===2).map(j=>j.client+'|'+cycle(j.date,client(j.client).closing)))];
  main.innerHTML=heading('月底對帳','按客戶結帳日分期，勾選已完工的印件進行請款。')+
    `<section class="box"><div class="fields">
    <label>對帳客戶<select id="account">${clients(account)}</select></label>
    <label>結帳月份<input type="month" min="2000-01" max="2100-01" id="month" value="${month}"></label></div>
    <p class="hint">每月 ${client(account).closing} 日結帳 · 本期 ${start} 至 ${end}</p>
    <div class="groupTitle"><h2>待請款 · ${rows.length} 筆</h2>${rows.length?button('all',picked.size===rows.length?'取消全選':'全選','link'):''}</div>
    ${rows.map(j=>`<label class="line"><input type="checkbox" name="pick" value="${j.id}" ${picked.has(j.id)?'checked':''}>
    <span>${esc(j.name)}<small>${ref(j)}　${j.date}</small></span><b>${money(amount(j))}</b></label>`).join('')||empty('本期沒有待請款的工單。')}
    <div class="payment"><div>已選 ${picked.size} 筆<b>${money(total(rows.filter(j=>picked.has(j.id))))}</b></div>
    <button class="primary" data-do="bill" ${picked.size?'':'disabled'}>確認請款</button></div>
    <h2>本期請款紀錄</h2>
    ${history.map(b=>`<div class="line"><span>${b.date}<small>${b.ids.map(id=>'WO-'+id).join('、')}</small></span><b>${money(b.amount)}</b></div>`).join('')||'<p class="hint">本期尚無請款紀錄。</p>'}</section>
    ${choices.length?`<section class="box"><h2>待對帳期別</h2><div class="choices">${choices.map(pair=>{
      const [id,m]=pair.split('|');return button('pair',esc(client(+id).name)+' · '+m,'secondary',pair);
    }).join('')}</div></section>`:''}`;
}
function clientList(){
  main.innerHTML=heading('客戶管理','每個客戶可以設定不同的結帳日。',button('client',icon('plus')+'新增客戶','primary'))+
   `<div class="cards">${db.clients.map(c=>{
     const jobs=db.jobs.filter(j=>j.client===c.id);
     return `<section class="box"><div class="groupTitle"><h2>${esc(c.name)}</h2>${button('client','編輯','link',c.id)}</div>
     <p class="hint">每月 ${c.closing} 日結帳　/　${jobs.length} 張工單</p>
     <div class="line"><span>待請款</span><b>${money(total(jobs.filter(j=>j.status===2)))}</b></div>
     ${jobs.length?button('byClient','查看工單 '+icon('arrow'),'link',c.id):button('remove','刪除客戶','link',c.id)}</section>`;
   }).join('')}</div>`;
}
function clientForm(c){
  popup(c?'編輯客戶':'新增客戶',`<p class="hint">請使用虛構名稱。結帳日超過當月天數時，將以月底為準。</p>
    <div class="fields">${field('客戶名稱','name',c?.name??'','text','maxlength="24"') }
    ${field('每月結帳日','closing',c?.closing??31,'number','min="1" max="31" step="1"')}</div>`,
    d=>{
      const name=d.name.trim();
      if(!name||db.clients.some(x=>x!==c&&x.name===name)) throw Error('請填寫不重複的客戶名稱。');
      const record={name,closing:+d.closing};
      if(c) Object.assign(c,record);
      else db.clients.push({...record,id:Math.max(...db.clients.map(x=>x.id))+1});
      updated('已儲存客戶資料。');
    },'儲存客戶');
}
let ruleIndex=0;
function prices(){
  const r=db.rules[ruleIndex];
  main.innerHTML=heading('計價試算','單項費用試算，修改範例價格不會影響工單或請款金額。')+
   `<div class="pricing"><section class="box rules"><h2>範例規則</h2>${db.rules.map((x,i)=>
    `<button class="line" data-do="rule" data-id="${i}" aria-pressed="${i===ruleIndex}"><span>${x.name}<small>${x.type} · 每${x.unit} ${money(x.price)}</small></span>${icon('next')}</button>`).join('')}</section>
    <form class="box" id="quote"><h2>${r.name}</h2>
    <div class="fields">${field('每'+r.unit+'單價 (NT$)','price',r.price/100,'number',feeAttrs)}
    ${field('最低收費 (NT$)','min',r.min/100,'number',feeAttrs)}
    ${field('數量（'+(r.unit==='千張'?'張':r.unit)+'）','quantity',[2.5,1500,4,360][ruleIndex],'number','min="0.01" max="1000000" step="0.01"')}
    <label>進位方式<select name="ceil">${opt('no','保留小數',r.ceil?'yes':'no')}${opt('yes','整單位無條件進位',r.ceil?'yes':'no')}</select></label></div>
    <p class="hint">${r.unit==='千張'?'每 1,000 張為一個計價單位。':''}數量換算後乘上單價，未達最低收費時按最低收費計算。</p>
    <div class="sum">試算金額<b id="result"></b></div>
    <div class="actions"><button class="primary">儲存範例規則</button></div></form></div>`;
  const form=$('#quote');
  function read(){
    const data=Object.fromEntries(new FormData(form));
    return {...r,price:cents(data.price),min:cents(data.min),ceil:data.ceil==='yes'};
  }
  const calc=()=>{
    try {$('#result').textContent=form.matches(':valid')?money(quote(read(),+form.elements.quantity.value)):'—';}
    catch {$('#result').textContent='—';}
  };
  form.oninput=calc;calc();
  form.onsubmit=e=>{
    e.preventDefault();
    const qty=form.elements.quantity.value;
    db.rules[ruleIndex]=read();updated('範例規則已儲存，原工單金額維持不變。');
    $('#quote').elements.quantity.value=qty;$('#quote').oninput();
  };
}
document.addEventListener('click',e=>{
  const target=e.target.closest('button');
  if(!target)return;
  const {view:tab,do:action,id}=target.dataset;
  if(tab){go(tab);return;}
  const n=Number(id),j=job(n);
  switch(action){
    case 'filter': filter=n;workbench();break;
    case 'clear': resetFilters();workbench();break;
    case 'new': orderForm();break;
    case 'edit':orderForm(j);break;
    case 'details':details(j);break;
    case 'advance':
      if(j.status===2){go('bills',j);break;}
      if(j.status>1)break;
      j.status++;save();
      if(filter!==-1)filter=j.status;
      workbench();details(j);
      $('#form [data-do="advance"]').focus();
      break;
    case 'all':{
      const list=eligible(db,account,month);
      picked=new Set(picked.size===list.length?[]:list.map(x=>x.id));statement();break;
    }
    case 'bill':{
      const selected=eligible(db,account,month).filter(x=>picked.has(x.id));
      popup('確認本期請款',`<p class="hint">${esc(client(account).name)} · ${month}</p>
      <div class="sum">${selected.length} 筆工單<b>${money(total(selected))}</b></div>
      <p>確認後將標為已請款。此為模擬操作，不會寄送帳單。</p>`,
      ()=>{bill(db,account,month,[...picked]);picked.clear();updated('請款完成，已加入本期紀錄。');},'標記為已請款');
      break;
    }
    case 'pair':account=Number(id.split('|')[0]);month=id.split('|')[1];picked.clear();statement();window.scrollTo(0,0);break;
    case 'client': clientForm(id===''?null:client(n));break;
    case 'byClient':resetFilters();scope=n;go('jobs');break;
    case 'remove':
      if(!db.jobs.some(x=>x.client===n))popup('刪除客戶',`<p>要移除「${esc(client(n).name)}」嗎？</p>`,()=>{
        db.clients=db.clients.filter(c=>c.id!==n);resetFilters();updated('客戶已移除。');
      },'刪除');break;
    case 'rule':ruleIndex=n;prices();break;
    case 'reset':popup('還原示範資料','<p>這會清除此瀏覽器內的展示版變更，還原 6 家虛構客戶、16 筆工單與 4 條計價規則。</p>',()=>{
      db=seed();ruleIndex=0;resetFilters();view='jobs';updated('已還原展示版。');window.scrollTo(0,0);
    },'確認重設');break;
    case 'close':modal.close();break;
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='search'){query=e.target.value;rows();}
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='scope'){scope=el.value==='all'?'all':+el.value;rows();}
  if(el.id==='sort'){order=el.value;rows();}
  if(el.id==='account'){account=+el.value;picked.clear();statement();}
  if(el.id==='month'){
    if(/^\d{4}-(0[1-9]|1[012])$/.test(el.value)&&el.validity.valid){month=el.value;picked.clear();statement();}
    else el.value=month;
  }
  if(el.name==='pick'){
    if(el.checked)picked.add(+el.value);else picked.delete(+el.value);
    statement();document.querySelector(`input[name="pick"][value="${el.value}"]`).focus({preventScroll:true});
  }
});
save();render();
})();
