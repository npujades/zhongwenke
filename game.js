const $ = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const read = key => {
  try { return localStorage.getItem('rain.' + key); } catch { return null; }
};
function save(key, value) {
  try { localStorage.setItem('rain.' + key, value); } catch { /* Private browsing */ }
}
for (const n of Object.keys(lessons)) $('lesson').add(new Option('Lesson ' + n,n));
for (const name of ['lesson','speed']) {
  const select = $(name);
  if ([...select.options].some(o=>o.value===read(name))) select.value=read(name);
  select.onchange=()=>{
    $(name+'Text').textContent=select.selectedOptions[0].text;
    save(name, select.value);
  };
  select.onchange();
}
let muted=read('muted')==='true', audio;
function soundIcon(){
  $('sound').querySelector('use').setAttribute('href',muted?'#mute':'#audio');
  $('sound').ariaLabel=muted?'Enable sound':'Mute sound';
}
function beep(good) {
  if (muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  const osc=audio.createOscillator(), volume=audio.createGain(), t=audio.currentTime;
  osc.type='triangle';
  osc.frequency.value=good?620:220;
  osc.frequency.setValueAtTime(good?930:140,t+.075);
  volume.gain.setValueAtTime(.14,t);
  volume.gain.exponentialRampToValueAtTime(.001,t+.29);
  osc.connect(volume).connect(audio.destination);
  osc.start(); osc.stop(t+.3);
}
soundIcon();
$('sound').onclick=()=>{
  muted=!muted; save('muted',muted); soundIcon(); beep(true);
};

let state='home', pool, deck, current, choices, score, lives, missed;
let best=Number(read('best'))||0;
$('best').textContent=best;
let duration, elapsed, since, frame;
function shuffle(list){
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
function modal(title, details, actions){
  dialog.querySelector('h2').textContent=title;
  $('details').textContent=details;
  $('actions').replaceChildren();
  for(const [label, action] of actions){
    const button=document.createElement('button');
    button.textContent=label;
    if(!$('actions').children.length) button.className='gold';
    button.onclick=()=>{dialog.close();action()};
    $('actions').append(button);
  }
  dialog.showModal();
}
dialog.oncancel=e=>{
  e.preventDefault();
  if(state==='paused')resume();
  else if(state==='over')home();
  else dialog.close();
};
$('help').onclick=()=>modal('How to play',
  'Read the falling Chinese word and its pinyin. Pick the Spanish meaning before it reaches the line.\n\nTap an answer or press 1, 2 or 3. Each match earns 10 points. A miss costs a heart. Every 5 matches, the rain speeds up.\n\nPress P to pause.',
  [['Got it',()=>{}]]);
function showGame(on){
  for(const name of ['home','record','help']) $(name).hidden=on;
  for(const name of ['game','stats','pause']) $(name).hidden=!on;
}
function home(){
  dialog.close();
  state='home';showGame(false);
  $('best').textContent=best;
  $('start').focus({preventScroll:true});
}
function stats(){
  $('lives').innerHTML='<svg><use href="#heart"/></svg>'.repeat(lives);
  $('lives').ariaLabel=lives+' lives';
  $('score').textContent=score+' pts';
}
function start(){
  score=0; lives=3; missed=[]; deck=[];
  pool=lessons[$('lesson').value] || Object.values(lessons).flat();
  showGame(true);stats();beep(true);next();
}
$('start').onclick=start;
function next(){
  if(!deck.length) deck=shuffle([...pool]);
  current=deck.pop();
  choices=[current];
  // Avoid duplicate prompts or equivalent translations among the alternatives.
  const normalize=s=>s.trim().toLowerCase().replace(/[.?!¿¡。！？]/g,'');
  const alternatives=shuffle(pool.filter(r=>Math.abs(r[0].length-current[0].length)<=3));
  for(const row of alternatives.concat(pool)){
    if(choices.some(r=>normalize(row[0])===normalize(r[0]) || normalize(row[2])===normalize(r[2]))) continue;
    choices.push(row);
    if(choices.length===3)break;
  }
  $('han').textContent=current[0];
  $('pin').textContent=current[1];
  $('answers').replaceChildren();
  shuffle(choices).forEach((row,i)=>{
    const button=document.createElement('button');
    const key=document.createElement('b');
    key.textContent=i+1;
    button.append(key,document.createTextNode(row[2]));
    button.onclick=()=>answer(i);
    $('answers').append(button);
  });
  const seconds={Slow:14,Normal:9,Fast:6}[$('speed').value];
  const reading=Math.max(0,current[0].length-4)*.45;
  duration=1000*(Math.max(seconds*.5,seconds-Math.floor(score/50)*.5)+reading);
  elapsed=0;
  resume();
}
function drop(now){
  if(state!=='playing')return;
  const progress=Math.min(1,(elapsed+now-since)/duration);
  const distance=Math.max(0,$('track').clientHeight-$('word').offsetHeight-6);
  $('word').style.transform='translateY('+distance*progress+'px)';
  if(progress>=1)answer(-1);
  else frame=requestAnimationFrame(drop);
}
function answer(index){
  if(state!=='playing')return;
  state='feedback';
  cancelAnimationFrame(frame);
  const right=choices.indexOf(current), good=right===index;
  beep(good);
  $('answers').children[right].className='yes';
  if(good){
    score+=10;
    if(score>best){best=score;save('best',best)}
  }else{
    if(index>=0)$('answers').children[index].className='no';
    missed.push(current);lives--;
  }
  stats();
  setTimeout(()=>{
    if(lives){
      next();
      if(document.hidden)pause();
    }else{
      state='over';
      modal('Game over','Score '+score+'   ·   Best '+best+'\n\nReview your misses\n\n'+missed.map(([han,pin,es])=>han+'\n'+pin+'\n'+es).join('\n\n'),[['Play again',start],['Main menu',home]]);
    }
  },good?450:1600);
}
function pause(){
  if(state!=='playing')return;
  state='paused';cancelAnimationFrame(frame);
  elapsed+=performance.now()-since;
  modal('Paused',$('lessonText').textContent+' · '+$('speed').value+'\nScore '+score,[['Resume',resume],['Main menu',home]]);
}
function resume(){
  dialog.close();
  state='playing';since=performance.now();
  drop(since);
}
$('pause').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('keydown',e=>{
  if(e.repeat || e.ctrlKey || e.metaKey || e.altKey)return;
  if(e.key.toLowerCase()==='p'){
    if(state==='paused')resume();else pause();
  }else if(/^[123]$/.test(e.key))answer(Number(e.key)-1);
  else if(e.key==='Escape' && state==='playing'){e.preventDefault();pause()}
});
