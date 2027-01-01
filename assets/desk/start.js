(()=>{
'use strict'
const get=q=>document.querySelector(q),d=JSON.parse(get('#dashboard-data').textContent),s=d.student,assets='assets/desk/',base=''
const [name,headline,sub,cta,hw,firstWord,firstPy,firstRu,,,report,advice,cards]=['Лера','Следы в школе','Открой тетрадь и разберись с четырьмя сложными местами из рабочего листа.','Открыть разбор','lessons/2026-12-11-notebook-fix.html','药店','yàodiàn','аптека','19:00 МСК',6,'Лера повторила десять слов из темы «В аптеке», разобрала разницу между 买 и 卖 и начала историю «Окно между дождями».','Закройте пиньинь. Попросите Леру показать, где написано «купить», а где «продать».',[['Окно между дождями · часть 2','Продолжение урока','lessons/winter/2026-12-04-rain.html'],['Под фонарями','30 декабря','lessons/lanterns.html?v=1'],['Зимний рынок','28 декабря','lessons/market-day.html?v=3']]]
const host=document.createElement('student-desk'),ui=host.attachShadow({mode:'open'}),$=q=>ui.querySelector(q)
host.className=s
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
const events=d.events.map(([x,t,status])=>[x,escape(t),status]).sort((a,b)=>a[0].localeCompare(b[0]))
const date=x=>new Date(x+'T12:00:00'),key=x=>[x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-'),fmt=(x,opt={day:'numeric',month:'long'})=>x.toLocaleDateString('ru',opt)
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'}),now=date(today),winter=[0,1,11].includes(now.getMonth())
const completed=events.filter(e=>e[2]==='done'),last=completed.at(-1),hourFor=x=>d.lesson_times?.[x]||d.lesson_time,startOf=x=>new Date(x+'T'+hourFor(x)+':00+03:00')
const next=events.find(e=>e[2]==='planned'&&+startOf(e[0])+d.duration*60000>Date.now())
const timeFor=x=>{
 const zone=s==='katya'?'America/Chicago':s==='lera'?'Europe/Moscow':'Asia/Almaty'
 const local=fmtTime(startOf(x),zone)
 return (s==='lera'?'':local+(s==='katya'?' Чикаго / ':' Астана / '))+hourFor(x)+' МСК'
}
function fmtTime(t,timeZone){return t.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit',timeZone})}
const clock=next?timeFor(next[0]):'',count=Number(get('.balance-caption').textContent.match(/(\d+) из 10/)[1])
const plural=n=>n===1?' урок':n>=2&&n<=4?' урока':' уроков'
const assigned=next?.[0]===d.lesson_date.slice(0,10)
const noHomework=!get('#homework .task-check')
const link=get('#new-student-lesson a')?.getAttribute('href')
if(link&&link!==cards[0][2])cards[0]=[get('#new-student-lesson h2')?.textContent||'Материалы','Урок',link]
const current=last[0]===({katya:'2026-12-06',lera:'2026-12-09',askarchinese:'2026-12-07'})[s]
const summary=current?report:last[1],tip=current?advice:'Откройте свежий отчёт с рекомендациями преподавателя.'
let sel=(next||last)[0],month=date(sel);month.setDate(1)
const icon=k=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+({left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',sound:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 6q6 6 0 12',play:'M6 4l13 8-13 8z',go:'M4 12h16m-7-7 7 7-7 7',check:'M4 12l5 5L20 6'})[k]+'"/></svg>'
const sets={
askarchinese:[['打电话','dǎ diànhuà','звонить','transfer-world/audio/tile-0'],['饺子','jiǎozi','пельмени','transfer-world/audio/tile-11'],['茶','chá','чай','transfer-world/audio/tile-9'],['米饭','mǐfàn','рис','transfer-world/audio/tile-13'],['苹果','píngguǒ','яблоко','transfer-world/audio/tile-14']],
katya:[['回家','huí jiā','идти домой','diary-dec06/return'],['睡觉','shuìjiào','спать','diary-dec06/sleep'],['午睡','wǔshuì','дневной сон','diary-dec06/nap'],['不要','bú yào','не хочу','diary-dec06/refuse'],['做作业','zuò zuòyè','делать уроки','diary-dec06/homework']],
lera:[['女孩','nǚhái','девочка','school-mystery/word-girl'],['奶奶','nǎinai','бабушка','school-mystery/word-grandma'],['药','yào','лекарство','school-mystery/word-medicine'],['姓','xìng','фамилия','school-mystery/word-surname']]
}
const pool=[[firstWord,firstPy,firstRu],...sets[s]]
const [word,py,ru,clip]=pool[Math.abs(Math.round((Date.parse(today)-Date.parse('2026-12-12'))/86400000))%pool.length]
const label=e=>e[2]==='done'?'Проведено':e[2]==='postponed'?'Перенос':e[2]==='cancelled'?'Урок отменён':(+startOf(e[0])+d.duration*60000<Date.now())?'Статус уточняется':'По плану'
const audio=new Audio(assets+'listen.mp3')
function calendar(){
 let start=(month.getDay()+6)%7,days=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(),out=''
 for(let i=1;i<=days;i++){
 let id=key(new Date(month.getFullYear(),month.getMonth(),i)),e=events.find(j=>j[0]===id)
 out+='<button data-id="'+id+'" class="'+(e?e[2]:'')+(id===today?' today':'')+'" aria-label="'+fmt(date(id))+(e?', '+label(e):'')+'" aria-pressed="'+(id===sel)+'" style="'+(i===1?'grid-column:'+(start+1):'')+'">'+i+'</button>'
 }
 const e=events.find(j=>j[0]===sel)
 $('.cal').innerHTML='<div class="row"><h2>'+fmt(month,{month:'long'})+' '+month.getFullYear()+'</h2><button aria-label="Предыдущий месяц" id="prev">'+icon('left')+'</button><button aria-label="Следующий месяц" id="next">'+icon('right')+'</button></div><div class="grid">'+'Пн Вт Ср Чт Пт Сб Вс'.split(' ').map(x=>'<small>'+x+'</small>').join('')+out+'</div><div class="detail"><strong>'+fmt(date(sel))+' / '+(e===next&&next?'Ближайший урок':e?label(e):'Нет занятия')+'</strong><span>'+(e===next&&next?clock:e?e[1].replace(' · ',' — '):'Свободный день')+'</span></div>'
 for(let n of [-1,1])$(n===1?'#next':'#prev').onclick=()=>{month.setMonth(month.getMonth()+n);sel=events.find(e=>e[0].startsWith(key(month).slice(0,7)))?.[0]||key(month);calendar();$(n===1?'#next':'#prev').focus({preventScroll:true})}
 ui.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{sel=b.dataset.id;calendar();$('[data-id="'+sel+'"]').focus({preventScroll:true})})
 const box=$('#agenda')
 if(box)box.innerHTML='<h2>'+fmt(date(sel),{weekday:'long',day:'numeric',month:'long'})+'</h2><h3>'+(e?e[1].replace(' · ',' — '):'День без урока')+'</h3><p>'+(e?label(e):'Можно повторить слова в своём темпе.')+'</p>'+(e&&e[2]==='planned'&&+startOf(sel)+d.duration*60000>Date.now()?'<p>'+timeFor(sel)+'<br>'+d.duration+' минут</p>':'')+'<a class="cta" href="'+(e&&e===next&&assigned?base+cards[0][2]:base+'#schedule')+'">'+(e&&e===next&&assigned?'Открыть урок':'Расписание в кабинете')+icon('go')+'</a>'
 if(box&&!(e&&e===next&&assigned)){
 const a=box.querySelector('a')
 const past=e?.[2]==='done'&&lessonFor(sel)
 a.href=past||'hsk2-spring.html'
 a.textContent=past?'Вспомнить урок':'Посмотреть план HSK 2'
 }
 if(box&&e?.[2]==='planned'&&startOf(sel)>Date.now()){
 const start=startOf(sel),stamp=x=>x.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//IGA//Mandarin//RU','BEGIN:VEVENT','UID:'+s+sel+'@igachinese.github.io','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'DTEND:'+stamp(new Date(+start+d.duration*60000)),'SUMMARY:Китайский — '+name,'URL:'+new URL('.',location.href).href,'END:VEVENT','END:VCALENDAR',''].join('\r\n')
 const a=document.createElement('a');a.id='save';a.download=s+'-'+sel+'.ics';a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(content);a.textContent='Добавить в мой календарь';box.append(a)
 }
}
if(clip)audio.src='lessons/media/'+clip+'.mp3'

function stats(){
 const data=safeJSON(read((s==='askarchinese'?'askar':s)+'.practice.v2'))
 const rounds=(Array.isArray(data.rounds)?data.rounds:[]).filter(r=>r&&Number.isFinite(r.time)&&Number.isInteger(r.total)&&['life-context','choice','reverse','listen','sentence','gap','traps','tones','sprint','penalty','balloons'].includes(r.kind)&&r.total>0&&Number.isInteger(r.correct)&&r.correct>=0&&r.correct<=r.total)
 const words=Object.entries(data.words||{}).filter(([,v])=>v&&(v.correct>0||v.wrong>0))
 return {rounds,strong:words.filter(([,v])=>v.streak>=2).map(([k])=>k),weak:words.filter(([,v])=>v.weak&&v.wrong>0).map(([k])=>k)}
}
function safeJSON(x){try{return JSON.parse(x)||{}}catch{return {}}}
function chart({rounds,weak,strong}){
 const row=list=>list.length?list.slice(0,10).map(k=>'<span lang="zh">'+escape(k)+'</span>').join(' ')+(list.length>10?' …':''):'Пока нет слов'
 return '<section class="block reveal"><h2>Последние ответы</h2><p>Ответы в тренажёре на этом устройстве. Показаны последние пять раундов с проверкой, без самооценок.</p>'+
 (rounds.length?rounds.slice(-5).map(r=>'<div class="score"><span>'+fmt(new Date(r.time))+' / '+escape(r.mode)+' / '+escape(r.topic)+'</span><meter min="0" max="'+Number(r.total)+'" value="'+r.correct+'"></meter><b>'+r.correct+' из '+Number(r.total)+'</b></div>').join(''):'<p>Здесь появятся результаты после первого раунда с проверкой.</p>')+
 '<div class="words"><div><b>Два верных ответа подряд или больше</b><p>'+row(strong)+'</p></div><div><b>Стоит повторить</b><p>'+row(weak)+'</p></div></div><a class="more" href="trainer.html">Открыть тренажёр '+icon('right')+'</a></section>'
}
function passport(done,st){
 const marks=[['学','Первый шаг',completed.length>0,'Проведён первый урок в календаре'],['五','Пять встреч',completed.length>=5,'Пять проведённых занятий в календаре'],...(noHomework?[]:[['家','Домашка',done,'Текущее задание отмечено в кабинете']]),['练','Практика',st.rounds.length>0,'Есть раунд с проверкой на устройстве'],['字','Знаток слов',st.strong.length>=5,'Пять слов с двумя верными ответами подряд']]
 return '<section class="block reveal"><h2>Паспорт достижений</h2><p>Цветные печати уже твои. Нажми на печать и узнай условие.</p><div class="stamps">'+marks.map(([c,t,ok,why])=>'<button class="'+(ok?'earned':'locked')+'" data-why="'+(ok?'Получено. ':'Как получить? ')+why+'." aria-label="'+t+(ok?', получено':', пока закрыто')+'"><b lang="zh">'+c+'</b>'+t+'</button>').join('')+'</div><div class="explain" aria-live="polite"></div></section>'
}
function mapView(){

 const routes=Array.from({length:10},(_,i)=>i),y=[66,39,55,33,56,72,48,66,36,51]
 return '<section id="trip" class="reveal"><div class="row tools"><h2>Путешествие по Китаю</h2><a href="#dates">Календарь '+icon('right')+'</a></div><div class="land"><div class="pan"><img width="2172" height="724" src="'+assets+'china.webp" alt="Панорама Китая" loading="lazy"><svg viewBox="0 0 1000 100" preserveAspectRatio="none"><polyline points="'+routes.map(i=>(50+i*100)+','+y[i]).join(' ')+'"/></svg>'+routes.map(i=>'<button data-stop="'+i+'" style="left:'+(5+10*i)+'%;top:'+y[i]+'%">'+(i+1)+'</button>').join('')+'</div></div><div class="stage"><div><strong id="place"></strong><p id="topic" aria-live="polite"></p></div><div id="trips"></div></div><small>Игровой маршрут по записям календаря. Один проведённый урок открывает одну остановку. Проведи по карте в сторону, чтобы увидеть весь путь.</small></section>'
}
function bindMap(){
 let current=Math.floor((completed.length-1)/10)
 const buttons=[...ui.querySelectorAll('[data-stop]')],stops=['Пекин','Великая стена','Сиань','Чэнду','Ханчжоу','Гуйлинь','Сучжоу','Шанхай','Нанкин','Сямынь']
 function choose(i){
 const e=completed[current*10+i]
 $('#place').textContent=stops[i]+' / '+(e?fmt(date(e[0])):'Ещё закрыто')
 $('#topic').innerHTML=e?e[1].replace(' · ',' — ')+(lessonFor(e[0])?'<a class="more" href="'+lessonFor(e[0])+'">Вспомнить урок '+icon('right')+'</a>':''):'Откроется после занятия №'+(current*10+i+1)+' в календаре.'
 buttons.forEach((b,j)=>{b.classList.toggle('earned',!!completed[current*10+j]);b.setAttribute('aria-pressed',j===i);b.setAttribute('aria-label',stops[j]+(completed[current*10+j]?' открыто':' закрыто'));b.onclick=()=>choose(j)})
 $('.land').scrollLeft=buttons[i].offsetLeft-$('.land').clientWidth/2
 }
 for(let i=0;i<Math.ceil(completed.length/10);i++){
 const b=document.createElement('button');b.textContent='Путь '+(i+1);b.onclick=()=>{current=i;choose(Math.min(9,completed.length-i*10-1))};if(completed.length>10)$('#trips').append(b)
 }
 choose((completed.length-1)%10)
 ui.querySelectorAll('[data-why]').forEach(b=>b.onclick=()=>{$('.explain').textContent=b.dataset.why})
}

function companion(){
 const panda=s==='askarchinese',bird=s==='lera'
 const face=bird?'<path fill="white" d="M25 67Q12 12 50 14Q76 14 74 40L93 49L72 51Q68 77 25 67"/><path fill="#cf4837" d="M32 20Q43 1 61 19Z"/><path fill="#efaa41" d="M72 39L98 48L72 51Z"/><circle class="blink" cx="56" cy="33" r="4"/>':
 '<circle cx="23" cy="24" r="13"/><circle cx="77" cy="24" r="13"/><ellipse cx="50" cy="46" rx="40" ry="34" fill="'+(panda?'white':'#d99d63')+'"/>'+(panda?'<g fill="#343238"><ellipse cx="31" cy="42" rx="11" ry="14"/><ellipse cx="69" cy="42" rx="11" ry="14"/></g>':'<circle cx="50" cy="13" r="12" fill="#fd8e21"/><path d="M50 4Q51 -4 67 2Q63 10 50 4" fill="green"/>')+'<g class="blink" fill="'+(panda?'white':'#332420')+'"><circle cx="31" cy="42" r="4"/><circle cx="69" cy="42" r="4"/></g><ellipse cx="50" cy="53" rx="6" ry="4"/><path stroke="currentColor" stroke-width="3" d="M41 60Q50 68 59 60" fill="none"/>'
 return '<svg viewBox="0 0 100 90" width="56" height="52" fill="currentColor">'+face+'<path stroke="#b53f34" stroke-width="12" stroke-linecap="round" fill="none" d="M26 71Q50 83 72 71"/></svg>'
}
function heroView(done){
 const url=get('#homework a[href]')?.getAttribute('href'),fresh=url===hw
 const soon=next&&Date.now()>=startOf(next[0])-15*60000
 const zoom=get('.lesson-card a[href^="https://"][href*="zoom"]')?.getAttribute('href')
 let [tag,h,p,u,b]=fresh?[s==='lera'?'Тетрадь / 10–12 мин':s==='katya'?'Домашка / 8–10 мин':'Домашняя игра / 8–12 мин',headline,sub,url,cta]:['Домашняя работа','Пора заниматься','Посмотри, что нужно сделать к уроку.','#homework','К заданиям']
 if(noHomework)[tag,h,p,u,b]=['Прошлый урок',last[1].split(' · ').at(-1),'',lessonFor(last[0])||'#trainers','Вспомнить урок']
 if(done)[tag,h,p,u,b]=['Задание отмечено','Отличная работа!','Хочешь ещё раз пройти сложные слова?','trainer.html','Повторить слова']
 if(!noHomework&&assigned&&next[0]===today&&!soon)[tag,h,p,u,b]=['Сегодня / '+d.duration+' минут',cards[0][0],clock,cards[0][2],'Открыть урок']
 if(soon)[tag,h,p,u,b]=['Встреча с Игорем','Пора на урок',clock,zoom||'#zoom-instructions',zoom?'Войти в Zoom':'Как подключиться']
 const art='<img class="art" fetchpriority="high" width="1020" height="508" src="'+(winter?assets+'winter.webp':'assets/dashboard-hero.webp')+'" alt="">'
 return '<section class="hero">'+art+'<div class="copy"><span class="tag">'+tag+'</span><h2>'+escape(h)+'</h2><p>'+escape(p)+'</p><a class="cta" href="'+escape(u||'#homework')+'">'+icon('play')+b+'</a></div><button id="say" aria-label="Послушать '+word+'">'+icon('sound')+'<b lang="zh">'+word+'</b><span>'+py+'</span></button></section>'
}
const lessons={
 askarchinese:{'11-01':'professii-askar.html','11-15':'askar-fc.html','11-22':'lessons/2026-11-22-press-room.html','11-29':'lessons/riddle-fair.html','12-07':'lessons/2026-12-06-team-snack.html'},
 katya:{'10-18':'time-trainer.html','10-25':'time-trainer.html','11-22':'lessons/2026-11-22-daily-routine.html','12-06':'lessons/two-days.html'},
 lera:{'2027-01-06':'lessons/mitten.html?v=1','12-30':'lessons/lanterns.html?v=1','12-28':'lessons/market-day.html?v=3','12-23':'lessons/day-quest.html?v=2','12-18':'lessons/winter/2026-12-04-rain.html','12-16':'lessons/winter/2026-12-04-rain.html','12-13':'lessons/winter/2026-12-04-rain.html','11-18':'hsk2-backpack.html','11-20':'hsk2-tickets.html','11-25':'lessons/2026-11-25-platform-change.html','11-27':'lessons/rail-time.html','12-02':'lessons/2026-12-02-school-mystery.html','12-04':'lessons/2026-12-02-school-mystery.html#pharmacy','12-09':'lessons/winter/2026-12-04-rain.html'}
}[s]
const lessonFor=x=>lessons[x]||(x?.startsWith('2026-')&&lessons[x.slice(5)])
const catalog=new Map()
function add(url,title,type){
 if(!url||url.startsWith('#')||catalog.has(url)||url==='console.html')return
 catalog.set(url,{title:title.trim(),type})
}
add(cards[0][2],cards[0][0],'Уроки')
add('lessons/lanterns.html?v=1','Под фонарями','Уроки')
add('hsk2-spring.html','План HSK 2 на январь — март 2027','Справочники')
add('lessons/market-day.html?v=3','До сеанса. Зимний рынок','Уроки')
add('lessons/day-quest.html?v=2','До сеанса. Первая часть','Уроки')
add('wrapped-2026.html','Итоги 2026 года','Отчёты')
add('lessons/homework-dec23-weather.html?v=23a','Погода и встреча у книжного','Домашки')
add('lessons/media/weather23.pdf?v=23a','Погода и встреча у книжного. PDF','Домашки')
add('lessons/homework-reply.html?v=23a','Ответ Сяоюй','Домашки')
add('lessons/homework-meeting.html','Где встретимся?','Домашки')
add('lessons/2026-12-11-notebook-fix.html','Следы в школе. Разбор ошибок','Уроки')
add('lessons/winter/2026-12-04-rain.html','Окно между дождями','Уроки')
add('lessons/winter/2026-12-09-map.html','Поворот у книжного','Уроки')
add('hsk2-december.html','Архив. План HSK 2 на декабрь 2026','Справочники')
add('report-6.html','Итоги абонемента №6. Ноябрь и декабрь 2026','Отчёты')
add(get('#homework a')?.getAttribute('href'),get('#homework label')?.textContent||'Задание','Домашки')
add('trainer.html','Слова, аудирование и прописи','Тренажёры')
add('life-stories.html','Китайский в жизни','Тренажёры')
const more={
 askarchinese:[['lessons/homework-worksheet-nov29.html','Печатный лист. Ярмарка загадок','Домашки']],
 katya:[],
 lera:[['lessons/homework-pharmacy.html','В аптеке','Домашки'],['hsk2-tickets-homework.html','Билеты и напитки','Домашки'],['homework-hsk2.html','Восемь слов и четыре истории','Домашки'],['lessons/hsk2-diagnostic.html','Пробный HSK 2','Тренажёры'],['lessons/media/school-mystery/worksheet-2026-12-02.pdf','Следы в школе. Рабочий лист','Домашки']]
}[s]
more.forEach(r=>add(...r))
document.querySelectorAll('#trainers a[href],#new-student-lesson a[href],.hero a[href]').forEach(a=>{
 const url=a.getAttribute('href')
 const title=(a.querySelector('h3,h4,strong,.materials-list span')||a).textContent.replace(/→/g,'').trim().split(' · ')[0]
 add(url,title,/homework/.test(url)?'Домашки':lessonFor('2026-11-22')===url||/^lessons\/2026|^lessons\/riddle|^hsk2-(backpack|tickets)/.test(url)?'Уроки':'Тренажёры')
})
const covers={
 'lessons/mitten.html?v=1':'lessons/media/mitten/cover.webp',
 'hsk2-spring.html':'assets/topics/dates.webp',
 'lessons/lanterns.html?v=1':'lessons/media/lanterns/street.webp',
 'lessons/market-day.html?v=3':'lessons/market.webp',
 'lessons/day-quest.html?v=2':'lessons/media/day/0.webp',
 'wrapped-2026.html':'assets/desk/new-year.webp',
 'lessons/homework-dec23-weather.html?v=23a':'lessons/media/weather23.webp',
 'lessons/media/weather23.pdf?v=23a':'lessons/media/weather23.webp',
 'report-6.html':'lessons/media/day/0.webp',
 'life-stories.html':'assets/life-stories/scenes.webp',
 'trainer.html':'assets/practice-hero.webp',
 'lessons/chess-talk.html':'assets/topics/chess.webp',
 'lessons/2026-12-13-transfer-club.html':'assets/desk/1.webp',
 'lessons/homework-dec13-detective.html':'lessons/media/transfer-world/phone.webp',
 'lessons/homework-worksheet-nov29.html':'lessons/media/riddle-fair/apple.webp',
 'lessons/homework-riddle-lockers.html':'lessons/media/team-studio/locks.webp',
 'lessons/2026-12-06-team-snack.html':'lessons/media/dec06/cover.webp',
 'lessons/2026-11-22-press-room.html':'lessons/media/press-room/scene.webp',
 'lessons/riddle-fair.html':'lessons/media/riddle-fair/hero.webp',
 'games.html':'assets/topics/lego.webp','professii-askar.html':'assets/askar-fc/professions.webp',
 'voprosy-askar.html':'assets/topics/me.webp','homework-penalties.html':'assets/topics/football.webp',
 'askar-fc.html':'assets/desk/2.webp','askar-fc.html#stars':'lessons/media/press-room/studio/trophy.webp',
 'lessons/two-days.html':'assets/desk/1.webp','lessons/homework-dec06-diaries.html':'lessons/media/daily-routine/studio/study.webp',
 'lessons/2026-11-22-daily-routine.html':'lessons/media/daily-routine/studio/hero.webp',
 'time-trainer.html':'assets/topics/time.webp','capybara-jobs.html':'assets/topics/professions.webp',
 'homework-time.html':'assets/topics/dates.webp','homework-daily-routine.html':'assets/desk/2.webp',
 'lessons/winter/2026-12-04-rain.html':'assets/desk/1.webp','lessons/homework-pharmacy.html':'assets/desk/2.webp',
 'lessons/2026-12-11-notebook-fix.html':'lessons/media/school-mystery/lin-xiaoyu.webp',
 'lessons/2026-12-02-school-mystery.html':'lessons/media/school-mystery/closing.webp',
 'lessons/rail-time.html':'lessons/media/rail-time/hero.webp','hsk2-tickets.html':'assets/tickets/onboard.webp',
 'hsk2-tickets-homework.html':'assets/topics/transport.webp','hsk2-backpack.html':'assets/backpack/station-counter.webp',
 'lessons/2026-11-25-platform-change.html':'lessons/media/platform-change/scene.webp',
 'hsk2-platform-homework.html':'lessons/media/platform-change/studio/check.webp',
 'lessons/hsk2-diagnostic.html':'assets/topics/self.webp','hsk2-december.html':'assets/topics/dates.webp',
 'hsk2_3.html':'assets/topics/routine.webp','govorilka.html':'assets/topics/greetings.webp','govorilka-2.html':'assets/topics/phones.webp',
 'homework-nov18-words.html':'lessons/media/rail-time/everyday.webp','homework-hsk2.html':'assets/topics/time.webp'
}
for(const [url,item] of catalog){
 if(url.startsWith('https://'))item.type='Справочники'
 if(url==='lessons/rail-time.html'||url==='professii-askar.html')item.type='Уроки'
 if(url==='lessons/two-days.html')item.title='Два дня — два расписания и транспорт'
 if(url==='lessons/2026-12-11-notebook-fix.html')item.title='Следы в школе. Разбор ошибок'
 if(url==='askar-fc.html#stars')item.title='Кубок звёзд'
}
const filters=['Все','Уроки','Домашки','Тренажёры','Отчёты',...([...catalog.values()].some(x=>x.type==='Справочники')?['Справочники']:[])]
function library(){
 return '<div class="filter"><input type="search" id="find" name="materials" autocomplete="off" aria-label="Поиск материалов" placeholder="Например, слова…"><div>'+filters.map((v,i)=>'<button data-type="'+i+'" aria-pressed="'+(!i)+'">'+v+'</button>').join('')+'</div></div><div class="shelf">'+[...catalog].map(([url,item])=>'<a class="resource" data-group="'+filters.indexOf(item.type)+'" href="'+escape(url)+'" '+(url.startsWith('https://')?'target="_blank" rel="noopener noreferrer"':'')+'><img width="80" height="80" loading="lazy" alt="" src="'+(covers[url]||'assets/dashboard-hero.webp')+'"><div><small>'+item.type+'</small><strong>'+escape(item.title)+'</strong></div>'+icon('right')+'</a>').join('')+'</div><p id="none" hidden>Ничего не найдено. Попробуй другое слово или выбери «Все».</p><slot name="extra"></slot>'
}
function wireLibrary(){
 let group=0
 const filter=()=>{
 const query=$('#find').value.trim().toLowerCase().replaceAll('ё','е')
 let n=0
 ui.querySelectorAll('[data-group]').forEach(a=>{a.hidden=!!(group&&+a.dataset.group!==group)||!a.textContent.toLowerCase().replaceAll('ё','е').includes(query);if(!a.hidden)n++})
 $('#none').hidden=!!n
 }
 $('#find').oninput=filter
 ui.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{group=+b.dataset.type;ui.querySelectorAll('[data-type]').forEach(t=>t.setAttribute('aria-pressed',t===b));filter()})
}
function brief(st,done){
 const recent=st.rounds.filter(r=>r.time>=Date.now()-7*86400000&&r.time<=Date.now())
 const total=recent.reduce((n,r)=>n+Number(r.total),0),correct=recent.reduce((n,r)=>n+r.correct,0)
 const cells=[['Уроков за 30 дней',completed.filter(e=>date(e[0])>now-30*86400000&&e[0]<=today).length],['Домашняя работа',noHomework?'Не задана':done?'Отмечена':'Без отметки'],['Верно за 7 дней',total?correct+' из '+total:'Нет данных']]

 return '<section class="brief"><h2>Семейный обзор</h2><div class="numbers">'+cells.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div><p>Занятия взяты из журнала. Отметка и ответы в тренажёре видны только в этом браузере.</p></section>'
}
function familyGame(){
 return '<article class="familyGame"><div><small>Вместе с родителями</small><h2>Кто узнает слово?</h2><p>Послушайте вместе. Пусть ребёнок переведёт слово и придумает с ним фразу. Поменяйтесь ролями.</p><button id="sample" class="cta">'+icon('sound')+' Слушать</button><button id="reveal">Ответ</button></div><div class="flip"><b lang="zh" id="char">?</b><span id="meaning" aria-live="polite"></span><button id="again">Другое слово</button></div></article>'
}
function wireGame(){
 let idx=pool.findIndex(x=>x[0]===word)
 const play=()=>{audio.src=pool[idx][3]?'lessons/media/'+pool[idx][3]+'.mp3':assets+'listen.mp3';audio.play().catch(()=>$('#meaning').textContent='Нажмите «Слушать» ещё раз.')}
 $('#sample').onclick=play
 $('#reveal').onclick=()=>{$('#char').textContent=pool[idx][0];$('#meaning').textContent=pool[idx][1]+' — '+pool[idx][2];$('.flip').classList.add('answer')}
 $('#again').onclick=()=>{idx=(idx+1)%pool.length;$('.flip').classList.remove('answer');$('#char').textContent='?';$('#meaning').textContent='';play()}

}
const pageNames={'#voice':7,'#dates':1,'#schedule':1,'#zoom-instructions':1,'#family':2,'#parents':3,'#journal':3,'#subscription-history':3,'#homework':4,'#trainers':5,'#archive':5,'#progress':6,'#learning-results':6,'#kungfu':5}
const tabs=['Главная','Календарь','Родителям','Отчёты и журнал','Домашняя работа','Все материалы','Мой прогресс','Мой голос']
const navigation='<div class="quick"><a href="#homework">Домашка</a><a href="#trainers">Материалы</a><a href="#progress">Мой прогресс</a><a href="#journal">Журнал</a></div>'
function screen(page,done,st){
 const heading='<div class="row greeting"><h1>'+tabs[page]+'</h1><a class="more" href="#home">На главную</a></div>'
 if(page===3)return heading+'<a class="more" href="#family">Семейный обзор</a><slot name="reports"></slot><slot name="history"></slot>'
 if(page===4&&noHomework)return heading+'<slot name="tasks"></slot>'
 if(page===4)return heading+'<div class="work"><slot name="tasks"></slot><aside><img width="560" height="380" src="'+assets+'1.webp" alt=""><h2>После задания</h2><p>Проверь отметку на этой странице. Если всё готово, можно повторить слова.</p><a class="more" href="life-stories.html">Китайский в жизни '+icon('right')+'</a></aside></div>'
 if(page===5)return heading+library()
 if(page===7)return heading+studio()
 if(page===6)return heading+pathway()+tree()+passport(done,st)+chart(st)+mapView()+'<slot name="record"></slot>'
}
function meetings(){
 const meeting=get('.lesson-card a[href*="zoom.us/"]')
 return '<section class="block"><h2>Как подключиться</h2>'+(meeting?'<a class="cta" rel="noopener noreferrer" target="_blank" href="'+escape(meeting.href)+'">Войти в Zoom</a><p>Если приложение не открылось, попробуйте открыть ссылку в браузере.</p>':'<p>Ссылка на встречу у преподавателя в переписке.</p>')+'<a href="#journal" class="more">Журнал занятий '+icon('right')+'</a></section>'
}

const conditions=matchMedia('(prefers-reduced-motion: reduce)')
let animated=read('desk:motion')!=='off'&&!conditions.matches,observer
function motion(){
 host.classList.toggle('quiet',!animated)
 $('#motion').textContent=animated?'Отключить эффекты':'Включить эффекты'
 $('#motion').onclick=()=>{animated=!animated;try{localStorage.setItem('desk:motion',animated?'on':'off')}catch{}motion()}
}
function weather(){
 const layer=$('.weather')
 if(!layer)return
 const season=winter?'snow':now.getMonth()<5?'petals':now.getMonth()<8?'sun':'leaves'
 layer.className='weather '+season
 layer.innerHTML=Array.from({length:42},(_,i)=>'<i style="left:'+((i*37)%101)+'%;animation-delay:-'+i*1.72+'s;animation-duration:'+(8+i%9)+'s;--size:'+(3+i%5)+'px"></i>').join('')
}
const journalKey=s+'-studio-v1'
const todayMonth=today.slice(0,7)
const localMonth=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'}).slice(0,7)
const nice=t=>new Date(t).toLocaleString('ru',{dateStyle:'medium',timeStyle:'short'})
const prompts={askarchinese:['球队','Назови любимого игрока и закажи для него напиток.','Панда радуется вместе с тобой!'],katya:['一天','Скажи, когда ты встаёшь и что делаешь потом.','Минмин даёт пять!'],lera:['学校','Расскажи, кого ждали у школы и где нашли рюкзак.','Журавль радуется вместе с тобой!']}[s]
let cleanup=()=>{},recording=false,selectedMonth=todayMonth
const spokenStore=()=>new Promise((resolve,reject)=>{
 const req=indexedDB.open(journalKey,1)
 req.onupgradeneeded=()=>req.result.createObjectStore('voice',{keyPath:'time'})
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})
async function voiceData(action='getAll',value){
 const db=await spokenStore()
 try{return await new Promise((ok,fail)=>{
 const tx=db.transaction('voice',action==='getAll'?'readonly':'readwrite'),table=tx.objectStore('voice')
 const req=value===undefined?table[action]():table[action](value)
 tx.oncomplete=()=>ok(req.result)
 tx.onabort=()=>fail(tx.error)
 })}finally{db.close()}
}
const skillRows=[
 ['Слушаю','listen tones','Различай слова и тоны на слух.','trainer.html#topics'],
 ['Читаю','choice reverse traps sprint penalty balloons','Узнавай слова и выбирай перевод.','trainer.html#topics'],
 ['Строю фразы','sentence gap life-context','Собирай предложения и отвечай в диалогах.','life-stories.html'],
 ['Пишу','','Обведи иероглиф по порядку черт.','trainer.html#writing'],
 ['Говорю','','Сравни две записи одной темы.','#voice']
]
function evidence(st,clips,m){
 const data=safeJSON(read((s==='askarchinese'?'askar':s)+'.practice.v2'))
 const include=t=>Number.isFinite(t)&&t>0&&t<=Date.now()&&(!m||localMonth(t)===m)
 const r=st.rounds.filter(x=>include(x.time))
 const n=m?(Array.isArray(data.penLog)?data.penLog.filter(include).length:0):Object.values(data.writing||{}).reduce((a,b)=>a+(Number.isInteger(b)&&b>0?b:0),0)
 return skillRows.map(([,types],i)=>{
 const samples=r.filter(x=>types.split(' ').includes(x.kind))
 return i>2?[i===3?n:clips.filter(x=>include(x.time)).length]:[samples.reduce((a,x)=>a+x.correct,0),samples.reduce((a,x)=>a+x.total,0)]
 })
}
function measure(row,i){
 if(row.length===1)return row[0]?((i===3?'Прописей выполнено — ':'Записей — ')+row[0]):'Нет данных'
 return row[1]?row[0]+' из '+row[1]+' верно':'Нет данных'
}
function tree(){
 return '<section class="study"><h2>Практика по навыкам</h2><p>Открой навык, чтобы выбрать упражнение.</p><div id="branches"></div></section>'
}
async function branches(st){
 const el=$('#branches')
 let clips
 try{clips=await voiceData()}catch{}
 if(!el?.isConnected)return
 el.innerHTML=evidence(st,clips||[]).map((r,i)=>{
 const [title,,desc,url]=skillRows[i]
 return '<details class="'+(r.at(-1)?'grown':'')+'"><summary><span>'+title+'</span><small>'+(i===4&&!clips?'Хранилище недоступно':measure(r,i))+'</small></summary><p>'+desc+'</p><a class="more" href="'+url+'">Начать практику</a></details>'
 }).join('')+'<p>По сохранённым раундам этого браузера. Прописи и записи показывают объём практики, без оценки качества.</p>'
}
function studio(){
 return '<section class="study voice"><h2>Запись до одной минуты</h2><p>'+(getScene().steps.every(v=>v.ok)?theme[4]:prompts[1])+'</p><p>Запись остаётся в этом браузере. Скачай важные записи до очистки данных.</p><label>Тема записи<input id="caption" name="caption" autocomplete="off" maxlength="70" value="'+({askarchinese:'Моя команда',katya:'Мой день',lera:'У школы'})[s]+'"></label><button class="cta" id="rec">Записать голос</button><span id="seconds"></span><p role="status" id="status"></p><div id="compareVoice"></div><div id="tracks"></div></section>'
}
function wireVoice(){
 const button=$('#rec'),status=$('#status'),tracks=$('#tracks'),caption=$('#caption')
 let stream,rec,timer,tick,closed=false,urls=[]
 const free=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
 const release=()=>{stream?.getTracks().forEach(t=>t.stop());clearTimeout(timer);clearInterval(tick)}
 async function list(){
 const items=await voiceData()
 if(closed)return
 free()
 compareVoice(items,urls)
 tracks.innerHTML=items.length?'<h2>Все записи</h2>':'<p>Первая запись появится здесь.</p>'
 for(const item of items.reverse()){
 const url=URL.createObjectURL(item.blob);urls.push(url)
 const box=document.createElement('div')
 box.innerHTML='<strong>'+escape(item.title)+'</strong> <small>'+nice(item.time)+'</small><audio preload="none" controls aria-label="'+escape(item.title)+'" src="'+url+'"></audio><a download="mandarin-'+item.time+'.'+(item.blob.type.includes('mp4')?'m4a':'webm')+'" href="'+url+'">Скачать</a> <button>Удалить</button>'
 box.querySelector('button').onclick=async()=>{if(confirm('Удалить эту запись из браузера?')){try{await voiceData('delete',item.time);await list()}catch{status.textContent='Не удалось удалить запись.'}}}
 tracks.append(box)
 }
 }
 list().catch(()=>{button.disabled=true;status.textContent='Хранилище недоступно. Разреши сайту хранить данные.'})
 button.onclick=async()=>{
 if(rec?.state==='recording'){button.disabled=true;rec.stop();return}
 button.disabled=true;status.textContent='Разреши доступ к микрофону…'
 try{
 if(!window.MediaRecorder||!navigator.mediaDevices)throw Error()
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(closed){release();return}
 const chunks=[],time=Date.now(),title=caption.value.trim()||'Устная практика'
 rec=new MediaRecorder(stream)
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 rec.onstop=async()=>{
 release();recording=false
 const blob=new Blob(chunks,{type:chunks[0]?.type||rec.mimeType})
 try{
 if(!blob.size)throw Error()
 await voiceData('put',{time,title,blob})
 if(!closed){status.textContent='Запись сохранена.';await list();celebrate('Голос сохранён',true)}
 }catch{status.textContent='Не удалось сохранить запись. Проверь свободное место.'}
 button.textContent='Записать ещё';button.disabled=false
 }
 rec.start();recording=true;button.disabled=false;button.textContent='Остановить и сохранить';status.textContent='Идёт запись.'
 tick=setInterval(()=>{if(!closed)$('#seconds').textContent=' '+Math.floor((Date.now()-time)/1000)+' с'},500)
 timer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},60000)
 }catch{release();button.disabled=false;status.textContent='Микрофон недоступен. Проверь разрешения и открой страницу в современном браузере.'}
 }
 cleanup=()=>{closed=true;if(rec?.state==='recording')rec.stop();release();free()}
}
window.addEventListener('beforeunload',e=>{if(recording){e.preventDefault();e.returnValue=''}})
window.addEventListener('pagehide',()=>cleanup())
function reportView(){
 return '<section class="study" id="month"><h2>Отчёт за месяц</h2><label>Месяц <input type="month" autocomplete="off" name="month" id="period" max="'+todayMonth+'" value="'+selectedMonth+'"></label><div id="results" aria-live="polite"></div><button class="more" id="paper">Печать / Сохранить в PDF</button><details class="exchange"><summary>Передать результаты на другое устройство</summary><p>На устройстве ученика задай пароль от 12 символов и сохрани файл в общей папке. На другом устройстве открой этот кабинет и выбери файл с тем же паролем. Пароль передай отдельно. В файле только итоги за выбранный месяц без голоса и текстов.</p><label>Пароль для файла<input id="password" name="report-pass" type="password" autocomplete="new-password" minlength="12"></label><button id="sendFile">Сохранить файл</button><label>Открыть файл с другого устройства<input id="receive" type="file" name="report" accept=".mandarin"></label><div hidden id="folder"><h3>Общая папка</h3><p>На компьютере ученика выбери папку, которая синхронизируется с семьёй. Оставь этот отчёт открытым и занимайся в соседней вкладке. На компьютере родителя открой созданный файл для наблюдения. При выходе из раздела обмен остановится.</p><button id="publish">Создать файл в папке</button><button id="follow">Следить за файлом</button><button hidden id="disconnect">Остановить обмен</button><small id="filename"></small></div><p role="status" id="syncMsg"></p></details></section>'
}
function monthPanel(st){
 let snapshot,version=0
 const box=$('#results'),input=$('#period'),msg=$('#syncMsg'),send=$('#sendFile')
 const show=(o,remote=false)=>{
 const lessons=completed.filter(e=>e[0].startsWith(o.m))
 box.innerHTML='<h3>'+escape(name)+' / '+fmt(date(o.m+'-01'),{month:'long',year:'numeric'})+'</h3><p>'+(remote?'Из файла от '+nice(o.time):'На этом устройстве')+'</p><p>Проведено уроков по журналу — '+lessons.length+'</p>'+lessons.map(e=>'<div>'+fmt(date(e[0]))+' — '+e[1]+'</div>').join('')+o.rows.map((r,i)=>'<div class="line"><b>'+skillRows[i][0]+'</b><span>'+(r===null?'Недоступно':measure(r,i))+'</span></div>').join('')+'<small>Только сохранённые раунды с проверкой, включая ответы с подсказками. История тренажёра ограничена 100 раундами. Прописи без даты исключены. Записи учитываются по количеству, пока они сохранены.</small>'+(remote?'<button id="local">Вернуться к своим данным</button>':'')
 if(current&&last[0].startsWith(o.m))box.insertAdjacentHTML('beforeend','<div><h3>От Игоря · '+fmt(date(last[0]))+'</h3><p>'+summary+'</p><strong>Попробуйте дома</strong><p>'+tip+'</p><strong>Следующая цель</strong><p>'+course[2]+'</p></div>')
 if(remote)$('#local').onclick=refresh
 }
 async function refresh(){
 const n=++version,m=input.value
 send.disabled=true;msg.textContent='';snapshot=null
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)||m>todayMonth){box.textContent='Выбери текущий или прошедший месяц.';return}
 selectedMonth=m
 let clips
 try{clips=await voiceData()}catch{}
 if(n!==version||!box.isConnected)return
 const rows=evidence(st,clips||[],m);if(!clips)rows[4]=null
 snapshot={s,m,rows,time:Date.now()};show(snapshot);send.disabled=false
 }
 input.onchange=refresh;refresh()
 $('#paper').onclick=()=>{if(box.querySelector('h3')){host.classList.add('monthOnly');window.print()}else msg.textContent='Сначала выберите месяц с доступным отчётом.'}
 const bytes=new TextEncoder()
 async function secret(salt){
 const pass=$('#password').value
 if(pass.length<12){$('#password').focus();throw Error('short')}
 const raw=await crypto.subtle.importKey('raw',bytes.encode(pass),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 const fail=e=>msg.textContent=e.message==='short'?'Введи не менее 12 символов.':'Проверь пароль, файл и кабинет ученика.'
 send.onclick=async()=>{
 const data=snapshot
 if(!data)return
 send.disabled=true
 try{
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const buf=await crypto.subtle.encrypt({name:'AES-GCM',iv},await secret(salt),bytes.encode(JSON.stringify(data)))
 const a=document.createElement('a');a.download=data.m+'.mandarin';a.href=URL.createObjectURL(new Blob([salt,iv,buf]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 msg.textContent='Файл подготовлен. Повтори передачу после новых занятий.'
 }catch(e){fail(e)}finally{send.disabled=false}
 }
 $('#receive').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(file)await receiveFile(file)
 }
 async function receiveFile(file){
 try{
 if(file.size>4096)throw Error()
 const a=new Uint8Array(await file.arrayBuffer())
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(16,28)},await secret(a.slice(0,16)),a.slice(28))
 const o=JSON.parse(new TextDecoder().decode(data))
 if(o.s!==s||typeof o.m!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(o.m)||!Number.isFinite(o.time)||!Array.isArray(o.rows)||o.rows.length!==5||!o.rows.every((r,i)=>i===4&&r===null||Array.isArray(r)&&r.length===(i<3?2:1)&&r.every(x=>Number.isSafeInteger(x)&&x>=0)&&(i>=3||r[0]<=r[1])))throw Error()
 version++;input.value=o.m;send.disabled=true;show(o,true);msg.textContent='Открыто для просмотра. Местные результаты сохранены отдельно.'
  }catch(e){fail(e);if(!stopped)throw e}
 }
 const folder=$('#folder')
 let handle,mode,busy=false,previous='',timer,stopped=true
 function stop(){
 stopped=true;clearInterval(timer);handle=null;previous=''
 input.disabled=false;$('#password').disabled=false
 $('#receive').disabled=false;send.disabled=!snapshot
 folder.querySelectorAll('button').forEach(b=>b.hidden=b.id==='disconnect')
 }
 cleanup=stop
 async function tick(){
 if(busy||stopped||!folder.isConnected)return
 busy=true
 try{
 if(mode==='publish'){
 const clips=await voiceData()
 const rows=evidence(stats(),clips,input.value)
 if(JSON.stringify(rows)===previous)return
 const o={s,m:input.value,time:Date.now(),rows}
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const buf=await crypto.subtle.encrypt({name:'AES-GCM',iv},await secret(salt),bytes.encode(JSON.stringify(o)))
 if(stopped)return
 const out=await handle.createWritable()
 await out.write(new Blob([salt,iv,buf]));await out.close()
 snapshot=o;previous=JSON.stringify(rows);show(o)
 }else{
 const file=await handle.getFile()
 if(previous===file.lastModified)return
 if(stopped)return
 await receiveFile(file)
 if(!$('#local'))throw Error()
 $('#local').hidden=true
 previous=file.lastModified
 }
 msg.textContent='Синхронизация включена. Обновлено в '+new Date().toLocaleTimeString('ru')
 }catch(e){stop();msg.textContent='Проверь доступ к общей папке, пароль и файл. Затем подключись заново.'}
 finally{busy=false}
 }
 folder.hidden=!(window.showDirectoryPicker&&window.showOpenFilePicker)
 folder.querySelectorAll('button').forEach(b=>b.onclick=async()=>{
 if(b.id==='disconnect'){stop();msg.textContent='Синхронизация остановлена.';return}
 if($('#password').value.length<12){fail(Error('short'));return}
 try{
 mode=b.id
 if(mode==='publish'){
 if(!snapshot||$('#local')){msg.textContent='Сначала выбери месяц со своими данными.';return}
 const dir=await window.showDirectoryPicker({mode:'readwrite'})
 const filename='study-'+crypto.randomUUID()+'.mandarin'
 handle=await dir.getFileHandle(filename,{create:true})
 }else{
 ;[handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'Отчёт',accept:{'application/octet-stream':['.mandarin']}}]})
 }
 if(!folder.isConnected)return
 $('#filename').textContent=handle.name
 stopped=false
 input.disabled=true;$('#password').disabled=true;$('#receive').disabled=true;send.disabled=true
 folder.querySelectorAll('button').forEach(x=>x.hidden=x.id!=='disconnect')
 timer=setInterval(tick,15000);await tick()
 }catch(e){stop();if(e.name!=='AbortError')fail(e)}
 })

}
window.addEventListener('afterprint',()=>host.classList.remove('monthOnly'))
function celebrate(reason,force=false){
 const key=journalKey+':'+d.revision+':'+reason
 if(!force&&read(key))return
 try{localStorage.setItem(key,'1')}catch{}
 const avatar=$('#avatar'),notice=$('#bubble')
 avatar.classList.remove('happy')
 notice.hidden=false;notice.textContent=reason+'. '+prompts[2]
 requestAnimationFrame(()=>avatar.classList.add('happy'))
 clearTimeout(celebrate.timer)
 celebrate.timer=setTimeout(()=>{notice.hidden=true},4800)
}

