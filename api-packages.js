const TEMPLATE = require('./packages-template.js');
const NAMES = {free:'Ilmainen',personal:'Henkilökohtainen',pro:'Pro',business:'Yritys',chain:'Ketju','mod-lounas':'Lounas-paketti','mod-menu':'Menupaketti','mod-reservations':'Varauspaketti','mod-shifts':'Vuoropaketti'};
const DESCRIPTIONS = {free:'Aloita yhdellä näytöllä ja tutustu sisällönhallintaan.',personal:'Näyttöviestintään, ajastukseen ja näytön jakamiseen.','mod-lounas':'Päivän lounaslistojen hallintaan.','mod-menu':'Ruokalistoihin, tuotteisiin ja hintoihin.','mod-reservations':'Yrityksen varausten hallintaan.','mod-shifts':'Henkilöstön työvuorojen suunnitteluun.',pro:'Useammalle näytölle ja laajempaan yrityksen hallintaan.'};
const FEATURES = {studio:'EVA Studio',lounas:'Lounaslistat',restaurantMenu:'Digitaaliset ruokalistat',schedules:'Julkaisujen ajastus',screenShare:'Näytön jakaminen',gptManage:'ChatGPT-ohjaus',reservations:'Varaukset',shifts:'Työvuorot',evaAi:'EVA AI',menuAssistant:'Ruokalistan tekoälyavustaja',video:'Videot',templates:'Valmiit pohjat',pdfMenu:'PDF-ruokalistat',slides:'Diaesitykset',manualLayout:'Vapaa suunnittelu',menuImages:'Ruokalistan tuotekuvat',menuTypography:'Ruokalistan typografia',menuDividers:'Ruokalistan viivat ja sarakkeet',menuBulkImport:'Tuotteiden joukkotuonti',menuBackgrounds:'Ruokalistan taustat',productImageLayout:'Tuotekuvien asettelu',menuMultiPrice:'Koko- ja ateriahinnat',catalog:'Tuoteluettelo',branding:'Oma brändi',namedDrafts:'Tallennetut luonnokset',portrait:'Pystynäytöt',mediaRotation:'Vaihtuva mediasisältö',restoreBroadcast:'Edellisen julkaisun palautus',screenCopy:'Näytön sisällön kopiointi',screenReset:'Näytön nollaus',imageWorkshop:'Kuvatyöpaja',textStyles:'Tekstityylit',textAnimations:'Tekstianimaatiot',visualBackgrounds:'Visuaaliset taustat',ledFrames:'LED-kehykset',liveTv:'Suorat TV-lähetykset',phoneCamera:'Puhelimen kamera',publicBroadcast:'Julkiset lähetykset',broadcastDesign:'Lähetysten suunnittelu',broadcastAudio:'Lähetysten ääni',meetings:'Videokokoukset',aiVideo:'Tekoälyvideot',instagram:'Instagram',smartControl:'Älykäs ohjaus',cameras:'Kamerat',iptv:'IPTV',kasa:'Kassa',djBroadcast:'DJ-lähetykset'};
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = new Intl.NumberFormat('fi-FI',{style:'currency',currency:'EUR'});
function renderPlans(plans){
  if(!Array.isArray(plans)||plans.length>50)throw Error('Invalid public catalogue');
  const visible=plans.filter(p=>p&&p.id!=='legacy'&&(p.id==='free'||p.monthlyPrice>0));
  if(!visible.length)throw Error('Empty public catalogue');
  for(const p of visible){
    if(typeof p.id!=='string'||typeof p.monthlyPrice!=='number'||!Number.isFinite(p.monthlyPrice)||p.monthlyPrice<0||!p.features||typeof p.features!=='object')throw Error('Invalid plan');
    for(const key of ['maxScreens','maxUsers','maxProducts','maxCatalog','storageMB'])if(!Number.isSafeInteger(p[key])||p[key]<0)throw Error('Invalid plan limit');
  }
  return visible.sort((a,b)=>a.monthlyPrice-b.monthlyPrice||a.maxScreens-b.maxScreens).map(p=>{
    const name=NAMES[p.id]||'EVA-palvelupaketti';
    const features=Object.entries(FEATURES).filter(([key])=>p.features[key]===true).map(([,label])=>label);
    const limits=[['Näyttöjä',p.maxScreens],['Käyttäjiä',p.maxUsers],['Ruokalistan tuotteita',p.maxProducts],['Kirjaston sisältöjä',p.maxCatalog],['Tallennustila',p.storageMB+' Mt']];
    return `<article class="package-card"><h2>${escape(name)}</h2><p class="package-description">${escape(DESCRIPTIONS[p.id]||'Valitse yrityksesi tarpeisiin sopivat ominaisuudet.')}</p><p class="package-price">${money.format(p.monthlyPrice)}<span> / kk</span></p><dl>${limits.map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl><ul class="package-highlights">${features.slice(0,5).map(x=>`<li>${x}</li>`).join('')}</ul><details><summary>Kaikki sisältyvät ominaisuudet</summary><ul>${features.map(x=>`<li>${x}</li>`).join('')}</ul></details><a class="button secondary" href="mailto:info@evamedia.fi?subject=${encodeURIComponent('EVA Studio – '+name)}">Kysy paketista</a></article>`;
  }).join('');
}
async function handler(req,res){
  if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).end();}
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('X-Content-Type-Options','nosniff');
  try{
    const response=await fetch('https://app.evamedia.fi/api/public-plans',{signal:AbortSignal.timeout(8000),redirect:'error',headers:{Accept:'application/json'}});
    if(!response.ok)throw Error('Public catalogue unavailable');
    const data=await response.json();
    const cards=renderPlans(data.plans);
    res.setHeader('Cache-Control','public, max-age=0, s-maxage=30, stale-while-revalidate=30');
    return res.status(200).end(req.method==='HEAD'?'':TEMPLATE.replace('<!--PACKAGE_CARDS-->',cards));
  }catch(error){
    console.error('Public packages page unavailable:',error.name||'Error');
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Retry-After','30');
    return res.status(503).end(req.method==='HEAD'?'':TEMPLATE.replace('<!--PACKAGE_CARDS-->','<div class="package-error" role="status"><h2>Paketteja ei voitu ladata juuri nyt.</h2><p>Yritä hetken kuluttua uudelleen tai kysy ajantasaiset tiedot Eva Medialta.</p><a class="button secondary" href="/paketit">Yritä uudelleen</a><a class="text-link" href="mailto:info@evamedia.fi">info@evamedia.fi</a></div>'));
  }
}
module.exports=handler;
module.exports.renderPlans=renderPlans;
