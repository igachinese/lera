(() => {
'use strict';
const $=q=>document.querySelector(q), main=$('main'), media=window.questMedia;
const storeKey='lera.day.cinema.1';
const fresh=()=>({c:0,step:'cover',answers:{},plays:{},help:{},marks:[],ink:[[],[]],draft:{},bonus:{},resume:null});
let s=fresh(),raf,stopped=false,loading=false,available=0,downloadError='',page,restoring=true;
try{s=JSON.parse(localStorage.getItem(storeKey))||s}catch{}
const status=['Сама','После повтора','С опорой','Повторить','Без оценки'];
const icons={play:'M7 4L20 12 7 20Z',next:'M4 12H20M13 5L20 12 13 19',save:'M12 3V16M7 11L12 16 17 11M4 16V21H20V16',yes:'M4 12L9 17 20 6',audio:'M3 9V15M7 5V19M12 2V22M17 7V17M21 10V14',star:'M12 2L15 9L22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z'};
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(s))}catch{$('#progress').textContent='До закрытия вкладки'}}
function btn(box,label,fn,cls='',symbol){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=fn;
 if(symbol)b.insertAdjacentHTML(symbol==='next'?'beforeend':'afterbegin',icon(symbol));
 box.append(b);return b
}
function jump(step,c=s.c){
 s.step=step;s.c=c;
 if(step!=='cover')s.resume=[step,c];
 save();render();
}
function render(){
 cancelAnimationFrame(raf);main.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load()});
 main.innerHTML='<section></section>';page=main.firstChild;
 const c=s.c,k=s.step,d=journey[c];
 document.body.className=k==='cover'?'cover':k==='film'||k==='dub'?'theatre':'';
 $('#progress').textContent=k==='cover'?'23 декабря':k==='report'?'Итоги':k==='write'?'Письмо':(c+1)+' / 5　'+d.name;
 main.focus({preventScroll:true});window.scrollTo(0,0);
 if(k==='cover')cover();
 else if(k==='film'||k==='dub')cinema(d,k==='dub');
 else if(k==='review')review(d);
 else if(k==='complete')complete(d);
 else if(k==='write')writing();
 else if(k==='report')summary();
 else question(d,k)
}
function pack(){
 for(const box of document.querySelectorAll('.pack')){
  box.replaceChildren();box.setAttribute('aria-live','polite');
  if(restoring)box.textContent='Проверяем загрузку…';
  else if(media.ready)box.innerHTML=icon('yes')+(media.offline?'Урок доступен без интернета':'Все видео готовы в этой вкладке');
  else if(loading)box.innerHTML='<progress value="'+available+'" max="1"></progress>Загружаем урок　'+Math.round(available*100)+'%';
  else{
   if(downloadError)box.append(downloadError);
   btn(box,downloadError?'Повторить загрузку':'Загрузить урок заранее',download,'','save');
   if(!downloadError)box.insertAdjacentHTML('beforeend','<small>около 16 МБ</small>')
  }
 }
}
async function download(){
 if(loading)return;loading=true;downloadError='';pack();
 try{await media.prepare(p=>{available=p;pack()})}
 catch(e){downloadError=e.message||'Нет соединения.'}
 finally{loading=false;pack()}
}
function cover(){
 page.className='bill';
 const art=document.createElement('div');art.className='backdrop';art.innerHTML='<img alt="" src="'+media.url(4,'webp')+'">';main.prepend(art);
 page.innerHTML='<div class="invite"><div class="mark" lang="zh">一起去看电影吧！</div><h1>До сеанса</h1><p>Лера, у Сяоюй и Ниннин два билета в кино. Помоги подругам успеть к началу фильма.</p><div class="row"></div><div class="pack"></div></div><div class="ticket"></div>';
 const r=s.resume;
 btn($('.invite .row'),r?(r[0]==='report'?'Посмотреть итоги':'Продолжить'):'Начать путешествие',()=>jump(...(r||['film',0])),'btn','play').disabled=restoring;
 journey.forEach((d,i)=>{
  const won=s.marks.includes(i),b=btn($('.ticket'),'',()=>jump('film',i),won?'won':'');
  b.innerHTML='<img src="'+media.url(i,'webp')+'" alt=""><div><small>'+(won?'Пройдено':'0'+(i+1))+'</small><b>'+d.name+'</b></div>';
  b.ariaLabel=d.name;b.disabled=restoring||i>0&&!s.marks.includes(i-1)
 });
 pack()
}
const cues=[[2.24,4.55],[5.25,7.76],[8.35,11.06]];
function video(parent,i){
 const v=document.createElement('video');v.playsInline=true;v.preload='auto';v.poster=media.url(i,'webp');v.src=media.url(i,'mp4');v.setAttribute('aria-label',journey[i].name);parent.prepend(v);return v
}
function cinema(d,dub){
 const i=s.c;
 page.className='show';
 page.innerHTML='<div class="frame"><div class="film-msg" hidden></div><div class="subs" hidden></div><div class="overlay"><h2>'+(dub?'Твоя озвучка':d.name)+'</h2><p>'+(dub?'Говори за героиню. Золотая подсветка подскажет, когда вступить.':d.mission)+'</p></div></div><div class="scrub"><div></div></div><div class="tools"></div>';
 const frame=$('.frame'),v=video(frame,i),tools=$('.tools'),overlay=$('.overlay'),cap=$('.subs'),msg=$('.film-msg'),bar=$('.scrub div');
 let started=false,slow=dub,done=false,bad=false;
 v.muted=dub;v.playbackRate=dub?.8:1;
 const play=btn(overlay,dub?'Мой дубль':'Смотреть',start,'btn','play');
 const pause=btn(tools,'Пауза',()=>{if(v.paused)start();else v.pause()});pause.hidden=true;
 const time=document.createElement('small');tools.append(time);time.textContent='0:00 / 0:12';
 const speed=btn(tools,slow?'Темп 0,8×':'Темп 1×',()=>{slow=!slow;v.playbackRate=slow?.8:1;speed.textContent=slow?'Темп 0,8×':'Темп 1×'});
 if(dub)btn(tools,'К репликам',()=>jump('review'));
 const next=btn(tools,dub?'К заданиям':'Ответить',()=>jump(dub?1:0),'btn','next');
 next.hidden=!(dub||s.plays[i]||s.answers[i+'-0']);
 function showMsg(t){msg.hidden=!t;msg.textContent=t}
 function start(){
  if(!v.isConnected)return;
  if(bad){v.src=media.url(i,'mp4');bad=false}
  if(done||v.ended){v.currentTime=0;done=false;started=false}
  overlay.hidden=true;showMsg('Загружаем…');pause.hidden=false;pause.textContent='Пауза';
  v.play().catch(()=>{if(!v.isConnected)return;showMsg('');overlay.hidden=false;play.textContent='Включить видео'})
 }
 v.onclick=pause.onclick;
 v.onwaiting=()=>{if(overlay.hidden&&!v.paused)showMsg('Загружаем…')};
 v.onplaying=()=>{
  showMsg('');frame.classList.add('playing');pause.textContent='Пауза';
  if(!started&&!dub){s.plays[i]=(s.plays[i]||0)+1;save()}started=true
 };
 v.onpause=()=>{frame.classList.remove('playing');pause.textContent='Продолжить';showMsg('')};
 v.onended=()=>{done=true;next.hidden=false;pause.textContent='Ещё раз';cap.hidden=true};
 v.onerror=()=>{
  if(!v.isConnected)return;
  bad=true;overlay.hidden=false;showMsg('');overlay.querySelector('p').textContent='Видео не загрузилось. Проверь соединение или открой текст.';play.textContent='Попробовать снова';
  if(!overlay.querySelector('.fallback'))btn(overlay,'Читать вместо видео',()=>{if(!dub){s.help[i+'-0']=true;s.draft[i+'-0text']=true;s.draft[i+'-0silent']=true}jump(dub?1:0)},'fallback')
 };
 function sync(){
  if(!v.isConnected)return;
  const t=v.currentTime;bar.style.transform='scaleX('+t/12+')';
  time.textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:12';
  if(dub&&overlay.hidden){
   const j=cues.findIndex(([a,b])=>t>=a-.43&&t<=b);
   cap.hidden=j===-1;
   if(j!==-1){
    const [a,b]=cues[j],zh=d.lines[j][0],p=Math.max(0,Math.ceil((t-a)/(b-a)*(zh.length+1)));
    cap.innerHTML='<span>'+(t<a?'Приготовься':'Твоя реплика')+'</span><strong lang="zh"><em>'+zh.slice(0,p)+'</em>'+zh.slice(p)+'</strong>'
   }
  }
  raf=requestAnimationFrame(sync)
 }
 sync()
}
function replay(v,b,idx=0,end=12){
 cancelAnimationFrame(raf);v.pause();v.currentTime=idx;
 const label=b.innerHTML;
 function finish(){v.pause();b.innerHTML=label;b.disabled=false}
 b.disabled=true;b.textContent='Слушаем…';
 function stop(){if(!v.isConnected)return;if(v.currentTime>=end||v.ended)finish();else raf=requestAnimationFrame(stop)}
 v.play().then(stop).catch(()=>{finish();b.textContent='Повторить загрузку'})
}
function review(d){
 page.className='review';
 page.innerHTML='<h2>Скажи как '+(s.c===4?'Ниннин':'Сяоюй')+'</h2><p>Выбери реплику. Послушай, повтори, а потом сыграй сцену без голоса героини.</p><div class="reel"><div class="frame"></div><div class="track"></div></div><div class="row"></div>';
 const v=video($('.frame'),s.c);v.playbackRate=.85;
 let active=0;
 const rows=d.lines.map(([zh,py,ru],n)=>{
  const b=btn($('.track'),'',()=>run(n),'cue');b.innerHTML='<span lang="zh">'+zh+'</span><span class="pinyin">'+py+'</span><span>'+ru+'</span>';b.setAttribute('aria-expanded',n===0);return b
 });
 function run(n){
  cancelAnimationFrame(raf);active=n;v.pause();v.currentTime=cues[n][0]-.12;
  rows.forEach((el,k)=>el.setAttribute('aria-expanded',k===n));
  function stop(){if(!v.isConnected)return;if(v.currentTime>=cues[n][1])v.pause();else raf=requestAnimationFrame(stop)}
  v.play().then(stop).catch(()=>{v.controls=true})
 }
 v.onclick=()=>run(active);
 btn($('.review .row'),'К заданиям',()=>jump(1),'btn','next');
 btn($('.review .row'),'Озвучить сцену',()=>jump('dub'),'tool','audio')
}
function complete(d){
 page.className='wrap';
 page.innerHTML='<div class="art"><img src="'+media.url(s.c,'webp')+'" alt=""></div><div class="sheet"><div class="stamp">'+s.marks.map(()=>icon('star')).join('')+'</div><h2>'+['Пора в школу','Книга нашлась','Покупки готовы','Успели к сеансу','Свет гаснет'][s.c]+'</h2><p>'+['На уроке понадобится учебник математики. Где же он?','После занятий забежим в лавку за яблоками.','Теперь нужен автобус до кинотеатра.','Ниннин уже у входа. У неё есть план на вечер.','Все пять звёзд на билете. Осталось написать два слова по памяти.'][s.c]+'</p></div>';
 btn($('.sheet'),s.c===4?'Перейти к письму':journey[s.c+1].name,()=>s.c===4?jump('write'):jump('film',s.c+1),'btn','next');
 if(s.finished)btn($('.sheet'),'Вернуться к итогам',()=>jump('report'),'minor')
}
function tokens(box,task,id,r){
 const list=task.words.split('|'),py=task.py.split('|');
 const phrase=document.createElement('div');phrase.className='verse';phrase.lang='zh';box.append(phrase);
 list.forEach((w,n)=>{
  const blank=w==='＿';
  if(r&&w==='不'&&list[n+1]==='＿'&&task.options[task.answer]==='卖')py[n]='bú';
  const word=btn(phrase,blank&&r?task.options[task.answer]:w,()=>{
   if(!r){s.help[id]=true;save()}
   word.classList.toggle('open');word.querySelector('small').hidden=!word.classList.contains('open')
  },'word'+(r&&blank?' clue':''));
  word.disabled=blank;word.style.animationDelay=r?'0s':n*.065+'s';
  word.insertAdjacentHTML('afterbegin','<small hidden>'+py[n]+'</small>')
 });
 if(!r){
 const need=Object.values(s.answers).slice(-3).filter(a=>a.level===2||a.level===3).length>=2;
 box.insertAdjacentHTML('beforeend','<small class="muted">Нажми на трудное слово, чтобы открыть пиньинь.</small>');
 if(need)btn(box,'Открыть пиньинь всей фразы',()=>{s.help[id]=true;save();phrase.querySelectorAll('.word:not(:disabled)').forEach(el=>{el.classList.add('open');el.querySelector('small').hidden=false})},'minor')
}
}
function question(d,k){
 const c=s.c,t=d.tasks[k],id=c+'-'+k,r=s.answers[id],isFilm=k===0;
 let box=page;
 if(isFilm){
  page.className='wrap';page.innerHTML='<div class="art"><img src="'+media.url(c,'webp')+'" alt=""></div><div class="sheet"></div>';box=$('.sheet')
 }else page.className='solo';
 box.innerHTML='<small class="muted">'+['После фильма','Прочитай сообщение','Твоя фраза','Разговор с учителем'][k]+'</small><h2>'+t.q+'</h2><div class="activity"></div>';
 const area=$('.activity');
 const supported=()=>s.help[id];
 function record(pick,teacher){
  if(s.answers[id])return;
  const match=a=>JSON.stringify(a)===JSON.stringify(pick);
  const correct=match(t.answer)||t.also?.some(match);
  const level=teacher??(!correct?3:supported()?2:isFilm&&s.plays[c]>1?1:0);
  s.answers[id]={level:isFilm&&s.draft[id+'silent']?4:level,pick,correct};save();render()
 }
 if(isFilm){
  const v=video($('.art'),c);v.hidden=true;
  if(s.draft[id+'silent'])area.insertAdjacentHTML('beforeend','<small>Тренировка по тексту. Аудирование без оценки.</small>');
  const play=btn($('.art'),'Повторить голосовое',()=>{if(!r){s.plays[c]=(s.plays[c]||1)+1;save()}replay(v,play,1.98)},'tool','audio');
  if(!r){
   const hints=document.createElement('div');hints.className='row';area.append(hints);
   if(!s.help[id])btn(hints,'Помогла картинка',()=>{s.help[id]=true;save();render()},'minor');
   else hints.insertAdjacentHTML('beforeend','<small>С опорой</small>');
   const expose=()=>{s.help[id]=true;s.draft[id+'text']=true;save();render()};
   if(!s.draft[id+'text']&&!(s.help[id]&&!s.plays[c]))btn(hints,'Текст и пиньинь',expose,'minor');
   else for(const [zh,py] of d.lines)area.insertAdjacentHTML('beforeend','<div><div lang="zh">'+zh+'</div><small class="pinyin">'+py+'</small></div>')
  }
 }
 if(t.words)tokens(area,t,id,r);
 if(t.options){
  const opt=document.createElement('div');opt.className='options';area.append(opt);
  t.options.forEach((label,n)=>{
   const b=btn(opt,label,()=>record(n),'opt');b.dataset.key='АБВ'[n];
   if(t.optionPy){b.lang='zh';b.insertAdjacentHTML('beforeend','<small hidden>'+t.optionPy[n]+'</small>')}
   if(r){b.disabled=true;if(n===t.answer)b.classList.add('good');else if(n===r.pick)b.classList.add('bad')}
  });
  if(t.optionPy)btn(area,'Пиньинь вариантов',()=>{if(!r){s.help[id]=true;save()}opt.querySelectorAll('small').forEach(el=>el.hidden=!el.hidden)},'minor')
 }
 if(!r){
  if(t.type==='time'||t.type==='counter')numbers(area,t,id,record);
  if(t.pieces)build(area,t,id,record);
  if(t.type==='place')shelf(area,id,record);
  if(t.type==='say')say(area,t,id,record);
  return
 }
 const after=document.createElement('div');after.className='after';box.append(after);
 if(t.type!=='say'){
  const explain=t.example||d.lines[t.line]?.[0];
  let your='';
  if((r.level===3||r.correct===false)&&!t.options)your=t.pieces?r.pick.map(n=>t.pieces[n]).join(' '):t.type==='place'?['Слева','Между книгами','Справа'][r.pick]:t.type==='counter'?r.pick[0]+' шт. по '+r.pick[1]+' ¥':r.pick;
  after.innerHTML='<strong>'+(r.level===3||r.correct===false?'Разберём вместе':'Верно')+'</strong>'+(your?'<small>Твой ответ — '+your+'</small>':'')+'<p lang="zh">'+explain+'</p><p>'+t.why+'</p>';
  if(isFilm&&(c===2||c===3))bonus(after,c)
 }else{
  page.classList.add('talk','marked');
  after.innerHTML='<div class="assessment"><strong>'+status[r.level]+'</strong></div><small>Один из вариантов</small><p lang="zh">'+t.example+'</p><span class="pinyin">'+t.py+'</span>';
  if(!r.locked)btn(after.querySelector('.assessment'),'Изменить отметку',()=>{
   const head=after.querySelector('.assessment');
   head.replaceChildren();
   rate(head,n=>{r.level=n;save();render()});
   head.querySelectorAll('button').forEach((el,j)=>{
    el.disabled=!j&&!!s.help[id];el.classList.toggle('chosen',el.textContent===status[r.level])
   })
  },'minor')
 }
 btn(after,isFilm?'Разобрать реплики':k===3?'Забрать звезду':'Дальше',()=>{
  if(k===3){r.locked=true;if(!s.marks.includes(c))s.marks.push(c);jump('complete')}
  else jump(isFilm?'review':k+1)
 },'btn','next')
}

