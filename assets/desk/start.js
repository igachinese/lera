(()=>{
'use strict'
const get=q=>document.querySelector(q),d=JSON.parse(get('#dashboard-data').textContent),s=d.student,assets='assets/desk/',base=''
const [name,headline,sub,cta,hw,firstWord,firstPy,firstRu,,,report,advice,cards]=['Лера','Следы в школе','Открой тетрадь и разберись с четырьмя сложными местами из рабочего листа.','Открыть разбор','lessons/2026-12-11-notebook-fix.html','药店','yàodiàn','аптека','19:00 МСК',6,'Лера повторила десять слов из темы «В аптеке», разобрала разницу между 买 и 卖 и начала историю «Окно между дождями».','Закройте пиньинь. Попросите Леру показать, где написано «купить», а где «продать».',[['Окно между дождями','Последний материал','lessons/winter/2026-12-04-rain.html'],['Кого ждут у школы?','Повторение','lessons/2026-12-02-school-mystery.html#pharmacy'],['Пробный HSK 2','Проверка знаний','lessons/hsk2-diagnostic.html']]]
const host=document.createElement('student-desk'),ui=host.attachShadow({mode:'open'}),$=q=>ui.querySelector(q)
host.className=s
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
const events=d.events.map(([x,t,status])=>[x,escape(t),status]).sort((a,b)=>a[0].localeCompare(b[0]))
const date=x=>new Date(x+'T12:00:00'),key=x=>[x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-'),fmt=(x,opt={day:'numeric',month:'long'})=>x.toLocaleDateString('ru',opt)
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'}),now=date(today),winter=[0,1,11].includes(now.getMonth())
const completed=events.filter(e=>e[2]==='done'),last=completed.at(-1),startOf=x=>new Date(x+'T'+d.lesson_time+':00+03:00')
const next=events.find(e=>e[2]==='planned'&&+startOf(e[0])+d.duration*60000>Date.now())
const timeFor=x=>{
 const zone=s==='katya'?'America/Chicago':s==='lera'?'Europe/Moscow':'Asia/Almaty'
 const local=fmtTime(startOf(x),zone)
 return (s==='lera'?'':local+(s==='katya'?' Чикаго / ':' Астана / '))+d.lesson_time+' МСК'
}
function fmtTime(t,timeZone){return t.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit',timeZone})}
const clock=next?timeFor(next[0]):'',count=Number(get('.balance-caption').textContent.match(/(\d+) из 10/)[1])
const plural=n=>n===1?' урок':n>=2&&n<=4?' урока':' уроков'
const assigned=next?.[0]===d.lesson_date.slice(0,10)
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
const label=e=>e[2]==='done'?'Проведено':e[2]==='postponed'?'Перенос':e[2]==='cancelled'?'Отмена или перенос':(+startOf(e[0])+d.duration*60000<Date.now())?'Статус уточняется':'По плану'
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
 a.href=e?.[2]==='done'&&lessonFor(sel)||'#trainers'
 a.textContent=lessonFor(sel)&&e?.[2]==='done'?'Вспомнить урок':'Выбрать материал'
 }
 if(box&&e?.[2]==='planned'&&startOf(sel)>Date.now()){
 const start=new Date(sel+'T'+d.lesson_time+':00+03:00'),stamp=x=>x.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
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
 return '<section class="block reveal"><h2>Динамика знаний</h2><p>Ответы в тренажёре на этом устройстве. Показаны последние пять раундов с проверкой, без самооценок.</p>'+
 (rounds.length?rounds.slice(-5).map(r=>'<div class="score"><span>'+fmt(new Date(r.time))+' / '+escape(r.mode)+' / '+escape(r.topic)+'</span><meter min="0" max="'+Number(r.total)+'" value="'+r.correct+'"></meter><b>'+r.correct+' из '+Number(r.total)+'</b></div>').join(''):'<p>Здесь появятся результаты после первого раунда с проверкой.</p>')+
 '<div class="words"><div><b>Два верных ответа подряд или больше</b><p>'+row(strong)+'</p></div><div><b>Стоит повторить</b><p>'+row(weak)+'</p></div></div><a class="more" href="trainer.html">Открыть тренажёр '+icon('right')+'</a></section>'
}
function passport(done,st){
 const marks=[['学','Первый шаг',completed.length>0,'Проведён первый урок в календаре'],['五','Пять встреч',completed.length>=5,'Пять проведённых занятий в календаре'],['家','Домашка',done,'Текущее задание отмечено в кабинете'],['练','Практика',st.rounds.length>0,'Есть раунд с проверкой на устройстве'],['字','Знаток слов',st.strong.length>=5,'Пять слов с двумя верными ответами подряд']]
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
 if(done)[tag,h,p,u,b]=['Задание отмечено','Отличная работа!','Хочешь ещё раз пройти сложные слова?','trainer.html','Повторить слова']
 if(assigned&&next[0]===today&&!soon)[tag,h,p,u,b]=['Сегодня / '+d.duration+' минут',cards[0][0],clock,cards[0][2],'Открыть урок']
 if(soon)[tag,h,p,u,b]=['Встреча с Игорем','Пора на урок',clock,zoom||'#zoom-instructions',zoom?'Войти в Zoom':'Как подключиться']
 const art='<img class="art" fetchpriority="high" width="1020" height="508" src="'+(winter?assets+'winter.webp':'assets/dashboard-hero.webp')+'" alt="">'
 return '<section class="hero">'+art+'<div class="copy"><span class="tag">'+tag+'</span><h2>'+escape(h)+'</h2><p>'+escape(p)+'</p><a class="cta" href="'+escape(u||'#homework')+'">'+icon('play')+b+'</a></div><button id="say" aria-label="Послушать '+word+'">'+icon('sound')+'<b lang="zh">'+word+'</b><span>'+py+'</span></button></section>'
}
const lessons={
 askarchinese:{'11-01':'professii-askar.html','11-15':'askar-fc.html','11-22':'lessons/2026-11-22-press-room.html','11-29':'lessons/riddle-fair.html','12-07':'lessons/2026-12-06-team-snack.html'},
 katya:{'10-18':'time-trainer.html','10-25':'time-trainer.html','11-22':'lessons/2026-11-22-daily-routine.html','12-06':'lessons/two-days.html'},
 lera:{'11-18':'hsk2-backpack.html','11-20':'hsk2-tickets.html','11-25':'lessons/2026-11-25-platform-change.html','11-27':'lessons/rail-time.html','12-02':'lessons/2026-12-02-school-mystery.html','12-04':'lessons/2026-12-02-school-mystery.html#pharmacy','12-09':'lessons/winter/2026-12-04-rain.html'}
}[s]
const lessonFor=x=>x?.startsWith('2026-')&&lessons[x.slice(5)]
const catalog=new Map()
function add(url,title,type){
 if(!url||url.startsWith('#')||catalog.has(url)||url==='console.html')return
 catalog.set(url,{title:title.trim(),type})
}
add(cards[0][2],cards[0][0],'Уроки')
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
const filters=['Все','Уроки','Домашки','Тренажёры',...([...catalog.values()].some(x=>x.type==='Справочники')?['Справочники']:[])]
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
 const cells=[['Уроков за 30 дней',completed.filter(e=>date(e[0])>now-30*86400000&&e[0]<=today).length],['Домашняя работа',done?'Отмечена':'Без отметки'],['Верно за 7 дней',total?correct+' из '+total:'Нет данных']]

 return '<section class="brief"><h2>Семейный обзор</h2><div class="numbers">'+cells.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div><p>Занятия взяты из журнала. Отметка и ответы в тренажёре видны только в этом браузере.</p><button class="more" id="print">Сохранить обзор в PDF или распечатать</button></section>'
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
 $('#print').onclick=()=>window.print()
}
const pageNames={'#voice':7,'#dates':1,'#schedule':1,'#zoom-instructions':1,'#family':2,'#parents':3,'#journal':3,'#subscription-history':3,'#homework':4,'#trainers':5,'#archive':5,'#progress':6,'#learning-results':6,'#kungfu':5}
const tabs=['Главная','Календарь','Родителям','Отчёты и журнал','Домашняя работа','Все материалы','Мой прогресс','Аудиопортфолио']
const navigation='<div class="quick"><a href="#homework">Домашка</a><a href="#trainers">Материалы</a><a href="#progress">Мой прогресс</a><a href="#journal">Журнал</a></div>'
function screen(page,done,st){
 const heading='<div class="row greeting"><h1>'+tabs[page]+'</h1><a class="more" href="#home">На главную</a></div>'
 if(page===3)return heading+'<a class="more" href="#family">Семейный обзор</a><slot name="reports"></slot><slot name="history"></slot>'
 if(page===4)return heading+'<div class="work"><slot name="tasks"></slot><aside><img width="560" height="380" src="'+assets+'1.webp" alt=""><h2>После задания</h2><p>Проверь отметку на этой странице. Если всё готово, можно повторить слова.</p><a class="more" href="life-stories.html">Китайский в жизни '+icon('right')+'</a></aside></div>'
 if(page===5)return heading+library()
 if(page===7)return heading+studio()
 if(page===6)return heading+tree()+passport(done,st)+chart(st)+mapView()+'<slot name="record"></slot>'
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
 return '<section class="study"><h2>Дерево навыков</h2><p>Открой ветку, чтобы выбрать практику. Цветной лист означает, что есть результат.</p><div id="branches"></div></section>'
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
 return '<section class="study voice"><h2>Запись до одной минуты</h2><p>'+prompts[1]+'</p><p>Запись остаётся в этом браузере. Скачай важные записи до очистки данных.</p><label>Тема записи<input id="caption" name="caption" autocomplete="off" maxlength="70" value="'+({askarchinese:'Моя команда',katya:'Мой день',lera:'У школы'})[s]+'"></label><button class="cta" id="rec">Записать голос</button><span id="seconds"></span><p role="status" id="status"></p><div id="tracks"></div></section>'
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
 tracks.innerHTML=items.length?'<h2>Слушай и сравнивай</h2>':'<p>Первая запись появится здесь.</p>'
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
 return '<section class="study" id="month"><h2>Отчёт за месяц</h2><label>Месяц <input type="month" autocomplete="off" name="month" id="period" max="'+todayMonth+'" value="'+selectedMonth+'"></label><div id="results" aria-live="polite"></div><button class="more" id="paper">Распечатать отчёт</button><details class="exchange"><summary>Передать результаты на другое устройство</summary><p>На устройстве ученика задай пароль от 12 символов и сохрани файл в общей папке. На другом устройстве открой этот кабинет и выбери файл с тем же паролем. Пароль передай отдельно. В файле только итоги за выбранный месяц без голоса и текстов.</p><label>Пароль для файла<input id="password" name="report-pass" type="password" autocomplete="new-password" minlength="12"></label><button id="sendFile">Сохранить файл</button><label>Открыть файл с другого устройства<input id="receive" type="file" name="report" accept=".mandarin"></label><div hidden id="folder"><h3>Общая папка</h3><p>На компьютере ученика выбери папку, которая синхронизируется с семьёй. Оставь этот отчёт открытым и занимайся в соседней вкладке. На компьютере родителя открой созданный файл для наблюдения. При выходе из раздела обмен остановится.</p><button id="publish">Создать файл в папке</button><button id="follow">Следить за файлом</button><button hidden id="disconnect">Остановить обмен</button><small id="filename"></small></div><p role="status" id="syncMsg"></p></details></section>'
}
function monthPanel(st){
 let snapshot,version=0
 const box=$('#results'),input=$('#period'),msg=$('#syncMsg'),send=$('#sendFile')
 const show=(o,remote=false)=>{
 const lessons=completed.filter(e=>e[0].startsWith(o.m))
 box.innerHTML='<h3>'+escape(name)+' / '+fmt(date(o.m+'-01'),{month:'long',year:'numeric'})+'</h3><p>'+(remote?'Из файла от '+nice(o.time):'На этом устройстве')+'</p><p>Проведено уроков по журналу — '+lessons.length+'</p>'+lessons.map(e=>'<div>'+fmt(date(e[0]))+' — '+e[1]+'</div>').join('')+o.rows.map((r,i)=>'<div class="line"><b>'+skillRows[i][0]+'</b><span>'+(r===null?'Недоступно':measure(r,i))+'</span></div>').join('')+'<small>Только сохранённые раунды с проверкой, включая ответы с подсказками. История тренажёра ограничена 100 раундами. Прописи без даты исключены. Записи учитываются по количеству, пока они сохранены.</small>'+(remote?'<button id="local">Вернуться к своим данным</button>':'')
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
 $('#paper').onclick=()=>{host.classList.add('monthOnly');window.print()}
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
 lera:['Где искать Сяоюй?','Сообщения приходят одно за другим. Отметь, как меняется маршрут.','Получить улику','Маршрут восстановлен','Объясни бабушке, где теперь девочка и где её ждать.','Бюро Леры','Улика']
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
 ['notebook-fix/s-library','Куда ушла Сяоюй?','她现在不在教室，在图书馆。她奶奶还在校门口等她。','Tā xiànzài bú zài jiàoshì, zài túshūguǎn. Tā nǎinai hái zài xiàoménkǒu děng tā.','图书馆','校门口','教室','不在 отрицает первое место. Бабушка остаётся у ворот.']]
}[s]
const sceneKey=s+':listening-room:dec12'
const getScene=()=>{const v=safeJSON(read(sceneKey));return Array.isArray(v.steps)&&v.steps.length===3?v:{steps:[{},{},{}],current:0}}
const places={'教室':'класс','校门口':'школьные ворота','图书馆':'библиотека'}
const titleOf=v=>places[v]||v
function soundTrace(){
 const a=getScene()
 return '<section class="trace"><h2>Как '+name+' слушает китайский</h2><p>'+theme[1]+'</p>'+(!a.steps.some(v=>v.first)?'<p>Пока нет ответов в этом браузере. Попробуйте вместе на главной.</p>':'')+a.steps.map((v,i)=>!v.first?'':'<div><button data-replay="'+i+'" aria-label="Слушать задание '+(i+1)+'">'+icon('sound')+'</button><div><strong>'+scenes[i][1]+'</strong><p>'+nice(v.time)+'<br>Первый ответ — '+escape(titleOf(v.first))+(v.hintFirst?' с подсказкой':'')+'. '+(v.first===scenes[i][4]?'Верно.':v.ok?'После исправления — '+titleOf(scenes[i][4])+'.':'Пока в работе.')+(v.hint&&!v.hintFirst?' После ответа появилась подсказка.':'')+'</p></div></div>').join('')+'<a class="more" href="#home">Открыть разминку</a></section>'
}
function room(hero){
 const schedule='<a class="appointment" href="#dates">'+(next?'<strong>'+fmt(date(next[0]))+'</strong> '+clock:'Расписание')+icon('right')+'</a>'
 return '<div class="opening"><div><h1>Привет, '+name+'!</h1></div>'+schedule+'</div><div class="theatre">'+hero+'<div class="console"></div></div><div class="after"></div>'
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
 $('.after div').append(hwLink)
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
 const reel='<div class="reel">'+a.steps.map((k,j)=>'<button data-part="'+j+'" '+(k.ok?'':'disabled')+' class="'+(k.ok?'got':active&&i===j?'now':'')+'">'+(k.ok?escape(scenes[j][4]):s==='askarchinese'?'••':s==='katya'?['Кэ-кэ','Сяоюй','Обед'][j]:['Школа','Бабушка','Сяоюй'][j])+'</button>').join('')+'</div>'
 const tag=finished?'Разминка пройдена':active?theme[6]+' '+(i+1)+' из 3':'Разминка на слух'
 const text=finished?theme[4]:active?(v.ok?q[2]:s==='askarchinese'?'Введи цифры на клавиатуре телефона.':s==='katya'?'Меняй время по полчаса кнопками − и +.':'Послушай и выбери место.'):theme[1]
 copy.innerHTML=live?original:'<span class="tag">'+tag+'</span><h2>'+(finished?theme[3]:active?q[1]:theme[0])+'</h2><p>'+escape(text)+'</p>'+(finished?'<a class="cta" href="#voice">Записать ответ</a>':'<button id="listenNow" class="cta">'+icon(active?'sound':'play')+(active?'Слушать ещё':theme[2])+'</button>')
 if(live){$('.after').hidden=true;dock.innerHTML='<a class="more" href="#homework">К домашней работе</a>';return}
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
 const done=[...document.querySelectorAll('.task-check:not([data-optional=true])')].every(b=>b.checked),st=stats()
 ui.querySelectorAll('nav a').forEach((a,i)=>a.setAttribute('aria-current',a.hash===(['#home','#dates','#family','#family','#homework','#trainers','#progress','#voice'][page])?'page':'false'))
 const cal='<section class="cal"></section>',hero=heroView(done)
  const toolbox='<div class="row tools"><h2>'+(s==='askarchinese'?'Мой клуб':'Мои занятия')+'</h2><a href="'+base+'#trainers">Все материалы '+icon('right')+'</a></div><div class="cards">'+cards.map(([t,h,u],i)=>'<a href="'+base+u+'"><img width="92" height="84" src="'+assets+(i+1)+'.webp" alt=""><div><small>'+h+'</small><strong>'+t+'</strong></div>'+icon('right')+'</a>').join('')+'</div>'
  const family='<div class="pair"><article><small>Игорь, преподаватель / '+fmt(date(last[0]))+'</small><h2>Что получилось</h2><p>'+summary+'</p><h2>Как помочь дома</h2><p>'+tip+'</p><a class="more" href="'+base+'#parents">Полный отчёт и журнал '+icon('right')+'</a></article><article><h2>Абонемент №'+d.subscription+'</h2><div class="ring" style="--pct:'+count*10+'%"><div><b>'+count+' / 10</b>проведено</div></div><strong>Остаток по журналу — '+(10-count)+(plural(10-count))+'</strong><p>'+(next?'Ближайший урок '+fmt(date(next[0]))+'<br>'+clock:'Дата уточняется')+'</p></article></div>'
 const greet='<div class="row greeting"><h1>'+['Привет, '+name+'!','Расписание','Родителям'][page]+'</h1>'+(page===1?'<button id="nearest">К ближайшему уроку</button>':'<span>'+(page===2?name:fmt(now,{weekday:'long',day:'numeric',month:'long'}))+'</span>')+'</div>'
 const quick='<div class="quick"><a data-symbol="习" href="#homework">'+(done?'Домашка отмечена':'Моя домашка')+'</a><a data-symbol="说" href="#voice">Мой голос</a><a data-symbol="学" href="#progress">Мой прогресс</a><a data-symbol="书" href="#trainers">Материалы</a></div>'
 $('main').innerHTML=!page?room(hero)+toolbox+mapView():page>2?screen(page,done,st)+navigation:greet+(page===2?family+soundTrace()+reportView()+brief(st,done)+familyGame()+chart(st):'<div class="pair">'+(page?'<article id="agenda"></article>':hero)+cal+'</div>'+(page?'<p class="note">Зелёные даты — проведённые уроки. Точки — план. Зачёркнутые даты — отмены и переносы.</p>'+meetings()+'':quick+toolbox+mapView()))
 if(page===1)calendar()
 if(page===1&&location.hash==='#dates'&&next&&!events.some(e=>e[0]===sel)){sel=next[0];month=date(sel);month.setDate(1);calendar()}
 if(page===2){wireGame();monthPanel(st);ui.querySelectorAll('[data-replay]').forEach(b=>b.onclick=()=>{audio.src='lessons/media/'+scenes[+b.dataset.replay][0]+'.mp3';audio.playbackRate=1;audio.play().catch(()=>b.title='Повтори попытку')})}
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
css.rel='stylesheet';css.href=assets+'desk.css?v=16'
const panel=document.createElement('div')
panel.className='desk'
panel.innerHTML='<a class="skipDesk" href="#content">К содержанию</a><header><div class="wrap"><a id="brand" href="#home"><b lang="zh">中</b>Мой китайский</a><nav><a href="#home">Главная</a><a href="#dates">Календарь</a><a href="#family">Родителям</a></nav><button id="avatar" aria-label="Подсказка от друга">'+companion()+'</button><div id="bubble" role="status" hidden></div></div></header><main id="content" class="wrap" tabindex="-1"></main><footer class="wrap"><a href="#trainers">Материалы</a><button id="motion"></button></footer>'
const rails=[
 ['home','Главная','Домой','M3 10L12 3L21 10V21H15V14H9V21H3Z'],
 ['trainers','Материалы','Уроки','M3 4Q8 3 12 6Q16 3 21 4V20Q16 19 12 22Q8 19 3 20Z M12 6V22'],
 ['voice','Мой голос','Голос','M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0Z M5 11a7 7 0 0 0 14 0 M12 18v4M9 22h6'],
 ['progress','Мой прогресс','Путь','M4 20v-6M11 20V9M18 20V4'],
 ['dates','Календарь','Даты','M3 5H21V21H3Z M7 3V7 M17 3V7 M3 11H21'],
 ['family','Родителям','Семья','M12 21C-8 9 6 -1 12 7C18 -1 32 9 12 21Z']]
panel.querySelector('nav').innerHTML=rails.map(([u,t,label,path])=>'<a data-short="'+label+'" aria-label="'+t+'" href="#'+u+'">'+icon('left').replace('M15 5l-7 7 7 7',path)+'<span>'+t+'</span></a>').join('')
function route(scroll){
 const hash=location.hash
 render()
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