const theme={
 askarchinese:['На связи агент','Собери номер из трёх пар. В каждой записи звучат две цифры.','Принять звонок','Номер собран','Назови весь номер. В телефоне единица звучит как yāo.','Клуб Аскара','Код'],
 katya:['Дневники подруг','Восстанови дневник по голосовым. Слушай, кто что делает и когда.','Включить дневник','Дневник восстановлен','Сравни утро девочек и расскажи о своём.','Студия Кати','Дневник'],
 lera:['Три сообщения из школы','Вспомни, как сказать «в классе» и «у школьных ворот». Послушай, где ждут девочку.','Получить улику','Маршрут восстановлен','Объясни бабушке, где теперь девочка и где её ждать.','Бюро Леры','Улика']
}[s]
const scenes={
askarchinese:[
 ['transfer-world/audio/tile-42','Первые две цифры','幺、零','yāo, líng','10','01','16','幺 — это 1, 零 — это 0.'],
 ['transfer-world/audio/tile-40','Середина номера','一、六','yī, liù','16','61','10','Первый звук — yī, второй — liù.'],
 ['transfer-world/audio/tile-41','Последняя пара','零、幺','líng, yāo','01','10','06','Сначала ноль. Слушай, что идёт за ним.']],
katya:[
 ['diary-dec06/keke-am','Когда Кэ-кэ встаёт?','早上六点起床，六点半吃早饭。','Zǎoshang liù diǎn qǐchuáng, liù diǎn bàn chī zǎofàn.','06:00','06:30','08:30','起床 — вставать. Второе время относится к завтраку.'],
 ['diary-dec06/xiaoyu-am','Когда встаёт Сяоюй?','早上八点半起床，九点吃早饭。','Zǎoshang bā diǎn bàn qǐchuáng, jiǔ diǎn chī zǎofàn.','08:30','08:00','09:00','Полчаса передаёт слово 半 bàn.'],
 ['diary-dec06/xiaoyu-noon','Когда Сяоюй обедает?','中午十二点半吃午饭。','Zhōngwǔ shí’èr diǎn bàn chī wǔfàn.','12:30','12:00','13:00','Слушай, есть ли 半 после 点.']],
lera:[
 ['notebook-fix/s-jiaoshi','Где девочка в начале?','她现在在教室。','Tā xiànzài zài jiàoshì.','教室','图书馆','校门口','Слушай слово после второго zài.'],
 ['notebook-fix/s-dengta','Где ждёт бабушка?','她奶奶在校门口等她。','Tā nǎinai zài xiàoménkǒu děng tā.','校门口','教室','图书馆','Место названо перед 等她 — ждёт её.'],
 ['notebook-fix/s-library','Куда ушла девочка?','她现在不在教室，在图书馆。她奶奶还在校门口等她。','Tā xiànzài bú zài jiàoshì, zài túshūguǎn. Tā nǎinai hái zài xiàoménkǒu děng tā.','图书馆','校门口','教室','不在 отрицает первое место. Бабушка остаётся у ворот.']]
}[s]
const sceneKey=s+':listening-room:dec12'
const getScene=()=>{const v=safeJSON(read(sceneKey));return Array.isArray(v.steps)&&v.steps.length===3?v:{steps:[{},{},{}],current:0}}
const places={'教室':'класс','校门口':'школьные ворота','图书馆':'библиотека'}
const titleOf=v=>places[v]||v
function soundTrace(){
 const a=getScene()
 return '<section class="trace"><h2>Как '+name+' слушает китайский</h2><p>'+theme[1]+'</p>'+(!a.steps.some(v=>v.first)?'<p>Пока нет ответов в этом браузере. Попробуйте вместе на главной.</p>':'')+a.steps.map((v,i)=>!v.first?'':'<div><button data-replay="'+i+'" aria-label="Слушать задание '+(i+1)+'">'+icon('sound')+'</button><div><strong>'+scenes[i][1]+'</strong><p>'+nice(v.time)+'<br>Первый ответ — '+escape(titleOf(v.first))+(v.hintFirst?' с подсказкой':'')+'. '+(v.first===scenes[i][4]?'Верно.':v.ok?'После исправления — '+titleOf(scenes[i][4])+'.':'Пока в работе.')+(v.hint&&!v.hintFirst?' После ответа появилась подсказка.':'')+'</p></div></div>').join('')+'<a class="more" href="#home">Открыть разминку</a></section>'
}
function highlights(){
 const greeting='<a class="yearLink" href="wrapped-2026.html"><span><span lang="zh-CN">新年快乐</span> Лера, с Новым годом!</span><strong>Итоги 2026 года '+icon('go')+'</strong></a>'
 const lessonLabel=assigned?get('#new-student-lesson .new-lesson-label').textContent:'Материалы к уроку '+fmt(date(d.lesson_date.slice(0,10)))
 const lesson=link?'<a class="lanternLink" href="'+escape(cards[0][2])+'"><div><span>'+escape(lessonLabel)+'</span><strong>'+escape(cards[0][0])+'</strong><p>На катке пропала варежка. Поможешь Линь её найти?</p><b>Открыть урок '+icon('go')+'</b></div></a>':''
 const plan='<a class="springPlan" href="hsk2-spring.html"><span>План подготовки к HSK 2</span><strong>Январь — март 2027 '+icon('go')+'</strong></a>'
 return '<div class="highlights">'+greeting+lesson+plan+'</div>'
}
function room(hero){
 const schedule='<a class="appointment" href="#dates">'+(next?'<strong>'+fmt(date(next[0]))+'</strong> '+clock:'Расписание')+icon('right')+'</a>'
 return '<div class="opening"><div><h1>'+(noHomework?'Домашнего задания нет':'Привет, '+name+'!')+'</h1></div>'+schedule+'</div><div class="theatre">'+hero+'<div class="console"></div></div><div class="after"></div>'
}
function runScene(){
 const shell=$('.theatre'),copy=$('.hero .copy'),dock=$('.console'),a=getScene()
 const direct=copy.querySelector('a').cloneNode(true)
 const taskTitle=copy.querySelector('h2').textContent
 const short=copy.querySelector('.tag').textContent
 const original=copy.innerHTML
 const live=next&&Date.now()>=startOf(next[0])-900000
 $('.after').innerHTML='<div><small>'+escape(short)+'</small><h2>'+escape(taskTitle)+'</h2></div>'
 $('.after').append(direct)
 const hwLink=document.createElement('a');hwLink.href='#homework';hwLink.className='checktask';hwLink.textContent='Отметить домашку'
 if(!noHomework)$('.after div').append(hwLink)
 let seq=0
 const reveal=()=>requestAnimationFrame(()=>{if(dock.getBoundingClientRect().bottom>innerHeight-90)dock.scrollIntoView({block:'end'})})
 const save=()=>{try{localStorage.setItem(sceneKey,JSON.stringify(a))}catch{$('.result').textContent='Браузер не сохраняет ответы. Можно продолжить здесь.'}}
 function play(i,rate=1){
 reveal();const id=++seq
 audio.pause();audio.src='lessons/media/'+scenes[i][0]+'.mp3'
 audio.playbackRate=rate
 audio.onplaying=()=>{if(id===seq){shell.classList.add('onair')}}
 audio.onended=()=>{shell.classList.remove('onair')}
 audio.play().catch(()=>{if(id!==seq||!$('.result'))return;shell.classList.remove('onair');$('.result').textContent='Проверь звук или открой текст.'})
 }
 function display(){
 const i=a.current,v=a.steps[i],q=scenes[i],finished=a.steps.every(k=>k.ok),choices=q.slice(4,7)
 const active=a.started&&!finished
 const done=a.steps.filter(k=>k.ok).length
 const reel='<div class="reel">'+a.steps.map((k,j)=>'<button data-part="'+j+'" '+(k.ok?'':'disabled')+' class="'+(k.ok?'got':active&&i===j?'now':'')+'">'+(k.ok?escape(scenes[j][4]):s==='askarchinese'?'••':s==='katya'?['Кэ-кэ','Сяоюй','Обед'][j]:['Школа','Бабушка','Подруга'][j])+'</button>').join('')+'</div>'
 const tag=finished?'Разминка пройдена':active?theme[6]+' '+(i+1)+' из 3':'Разминка на слух'
 const text=finished?theme[4]:active?(v.ok?q[2]:s==='askarchinese'?'Введи цифры на клавиатуре телефона.':s==='katya'?'Меняй время по полчаса кнопками − и +.':'Послушай и выбери место.'):theme[1]
 copy.innerHTML=live?original:'<span class="tag">'+tag+'</span><h2>'+(finished?theme[3]:active?q[1]:theme[0])+'</h2><p>'+escape(text)+'</p>'+(finished?'<a class="cta" href="#voice">Записать ответ</a>':'<button id="listenNow" class="cta">'+icon(active?'sound':'play')+(active?'Слушать ещё':theme[2])+'</button>')
 if(live){$('.after').hidden=true;dock.innerHTML=assigned&&noHomework?'<a class="more" href="'+escape(cards[0][2])+'">Открыть материал урока</a>':noHomework?'<a class="more" href="hsk2-spring.html">План занятий</a>':'<a class="more" href="#homework">К домашней работе</a>';return}
 let controls=''
 if(active&&!v.ok){
 if(s==='askarchinese')controls='<div class="dial">'+[1,2,3,4,5,6,7,8,9,0].map(n=>'<button data-digit="'+n+'">'+n+'</button>').join('')+'<button id="erase" aria-label="Стереть цифру">⌫</button></div>'
 else if(s==='katya')controls='<div class="clockwork"><button data-shift="-30" aria-label="Назад на полчаса">−</button><output></output><button data-shift="30" aria-label="Вперёд на полчаса">+</button><button id="verify">Проверить</button></div>'
 else controls='<div class="building">'+['教室','图书馆','校门口'].map(x=>'<button data-place="'+x+'"><span lang="zh">'+x+'</span><small>'+places[x]+'</small></button>').join('')+'</div>'
 }
 dock.innerHTML='<div class="consoleTop">'+reel+(finished?'<button id="retry">Ещё раз</button>':active?'<div class="actions"><button id="slow">Медленно</button><button id="help">Подсказка</button></div>':'<span>3 шага</span>')+'</div>'+controls+'<div class="result" role="status"></div>'
 const status=$('.result')
 const note=()=>{status.textContent=q[2]+' '+q[3]+' '+q[7]}
 if(active&&v.hint&&!v.ok)note()
 if(active&&v.ok){status.innerHTML='<span>'+q[3]+'</span><button id="moreStep">Дальше</button>'}
 if(finished)status.textContent='Нажми на любой из трёх ответов, чтобы переслушать его.'
 if($('#listenNow'))$('#listenNow').onclick=()=>{if(!a.started){a.started=true;display();save();dock.scrollIntoView({block:'nearest'})}play(i)}
 if($('#moreStep'))$('#moreStep').onclick=()=>{a.current++;display();save();play(a.current)}
 if($('#slow'))$('#slow').onclick=()=>play(i,.74)
 if($('#help'))$('#help').onclick=()=>{v.hint=true;note();save();reveal()}
 if($('#retry'))$('#retry').onclick=()=>{if(confirm('Начать заново? В семейном обзоре останутся только ответы новой попытки.')){a.steps=[{},{},{}];a.current=0;display();save();play(0)}}
 ui.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>play(+b.dataset.part))
 function answer(x){
 if(!v.first){v.first=x;v.time=Date.now();v.hintFirst=!!v.hint}
 if(x===q[4]){
 v.ok=true
 if(i===2){celebrate(theme[3],true)}
 display()
 }else{status.textContent='Попробуй ещё раз. '+q[7];v.hint=true}
 save();reveal()
 }
 let typed=''
 const type=x=>{typed=x;$('.now').textContent=typed.padEnd(2,'•');if(typed.length===2){answer(typed);typed='';if(!v.ok)$('.now').textContent='••'}}
 ui.querySelectorAll('[data-digit]').forEach(b=>b.onclick=()=>type(typed+b.dataset.digit))
 if($('#erase'))$('#erase').onclick=()=>type(typed.slice(0,-1))
 if($('#verify')){
 let minutes=[390,540,720][i]
 const update=()=>{$('.clockwork output').textContent=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')}
 update()
 ui.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>{minutes=(minutes+Number(b.dataset.shift)+1440)%1440;update()})
 $('#verify').onclick=()=>answer($('.clockwork output').textContent)
 }
 ui.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>answer(b.dataset.place))
 }
 display()
 cleanup=()=>{seq++;audio.onplaying=null;audio.onended=null;audio.pause()}
}