function numbers(area,t,id,record){
 const clock=t.type==='time',v=s.draft[id]??(clock?[6,0]:[1,1]);
 const form=document.createElement('div');form.className=clock?'dial':'activity';area.append(form);
 if(clock)form.innerHTML='<svg viewBox="0 0 170 170" aria-hidden="true"><circle class="face" cx="85" cy="85" r="82"/>'+Array.from({length:12},(_,i)=>'<text text-anchor="middle" x="'+(85+65*Math.sin(i*Math.PI/6))+'" y="'+(89-65*Math.cos(i*Math.PI/6))+'">'+(i||12)+'</text>').join('')+'<line x1="85" y1="85" x2="85" y2="49"/><line x1="85" y1="85" x2="85" y2="32"/></svg><div class="time"></div>';
 const out=[];
 function value(){return clock?v.map(n=>String(n).padStart(2,'0')).join(':'):v}
 function update(){
  s.draft[id]=v;save();v.forEach((n,j)=>out[j].textContent=clock?String(n).padStart(2,'0'):n);
  if(clock)form.querySelectorAll('line').forEach((el,j)=>el.setAttribute('transform','rotate('+(j?6*v[1]:30*v[0]+v[1]/2)+' 85 85)'))
 }
 for(let j=0;j<2;j++){
  const label=(clock?['Часы','Минуты']:['Яблоки, шт.','Цена одного, ¥'])[j];
  let parent=form.querySelector('.time');
  if(!clock){parent=document.createElement('div');parent.className='amount';parent.textContent=label;form.append(parent)}
  else if(j)parent.append(':');
  const step=document.createElement('div');step.className='stepper';parent.append(step);
  const adjust=d=>{const min=clock&&j?0:1,span=clock?(j?60:12):20;v[j]=min+(v[j]-min+span+d*(clock&&j?15:1))%span;update()};
  btn(step,clock?'+':'−',()=>adjust(clock?1:-1)).ariaLabel=label+(clock?' больше':' меньше');
  out[j]=document.createElement('output');step.append(out[j]);
  btn(step,clock?'−':'+',()=>adjust(clock?-1:1)).ariaLabel=label+(clock?' меньше':' больше')
 }
 update();btn(area,'Проверить',()=>record(value()),'btn check')
}
function build(area,t,id,record){
 const seq=s.draft[id]||[],n=t.answer.length,route=t.type==='route';
 area.insertAdjacentHTML('beforeend','<small>Выбери '+(route?'два этапа':'слова')+' по порядку. Повторный клик убирает выбор.</small><div class="sequence"></div><div class="bank"></div>');
 const check=btn(area,'Проверить',()=>record(seq),'btn check');
 let show=false;
 if(t.py)btn(area,'Пиньинь слов',()=>{s.help[id]=true;show=!show;draw()},'minor');
 function draw(){
  s.draft[id]=seq;save();const line=$('.sequence'),bank=$('.bank');line.replaceChildren();bank.replaceChildren();
  const tile=(box,j,fn)=>{const b=btn(box,t.pieces[j],fn,'piece');b.dataset.n=j;if(!route)b.lang='zh';if(show)b.insertAdjacentHTML('beforeend','<small>'+t.py.split('|')[j]+'</small>');return b};
  seq.forEach((j,k)=>tile(line,j,()=>{seq.splice(k,1);draw()}));
  t.pieces.forEach((_,j)=>{if(!seq.includes(j))tile(bank,j,()=>{seq.push(j);draw()}).disabled=seq.length===n});
  check.disabled=seq.length!==n
 }
 draw()
}
function shelf(area,id,record){
 area.insertAdjacentHTML('beforeend','<small>Выбери место для учебника математики.</small><div class="shelf"></div>');
 const shelf=$('.shelf');let pick=null;
 const check=btn(area,'Поставить книгу',()=>record(pick),'btn check');check.disabled=true;
 for(let j=0;j<3;j++){
  const b=btn(shelf,'+',()=>{pick=j;check.disabled=false;shelf.querySelectorAll('button').forEach((e,i)=>{e.classList.toggle('chosen',i===j);e.textContent=i===j?'数学书':'+'})},'slot');
  b.ariaLabel=['Слева','Между книгами','Справа'][j];
  if(j<2)shelf.insertAdjacentHTML('beforeend','<div class="book '+(j?'blue':'')+'">'+(j?'蓝':'红')+'</div>')
 }
}
function bonus(area,c){
 const bonus=document.createElement('div');bonus.className='bonus';area.append(bonus);
 const shop=c===2;
 bonus.innerHTML='<small>Дополнительно, без оценки</small><p>'+(shop?'Два яблока по 3 ¥. Сяоюй дала 10 ¥. Набери сдачу.':'Автобус вышел в 15:30. Когда он приедет?')+'</p><div class="coins"></div><p role="status"></p>';
 const bank=bonus.querySelector('.coins'),note=bonus.lastChild;
 if(shop){
  let sum=0;
  [1,2,5].forEach(n=>btn(bank,n+' ¥',()=>{sum+=n;note.textContent=sum===4?'4 ¥ сдачи. Скажи 四块钱。':sum>4?'Слишком много. Начни заново.':'Собрано '+sum+' ¥'},'coin'));
  btn(bank,'Сбросить',()=>{sum=0;note.textContent=''},'minor')
 }else ['15:42','15:50','16:10'].forEach((x,j)=>btn(bank,x,()=>{note.textContent=j===1?'Верно. До четырёх ещё десять минут.':'Прибавь двадцать минут к 15:30.'},'choice'))
}
function rate(area,fn){
 const row=document.createElement('div');row.className='speech';area.append(row);
 [0,2,3,4].forEach(n=>btn(row,status[n],()=>fn(n)))
}
function say(area,t,id,record){
 page.classList.add('talk');
 const lead=document.createElement('div');lead.className='brief';
 lead.append(page.querySelector('small'),page.querySelector('h2'));
 lead.insertAdjacentHTML('beforeend','<ol>'+t.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol>');
 const visual=document.createElement('img');visual.src=media.url(s.c,'webp');visual.alt='';
 const top=document.createElement('div');top.className='scene';top.append(lead,visual);page.prepend(top);
 area.innerHTML='<details class="model"><summary>Посмотреть пример с пиньинем</summary><p lang="zh" class="verse">'+t.example+'</p><p class="pinyin">'+t.py+'</p></details><div class="assessment"><h3>Как получилось?</h3><details><summary>Учителю</summary><p>'+t.criteria+'</p></details></div>';
 const det=area.querySelector('.model');
 rate(area,n=>record(null,n===0&&(s.help[id]||det.open)?2:n));
 const row=area.querySelector('.speech');
 const signs=['M4 12l5 5L20 6','M12 6Q7 3 2 6V19Q7 16 12 19Q17 16 22 19V6Q17 3 12 6V19','M4 11a8 8 0 1 1 2 7M4 5v6h6','M5 12h14'];
 row.querySelectorAll('button').forEach((b,j)=>{
  b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+signs[j]+'"/></svg>');
 });
 function support(){
  if(det.open){s.help[id]=true;save()}
  row.firstChild.disabled=!!s.help[id];
  if(s.help[id])det.querySelector('summary').textContent='Пример с пиньинем (с опорой)';
 }
 support();det.ontoggle=support;
}
function writing(){
 page.className='solo writing';page.style.animation='none';
 page.innerHTML='<h2>Два слова по памяти</h2><p>Напиши пальцем или в тетради. Затем вместе с учителем сверь написание.</p><div class="pads"></div>';
 ['Покупать','Ждать'].forEach((word,j)=>{
  const wrap=document.createElement('div');$('.pads').append(wrap);
  wrap.innerHTML=word+'<canvas class="pad" aria-label="'+word+'" width="480" height="480"></canvas>';
  const c=wrap.querySelector('canvas'),ctx=c.getContext('2d'),lines=s.ink[j];
  function redraw(){
   ctx.clearRect(0,0,480,480);ctx.lineWidth=13;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#173f36';
   lines.forEach(line=>{ctx.beginPath();line.forEach(([x,y])=>ctx.lineTo(x,y));if(line.length===1)ctx.lineTo(line[0][0]+.1,line[0][1]);ctx.stroke()})
  }
  redraw();let id;
  function paint(e){
   if(id!==e.pointerId)return;
   const r=c.getBoundingClientRect();lines.at(-1).push([Math.round((e.clientX-r.left)*480/r.width),Math.round((e.clientY-r.top)*480/r.height)]);redraw()
  }
  if(!s.compare){
   c.onpointerdown=e=>{if(id!=null)return;id=e.pointerId;c.setPointerCapture(id);lines.push([]);paint(e)};
   c.onpointermove=paint;c.onlostpointercapture=c.onpointerup=c.onpointercancel=()=>{id=null;save()};
   btn(wrap,'Отменить черту',()=>{lines.pop();save();redraw()},'minor')
  }else wrap.insertAdjacentHTML('beforeend','<div class="sample" lang="zh">'+'买等'[j]+'</div>')
 });
 if(!s.compare)btn(page,'Показать образец',()=>{s.compare=true;save();render()},'btn');
 else{
  for(const [j,label] of ['买','等'].entries()){
   const row=document.createElement('div');row.className='row';row.insertAdjacentHTML('afterbegin','<span lang="zh">'+label+'</span>');page.append(row);
   rate(row,n=>{s.answers['w'+j]={level:n};save();render()});
   if(s.answers['w'+j])row.querySelectorAll('button').forEach(b=>b.classList.toggle('chosen',b.textContent===status[s.answers['w'+j].level]))
  }
  btn(page,'Итоги путешествия',()=>{s.finished=true;jump('report')},'btn','next')
 }
}
function summary(){
 const rows=journey.flatMap((d,c)=>d.tasks.map((t,k)=>({chapter:c,skill:t.skill,topic:t.topic,level:s.answers[c+'-'+k]?.level??4,example:t.example||d.lines[t.line]?.[0],next:t.next})));
 ['买','等'].forEach((w,j)=>rows.push({chapter:j?4:2,skill:'Письмо',topic:j?'Ждать 等':'Покупать 买',level:s.answers['w'+j]?.level??4,example:w,next:'Написать '+w+' по памяти и составить с ним фразу.'}));
 window.questReport(page,rows,s.ink,{home:()=>jump('cover'),review:c=>jump('film',c)})
}
const map=$('#map');
$('#menu').onclick=()=>{
 $('video')?.pause();const nav=$('nav');nav.replaceChildren();
 function link(label,k,c,lock=false){btn(nav,label,()=>{map.close();jump(k,c)}).disabled=lock}
 link('Обложка','cover',0);
 if(s.resume)link('Продолжить',...s.resume);
 journey.forEach((d,i)=>link((i+1)+'　'+d.name+(s.marks.includes(i)?'　✓':''),'film',i,i>0&&!s.marks.includes(i-1)));
 link('Письмо','write',4,s.marks.length<5);if(s.finished)link('Итоги','report',4);pack();map.showModal()
};
$('#restart').onclick=()=>{if(confirm('Удалить ответы и рисунки? Загруженные видео останутся.')){s=fresh();map.close();jump('cover')}};
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#full').hidden=true}};
document.onfullscreenchange=()=>{$('#full').ariaLabel=$('#full').title=document.fullscreenElement?'Свернуть':'На весь экран'};
media.restore().finally(()=>{restoring=false;render()});
})();
