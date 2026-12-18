const rain='winter/rain/';
const voices=['我在书店门口等你。外面下雪了！','你看，书里有一颗小星星！','送给你！我们一起走回去吧。'];
const tasks=[
 ['Где ждёт Сяоюй?',['У школы','У входа в книжный','В аптеке'],1,'门口 значит «у входа».','media/star/gate.mp3',voices[0]],
 ['Что происходит на улице?',['Идёт снег','Дует сильный ветер','Идёт дождь'],0,'外面下雪了。 На улице пошёл снег.','media/star/0.mp3',voices[0]],
 ['Где подруга нашла звёздочку?',['В рюкзаке','В кармане','В книге'],2,'书里 означает «в книге».','media/star/1.mp3',voices[1]],
 ['Как Сяоюй предлагает вернуться?',['На автобусе','На такси','Пешком вместе'],2,'一起走回去 значит «вместе пойти обратно пешком».','media/star/2.mp3',voices[2]],
 ['Сколько идти от школы до книжного?',['20 минут','30 минут','3 минуты'],0,'二十分钟 означает «двадцать минут».',rain+'cue0.mp3','我三点下课，到书店要二十分钟。'],
 ['Почему Ниннин задержится?',['Она ждёт учителя','Она покупает книгу','Ей нужно купить лекарство для бабушки'],2,'帮奶奶买药 значит «купить лекарство для бабушки».',rain+'s1.mp3','我得先去药店帮奶奶买药。三点半以前我到不了。我们在书店门口见，好吗？'],
 ['Когда будет сильный ветер?',['В среду','В пятницу','В воскресенье'],1,'周五 означает «пятница», 大风 означает «сильный ветер».',null,'周三下雪，周五有大风，周日晴。'],
 ['Где сейчас Сяоюй?',['В библиотеке','В классе','У ворот'],0,'不在 отрицает первое место.',null,'小雨现在不在教室，她在图书馆。'],
 ['Кто кого ждёт?',['Сяоюй ждёт бабушку','Они ждут учителя','Бабушка ждёт Сяоюй'],2,'奶奶 стоит перед 等 и называет того, кто ждёт.',null,'奶奶在校门口等小雨。'],
 ['Где учебник математики?',['На стуле','В рюкзаке','Рядом с рюкзаком'],1,'里面 значит «внутри».',null,'书包在椅子旁边，数学书在书包里面。'],
 ['Успеет ли Ниннин к 15:15?',['Да','Нет','Она уже пришла'],1,'Раньше 15:30 она добраться не сможет.',null,'宁宁说：“下午三点半以前我到不了。”'],
 ['Какая погода именно сегодня днём?',['Тепло','Пасмурно','Снежно'],0,'有时 значит «иногда». Сегодняшнюю погоду описывает второе предложение.',null,'这里冬天有时下雪，有时是阴天。今天白天很暖和。'],
 ['Как сказать «Когда идёт снег, я дома»?',['有时候','以前','的时候'],2,'下雪的时候，我在家。 Сначала называем событие, затем добавляем 的时候.',null,'下雪 ___，我在家。'],
 ['Еды слишком много. Как закончить фразу?',['到不了','吃不了','走回去'],1,'吃不了 означает «не смогу всё съесть».',null,'太多了，我 ___。'],
 ['Собери заказ на два билета до Тяньцзиня.',['我要买去天津两张的票。','我要买两张的去天津票。','我要买两张去天津的票。'],2,'两张 + 去天津 + 的 + 票。',null,'我要买 … 票。'],
 ['Напиши два знака по памяти.',null,null,'Сверьте оба знака. Если нужна была опора, отметьте это вместе с учителем.',null,'«Ясно» и «ветер»']
];

