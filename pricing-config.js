module.exports={
  order:['studio-business','studio-pro','studio-chain'],
  /** Yearly billing: pay this many months, use twelve. Matches YEARLY_PAID_MONTHS in the EVA Studio app. */
  yearlyPaidMonths:11,
  /** More screens than the largest package: offer by WhatsApp or e-mail. */
  quote:{name:'Pyydä tarjous',screens:'10+ näyttöä',tagline:'Suuremmille yrityksille ja ketjuille.',description:'Enemmän näyttöjä, useita toimipisteitä tai oma kokonaisuus. Sovitaan hinta yhdessä.',whatsapp:'https://wa.me/358449734365?text='+encodeURIComponent('Hei, haluaisin EVA Studio -tarjouksen yli 10 näytölle.'),email:'mailto:info@evamedia.fi?subject='+encodeURIComponent('EVA Studio – tarjouspyyntö yli 10 näytölle')},
  plans:{
    'studio-business':{name:'EVA Yritys',tagline:'1–3 näyttöä. Kaikki ominaisuudet.',description:'Menut, hinnastot, kampanjat ja EVA AI yhdelle toimipisteelle.',lead:'Kaikki ominaisuudet sisältyvät',features:['restaurantMenu','evaAi','schedules','screenShare']},
    'studio-pro':{name:'EVA Pro',tagline:'4–6 näyttöä. Kaikki ominaisuudet.',description:'Useamman näytön kokonaisuus samoilla ominaisuuksilla ja edullisemmalla näyttöhinnalla.',lead:'Kaikki ominaisuudet sisältyvät',features:['restaurantMenu','evaAi','gptManage','broadcastDesign']},
    'studio-chain':{name:'EVA Ketju',tagline:'7–10 näyttöä. Kaikki ominaisuudet.',description:'Isommalle toimipisteelle tai pienelle ketjulle. Edullisin hinta näyttöä kohden.',lead:'Kaikki ominaisuudet sisältyvät',features:['restaurantMenu','evaAi','gptManage','lounas']}
  },
  labels:{studio:'Selainpohjainen EVA Studio',video:'Kuvat ja videot',templates:'Valmiit sisältöpohjat',manualLayout:'Vapaa suunnittelu',branding:'Oma logo ja värit',portrait:'Vaaka- ja pystynäytöt',schedules:'Sisältöjen ajastus',screenShare:'Näytön jakaminen',restaurantMenu:'Digitaaliset menut ja hinnastot',pdfMenu:'PDF-ruokalistat',menuAssistant:'Menun tekoälyavustaja',evaAi:'EVA AI -työkalut',aiVideo:'Tekoälyvideot',instagram:'Instagram-sisällöt',gptManage:'Näyttöjen ohjaus ChatGPT:llä',phoneCamera:'Puhelimen kamera',publicBroadcast:'Julkiset lähetykset',broadcastDesign:'Lähetysten suunnittelu',broadcastAudio:'Lähetysten ääni',lounas:'Lounaslistat'},
  rows:[['Näyttöjulkaisu','publishing'],['Näytöt','maxScreens'],['Käyttäjät','maxUsers'],['Sisältöjen ajastus','schedules'],['Näytön jakaminen','screenShare'],['Menut ja hinnastot','restaurantMenu'],['PDF-ruokalistat','pdfMenu'],['Menun tekoälyavustaja','menuAssistant'],['EVA AI -työkalut','evaAi'],['ChatGPT-ohjaus','gptManage'],['Julkiset lähetykset','publicBroadcast'],['Lounaslistat','lounas'],['Kirjaston sisältöjä','maxCatalog'],['Menun tuotteita','maxProducts'],['Tallennustila','storageMB']]
};
