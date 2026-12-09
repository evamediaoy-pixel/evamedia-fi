const TEMPLATE=require('./packages-template.js');
const CONFIG=require('./pricing-config.js');
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=new Intl.NumberFormat('fi-FI',{style:'currency',currency:'EUR'});
function quoteCard(){
 const q=CONFIG.quote;
 return `<article class="pricing-card quote-card" id="plan-quote"><p class="plan-audience">${escape(q.tagline)}</p><h2>${escape(q.name)}</h2><p class="plan-description">${escape(q.description)}</p><p class="plan-price"><strong class="quote-price">${escape(q.screens)}</strong></p><p class="plan-per">Hinta vahvistetaan ennen tilausta.</p><a class="button secondary" href="${escape(q.whatsapp)}" target="_blank" rel="noopener noreferrer">Pyydä tarjous WhatsAppissa</a><p class="plan-feature-title">Kaikki ominaisuudet sisältyvät</p><ul><li>Yli 10 näyttöä</li><li>Useita toimipisteitä</li><li><a href="${escape(q.email)}">Tai pyydä tarjous sähköpostilla</a></li></ul></article>`;
}
function renderPlans(plans){
 if(!Array.isArray(plans)||plans.length>50)throw Error('Invalid public catalogue');
 const ids=new Set();for(const p of plans){if(!p||typeof p.id!=='string'||ids.has(p.id))throw Error('Invalid plan');ids.add(p.id);}
 const offers=CONFIG.order.map(id=>plans.find(p=>p.id===id)).filter(Boolean);
 if(!offers.length)throw Error('No primary offers');
 const free=plans.find(p=>p.id==='free');
 for(const p of [...offers,...(free?[free]:[])]){
  if(typeof p.monthlyPrice!=='number'||!Number.isFinite(p.monthlyPrice)||p.monthlyPrice<0||!p.features||typeof p.features!=='object')throw Error('Invalid plan');
  for(const key of ['maxScreens','maxUsers','maxProducts','maxCatalog','storageMB'])if(!Number.isSafeInteger(p[key])||p[key]<1)throw Error('Invalid plan limit');
 }
 const cards=offers.map(p=>{
  const c=CONFIG.plans[p.id],priced=p.monthlyPrice>0;
  const lead=CONFIG.plans[p.id].features.filter(key=>p.features[key]===true);
  const lines=[`${p.maxScreens} ${p.maxScreens===1?'näyttö':'näyttöä'} · ${p.maxUsers} ${p.maxUsers===1?'käyttäjä':'käyttäjää'}`,...lead.map(key=>CONFIG.labels[key])];
  const yearly=Math.round(p.monthlyPrice*CONFIG.yearlyPaidMonths*100)/100;
  const cost=priced?`<strong>${money.format(p.monthlyPrice)}</strong><span> / kk</span>`:'<strong class="quote-price">Pyydä tarjous</strong>';
  const year=priced?`<p class="plan-per plan-year">tai ${money.format(yearly)} / vuosi – maksat ${CONFIG.yearlyPaidMonths} kk, käytät 12 kk.</p>`:'';
  const per=priced?`${money.format(p.monthlyPrice/p.maxScreens)} / näyttö / kk, kun käytössä on ${p.maxScreens} ${p.maxScreens===1?'näyttö':'näyttöä'}.`:'Hinta vahvistetaan ennen tilausta.';
  return `<article class="pricing-card${p.id==='studio-business'?' highlighted':''}" id="plan-${p.id}"><p class="plan-audience">${escape(c.tagline)}</p><h2>${c.name}</h2><p class="plan-description">${escape(c.description)}</p><p class="plan-price">${cost}</p><p class="plan-per">${per}</p>${year}<a class="button ${p.id==='studio-business'?'primary':'secondary'}" href="mailto:info@evamedia.fi?subject=${encodeURIComponent(c.name+' – pakettikysely')}">${priced?'Valitse '+c.name:'Kysy '+c.name+' -paketista'}</a><p class="plan-feature-title">${escape(c.lead)}</p><ul>${lines.map(x=>`<li>${escape(x)}</li>`).join('')}</ul><a class="plan-compare-link" href="#vertailu">Katso koko vertailu</a></article>`;
 }).join('')+quoteCard();
 const columns=[...(free?[free]:[]),...offers];
 const value=(p,key)=>{
  if(key==='publishing')return p.id==='free'?'24 tunnin kokeilu':'Aktiivisella tilauksella';
  if(key==='storageMB')return p.storageMB+' Mt';
  if(key==='maxProducts'&&p.features.restaurantMenu!==true)return 'Ei menutoimintoa';
  if(key.startsWith('max'))return p[key];
  return p.features[key]===true?'<span class="feature-yes">Sisältyy</span>':'<span class="feature-no">Ei sisälly</span>';
 };
 const table=`<section class="wrap pricing-comparison" id="vertailu"><div class="comparison-heading"><p class="eyebrow">Näe erot kerralla</p><h2>Mitä pakettiin kuuluu?</h2><p>Suunnittelu ja esikatselu pysyvät käytettävissä. Maksullinen paketti avaa jatkuvan näyttöjulkaisun ja taulukossa mainitut ominaisuudet.</p></div><div class="pricing-table-scroll" role="region" aria-label="Pakettien ominaisuusvertailu" tabindex="0"><table class="pricing-table"><caption>EVA Studio -pakettien sisältö</caption><thead><tr><th scope="col">Ominaisuus</th>${columns.map(p=>`<th scope="col">${p.id==='free'?'EVA Kokeilu':CONFIG.plans[p.id].name}</th>`).join('')}</tr></thead><tbody>${CONFIG.rows.map(([label,key])=>`<tr><th scope="row">${label}</th>${columns.map(p=>`<td>${value(p,key)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="pricing-note">Tekoäly ja ChatGPT-ohjaus edellyttävät niitä tukevia yhteyksiä ja käyttöoikeuksia. Mahdolliset tekoälykrediitit ja ulkoisten palvelujen maksut vahvistetaan erikseen. Näytöt, toistolaitteet ja asennus eivät sisälly ohjelmistopakettiin.</p></section>`;
 const trial=free?`<section class="trial-band wrap" id="kokeilu" aria-labelledby="trial-title"><div class="trial-price"><span>EVA Kokeilu</span><strong>0 €</strong><small>Ei jatkuva näyttötilaus</small></div><div><h2 id="trial-title">Kokeile omalla näytölläsi 24 tuntia.</h2><p>Yksi näyttö, 24 tunnin näyttöjulkaisu. Kun kokeilu päättyy, näyttöjulkaisu pysähtyy. Suunnittelu ja esikatselu pysyvät käytettävissä, ja voit jatkaa julkaisua valitsemalla maksullisen paketin.</p></div><a class="button secondary" href="https://app.evamedia.fi/studio">Aloita maksuton kokeilu</a></section>`:'';
 return TEMPLATE.replace('<!--TRIAL-->',trial).replace('<!--PLAN_CARDS-->',cards).replace('<!--COMPARISON-->',table);
}
async function handler(req,res){
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).end();}
 res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');
 try{const response=await fetch('https://app.evamedia.fi/api/public-plans',{signal:AbortSignal.timeout(8000),redirect:'error',headers:{Accept:'application/json'}});if(!response.ok)throw Error('Catalogue unavailable');const data=await response.json();const html=renderPlans(data.plans);res.setHeader('Cache-Control','public, max-age=0, s-maxage=30, stale-while-revalidate=30');return res.status(200).end(req.method==='HEAD'?'':html);}
 catch(error){console.error('Public packages page unavailable:',error.name||'Error');res.setHeader('Cache-Control','no-store');res.setHeader('Retry-After','30');return res.status(503).end(req.method==='HEAD'?'':TEMPLATE.replace('<!--TRIAL-->','').replace('<!--PLAN_CARDS-->','<div class="package-error" role="status"><h2>Paketteja ei voitu ladata juuri nyt.</h2><p>Yritä hetken kuluttua uudelleen tai kysy ajantasaiset tiedot Eva Medialta.</p><a class="button secondary" href="/paketit">Yritä uudelleen</a></div>').replace('<!--COMPARISON-->',''));}
}
module.exports=handler;module.exports.renderPlans=renderPlans;
