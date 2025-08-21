// TREASURE Concert — app logic + simple "rock" backsound using WebAudio
const el = q => document.querySelector(q);
const els = q => Array.from(document.querySelectorAll(q));

// Slider
let slideIndex = 0;
const slidesWrap = document.querySelector('.slides');
const slides = () => document.querySelectorAll('.slide');
function go(n){
  const s = slides();
  slideIndex = (n + s.length) % s.length;
  slidesWrap.style.transform = `translateX(-${slideIndex*100}%)`;
  elAllDots().forEach((d,i)=>d.classList.toggle('active', i===slideIndex));
}
document.getElementById('prev').addEventListener('click', ()=>go(slideIndex-1));
document.getElementById('next').addEventListener('click', ()=>go(slideIndex+1));
function elAllDots(){ return Array.from(document.querySelectorAll('#dots button')); }
function setupDots(){
  const d = document.getElementById('dots');
  slides().forEach((_,i)=>{
    const b = document.createElement('button');
    if(i===0) b.classList.add('active');
    b.addEventListener('click', ()=>go(i));
    d.appendChild(b);
  });
}
setInterval(()=>go(slideIndex+1), 5000);

// Simple toast
function showToast(msg){
  const t = el('#toast');
  t.textContent = msg; t.style.display = 'block';
  setTimeout(()=>t.style.display='none', 3500);
}

// Ticket form handling (local simulation)
el('#ticketForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  const id = 'TR-' + Math.random().toString(36).slice(2,8).toUpperCase();
  showToast('Pendaftaran diterima — ID: ' + id);
  // in real app: send to server / payment gateway
  e.target.reset();
});

// Reviews
const reviewsWrap = el('#reviews');
const sample = [
  {name:'Sakura', rating:5, text:'Pernah nonton show YG, suasana gokil!'},
  {name:'Ryo', rating:4, text:'Staging keren, wajib dateng.'}
];
function renderReviews(){
  reviewsWrap.innerHTML = sample.map(r=>`<div class="review"><div style="color:#e11d1d;font-weight:700">${'★'.repeat(r.rating)}</div><strong style="color:#fff">${r.name}</strong><p style="color:#bfbfbf;margin:.3rem 0 0">${r.text}</p></div>`).join('');
}
el('#reviewForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const fd = Object.fromEntries(new FormData(e.target).entries());
  sample.unshift({name:fd.rname, rating: +fd.rrating, text: fd.rcomment});
  renderReviews(); e.target.reset();
});

// WebAudio "rock and roll" backing: simple drum+guitar-ish pulse
let audioCtx=null, isPlaying=false, loopId=null;
function playBeat(){
  if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const now = audioCtx.currentTime;
  // Kick
  const kick = audioCtx.createOscillator(); const kgain = audioCtx.createGain();
  kick.type = 'sine'; kick.frequency.setValueAtTime(80, now);
  kgain.gain.setValueAtTime(0.0001, now);
  kgain.gain.exponentialRampToValueAtTime(0.8, now+0.01);
  kgain.gain.exponentialRampToValueAtTime(0.0001, now+0.25);
  kick.connect(kgain).connect(audioCtx.destination);
  kick.start(now); kick.stop(now+0.3);
  // Snare-ish (noise)
  const bufferSize = audioCtx.sampleRate * 0.2;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for(let i=0;i<bufferSize;i++) data[i] = (Math.random()*2-1) * Math.exp(-i/bufferSize*6);
  const noise = audioCtx.createBufferSource(); noise.buffer = buffer; const ngain = audioCtx.createGain();
  ngain.gain.setValueAtTime(0.6, now+0.12); ngain.gain.exponentialRampToValueAtTime(0.0001, now+0.35);
  noise.connect(ngain).connect(audioCtx.destination);
  noise.start(now+0.12); noise.stop(now+0.4);
  // Power-chord-ish guitar (two detuned oscillators)
  const g1 = audioCtx.createOscillator(), g2 = audioCtx.createOscillator(); const gg = audioCtx.createGain();
  g1.type='square'; g2.type='square';
  g1.frequency.setValueAtTime(110, now+0.02); g2.frequency.setValueAtTime(110*1.012, now+0.02);
  gg.gain.setValueAtTime(0.0001, now+0.02); gg.gain.linearRampToValueAtTime(0.08, now+0.05); gg.gain.exponentialRampToValueAtTime(0.0001, now+0.35);
  const filter = audioCtx.createBiquadFilter(); filter.type='lowpass'; filter.frequency.value=1200;
  g1.connect(gg); g2.connect(gg); gg.connect(filter).connect(audioCtx.destination);
  g1.start(now+0.02); g2.start(now+0.02); g1.stop(now+0.4); g2.stop(now+0.4);
}

function startRock(){
  if(isPlaying) return;
  if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  isPlaying = true;
  loopId = setInterval(()=>{ playBeat(); }, 600); // ~100 BPM
  el('#audioToggle').textContent = '⏸ Backsound';
}

function stopRock(){
  isPlaying = false;
  if(loopId){ clearInterval(loopId); loopId=null; }
  if(audioCtx) audioCtx.suspend();
  el('#audioToggle').textContent = '♫ Backsound';
}

el('#audioToggle').addEventListener('click', ()=>{
  if(!isPlaying) startRock(); else stopRock();
});

// init
document.addEventListener('DOMContentLoaded', ()=>{
  setupDots(); renderReviews();
  el('#year').textContent = new Date().getFullYear();
});