const $=q=>document.querySelector(q), main=$('main'), folder='media/star/';
const key='lera.winter.film.23.v3';
const fresh=()=>({page:'home',film:0,results:{},plays:{},hint:{},seen:['home'],ink:[[],[]],tiles:[],speech:[]});
let state=fresh(),sound,frame;
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}
 catch{$('#chapter').textContent='До закрытия вкладки'}
}
function btn(el,title,action,style=''){
 const b=document.createElement('button');b.className=style;b.textContent=title;b.onclick=action;el.append(b);return b
}
const labels=['Сама','После повтора','С подсказкой','Повторить'];
const chapters=[['home','Обложка'],['film','Кино'],[0,'Сюжет'],['studio','Репетиция'],['dub','Озвучка'],[4,'На слух'],[6,'Чтение'],[12,'Фразы'],[15,'Письмо'],[16,'Диалог'],[17,'Итоги']];
function jump(i){
 if(i!==15 && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches && !['film','dub'].includes(i) && !['film','dub'].includes(state.page)){document.startViewTransition(()=>enter(i));return}
 enter(i)
}
function enter(i){
 state.page=i;if(!state.seen.includes(i))state.seen.push(i);save();render()
}
function render(){
 cancelAnimationFrame(frame);sound?.pause();sound=null;
 const i=state.page,cinema=i==='film'||i==='dub';
 document.body.className=i==='home'?'cover':cinema?'cinema':'';
 const title=chapters.find(([k])=>k===i)?.[1];
 $('#chapter').textContent=i==='home'?'23 декабря':typeof i==='number'&&i<16?
 (i<4?'Сюжет':i<6?'На слух':i<12?'Чтение':i<15?'Фразы':'Письмо')+' · '+(i+1)+' / 16':title;
 $('#track i').style.transform='scaleX('+Object.keys(state.results).length/16+')';
 main.replaceChildren();window.scrollTo(0,0);main.focus({preventScroll:true});
 const page=document.createElement('section');main.append(page);page.className='desk';
 if(i==='home'){
  page.className='title';page.innerHTML='<div class="kicker">Зимняя история · 小星星</div><h1>Звезда<br> <em>между</em><br> страницами</h1><p>Лера, посмотри историю двух подруг. А потом стань голосом одной из них.</p>';
  btn(page,'Смотреть фильм',()=>jump('film'),'cta');
  const snow=document.createElement('canvas');snow.id='snow';snow.setAttribute('aria-hidden','true');main.prepend(snow);
  let c=snow.getContext('2d'),s=Array.from({length:112},()=>[Math.random(),Math.random(),Math.random()+.4]);
  function draw(t){snow.width=innerWidth;snow.height=innerHeight;for(let [x,y,z] of s){
   c.fillStyle='rgba(255,255,248,'+(.45*z)+')';c.beginPath();c.arc(x*innerWidth+16*Math.sin(t*.0007+y*13),(y*innerHeight+t*.028*z)%innerHeight,z*1.6,0,7);c.fill()
  }frame=requestAnimationFrame(draw)}
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)draw(0);return
 }
 if(cinema)return player(page,i==='dub')
 if(i==='studio')return studio(page)
 if(i===16)return speaking(page)
 if(i===17)return report(page)
 question(page,i)
}
const script=[
 [2.21,4.05,'我在书店门口等你。','Wǒ zài shūdiàn ménkǒu děng nǐ.','Жду тебя у входа в книжный.',true],
 [4.05,5.92,'外面下雪了！','Wàimian xià xuě le!','На улице пошёл снег!',true],
 [6.89,9.52,'你看，书里有一颗小星星！','Nǐ kàn, shū li yǒu yì kē xiǎo xīngxing!','Смотри, в книге звёздочка!',false],
 [11.19,12.31,'送给你！','Sòng gěi nǐ!','Дарю тебе!',false],
 [12.37,14.61,'我们一起走回去吧。','Wǒmen yìqǐ zǒu huíqu ba.','Давай вместе вернёмся пешком.',true]
];
function player(page,dub){
 page.className='theater';
 page.innerHTML='<div class="screen"><video playsinline preload="auto" poster="'+folder+'street.webp" aria-label="Звезда между страницами"></video><div class="caption" hidden></div><div class="overlay" hidden></div></div><div class="tools"></div>';
 const v=$('video'),tools=$('.tools'),cap=$('.caption'),overlay=$('.overlay');
 sound=v;v.src=folder+(dub?'role':'star')+'.mp4?v=2';
 let ended=false,bad=false;
 const toggle=btn(tools,'Пауза',()=>{if(v.paused)start();else v.pause()});
 btn(overlay,'Смотреть',start,'cta');
 const time=document.createElement('small');tools.append(time);
 if(dub){
  v.playbackRate=.85;
  const speed=btn(tools,'Медленно',()=>{v.playbackRate=v.playbackRate===1?.85:1;speed.textContent=v.playbackRate===1?'Обычный темп':'Медленно'});
  btn(tools,'К репликам',()=>jump('studio'))
 }
 const next=btn(tools,dub?'Дальше':'К вопросам',()=>jump(dub?4:0),'cta');
 next.hidden=!(dub||state.film);
 function start(){
  if(ended){ended=false;v.currentTime=0}
  v.play().catch(()=>{if(!bad)overlay.hidden=false})
 }
 v.onclick=toggle.onclick;
 v.onwaiting=()=>{time.textContent='Загружаем…'};
 v.onplaying=()=>{time.textContent=''};
 v.onstalled=()=>{if(v.readyState<3)time.textContent='Загружаем…'};
 v.onplay=()=>{if(!v.isConnected)return;overlay.hidden=true;toggle.textContent='Пауза';$('.screen').classList.add('playing')};
 v.onpause=()=>{toggle.textContent='Продолжить';page.firstChild.classList.remove('playing')};
 v.onended=()=>{
  ended=true;toggle.textContent='Ещё раз';next.hidden=false;
  if(!dub)state.film++;save()
 };
 v.onerror=()=>{
  bad=true;overlay.hidden=false;overlay.replaceChildren('Не удалось открыть видео.');
  btn(overlay,'Загрузить снова',()=>jump(state.page),'cta');next.hidden=false;toggle.hidden=true;
 };
 function sync(){
  if(!v.isConnected)return;
  const t=v.currentTime;if(v.readyState>=3||v.ended)time.textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:19';
  if(dub){
   const line=script.find(([a,b])=>t>=a-.76&&t<b+.12);
   cap.hidden=!line;
   if(line){
    const [a,b,zh,,,mine]=line,p=Math.max(0,Math.min(1,(t-a)/(b-a))),j=Math.ceil(p*zh.length);
    cap.innerHTML='<span>'+(mine?(t<a?'Приготовься…':'Твоя реплика'):'Ниннин')+'</span><strong lang="zh"><i>'+zh.slice(0,j)+'</i>'+zh.slice(j)+'</strong><b style="width:'+100*p+'%"></b>'
   }
  }
  frame=requestAnimationFrame(sync)
 }
 sync();start()
}
function listen(b,src,onDone,from=0,to=Infinity){
 if(sound){sound.pause();sound.release?.()}
 const a=new Audio(src),old=b.textContent;sound=a;b.disabled=true;b.textContent='Слушаем…';
 let stopped=false;
 function finish(ok){
  if(stopped)return;stopped=true;a.pause();b.disabled=false;b.textContent=old;
  if(ok)onDone?.();else if(ok===false)b.textContent='Повторить загрузку'
 }
 a.release=()=>finish();a.onended=()=>finish(true);a.onerror=()=>finish(false);
 a.ontimeupdate=()=>{if(a.currentTime>=to)finish(true)};
 if(from)a.currentTime=from;
 a.play().catch(()=>finish(false))
}
function studio(page){
 page.className='rehearsal';
 page.innerHTML='<div class="kicker">Студия озвучки</div><h2>Ты играешь Сяоюй</h2><p>Выбери реплику. Фильм остановится, чтобы ты успела её повторить.</p><div class="reel"><video playsinline preload="auto" poster="'+folder+'3.webp" aria-label="Репетиция по фразам"></video><div class="transcript"></div></div><div class="row"><small>В следующем показе говори за Сяоюй вслух. Ниннин ответит сама.</small></div>';
 const v=$('video');sound=v;v.src=folder+'star.mp4?v=2';v.playbackRate=.85;
 let active=0, fallback;
 v.onloadedmetadata=()=>{if(v.paused)v.currentTime=script[active][0]};
 const rows=script.map(([a,b,zh,py,ru,mine],k)=>{
  const row=btn($('.transcript'),'',()=>play(k),'cue');
  row.setAttribute('aria-expanded',k===0);
  row.innerHTML='<small>'+(mine?'Сяоюй · ты':'Ниннин')+'</small><span lang="zh">'+zh+'</span><span class="meaning">'+py+'<br>'+ru+'</span>';
  return row
 });
 function play(k){
  active=k;cancelAnimationFrame(frame);fallback?.pause();
  rows.forEach((row,n)=>row.setAttribute('aria-expanded',n===k));
  const [a,b]=script[k];
  function audioOnly(){
   const i=k<2?0:k===2?1:2;
   fallback=new Audio(folder+i+'.mp3');fallback.currentTime=Math.max(0,a-[2.25,6.96,11.25][i]);fallback.playbackRate=.85;
   fallback.play().catch(()=>{});sound=fallback;
   const until=b-[2.25,6.96,11.25][i];
   const stop=()=>{if(fallback.currentTime>=until)fallback.pause();else if(v.isConnected)frame=requestAnimationFrame(stop)};stop()
  }
  if(v.error)return audioOnly();
  v.currentTime=a;
  v.play().catch(()=>{if(v.isConnected&&active===k)audioOnly()});
  const stop=()=>{if(v.currentTime>=b)v.pause();else if(v.isConnected)frame=requestAnimationFrame(stop)};
  stop()
 }
 v.onclick=()=>play(active);
 btn($('.rehearsal .row'),'Озвучить фильм',()=>jump('dub'),'cta')
}
const reading=[
 ['周三|下雪，|周五|有|大风，|周日|晴。',[2,4],'大风 dàfēng · сильный ветер'],
 ['小雨|现在|不在|教室，|她|在|图书馆。',[2,6],'教室 jiàoshì · класс'],
 ['奶奶|在|校门口|等|小雨。',[0,3,4],'等 děng · ждать'],
 ['书包|在|椅子|旁边，|数学书|在|书包|里面。',[4,6,7],'旁边 pángbiān · рядом'],
 ['宁宁说：|“下午|三点半|以前|我|到不了。”',[2,3,5],'以前 yǐqián · до'],
 ['这里|冬天|有时|下雪，|有时|是|阴天。|今天|白天|很|暖和。',[7,8,10],'白天 báitiān · днём']
];
function question(page,i){
 const [prompt,options,answer,explain,src,phrase]=tasks[i],r=state.results[i];
 let box=page;
 if(i>=6&&i<12)page.classList.add('reader');
 if(src){
  page.className='split';
  const shot=[3,3,8,13,'street','street'][i];
  page.innerHTML='<div class="picture"><img alt="" src="'+folder+shot+'.webp" style="object-position:'+['62%','62%','49%','50%','50%','50%'][i]+'"></div><div class="sheet"></div>';box=$('.sheet')
 }
 box.innerHTML='<div class="kicker">'+(i<4?'По фильму':i<6?'Голосовое сообщение':i<12?'Прочитай без пиньиня':i<15?'Собери фразу':'Чистая страница')+'</div><h2>'+prompt+'</h2><div class="block"></div><div class="opts"></div>';
 const block=$('.block'),opts=$('.opts');
 const record=(pick,level)=>{state.results[i]={pick,level:level??(pick!==answer?3:state.hint[i]?2:(state.replayed?.[i]||state.plays[i]>(i<4&&state.film?0:1)||i<4&&state.film>1)?1:0)};save();render()};
 function hint(text){
  if(state.hint[i])block.insertAdjacentHTML('beforeend','<p>'+text+'</p>');
  else if(!r)btn(block,src?'Показать текст':'Подсказка к слову',()=>{state.hint[i]=true;save();render()},'minor')
 }
 if(src){
  const done=()=>{if(!r){state.plays[i]=(state.plays[i]||0)+1;save()}play.textContent='Послушать ещё раз';opts.hidden=false};
  const play=btn($('.picture'),(state.plays[i]||i<4&&state.film)?'Послушать ещё раз':'Послушать',()=>{
   if(!r && (state.plays[i] || (i<4&&state.film))){state.replayed??={};state.replayed[i]=true;save()}
   listen(play,src,done);
   sound.addEventListener('error',()=>{if(state.hint[i]||state.plays[i]||i<4&&state.film)opts.hidden=false},{once:true})
  },'radio');
  opts.hidden=!(r||state.hint[i]||state.plays[i]||i<4&&state.film);
  const zh=i===0?script[0][2]:phrase;
  if(r)block.innerHTML='<div lang="zh" class="verse">'+zh+'</div>';else hint('<span lang="zh" style="font-size:1.55rem">'+zh+'</span>')
 }else if(i<14){
  const [chunks,highlight,clue]=reading[i-6]||[r?phrase.replace(' ___','|'+options[answer]+'|'):phrase,[1]];
  block.innerHTML='<div lang="zh" class="verse">'+chunks.split('|').map((word,j)=>'<span style="animation-delay:'+(r?0:j*.105)+'s" class="'+(r&&highlight.includes(j)?'evidence':'')+'">'+word+'</span>').join('')+'</div>';
  if(clue)hint(clue)
 }
 if(i<14){
  options.forEach((v,j)=>{
   const b=btn(opts,v,()=>record(j),'opt');b.dataset.key='АБВ'[j];if(i>=12)b.lang='zh';
   b.style.animationDelay=j*.06+'s';
   if(r){b.disabled=true;if(j===answer)b.classList.add('good');else if(j===r.pick)b.classList.add('miss')}
  })
 }else if(i===14)order(block,record,r);
 else writing(block,record,r);
 if(r){
  const msg=document.createElement('p');msg.className='feedback';msg.role='status';msg.textContent=(r.level===3?'Разберём вместе. ':'')+(i===15?labels[r.level]:explain);box.append(msg);
  btn(box,i===3?'В студию озвучки':i===15?'К диалогу':'Дальше',()=>jump(i===3?'studio':i+1),'cta')
 }
}
function order(block,record,r){
 const pieces=['去天津','票','我要','的','买','两张'],selected=state.tiles;
 if(r){
  block.innerHTML='<div class="verse" lang="zh">'+selected.map(j=>pieces[j]).join('')+'。</div>'+(r.level===3?'<p lang="zh">我要买两张去天津的票。</p>':'');return
 }
 block.innerHTML='<p>Нажимай на слова по порядку. Чтобы убрать слово, нажми на него ещё раз.</p><div class="row slot"></div><div class="row bank"></div>';
 const check=btn(block,'Проверить',()=>record(selected.join()==='2,4,5,0,3,1'?2:-1),'cta');
 function draw(){
  save();$('.slot').replaceChildren();$('.bank').replaceChildren();
  selected.forEach((j,k)=>btn($('.slot'),pieces[j],()=>{selected.splice(k,1);draw()},'tile'));
  pieces.forEach((v,j)=>{if(!selected.includes(j))btn($('.bank'),v,()=>{selected.push(j);draw()},'tile')});
  check.disabled=selected.length!==pieces.length
 }
 draw()
}
function writing(block,record,r){
 block.closest("section").classList.add("handwriting");
 block.innerHTML='<p>Пиши прямо здесь или в тетради. Затем сверь с образцом вместе с учителем.</p><div class="draw"></div>';
 for(const [j,label] of ['Ясно','Ветер'].entries()){
  const wrap=document.createElement('div');wrap.innerHTML=label+'<canvas class="pad" aria-label="'+label+'" width="480" height="480"></canvas>';$('.draw').append(wrap);
  const c=wrap.querySelector('canvas'),ctx=c.getContext('2d'),lines=state.ink[j];
  function redraw(){
   ctx.clearRect(0,0,480,480);ctx.lineWidth=13;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#173f36';
   lines.forEach(line=>{if(line.length===1){ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(...line[0],6,0,Math.PI*2);ctx.fill();return}ctx.beginPath();line.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke()})
  }
  redraw();let id;
  function paint(e){
   if(id!==e.pointerId)return;
   let rect=c.getBoundingClientRect();lines.at(-1).push([Math.round((e.clientX-rect.x)*480/rect.width),Math.round((e.clientY-rect.y)*480/rect.height)]);redraw()
  }
  if(!r&&!state.compare){
   c.onpointerdown=e=>{if(id!=null)return;id=e.pointerId;c.setPointerCapture(id);lines.push([]);paint(e)};
   c.onpointermove=paint;
   function finishStroke(e){if(id===e.pointerId){id=null;save()}}
   c.onpointerup=e=>{paint(e);finishStroke(e)};
   c.onpointercancel=c.onlostpointercapture=finishStroke;
   btn(wrap,'Отменить черту',()=>{lines.pop();save();redraw()},'minor')
  }else wrap.insertAdjacentHTML('beforeend','<div class="sample" lang="zh">'+'晴风'[j]+'</div>')
 }
 if(!r&&!state.compare)btn(block,'Сверить с образцом',()=>{state.compare=true;save();render()},'cta');
 else if(!r){const row=document.createElement('div');row.className='row';block.append(row);for(const n of [0,2,3])btn(row,labels[n],()=>record(null,n),'roleMark')}
}

