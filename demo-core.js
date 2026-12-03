(function(root){
  'use strict';
  const PREFIX='eva-demo-v1-';
  const samples={
    restaurant:{business:'Ravintola Esimerkki',headline:'Lounas tänään',footer:'Lounas klo 11–14 · Esimerkkisisältöä ja -hintoja',items:[['Paahdettu lohi','12,90 €','Perunaa, kauden kasviksia ja tillikastiketta'],['Kasvispasta','11,90 €','Tomaattia, basilikaa ja parmesaania'],['Kanaburgeri','13,90 €','Rapeaa kanaa, salaattia ja talon kastiketta'],['Päivän keitto','9,90 €','Sisältää leivän ja kahvin']]},
    cafe:{business:'Kahvila Esimerkki',headline:'Hyvä hetki kahville',footer:'Tervetuloa · Esimerkkisisältöä ja -hintoja',items:[['Espresso','2,90 €','Täyteläinen ja vastajauhettu'],['Cappuccino','4,20 €','Espressoa ja pehmeää maitovaahtoa'],['Latte','4,50 €','Saatavana myös kaurajuomalla'],['Kahvi ja korvapuusti','6,50 €','Päivän herkullinen kahvihetki']]},
    salon:{business:'Salonki Esimerkki',headline:'Palvelut ja hinnasto',footer:'Kysy vapaita aikoja · Esimerkkisisältöä ja -hintoja',items:[['Hiustenleikkaus','35 €','Oman tyylisi mukainen leikkaus'],['Leikkaus ja föönaus','55 €','Viimeistelty lopputulos'],['Värjäys','alk. 75 €','Hinta vahvistetaan työn mukaan'],['Hiusten tehohoito','25 €','Hoitoa ja kiiltoa hiuksillesi']]},
    retail:{business:'Myymälä Esimerkki',headline:'Viikon tarjoukset',footer:'Tervetuloa tutustumaan · Esimerkkisisältöä ja -hintoja',items:[['Kahvipaketti','5,90 €','Suodatinkahvi 500 g'],['Käsisaippua','4,50 €','Raikas sitrustuoksu 300 ml'],['Puuvillapyyhe','12,90 €','Pehmeä arkeen · 50 × 70 cm'],['Lahjapakkaus','19,90 €','Valmiina annettavaksi']]}
  };
  const text=(x,max=100)=>typeof x==='string'?x.slice(0,max):'';
  const color=(x,fallback)=>/^#[0-9a-f]{6}$/i.test(x||'')?x:fallback;
  function sample(sector='restaurant'){
    const data=samples[sector]||samples.restaurant;
    return normalize({...data,sector,mode:'menu',theme:'clean',orientation:'landscape',accent:'#2558d8',background:'#ffffff',campaignText:'Tutustu päivän tarjoukseen ja löydä oma suosikkisi.',campaignPrice:'12,90 €',mediaId:null,items:data.items.map((row,index)=>({id:'item-'+index,name:row[0],price:row[1],description:row[2]}))});
  }
  function normalize(input){
    const s=input&&typeof input==='object'?input:{};
    return {business:text(s.business,60),headline:text(s.headline,80),footer:text(s.footer,100),sector:Object.hasOwn(samples,s.sector)?s.sector:'restaurant',mode:['menu','campaign','media'].includes(s.mode)?s.mode:'menu',theme:['clean','paper','dark'].includes(s.theme)?s.theme:'clean',orientation:s.orientation==='portrait'?'portrait':'landscape',accent:color(s.accent,'#2558d8'),background:color(s.background,'#ffffff'),campaignText:text(s.campaignText,200),campaignPrice:text(s.campaignPrice,35),mediaId:typeof s.mediaId==='string'&&/^media-[a-f0-9-]{36}$/.test(s.mediaId)?s.mediaId:null,items:Array.isArray(s.items)?s.items.slice(0,8).map((p,i)=>({id:text(p.id,60)||'item-'+i,name:text(p.name,60),price:text(p.price,25),description:text(p.description,120)})):[]};
  }
  function key(session){return PREFIX+session;}
  function read(session){try{return JSON.parse(localStorage.getItem(key(session))||'null');}catch{return null;}}
  function write(session,state){localStorage.setItem(key(session),JSON.stringify(state));}
  function validSession(s){return /^[a-f0-9-]{36}$/i.test(s||'');}
  function node(tag,className,value){const el=document.createElement(tag);if(className)el.className=className;if(value!==undefined)el.textContent=value;return el;}
  let dbPromise;
  function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('eva-public-demo',1);req.onupgradeneeded=()=>req.result.createObjectStore('media');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return dbPromise;}
  async function putMedia(file){const database=await db(),id='media-'+crypto.randomUUID();await new Promise((resolve,reject)=>{const tx=database.transaction('media','readwrite');tx.objectStore('media').put(file,id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});return id;}
  async function getMedia(id){const database=await db();return new Promise((resolve,reject)=>{const req=database.transaction('media').objectStore('media').get(id);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
  async function render(stage,input){
    const s=normalize(input),ticket=crypto.randomUUID();stage._renderTicket=ticket;
    if(stage._objectUrl){URL.revokeObjectURL(stage._objectUrl);stage._objectUrl=null;}
    stage.replaceChildren();stage.classList.toggle('portrait',s.orientation==='portrait');stage.style.background=s.background;stage.style.color=s.theme==='dark'?'#f7f8fa':'#202832';stage.style.setProperty('--screen-accent',s.accent);
    let file;
    if(s.mediaId){try{file=await getMedia(s.mediaId);}catch{}}
    if(stage._renderTicket!==ticket)return;
    const showMedia=file&&(s.mode==='media'||s.mode==='campaign');
    if(showMedia){const url=URL.createObjectURL(file);stage._objectUrl=url;let visual;
      if(file.type.startsWith('video/')){visual=node('video','stage-media');visual.muted=true;visual.autoplay=true;visual.loop=true;visual.playsInline=true;visual.controls=s.mode==='media';visual.addEventListener('error',()=>{stage.append(node('p','media-note','Videota ei voitu toistaa. Valitse MP4- tai WebM-tiedosto.'));});visual.src=url;stage.append(visual);visual.play().catch(()=>{visual.controls=true;});}
      else{visual=node('img','stage-media');visual.alt='Demoon valittu oma kuva';visual.src=url;stage.append(visual);}
    }
    if(s.mode==='media'){if(!showMedia)stage.append(node('div','media-empty','Valitse oma kuva tai video, niin näet sen tässä.'));return;}
    const content=node('div','screen-content'+(showMedia?' has-photo':''));
    const header=node('div','screen-header');header.append(node('strong','screen-business',s.business),node('span','screen-business','EVA Studio · Demo'));content.append(header);
    if(s.mode==='campaign'){const promo=node('div','screen-campaign');promo.append(node('h2','',s.headline),node('p','',s.campaignText),node('strong','',s.campaignPrice));content.append(promo);}
    else{content.append(node('h2','screen-heading',s.headline));const items=node('div','screen-items');items.style.marginTop='3cqw';
      for(const p of s.items){const item=node('article','screen-item'),head=node('div','screen-item-head');head.append(node('span','screen-item-name',p.name),node('strong','screen-item-price',p.price));head.lastChild.style.color=s.accent;item.append(head,node('p','',p.description));items.append(item);}content.append(items);}
    content.append(node('div','screen-footer',s.footer));stage.append(content);
  }
  const api={sample,normalize,read,write,key,validSession,putMedia,getMedia,render,node};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EvaDemo=api;
})(typeof globalThis!=='undefined'?globalThis:this);
