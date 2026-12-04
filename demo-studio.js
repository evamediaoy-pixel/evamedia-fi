/* EVA Studio – interaktiivinen demo (kaikki tapahtuu selaimessa). */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const eur=n=>n.toFixed(2).replace('.',',')+' €';
const fmt=m=>Math.floor(m/60)+'.'+String(m%60).padStart(2,'0');
const PT={aamu:{n:'Aamu',menu:'Aamiainen',r:'7.00–10.30'},lounas:{n:'Lounas',menu:'Lounas',r:'10.30–15.00'},ilta:{n:'Ilta',menu:'Illan menu',r:'15.00–22.00'}};
const PS={aamu:480,lounas:720,ilta:1080};
const per=m=>m<630?'aamu':m<900?'lounas':'ilta';
const I=(id,p,k,name,desc,price,img)=>({id,per:p,k,name,desc,price,img});
const ITEMS=[
 I('c1','aamu','croissant','Croissant & kahvi','Voicroissant ja suodatinkahvi',6.9,'croissant'),
 I('c2','aamu','latte','Caffè latte','Kaura- tai lehmänmaidolla',4.6,'latte'),
 I('c3','aamu','jääkahvi','Jääkahvi','Espresso, maito ja vanilja',5.2,'icecoffee'),
 I('c4','aamu','puuro','Kaurapuuro','Marjat ja hunaja',5.5,null),
 I('l1','lounas','lohi','Paistettu lohi','Kasvikset ja sitruunavoi',14.9,'salmon'),
 I('l2','lounas','lounasburger','Lounasburgeri','Cheddar, pekoni ja ranskalaiset',13.5,'burger'),
 I('l3','lounas','salaat','Salaattipöytä','Kotileipä ja päivän keitto',10.9,null),
 I('l4','lounas','keitto','Päivän keitto','Kysy henkilökunnalta',9.9,null),
 I('p1','ilta','pepperoni','Pepperoni','Tomaatti, mozzarella ja salami',15.9,'pizza'),
 I('p2','ilta','margherit','Margherita','Tomaatti, mozzarella ja basilika',13.9,'pizza'),
 I('p3','ilta','smash','Smash-burgeri','Tuplapihvi ja cheddar',16.5,'burger'),
 I('p4','ilta','tiramisu','Tiramisu','Talon oma, mascarpone',7.5,null)];
const PROMO={aamu:{id:'c1',tag:'Aamun suosikki',h:'Hyvä aamu alkaa tästä'},lounas:{id:'l1',tag:'Päivän lounas',h:'Tuore lohi, valmis heti'},ilta:{id:'p1',tag:'Kiviuunista',h:'Rapea pizza suoraan uunista'}};
const AST={herkku:{tag:'Uutuus',h:it=>it.name+' – tehty tänään',sub:it=>it.desc,pr:it=>it.price},
 tarjous:{tag:'Vain tänään',h:it=>it.name+' nyt -20 %',sub:it=>'Ennen '+eur(it.price),pr:it=>it.price*.8},
 minimal:{tag:'Talon suositus',h:it=>it.name,sub:it=>it.desc,pr:it=>it.price}};
const S={time:1080,period:'ilta',trans:'zoom',fx:{steam:true,snow:false,confetti:false,sparkle:false},ads:[],hl:null,cd:2700};
const byId=id=>ITEMS.find(i=>i.id===id);

/* product photos */
const PH=it=>`<img class="ph${it.img==='pizza'?' spin':''}" src="/studio-${it.img}.webp" alt="" width="480" height="480">`;
const QR=(()=>{let s=1,r='';const rnd=()=>(s=(s*9301+49297)%233280)/233280;for(let y=0;y<21;y++)for(let x=0;x<21;x++){const f=(x<7&&y<7)||(x>13&&y<7)||(x<7&&y>13);if(f)continue;if(rnd()>.5)r+=`<rect x="${x}" y="${y}" width="1" height="1"/>`}
 const fd=(x,y)=>`<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x+1}" y="${y+1}" width="5" height="5" fill="#fff"/><rect x="${x+2}" y="${y+2}" width="3" height="3"/>`;
 return `<svg viewBox="0 0 21 21" fill="#111" shape-rendering="crispEdges" aria-hidden="true">${r}${fd(0,0)}${fd(14,0)}${fd(0,14)}</svg>`})();