function render(){
 cleanup();cleanup=()=>{}

 audio.pause();audio.currentTime=0;audio.src=clip?'lessons/media/'+clip+'.mp3':assets+'listen.mp3'
 const page=Object.hasOwn(pageNames,location.hash)?pageNames[location.hash]:0
 const required=[...document.querySelectorAll('.task-check:not([data-optional=true])')],done=required.length>0&&required.every(b=>b.checked),st=stats()
 ui.querySelectorAll('nav a').forEach((a,i)=>a.setAttribute('aria-current',a.hash===(['#home','#dates','#family','#family','#homework','#trainers','#progress','#voice'][page])?'page':'false'))
 const cal='<section class="cal"></section>',hero=heroView(done)
  const toolbox='<div class="row tools"><h2>'+(s==='askarchinese'?'Мой клуб':'Мои занятия')+'</h2><a href="'+base+'#trainers">Все материалы '+icon('right')+'</a></div><div class="cards">'+cards.map(([t,h,u],i)=>'<a href="'+base+u+'"><img width="92" height="84" src="'+(covers[u]||assets+(i+1)+'.webp')+'" alt=""><div><small>'+h+'</small><strong>'+t+'</strong></div>'+icon('right')+'</a>').join('')+'</div>'
  const family='<div class="pair"><article><small>Игорь, преподаватель / '+fmt(date(last[0]))+'</small><h2>Что получилось</h2><p>'+summary+'</p><h2>Как помочь дома</h2><p>'+tip+'</p><a class="more" href="'+base+'#parents">Полный отчёт и журнал '+icon('right')+'</a></article><article><h2>Абонемент №'+d.subscription+'</h2><div class="ring" style="--pct:'+count*10+'%"><div><b>'+count+' / 10</b>проведено</div></div><strong>Остаток по журналу — '+(10-count)+(plural(10-count))+'</strong><p>'+(next?'Ближайший урок '+fmt(date(next[0]))+'<br>'+clock:'Дата уточняется')+'</p></article></div>'
 const greet='<div class="row greeting"><h1>'+['Привет, '+name+'!','Расписание','Родителям'][page]+'</h1>'+(page===1?'<button id="nearest">К ближайшему уроку</button>':'<span>'+(page===2?name:fmt(now,{weekday:'long',day:'numeric',month:'long'}))+'</span>')+'</div>'
 const quick='<div class="quick"><a data-symbol="习" href="#homework">'+(done?'Домашка отмечена':'Моя домашка')+'</a><a data-symbol="说" href="#voice">Мой голос</a><a data-symbol="学" href="#progress">Мой прогресс</a><a data-symbol="书" href="#trainers">Материалы</a></div>'
 $('main').innerHTML=!page?highlights()+room(hero)+toolbox+mapView():page>2?screen(page,done,st)+navigation:greet+(page===2?family+soundTrace()+reportView()+brief(st,done)+familyGame()+chart(st):'<div class="pair">'+(page?'<article id="agenda"></article>':hero)+cal+'</div>'+(page?'<p class="note">6 и 8 января занимаемся в 10:00 МСК. После каникул ориентируемся на среду и пятницу в 19:00 МСК.</p><a class="more" href="hsk2-spring.html">План на январь — март '+icon('right')+'</a><p class="note">Зелёные даты — проведённые уроки. Точки — план. Зачёркнутые даты — отмены и переносы.</p>'+meetings()+'':quick+toolbox+mapView()))
 if(page===1){
  if(location.hash==='#dates'&&next){sel=next[0];month=date(sel);month.setDate(1)}
  calendar()
 }
 if(page===2){wireGame();monthPanel(st);familyUI();ui.querySelectorAll('[data-replay]').forEach(b=>b.onclick=()=>{audio.src='lessons/media/'+scenes[+b.dataset.replay][0]+'.mp3';audio.playbackRate=1;audio.play().catch(()=>b.title='Повтори попытку')})}
 if(page===5)wireLibrary()
 if(page===3)$('nav a[href="#family"]').setAttribute('aria-current','page')
 if(page===6){bindMap();branches(st)}
 if(page===7)wireVoice()
 if(page===3&&location.hash==='#journal')get('#journal').open=true
 if(page===3&&location.hash==='#subscription-history')get('#subscription-history details')?.setAttribute('open','')
 ui.querySelectorAll('.quick a').forEach(a=>{if(a.hash===location.hash)a.setAttribute('aria-current','page')})
 if(page===1)$('#nearest').onclick=()=>{sel=(next||last)[0];month=date(sel);month.setDate(1);calendar()}
 const avatar=$('#avatar')
 avatar.onclick=()=>{const t=$('#bubble');t.hidden=!t.hidden;t.textContent=done?'Задание отмечено. Отличная работа!':page?'Нажми «Мой китайский», чтобы вернуться на главную.':'Нажми на '+word+' на картинке и повтори за мной!'}
 $('#bubble').hidden=true
 avatar.classList.remove('happy')
 if(!page||page===6){
 const marks=[...ui.querySelectorAll('.earned[data-why]')]
 marks.forEach(b=>b.onclick=()=>{$('.explain').textContent=b.dataset.why;celebrate('Печать «'+b.lastChild.textContent+'»',true)})
 if(done)celebrate('Домашка отмечена. '+name,false)
 }

 if(!page){
 $('.hero').insertAdjacentHTML('beforeend','<div class="weather" aria-hidden="true"></div>')
 weather()
 bindMap()
 runScene();const btn=$('#say')
 btn.onclick=()=>{audio.pause();audio.src=clip?'lessons/media/'+clip+'.mp3':assets+'listen.mp3';audio.playbackRate=1;audio.currentTime=0;audio.play().catch(()=>btn.title='Не удалось включить звук');btn.classList.add('speaking');btn.querySelector('span').textContent=py+' — '+ru}
 audio.onended=()=>{btn.classList.remove('speaking');$('.theatre')?.classList.remove('onair')}
 }
 observer?.disconnect()
 if(window.IntersectionObserver){
 observer=new IntersectionObserver(items=>items.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');observer.unobserve(e.target)}}))
 ui.querySelectorAll('.reveal').forEach(el=>observer.observe(el))
 }
 motion()
}
const mode=document.createElement('style')
mode.textContent='body.fresh{display:block!important;background:#f5f6f8!important;margin:0!important;padding:0!important}body.fresh> :not(student-desk):not(script):not(style){display:none!important}student-desk{display:block}body:not(.fresh) student-desk{position:sticky;top:0;z-index:90;grid-column:1/-1}body:not(.fresh) :is(section,div,aside)[id]{scroll-margin-top:85px}'
mode.textContent+='student-desk #homework,student-desk #parents,student-desk #progress,student-desk #subscription-history{width:100%;max-width:100%;min-width:0;box-sizing:border-box;overflow-wrap:anywhere} student-desk .card{border-radius:22px;box-shadow:0 6px 26px #15273a09} student-desk #parents .legacy{max-width:100%;overflow:auto} student-desk .table-scroll{overflow:auto} student-desk .btn{white-space:normal} student-desk #homework{margin:0} student-desk .voice-settings select{max-width:100%}'
document.head.append(mode)
const css=document.createElement('link')
css.rel='stylesheet';css.href=assets+'desk.css?v=19'
const panel=document.createElement('div')
panel.className='desk'
panel.innerHTML='<a class="skipDesk" href="#content">К содержанию</a><header><div class="wrap"><div id="brand"><b lang="zh">中</b><a href="#home">Мой китайский</a></div><nav><a href="#home">Главная</a><a href="#dates">Календарь</a><a href="#family">Родителям</a></nav><button id="avatar" aria-label="Подсказка от друга">'+companion()+'</button><div id="bubble" role="status" hidden></div></div></header><main id="content" class="wrap" tabindex="-1"></main><footer class="wrap"><a href="#trainers">Материалы</a><button id="motion"></button></footer>'
const rails=[
 ['home','Главная','Домой','M3 10L12 3L21 10V21H15V14H9V21H3Z'],
 ['trainers','Материалы','Уроки','M3 4Q8 3 12 6Q16 3 21 4V20Q16 19 12 22Q8 19 3 20Z M12 6V22'],
 ['voice','Мой голос','Голос','M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0Z M5 11a7 7 0 0 0 14 0 M12 18v4M9 22h6'],
 ['progress','Мой прогресс','Путь','M4 20v-6M11 20V9M18 20V4'],
 ['dates','Календарь','Даты','M3 5H21V21H3Z M7 3V7 M17 3V7 M3 11H21'],
 ['family','Родителям','Семья','M12 21C-8 9 6 -1 12 7C18 -1 32 9 12 21Z']]
panel.querySelector('nav').innerHTML=rails.map(([u,t,label,path])=>'<a data-short="'+label+'" aria-label="'+t+'" href="#'+u+'">'+icon('left').replace('M15 5l-7 7 7 7',path)+'<span>'+t+'</span></a>').join('')

const course={
 askarchinese:['Я могу принять заказ','Сейчас тренируем цифры в телефонном номере.','Назвать игрока и заказать ему напиток без образца.','Игрок передумал. Сможешь изменить заказ?','Сыграйте за другого игрока и закажите другое блюдо.','Блюда и цифры','Две цифры на слух','Звонок с новым заказом'],
 katya:['Я могу рассказать о своём дне','Сейчас различаем время подъёма и завтрака.','Назвать три действия по порядку, используя 先 и 然后.','А как проходит утро в выходной?','Предложите другое время и попросите перестроить рассказ.','Время и еда','Два расписания','Мой выходной'],
 lera:['Как вернуть потерянную вещь','Сначала вспоминаем, как объяснить дорогу.','Затем учимся спрашивать, чья вещь, и договариваться о встрече.','Где ты подождёшь подругу?','Поменяйте цвет или место встречи и попросите Леру ответить ещё раз.','Цвет и место','Чья это вещь?','Встреча у входа']
}[s]
function pathway(){
 const a=getScene(),n=a.steps.filter(z=>z.ok).length
 const state=a.steps.map((v,i)=>'<li><span>'+scenes[i][1]+'</span><b>'+(!v.first?'Ещё нет ответа':!v.ok?'Попробуй ещё':v.first!==scenes[i][4]?'После исправления':v.hintFirst?'С подсказкой':'С первого раза')+'</b></li>').join('')
 return '<section class="study journey"><small>Моя цель</small><h2>'+course[0]+'</h2><ol>'+course.slice(5).map((v,i)=>'<li><small>'+['Повторение','Практика','Следующий шаг'][i]+'</small><b>'+v+'</b></li>').join('')+'</ol><p>'+course[1]+' '+course[2]+'</p><a class="more" href="hsk2-spring.html">План подготовки к HSK 2 '+icon('right')+'</a><details><summary>Как прошла разминка · '+n+' из 3</summary><ul>'+state+'</ul><p>Здесь видны ответы в этом браузере. Самостоятельный рассказ проверим с преподавателем.</p></details><a class="more" href="'+(n===3?'#voice':'#home')+'">'+(n===3?'Записать рассказ':'К разминке')+' →</a></section>'
}
function compareVoice(items,urls){
 const area=$('#compareVoice')
 if(!area)return
 const groups=new Map()
 for(const item of items){
 const key=item.title.trim().toLowerCase()
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(item)
 }
 const pairs=[...groups.values()].filter(g=>g.length>1)
 area.innerHTML='<h2>Послушай, как меняется речь</h2>'
 if(!pairs.length){area.innerHTML+='<p>Запиши два рассказа на одну тему в разные дни. Оставь одинаковое название, и здесь можно будет сравнить их.</p>';return}
 area.innerHTML+='<label>Одна тема, две записи<select></select></label><div class="duet"></div><p>Послушайте вместе. Где получилось сказать целую фразу без паузы? Какая новая деталь появилась?</p>'
 const select=area.querySelector('select'),duet=area.querySelector('.duet')
 pairs.forEach((g,i)=>select.add(new Option(g[0].title,i)))
 const update=()=>{
 const group=pairs[+select.value]
 duet.replaceChildren()
 for(const [i,item] of [group[0],group.at(-1)].entries()){
 const div=document.createElement('div'),track=document.createElement('audio')
 div.innerHTML='<b>'+(i?'Последняя':'Первая')+' запись</b><br><small>'+nice(item.time)+'</small>'
 const url=URL.createObjectURL(item.blob);urls.push(url)
 track.controls=true;track.preload='none';track.src=url
 track.setAttribute('aria-label',div.textContent)
 track.onplay=()=>ui.querySelectorAll('audio').forEach(t=>{if(t!==track)t.pause()})
 div.append(track);duet.append(div)
 }
 }
 select.onchange=update;update()
}
function familyExtras(panes){
 const results=panes[2]
 const fold=(title,el,where=results)=>{
 const details=document.createElement('details')
 details.className='drawer';details.innerHTML='<summary>'+title+'</summary>'
 where.append(details);details.append(el)
 }
 const assignments={
 askarchinese:{'2026-11-29':'lessons/homework-worksheet-nov29.html','2026-12-07':'lessons/homework-dec13-detective.html'},
 katya:{'2026-12-06':'lessons/homework-dec06-diaries.html'},
 lera:{'2026-12-18':'lessons/homework-dec23-weather.html?v=23a','2026-12-16':'lessons/homework-reply.html?v=23a','2026-12-13':'lessons/homework-meeting.html','2026-11-20':'hsk2-tickets-homework.html','2026-12-02':'lessons/media/school-mystery/worksheet-2026-12-02.pdf','2026-12-04':'lessons/homework-pharmacy.html','2026-12-09':'lessons/2026-12-11-notebook-fix.html'}
 }[s]
 const journal=document.createElement('div')
 journal.innerHTML=completed.slice().reverse().map(e=>'<div class="past"><small>'+fmt(date(e[0]),{day:'numeric',month:'long',year:'numeric'})+'</small><b>'+e[1]+'</b>'+(lessonFor(e[0])?'<a class="more" href="'+lessonFor(e[0])+'">Материал →</a>':'')+(assignments[e[0]]?'<a class="more" href="'+assignments[e[0]]+'">Задание →</a>':'')+'</div>').join('')
 journal.append(results.querySelector('a[href="#parents"]'))
 const month=$('#month'),trace=$('.trace')
 results.prepend(month)
 month.insertAdjacentHTML('beforebegin','<section class="study nextGoal"><h2>Что проверим дальше</h2><p>'+course[2]+'</p><p>'+course[4]+'</p><a class="more" href="#voice">Сравнить голосовые записи на этом устройстве →</a></section>')
 fold('Ответы в разминке',trace)
 fold('История занятий · '+completed.length,journal)
 fold('Практика за неделю',$('.brief'))
 fold('Раунды тренажёра',$('.chart')||results.querySelector('section:not(.nextGoal):not(#month):not(.brief):not(.trace)')||document.createElement('div'))
 fold('Ещё игра со словами',$('.familyGame'),panes[1])
}


// Hanzi Writer Data 2.0.1 — see ink-license.txt
const glyphs={"中":{"strokes":["M 254 596 Q 244 603 202 608 Q 189 611 185 605 Q 178 598 189 580 Q 228 507 254 384 Q 260 347 282 324 Q 303 300 307 318 Q 310 328 310 343 L 306 381 Q 305 390 303 399 Q 276 513 267 556 C 261 585 259 594 254 596 Z","M 752 425 Q 765 462 777 498 Q 793 546 828 578 Q 853 603 821 624 Q 793 648 762 666 Q 743 679 717 668 Q 677 655 615 646 Q 575 642 535 636 L 476 628 Q 427 622 380 613 Q 307 603 254 596 C 224 592 237 551 267 556 Q 274 556 286 559 Q 400 587 476 593 L 534 600 Q 604 609 698 615 Q 717 616 724 607 Q 739 583 693 435 C 684 406 742 397 752 425 Z","M 530 370 Q 630 380 764 386 Q 776 387 778 397 Q 779 406 752 425 C 730 441 723 440 693 435 Q 606 420 530 407 L 475 399 Q 385 389 306 381 C 276 378 280 341 310 343 Q 314 343 321 343 Q 382 356 475 365 L 530 370 Z","M 475 365 Q 472 17 485 -11 Q 486 -12 488 -16 Q 503 -32 512 -10 Q 530 32 530 370 L 530 407 Q 531 519 534 600 L 535 636 Q 538 742 559 778 Q 566 794 545 811 Q 520 830 475 843 Q 454 847 441 833 Q 431 826 444 812 Q 472 787 475 753 Q 475 704 476 628 L 476 593 Q 476 517 476 419 Q 475 409 475 399 L 475 365 Z"],"medians":[[[194,598],[229,572],[236,553],[295,323]],[[262,591],[281,579],[471,611],[719,641],[741,638],[777,596],[732,460],[702,446]],[[316,350],[330,365],[689,409],[749,405],[768,398]],[[449,823],[476,817],[513,781],[505,656],[499,-10]]],"radStrokes":[3]},"书":{"strokes":["M 681 421 Q 708 524 748 557 Q 766 576 750 596 Q 674 654 614 629 Q 572 616 534 604 L 483 593 Q 398 578 312 571 Q 294 570 295 560 Q 298 550 318 544 Q 345 531 383 542 Q 431 551 482 559 L 534 568 Q 570 575 607 582 Q 635 588 646 576 Q 658 566 655 543 Q 645 474 629 418 C 621 389 673 392 681 421 Z","M 531 375 Q 769 399 794 379 Q 801 372 800 357 Q 760 191 741 170 Q 731 154 714 161 Q 683 167 649 174 Q 619 178 640 158 Q 701 103 726 65 Q 733 49 749 56 Q 779 72 807 151 Q 853 319 877 339 Q 896 361 889 370 Q 882 386 826 427 Q 807 445 788 439 Q 754 429 694 423 Q 687 423 681 421 L 629 418 Q 577 415 531 410 L 478 405 Q 375 398 323 385 Q 245 372 188 368 Q 161 367 156 355 Q 153 348 173 335 Q 210 310 246 322 Q 319 346 453 367 Q 463 368 477 369 L 531 375 Z","M 472 -11 Q 478 -39 485 -49 Q 491 -56 499 -54 Q 514 -45 523 20 Q 535 123 532 224 Q 529 267 531 375 L 531 410 Q 531 480 534 568 L 534 604 Q 534 671 551 757 Q 555 776 539 787 Q 505 811 487 814 Q 474 820 456 810 Q 446 801 454 789 Q 484 741 484 647 Q 483 622 483 593 L 482 559 Q 481 489 478 405 L 477 369 Q 464 71 472 -11 Z","M 739 695 Q 764 670 790 642 Q 802 629 817 628 Q 827 628 833 641 Q 837 654 831 684 Q 825 711 737 741 Q 722 745 716 743 Q 712 739 712 727 Q 715 717 739 695 Z"],"medians":[[[304,560],[359,556],[525,583],[628,609],[660,605],[699,574],[666,457],[660,443],[635,424]],[[165,353],[233,345],[431,384],[705,407],[789,411],[818,398],[841,362],[789,196],[760,135],[739,118],[641,168]],[[465,799],[499,773],[511,756],[512,738],[495,-44]],[[721,737],[797,680],[816,646]]],"radStrokes":[2]},"门":{"strokes":["M 299 746 Q 359 655 388 651 Q 404 647 415 669 Q 419 685 409 711 Q 399 733 371 747 Q 328 774 308 779 Q 296 783 294 768 Q 291 758 299 746 Z","M 180 682 Q 205 622 204 550 Q 205 277 161 146 Q 139 83 178 38 Q 191 22 203 38 Q 242 80 244 243 Q 250 564 267 644 Q 270 665 251 676 Q 226 698 194 708 Q 184 711 176 701 Q 172 694 180 682 Z","M 519 749 Q 500 750 505 738 Q 512 725 537 712 Q 553 702 618 719 Q 732 755 754 717 Q 761 698 765 648 Q 783 405 769 128 Q 768 88 753 76 Q 738 66 666 85 Q 650 89 650 79 Q 651 72 664 64 Q 728 16 762 -21 Q 784 -42 797 -39 Q 810 -36 822 -6 Q 838 40 837 110 Q 819 498 822 642 Q 822 685 835 709 Q 848 733 836 745 Q 826 761 775 787 Q 754 797 689 779 Q 598 758 519 749 Z"],"medians":[[[304,770],[373,704],[393,669]],[[187,695],[219,664],[230,646],[231,631],[219,280],[190,93],[191,44]],[[514,741],[543,732],[570,732],[685,757],[739,761],[769,753],[793,731],[796,721],[801,86],[780,33],[725,47],[658,79]]]},"买":{"strokes":["M 303 652 Q 432 691 628 711 Q 665 715 679 713 Q 697 700 694 692 Q 694 691 661 607 Q 654 594 661 589 Q 668 585 686 598 Q 743 641 791 657 Q 831 673 829 682 Q 828 692 752 746 Q 730 762 651 749 Q 528 733 347 705 Q 298 698 248 692 Q 214 689 235 671 Q 268 643 303 652 Z","M 337 580 Q 388 517 416 516 Q 429 515 436 535 Q 437 548 427 570 Q 417 585 393 592 Q 356 607 341 609 Q 331 610 331 598 Q 330 589 337 580 Z","M 295 450 Q 323 428 351 399 Q 364 386 381 387 Q 391 387 397 401 Q 401 416 392 445 Q 386 464 355 479 Q 279 504 268 499 Q 264 495 264 482 Q 268 472 295 450 Z","M 538 311 Q 613 318 832 318 Q 854 318 859 328 Q 866 341 847 356 Q 792 398 748 390 Q 670 374 547 354 L 487 345 Q 345 329 182 308 Q 158 307 176 287 Q 192 272 211 266 Q 235 259 253 265 Q 352 290 463 303 Q 470 304 479 305 L 538 311 Z","M 531 287 Q 534 299 538 311 L 547 354 Q 547 414 572 539 Q 576 563 587 588 Q 594 601 584 609 Q 565 628 525 646 Q 501 658 482 651 Q 460 644 477 624 Q 508 590 506 556 Q 505 430 488 347 Q 487 346 487 345 L 479 305 Q 440 167 304 88 Q 261 64 197 35 Q 182 31 179 26 Q 173 20 190 16 Q 208 15 271 31 Q 317 41 384 79 Q 435 107 466 148 Q 500 191 522 257 L 531 287 Z","M 522 257 Q 622 160 740 22 Q 756 0 771 -6 Q 781 -7 789 3 Q 802 16 792 63 Q 779 141 531 287 C 505 302 501 278 522 257 Z"],"medians":[[[240,682],[263,674],[293,674],[538,718],[684,734],[724,718],[743,691],[666,596]],[[343,597],[404,553],[415,536]],[[272,493],[347,448],[379,405]],[[178,298],[234,288],[410,317],[765,355],[845,335]],[[484,637],[520,616],[543,582],[518,353],[503,287],[475,216],[430,151],[364,96],[295,59],[186,23]],[[540,276],[541,262],[654,169],[734,90],[762,47],[773,9]]]},"车":{"strokes":["M 452 611 Q 558 627 670 641 Q 737 651 748 660 Q 758 667 754 678 Q 747 693 715 703 Q 681 713 647 702 Q 569 680 486 666 Q 482 666 477 664 L 424 657 Q 357 651 286 648 Q 244 645 273 624 Q 318 591 384 603 Q 391 604 401 605 L 452 611 Z","M 491 421 Q 433 414 370 405 Q 354 404 352 407 Q 351 410 358 423 Q 394 490 452 611 L 477 664 Q 510 742 539 762 Q 558 775 548 788 Q 497 842 471 841 Q 461 841 466 818 Q 473 776 424 657 L 401 605 Q 340 461 286 417 Q 264 401 276 352 Q 280 336 298 342 Q 370 366 492 379 L 538 385 Q 580 394 712 400 Q 754 401 756 414 Q 757 429 728 447 Q 704 462 638 447 Q 593 438 539 428 L 491 421 Z","M 491 255 Q 460 255 287 234 Q 220 224 117 224 Q 102 224 100 212 Q 100 199 120 183 Q 138 170 172 156 Q 184 152 203 160 Q 219 166 292 177 Q 380 196 489 205 L 538 209 Q 754 227 853 215 Q 910 215 914 217 Q 914 218 915 218 Q 924 233 911 246 Q 833 316 770 291 Q 709 282 538 260 L 491 255 Z","M 539 428 Q 540 461 544 480 Q 547 492 539 498 Q 515 519 496 528 Q 483 532 474 524 Q 468 520 476 510 Q 485 495 491 421 L 492 379 Q 493 330 492 268 Q 491 262 491 255 L 489 205 Q 480 69 474 51 Q 465 12 500 -39 Q 512 -58 520 -62 Q 532 -63 537 -50 Q 549 -17 545 13 Q 541 116 538 209 L 538 260 Q 538 323 538 385 L 539 428 Z"],"medians":[[[276,638],[346,625],[471,638],[681,676],[741,672]],[[474,831],[494,802],[501,777],[414,579],[325,415],[318,388],[364,382],[672,426],[707,427],[745,417]],[[113,210],[181,190],[372,219],[796,258],[872,243],[901,232],[911,221]],[[483,518],[514,480],[516,268],[508,32],[523,-50]]]},"心":{"strokes":["M 171 459 Q 147 381 112 311 Q 91 269 117 230 Q 129 209 152 227 Q 177 249 190 289 Q 211 344 208 392 Q 211 432 199 462 Q 192 472 185 472 Q 175 469 171 459 Z","M 863 228 Q 859 243 834 262 Q 797 290 698 391 Q 691 398 685 398 Q 682 397 684 389 Q 708 338 732 281 Q 742 257 728 241 Q 689 208 550 226 Q 441 244 397 323 Q 370 377 355 435 Q 348 463 324 476 Q 306 486 299 478 Q 295 474 302 454 Q 312 429 335 363 Q 372 224 476 178 Q 495 171 521 163 Q 710 115 851 212 Q 866 221 863 228 Z","M 441 617 Q 475 578 511 531 Q 524 515 541 513 Q 553 512 561 525 Q 568 541 564 574 Q 560 619 444 670 Q 428 677 420 675 Q 414 672 414 658 Q 415 645 441 617 Z","M 760 585 Q 814 536 877 465 Q 896 441 914 437 Q 924 436 933 447 Q 948 463 932 514 Q 922 563 840 592 Q 789 613 761 621 Q 751 627 748 612 Q 747 596 760 585 Z"],"medians":[[[185,462],[176,372],[133,236]],[[306,473],[333,435],[369,327],[400,274],[429,244],[471,215],[538,193],[634,183],[693,187],[748,205],[784,234],[773,267],[691,393]],[[425,667],[520,581],[542,534]],[[761,607],[838,558],[886,518],[915,457]]]}}
const words={人:'rén · человек',大:'dà · большой',小:'xiǎo · маленький',山:'shān · гора',火:'huǒ · огонь',水:'shuǐ · вода',日:'rì · день',月:'yuè · месяц',早:'zǎo · рано',午:'wǔ · полдень',天:'tiān · небо',木:'mù · дерево',中:'zhōng · середина',书:'shū · книга',门:'mén · дверь',买:'mǎi · покупать',车:'chē · машина',心:'xīn · сердце'}
let lastGlyph,oldNav,hideSeal,bag=[]
function ink(k){
 const stamp=$('.ink')
 if(!bag.length){bag=Object.keys(glyphs);for(let n=bag.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[bag[n],bag[j]]=[bag[j],bag[n]]}if(bag.at(-1)===lastGlyph)bag.unshift(bag.pop())}
 k=k||bag.pop()
 lastGlyph=k
 const g=glyphs[k],speed=1000/g.strokes.length
 stamp.innerHTML='<div class="stone"><svg viewBox="-35 -35 1094 1094"><g transform="translate(0 895) scale(1 -1)">'+g.strokes.map((d,i)=>'<clipPath id="brush'+i+'"><path d="'+d+'"/></clipPath><path d="'+d+'" fill="#fff5df" opacity=".14"/><path d="M'+g.medians[i].join(' L')+'" stroke="#fff5df" fill="none" stroke-width="190" stroke-linecap="round" clip-path="url(#brush'+i+')" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="animation:writeInk '+speed+'ms linear '+(i*speed+110)+'ms both"/>').join('')+'</g></svg></div><b>'+words[k]+'</b>'
 stamp.hidden=false
 clearTimeout(hideSeal)
 stamp.getAnimations().forEach(x=>x.cancel())
 stamp.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none',offset:.08},{opacity:1,offset:.87},{opacity:0}],{duration:1890,fill:'forwards'})
 hideSeal=setTimeout(()=>stamp.hidden=true,1900)
 $('#brand b').textContent=k;$('#brand b').setAttribute('aria-label',words[k]+'. Следующая печать')
}
function transitionSection(move=false){
 if(!$('.ink')){
 const stamp=document.createElement('div')
 stamp.className='ink';stamp.hidden=true;ui.append(stamp)
 const badge=$('#brand b')
 badge.setAttribute('role','button');badge.tabIndex=0;badge.title='Написать новый иероглиф';badge.setAttribute('aria-label',badge.title)
 badge.onclick=e=>{e.preventDefault();e.stopPropagation();if(animated)ink();else badge.textContent=Object.keys(glyphs)[Math.floor(Math.random()*6)]}
 badge.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();badge.click()}}
 const dismiss=()=>{stamp.hidden=true;clearTimeout(hideSeal)}
 window.addEventListener('pointerdown',dismiss,true);window.addEventListener('keydown',dismiss,true)
 if(animated&&!location.hash&&(()=>{try{const key=s+':welcome';if(sessionStorage.getItem(key))return false;sessionStorage.setItem(key,'1')}catch{}return true})())ink()
 }
 const active=$('nav a[aria-current=page]')
 if(move)document.querySelector('student-desk').shadowRoot.querySelector('.ink').hidden=true
 if(move&&animated){
 const diff=active&&oldNav?active.getBoundingClientRect().top-oldNav.getBoundingClientRect().top:0
 $('main').animate([{opacity:.32,transform:'translateY('+(diff<0?-13:13)+'px)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.18,.7,.25,1)'})
 if(active&&oldNav){const a=active.getBoundingClientRect(),b=oldNav.getBoundingClientRect()
 active.animate([{transform:'translate('+(b.left-a.left)+'px,'+(b.top-a.top)+'px)'},{transform:'none'}],{duration:320,easing:'ease-out',pseudoElement:'::before'})}
 }
 oldNav=active
}
function familyUI(){
 const main=$('main'),g=main.querySelector('.greeting'),pair=main.querySelector('.pair')
 if(!pair)return
 const topics={askarchinese:['Заказ для команды','Распознать две цифры на слух','Спросите, какие две цифры назвал агент. Затем поменяйтесь ролями.','Один, затем ноль. В номере единица может звучать как yāo.'],katya:['День двух подруг','Отличить подъём от завтрака','Попросите Катю назвать время подъёма Кэ-кэ. Пусть покажет его на часах.','Первое время — подъём. Второе — завтрак.'],lera:['В аптеке','Услышать, где находится девочка','Попросите Леру объяснить, где сейчас девочка и где её ждут.','Девочка в библиотеке, бабушка у школьных ворот. 不在 означает, что девочки там нет.']}[s]
 const i=s==='lera'?2:0,q=scenes[i],box=document.createElement('section')
 box.className='review'
 const nav=['Урок','Вместе','Результаты','Расписание']
 box.innerHTML='<div class="switcher">'+nav.map(t=>'<button>'+t+'</button>').join('')+'</div><div class="spread"><div class="letter"><small>Игорь · '+fmt(date(last[0]))+'</small><h2>'+(current?topics[0]:last[1])+'</h2><p>'+summary+'</p><strong>На повторение дома</strong><p>'+topics[1]+'.</p><button class="cta" id="tryIt">Попробовать вместе '+icon('go')+'</button></div><div class="sample"><small>Пример из разминки</small><div lang="zh">'+q[2]+'</div><p>'+q[3]+'</p><button data-sample>'+icon('sound')+' Слушать</button></div></div><div class="joint"><small>Семейная практика · 1 минута</small><h2>'+topics[1]+'</h2><p>'+topics[2]+'</p><button class="cta" data-sample>'+icon('sound')+' Включить запись</button><details><summary>Посмотреть ответ и объяснение</summary><p>'+q[2]+'<br>'+q[3]+'</p><b>'+titleOf(q[4])+'</b><p>'+topics[3]+'</p></details><a href="#home" class="more">Пройти разминку</a></div><div class="proof"></div><div class="familyDates"></div>'
 if(last[0]==='2026-12-23'){
  const letter=box.querySelector('.letter')
  letter.querySelector('h2').textContent='Лера завершила шестой абонемент'
  letter.querySelector('p').textContent='За 10 занятий в словаре появилось 86 новых записей. В итоговом квесте Лера рассказала о своём утре и нашла учебник по подсказкам на китайском.'
  letter.querySelector('strong').remove()
  letter.querySelector('p:last-of-type').remove()
  letter.querySelector('#tryIt').hidden=true
  letter.insertAdjacentHTML('beforeend','<a class="cta" href="report-6.html">Читать итоговый отчёт '+icon('go')+'</a>')
  box.querySelector('.sample').style.backgroundImage='none'
  box.querySelector('.sample').innerHTML='<img alt="Утро Сяоюй" src="lessons/media/day/0.webp" style="width:100%;height:auto;border-radius:16px"><a class="more" href="#subscription-history">Архив всех абонементов</a>'
 }
 if(last[0]==='2026-12-28'){
  const letter=box.querySelector('.letter')
  letter.querySelector('p').textContent='Лера повторила знакомые фразы на зимнем рынке и выучила слово 香蕉 (xiāngjiāo) — банан.'
  letter.querySelector('strong').textContent='Абонемент №'+d.subscription+' оплачен'
  letter.querySelector('p:last-of-type').textContent='Проведено '+count+' из 10 занятий. Осталось '+(10-count)+plural(10-count)+'. К среде домашнего задания нет.'
  letter.querySelector('#tryIt').hidden=true
  letter.insertAdjacentHTML('beforeend','<a class="cta" href="wrapped-2026.html">Итоги 2026 года '+icon('go')+'</a>')
  box.querySelector('.sample').style.backgroundImage='none'
  box.querySelector('.sample').innerHTML='<img alt="Зимний рынок" src="lessons/market.webp" style="width:100%;height:auto;border-radius:16px"><a class="more" href="lessons/market-day.html?v=3">Вернуться на рынок</a><a class="more" href="#journal">Баланс и журнал</a>'
 }
 if(last[0]==='2026-12-30'){
  const letter=box.querySelector('.letter')
  letter.querySelector('h2').textContent='Под фонарями'
  letter.querySelector('p').textContent='На последнем уроке года Лера повторила знакомые слова и разобрала новые. Тренировались объяснять дорогу и договариваться о встрече.'
  letter.querySelector('strong').textContent='Абонемент №'+d.subscription+' оплачен'
  letter.querySelector('p:last-of-type').textContent='Проведено '+count+' из 10 занятий. Осталось '+(10-count)+plural(10-count)+'. Урок 1 января отменён без списания. 6 и 8 января встречаемся в 10:00 МСК.'
  letter.querySelector('#tryIt').hidden=true
  letter.insertAdjacentHTML('beforeend','<a class="cta" href="hsk2-spring.html">План HSK 2 на январь — март '+icon('go')+'</a>')
  box.querySelector('.sample').style.backgroundImage='none'
  box.querySelector('.sample').innerHTML='<img alt="Зимняя улица под фонарями" src="lessons/media/lanterns/street.webp" style="width:100%;height:auto;border-radius:16px"><a class="more" href="lessons/lanterns.html?v=1">Открыть «Под фонарями»</a><a class="more" href="#journal">Баланс и журнал</a><a class="more" href="wrapped-2026.html">Итоги 2026 года</a>'
 }
 const panes=[...box.children].slice(1),buttons=[...box.querySelectorAll('.switcher button')]
 const old=[...main.children].filter(x=>x!==pair&&x!==g)
 panes[2].append(...old)
 panes[3].append(pair.children[1])
 panes[3].insertAdjacentHTML('beforeend','<a class="more" href="#dates">Открыть календарь →</a>')
 panes[2].append(pair.querySelector('a'))
 pair.remove();main.append(box)
 function select(j){audio.pause();buttons.forEach((b,k)=>{b.setAttribute('aria-pressed',j===k);panes[k].hidden=k!==j});if(animated)panes[j].animate([{opacity:.2,transform:'translateX(10px)'},{opacity:1,transform:'none'}],270)}
 buttons.forEach((b,j)=>b.onclick=()=>select(j))
 box.querySelector('#tryIt').onclick=()=>select(1)
 box.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{audio.src='lessons/media/'+q[0]+'.mp3';audio.playbackRate=1;audio.play().catch(()=>b.textContent='Запись недоступна')})
 familyExtras(panes)
 panes[2].insertAdjacentHTML('afterbegin','<a class="more" href="report-6.html">Итоги абонемента №6 · 20 ноября — 23 декабря 2026</a>')
 select(0)
}

