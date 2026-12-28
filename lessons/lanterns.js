(() => {
'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const main=$('main'), dialog=$('dialog'), key='lera.lanterns.1';
const chapters=['Под фонарями','Звонок от школы','Твоя первая подсказка','Голодная подруга','Что в рюкзаке?','Три команды','На слух','Прогулка в 3D','Три записки','Место встречи','Не туда!','Ещё один звонок','Новая встреча','Фото под фонарями','Открытка'];
const times=['1','3','3','4','4','5','4','8','5','4','5','5','4','3','2'];
const tips=[
'Открой урок и загрузи материалы. Спроси, с кем Лере хочется сделать зимнее фото.',
'Первый раз слушаем без текста. Узнай, кто звонит, откуда и о чём просит. Дай переслушать, прежде чем открывать слова.',
'Покажи карту. Спроси 去书店怎么走？你在哪儿等我？ Подожди 8–10 секунд. Принимаются отдельные слова и жесты. По желанию запиши её собственные слова. Пока без образца.',
'Спроси, что случилось и сколько бананов у Ниннин. На втором просмотре предложи озвучить Ниннин.',
'Предложи перекус. Потом поменяйте количество. Для одного банана 一根香蕉, для двух 两根香蕉. Не требуй нового счётного слова наизусть.',
'Пройди жестами три команды. Различи место 右边 и действие 往右拐. Спроси, кто из вас отдаёт команды следующим.',
'Пусть Лера сначала укажет направление рукой. Затем поменяйтесь ролями. Один раз намеренно ошибись, чтобы она тебя поправила.',
'Ведите фигурку от школы вверх по схеме. Сначала дойдите до книжного. Начните с самостоятельной попытки, потом посмотрите путь с подругой. Дорогу в парк проверим позже. Спроси, у какого здания повернуть.',
'Сначала без пиньиня. Кто кого ждёт? Поменяйте 我 и 你 местами и проверьте, как меняется смысл. Сравните 门口 и 里面.',
'Прочитайте вслух. После сборки попроси заменить книжный на школу. Устное 等你 уместно и без 我, если из разговора понятно, кто ждёт.',
'После вопроса Сяоюй поставь на паузу. Дай Лере поправить её. Затем послушайте ответ и озвучьте сцену сами.',
'Повтори точный вопрос из начала. Карта та же. Дай время сказать без образца. Подойдут и короткие команды. Для уточнения переспроси 往左拐吗？',
'Теперь другая встреча, снова от школы. Дай Лере самой спросить дорогу, посмотри, заметила ли смену направления. Вариант на слух — 我在公园里面等你。',
'Вернитесь к истории у книжного. Сначала послушайте финал. Оставьте роль Ниннин Лере, а затем придумайте своё поздравление.',
'Вспомните, что Лера могла сказать в начале и что сказала в конце. Читайте только её собственные слова. Сохраните открытку при желании.'
];
const rows=[
['喂， 宁宁！','Wéi Níngning','Алло, Ниннин!','Так в Китае отвечают на звонок.'],
['我 在 校门口。','Wǒ zài xiàoménkǒu','Я у школьных ворот.','在 показывает, где ты сейчас.'],
['去 书店 怎么 走？','Qù shūdiàn zěnme zǒu','Как пройти к книжному?','После 去 назови место. 怎么走 спрашивает о пути.'],
['你 在 哪儿 等 我？','Nǐ zài nǎr děng wǒ','Где ты меня ждёшь?','В ответе замени 哪儿 на место.'],
['我 有点 饿。','Wǒ yǒudiǎn è','Я немного проголодалась.','有点 значит «немного».'],
['你 书包 里 有 吃的 吗？','Nǐ shūbāo li yǒu chīde ma','У тебя в рюкзаке есть что-нибудь поесть?','吃的 здесь значит «что-нибудь съедобное».'],
['我 到 图书馆 了。','Wǒ dào túshūguǎn le','Я дошла до библиотеки.','到…了 — уже на месте.'],
['现在 往 左 拐 吗？','Xiànzài wǎng zuǒ guǎi ma','Теперь повернуть налево?','往 задаёт направление. 拐 значит «повернуть».'],
['好， 往 右 拐！','Hǎo wǎng yòu guǎi','Хорошо, направо!','右 — вправо. 右边 — правая сторона.'],
['我 看到 你 了！','Wǒ kàndào nǐ le','Я тебя вижу!','看到 — заметить, увидеть.'],
['我们 一起 拍 张 照 吧！','Wǒmen yìqǐ pāi zhāng zhào ba','Давай сфотографируемся вместе!','Фраза для фото. 吧 звучит как дружеское предложение.'],
['去 公园 怎么 走？','Qù gōngyuán zěnme zǒu','Как пройти в парк?','Место изменилось. Вопрос о дороге остался таким же.'],
['有， 我 有 两 根 香蕉。','Yǒu wǒ yǒu liǎng gēn xiāngjiāo','Да, у меня два банана.','根 подходит для длинных предметов. Перед ним говорим 两, когда их два.'],
['给 你 一 根！','Gěi nǐ yì gēn','Держи один!','Уже понятно, что речь о банане. Можно не повторять 香蕉.'],
['一直 走。','Yìzhí zǒu','Иди прямо.','一直 — всё время. На карте продолжай по той же улице.'],
['往 左 拐。','Wǎng zuǒ guǎi','Поверни налево.','左边 — слева. Для команды поставь 左 между 往 и 拐.'],
['往 右 拐。','Wǎng yòu guǎi','Поверни направо.','右边 — справа. В команде замени 左 на 右.'],
['到 图书馆， 往 右 拐。','Dào túshūguǎn wǎng yòu guǎi','У библиотеки поверни направо.','Сначала ориентир с 到, потом команда.'],
['我 在 书店 门口 等 你。','Wǒ zài shūdiàn ménkǒu děng nǐ','Я жду тебя у входа в книжный.','Поставь место с 在 перед 等. Кто ждёт? 我. Кого? 你.'],
['不， 往 右 拐！','Bù wǎng yòu guǎi','Нет, поверни направо!','После 不 сделай короткую паузу и уточни поворот.'],
['我 在 门口， 不 在 里面。','Wǒ zài ménkǒu bú zài lǐmiàn','Я у входа, не внутри.','门口 и 里面 — разные точки встречи.'],
['好， 看 这儿！','Hǎo kàn zhèr','Хорошо, смотри сюда!','Так можно позвать подругу посмотреть в камеру.'],
['新年 快乐！','Xīnnián kuàilè','С Новым годом!','Скажи это подруге или семье.'],
['到 图书馆， 往 左 拐。','Dào túshūguǎn wǎng zuǒ guǎi','У библиотеки поверни налево.','Замени только одно слово в команде поворота.'],
['我 在 公园 门口 等 你。','Wǒ zài gōngyuán ménkǒu děng nǐ','Я жду тебя у входа в парк.','Назови место перед 等你.'],
['我 在 书店 里面 等 你。','Wǒ zài shūdiàn lǐmiàn děng nǐ','Я жду тебя внутри книжного.','里面 — внутри. Здесь нужно войти в магазин.']
];
const assets=['street','school','selfie','friend','library','shop','park','bag','phone','tea','craft','paper','bakery','stone','pine','walnut','books','brick'].map(x=>x+'.webp').concat(["lane.mp3","walk.mp4"],rows.map((_,i)=>i+'.mp3'),filmCues.flatMap((_,i)=>['scene'+i+'.mp4','scene'+i+'-dub.mp4']));
const bank={},path=f=>'media/lanterns/'+f+(f==='walk.mp4'?'?v=3':''), url=f=>window.lanternData?.[f]||bank[f]||path(f);
let preparing=false, prepared=!!window.lanternData, label=prepared?'Все сцены на устройстве':'Загрузить все сцены', s={}, frame=0, toastID, clip=new Audio(), loadedItem, temp={}, session;
try{s=JSON.parse(localStorage.getItem(key))||{}}catch{}
if(!chapters[s.i]) s.i=0;
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{notify('Продолжай в этой вкладке. Браузер не сохраняет шаги.')}}
function notify(msg){$('#toast').textContent=msg;clearTimeout(toastID);toastID=setTimeout(()=>$('#toast').textContent='',3600)}
function loadLabel(str){label=str;all('[data-go="preload"]').forEach(el=>{el.textContent=label;el.disabled=preparing||prepared})}
async function prepare(){
 if(preparing||prepared)return;
 preparing=true;let todo=assets.filter(f=>!bank[f]);
 const tick=()=>loadLabel('Загружено '+Object.keys(bank).length+' из '+assets.length);
 tick();
 async function load(){
  while(todo.length){
   const f=todo.shift();
   try{
    const r=await fetch(path(f),{signal:window.AbortSignal?.timeout?.(90000)});
    if(!r.ok||r.status===206)continue;
    const blob=await r.blob();
    if(blob.size>500 && /^(audio|video|image)\//.test(blob.type))bank[f]=URL.createObjectURL(blob);
   }catch{}
   tick();
  }
 }
 await Promise.all([load(),load(),load(),load()]);
 preparing=false;prepared=assets.every(f=>bank[f]);
 loadLabel(prepared?'Все сцены загружены':'Догрузить оставшиеся сцены');
 if(!prepared||(!session&&!s.i))notify(prepared?'Можно заниматься без сети в этой вкладке.':'Проверь соединение и повтори загрузку.');
}
const icons={play:'M7 4L20 12 7 20Z',pause:'M8 5V19M16 5V19',next:'M4 12H20M13 5L20 12 13 19',back:'M20 12H4M11 5L4 12 11 19',sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',reset:'M4 10A8.3 8.3 0 1 1 5 17M4 4V10H10',left:'M17 21V12Q17 7 12 7H4M9 2L4 7 9 12',right:'M7 21V12Q7 7 12 7H20M15 2L20 7 15 12',up:'M12 21V3M5 10L12 3 19 10',check:'M4 12L9 17 20 6',download:'M12 3V16M7 11L12 16 17 11M4 18V21H20V18'};
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
const escape=v=>String(v||'').replace(/[<>&"]/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[x]));
function btn(text,act='next',style='',extra=''){return '<button class="'+style+'" data-go="'+act+'" '+extra+'>'+text+'</button>'}
const next=(text='Дальше',act='next')=>btn(text+icon('next'),act,'primary');
const loadBtn=()=>btn(label,'preload','quiet',(preparing||prepared?'disabled':''));
function pic(img,alt=''){return '<img src="'+url(img+'.webp')+'" alt="'+alt+'">'}
function duo(art,html,style=''){return '<article class="duo '+style+'"><div class="art">'+art+'</div><section>'+html+'</section></article>'}
const title=(t,p='')=>'<h1>'+t+'</h1>'+(p?'<p>'+p+'</p>':'');
const py=i=>rows[i][1], hz=i=>rows[i][0].replaceAll(' ','');
const play=(i,t=hz(i),c='spoken')=>btn(icon('sound')+t,'line:'+i,c);
function parts(i){
 let n=0;return rows[i][0].split(' ').map((word,j)=>{
  let k=n;n+=word.replace(/[，。！？]/g,'').length;
  return '<span class="piece" data-at="'+wordCues[i][k]+'"><small>'+py(i).split(' ')[j]+'</small><span lang="zh-CN">'+word+'</span></span>'
 }).join('')
}
function line(i){
 return '<div class="sample"><div class="phrase">'+play(i,parts(i),'words')+btn('0,75×','slow:'+i,'speed','aria-label="Послушать медленнее"')+'</div><details><summary>Перевод и разбор</summary><p>'+rows[i][2]+'</p><p>'+rows[i][3]+'</p></details></div>'
}
function help(t,...ids){return '<details class="help"><summary>'+t+'</summary>'+ids.map(line).join('')+'</details>'}
function fill(t){main.innerHTML=t}
function choices(a,act,selected,zh=true){return '<div class="choices">'+a.map((v,i)=>btn(v,act+':'+i,(zh?'cn ':'')+(selected===i?'picked':''),'aria-pressed="'+(selected===i)+'"')).join('')+'</div>'}
const hint=(t='')=>'<div class="hint" role="status">'+t+'</div>';
function mark(msg){const el=$('.hint');if(el)el.textContent=msg}
function stop(){clip.pause();$('.sounding')?.classList.remove('sounding');const v=$('video');if(v)v.pause();cancelAnimationFrame(frame);all('.hot').forEach(n=>n.classList.remove('hot'))}
function shine(node,time){
 if(!node)return;
 let current;
 for(const p of node.querySelectorAll('.piece'))if(+p.dataset.at<=time)current=p;
 if(current!==node.querySelector('.hot')){node.querySelector('.hot')?.classList.remove('hot');current?.classList.add('hot')}
}
function say(i,slow,el){
 stop();clip.src=url(i+'.mp3');clip.playbackRate=slow?.75:1;
 loadedItem=el?.closest('.phrase')?.querySelector('.words')||el;loadedItem?.classList.add('sounding');
 const update=()=>{shine(loadedItem,clip.currentTime);if(!clip.paused)frame=requestAnimationFrame(update)};
 clip.onended=()=>{loadedItem?.classList.remove('sounding');shine(loadedItem,-1)};
 clip.play().then(update).catch(e=>{if(e.name!=='AbortError')notify('Не удалось включить звук. Попробуй ещё раз.')});
}


const films={
 1:[0,'Сяоюй звонит','Где сейчас Сяоюй? Послушай, о чём она просит.','school','На что ей нужен ответ?',['Когда закроют школу','Как пройти и где встретиться','Сколько стоит книга'],1,'Теперь расскажи, откуда она звонит.'],
 3:[1,'В рюкзаке Ниннин','Послушай, что Сяоюй просит у подруги.','friend','Что хочет Сяоюй?',['Перекусить','Взять учебник','Сфотографироваться'],0,'Сколько бананов было у Ниннин? А сколько она предлагает?'],
 10:[2,'Секунду, куда?','Сяоюй уже у библиотеки. В какой момент её поправляют?','library','Куда Сяоюй сначала хотела свернуть?',['Направо','Назад','Налево'],2,'А что она решила в конце? Озвучь Ниннин и поправь подругу.'],
 13:[3,'Один кадр на память','Вернёмся к встрече у книжного. К чему Сяоюй зовёт подругу?','street','Что они решили сделать?',['Купить билеты','Сфотографироваться','Пойти домой'],1,'Произнеси последнее пожелание вместе с Ниннин.']
};
function film(){
 const [j,t,p,img,q,answers]=films[s.i];temp.j=j;
 fill(duo('<div class="picture"><video playsinline preload="metadata" poster="'+url(img+'.webp')+'"></video><div id="subs"></div><button id="disc" data-go="watch" aria-label="Смотреть">'+icon('play')+'</button></div><div class="tools">'+btn(icon('play')+'Смотреть','watch','watch')+btn(icon('reset'),'replay','','aria-label="Сначала"')+btn('0,8×','rate')+btn('Субтитры','subs')+btn('Пиньинь','py')+'</div><div class="tools">'+btn('Озвучить '+(j?'Ниннин':'Сяоюй'),'dub')+btn('По репликам','lines')+'</div><div id="lines" hidden></div>',title(t,p)+'<section id="check" hidden><strong>'+q+'</strong>'+choices(answers,'listen',-1,false)+hint()+'</section>'+next(j===0?'Ответить Сяоюй':j===3?'Открыть фото':'Дальше'),'film'));
 const v=$('video');v.src=url('scene'+j+'.mp4');
 v.onplay=()=>{if(!v.isConnected)return;clip.pause();$('.sounding')?.classList.remove('sounding');$('#disc').hidden=true;$('.watch').innerHTML=icon('pause')+'Пауза';cancelAnimationFrame(frame);caption()};
 v.onpause=()=>{if(!v.isConnected)return;$('.watch').innerHTML=icon('play')+'Смотреть';$('#disc').hidden=false;cancelAnimationFrame(frame)};
 v.onended=()=>{if(!v.isConnected)return;$('#check').hidden=false;$('#subs').innerHTML='';temp.cur=-1};
 v.onerror=()=>{if(v.isConnected){$('#check').hidden=false;$('#lines').hidden=false;notify('Открой реплики под кадром, если видео не загрузилось.')}};
 $('#lines').innerHTML=filmCues[j].map(([i])=>line(i)).join('');
}
function caption(){
 const v=$('video');if(!v)return;
 const cue=filmCues[temp.j].find(c=>v.currentTime>=c[1]-.08&&v.currentTime<=c[2]+.16);
 const n=cue?.[0]??-1,el=$('#subs');
 if(temp.cur!==n){
  temp.cur=n;
  el.innerHTML=n<0?'':(temp.dub&&(temp.j?n>=12:n<12)?'<b>Твоя реплика</b>':'')+parts(n)
 }
 el.className=(temp.subs?'show ':'')+(temp.py?'py':'');
 if(cue)shine(el,v.currentTime-cue[1]);if(!v.paused)frame=requestAnimationFrame(caption)
}
function toggle(k){temp[k]=!temp[k];lit(k)}
function lit(k){$('[data-go="'+k+'"]')?.setAttribute('aria-pressed',!!temp[k])}
function movieAction(a,i){
 const v=$('video');if(!v)return;
 const playMovie=()=>{v.playbackRate=temp.rate?.8:1;v.play().catch(e=>{if(e.name!=='AbortError')notify('Нажми «Смотреть» ещё раз.')})};
 if(a==='watch'){if(v.paused)playMovie();else v.pause()}
 if(a==='replay'){v.currentTime=0;playMovie()}
 if(a==='lines'){toggle('lines');$('#lines').hidden=!temp.lines;if(temp.lines){v.pause();$('#lines').scrollIntoView({block:'nearest'})}}
 if(a==='rate'){toggle(a);v.playbackRate=temp.rate?.8:1}
 if(a==='subs'||a==='py'||a==='dub'){
  toggle(a);
  if(a==='dub'){temp.subs=true;temp.py=true;temp.cur=-1;v.src=url('scene'+temp.j+(temp.dub?'-dub':'')+'.mp4');playMovie()}
  if(a==='py'&&temp.py)temp.subs=true;
  if(!temp.subs)temp.py=false;
  lit('subs');lit('py');cancelAnimationFrame(frame);caption()
 }
 if(a==='listen'){
  const f=films[s.i],ok=i===f[6];
  picked(i);mark(ok?f[7]:'Переслушай фразу. Можно включить субтитры и попробовать ещё раз.');
  if(ok){s.films={...s.films,[temp.j]:true};save()}
 }
}
const where=(k,n)=>'<div class="place '+k+'">'+pic(k)+'<span lang="zh-CN">'+n+'</span></div>';
function map(){
 return '<div class="town" aria-label="От школы прямо до библиотеки. Слева парк, справа книжный."><div class="road"></div>'+where('park','公园')+where('library','图书馆')+where('shop','书店')+where('school','学校')+'<span class="pin">'+icon('up')+'</span></div>'
}
function call(end=false,park=false){
 const id=park?11:2, key=park?'parkNote':end?'last':'first';
 const body=title(park?'А если в парк?':end?'Снова звонит Сяоюй':'Что ей ответишь?',(park?'Другая встреча, но старт тот же. ':end?'Теперь без образца. ':'Сяоюй у школы, лицом к библиотеке. ')+
 'Объясни дорогу '+(park?'в парк':'к книжному')+' и скажи, что ждёшь у входа.')+
 '<div class="ask">'+play(id,'Вопрос о пути')+play(3,'О встрече')+'</div>'+
 (end||park?'<details class="help"><summary>Подсказка</summary><p>Начни с 一直走. Затем назови ориентир и поворот.</p>'+help('Посмотреть пример',14,park?23:17,park?24:18)+'</details>':help('Разобрать вопросы',id,3))+
 '<details class="note"><summary>Сохранить свои слова</summary><label>Что прозвучало? Можно записать даже одно слово.<textarea rows="2" data-note="'+key+'" maxlength="190" placeholder="Напиши здесь, если хочешь">'+escape(s[key])+'</textarea></label><small>Только в этом браузере</small></details>'+
 (park?next('Пройти к парку','parkTrip'):next(end?'Изменить встречу':'Продолжить разговор'));
 fill(duo(map(),body,'mapView'));
}
function bag(){
 fill(duo('<div class="bag">'+pic('bag','Рюкзак Ниннин')+'<button class="hotspot banana" data-go="find:1" aria-label="Бананы"></button><button class="hotspot camera" data-go="find:2" aria-label="Фотоаппарат"></button><button class="hotspot book" data-go="find:0" aria-label="Тетрадь"></button></div>',title('Поделись с Сяоюй','Нажми на то, чем можно угостить подругу. Как это называется по-китайски?')+play(5,'Спросить ещё раз')+hint()+'<section id="share" hidden><p>Скажи, что у тебя два банана. Какое слово пропущено?</p><div class="bigcn">我有两<span id="gap">＿</span>香蕉。</div>'+choices(['杯','根','张'],'share')+help('Разобрать ответ',12,13)+'</section>'+next('Выйти на улицу'),'bagView'))
}
function picked(n){all('.choices button').forEach((b,j)=>{b.classList.toggle('picked',j===n);b.setAttribute('aria-pressed',j===n)})}
function phrasebook(){
 fill(duo(pic('library'),title('Подскажи поворот','Послушай каждую команду, повтори и покажи рукой.')+'<div class="commands">'+[14,15,16].map((n,i)=>play(n,icon(['up','left','right'][i])+parts(n),'words')).join('')+'</div><p>Сравни <span lang="zh-CN">右边</span> yòubian — «справа» и <span lang="zh-CN">往右拐</span> wǎng yòu guǎi — «поверни направо».</p>'+help('Разобрать три команды',14,15,16)+next('Слушать без текста')))
}
const order=[16,14,15,16];
function hear(n=0){
 temp.round=n;
 const done=n===4;
 fill(duo(pic(done?'park':'library'),title(done?'Теперь ты навигатор':'Покажи направление',done?'Скажи одну команду учителю. Проверь, куда он повернёт. Если перепутает, исправь его.':'Послушай команду '+(n+1)+' из 4. Покажи, куда идти.')+
 (done?help('Как поправить?',19)+next('Войти в 3D-город'):play(order[n],'Слушать команду','primary hear')+choices(['left','up','right'].map((k,i)=>icon(k)+'<span>'+['Налево','Прямо','Направо'][i]+'</span>'),'hear',-1,false)+hint()+help('Показать команду',order[n])+'<div id="advance"></div>'),'hearing'))
}
const notes=[
 ['我在书店里面等你。','Где искать Ниннин?',['У входа','Внутри'],1,25,'里面 указывает на место внутри.'],
 ['我在门口，不在里面。','А сейчас куда подойти?',['Ко входу','Внутрь'],0,20,'不 меняет смысл. Она не внутри.'],
 ['你在书店门口等我。','Ниннин написала Сяоюй. Кому нужно ждать?',['Ниннин','Сяоюй'],1,-1,'В начале фразы тот, кто ждёт. После 等 — кого ждут. Здесь 你 — Сяоюй.']
];
function read(n=0){
 temp.round=n;const [q,t,options,,i]=notes[n];
 fill(duo(pic('shop'),title('Записк'+(n===2?'а подруге':'а от Ниннин'),t)+'<p class="bigcn" lang="zh-CN">'+q+'</p>'+choices(options,'read',-1,false)+hint()+
 (i>=0?help('Пиньинь и перевод',i):'<details><summary>Посмотреть пиньинь</summary><p>Nǐ zài shūdiàn ménkǒu děng wǒ.</p></details>')+'<div id="advance"></div>'))
}
const pieces=['你','书店','等','门口','我','在'];
function assemble(){
 temp.bits=[];
 fill(duo(pic('friend'),title('Собери сообщение','«Я жду тебя у входа в книжный». Нажимай на слова по порядку. Чтобы вернуть слово, нажми ещё раз.')+'<div id="built" lang="zh-CN"></div><div class="tiles">'+pieces.map((v,i)=>btn(v,'put:'+i,'cn')).join('')+'</div>'+hint()+help('С чего начать?',18)+'<div id="advance">'+btn('Проверить','test','primary')+'</div>'))
}
function build(){
 $('#built').innerHTML=temp.bits.map(i=>btn(pieces[i],'take:'+i,'cn')).join('');
 all('.tiles button').forEach((b,i)=>b.disabled=temp.bits.includes(i));
 $('#advance').innerHTML=btn('Проверить','test','primary');mark('')
}
function test(){
 const sentence=temp.bits.map(i=>pieces[i]).join('');
 if(['我在书店门口等你','在书店门口我等你'].includes(sentence)){
  s.sentence=sentence;save();mark('Прочитай сообщение и замени книжный на школу.');say(18);$('#advance').innerHTML=next('Послушать ответ')
 }else mark(temp.bits.length<6?'Добавь оставшиеся слова.':sentence.startsWith('你')?'Кто ждёт? Начни с 我.':'Сначала кто, затем 在 и место. Закончи словами 等你.')
}

const ride=[[2, 0.95, 2.697], [14, 2.96, 4.276], [6, 10.36, 12.094], [7, 12.34, 14.301], [19, 14.61, 16.626], [8, 16.98, 18.75], [18, 21.64, 23.938], [9, 25, 26.508]];
let world, ambient=new Audio(), routeVoice=new Audio();
function closeWalk(){
 const player=$('#ride');if(player){player.pause();player.remove()}
 session=null;ambient.pause();routeVoice.pause();routeVoice.onended=routeVoice.onplay=null;
 if(world){let old=world;world=null;old.destroy()}
}
function previewWalk(park=false,flat=false){
 closeWalk();stop();
 const local=session={fresh:true};document.body.classList.add('city');
 fill('<article class="walk cinema"><video id="ride" playsinline preload="auto" poster="'+url('street.webp')+'"></video><div id="spoken" class="withPy"></div><section class="viewTop">'+btn('Субтитры','rideSub','','aria-pressed="true"')+btn('Пиньинь','ridePy','','aria-pressed="true"')+btn('0,8×','rideSlow')+'</section><section id="controls"><div class="row">'+btn(icon('pause')+'Пауза','ridePlay')+btn('Пройти самой','rideGame','primary')+'</div></section></article>');
 $('.cinema').style.setProperty('--atmosphere','url("'+url('street.webp')+'")');
 const vid=$('#ride'),sub=$('#spoken'),ctrl=$('[data-go="ridePlay"]');
 let last=-1,show=true,pinyin=true,slow=false;
 const update=()=>{
  if(session!==local)return;
  const cue=ride.find(c=>vid.currentTime>=c[1]-.1&&vid.currentTime<c[2]+.12);
  const n=cue?.[0]??-1;
  if(last!==n){last=n;sub.innerHTML=n<0?'':'<div>'+parts(n)+'</div>'}
  if(cue)shine(sub,vid.currentTime-cue[1]);if(!vid.paused)frame=requestAnimationFrame(update)
 };
 function start(){vid.play().catch(e=>{if(e.name!=='AbortError'&&vid.isConnected)ctrl.innerHTML=icon('play')+'Смотреть'})}
 vid.onplay=()=>{ctrl.innerHTML=icon('pause')+'Пауза';cancelAnimationFrame(frame);update()};
 vid.onpause=()=>{ctrl.innerHTML=icon('play')+(vid.ended?'Ещё раз':'Продолжить');cancelAnimationFrame(frame)};
 vid.onended=()=>{sub.innerHTML='';ctrl.innerHTML=icon('reset')+'Ещё раз'};
 vid.onerror=()=>{if(session===local)notify('Перейди в режим «Пройти самой» или загрузи сцены через меню.')};
 local.act=a=>{
  if(a==='ridePlay'){if(vid.paused)start();else vid.pause()}
  if(a==='rideGame'){street(park,flat,true);return}
  if(a==='rideSub'){show=!show;if(!show)pinyin=false}
  if(a==='ridePy'){pinyin=!pinyin;if(pinyin)show=true}
  if(a==='rideSlow'){slow=!slow;vid.playbackRate=slow?.8:1}
  sub.hidden=!show;sub.classList.toggle('withPy',pinyin);
  for(const [k,v] of [['ridePy',pinyin],['rideSub',show],['rideSlow',slow]])$('[data-go="'+k+'"]').setAttribute('aria-pressed',v)
 };
 vid.src=url('walk.mp4');start()
}
function street(park=false,flat=false,straight=false){
 closeWalk();stop();
 const local=session={park,flat,fresh:true,side:0},valid=()=>session===local;
 const destination=park?'в парк':'к книжному',b=park?-1:1;
 const phone=()=>'<div id="phone">'+pic('phone')+'</div>';
 fill('<article class="walk"><div id="world" class="'+(flat?'flat':'')+'">'+(flat?map():'')+'</div>'+phone()+'<section class="viewTop"><span id="objective">От школы '+destination+'</span>'+btn(flat?'В 3D':'Карта','mode')+btn(icon('sound'),'volume','','aria-label="Выключить фон"')+'</section><div id="spoken"></div><section id="controls" aria-live="polite">Загружаем улицу…</section></article>');
 function show(t,bts){if(valid())$('#controls').innerHTML='<div>'+t+'</div><div class="row">'+bts+'</div>'}
 function begin(){
  if(straight){local.act('self');return}
  show(park?'Пройди новый маршрут. Вспомни, где парк.':'Ты на месте Сяоюй. Проведи пальцем или мышью, чтобы оглядеться.',
  btn(icon('play')+(park?'Пройти с подругой':'Смотреть от первого лица'),'guide','primary')+btn('Управлять самой','self'))
 }
 function look(d){local.side=d;return world?.look(d)||Promise.resolve(true)}
 const wait=t=>new Promise(r=>{const check=()=>valid()&&dialog.open?setTimeout(check,120):r();setTimeout(check,t)});
 async function speak(i){
  if(!valid())return;
  const node=$('#spoken');node.innerHTML='<span>'+(i<12?'Сяоюй':'Ниннин')+'</span><div>'+parts(i)+'</div>';$('#phone').classList.add('up');
  if(!ambient.muted)ambient.volume=.18;
  routeVoice.src=url(i+'.mp3');
  await new Promise(resolve=>{
   routeVoice.onended=resolve;routeVoice.onerror=resolve;
   const update=()=>{if(valid()&&!routeVoice.paused){shine(node,routeVoice.currentTime);requestAnimationFrame(update)}};
   routeVoice.onplay=update;routeVoice.play().catch(resolve)
  });
  await wait(230);
  if(!valid())return;
  node.innerHTML='';$('#phone').classList.remove('up');ambient.volume=.46
 }
 function directions(){
  show('Какую команду дать у школьных ворот?',[15,14,16].map((n,i)=>btn(hz(n),'direction:'+n,'cn')).join('')+btn('На слух','listenFirst'))
 }
 function branches(){
  show('Оглянись и выбери поворот '+destination+'.',btn(icon('left')+'Налево','view:-1')+btn('Прямо','view:0')+btn('Направо'+icon('right'),'view:1')+btn('Подсказка на слух','repeatTurn'))
 }
 function busy(t=''){show(t,btn('Заново','rewalk'))}
 async function cross(){
  if(!valid())return;busy('Идём прямо');
  if(flat){$('.pin').className='pin fork';await wait(850)}
  else await world.walk();
  if(!valid())return;busy('У библиотеки');
  if(local.auto){
   await look(-b);if(!valid())return;
   if(!park)await speak(7);
   await look(0);if(!valid())return;
   if(!park)await speak(19);else await speak(23);
   await look(b);if(!valid())return;
   if(!park)await speak(8);
   await finish(b)
  }else{
   if(valid())branches()
  }
 }
 async function finish(sign){
  if(!valid())return;
  if(sign!==b){
   show('Это дорога '+(park?'к книжному. Где парк?':'в парк. Куда теперь?'),btn('Вернуться к развилке','view:0','primary'));return
  }
  busy('Идём '+destination);
  if(flat){$('.pin').className='pin fork '+(park?'west':'east');await wait(950)}
  else await world.branch(sign);
  if(!valid())return;
  await speak(park?24:18);
  if(!valid())return;
  if(!local.auto){s[park?'park':'shop']=true;save()}
  show(park?'Вы у входа в парк! Скажи, где ждёшь.':'Вы у книжного! Где именно ждёт Ниннин?',
  btn('Пройти самой','again')+next(park?'К финалу':'Прочитать записки'))
 }
 local.act=async(a,n)=>{
  if(a==='guide'&&!park){previewWalk(false,flat);return}
  if(a==='mode'){street(park,!flat);return}
  if(a==='rewalk'){street(park,flat);return}
  if(a==='again'){street(park,flat,true);return}
  if(a==='volume'){ambient.muted=!ambient.muted;const el=$('[data-go="volume"]');el.textContent=ambient.muted?'Включить фон':'Убрать фон';el.setAttribute('aria-label',el.textContent);return}
  if(a==='guide'||a==='self'){
   local.fresh=false;local.auto=a==='guide';ambient.loop=true;ambient.volume=.46;ambient.src=url('lane.mp3');ambient.play().catch(()=>{});
   busy();await speak(park?11:2);if(!valid())return;
   if(local.auto){await speak(14);await cross()}else directions()
  }
  if(a==='listenFirst'){busy();await speak(14);if(valid())directions()}
  if(a==='direction'){
   if(n!==14){show('Здесь пока нет поворота. Как сказать «иди прямо»?',btn('Попробовать','retryFirst','primary'));return}
   busy();await speak(14);await cross()
  }
  if(a==='retryFirst')directions();
  if(a==='repeatTurn'){busy();await speak(park?23:17);if(valid())branches()}
  if(a==='view'){
   busy();await look(n);if(!valid())return;
   if(!n){branches();return}
   show('Идём сюда?',btn('Осмотреться','view:0')+btn(n===1?'往右拐':'往左拐','turn:'+n,'primary cn'))
  }
  if(a==='turn'){busy();await speak(n===1?16:15);await finish(n)}
 };
 if(flat){begin();return}
 const fallback=()=>{if(valid()){street(park,true);notify('3D недоступно. Пройдём тот же путь по карте.')}};
 try{
  world=window.winterStreet($('#world'),url);
  world.ready.then(()=>{if(valid())begin()},fallback);
  $('#world canvas').addEventListener('webglcontextlost',fallback,{once:true});
 }catch{fallback()}
}
function cover(){
 fill(duo(pic('street','Сяоюй на зимней улице под светящимися фонарями'),'<div class="signature">Лера <span lang="zh-CN">莉拉</span></div>'+title('Под фонарями','До общего фото остался один поворот. Сяоюй у школы, а подруга ждёт её у книжного. Поможешь им встретиться?')+'<div class="flow">'+next('Принять звонок')+btn('Прогулка в 3D','jump:7')+'</div>'+loadBtn(),'cover'))
}
function postcard(){
 const quote=(id,t)=>s[id]?.trim()?'<p class="quote"><small>'+t+'</small>'+escape(s[id])+'</p>':'';
 const facts=[s.bag?'вспомнили счётное слово для бананов':'',s.shop?'прошли от школы к книжному':'',s.park?'нашли дорогу в парк':'',s.sentence?'собрали сообщение о встрече':''].filter(Boolean);
 fill(duo(pic('selfie','Сяоюй и Ниннин у книжного')+'<div class="wish">新年快乐！</div>',title('С Новым годом, Лера!','Вспомни первый звонок. Как бы ты сейчас объяснила дорогу подруге?')+
 quote('first','В начале')+quote('last','В конце')+quote('parkNote','Встреча в парке')+
 (facts.length?'<p>На занятии мы '+facts.join(', ')+'.</p>':'')+
 '<p class="caption">Выбери подпись к фотографии</p>'+choices(['我看到你了！','新年快乐！','我们一起拍张照吧！'],'sign',s.tag)+
 '<div class="flow">'+btn('Сохранить открытку','print','primary')+btn('К первому звонку','jump:1')+'</div><a class="quiet" href="../index.html">В кабинет</a>','postcard'));
 if(s.tag!=null)$('.wish').textContent=hz([9,22,10][s.tag])
}
function go(i){
 if(!chapters[i])return;clearTimeout(toastID);$('#toast').textContent='';
 stop();closeWalk();if(dialog.open)dialog.close();s.i=i;save();temp={};
 $('#progress div').style.transform='scaleX('+((i+1)/chapters.length)+')';
 $('#where').textContent=i?i+' / 14　'+chapters[i]:'Лера 莉拉';
 document.body.classList.toggle('city',i===7);
 if(films[i])film();
 else ({0:cover,2:call,4:bag,5:phrasebook,6:hear,7:street,8:read,9:assemble,11:()=>call(true),12:()=>call(true,true),14:postcard})[i]();
 window.scrollTo(0,0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)main.animate([{opacity:.32,transform:'translateY(0)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
}
function menu(){
 stop();if(session){ambient.pause();routeVoice.pause()}
 $('dialog section').innerHTML='<nav>'+chapters.map((c,i)=>btn('<span>'+i+'</span>'+c,'jump:'+i,i===s.i?'picked':'')).join('')+'</nav><div>'+loadBtn()+'</div><details><summary>План для преподавателя</summary><ol>'+tips.map((t,i)=>'<li><b>'+chapters[i]+' ('+times[i]+' мин)</b> '+t+'</li>').join('')+'</ol></details><div class="flow">'+btn('С начала','restart')+'<a href="../index.html">В кабинет</a></div>';dialog.showModal()
}
dialog.addEventListener('close',()=>{if(session&&ambient.src&&!session.fresh){ambient.play().catch(()=>{});if(routeVoice.src&&!routeVoice.ended)routeVoice.play().catch(()=>{})}});
$('#menu').onclick=menu;
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('В этом браузере можно развернуть урок в горизонтальном режиме.')}};
if(!document.fullscreenEnabled)$('#full').style.visibility='hidden';
document.addEventListener('fullscreenchange',()=>$('#full').setAttribute('aria-label',document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран'));
document.addEventListener('input',e=>{if(e.target.dataset.note){s[e.target.dataset.note]=e.target.value;save()}});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-go]');if(!el)return;
 const [a,v]=el.dataset.go.split(':'),n=Number(v);
 if(a==='next'){go(s.i+1);return}
 if(a==='preload'){prepare();return}
 if(a==='jump'){go(n);return}
 if(a==='restart'){if(confirm('Начать заново и убрать заметки с этого устройства?')){s={};go(0)}return}
 if(a==='line'||a==='slow'){say(n,a==='slow',el);return}
 if(session){session.act(a,n);return}
 if(films[s.i]){movieAction(a,n);return}
 if(a==='find'){
  if(n!==1){mark(n===2?'Фотоаппарат оставим для снимка. Найди еду.':'Тетрадь пока оставим в рюкзаке. Что можно съесть?');return}
  $('.banana').classList.add('found');$('#share').hidden=false;mark('香蕉  xiāngjiāo — банан.')
 }
 if(a==='share'){
  picked(n);if(n!==1){mark(n?'张 подходит для билета. Что возьмём для длинного предмета?':'杯 — стакан. Найди слово для длинного предмета.');return}
  $('#gap').textContent='根';s.bag=true;save();say(12);mark('Теперь предложи подруге один банан.')
 }
 if(a==='hear'||a==='read'){
  const r=temp.round,l=a==='hear',ok=l?[15,14,16][n]===order[r]:n===notes[r][3];
  picked(n);
  mark(ok?(l?rows[order[r]][2]:notes[r][5]):(l?'Ещё разок. Обрати внимание на звук в середине команды.':'Попробуй ещё раз. '+notes[r][5]));
  $('#advance').innerHTML=ok?(l?next('Дальше','another'):r===2?next():next('Следующая записка','note')):'';
 }
 if(a==='another'){stop();hear(temp.round+1)}
 if(a==='note'){stop();read(temp.round+1)}
 if(a==='put'){temp.bits.push(n);build()}
 if(a==='take'){temp.bits=temp.bits.filter(k=>k!==n);build()}
 if(a==='test')test();
 if(a==='parkTrip'){document.body.classList.add('city');street(true)}
 if(a==='sign'){s.tag=n;save();picked(n);const i=[9,22,10][n];$('.wish').textContent=hz(i);say(i)}
 if(a==='print')window.print()
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stop();ambient.pause();routeVoice.pause()}
 else if(session&&!dialog.open&&!session.fresh&&ambient.src){ambient.play().catch(()=>{});if(routeVoice.src&&!routeVoice.ended)routeVoice.play().catch(()=>{})}
});
function openLink(){
 if(location.hash!=='#walk')return;
 go(7);
 if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.search);
}
window.addEventListener('hashchange',openLink);
if(location.hash==='#walk')openLink();else go(s.i);
})();

