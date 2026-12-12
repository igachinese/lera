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
 return '<section id="trip" class="reveal"><div class="row tools"><h2>Путешествие по Китаю</h2><a href="#dates">Календарь '+icon('right')+'</a></div><div class="land"><div class="pan"><img src="'+assets+'china.webp" alt="Панорама Китая" loading="lazy"><svg viewBox="0 0 1000 100" preserveAspectRatio="none"><polyline points="'+routes.map(i=>(50+i*100)+','+y[i]).join(' ')+'"/></svg>'+routes.map(i=>'<button data-stop="'+i+'" style="left:'+(5+10*i)+'%;top:'+y[i]+'%">'+(i+1)+'</button>').join('')+'</div></div><div class="stage"><div><strong id="place"></strong><p id="topic" aria-live="polite"></p></div><div id="trips"></div></div><small>Игровой маршрут по записям календаря. Один проведённый урок открывает одну остановку. Проведи по карте в сторону, чтобы увидеть весь путь.</small></section>'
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
 const art='<img class="art" src="'+(winter?assets+'winter.webp':'assets/dashboard-hero.webp')+'" alt="">'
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
 return '<div class="filter"><input type="search" id="find" aria-label="Поиск материалов" placeholder="Найти по названию"><div>'+filters.map((v,i)=>'<button data-type="'+i+'" aria-pressed="'+(!i)+'">'+v+'</button>').join('')+'</div></div><div class="shelf">'+[...catalog].map(([url,item])=>'<a class="resource" data-group="'+filters.indexOf(item.type)+'" href="'+escape(url)+'" '+(url.startsWith('https://')?'target="_blank" rel="noopener noreferrer"':'')+'><img loading="lazy" alt="" src="'+(covers[url]||'assets/dashboard-hero.webp')+'"><div><small>'+item.type+'</small><strong>'+escape(item.title)+'</strong></div>'+icon('right')+'</a>').join('')+'</div><p id="none" hidden>Ничего не найдено. Попробуй другое слово или выбери «Все».</p><slot name="extra"></slot>'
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
const pageNames={'#dates':1,'#schedule':1,'#zoom-instructions':1,'#family':2,'#parents':3,'#journal':3,'#subscription-history':3,'#homework':4,'#trainers':5,'#archive':5,'#progress':6,'#learning-results':6,'#kungfu':5}
const tabs=['Главная','Календарь','Родителям','Отчёты и журнал','Домашняя работа','Все материалы','Мой прогресс']
const navigation='<div class="quick"><a href="#homework">Домашка</a><a href="#trainers">Материалы</a><a href="#progress">Мой прогресс</a><a href="#journal">Журнал</a></div>'
function screen(page,done,st){
 const heading='<div class="row greeting"><h1>'+tabs[page]+'</h1><a class="more" href="#home">На главную</a></div>'
 if(page===3)return heading+'<a class="more" href="#family">Семейный обзор</a><slot name="reports"></slot><slot name="history"></slot>'
 if(page===4)return heading+'<div class="work"><slot name="tasks"></slot><aside><img src="'+assets+'1.webp" alt=""><h2>После задания</h2><p>Проверь отметку на этой странице. Если всё готово, можно повторить слова.</p><a class="more" href="life-stories.html">Китайский в жизни '+icon('right')+'</a></aside></div>'
 if(page===5)return heading+library()
 if(page===6)return heading+passport(done,st)+chart(st)+mapView()+'<slot name="record"></slot>'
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
function render(){
 audio.pause();audio.currentTime=0;audio.src=clip?'lessons/media/'+clip+'.mp3':assets+'listen.mp3'
 const page=pageNames[location.hash]||0
 const done=[...document.querySelectorAll('.task-check:not([data-optional=true])')].every(b=>b.checked),st=stats()
 ui.querySelectorAll('nav a').forEach((a,i)=>a.setAttribute('aria-current',i===page?'page':'false'))
 const cal='<section class="cal"></section>',hero=heroView(done)
  const toolbox='<div class="row tools"><h2>'+(s==='askarchinese'?'Мой клуб':'Мои занятия')+'</h2><a href="'+base+'#trainers">Все материалы '+icon('right')+'</a></div><div class="cards">'+cards.map(([t,h,u],i)=>'<a href="'+base+u+'"><img src="'+assets+(i+1)+'.webp" alt=""><div><small>'+h+'</small><strong>'+t+'</strong></div>'+icon('right')+'</a>').join('')+'</div>'
  const family='<div class="pair"><article><small>Игорь, преподаватель / '+fmt(date(last[0]))+'</small><h2>Что получилось</h2><p>'+summary+'</p><h2>Как помочь дома</h2><p>'+tip+'</p><a class="more" href="'+base+'#parents">Полный отчёт и журнал '+icon('right')+'</a></article><article><h2>Абонемент №'+d.subscription+'</h2><div class="ring" style="--pct:'+count*10+'%"><div><b>'+count+' / 10</b>проведено</div></div><strong>Остаток по журналу — '+(10-count)+(plural(10-count))+'</strong><p>'+(next?'Ближайший урок '+fmt(date(next[0]))+'<br>'+clock:'Дата уточняется')+'</p></article></div>'
 const greet='<div class="row greeting"><h1>'+['Привет, '+name+'!','Расписание','Родителям'][page]+'</h1>'+(page===1?'<button id="nearest">К ближайшему уроку</button>':'<span>'+(page===2?name:fmt(now,{weekday:'long',day:'numeric',month:'long'}))+'</span>')+'</div>'
 const quick='<div class="quick"><a href="#homework">'+(done?'Домашка отмечена':'Моя домашка')+'</a><a href="#journal">Журнал</a><a href="#progress">Мой прогресс</a><a href="#trainers">Материалы</a></div>'
 $('main').innerHTML=page>2?screen(page,done,st)+navigation:greet+(page===2?family+brief(st,done)+familyGame()+chart(st):'<div class="pair">'+(page?'<article id="agenda"></article>':hero)+cal+'</div>'+(page?'<p class="note">Зелёные даты — проведённые уроки. Точки — план. Зачёркнутые даты — отмены и переносы.</p>'+meetings()+'':quick+toolbox+mapView()+passport(done,st)+chart(st)))
 if(page<2)calendar()
 if(page===1&&location.hash==='#dates'&&next&&!events.some(e=>e[0]===sel)){sel=next[0];month=date(sel);month.setDate(1);calendar()}
 if(page===2)wireGame()
 if(page===5)wireLibrary()
 if(page===3)$('nav a[href="#family"]').setAttribute('aria-current','page')
 if(page===6)bindMap()
 if(page===3&&location.hash==='#journal')get('#journal').open=true
 if(page===3&&location.hash==='#subscription-history')get('#subscription-history details')?.setAttribute('open','')
 ui.querySelectorAll('.quick a').forEach(a=>{if(a.hash===location.hash)a.setAttribute('aria-current','page')})
 if(page===1)$('#nearest').onclick=()=>{sel=(next||last)[0];month=date(sel);month.setDate(1);calendar()}
 const avatar=$('#avatar')
 avatar.onclick=()=>{const t=$('#bubble');t.hidden=!t.hidden;t.textContent=done?'Задание отмечено. Отличная работа!':page?'Нажми «Мой китайский», чтобы вернуться на главную.':'Нажми на '+word+' на картинке и повтори за мной!'}
 $('#bubble').hidden=true
 avatar.classList.toggle('happy',done)
 if(!page){
 bindMap()
 const btn=$('#say')
 btn.onclick=()=>{audio.currentTime=0;audio.play().catch(()=>btn.title='Не удалось включить звук');btn.classList.add('speaking');btn.querySelector('span').textContent=py+' — '+ru}
 audio.onended=()=>btn.classList.remove('speaking')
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
css.rel='stylesheet';css.href=assets+'desk.css?v=14'
const panel=document.createElement('div')
panel.className='desk'
panel.innerHTML='<header><div class="wrap"><a id="brand" href="#home"><b lang="zh">中</b>Мой китайский</a><nav><a href="#home">Главная</a><a href="#dates">Календарь</a><a href="#family">Родителям</a></nav><button id="avatar" aria-label="Подсказка от друга">'+companion()+'</button><div id="bubble" hidden></div></div></header><main class="wrap"></main><footer class="wrap"><a href="#trainers">Материалы</a><button id="motion"></button></footer><div class="weather" aria-hidden="true"></div>'
function route(scroll){
 const hash=location.hash
 render()
 document.body.classList.add('fresh')
 document.documentElement.classList.remove('opening-desk')
 if(scroll)window.scrollTo({top:0,behavior:'instant'})
 if(['#journal','#subscription-history','#zoom-instructions'].includes(hash))requestAnimationFrame(()=>{const target=hash==='#zoom-instructions'?$('.block'):document.getElementById(hash.slice(1));if(target){if(target.tagName==='DETAILS')target.open;target.scrollIntoView({behavior:'instant'})}else if(hash==='#archive')window.scrollTo(0,0)})
}
css.onload=()=>{
 for(const [query,slot] of Object.entries({'#homework':'tasks','#parents':'reports','#subscription-history':'history','#progress':'record','.extra-card':'extra'})){
 const node=get(query);if(node){node.slot=slot;host.append(node)}
 }
 weather();route(false)
 const teacher=get('a[href="console.html"]')
 if(teacher){
 const a=document.createElement('a');a.href='console.html';a.textContent='Преподавателю';$('footer').append(a)
 }

 window.addEventListener('hashchange',()=>route(true))
 window.addEventListener('pageshow',e=>{if(e.persisted)route(false)})
 window.addEventListener('storage',()=>setTimeout(()=>route(false),40))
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
 setInterval(()=>{if(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'})!==today||next&&initial<+startOf(next[0])+d.duration*60000&&Date.now()>=+startOf(next[0])+d.duration*60000){if(!panel.hidden)location.reload()}else if(next&&initial<startOf(next[0])-900000&&Date.now()>=startOf(next[0])-900000&&!panel.hidden){initial=Date.now();render()}},30000)
}
ui.append(css,panel)
host.style.display='none';css.addEventListener('load',()=>host.style.removeProperty('display'));document.body.prepend(host)
})()