/* slides */
const words=t=>t.split(' ').map((w,i)=>`<span class="w" style="--d:${(.3+i*.12).toFixed(2)}s">${w}</span>`).join(' ');
function playlist(id){const p=S.period,ads=S.ads.filter(a=>a.per===p);
 if(id==='sali')return['menu',ads.some(a=>a.all)?'ad:'+ads.filter(a=>a.all).at(-1).id:'promo',p==='ilta'?'count':'loyal'];
 if(id==='ikkuna')return[...ads.slice(-2).map(a=>'ad:'+a.id),'promo','loyal'];
 return['menu','loyal']}
function promoHTML(it,tag,h,sub,price,cls){return`<div class="sl promo ${cls}"><div class="rays"></div><div class="pfood"><div>${PH(it.img?it:byId(PROMO[it.per].id))}</div></div><div class="ptxt"><span class="tag">${tag}</span><h3>${words(h)}</h3><p>${sub}</p></div><div class="burst"><span>${eur(price)}</span></div></div>`}
function slide(key,s){const port=s.id==='ikkuna',cls=(port?'port':'')+(s.id==='sali'?' tk':''),p=S.period;
 if(key==='menu'){const its=ITEMS.filter(i=>i.per===p);return`<div class="sl menu ${cls}"><div class="mlist"><div class="brand">Trattoria Luna · ${PT[p].r}</div><h3>${PT[p].menu}</h3><ul>${its.map((it,i)=>`<li style="--d:${(.2+i*.12).toFixed(2)}s" class="${S.hl===it.id?'hl':''}"><span>${it.name}<small>${it.desc}</small></span><i></i><b class="pr">${eur(it.price)}</b></li>`).join('')}</ul></div>${port?'':`<div class="mfood">${PH(its.find(i=>i.img))}</div>`}</div>`}
 if(key==='promo'){const P=PROMO[p],it=byId(P.id);return promoHTML(it,P.tag,P.h,it.desc,it.price,cls)}
 if(key.startsWith('ad:')){const a=S.ads.find(x=>'ad:'+x.id===key),st=AST[a.style],it=a.it;return promoHTML(it,st.tag,st.h(it),st.sub(it),st.pr(it),cls)}
 if(key==='count')return`<div class="sl count ${cls}"><span class="tag">Happy hour</span><h3>${words('Kaikki pizzat -20 %')}</h3><div class="clock" data-count>${cdTxt()}</div><p>Tarjous voimassa klo 19 asti</p></div>`;
 return`<div class="sl loyal ${cls}"><div><span class="tag">Leimo-kanta-asiakaskortti</span><h3>${words(p==='ilta'?'Joka 10. pizza talon piikkiin':p==='aamu'?'Joka 10. kahvi talon piikkiin':'Joka 10. lounas talon piikkiin')}</h3><p>Skannaa koodi – kortti aukeaa selaimessa, ei sovellusta.</p><div class="stamps">${Array.from({length:10},(_,i)=>`<b class="${i<7?'on':''}" style="--d:${(.6+i*.15).toFixed(2)}s"></b>`).join('')}</div></div><div class="qr">${QR}</div></div>`}
const cdTxt=()=>String(Math.floor(S.cd/60)).padStart(2,'0')+':'+String(S.cd%60).padStart(2,'0');
const NAMES={menu:'Ruokalista',promo:'Kampanja',count:'Happy hour',loyal:'Leimo-kortti'};

/* screens */
const scrs=['sali','ikkuna','kassa'].map((id,n)=>{const el=$('#tv-'+id),cv=el.querySelector('canvas');return{id,el,stg:el.querySelector('.stg'),cv,ctx:cv.getContext('2d'),idx:0,t:Date.now()-n*2200,parts:[]}});
const byS=id=>scrs.find(s=>s.id===id);
function show(s,key){s.key=key;const old=[...s.stg.children];const l=document.createElement('div');l.className='lay th-'+S.period+' in-'+S.trans;l.innerHTML=slide(key,s);s.stg.appendChild(l);
 old.forEach(o=>{o.classList.forEach(c=>c.startsWith('in-')&&o.classList.remove(c));o.classList.add('out-'+S.trans);setTimeout(()=>o.remove(),950)});
 $('#st-'+s.id).textContent=key.startsWith('ad:')?'AI-mainos':NAMES[key]}
