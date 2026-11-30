const dialog=document.querySelector('.track-dialog');
const dialogImg=document.querySelector('.dialog-art');
const dialogAudio=document.querySelector('#dialog-audio');
function openTrack(card){
  const image=card.querySelector('.track-image img');
  dialogImg.src=image.getAttribute('src');
  dialogImg.alt=image.alt;
  dialogAudio.src=card.dataset.audio;
  dialogAudio.load();
  document.querySelector('.dialog-place').textContent=`TRACK ${card.dataset.no}  /  ${card.dataset.place}`;
  document.querySelector('#dialog-title').textContent=card.dataset.title;
  document.querySelector('.dialog-description').textContent=card.dataset.scene;
  dialog.showModal();
}
document.querySelectorAll('.track-card').forEach(card=>{
  card.addEventListener('click',()=>openTrack(card));
  card.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){event.preventDefault();openTrack(card)}
  });
});
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>dialogAudio.pause());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.main-nav');
toggle.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded',String(open));
});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded','false');
}));
