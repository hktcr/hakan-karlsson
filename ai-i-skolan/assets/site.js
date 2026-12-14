'use strict';
const byId=id=>document.getElementById(id);
const search=byId('search'),topic=byId('topic'),role=byId('role'),results=byId('results'),count=byId('count');
const topicNames=Object.fromEntries([...topic.options].map(x=>[x.value,x.text]));
const normalize=x=>String(x??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
let kind='', entries=[];
function el(tag,txt,cls){const x=document.createElement(tag);if(txt)x.textContent=txt;if(cls)x.className=cls;return x;}
function clearFilters(){search.value=topic.value=role.value='';}
function record(e){
 const card=el('article',null,'record');card.id='post-'+e.id;
 const meta=el('div');meta.append(el('span',e.format,'type'),el('span',e.publication,'serial'));card.append(meta);
 const block=el('div');block.append(el('h3',e.title),el('p',e.credit,'credit'),el('small',e.descriptionAttribution),el('p',e.description));
 const tags=el('div',null,'tags');for(const t of e.topics){const b=el('button',topicNames[t]);b.type='button';b.addEventListener('click',()=>{clearFilters();topic.value=t;setKind('');byId('innehall').scrollIntoView();topic.focus({preventScroll:true});});tags.append(b);}block.append(tags);
 if(e.source){const a=el('a',e.sourceLabel+' ↗');a.href=e.source;a.rel='noopener noreferrer';block.append(a);}
 card.append(block);return card;
}
function render(){
 const tokens=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
 const current=entries.filter(e=>(!kind||e.kind===kind)&&(!topic.value||e.topics.includes(topic.value))&&(!role.value||e.roles.includes(role.value))&&tokens.every(q=>normalize([e.title,e.description,e.credit,e.publication,...e.topics.map(t=>topicNames[t])].join(' ')).includes(q)));
 count.textContent=current.length===1?'1 träff':current.length+' träffar';
 results.replaceChildren(...current.map(record));
 if(!current.length){const p=el('p','Ingenting matchar den här kombinationen. ');const b=el('button','Rensa filtren');b.addEventListener('click',()=>{clearFilters();setKind('');search.focus();});p.append(b);results.append(p);}
}
function setKind(x){kind=x;document.querySelectorAll('#kinds button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)));render();}
function focusFilms(){clearFilters();setKind('film');location.hash='innehall';document.querySelector('[data-kind=film]').focus({preventScroll:true});}
function handlePostLink(){if(!location.hash.startsWith('#post-'))return;clearFilters();setKind('');document.getElementById(location.hash.slice(1))?.scrollIntoView();}
document.querySelectorAll('#kinds button').forEach(b=>b.addEventListener('click',()=>setKind(b.dataset.kind)));
[search,topic,role].forEach(f=>f.addEventListener(f===search?'input':'change',render));byId('films')?.addEventListener('click',focusFilms);
window.addEventListener('hashchange',handlePostLink);
fetch('data/catalog.json').then(r=>{if(!r.ok)throw Error('catalog');return r.json();}).then(data=>{entries=data.entries;render();handlePostLink();}).catch(()=>{results.textContent='Innehållet kunde inte läsas. Prova att ladda om sidan.';});