function route(scroll){
 const hash=location.hash
 render()
 transitionSection(scroll)
 document.body.classList.add('fresh')
 document.documentElement.classList.remove('opening-desk')
 if(scroll)$('main').focus({preventScroll:true})
 if(scroll)window.scrollTo({top:0,behavior:'instant'})
 if(['#journal','#subscription-history','#zoom-instructions'].includes(hash))requestAnimationFrame(()=>{const target=hash==='#zoom-instructions'?$('.block'):document.getElementById(hash.slice(1));if(target){if(target.tagName==='DETAILS')target.open;target.scrollIntoView({behavior:'instant'})}else if(hash==='#archive')window.scrollTo(0,0)})
}
css.onload=()=>{
 for(const [query,slot] of Object.entries({'#homework':'tasks','#parents':'reports','#subscription-history':'history','#progress':'record','.extra-card':'extra'})){
 const node=get(query);if(node){node.slot=slot;host.append(node)}
 }
 route(false)
 const teacher=get('a[href="console.html"]')
 if(teacher){
 const a=document.createElement('a');a.href='console.html';a.textContent='Преподавателю';$('footer').append(a)
 }

 window.addEventListener('hashchange',()=>route(true))
 window.addEventListener('pageshow',e=>{if(e.persisted)route(false)})
 window.addEventListener('storage',()=>setTimeout(()=>{if(![2,5,7].includes(pageNames[location.hash]))route(false)},40))
 function sync(){
 const el=get('#task-notebook-fix')
 if(el){
 const saved=read('chinese-dashboard:'+s+':'+d.revision+':'+el.id)
 if(saved!==null&&el.checked!==(saved==='true')){el.checked=saved==='true';el.dispatchEvent(new Event('change',{bubbles:true}))}
 }
 }
 sync()
 window.addEventListener('pageshow',sync)
 window.addEventListener('storage',sync)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync();if($('.hero'))render()}})
 let busy=false
 window.addEventListener('scroll',()=>{if(busy||!animated||panel.hidden)return;busy=true;requestAnimationFrame(()=>{busy=false;host.style.setProperty('--shift',Math.min(14,scrollY*.045)+'px')})},{passive:true})
 let initial=Date.now()
 setInterval(()=>{if(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'})!==today||next&&initial<+startOf(next[0])+d.duration*60000&&Date.now()>=+startOf(next[0])+d.duration*60000){if(!recording&&!panel.hidden&&![2,7].includes(pageNames[location.hash]))location.reload()}else if(next&&initial<startOf(next[0])-900000&&Date.now()>=startOf(next[0])-900000&&!panel.hidden){initial=Date.now();if($('.hero'))render()}},30000)
}
ui.append(css,panel)
$('.skipDesk').onclick=e=>{e.preventDefault();$('main').focus()}
host.style.display='none';css.addEventListener('load',()=>host.style.removeProperty('display'));document.body.prepend(host)
})()
