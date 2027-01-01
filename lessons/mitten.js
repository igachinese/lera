(() => {
'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const main=$('main'), menu=$('dialog'), track=$('#track div'), motion=matchMedia('(prefers-reduced-motion: reduce)');
const KEY='lera.mitten.20270106.1', offline=window.mittenData, mem={}, clip=new Audio();
const bank=[...['cover','friends','lin','jie','both','glove','bag','gate','fruit'].map(i=>i+'.webp'), ...rinkCues.text.map((_,i)=>i+'.mp3'),...rinkCues.scenes.flatMap((_,i)=>['scene'+i+'.mp4','scene'+i+'-dub.mp4'])];
const revised=new Set(['glove.webp','scene2.mp4','scene2-dub.mp4']);
const file=f=>'media/mitten/'+f+(revised.has(f)?'?v=2':'?v=1'), url=f=>offline?.[f]||mem[f]||file(f);
let s={}, t={}, rink, toastTimer, capRAF, snowRAF, busy=false, ready=!!offline, label=offline?'Все материалы на устройстве':'Загрузить всё для урока';
try{s=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const steps=[
 ['Зимние каникулы',1,'Поздоровайтесь. Сегодня среда, 6 января. Спроси 今天星期几？现在几点？ Какая погода за окном?'],
 ['Новое знакомство',4,'Сяоюй и Ниннин передают привет. Сначала без текста. Кто представился? Что случилось? На второй попытке можно открыть реплики.'],
 ['Первая попытка',5,'Покажи варежку. Дай 8–10 секунд на ответ без образца. В роли Линь скажи 是我的。Подойдёт и одно слово. Запиши только то, что прозвучало.'],
 ['Что случилось?',5,'丢 — потерять. 手套 — перчатки или варежки. 只 знакомо по животным, а здесь это одна вещь из пары. Спрячь предмет и поменяйтесь ролями.'],
 ['Чья вещь?',5,'Сравните 这是小林。и 这是小林的。Покажи свою ручку и спроси 这是谁的笔？ Предложи Лере задать тот же вопрос про другую вещь.'],
 ['Встреча на льду',4,'Сначала два вопроса на слух. Затем озвучьте Линь. Ацзе задаёт вопрос про цвет. В третьем прогоне Лера меняет цвет и время.'],
 ['По дороге на каток',4,'Дай Лере отдельно узнать на слух транспорт и спросить цену. Пусть сама скажет 两根香蕉。Поменяй цену на пять юаней за штуку.'],
 ['Каток в Пекине',6,'Перед первой командой накрой картинку или попроси Леру закрыть глаза. Сначала повторить маршрут устно. У ворот посмотрите на обе лавочки. Проверь 右边 и 往右拐.'],
 ['Две записки',4,'Первое чтение без пиньиня. Сравните 我在找 и 我找到了. Во второй паре поменяйте 我 и 你.'],
 ['Собери вопрос',4,'Сначала попроси произнести вопрос, потом соберите его. Поменяйте варежку на книгу. Допустимо 这只手套是谁的？'],
 ['Записка от руки',3,'Лера пишет 手 и 的 пальцем или на бумаге. Можно закрыть образец и повторить. Не ставим оценку автоматически.'],
 ['Снова на катке',5,'В точности та же задача. Ответь за Линь 是我的。Сначала без примера. После подсказки сверни её и дайте второй шанс.'],
 ['Пара нашлась',3,'Послушайте развязку. Озвучьте Линь. Замените благодарность своим новогодним пожеланием.'],
 ['Кто забыл рюкзак?',4,'Не давай готовый ответ. Включи сообщение и спроси 这是谁的书包？ Сыграй Ацзе. Если трудно, меняйте только предмет. Для сильного ответа добавь время и место.'],
 ['Наша открытка',3,'Сравните слова Леры из двух попыток. Какие фразы ей хочется забрать с собой? Если нужно, допиши своё наблюдение и сохрани открытку.']
];
// Word spacing matches the Mandarin recording and lets the captions follow a whole word.
const sentences=[
 ['你好， 我 叫 小林。','Nǐhǎo wǒ jiào Xiǎolín','Привет, меня зовут Линь.','叫 ставим перед именем. Так Линь представляется друзьям.'],
 ['我 丢 了 一 只 手套。','Wǒ diū le yì zhī shǒutào','Я потеряла одну варежку.','丢 — потерять. 了 показывает, что это уже случилось.'],
 ['你 能 帮忙 吗？','Nǐ néng bāngmáng ma','Ты можешь помочь?','能…吗 — вежливая просьба. 帮忙 — помочь.'],
 ['红色 的。','Hóngsè de','Красная.','О вещи уже говорили. После цвета можно оставить только 的.'],
 ['我 在 找 手套。','Wǒ zài zhǎo shǒutào','Я ищу варежку.','在 перед действием показывает, что оно происходит сейчас.'],
 ['是 我 的， 谢谢 你！','Shì wǒ de xièxie nǐ','Моя, спасибо тебе!','我的 — моя вещь. Называть её второй раз не нужно.'],
 ['我们 十 点 半 在 门口 见 吧！','Wǒmen shí diǎn bàn zài ménkǒu jiàn ba','Давай встретимся в половине одиннадцатого у входа!','Сначала время, потом место с 在. 吧 делает предложение мягче.'],
 ['我 在 门口 等 你。','Wǒ zài ménkǒu děng nǐ','Я жду тебя у входа.','在门口 говорит, где ждёшь. 等你 — жду тебя.'],
 ['我 的 书包 是 蓝色 的。','Wǒ de shūbāo shì lánsè de','Мой рюкзак синий.','Первое 的 обозначает хозяина, последнее входит в описание цвета.'],
 ['不 是 我 的， 是 阿杰 的。','Bú shì wǒ de shì Ājié de','Не моя вещь, это вещь Ацзе.','Перед четвёртым тоном 不 читается вторым тоном.'],
 ['新年 快乐！','Xīnnián kuàilè','С Новым годом!','Ответь теми же словами.'],
 ['你 是 怎么 来 的？','Nǐ shì zěnme lái de','Как ты сюда добралась?','Здесь спрашиваем, каким способом ты уже добралась.'],
 ['我 坐 地铁 来 的。','Wǒ zuò dìtiě lái de','Я приехала на метро.','坐地铁 — ехать на метро. Вместо 地铁 можно подставить 公共汽车, автобус.'],
 ['一 只 手套。','Yì zhī shǒutào','Одна варежка.','手套 означает и перчатки, и варежки. Здесь 只 помогает посчитать одну вещь из пары.'],
 ['我 找到 了！','Wǒ zhǎodào le','Я нашла!','У 找 появился результат 到.'],
 ['是 小林 的。','Shì Xiǎolín de','Это вещь Линь.','小林 — имя, 小林的 — то, что принадлежит Линь.'],
 ['这 只 手套 是 你 的 吗？','Zhè zhī shǒutào shì nǐ de ma','Эта варежка твоя?','Перед 只 ставим 这, чтобы указать на одну варежку.'],
 ['你好， 我 叫 阿杰。','Nǐhǎo wǒ jiào Ājié','Привет, меня зовут Ацзе.','А теперь представься сама.'],
 ['你 的 手套 是 什么 颜色 的？','Nǐ de shǒutào shì shénme yánsè de','Какого цвета твоя варежка?','В ответе вместо 什么颜色 назови цвет.'],
 ['这 是 谁 的 手套？','Zhè shì shéi de shǒutào','Чья это варежка?','谁 — кто? 谁的 — чей, чья, чьё? Замени 谁 на имя.'],
 ['你 在 哪儿 等 我？','Nǐ zài nǎr děng wǒ','Где ты меня ждёшь?','В ответе вместо 哪儿 назови место и поменяй 我 и 你.'],
 ['一直 走， 到 门口 往 右 拐。','Yìzhí zǒu dào ménkǒu wǎng yòu guǎi','Иди прямо, у входа поверни направо.','右边 — справа. 往右拐 — поверни направо.'],
 ['我 找到 手套 了！','Wǒ zhǎodào shǒutào le','Я нашёл варежку!','找到 — найти. Поиски закончились.'],
 ['这 只 红 手套 是 小林 的。','Zhè zhī hóng shǒutào shì Xiǎolín de','Эта красная варежка принадлежит Линь.','Имя с 的 отвечает на вопрос «чья?».'],
 ['小林， 这 是 你 的 吗？','Xiǎolín zhè shì nǐ de ma','Линь, это твоё?','Если показываешь на вещь, её название можно опустить.'],
 ['这 是 你 的 书包 吗？','Zhè shì nǐ de shūbāo ma','Это твой рюкзак?','Уточняем у владельца. В конце нужен вопросительный знак и 吗.'],
 ['我 丢 了 一 个 蓝色 的 书包。','Wǒ diū le yí ge lánsè de shūbāo','Я потерял синий рюкзак.','Цвет стоит перед названием предмета.'],
 ['十一 点 在 书店 门口 见 吧！','Shíyī diǎn zài shūdiàn ménkǒu jiàn ba','Встретимся в одиннадцать у входа в книжный!','书店门口 — вход в книжный.'],
 ['我们 一起 去 吧！','Wǒmen yìqǐ qù ba','Пойдём вместе!','一起 — вместе. Предложи свой вариант.'],
 ['新年 快乐！','Xīnnián kuàilè','С Новым годом!','Теперь поздравь подругу.'],
 ['两 根 香蕉 多少 钱？','Liǎng gēn xiāngjiāo duōshao qián','Сколько стоят два банана?','Перед счётным словом берём 两. Для банана уже знакомо 根.'],
 ['我 十 点 半 在 门口 等 你。','Wǒ shí diǎn bàn zài ménkǒu děng nǐ','В половине одиннадцатого я жду тебя у входа.','Кто, когда, где, что делает, кого ждёт.'],
 ['新年 快乐！','Xīnnián kuàilè','С Новым годом!','Ниннин и Сяоюй знакомят тебя с Линь.']
];
const esc=v=>String(v??'').replace(/[<>"&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;','&':'&amp;'}[k]));
const symbols={play:'M7 4L20 12 7 20Z',pause:'M8 5V19M16 5V19',next:'M4 12H20M13 5L20 12 13 19',back:'M20 12H4M11 5L4 12 11 19',sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',again:'M3 9H9M3 9V3M4 8A9 9 0 1 1 4 16',up:'M12 20V4M5 11L12 4 19 11',left:'M20 20V12Q20 8 16 8H4M10 2L4 8 10 14',right:'M4 20V12Q4 8 8 8H20M14 2L20 8 14 14'};
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbols[k]+'"/></svg>';
const btn=(a,txt,c='',props='')=>'<button data-act="'+a+'" class="'+c+'" '+props+'>'+txt+'</button>';
const act=(txt='Дальше',a='next')=>'<div class="actions">'+btn(a,txt+ico('next'),'go')+'</div>';
const title=(h,p='')=>'<h1>'+h+'</h1>'+(p?'<p>'+p+'</p>':'');
const hint=(h,p)=>'<details data-help><summary>'+h+'</summary>'+p+'</details>';
const say=(n,label='Слушать')=>btn('play:'+n,ico('sound')+label);
const sample=(n,py=true)=>'<div class="study"><div class="phrase">'+btn('play:'+n,parts(n),'words'+(py?'':' noPy'))+btn('slow:'+n,'0,75×','speed','aria-label="Послушать медленнее"')+'</div>'+hint('Перевод и разбор','<p>'+sentences[n][2]+'</p><p>'+sentences[n][3]+'</p>')+'</div>';
const help=(title,...ids)=>hint(title,ids.map(n=>sample(n)).join(''));
const note='<div class="note" role="status"></div>';
const msg=v=>{if($('.note'))$('.note').textContent=v};
const mark=(id,val=true)=>{s.done??={};s.done[id]=val;save()};
const img=(n,alt='')=>'<img alt="'+alt+'" src="'+url(n+'.webp')+'">';
const view=(art,body,c='')=>{main.innerHTML='<article class="spread '+c+'"><figure>'+art+'</figure><section>'+body+'</section></article>'};
const loading=()=>btn('ready',label,'link',ready||busy?'disabled':'');
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{notify('Продолжай в этой вкладке. Браузер не сохраняет ответы.')}};
const choices=(list,pick='pick',z=false)=>'<div class="choices '+(list.some(v=>v.length>14)?'column':'')+'">'+list.map((v,n)=>btn(pick+':'+n,v,'',(z?'lang="zh-CN" ':'')+'aria-pressed="false"')).join('')+'</div>';
function notify(m){const el=$('#status');el.textContent=m;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.textContent='',3600)}
function updateLabel(m){label=m;all('[data-act=ready]').forEach(b=>{b.textContent=m;b.disabled=ready||busy})}
async function preload(){
 if(ready||busy)return;
 busy=true;const queue=bank.filter(x=>!mem[x]);const update=()=>updateLabel('Загружено '+Object.keys(mem).length+' из '+bank.length);update();
 async function load(){while(queue.length){
  const f=queue.shift();
  try{const r=await fetch(file(f),{signal:window.AbortSignal?.timeout?.(110000)});if(r.status===200){const b=await r.blob();if(b.size>500&&/^(image|audio|video)\//.test(b.type))mem[f]=URL.createObjectURL(b)}}catch{}
  update()
 }}
 const fonts=document.fonts?Promise.all(['500 23px Lantern','600 21px Playfair','500 18px Manrope'].map(name=>document.fonts.load(name))).then(()=>true,()=>false):Promise.resolve(true);
 await Promise.all([load(),load(),load(),load()]);
 const typeReady=await fonts;
 busy=false;ready=typeReady&&bank.every(f=>mem[f]);updateLabel(ready?'Все сцены загружены':'Догрузить оставшиеся сцены');
 notify(ready?'Теперь можно заниматься без сети в этой вкладке.':'Загружена часть урока. Проверь сеть и догрузи сцены.')
}
function parts(id){
 let k=0;
 return sentences[id][0].split(' ').map((word,i)=>{
  const at=rinkCues.words[id][k]??0;k+=word.replace(/[，。！？]/g,'').length;
  return '<span class="piece" data-at="'+at+'"><small>'+sentences[id][1].split(' ')[i]+'</small><span lang="zh-CN">'+word+'</span></span>'
 }).join('')
}
function paint(el,time){
 let chosen;for(const w of el.querySelectorAll('.piece'))if(+w.dataset.at<=time)chosen=w;
 if(chosen!==el.querySelector('.hot')){el.querySelector('.hot')?.classList.remove('hot');chosen?.classList.add('hot')}
}
function stop(){
 clip.pause();clip.onended=null;clip.ontimeupdate=null;clip.onerror=null;
 $('video')?.pause();cancelAnimationFrame(capRAF);
 all('.on,.hot').forEach(e=>e.classList.remove('on','hot'))
}
function listen(id,node,slow=false,after){
 stop();const here=t, target=node?.closest('.phrase')?.querySelector('.words')||node;
 clip.src=url(id+'.mp3');clip.playbackRate=slow?.75:1;
 const done=()=>{target?.classList.remove('on');if(target)paint(target,-1)};
 clip.onended=()=>{done();if(t===here)after?.()};
 clip.onerror=()=>{done();notify('Запись недоступна. Открой разбор и прочитай реплику.');if(t===here)backup()};
 const sync=()=>{if(!clip.paused&&t===here&&target?.isConnected){paint(target,clip.currentTime);capRAF=requestAnimationFrame(sync)}};
 clip.play().then(()=>{if(t===here){target?.classList.add('on');sync()}}).catch(e=>{if(e.name!=='AbortError'){done();if(t===here)backup()}})
}
function snow(){
 const can=$('.snow');if(!can||motion.matches)return;
 const g=can.getContext('2d');can.width=960;can.height=700;g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--white').trim();
 const flecks=Array.from({length:67},()=>[Math.random()*960,Math.random()*700,Math.random()*2.9+.8,Math.random()*30+15]);
 function tick(time){if(!can.isConnected)return;g.clearRect(0,0,960,700);let sec=time*.001;
 for(const [x,y,r,v] of flecks){g.beginPath();g.globalAlpha=.44+.24*Math.cos(x+sec);g.arc((x+30*Math.sin(r+sec*.42)+sec*8)%960,(y+sec*v)%700,r,0,Math.PI*2);g.fill()}
 snowRAF=requestAnimationFrame(tick)}
 snowRAF=requestAnimationFrame(tick)
}
const flakes='<canvas class="snow" aria-hidden="true"></canvas>';
function cover(){
 view(img('cover','Линь у ограды заснеженного катка')+flakes,'<div class="caption">Лера 莉拉　 6 января</div>'+title('Варежка для Линь','Утром на пекинском катке нашлась варежка. Поможешь вернуть её хозяйке?')+act('Принять звонок')+loading(),'cover');snow()
}
const movies={
 1:[0,'friends','Звонок с катка','Ниннин и Сяоюй знакомят тебя с Линь. Послушай, какая помощь ей нужна.',[['Что сказала Линь?',['Она купила шапку','Она потеряла варежку','Она ищет друзей'],1,'Что она просит сделать? Повтори просьбу или скажи своими словами.']],'Ответить Линь'],
 5:[1,'jie','Ацзе спешит на помощь','Узнай, о чём спрашивает Ацзе и что предлагает Линь.',[['О чём спросил Ацзе?',['О цене варежки','О месте покупки','О цвете варежки'],2,'Повтори ответ Линь по-китайски.'],['Когда и где встречаемся?',['В 10:30 у входа','В 10:00 у входа','В 10:30 у школы'],0,'Скажи за Линь, где и когда встретитесь. Во второй раз поменяй время.']],'К киоску'],
 12:[2,'glove','Обе на месте!','Послушай, как Ацзе проверяет, чья находка. Что ему отвечает Линь?', [['Как поступила Линь?',['Попросила подождать','Узнала свою вещь и поблагодарила','Показала рюкзак'],1,'Попробуй озвучить Линь и поздравь друга своими словами.']],'Ещё одна находка']
};
function movie(){
 const [j,poster,heading,prompt,questions]=movies[s.i];t.j=j;t.round=0;
 view('<div class="frame"><video playsinline preload="auto" poster="'+url(poster+'.webp')+'"></video>'+flakes+'<div id="caption"></div>'+btn('disc',ico('play'),'disc','id="disc" aria-label="Смотреть сцену"')+'</div>'+
 '<div class="tools">'+btn('watch',ico('play')+'Смотреть','go','id="play"')+btn('rewind',ico('again'),'','aria-label="Сначала"')+btn('rate','0,8×')+btn('sub','Субтитры')+btn('py','Пиньинь')+'</div>'+
 '<div class="tools">'+btn('dub','Озвучить Линь')+btn('lines','По репликам')+'</div><div id="lines" hidden><div class="studio"><b>Разбор сцены</b>'+btn('linepy','Пиньинь')+'</div>'+
 rinkCues.scenes[j].map(([n])=>sample(n,false)).join('')+'</div>',
 title(heading,prompt)+'<div id="movieTask"></div><div id="move"></div>','film');
 const v=$('video');v.src=url('scene'+j+'.mp4');v.onclick=()=>movieAction('watch');
 v.onplay=()=>{if(!v.isConnected)return;clip.pause();all('.on,.hot').forEach(e=>e.classList.remove('on','hot'));$('#disc').hidden=true;$('#play').innerHTML=ico('pause')+'Пауза';syncMovie()};
 v.onpause=()=>{if(!v.isConnected)return;$('#disc').hidden=false;$('#play').innerHTML=ico('play')+'Смотреть';cancelAnimationFrame(capRAF)};
 v.onended=()=>{if(!v.isConnected)return;$('#caption').innerHTML='';t.current=null;if(!t.shown)movieTask()};
 v.onerror=()=>{if(!v.isConnected)return;$('#lines').hidden=false;t.lines=true;notify('Видео не загрузилось. Реплики можно послушать по одной.');if(!t.shown)movieTask()};
 snow()
}
function movieTask(){
 t.shown=true;const q=movies[s.i][4][t.round];
 $('#movieTask').innerHTML='<b>'+q[0]+'</b>'+choices(q[1],'answer')+note;$('#move').innerHTML='';
 if(innerWidth<760)$('#movieTask').scrollIntoView({block:'nearest'})
}
function movieAnswer(i){
 const [,,,,qs,move]=movies[s.i], q=qs[t.round];
 select(i);if(i!==q[2]){msg('Послушай ещё раз или открой реплики. Попробуй снова.');$('#move').innerHTML='';return}
 msg(q[3]);if(t.round+1<qs.length)$('#move').innerHTML=act('Второй вопрос','more');
 else{mark('film'+t.j);$('#move').innerHTML=act(move)}
}
function syncMovie(){
 cancelAnimationFrame(capRAF);
 const v=$('video');if(!v)return;const cap=$('#caption'),cue=rinkCues.scenes[t.j].find(c=>v.currentTime>=c[1]-.06&&v.currentTime<c[2]+.12);
 const n=t.sub&&cue?cue[0]:-1;
 if(n!==t.current){t.current=n;cap.innerHTML=n<0?'':'<div>'+(t.dub&&n<17?'<b>Твоя реплика</b>':'')+parts(n)+'</div>'}
 cap.className=t.py?'py':'';
 if(n>=0)paint(cap,v.currentTime-cue[1]);if(!v.paused)capRAF=requestAnimationFrame(syncMovie)
}
function light(k){$('[data-act="'+k+'"]')?.setAttribute('aria-pressed',!!t[k])}
function movieAction(a){
 const v=$('video');const play=()=>{v.playbackRate=t.rate?.8:1;v.play().catch(e=>{if(e.name!=='AbortError')notify('Нажми «Смотреть» ещё раз или открой реплики.')})};
 if(a==='watch'||a==='disc'){if(v.paused)play();else v.pause();return}
 if(a==='rewind'){v.currentTime=0;play();return}
 t[a]=!t[a];light(a);
 if(a==='rate')v.playbackRate=t.rate?.8:1;
 if(a==='lines'){$('#lines').hidden=!t.lines;if(t.lines){stop();$('#lines').scrollIntoView({block:'nearest'});consult();if(!t.shown)movieTask()}}
 if(a==='linepy')all('#lines .words').forEach(el=>el.classList.toggle('noPy',!t.linepy));
 if(a==='dub'){stop();t.current=null;t.sub=true;t.py=true;v.src=url('scene'+t.j+(t.dub?'-dub':'')+'.mp4');$('[data-act=dub]').textContent=t.dub?'Вернуть голос Линь':'Озвучить Линь';play()}
 if(a==='py'&&t.py)t.sub=true;
 if(!t.sub)t.py=false;
 if(t.sub&&!t.dub)consult();light('py');light('sub');syncMovie()
}
const field=(key,caption)=>'<details><summary>'+caption+'</summary><label>Что прозвучало?<textarea rows="2" data-field="'+key+'" maxlength="155" placeholder="Можно записать даже одно слово">'+esc(s[key])+'</textarea></label><small>Сохранится только в этом браузере.</small></details>';
function challenge(mode){
 const transfer=mode==='transfer',end=mode==='end';
 const h=transfer?'Чей это рюкзак?':end?'Снова у той же скамейки':'Твой первый ответ';
 const p=transfer?'У второй скамейки нашёлся рюкзак. Узнай из сообщения, чей он. Уточни у хозяина и предложи встречу.':'Спроси, чья это варежка. Уточни у Линь, её ли она. Предложи встретиться у входа в 10:30.';
 const h1=transfer?'<div class="row">'+btn('message',ico('sound')+'Сообщение')+say(27,'Когда и где?')+'</div>'+hint('С чего начать?','<p lang="zh-CN">这是谁的…？</p><p>Zhè shì shéi de…? Чей это…?</p>')+help('Разобрать сообщение',17,26,27)+help('Сравнить свой ответ',25,27):end?
 hint('Вспомнить начало','<p lang="zh-CN">这是谁的…？</p><p>Zhè shì shéi de…? Чья это…? Закрой подсказку и попробуй снова.</p>')+help('Потренироваться по репликам',19,24,6)+btn('fresh','Попробовать без подсказок','link'):'<p class="tiny">Скажи то, что уже получается. Можно начать с одного слова или жеста.</p>';
 view(img(transfer?'bag':'glove'),title(h,p)+h1+field(mode,'Запомнить мои слова')+act(transfer?'К открытке':end?'Узнать, что было дальше':'Разобраться вместе'))
}
function select(i){all('.choices button').forEach((el,k)=>el.setAttribute('aria-pressed',i===k))}
const quizzes={
 3:[
 ['glove','Одна из пары','Послушай Линь. Повтори за ней и найди название вещи.',13,['书包','手套','教室'],1,'手 shǒu — рука. 套 tào — чехол. Скажи «одна варежка» и покажи её рукой.',[13],'Слово начинается с 手, «рука».'],
 ['lin','Что произошло?','Линь потеряла варежку. Выбери пропущенное слово.','我 ＿ 了 一 只 手套。',['帮','等','丢'],2,'Теперь скажи, что потеряла книгу. Можно начать с 我丢了…',[1,2],'帮 — помогать, 等 — ждать. Нужно слово «потерять».']
 ],
 4:[
 ['lin','Линь или её вещь?','Как сказать «Это вещь Линь»?','',['这是小林的。','这是小林。'],0,'Без 的 ты представляешь саму Линь. Добавь 的 к своему имени и покажи на свою вещь.',[15,5],'Ищи 的 после имени владельца.'],
 ['glove','Кому вернуть?','Ты ещё не знаешь хозяина. Как спросишь?','',['这是什么？','这是谁的手套？','这是谁？'],1,'Замени 谁 на имя и ответь. А как спросить, чья это книга?',[19,23],'谁 — кто? 谁的 — чей? Что изменилось после 谁?']
 ],
 6:[
 ['gate','До катка','Послушай две реплики. На чём приехала Линь?',[11,12],['На автобусе','На такси','На метро'],2,'А как добралась бы ты? Замени 地铁 на другой транспорт.',[11,12],'Слышишь dìtiě? Ещё раз послушай ответ.'],
 ['fruit','Перекус для двоих','У киоска один банан стоит 4 юаня. Послушай заказ, назови сумму по-китайски и выбери ответ.',30,['8 ¥','4 ¥','13 ¥'],0,'一共八块钱。Yígòng bā kuài qián. Всего 8 юаней. А если каждый стоит 5?',[30],'Услышь, сколько бананов заказал Ацзе. Вспомни 两根.']
 ],
 8:[
 ['lin','Она ещё ищет','Какая записка подходит, если варежку пока не нашли?','',['我找到手套了。','我在找手套。'],1,'在找 — ищу сейчас. 找到 — уже есть результат. Скажи, что нашла рюкзак.',[4,22],'В какой строке 在 стоит перед действием?'],
 ['gate','Кто кого ждёт?','Линь пишет тебе. Кому надо подождать?','我在门口等你。',['Линь','Мне'],0,'Прочитай сообщение наоборот по ролям. Теперь ты ждёшь Линь у входа в книжный.',[7,20],'Кто написал 我? Поменяй 我 и 你 местами и проверь смысл.']
 ]
};
function quiz(r=0){
 stop();t.round=r;t.heard=false;
 const list=quizzes[s.i], [photo,h,p,stim,opts,answer,more,ids]=list[r];let listenFirst=typeof stim!=='string';
 const extra=listenFirst?'<div class="row">'+btn('hear',ico('sound')+'Послушать','go')+btn('slower','0,75×')+'</div>':stim?'<div class="han" lang="zh-CN">'+stim+'</div>':'';
 view(img(photo),title(h,p)+extra+'<div id="opts" '+(listenFirst?'hidden':'')+'>'+choices(opts,'pick',s.i===3||s.i===4||s.i===8&&r===0)+'</div>'+note+hint('Пиньинь и разбор',ids.map(id=>sample(id)).join('')+(listenFirst?btn('fallback','Реплика прочитана'):''))+'<div id="move"></div>');
 if(r)window.scrollTo(0,0)
}
function backup(){
 if(!quizzes[s.i]&&s.i!==7)return;
 const d=$('main section details');
 if(d)d.open=true;
 if($('#opts'))$('#opts').hidden=false;
 if(s.i===7&&!t.turning)directions(t.at)
}
function hear(slow){
 const point=t.round,q=quizzes[s.i][point],items=[q[3]].flat(),node=$(slow?'[data-act=slower]':'[data-act=hear]');
 function sound(){listen(items.shift(),node,slow,()=>{if(point!==t.round)return;if(items.length)sound();else{$('#opts').hidden=false;t.heard=true}})}
 sound()
}
function choose(i){
 const q=quizzes[s.i][t.round];select(i);
 if(i!==q[5]){msg(q[8]);$('#move').innerHTML='';return}
 mark('quiz'+s.i+'_'+t.round);msg(q[6]);
 if(s.i===3&&t.round===1)listen(1);if(s.i===4)listen(t.round?19:15);
 $('#move').innerHTML=t.round===0?act('Ещё один вопрос','round'):act()
}
function skate(){
 view('<div class="rink" id="rink" role="img" aria-label="Заснеженный каток с воротами и двумя скамейками"></div>',
 title('Два следа на льду','Ацзе заметил варежку. Сначала послушай его, повтори маршрут и пройди по нему.')+
 '<div class="row">'+btn('route',ico('sound')+'Что сказал Ацзе?','go')+btn('routeSlow','0,75×')+'</div><div id="dirs"></div>'+note+hint('Разобрать маршрут',sample(21)+btn('fallback','Команда прочитана'))+'<div id="move"></div>','skate');
 rink=window.mittenIce($('#rink'),url);t.at='start'
}
const directions=(phase)=>{const a=phase==='start'?['left','straight','right']:['left','right'];$('#dirs').innerHTML='<div class="choices">'+a.map(dir=>btn('turn:'+dir,ico(dir==='straight'?'up':dir)+({left:'Налево',right:'Направо',straight:'Прямо'})[dir])).join('')+'</div>'};
async function turn(dir){
 if(t.turning)return;
 if(t.at==='start'&&dir!=='straight'){msg('Сначала доезжаем до ворот. Послушай начало ещё раз.');return}
 const current=rink;t.turning=true;$('#dirs').innerHTML='';$('#move').innerHTML='';msg('');stop();
 await current.step(dir);if(current!==rink)return;
 t.at=dir;t.turning=false;
 if(dir==='straight')msg('Ты у ворот. В какую сторону теперь?');
 if(dir==='left')msg('Здесь чей-то рюкзак. А где варежка?');
 if(dir==='right'){mark('skate');msg('Варежка! Скажи Ацзе по-китайски, что нашла её.');$('#move').innerHTML=help('Сравнить свою фразу',14,22)+act('К запискам')}
 directions(dir)
}
const tiles=['手套','是','这','的','谁'];
function arrange(){
 view(img('jie'),title('Вопрос для Ацзе','Спроси, чья это варежка. Сначала скажи вслух. Потом собери вопрос из слов.')+'<div class="wordsheet" aria-live="polite"></div><div class="tiles"></div>'+note+help('Посмотреть пример',19)+'<div id="move"></div>');t.pieces=[];build()
}
function build(){
 msg('');$('.wordsheet').innerHTML=t.pieces.map(i=>btn('remove:'+i,tiles[i],'','lang="zh-CN"')).join('')+'？';
 $('.tiles').innerHTML=tiles.map((v,i)=>btn('add:'+i,v,'','lang="zh-CN" '+(t.pieces.includes(i)?'disabled':''))).join('');
 $('#move').innerHTML=act('Проверить','test')
}
function test(){
 const text=t.pieces.map(i=>tiles[i]).join('');
 if(['这是谁的手套','这手套是谁的'].includes(text)){
  mark('built',text+'？');msg('Спроси про книгу вместо варежки. Какое слово поменялось?');if(text==='这是谁的手套')listen(19);$('#move').innerHTML=act('Оставить записку')
 }else msg(text.length<6?'Добавь оставшиеся слова. Нажми на слово в вопросе, чтобы вернуть его.':'Начни с 这. Для вопроса «чья» поставь 的 сразу после 谁.')
}
function write(){
 view(img('glove'),title('Записка от руки','Напиши 手 из слова «варежка» и 的 из вопроса «чья?». Попробуй ещё раз без образца.')+
 '<div class="gridpaper">'+['手','的'].map((h,i)=>'<div><canvas width="360" height="360" data-box="'+i+'" aria-label="Поле для письма '+h+'"></canvas>'+btn('undo:'+i,'Отменить','link')+'</div>').join('')+'</div>'+
 '<div class="row">'+btn('guide','Убрать образец')+btn('erase','С чистого листа')+'</div><p class="tiny">Можно написать в тетради. Затем закончи фразу <span lang="zh-CN">这是小林＿。</span></p>'+act('Вернуться к находке'));
 s.ink??=[[],[]];t.show=true;
 all('[data-box]').forEach((can,i)=>{
  let stroke;
  const point=e=>{const r=can.getBoundingClientRect();return [Math.round((e.clientX-r.left)*360/r.width),Math.round((e.clientY-r.top)*360/r.height)]};
  can.onpointerdown=e=>{if(!e.isPrimary)return;can.setPointerCapture(e.pointerId);stroke=[point(e)];s.ink[i].push(stroke);redraw()};
  can.onpointermove=e=>{if(!stroke||!e.isPrimary)return;stroke.push(point(e));redraw()};
  can.onpointercancel=can.onpointerup=()=>{stroke=null;save()}
 });redraw()
}
function redraw(){
 const token=k=>getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim();
 all('[data-box]').forEach((can,i)=>{
  const g=can.getContext('2d');g.clearRect(0,0,360,360);g.save();g.strokeStyle=token('border');g.setLineDash([6,7]);g.lineWidth=1.6;
  g.beginPath();g.moveTo(180,0);g.lineTo(180,360);g.moveTo(0,180);g.lineTo(360,180);g.stroke();g.restore();
  if(t.show){g.save();g.translate(22,295);g.scale(.31,-.31);g.fillStyle=token('line');for(const d of rinkCues.glyphs[i])g.fill(new Path2D(d));g.restore()}
  g.strokeStyle=token('pine');g.lineWidth=10;g.lineJoin=g.lineCap='round';
  for(const path of s.ink[i]){g.beginPath();g.moveTo(...path[0]);for(const pt of path)g.lineTo(...pt);g.stroke()}
 })
}
function consult(){s.hints??={};s.hints[s.i]=true;save()}
function report(){
 const d=s.done||{},qs=[['Сюжет',d.film0&&d.film1?'Разобрали просьбу Линь и выбрали время встречи.':d.film0?'Узнали, что случилось с Линь.':''],['Маршрут',d.skate?'Дошли до варежки на катке.':''],['Чтение',d.quiz8_0&&d.quiz8_1?'Различили поиск и находку, определили, кто ждёт.':''],['Вопрос',d.built||''],['Письмо',s.ink?.some(p=>p.length)?'Практика в клетках — '+s.ink.map((p,i)=>p.length?'手的'[i]:'').filter(Boolean).join(' и ')+'.':'']].filter(v=>v[1]);
 const quote=(id,n)=>s[id]?.trim()?'<div class="quote"><small>'+n+'</small>'+esc(s[id])+'</div>':'';
 let tips=Object.keys(s.hints||{}).map(n=>steps[n][0]);
 view(img('both','Линь и Ацзе у зимнего катка')+'<figcaption>6 января 2027 г.　Лера 莉拉<br>«Варежка для Линь»<br>Цель — узнать, чья вещь, и договориться о встрече.</figcaption>',
 title('Две варежки вместе','Сравни свои ответы. Что теперь можешь сказать по-китайски?')+
 (quote('first','В начале')+quote('end','В конце')+quote('transfer','Новая ситуация с рюкзаком')||'<p class="tiny">Здесь появятся твои слова, если сохранить их в разговоре.</p>')+
 '<div class="tiny">'+qs.map(([a,b])=>'<div><b>'+a+'</b>　'+b+'</div>').join('')+'</div>'+
 (tips.length?'<p class="tiny">Открывали подсказки или субтитры в главах «'+tips.join('», «')+'».</p>':'')+
 '<div id="observations"></div><p class="tiny">В следующий раз попробуем спросить, чья чашка осталась на столе.</p>'+
 '<details id="record"><summary>Дополнить открытку</summary>'+[['first','Мои первые слова'],['end','В конце'],['transfer','Про рюкзак'],['good','Что особенно удалось'],['repeat','Что ещё потренируем']].map(([k,label])=>'<label>'+label+'<textarea rows="2" data-field="'+k+'" maxlength="155">'+esc(s[k])+'</textarea></label>').join('')+btn('refresh','Готово')+'</details>'+
 '<div class="actions">'+btn('print','Сохранить в PDF','go')+btn('jump:11','Ещё раз')+btn('play:29',ico('sound')+'Поздравление')+'</div>','result');
 $('#observations').innerHTML=quote('good','Что особенно удалось')+quote('repeat','Потренируем ещё')
}
function go(i){
 if(!steps[i])return;
 stop();cancelAnimationFrame(snowRAF);rink?.destroy();rink=null;t={};s.i=i;save();if(menu.open)menu.close();
 notify('');track.style.transform='scaleX('+((i+1)/steps.length)+')';
 $('#position').textContent=i?i+' / '+(steps.length-1)+'　'+steps[i][0]:'Лера 莉拉';
 if(movies[i])movie();
 else if(quizzes[i])quiz();
 else ({0:cover,2:()=>challenge('first'),7:skate,9:arrange,10:write,11:()=>challenge('end'),13:()=>challenge('transfer'),14:report})[i]();
 window.scrollTo(0,0);
 if(!motion.matches)main.animate([{opacity:.42,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'ease-out'})
}
function openMenu(){
 stop();$('dialog section').innerHTML='<nav>'+steps.map(([name],i)=>btn('jump:'+i,'<span>'+i+'</span>'+name,'','aria-pressed="'+(s.i===i)+'"')).join('')+'</nav><div>'+loading()+'</div>'+
 '<details><summary>План для преподавателя на 60 минут</summary><p>Первое прослушивание без текста. Открой подсказку по просьбе, затем вернись к разговору. Достаточно короткой фразы.</p>'+
 '<ol start="0">'+steps.map(([name,time,text])=>'<li><b>'+name+' ('+time+' мин)</b> '+text+'</li>').join('')+'</ol>'+
 '<p>По желанию на разминке выбери два-три слова из списка и покажи без пиньиня — 你好、请问、看见、这儿、哪个、姓、姓名、女士、先生. Спроси 请问，你看见我的手套了吗？ Сверка слов с пиньинем есть в плане на 6 января.</p><p>На открытке появятся выбранные ответы и записанные фразы. Устную речь оценивает преподаватель лично. Заметки хранятся на этом устройстве.</p></details>'+
 '<div class="row">'+btn('restart','Начать заново')+'<a href="../hsk2-spring.html">План на три месяца</a><a href="../index.html">В кабинет</a></div>';menu.showModal()
}
$('#menu').onclick=openMenu;$('#menu').setAttribute('aria-label','Главы урока');
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Используй горизонтальный режим устройства.')}};
if(!document.fullscreenEnabled)$('#full').style.visibility='hidden';
document.addEventListener('fullscreenchange',()=>$('#full').setAttribute('aria-label',document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран'));
document.addEventListener('input',e=>{const k=e.target.dataset.field;if(k){s[k]=e.target.value;save()}});
document.addEventListener('toggle',e=>{if(e.target.hasAttribute('data-help')&&e.target.open&&e.target.isConnected)consult()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(!el)return;
 const [a,v]=el.dataset.act.split(':'),n=Number(v);
 switch(a){
  case 'next':go(s.i+1);break;
  case 'jump':go(n);break;
  case 'ready':preload();break;
  case 'restart':if(confirm('Начать заново и очистить заметки этого урока в этом браузере?')){s={};go(0)}break;
  case 'refresh':go(s.i);break;
  case 'fresh':stop();all('main details').forEach(d=>d.open=false);window.scrollTo(0,0);break;
  case 'print':go(14);window.print();break;
  case 'message':listen(17,el,false,()=>listen(26,el));break;
  case 'play':case 'slow':listen(n,el,a==='slow');break;
  case 'answer':movieAnswer(n);break;
  case 'more':t.round++;movieTask();break;
  case 'hear':case 'slower':hear(a==='slower');break;
  case 'pick':choose(n);break;
  case 'fallback':backup();if($('main section details'))$('main section details').open=false;break;
  case 'round':quiz(1);break;
  case 'route':case 'routeSlow':listen(21,el,a==='routeSlow',()=>{if(!t.turning)directions(t.at)});break;
  case 'turn':turn(v);break;
  case 'add':if(!t.pieces.includes(n))t.pieces.push(n);build();break;
  case 'remove':t.pieces=t.pieces.filter(k=>k!==n);build();break;
  case 'test':test();break;
  case 'guide':t.show=!t.show;el.textContent=t.show?'Убрать образец':'Показать образец';redraw();break;
  case 'undo':s.ink[n].pop();redraw();save();break;
  case 'erase':s.ink=[[],[]];redraw();save();break;
  default:if(movies[s.i])movieAction(a)
 }
});
go(Number.isInteger(s.i)&&steps[s.i]?s.i:0)
})();
