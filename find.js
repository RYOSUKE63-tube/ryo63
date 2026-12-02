const tracks=[
 {no:'01',audio:'music/depa.mp3',title:'Departures',time:'4:56',type:'station',place:'DEPARTURE / THE FIRST STEP',story:'見知らぬ世界へ向けて、旅の最初の一歩を踏み出す。',destination:'駅から旅立つ'},
 {no:'02',audio:'music/esq.mp3',title:'ESCAPE!',time:'3:51',type:'station',place:'ESCAPE / TO THE FUTURE',story:'いつもの景色を抜け出して、まだ知らない自由へ。',destination:'日常の向こうへ'},
 {no:'03',audio:'music/toki.mp3',title:'時の彼方へ ～time goes on～',time:'5:05',type:'station',place:'TIMELESS / THROUGH TIME',story:'移り変わる時間の中で、大切な想いを探す旅。',destination:'時を越えて'},
 {no:'04',audio:'music/silk10.mp3',title:'Silk Road Love',time:'3:45',type:'station',place:'SILK ROAD / EASTBOUND',story:'遠い土地へ続く道で、景色と心が出会う。',destination:'シルクロード'},
 {no:'05',audio:'music/manpuku.mp3',title:'万福飯店',time:'3:24',type:'station',place:'YOKOHAMA CHINATOWN / MANPUKU',story:'横浜中華街の食卓に立ち寄る、旅のあたたかなひと休み。',destination:'横浜中華街'},
 {no:'06',audio:'music/natsuhe.mp3',title:'終わらない夏へ',time:'3:54',type:'station',place:'ENDLESS SUMMER / SOUTHBOUND',story:'夏の風を追いかけて、次の季節へ走り出す。',destination:'終わらない夏'},
 {no:'07',audio:'music/nankuru.mp3',title:'なんくる',time:'4:31',type:'airport',place:'OKA / OKINAWA',story:'島の空と風に包まれて、心をほどくひととき。',destination:'沖縄'},
 {no:'08',audio:'music/airport.mp3',title:'Airport Love',time:'5:12',type:'airport',place:'NRT / TOKYO',story:'出会いと別れが交差する空港で始まる恋の物語。',destination:'東京・成田'},
 {no:'09',audio:'music/baila.mp3',title:'BAILA!!',time:'4:30',type:'airport',place:'LIM / LIMA',story:'南米のリズムに身を任せ、街の熱気と踊る。',destination:'リマ'},
 {no:'10',audio:'music/diner.mp3',title:'diner',time:'4:28',type:'airport',place:'NYC / NEW YORK',story:'旅の途中で立ち寄るダイナー。見知らぬ街の夜を味わう。',destination:'ニューヨーク'},
 {no:'11',audio:'music/der.mp3',title:'Dear Sky',time:'4:42',type:'airport',place:'LON / LONDON',story:'遠い空へ手紙を送るように、想いを歌にのせて。',destination:'ロンドン'},
 {no:'12',audio:'music/tabibito.mp3',title:'旅人',time:'5:08',type:'airport',place:'BCN / BARCELONA',story:'出会いと景色を胸に、帰る場所へ向かう旅人。',destination:'バルセロナ'},
 {no:'13',audio:'music/mehome.mp3',title:'MY HOME PLACE',time:'5:02',type:'airport',place:'HOME / ARRIVAL',story:'長い旅の終着点。探していた自分の居場所にたどり着く。',destination:'MY HOME PLACE'},
 {no:'14',audio:'music/place.mp3',title:'MY HOME PLACE ～Ballad Version～',time:'5:26',type:'bonus',place:'SPECIAL FLIGHT / RETURN TO DEPARTURES',story:'旅の景色を振り返る特別便。最後の余韻が、また最初の一歩へつながる。',destination:'BONUS TRACK'}
];
const list=document.querySelector('#track-list');
function renderTracks(filter){
 list.innerHTML='';
 tracks.forEach(track=>{
  const row=document.createElement('article');
  row.className='track-row '+track.type+(track.no==='13'?' home-row':'')+(track.type==='bonus'?' bonus-row':'');
  row.dataset.type=track.type;
  if(filter!=='all'&&track.type!==filter)row.hidden=true;
  const no=document.createElement('span');no.className='track-no';no.textContent=track.no;
  const copy=document.createElement('div');
  if(track.type==='bonus'){
   const tag=document.createElement('span');tag.className='bonus-label';tag.textContent='BONUS TRACK';copy.append(tag);
  }
  const title=document.createElement('div');title.className='track-name';title.textContent=track.title;
  const place=document.createElement('span');place.className='track-destination';place.textContent=track.place;
  copy.append(title,place);
  const time=document.createElement('time');time.className='track-duration';time.textContent=track.time;
  const arrow=document.createElement('span');arrow.className='track-arrow';arrow.textContent='↗';
  row.append(no,copy,time,arrow);
  row.addEventListener('click',()=>openTrack(track));
  list.append(row);
 });
}
const dialog=document.querySelector('.track-dialog');
const dialogAudio=document.querySelector('#dialog-audio');
const audioStatus=document.querySelector('.dialog-audio-status');
function openTrack(track){
 document.querySelector('.dialog-kicker').textContent='TRACK '+track.no+' / '+track.place;
 document.querySelector('#dialog-title').textContent=track.title;
 document.querySelector('.dialog-description').textContent=track.story;
 document.querySelector('.dialog-stamp span').textContent=track.destination;
 dialogAudio.pause();
 dialogAudio.src=track.audio;
 dialogAudio.load();
 audioStatus.textContent='音源を再生するには、'+track.audio+' にMP3ファイルを置いてください。';
 dialogAudio.oncanplay=()=>{audioStatus.textContent='再生できます。'};
 dialogAudio.onerror=()=>{audioStatus.textContent='音源を読み込めません。'+track.audio+' にMP3ファイルを置いてください。'};
 dialog.showModal();
}
renderTracks('all');
document.querySelectorAll('.route-tab').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('.route-tab').forEach(item=>{item.classList.remove('active');item.setAttribute('aria-selected','false')});
 button.classList.add('active');button.setAttribute('aria-selected','true');renderTracks(button.dataset.filter);
}));
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{dialogAudio.pause();dialogAudio.currentTime=0});
document.querySelector('.track-dialog').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()});
const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.main-nav');
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open))});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}));