const skills=['Назвать место и время встречи','Объяснить, почему не успеваешь','Предложить другой вариант'];
function speaking(page){
 page.innerHTML='<div class="kicker">Сцена без сценария</div><h2>Планы изменились</h2><p>Ты выходишь из школы. Послушай Ниннин и договорись с ней о встрече. Скажи, где и во сколько вы увидитесь.</p>';
 const play=btn(page,'Послушать Ниннин',()=>listen(play,rain+'s1.mp3'),'radio');
 page.insertAdjacentHTML('beforeend','<p>А теперь представь, что из-за снега ты не успеваешь к четырём. Объясни почему и предложи новое время.</p><details><summary>Начало ответа</summary><p lang="zh" class="verse">因为……，所以四点以前我到不了。我们……见吧。</p></details><div class="kicker">Оцените вместе с учителем</div>');
 skills.forEach((v,j)=>{
  let row=document.createElement('div');row.className='row';row.append(v);page.append(row);
  for(const n of [0,2,3]){
   const b=btn(row,labels[n],()=>{state.speech[j]=n;save();render()},'roleMark');b.classList.toggle('chosen',state.speech[j]===n);b.setAttribute('aria-pressed',state.speech[j]===n)
  }
 });
 btn(page,'Итоги урока',()=>jump(17),'cta')
}
function report(page){
 page.className='report';
 page.innerHTML='<div class="kicker">23 декабря 2026 · Лера 莉拉</div><h2>Мой китайский этой зимой</h2><p>Диагностика по пройденным темам. В первых четырёх заданиях помогал видеоряд. Два голосовых сообщения звучали без сюжетных подсказок.</p>';
 const table=document.createElement('table');page.append(table);
 table.innerHTML='<thead><tr><th>Навык</th>'+labels.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead>';
 const scores=tasks.map((_,j)=>state.results[j]?.level);
 for(let [name,start,end] of [['Сюжет',0,4],['На слух',4,6],['Чтение',6,12],['Фразы',12,15],['Письмо',15,16]]){
  table.insertAdjacentHTML('beforeend','<tr><th scope="row">'+name+'</th>'+labels.map((_,k)=>'<td>'+ (scores.slice(start,end).filter(n=>n===k).length||'—')+'</td>').join('')+'</tr>')
 }
 const topics=['место встречи','снег','где лежит предмет','как вернуться домой','время в пути','зачем идти в аптеку','дни недели','класс и библиотека','кто кого ждёт','внутри и рядом','время с 以前','погода днём','的时候','吃不了','порядок слов в заказе билетов','письмо 晴 и 风'];
 const add=(name,values)=>{if(values.length)page.insertAdjacentHTML('beforeend','<p><strong>'+name+'</strong><br>'+values.join(' · ')+'</p>')};
 add('Получилось сразу',topics.filter((_,k)=>scores[k]===0));
 add('Получилось после повтора',topics.filter((_,k)=>scores[k]===1));
 add('Получилось с подсказкой',topics.filter((_,k)=>scores[k]===2));
 add('Разберём ещё раз',topics.filter((_,k)=>scores[k]===3));
 add('Разговор без сценария',skills.map((s,k)=>s+' — '+(labels[state.speech[k]]||'не оценивали')));
 const review=[...topics,...skills].map((s,k)=>[s,[...scores,...state.speech][k]]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3);
 add('Следующий шаг',review.length?review.map(x=>x[0]):['Составить свой диалог о встрече и понять ответ без картинки']);
 if(state.ink.some(lines=>lines.length)){
  const sample=document.createElement('div');sample.className='sampleRow';
  sample.innerHTML='<strong>Письмо на занятии</strong>';
  state.ink.forEach((lines,k)=>{
   if(!lines.length)return;
   const picture=document.createElementNS('http://www.w3.org/2000/svg','svg');
   picture.setAttribute('viewBox','0 0 480 480');picture.setAttribute('aria-label',k?'Ветер':'Ясно');
   for(const points of lines){
    const stroke=document.createElementNS(picture.namespaceURI,'polyline');
    stroke.setAttribute('points',points.map(p=>p.join(',')).join(' '));picture.append(stroke)
   }
   sample.append(picture)
  });page.append(sample)
 }
 page.insertAdjacentHTML('beforeend','<small>Оценка относится к заданиям этого урока и не предсказывает балл HSK 2. Письмо и устную речь оцениваем вместе с учителем.</small>');
 btn(page,'Печать или PDF',()=>window.print(),'cta')
}
$('#menu').onclick=()=>{
 const nav=$('nav');nav.replaceChildren();
 nav.innerHTML='<details class="guide"><summary>Учителю · план на 60 минут</summary><p><b>0–7 мин.</b> Обсудите домашнее задание. Попросите Леру назвать погоду за окном и прочитать одну трудную фразу.</p><p lang="zh">今天天气怎么样？你喜欢冬天吗？为什么？</p><p><b>7–16 мин.</b> Посмотрите фильм один раз. После четырёх вопросов спросите, что Лера услышала, а что поняла по картинке.</p><p><b>16–25 мин.</b> Повторите реплики. Включите озвучку и дайте Лере сыграть Сяоюй. Обменяйтесь ролями.</p><p><b>25–32 мин.</b> Два голосовых сообщения. Перед повтором попросите назвать знакомые слова.</p><p><b>32–43 мин.</b> Чтение. Попросите показать слова, которые доказывают ответ, до выбора варианта.</p><p><b>43–52 мин.</b> Три фразы и письмо. Если экран у учителя, Лера пишет в тетради.</p><p><b>52–60 мин.</b> Разыграйте встречу с изменённым временем. Отметьте устные навыки и сохраните итог в PDF.</p></details>';
 for(const [k,name] of chapters){
  const b=btn(nav,name,()=>{$('dialog').close();jump(k)});b.disabled=!state.seen.includes(k)
 }
 if(state.page!==state.seen.at(-1))btn(nav,'Продолжить с последнего шага',()=>{$('dialog').close();jump(state.seen.at(-1))});
 $('dialog').showModal()
};
$('#restart').onclick=()=>{if(confirm('Удалить ответы и рисунки и начать с обложки?')){state=fresh();$('dialog').close();jump('home')}};
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#full').hidden=true}};
document.onfullscreenchange=()=>{$('#full').ariaLabel=$('#full').title=document.fullscreenElement?'Свернуть':'На весь экран'};
render()