function next(s){const L=playlist(s.id);s.idx=(s.idx+1)%L.length;show(s,L[s.idx]);s.t=Date.now()}
function goTo(s,key){const L=playlist(s.id),i=L.indexOf(key);if(i<0)return false;s.idx=i;show(s,key);s.t=Date.now();return true}
function toast(s,msg){const d=document.createElement('div');d.className='toast';d.textContent=msg;s.el.querySelector('.scr').appendChild(d);setTimeout(()=>d.remove(),2900)}
function resetAll(){scrs.forEach(s=>{s.idx=0;show(s,playlist(s.id)[0]);s.t=Date.now()})}
setInterval(()=>{const now=Date.now();scrs.forEach(s=>{if(!s.busy&&now-s.t>7000)next(s)})},400);
setInterval(()=>{S.cd=S.cd>0?S.cd-1:2700;$$('[data-count]').forEach(e=>e.textContent=cdTxt())},1000);

/* time & schedule */
function setTime(m){S.time=m;const p=per(m);$('#ajR').value=m;$('#ajT').innerHTML=fmt(m)+'<small>'+PT[p].n+'</small>';$('#tkc').textContent=fmt(m);$('#ndl').style.left=((m-420)/900*100)+'%';
 if(p!==S.period){S.period=p;renderMenu();resetAll()}}
$('#ajR').addEventListener('input',e=>{stopPlay();setTime(+e.target.value)});
let pl=null;const stopPlay=()=>{if(pl){clearInterval(pl);pl=null;$('#play').textContent='Toista koko päivä'}};
$('#play').addEventListener('click',()=>{if(pl)return stopPlay();let m=420;setTime(m);$('#play').textContent='Pysäytä';pl=setInterval(()=>{m+=10;if(m>1320){stopPlay();return}setTime(m)},140)});

/* prices */
let hlT;
function setPrice(it,v){it.price=Math.round(v*100)/100;S.hl=it.id;if(it.per!==S.period)setTime(PS[it.per]);
 scrs.forEach(s=>{if(goTo(s,'menu'))toast(s,'Hinta päivitetty')});
 const inp=$(`#menuRows input[data-id="${it.id}"]`);if(inp)inp.value=it.price.toFixed(2);
 clearTimeout(hlT);hlT=setTimeout(()=>{S.hl=null;$$('li.hl').forEach(e=>e.classList.remove('hl'))},5000)}
function renderMenu(){const p=S.period;
 $('#perSeg').innerHTML=Object.keys(PT).map(k=>`<button data-v="${k}" aria-pressed="${k===p}">${PT[k].menu} · ${PT[k].r}</button>`).join('');
 $('#menuRows').innerHTML=ITEMS.filter(i=>i.per===p).map(i=>`<label class="row"><span>${i.name}<small>${i.desc}</small></span><span><input type="number" step="0.1" min="0" inputmode="decimal" value="${i.price.toFixed(2)}" data-id="${i.id}" aria-label="${i.name}, hinta euroina"> €</span></label>`).join('')}
$('#perSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(b){stopPlay();setTime(PS[b.dataset.v])}});
$('#menuRows').addEventListener('change',e=>{const v=parseFloat(String(e.target.value).replace(',','.'));if(e.target.dataset.id&&v>=0)setPrice(byId(e.target.dataset.id),v)});

/* AI ads */
let adN=0;
function makeAd(it,style,all){if(it.per!==S.period)setTime(PS[it.per]);const ts=all?[byS('sali'),byS('ikkuna')]:[byS('ikkuna')];
 ts.forEach(s=>{s.busy=true;const g=document.createElement('div');g.className='gen';g.innerHTML='<div class="scan"></div><b>Tekoäly suunnittelee mainosta</b><ol><li style="--d:.3s">Valitaan tuotekuva</li><li style="--d:.9s">Kirjoitetaan otsikko</li><li style="--d:1.5s">Sommitellaan ja animoidaan</li></ol>';s.el.querySelector('.scr').appendChild(g);
  setTimeout(()=>g.remove(),2300)});
 setTimeout(()=>{const a={id:'a'+(++adN),it,style,per:it.per,all};S.ads.push(a);ts.forEach(s=>{s.busy=false;goTo(s,'ad:'+a.id);toast(s,'Uusi mainos livenä');burst(s)})},2300)}
$('#aiItem').innerHTML=Object.keys(PT).map(p=>`<optgroup label="${PT[p].menu}">${ITEMS.filter(i=>i.per===p&&i.img).map(i=>`<option value="${i.id}">${i.name}</option>`).join('')}</optgroup>`).join('');
$('#aiItem').value='p3';
const segVal=id=>$(`#${id} [aria-pressed=true]`).dataset.v;
function segs(id,cb){$('#'+id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$(`#${id} button`).forEach(x=>x.setAttribute('aria-pressed',x===b));cb&&cb(b.dataset.v)})}
segs('aiStyle');segs('aiTgt');
$('#aiGo').addEventListener('click',()=>makeAd(byId($('#aiItem').value),segVal('aiStyle'),segVal('aiTgt')==='all'));

