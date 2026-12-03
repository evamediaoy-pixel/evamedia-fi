(function(){
  'use strict';
  const D=window.EvaDemo,$=id=>document.getElementById(id),session=location.hash.slice(1);
  if(!D.validSession(session)){$('player-code').textContent='—';$('pairing-status').textContent='Avaa demo-Player demon hallintanäkymästä.';return;}
  const current=D.read(session);if(!current){$('pairing-status').textContent='Demoa ei löytynyt. Avaa ensin demon hallintanäkymä.';return;}
  const embedded=new URLSearchParams(location.search).get('embedded')==='1';
  document.body.classList.toggle('embedded-player',embedded);
  const random=new Uint32Array(1);crypto.getRandomValues(random);
  const screen=current.screen&&/^[0-9]{6}$/.test(current.screen.code)&&current.screen.id?{...current.screen,lastSeen:Date.now(),closed:false}:{id:crypto.randomUUID(),code:String(random[0]%900000+100000),paired:false,lastSeen:Date.now(),closed:false};
  let channel;try{channel=new BroadcastChannel('eva-demo-'+session);}catch{}
  let lastPublication=0;
  $('player-code').textContent=screen.code;$('back-to-demo').href='/demo#'+session;
  function pulse(closed=false){const state=D.read(session);if(!state)return;const stored=state.screen?.id===screen.id?state.screen:screen;state.screen={...stored,lastSeen:Date.now(),closed};try{D.write(session,state);channel?.postMessage({type:'presence'});}catch{$('pairing-status').textContent='Selaimen tallennustila ei ole käytettävissä.';}}
  function receive(){const state=D.read(session);if(!state||state.screen?.id!==screen.id)return;const paired=state.screen.paired;
    if(!paired){$('pairing-screen').hidden=false;$('player-stage').hidden=true;$('player-live-status').textContent='Odotetaan yhdistämistä';return;}
    if(!state.published){$('pairing-screen').hidden=false;$('player-stage').hidden=true;$('pairing-status').textContent='Demo-Player yhdistetty. Julkaise sisältö demon hallinnasta.';$('player-live-status').textContent='Yhdistetty · Odotetaan julkaisua';return;}
    $('pairing-screen').hidden=true;$('player-stage').hidden=false;$('player-live-status').textContent='Julkaistu '+new Intl.DateTimeFormat('fi-FI',{hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(state.publishedAt);
    if(lastPublication!==state.publishedAt){lastPublication=state.publishedAt;const sent=lastPublication;D.render($('player-stage'),state.published).then(()=>{const latest=D.read(session);if(latest?.screen?.id===screen.id&&latest.publishedAt===sent){latest.screen.ack=sent;try{D.write(session,latest);channel?.postMessage({type:'ack'});}catch{}}});}
  }
  channel?.addEventListener('message',receive);window.addEventListener('storage',event=>{if(event.key===D.key(session))receive();});
  $('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('player-live-status').textContent='Koko näytön tila ei ole käytettävissä tässä selaimessa.';}});
  document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Poistu koko näytöstä':'Koko näyttö';});
  window.addEventListener('pagehide',()=>pulse());window.addEventListener('pageshow',()=>{pulse();receive();});
  pulse();receive();setInterval(()=>{pulse();receive();},3000);
})();
