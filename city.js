
const grid=document.querySelector('#track-grid');
const dialog=document.querySelector('.track-dialog');
const dialogImg=document.querySelector('.dialog-art');
function openTrack(track){
  dialogImg.src=track.image; dialogImg.alt=`${track.title} のジャケット`;
  document.querySelector('.dialog-place').textContent=`TRACK ${track.no}  /  ${track.place}`;
  document.querySelector('#dialog-title').textContent=track.title;
  document.querySelector('.dialog-description').textContent=track.scene;
  dialog.showModal();
}
tracks.forEach(track=>{
  const card=document.createElement('article'); card.className='track-card'; card.tabIndex=0; card.setAttribute('role','button'); card.setAttribute('aria-label',`${track.title} — 詳細を開く`);
  card.innerHTML=`<div class="track-image"><img src="${track.image}" alt="" loading="lazy"></div><div class="track-copy"><span class="track-meta">TRACK ${track.no}</span><span class="track-open" aria-hidden="true">↗</span><h3>${track.title}</h3><p class="track-place">${track.place}</p><p class="track-description">${track.scene}</p></div>`;
  card.addEventListener('click',()=>openTrack(track)); card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openTrack(track)}}); grid.append(card);
});
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.main-nav');
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open))});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}));