/* effects */
segs('trSeg',v=>{S.trans=v;scrs.forEach(next)});
function setFx(k,on){S.fx[k]=on;$(`#fxSeg [data-v=${k}]`).setAttribute('aria-pressed',on)}
$('#fxSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setFx(b.dataset.v,!S.fx[b.dataset.v])});
$('#nextBtn').addEventListener('click',()=>scrs.forEach(next));
const COL=['#ff5a36','#ffd166','#06d6a0','#4cc9f0','#ffffff','#f72585'];
function add(s,o){if(s.parts.length<260)s.parts.push(o)}
function burst(s){const W=s.cv.clientWidth;for(let i=0;i<90;i++)add(s,{k:'confetti',x:Math.random()*W,y:-Math.random()*80,vy:1.5+Math.random()*2.5,vx:(Math.random()-.5)*1.5,r:3+Math.random()*4,rot:Math.random()*6,vr:(Math.random()-.5)*.3,c:COL[i%6]})}
function frame(){const dpr=Math.min(devicePixelRatio||1,2);
 for(const s of scrs){const c=s.cv,W=c.clientWidth,H=c.clientHeight,x=s.ctx;if(!W)continue;
  if(c.width!==Math.round(W*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);const k=W/500;
  if(S.fx.snow&&Math.random()<.9)add(s,{k:'snow',x:Math.random()*W,y:-5,vy:(.5+Math.random())*k*1.4,r:(1+Math.random()*2.4)*Math.max(k,.6),ph:Math.random()*99});
  if(S.fx.steam&&Math.random()<.22){const f=s.stg.lastElementChild&&s.stg.lastElementChild.querySelector('.pfood,.mfood');if(f){const a=f.getBoundingClientRect(),b=c.getBoundingClientRect();add(s,{k:'steam',x:a.left-b.left+a.width*(.3+Math.random()*.4),y:a.top-b.top+a.height*.3,vy:-(.3+Math.random()*.4)*Math.max(k,.5),r:a.width*.06,l:0,m:110})}}
  if(S.fx.confetti&&Math.random()<.5)add(s,{k:'confetti',x:Math.random()*W,y:-10,vy:(1+Math.random()*1.5)*k,vx:(Math.random()-.5),r:(3+Math.random()*3)*Math.max(k,.7),rot:Math.random()*6,vr:(Math.random()-.5)*.3,c:COL[Math.random()*6|0]});
  if(S.fx.sparkle&&Math.random()<.3)add(s,{k:'spark',x:Math.random()*W,y:Math.random()*H,r:(4+Math.random()*7)*Math.max(k,.6),l:0,m:60});
  s.parts=s.parts.filter(p=>{
   if(p.k==='snow'){p.y+=p.vy;p.x+=Math.sin((p.y+p.ph)/30)*.5;x.globalAlpha=.9;x.fillStyle='#fff';x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill();return p.y<H+5}
   if(p.k==='steam'){p.l++;p.y+=p.vy;p.r+=.12*Math.max(k,.5);p.x+=Math.sin(p.l/16)*.35;x.globalAlpha=.22*Math.sin(Math.PI*p.l/p.m);const g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill();return p.l<p.m}
   if(p.k==='confetti'){p.y+=p.vy;p.x+=p.vx+Math.sin(p.y/25)*.6;p.rot+=p.vr;x.globalAlpha=1;x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r,p.r,p.r*2);x.restore();return p.y<H+10}
   p.l++;const a=Math.sin(Math.PI*p.l/p.m);x.globalAlpha=a;x.fillStyle='#fff6cf';x.save();x.translate(p.x,p.y);x.rotate(p.l/40);x.fillRect(-p.r,-.8,p.r*2,1.6);x.fillRect(-.8,-p.r,1.6,p.r*2);x.restore();return p.l<p.m});
  x.globalAlpha=1}
 requestAnimationFrame(frame)}
if(!RM)requestAnimationFrame(frame);

/* chat */
const msgs=$('#msgs');
const CHK='<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#103c31"/><path d="M5.5 10.5l3 3 6-7" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
function addMsg(cls,html,text){const d=document.createElement('div');d.className='m '+cls;if(text!=null)d.textContent=text;else d.innerHTML=html;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d}
const who='<span class="who">EVA Studio · ChatGPT</span>';
addMsg('b',who+'<p>Hei! Kerro, mitä haluat näytöille – minä hoidan loput. Voit kirjoittaa omin sanoin tai kokeilla valmiita esimerkkejä alla.</p>');
const CH=['Nosta pepperonin hinta 16,90 €','Tee smash-burgerista mainos ikkunanäytölle','Tee jääkahvi-tarjousmainos kaikille näytöille','Näytä aamiaislista klo 7–10.30','Laita lumisade kaikille näytöille','Happy hour -tarjous illaksi'];
$('#chips').innerHTML=CH.map(c=>`<button type="button">${c}</button>`).join('');
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(b)send(b.textContent)});
$('#cf').addEventListener('submit',e=>{e.preventDefault();const v=$('#ci').value.trim();if(v){send(v);$('#ci').value=''}});
function send(text){addMsg('u',null,text);const t=addMsg('b','<span class="dots"><i></i><i></i><i></i></span>');
 setTimeout(()=>{const r=run(text);t.innerHTML=who+'<p></p>'+(r.act?`<div class="act">${CHK}<span></span></div>`:'');t.querySelector('p').textContent=r.say;if(r.act)t.querySelector('.act span').textContent=r.act;msgs.scrollTop=msgs.scrollHeight},900)}
function run(text){const t=text.toLowerCase(),say=[],act=[];
 const off=/poista|pois päältä|lopeta|ilman/.test(t);
 const FX={snow:[/lumi|lunta/,'lumisade'],confetti:[/konfet/,'konfetti'],steam:[/höyry/,'höyry'],sparkle:[/kimal|tähti|tähd/,'kimallus']};
 for(const k in FX)if(FX[k][0].test(t)){setFx(k,!off);say.push(`${FX[k][1][0].toUpperCase()+FX[k][1].slice(1)} ${off?'pois päältä':'lisätty kaikille näytöille'}.`);act.push('Tehoste päivitetty 3 näytölle')}
 const it=ITEMS.find(i=>t.includes(i.k));
 const num=t.match(/(\d+(?:[.,]\d{1,2})?)\s*(€|e\b|eur)/)||(/hint|hinna|maksa/.test(t)&&t.match(/(\d+(?:[.,]\d{1,2})?)/));
 if(it&&num){const v=parseFloat(num[1].replace(',','.'));setPrice(it,v);say.push(`Selvä! ${it.name} maksaa nyt ${eur(it.price)}.`);act.push('Päivitetty Sali- ja Kassa-näytölle')}
 else if(/mainos|kampanj|mainost/.test(t)){const x=it&&it.img?it:byId(PROMO[it?it.per:S.period].id),st=/tarjous|ale|alennus|%/.test(t)?'tarjous':'herkku',all=/kaikki|kaikille|sali/.test(t);makeAd(x,st,all);say.push(`Teen mainoksen tuotteesta ${x.name}: tekoäly valitsee kuvan, kirjoittaa otsikon ja animoi sen.`);act.push('Julkaistaan: '+(all?'Sali ja Ikkuna':'Ikkuna'))}
 else if(/aamu|aamiai/.test(t)){setTime(480);say.push('Aamiaislista näkyy nyt joka päivä klo 7.00–10.30.');act.push('Ajastus tallennettu')}
 else if(/lounas/.test(t)){setTime(720);say.push('Lounaslista näkyy klo 10.30–15.00.');act.push('Ajastus tallennettu')}
 else if(/ilta|happy/.test(t)){setTime(1080);setTimeout(()=>goTo(byS('sali'),'count'),300);say.push('Happy hour -laskuri on nyt salin näytöllä: kaikki pizzat -20 % klo 19 asti.');act.push('Ajastettu illaksi')}
 if(!say.length)return{say:'Tässä demossa voin muuttaa hintoja, tehdä mainoksia, ajastaa listoja ja lisätä tehosteita. Kokeile esimerkiksi: "Tee lohesta mainos".'};
 return{say:say.join(' '),act:act.join(' · ')}}

/* tabs */
$('.tabs').addEventListener('click',e=>{const b=e.target.closest('[role=tab]');if(!b)return;$$('[role=tab]').forEach(x=>x.setAttribute('aria-selected',x===b));$$('[role=tabpanel]').forEach(p=>p.hidden=p.id!=='p-'+b.dataset.t)});

renderMenu();setTime(1080);resetAll();
}
